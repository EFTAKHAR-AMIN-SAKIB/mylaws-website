import 'dart:convert';
import 'dart:ffi';
import 'dart:typed_data';

import 'package:ffi/ffi.dart';

/// The C API of native/tinyasr/include/tinyasr.h, as far as voice typing needs it. Use it off the UI isolate only.
class TinyAsr {
  final DynamicLibrary _lib;
  Pointer<Void> _models = nullptr;
  Pointer<Void> _session = nullptr;
  Pointer<Float> _sound = nullptr;
  int _room = 0;

  TinyAsr(this._lib);

  late final _load = _lib.lookupFunction<
      Pointer<Void> Function(Pointer<Utf8>, Pointer<Utf8>, Pointer<Utf8>, Size),
      Pointer<Void> Function(Pointer<Utf8>, Pointer<Utf8>, Pointer<Utf8>, int)>('tinyasr_load_file');
  late final _free = _lib.lookupFunction<Void Function(Pointer<Void>), void Function(Pointer<Void>)>('tinyasr_free');
  late final _threads = _lib.lookupFunction<Void Function(Pointer<Void>, Uint32), void Function(Pointer<Void>, int)>(
      'tinyasr_set_threads');
  late final _new = _lib.lookupFunction<
      Pointer<Void> Function(Pointer<Void>, Pointer<Utf8>, Pointer<Void>, Uint32, Int32, Pointer<Utf8>, Size),
      Pointer<Void> Function(
          Pointer<Void>, Pointer<Utf8>, Pointer<Void>, int, int, Pointer<Utf8>, int)>('tinyasr_session_new');
  late final _context = _lib.lookupFunction<
      Void Function(Pointer<Void>, Pointer<Utf8>, Pointer<Utf8>, Pointer<Utf8>, Float),
      void Function(
          Pointer<Void>, Pointer<Utf8>, Pointer<Utf8>, Pointer<Utf8>, double)>('tinyasr_session_set_context');
  late final _push = _lib.lookupFunction<Pointer<Utf8> Function(Pointer<Void>, Pointer<Float>, Size),
      Pointer<Utf8> Function(Pointer<Void>, Pointer<Float>, int)>('tinyasr_session_push');
  late final _finish = _lib.lookupFunction<Pointer<Utf8> Function(Pointer<Void>), Pointer<Utf8> Function(Pointer<Void>)>(
      'tinyasr_session_finish');
  late final _end =
      _lib.lookupFunction<Void Function(Pointer<Void>), void Function(Pointer<Void>)>('tinyasr_session_free');

  /// False when the library refuses the files.
  bool load(String model, String vad, {required int threads}) => using((a) {
        close();
        _models = _load(model.toNativeUtf8(allocator: a), vad.toNativeUtf8(allocator: a), nullptr, 0);
        if (_models == nullptr) return false;
        _threads(_models, threads);
        return true;
      });

  /// [words]: words to expect, such as legal terms.
  bool start(String lang, {required String words, required bool slowPhone}) => using((a) {
        stop();
        if (_models == nullptr) return false;
        _session = _new(_models, lang.toNativeUtf8(allocator: a), nullptr, slowPhone ? 1 : 0, slowPhone ? 1 : 0, nullptr, 0);
        if (_session == nullptr) return false;
        if (words.isNotEmpty) _context(_session, nullptr, words.toNativeUtf8(allocator: a), nullptr, 0);
        return true;
      });

  /// 16 kHz, 16-bit mono sound. Gives the library's events.
  List<dynamic> push(Uint8List pcm) {
    if (_session == nullptr) return const [];
    final n = pcm.length ~/ 2;
    if (n > _room) {
      if (_sound != nullptr) malloc.free(_sound);
      _sound = malloc<Float>(n);
      _room = n;
    }
    final from = ByteData.sublistView(pcm);
    final to = _sound.asTypedList(n);
    for (var i = 0; i < n; i++) {
      to[i] = from.getInt16(i * 2, Endian.little) / 32768;
    }
    return _events(_push(_session, _sound, n));
  }

  List<dynamic> finish() => _session == nullptr ? const [] : _events(_finish(_session));

  void stop() {
    if (_session != nullptr) _end(_session);
    _session = nullptr;
  }

  void close() {
    stop();
    if (_models != nullptr) _free(_models);
    _models = nullptr;
    if (_sound != nullptr) malloc.free(_sound);
    _sound = nullptr;
    _room = 0;
  }

  static List<dynamic> _events(Pointer<Utf8> json) =>
      json == nullptr ? const [] : jsonDecode(json.toDartString()) as List<dynamic>;
}

/// Puts the library's events together into the words heard so far.
class HeardWords {
  String _sure = '';
  String _maybe = '';

  /// Everything heard, the words that may still change included.
  String get text => _join(_sure, _maybe);

  void add(List<dynamic> events) {
    for (final e in events) {
      if (e is! Map) continue;
      switch (e['type']) {
        case 'commit':
          _sure = _join(_sure, _words(e['words']));
          _maybe = '';
        case 'replace':
          _sure = _words(e['words']);
          _maybe = '';
        case 'partial':
          _maybe = _join(_words(e['open']), _words(e['tail']));
      }
    }
  }

  /// The library ends an unfinished sentence with "...": the person did not say that.
  String get finalText => text.replaceFirst(RegExp(r'\s*(\.{3}|…)$'), '');

  static String _join(String a, String b) => a.isEmpty
      ? b
      : b.isEmpty
          ? a
          : '$a $b';

  static String _words(Object? words) {
    final out = StringBuffer();
    for (final w in words is List ? words : const []) {
      if (w is! Map) continue;
      final text = '${w['text'] ?? ''}';
      if (out.isNotEmpty && w['join'] != true) out.write(' ');
      out.write(text);
    }
    return out.toString().trim();
  }
}
