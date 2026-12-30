import 'dart:async';
import 'dart:typed_data';

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/config/voice_packs.dart';
import '../../core/services/agent_audio.dart' show MicStart;
import '../../core/services/device_capability.dart';
import '../../core/services/voice_typing/dictation_mic.dart';
import '../../core/services/voice_typing/voice_engine.dart';
import '../../core/services/voice_typing/voice_pack_store.dart';

enum PackPhase { unknown, missing, downloading, settingUp, ready }

enum VoiceProblem { offline, storage, damaged, micBlocked, micBlockedForever, micFailed, engine, nothingHeard }

enum Dictation { off, starting, listening, finishing }

class VoiceTypingState {
  final PackPhase packs;

  /// 0 to 1, over all the files.
  final double progress;
  final bool hasBn;
  final bool hasEn;

  /// The download would use mobile data.
  final bool mobileData;
  final Dictation dictation;
  final String lang;

  /// Loudness now, 0 to 1.
  final double level;
  final VoiceProblem? problem;

  const VoiceTypingState({
    this.packs = PackPhase.unknown,
    this.progress = 0,
    this.hasBn = false,
    this.hasEn = false,
    this.mobileData = false,
    this.dictation = Dictation.off,
    this.lang = 'bn',
    this.level = 0,
    this.problem,
  });

  bool get active => dictation != Dictation.off;

  /// A copy; [problem] is dropped unless it is given again.
  VoiceTypingState copyWith({
    PackPhase? packs,
    double? progress,
    bool? hasBn,
    bool? hasEn,
    bool? mobileData,
    Dictation? dictation,
    String? lang,
    double? level,
    VoiceProblem? problem,
  }) =>
      VoiceTypingState(
        packs: packs ?? this.packs,
        progress: progress ?? this.progress,
        hasBn: hasBn ?? this.hasBn,
        hasEn: hasEn ?? this.hasEn,
        mobileData: mobileData ?? this.mobileData,
        dictation: dictation ?? this.dictation,
        lang: lang ?? this.lang,
        level: level ?? this.level,
        problem: problem,
      );
}

/// Voice typing in Chat: the phone itself writes out what is said, with or without internet. The words only go into
/// the text box; the person reads them and sends them.
class VoiceTypingController extends StateNotifier<VoiceTypingState> {
  final VoicePackStore _store;
  final DictationMic _mic;
  final VoiceEngine _engine;
  final Future<DeviceCapability> Function() _device;

  VoiceTypingController({
    VoicePackStore? store,
    DictationMic? mic,
    VoiceEngine? engine,
    Future<DeviceCapability> Function()? device,
  })  : _store = store ?? VoicePackStore(),
        _mic = mic ?? PhoneDictationMic(),
        _engine = engine ?? TinyAsrEngine(),
        _device = device ?? DeviceCapability.read,
        super(const VoiceTypingState());

  /// Nothing said for this long ends the dictation.
  static const quietEnds = Duration(seconds: 12);
  static const longest = Duration(minutes: 3);

  /// The speech model takes about 100 MB of memory: it is let go when it has not been used for a while.
  static const keepLoaded = Duration(minutes: 2);

  /// Below this much memory (3 GB phones and smaller) the library takes its lighter way.
  static const _slowBelow = 3500 * 1024 * 1024;

  void Function(String)? _onText;

  /// Goes up with every start and stop: what was awaited for an earlier dictation is then left alone.
  int _turn = 0;
  Timer? _quiet;
  Timer? _limit;
  Timer? _unload;

  /// Looks at what is on the phone. True when dictation can start at once.
  Future<bool> check() async {
    if (state.packs == PackPhase.downloading || state.packs == PackPhase.settingUp) return false;
    final bn = await _store.has(VoicePacks.bn);
    final en = await _store.has(VoicePacks.en);
    final all = await _store.ready;
    final device = all ? null : await _device();
    if (!mounted) return false;
    state = state.copyWith(
        packs: all ? PackPhase.ready : PackPhase.missing,
        hasBn: bn,
        hasEn: en,
        progress: all ? 1 : 0,
        mobileData: device != null && device.isAndroid && !device.unmeteredNetwork);
    return all;
  }

  Future<void> download() async {
    if (state.packs == PackPhase.downloading || state.packs == PackPhase.settingUp) return;
    state = state.copyWith(packs: PackPhase.downloading);
    try {
      final device = await _device();
      if (device.isAndroid && device.freeStorageBytes < VoicePacks.freeBytes) {
        throw const VoicePackException(VoicePackProblem.storage);
      }
      var shown = -1;
      await _store.download(
        onProgress: (p) {
          // One rebuild for each percent, not for each piece.
          final percent = (p * 100).floor();
          if (!mounted || percent == shown) return;
          shown = percent;
          state = state.copyWith(progress: p, packs: p >= 1 ? PackPhase.settingUp : PackPhase.downloading);
        },
        onFile: (f) {
          if (mounted) state = state.copyWith(hasBn: f == VoicePacks.bn ? true : null, hasEn: f == VoicePacks.en ? true : null);
        },
      );
      if (!mounted) return;
      state = state.copyWith(packs: PackPhase.settingUp);
      final ready = await _store.ready;
      if (mounted) state = state.copyWith(packs: ready ? PackPhase.ready : PackPhase.missing, problem: ready ? null : VoiceProblem.damaged);
    } on VoicePackException catch (e) {
      if (!mounted) return;
      state = state.copyWith(
          packs: PackPhase.missing,
          problem: switch (e.problem) {
            VoicePackProblem.network => VoiceProblem.offline,
            VoicePackProblem.storage => VoiceProblem.storage,
            VoicePackProblem.damaged => VoiceProblem.damaged,
          });
    }
  }

  /// [onText] gets all the words of this dictation each time they change.
  Future<void> start({required String lang, required void Function(String text) onText}) async {
    if (state.active) return;
    final turn = ++_turn;
    _unload?.cancel();
    _onText = onText;
    state = state.copyWith(dictation: Dictation.starting, lang: lang, level: 0);

    // What is said while the model loads is kept.
    final early = <Uint8List>[];
    var ready = false;
    final mic = await _mic.start(
      onSound: (pcm, level) {
        if (turn != _turn || !mounted) return;
        ready ? _engine.add(pcm) : early.add(pcm);
        if ((level - state.level).abs() > 0.004) state = state.copyWith(level: level, problem: state.problem);
      },
      onLost: () {
        if (turn == _turn) unawaited(stop());
      },
    );
    if (turn != _turn || !mounted) return;
    if (mic != MicStart.ok) {
      return _fail(switch (mic) {
        MicStart.blocked => VoiceProblem.micBlocked,
        MicStart.blockedForever => VoiceProblem.micBlockedForever,
        _ => VoiceProblem.micFailed,
      });
    }

    final device = await _device();
    final ok = await _engine.start(
      model: await _store.pathOf(VoicePacks.of(lang)),
      vad: await _store.pathOf(VoicePacks.vad),
      lang: lang,
      slowPhone: device.totalRamBytes < _slowBelow,
      onText: (text) {
        if (turn != _turn || !mounted) return;
        _listenOn();
        _onText?.call(text);
      },
    );
    if (turn != _turn || !mounted) return;
    if (!ok) return _fail(VoiceProblem.engine);
    early.forEach(_engine.add);
    ready = true;
    state = state.copyWith(dictation: Dictation.listening);
    _limit = Timer(longest, () => unawaited(stop()));
    _listenOn();
  }

  void _listenOn() {
    _quiet?.cancel();
    _quiet = Timer(quietEnds, () => unawaited(stop()));
  }

  /// The person is done: the last words are written out.
  Future<void> stop() async {
    if (state.dictation == Dictation.starting) return cancel();
    if (state.dictation != Dictation.listening) return;
    final turn = _turn;
    _stopTimers();
    state = state.copyWith(dictation: Dictation.finishing, level: 0);
    await _mic.stop();
    final text = await _engine.finish();
    if (turn != _turn || !mounted) return;
    if (text.isNotEmpty) _onText?.call(text);
    _over(text.isEmpty ? VoiceProblem.nothingHeard : null);
  }

  /// Ends at once; the words that are in the text box stay there.
  Future<void> cancel() async {
    if (!state.active) return;
    _turn++;
    _engine.cancel();
    _over(null);
    await _mic.stop();
  }

  /// [onText] is asked for after the words so far are final, so the new ones go behind them.
  Future<void> switchLanguage(String lang, {required void Function(String) Function() onText}) async {
    if (lang == state.lang) return;
    if (state.dictation == Dictation.listening) await stop();
    if (state.dictation == Dictation.starting) await cancel();
    if (!mounted || state.active) return;
    await start(lang: lang, onText: onText());
  }

  void clearProblem() {
    if (state.problem != null) state = state.copyWith();
  }

  Future<void> openMicSettings() => _mic.openSettings();

  Future<void> _fail(VoiceProblem problem) async {
    _turn++;
    _engine.cancel();
    _over(problem);
    await _mic.stop();
  }

  void _over(VoiceProblem? problem) {
    _stopTimers();
    _onText = null;
    state = state.copyWith(dictation: Dictation.off, level: 0, problem: problem);
    _unload = Timer(keepLoaded, _engine.close);
  }

  void _stopTimers() {
    _quiet?.cancel();
    _limit?.cancel();
    _unload?.cancel();
  }

  @override
  void dispose() {
    _turn++;
    _stopTimers();
    unawaited(_mic.stop());
    _engine.close();
    super.dispose();
  }
}

final voiceTypingProvider =
    StateNotifierProvider<VoiceTypingController, VoiceTypingState>((ref) => VoiceTypingController());
