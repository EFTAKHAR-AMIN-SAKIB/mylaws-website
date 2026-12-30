import 'dart:convert';

import '../logging/app_logger.dart';
import 'law_pack/law_pack_files.dart';

/// Reads Bangla the way phone keyboards write it from Latin letters: "taka" comes out as তাকা, "nosto" as নস্ত,
/// "bariwala" as বারিওয়ালা. [repair] turns such words into the spelling the offline answers know. It is used only to
/// find an answer: the citizen's own words are never changed on the screen or sent anywhere.
///
/// The words are data (assets/offline_bank/spelling.json, or the downloaded law pack's copy), written by
/// scripts/gen_bangla_spelling.mjs; until they are loaded, text comes back as it is.
class BanglaSpelling {
  static const assetPath = 'assets/offline_bank/spelling.json';
  static const schema = 'mylaws-bangla-spelling/1';

  final Map<String, String> _byKey;
  final Set<String> _real;
  final List<(RegExp, String)> _seen;
  final List<String> _endings;

  BanglaSpelling._(this._byKey, this._real, this._seen, this._endings);

  static BanglaSpelling? _words;

  /// Loads the words of the law pack in use, else the bundled ones.
  static Future<void> load() async {
    try {
      _words = await LawPackFiles.instance.loadParsed(assetPath, parse);
    } catch (e) {
      AppLogger.w('Bangla spelling words not loaded: $e');
    }
  }

  /// The word list in [json]; throws when any part of it cannot be used.
  static BanglaSpelling parse(String json) {
    final j = jsonDecode(json) as Map<String, dynamic>;
    if (j['schema'] != schema) throw FormatException('spelling schema ${j['schema']}');
    final known = (j['known'] as String).split(' ');
    if (known.length < 2 || known.contains('')) throw const FormatException('spelling: words');
    return BanglaSpelling._(
      {for (final w in known) key(w): _nukta(w)},
      {...known.map(_nukta), ...(j['real'] as String).split(' ').map(_nukta)}..remove(''),
      [for (final s in j['seen'] as List) (RegExp(_nukta((s as List)[0] as String)), _nukta(s[1] as String))],
      (j['endings'] as List).map((e) => _nukta(e as String)).toList(),
    );
  }

  static String _nukta(String s) => s
      .replaceAll('\u09DF', '\u09AF\u09BC')
      .replaceAll('\u09DC', '\u09A1\u09BC')
      .replaceAll('\u09DD', '\u09A2\u09BC');

  /// One key for spellings that sound alike. Must stay the same as key() in scripts/gen_bangla_spelling.mjs.
  static String key(String w) {
    var s = _nukta(w)
        .replaceAll(RegExp('[\u0981\u0983\u200c\u200d]'), '')
        .replaceAll(RegExp('[\u09A1\u09A2]\u09BC'), 'র')
        .replaceAll('\u09AF\u09BC', 'Y')
        .replaceAll('ক্ষ', 'খ')
        .replaceAll('\u09CD\u09AF', '')
        .replaceAllMapped(RegExp('(.)\u09CD\\1'), (m) => m[1]!)
        .replaceAll('ৃ', '্রি')
        .replaceAll(RegExp('[োৌ]'), '');
    _same.forEach((from, to) => s = s.replaceAll(from, to));
    return s;
  }

  static const _same = {
    'ট': 'ত', 'ঠ': 'থ', 'ড': 'দ', 'ঢ': 'ধ', 'ণ': 'ন', 'শ': 'স', 'ষ': 'স', 'ৎ': 'ত', 'য': 'জ', 'ছ': 'চ', 'ী': 'ি', 'ূ': 'ু', //
  };

  static final RegExp _word = RegExp('[\u0980-\u09E3\u09F0-\u09FE]+');

  static String repair(String text) => _words?._repair(text) ?? text;

  String _repair(String text) {
    var s = _nukta(text);
    if (!_word.hasMatch(s)) return text;
    s = _aliases(s).replaceAllMapped(_word, (m) => _one(m[0]!));
    return _aliases(s);
  }

  String _aliases(String s) {
    for (final (from, to) in _seen) {
      s = s.replaceAllMapped(from, (m) => m.groupCount > 0 ? to.replaceAll(r'$1', m[1] ?? '') : to);
    }
    return s;
  }

  String _one(String w) {
    if (_real.contains(w)) return w;
    final whole = _byKey[key(w)];
    if (whole != null) return whole;
    for (final e in _endings) {
      if (w.length - e.length < 3 || !w.endsWith(e)) continue;
      final stem = w.substring(0, w.length - e.length);
      if (_real.contains(stem)) return w;
      final known = _byKey[key(stem)];
      if (known != null) return '$known$e';
    }
    return w;
  }
}
