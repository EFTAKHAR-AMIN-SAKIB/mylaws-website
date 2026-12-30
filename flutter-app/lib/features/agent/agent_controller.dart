import 'dart:async';
import 'dart:convert';
import 'dart:math' as math;
import 'dart:typed_data';

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../app/providers.dart';
import '../../core/services/emergency_detector.dart';
import '../../core/services/agent_audio.dart';
import '../../core/utils/l10n.dart';
import '../../data/remote/agent_service.dart';
import '../../data/remote/live_client.dart';
import '../../domain/agent/agent_application.dart';
import '../../domain/agent/agent_talk.dart';
import '../../domain/agent/agent_text.dart';
import '../../domain/agent/case_file.dart';
import '../../domain/agent/claim_numbers.dart';
import '../../domain/agent/letter.dart';
import '../../domain/drafts/draft_template_catalog.dart';
import '../../domain/models/draft_document.dart';
import '../../domain/models/source_record.dart';

/// One thing the agent does while it works. A step is added only when that thing really starts, and changes only
/// when it really ends: the screen never plays a made-up progress.
enum WorkKind { search, think, fields, application, recheck }

enum WorkStatus { running, done, failed }

class WorkStep {
  final int id;
  final WorkKind kind;
  final WorkStatus status;

  /// The sections a search found.
  final List<String> lawIds;

  /// The application that was prepared.
  final String? application;
  const WorkStep(this.id, this.kind,
      {this.status = WorkStatus.running, this.lawIds = const [], this.application});

  WorkStep copyWith({WorkStatus? status, List<String>? lawIds}) => WorkStep(id, kind,
      status: status ?? this.status, lawIds: lawIds ?? this.lawIds, application: application);
}

sealed class AgentEntry {
  final int id;
  final String text;

  /// Still being spoken.
  final bool open;
  const AgentEntry(this.id, this.text, {this.open = false});
}

class PersonEntry extends AgentEntry {
  /// A paper they photographed, in words. [text] is then what it is.
  final Letter? letter;
  const PersonEntry(super.id, super.text, {super.open, this.letter});
}

class AnswerEntry extends AgentEntry {
  final List<WorkStep> work;

  /// Sections the answer rests on, and what in it could not be matched to any source.
  final List<String> used;
  final List<String> doubts;
  const AnswerEntry(super.id, super.text,
      {this.work = const [], this.used = const [], this.doubts = const [], super.open});
}

/// A spoken talk: none, being connected, or on the line.
enum CallPhase { none, starting, live }

/// What the line is doing right now. Each comes from the line itself or from a tool that runs.
enum CallActivity { quiet, listening, thinking, searching, speaking, reconnecting }

/// silent: no sound at all from the microphone. unheard: there was speech, but no words came back.
enum MicHint { silent, unheard }

class AgentState {
  final List<AgentEntry> entries;
  final CaseFile file;

  /// Every section found in this talk, by id.
  final Map<String, SourceRecord> found;

  /// What the agent is doing now, or did before it was stopped.
  final List<WorkStep> work;
  final bool working;

  /// The case file is being written after an answer.
  final bool noting;

  /// 'self_harm', 'danger' or null.
  final String? urgent;

  /// Why there is no answer: 'offline', 'stopped', 'agent_daily_limit', ... Those of a call begin with 'voice_' or
  /// 'mic_'.
  final String? problem;

  final CallPhase call;
  final CallActivity activity;
  final bool micOn;
  final MicHint? micHint;

  /// When the present call must end.
  final DateTime? callEnds;

  /// Goes up each time the person asks the agent to show the application: the page then opens it.
  final int showFile;

  const AgentState({
    this.entries = const [],
    this.file = CaseFile.empty,
    this.found = const {},
    this.work = const [],
    this.working = false,
    this.noting = false,
    this.urgent,
    this.problem,
    this.call = CallPhase.none,
    this.activity = CallActivity.quiet,
    this.micOn = false,
    this.micHint,
    this.callEnds,
    this.showFile = 0,
  });

  AgentState copyWith({
    List<AgentEntry>? entries,
    CaseFile? file,
    Map<String, SourceRecord>? found,
    List<WorkStep>? work,
    bool? working,
    bool? noting,
    String? Function()? urgent,
    String? Function()? problem,
    CallPhase? call,
    CallActivity? activity,
    bool? micOn,
    MicHint? Function()? micHint,
    DateTime? Function()? callEnds,
    int? showFile,
  }) =>
      AgentState(
        entries: entries ?? this.entries,
        file: file ?? this.file,
        found: found ?? this.found,
        work: work ?? this.work,
        working: working ?? this.working,
        noting: noting ?? this.noting,
        urgent: urgent == null ? this.urgent : urgent(),
        problem: problem == null ? this.problem : problem(),
        call: call ?? this.call,
        activity: activity ?? this.activity,
        micOn: micOn ?? this.micOn,
        micHint: micHint == null ? this.micHint : micHint(),
        callEnds: callEnds == null ? this.callEnds : callEnds(),
        showFile: showFile ?? this.showFile,
      );
}

class _Stopped implements Exception {}

typedef OpenLine = LiveClient Function(LivePass pass, void Function(LiveEvent) onEvent, {String? handle});

/// The talk with the agent, spoken or written. It lives in memory only: closing the app forgets it.
class AgentController extends StateNotifier<AgentState> {
  final AgentService _service;
  final DateTime Function() _clock;
  final AgentAudio Function() _newAudio;
  final OpenLine _openLine;
  AgentController(this._service,
      {DateTime Function()? clock, AgentAudio Function()? audio, OpenLine? openLine})
      : _clock = clock ?? DateTime.now,
        _newAudio = audio ?? PhoneAgentAudio.new,
        _openLine = openLine ?? LiveClient.new,
        super(const AgentState());

  static const maxTyped = 1500;

  /// The written talk as the language model needs it; null while the last words were spoken.
  List<AgentTurn>? _turns = [];
  List<String> _latest = [];
  List<String> _sources = [];

  /// What the person changed by hand and the agent has not been told yet.
  List<String> _edits = [];

  /// Goes up with every new message, stop or delete, so a late reply to an old one is ignored.
  int _run = 0;

  /// Goes up when the talk is deleted, so notes still on their way are not written into a new one.
  int _talk = 0;
  int _ids = 0;
  String _language = 'bn';

  /// The words of the person for which the application was opened last.
  int _shownFor = -1;

  /// Everything the person said, wrote or showed: the numbers and names in it are theirs to hear again.
  List<String> get _said => [
        for (final e in state.entries)
          if (e is PersonEntry) e.letter == null ? e.text : '${e.text} ${e.letter!.text}'
      ];

  /// Has the words on a photographed paper copied out. They reach the agent only through [send].
  Future<Letter> readPhoto(Uint8List jpeg) => _service.readPhoto(jpeg);

  /// [letter]: a paper the person photographed and compared; [raw] is then the short line shown for it.
  bool send(String raw, {required String language, Letter? letter}) {
    final text = cutTo(raw.trim(), maxTyped);
    if (text.isEmpty || state.working || state.call == CallPhase.starting) return false;
    _language = language;
    final urgent = letter == null ? EmergencyDetector.urgentKind(text) : null;
    final words = letter?.forModel() ?? text;
    final told = _edits.isEmpty ? words : '[On the screen the person changed: ${_edits.join('; ')}]\n$words';
    _edits = [];
    final line = _line;
    if (line == null) _turns = [...(_turns ?? _turnsSpoken()), UserTurn(told)];
    if (line != null) _closeEntries();
    state = state.copyWith(
      entries: [...state.entries, PersonEntry(++_ids, text, letter: letter)],
      file: state.file.copyWith(asks: const []),
      urgent: urgent == null ? null : () => urgent,
    );
    if (line == null) {
      _answer();
    } else {
      _audio?.hush();
      _skipVoice = false;
      _lastSign = DateTime.now();
      _waiting = true;
      _answered = _reminded = false;
      _lawsBefore = state.file.lawIds;
      line.sendText(told);
      _showActivity();
    }
    return true;
  }

  void retry() {
    if (state.working || state.call != CallPhase.none || state.entries.lastOrNull is! PersonEntry) return;
    _answer();
  }

  void stop() {
    if (!state.working) return;
    _run++;
    state = state.copyWith(working: false, work: const [], problem: () => 'stopped');
  }

  void clear() {
    endCall();
    _handle = null;
    _pass = null;
    _run++;
    _talk++;
    _turns = [];
    _latest = [];
    _sources = [];
    _edits = [];
    state = const AgentState();
  }

  void dismissProblem() => state = state.copyWith(problem: () => null);
  void dismissUrgent() => state = state.copyWith(urgent: () => null);

  /* ---- What the agent is doing, as it happens ---- */

  int _begin(WorkKind kind, {String? application, WorkStatus status = WorkStatus.running}) {
    final step = WorkStep(++_ids, kind, application: application, status: status);
    state = state.copyWith(work: [...state.work, step]);
    return step.id;
  }

  void _end(int id, {WorkStatus status = WorkStatus.done, List<String>? lawIds}) => state = state.copyWith(
      work: [for (final w in state.work) w.id == id ? w.copyWith(status: status, lawIds: lawIds) : w]);

  void _drop(int id) => state = state.copyWith(work: [
        for (final w in state.work)
          if (w.id != id) w
      ]);

  Future<void> _answer() async {
    final run = ++_run;
    bool mine() => mounted && run == _run;
    void check() {
      if (!mine()) throw _Stopped();
    }

    state = state.copyWith(working: true, work: const [], problem: () => null);
    // A copy, so a stopped answer leaves nothing half-written in the talk.
    final turns = [...(_turns ?? _turnsSpoken())];
    int? recheck;
    Future<Map<String, dynamic>> use(AgentCall call, {bool quiet = false}) async {
      check();
      final result = await _runTool(call, mine, quiet: quiet);
      check();
      return result;
    }

    try {
      final letter = state.entries.whereType<PersonEntry>().lastOrNull?.letter;
      await searchFirst(turns, (call) => use(call, quiet: true), about: letter?.searches ?? const []);
      final raw = await writtenAnswer(
        turns,
        ask: (sent, finish) async {
          check();
          // "Writing again" is already on screen: no second line for the same wait.
          final step = recheck == null ? _begin(WorkKind.think) : null;
          try {
            return await _service.write(sent, language: _language, finish: finish);
          } finally {
            if (mine() && step != null) _drop(step);
            if (mine() && recheck != null) _end(recheck!);
            recheck = null;
            check();
          }
        },
        run: use,
        doubts: _doubts,
        known: () => jsonEncode(state.file.forModel()),
        onRecheck: () => recheck = _begin(WorkKind.recheck),
      );
      check();
      _turns = turns;
      // The voice line does not know these words: the next spoken call starts from what is on screen.
      _handle = null;
      _pass = null;
      final answer = _checked(++_ids, cleanWritten(raw));
      state = state.copyWith(
        entries: [...state.entries, answer],
        file: state.file.withLaws(answer.used),
        work: const [],
        working: false,
      );
      _showFileIfAsked();
      await _takeNotes([...turns]);
    } on _Stopped {
      // The person stopped it or began a new talk; what is on screen now belongs to that.
    } catch (e) {
      if (!mine()) return;
      _turns = turns;
      state = state.copyWith(
          working: false, work: const [], problem: () => e is AgentException ? e.code : 'no_answer');
    }
  }

  /// An answer with the steps behind it, the sections it rests on, and what in it could not be matched.
  /// In speech it seldom says a section number: then the sections it has just put in the case file are shown.
  AnswerEntry _checked(int id, String text, {bool spoken = false}) {
    final found = state.found.values.toList();
    var used = usedSections(text, found, _latest);
    if (spoken && used.isEmpty) {
      used = [
        for (final id in state.file.lawIds)
          if (!_lawsBefore.contains(id) && state.found.containsKey(id)) id
      ];
    }
    return AnswerEntry(id, text, work: state.work, used: used, doubts: [
      ...unmatchedSections(text, found).map((n) => _language == 'bn' ? 'ধারা $n' : 'Section $n'),
      ..._doubts(text)
    ]);
  }

  List<String> _doubts(String text) => unsureClaims(
        text,
        state.found.values,
        [..._sources, if (state.file.guide != null) jsonEncode(state.file.guide!.toJson())],
        [..._said, for (final f in state.file.facts) f.value],
        [
          for (final e in state.entries)
            if (e case PersonEntry(:final Letter letter)) letter.text
        ],
      );

  /// Brings the case file up to date after an answer. The person reads meanwhile; if it fails, nothing is lost.
  Future<void> _takeNotes(List<AgentTurn> turns) async {
    final talk = _talk;
    state = state.copyWith(noting: true);
    try {
      final reply = await _service.write([...recentTurns(turns), UserTurn(notesRequest(state.file))],
          language: _language, notes: true);
      if (!mounted || talk != _talk) return;
      for (final c in reply.calls) {
        if (c.name == AgentTools.updateCase) _updateCase(c.args);
      }
    } catch (_) {
      // The answer is on screen already; the next one brings the file up to date.
    } finally {
      if (mounted && talk == _talk) state = state.copyWith(noting: false);
    }
  }

  /// Opens the application on the page, once for each time the person asks.
  void _showFile() {
    final asked = state.entries.whereType<PersonEntry>().lastOrNull?.id ?? 0;
    if (asked == _shownFor) return;
    _shownFor = asked;
    state = state.copyWith(showFile: state.showFile + 1);
  }

  void _showFileIfAsked() {
    if (state.file.application != null &&
        asksToSeeApplication(state.entries.whereType<PersonEntry>().lastOrNull?.text ?? '')) {
      _showFile();
    }
  }

  void _updateCase(Map<String, dynamic> args) => state = state.copyWith(
      file: state.file.applyUpdate(args, state.found.keys.toSet(), said: _said.join(' '), now: _clock()));

  Future<Map<String, dynamic>> _runTool(AgentCall call, bool Function() mine, {bool quiet = false}) async {
    final args = call.args;
    switch (call.name) {
      case AgentTools.findLaw:
        final step = _begin(WorkKind.search);
        try {
          String words(String key, int max) => args[key] is String ? cutTo(args[key] as String, max) : '';
          final find = await _service.findLaw(
              problem: words('problem', 1000), legalWords: words('legal_words', 200), language: _language);
          if (!mine()) return const {};
          final ids = [for (final p in find.provisions) p.id];
          if (ids.isNotEmpty) _latest = ids;
          _sources = [..._sources, jsonEncode(find.law)];
          if (_sources.length > 12) _sources = _sources.sublist(_sources.length - 12);
          state = state.copyWith(
            found: {...state.found, for (final p in find.provisions) p.id: p},
            file: state.file.withGuide(find.guide),
            urgent: find.urgent == null ? null : () => find.urgent,
          );
          // "Hello" is searched too, and finds nothing: that is not worth a line.
          quiet && ids.isEmpty ? _drop(step) : _end(step, lawIds: ids);
          return find.law;
        } on AgentException catch (e) {
          if (!mine()) return const {};
          _end(step, status: WorkStatus.failed);
          // Without internet or a sign-in there will be no answer either: say so now, not after a second wait.
          if (e.code == 'offline' || e.code == 'session_expired') rethrow;
          return const {
            'error':
                'The law search did not work. Do not state any law. Say the search failed and offer to try again.'
          };
        }
      case AgentTools.updateCase:
        _updateCase(args);
        return const {'saved': true};
      case AgentTools.applicationFields:
        final type = AgentApplication.typeOf(args['type']);
        if (type == null) return const {'error': 'Unknown application type.'};
        _begin(WorkKind.fields, status: WorkStatus.done);
        return AgentApplication.describe(type, _language == 'bn', _clock());
      case AgentTools.prepareApplication:
        final type = AgentApplication.typeOf(args['type']);
        if (type == null) return const {'error': 'Unknown application type.'};
        final before = state.file.application;
        final show =
            before?.type == type.name && (args['values'] is! List || (args['values'] as List).isEmpty);
        final application = AgentApplication.build(type, args['values'],
            previous: before?.type == type.name ? before!.values : const {},
            said: _said.join(' '),
            now: _clock());
        state = state.copyWith(file: state.file.copyWith(application: application));
        if (show) _showFile();
        _begin(WorkKind.application, application: type.name, status: WorkStatus.done);
        return {
          'shown_on_screen': true,
          'still_missing': [
            for (final f in type.fields)
              if (application.missing.contains(f.key)) f.label(_language == 'bn'),
          ],
          'tell_them': show
              ? 'The case file is open on their screen now. The button "${l10nFor(_language == 'bn').applicationOpen}" there opens the whole application. They must read every line, correct it and submit it themselves.'
              : 'It is behind the button "${l10nFor(_language == 'bn').voiceApplication}" on their screen. They must open it, read every line, correct it and submit it themselves.',
        };
      case AgentTools.urgentHelp:
        state = state.copyWith(urgent: () => args['kind'] == 'self_harm' ? 'self_harm' : 'danger');
        return const {'shown_on_screen': true};
      default:
        return const {'error': 'No such tool.'};
    }
  }

  /* ---- The spoken talk. The same steps as src/components/agent/useAgentCall.ts. ---- */

  /// Google keeps a closed conversation for about two hours.
  static const _handleLife = Duration(minutes: 100);

  /// With the microphone off the service hangs up after 120 seconds; we rest a little before.
  static const _quietMicOff = Duration(seconds: 100);
  static const _quietMicOn = Duration(minutes: 3);

  /// Even a quiet voice is above this; a dead microphone is not.
  static const _anySound = 0.004;
  static const _loud = 0.02;

  /// This much loud sound (40 ms pieces) is speech, not a cough.
  static const _speechPieces = 25;

  static const _greet =
      '[The talk has just started. Greet the person in one short sentence as the MyLaws agent and ask what happened.]';

  LiveClient? _line;
  LivePass? _pass;
  AgentAudio? _audio;
  Timer? _watch;
  String? _handle;
  String? _handleModel;
  DateTime _handleAt = DateTime(2000);
  double _micLevel = 0;
  DateTime _lastLoud = DateTime(2000);
  DateTime _lastSign = DateTime(2000);
  DateTime _micSince = DateTime(2000);
  bool _micHeard = false;
  int _loudPieces = 0;

  /// The person asked for silence: the rest of this turn is only shown.
  bool _skipVoice = false;

  /// The agent owes an answer.
  bool _waiting = false;
  int _searching = 0;

  /// The laws in the case file when the person last spoke.
  List<String> _lawsBefore = const [];

  /// The agent has spoken since the person's last words.
  bool _answered = true;
  bool _reminded = false;

  /// The line has worked since the last start.
  bool _worked = false;

  /// 0 to 1, for the moving ring. Read every frame, so it is not part of the state.
  double level() {
    final audio = _audio;
    return math.min(1, (audio != null && audio.speaking ? audio.level : _micLevel) * 6);
  }

  /// A photographed paper is quoted in full, and is to be explained only while it is the last thing said.
  List<AgentTurn> _turnsSpoken() {
    final last = state.entries.where((e) => e.text.trim().isNotEmpty).lastOrNull;
    return turnsFromTalk([
      for (final e in state.entries)
        (
          person: e is PersonEntry,
          text: e is PersonEntry && e.letter != null ? e.letter!.forModel(answer: identical(e, last)) : e.text
        )
    ], state.file);
  }

  /// What a line that does not know this talk is told first.
  String _talkSoFar() {
    final all = state.entries.where((e) => e.text.isNotEmpty).toList();
    var said = [
      for (final e in all.skip(math.max(0, all.length - 12)))
        '${e is PersonEntry ? 'Person' : 'You'}: ${e.text}${switch (e) {
          PersonEntry(:final Letter letter) => ' (a paper they photographed: "${cutTo(letter.text, 1200)}")',
          _ => ''
        }}'
    ].join('\n');
    if (said.length > 3000) said = said.substring(said.length - 3000);
    return '[You are carrying on an earlier talk with this person. Case file: ${jsonEncode(state.file.forModel())}\nLast words:\n$said\nIf their last words are still unanswered, answer them now. Otherwise say in one short sentence that you can go on, and ask the next question.]';
  }

  void _showActivity() {
    if (!mounted || state.call != CallPhase.live) return;
    final personSpeaking = state.micOn && DateTime.now().difference(_lastLoud).inMilliseconds < 700;
    final now = _searching > 0
        ? CallActivity.searching
        : (_audio?.speaking ?? false) && !_skipVoice
            ? CallActivity.speaking
            : _waiting && !personSpeaking
                ? CallActivity.thinking
                : state.micOn
                    ? CallActivity.listening
                    : CallActivity.quiet;
    if (now != state.activity) state = state.copyWith(activity: now);
  }

  /// Opens the voice line. The microphone comes first: a refused one must not use up one of today's talks.
  Future<void> talk({required String language}) async {
    if (state.working || state.call != CallPhase.none) return;
    _language = language;
    final run = ++_run;
    bool mine() => mounted && run == _run;
    state = state.copyWith(call: CallPhase.starting, problem: () => null, work: const []);
    _waiting = _skipVoice = _worked = false;
    _searching = 0;
    final audio = _audio = _newAudio();
    audio.onQuiet = _showActivity;
    if (!await _startMic(audio, run)) return;

    var canResume = _handle != null && DateTime.now().difference(_handleAt) < _handleLife;
    final old = _pass;
    if (old == null || !canResume || old.expiresAt.difference(DateTime.now()) < const Duration(seconds: 30)) {
      _pass = null;
      try {
        final pass = await _service.startCall(language: language);
        if (!mine()) return;
        _pass = pass;
      } catch (e) {
        if (!mine()) return;
        final code = e is AgentException ? e.code : '';
        return endCall(
            why: switch (code) {
          'offline' || 'session_expired' || 'rate_limited' || 'agent_not_configured' => code,
          _ when code.endsWith('_limit') => 'voice_limit',
          _ => 'voice_busy',
        });
      }
    }
    final pass = _pass!;
    canResume = canResume && _handleModel == pass.model;
    _lastSign = DateTime.now();
    state = state.copyWith(callEnds: () => pass.expiresAt);
    final line = _line = _openLine(pass, (e) => _onLine(e, run), handle: canResume ? _handle : null);
    line.connect();
    _watch = Timer.periodic(const Duration(milliseconds: 300), (_) => _onWatch());
    // From here the talk is spoken; a later typed one starts again from what is on screen.
    _turns = null;
    _answered = true;
    _reminded = false;
    if (!canResume || state.entries.isEmpty) {
      line.sendText(state.entries.isEmpty ? _greet : _talkSoFar());
      _waiting = true;
    }
  }

  Future<bool> _startMic(AgentAudio audio, int run) async {
    final started = await audio.startMic(
      onSound: (pcm, level) {
        if (run != _run) return;
        _micLevel = level;
        if (level > _anySound) _micHeard = true;
        if (level > _loud) {
          _lastLoud = DateTime.now();
          if (!audio.speaking) _loudPieces++;
        }
        _line?.sendAudio(pcm);
      },
      onLost: () {
        // A phone call has begun: nothing may listen or speak over it.
        if (mounted && run == _run) endCall(why: 'mic_lost');
      },
    );
    if (!mounted || run != _run) {
      // Closed while Android was still asking.
      if (_audio != audio) unawaited(audio.close());
      return false;
    }
    if (started != MicStart.ok) {
      final why = switch (started) {
        MicStart.blocked => 'mic_blocked',
        MicStart.blockedForever => 'mic_blocked_forever',
        _ => 'mic_failed',
      };
      state.call == CallPhase.live ? state = state.copyWith(problem: () => why) : endCall(why: why);
      return false;
    }
    _micSince = DateTime.now();
    _micHeard = false;
    _loudPieces = 0;
    state = state.copyWith(micOn: true, micHint: () => null);
    return true;
  }

  Future<void> toggleMic() async {
    final audio = _audio;
    if (state.call != CallPhase.live || audio == null) return;
    _lastSign = DateTime.now();
    if (state.micOn) {
      _micLevel = 0;
      state = state.copyWith(micOn: false, micHint: () => null);
      _line?.micOff();
      await audio.stopMic();
    } else {
      state = state.copyWith(problem: () => null);
      await _startMic(audio, _run);
    }
    _showActivity();
  }

  /// Stop talking now; the caption keeps what was said.
  void hush() {
    _skipVoice = true;
    _audio?.hush();
    _showActivity();
  }

  /// Closes the line. The talk stays on screen and can go on in writing, or by voice again.
  void endCall({String? why}) {
    if (state.call == CallPhase.none) return;
    _run++;
    _watch?.cancel();
    _watch = null;
    _remember();
    _line?.close();
    _line = null;
    unawaited(_audio?.close());
    _audio = null;
    _waiting = false;
    _searching = 0;
    _micLevel = 0;
    _closeEntries();
    state = state.copyWith(
      call: CallPhase.none,
      activity: CallActivity.quiet,
      micOn: false,
      micHint: () => null,
      callEnds: () => null,
      work: const [],
      problem: () => why,
    );
  }

  Future<void> openMicSettings() => (_audio ?? _newAudio()).openSettings();

  @override
  void dispose() {
    _run++;
    _watch?.cancel();
    _line?.close();
    unawaited(_audio?.close());
    super.dispose();
  }

  void _remember() {
    final handle = _line?.resumeHandle;
    if (handle == null) return;
    _handle = handle;
    _handleAt = DateTime.now();
    _handleModel = _pass?.model;
  }

  /// A piece of caption. The person's can arrive after the agent has begun to answer: it goes above that answer.
  void _caption(String piece, {required bool person}) {
    if (piece.isEmpty) return;
    final list = [...state.entries];
    final at = list.lastIndexWhere((e) => e.open && (e is PersonEntry) == person);
    if (at >= 0) {
      final was = list[at];
      final gap = RegExp(r'[।?!]$').hasMatch(was.text) && RegExp(r'^\p{L}', unicode: true).hasMatch(piece);
      final joined = '${was.text}${gap ? ' ' : ''}$piece';
      final text = person ? joined : tidyCaption(joined);
      list[at] = person ? PersonEntry(was.id, text, open: true) : AnswerEntry(was.id, text, open: true);
    } else {
      final text = person ? piece.trimLeft() : tidyCaption(piece.trimLeft());
      if (text.isEmpty) return;
      if (person) _lawsBefore = state.file.lawIds;
      final answer = person ? list.lastIndexWhere((e) => e.open && e is AnswerEntry) : -1;
      list.insert(answer >= 0 ? answer : list.length,
          person ? PersonEntry(++_ids, text, open: true) : AnswerEntry(++_ids, text, open: true));
    }
    state = state.copyWith(entries: list);
  }

  /// The turn is over, or the person spoke over the agent. What was said is checked like a written answer.
  void _closeEntries() {
    if (!state.entries.any((e) => e.open)) return;
    final last = state.entries.lastIndexWhere((e) => e.open && e is AnswerEntry);
    final used = <String>[];
    final list = [
      for (final (i, e) in state.entries.indexed)
        if (!e.open)
          e
        else if (e is PersonEntry)
          PersonEntry(e.id, e.text, letter: e.letter)
        else if (i == last)
          _checked(e.id, e.text, spoken: true)
        else
          AnswerEntry(e.id, e.text)
    ];
    if (last >= 0) used.addAll((list[last] as AnswerEntry).used);
    state = state.copyWith(
        entries: list,
        file: used.isEmpty ? null : state.file.withLaws(used),
        work: last >= 0 ? const [] : null);
  }

  void _onLine(LiveEvent event, int run) {
    if (!mounted || run != _run) return;
    switch (event) {
      case LiveReady():
        _worked = true;
        state = state.copyWith(call: CallPhase.live);
      case LiveSound(:final pcm):
        _lastSign = DateTime.now();
        _waiting = false;
        _answered = true;
        _loudPieces = 0;
        if (!_skipVoice) _audio?.play(pcm);
      case LiveWords(:final text, person: true):
        _lastSign = DateTime.now();
        _skipVoice = false;
        _loudPieces = 0;
        // A late caption, with the answer already under way, is not a new question.
        if (!state.entries.any((e) => e.open && e is AnswerEntry)) _answered = _reminded = false;
        _caption(text, person: true);
        final urgent = EmergencyDetector.urgentKind(_said.lastOrNull ?? '');
        state = state.copyWith(
            micHint: () => null,
            urgent: urgent == null ? null : () => urgent,
            file: state.file.asks.isEmpty ? null : state.file.copyWith(asks: const []));
        _waiting = !(_audio?.speaking ?? false);
      case LiveWords(:final text):
        _waiting = false;
        _caption(text, person: false);
      case LiveInterrupted():
        _audio?.hush();
        _skipVoice = false;
        _closeEntries();
      case LiveTurnDone():
        _waiting = false;
        _skipVoice = false;
        _closeEntries();
        _remember();
        _showFileIfAsked();
        // Now and then the model looks something up, writes its notes and ends its turn without a word.
        if (!_answered) {
          Timer(const Duration(seconds: 1), () {
            if (!mounted ||
                run != _run ||
                _answered ||
                _reminded ||
                _searching > 0 ||
                DateTime.now().difference(_lastLoud).inMilliseconds < 900) {
              return;
            }
            _reminded = true;
            _waiting = true;
            _line?.sendText('[You have not answered yet. Answer the person now.]');
            _showActivity();
          });
        }
      case LiveTool(:final call):
        unawaited(_onTool(call, run));
      case LiveReconnecting():
        state = state.copyWith(activity: CallActivity.reconnecting);
        return;
      case LiveSwitched(:final pass, :final needsContext):
        // That model's limit is reached: the backup carries on, and the person hears no more than a short pause.
        _pass = pass;
        _handle = null;
        _worked = false;
        if (needsContext) {
          _audio?.hush();
          _skipVoice = false;
          _closeEntries();
          _line?.sendText(state.entries.isEmpty ? _greet : _talkSoFar());
          _answered = true;
          _reminded = false;
          _waiting = true;
          state = state.copyWith(activity: CallActivity.reconnecting);
        }
        return;
      case LiveClosed(:final reason):
        final worked = _worked;
        endCall(
            why: switch (reason) {
          LiveEnd.expired => 'voice_time_up',
          LiveEnd.busy => 'voice_busy',
          LiveEnd.lost => 'voice_lost',
        });
        // Never got through: that conversation is gone at Google's side, so the next try starts a new one.
        if (reason != LiveEnd.expired && !worked) {
          _pass = null;
          _handle = null;
        }
        return;
    }
    _showActivity();
  }

  Future<void> _onTool(AgentCall call, int run) async {
    // Notes written before the answer: their result must lead to an answer, or the agent may stop there.
    final silent = AgentTools.silent.contains(call.name) && _answered;
    if (!silent) _waiting = true;
    final search = call.name == AgentTools.findLaw;
    if (search) {
      _searching++;
      _showActivity();
    }
    Map<String, dynamic> response;
    try {
      response = await _runTool(call, () => mounted && run == _run);
    } catch (_) {
      response = const {
        'error':
            'This did not work. Do not state any law from it. Say so in a few words and offer to try again.'
      };
    }
    if (!mounted || run != _run) return;
    if (search) _searching = math.max(0, _searching - 1);
    _line?.toolResult(call, response, silent: silent);
    if (!silent) _waiting = true;
    _showActivity();
  }

  /// Rests when nobody is talking, so a forgotten phone does not keep a paid line open, and says when the
  /// microphone brings nothing.
  void _onWatch() {
    if (!mounted || state.call != CallPhase.live) return;
    if (state.activity != CallActivity.reconnecting) _showActivity();
    final now = DateTime.now();
    final speaking = _audio?.speaking ?? false;
    if (state.micOn) {
      final hint = !_micHeard
          ? (now.difference(_micSince) > const Duration(seconds: 5) ? MicHint.silent : null)
          : _loudPieces >= _speechPieces &&
                  now.difference(_lastLoud) > const Duration(seconds: 6) &&
                  !speaking &&
                  !_waiting
              ? MicHint.unheard
              : state.micHint == MicHint.silent
                  ? null
                  : state.micHint;
      if (hint != state.micHint) state = state.copyWith(micHint: () => hint);
    }
    if (!speaking && now.difference(_lastSign) > (state.micOn ? _quietMicOn : _quietMicOff)) endCall();
  }

  /* ---- What the person changes in the case file by hand. The agent hears of it with the next message. ---- */

  void _change(CaseFile next, String tell) {
    state = state.copyWith(file: next);
    _edits = [..._edits, tell];
    if (_edits.length > 12) _edits = _edits.sublist(_edits.length - 12);
  }

  void correctFact(String label, String value) {
    final v = cutTo(value.trim(), 300);
    if (v.isNotEmpty) _change(state.file.correctFact(label, v), '$label = $v');
  }

  void removeFact(String label) => _change(state.file.removeFact(label), '"$label" was wrong and is removed');

  void togglePaper(String name) {
    final next = state.file.togglePaper(name);
    final have = next.papers.any((p) => p.name == name && p.have);
    _change(next, '${have ? 'they have' : 'they do not have'} the paper "${cutTo(name, 80)}"');
  }

  void toggleStep(String step) {
    final next = state.file.toggleStep(step);
    _change(next, 'the step "${cutTo(step, 80)}" is ${next.done.contains(step) ? 'done' : 'not done'}');
  }

  /// Names and numbers written here stay on this phone: the agent is told only which detail is filled in.
  void fillApplication(String key, String value) {
    final application = state.file.application;
    final DocumentType? type = AgentApplication.typeOf(application?.type);
    if (application == null || type == null) return;
    final DraftFieldSpec? field = type.fields.where((f) => f.key == key).firstOrNull;
    if (field == null) return;
    final next = AgentApplication.build(
        type,
        [
          {'key': key, 'value': value}
        ],
        previous: application.values,
        said: _said.join(' '),
        now: _clock());
    if (next.missing.contains(key)) return;
    _change(state.file.copyWith(application: next), '"${field.en}" is now filled in on the application');
  }
}

/// Replaced in tests, where there is no microphone and no live line.
final agentAudioProvider = Provider<AgentAudio Function()>((_) => PhoneAgentAudio.new);
final agentLineProvider = Provider<OpenLine>((_) => LiveClient.new);

final agentProvider = StateNotifierProvider<AgentController, AgentState>((ref) {
  // Another person on this phone must not see the last one's talk.
  ref.watch(authStateProvider.select((a) => a.valueOrNull?.uid));
  return AgentController(ref.watch(agentServiceProvider),
      audio: ref.watch(agentAudioProvider), openLine: ref.watch(agentLineProvider));
});
