import 'dart:convert';

import '../logging/app_logger.dart';
import 'law_pack/law_pack_files.dart';

/// Plain guides for common problems the offline bank has no fitting answer for. They are data
/// (assets/offline_bank/guides.json, or the downloaded law pack's copy), so a new guide needs no new app.
///
/// A guide holds only an opener and practical steps. Every legal rule shown with it comes from the law pack's
/// records of [sourceIds] (OfflineLegalInferenceEngine._lawNotes), so nothing here states law the pack does not
/// hold; a guide without sources is plain advice and says so. The only numbers are the public helplines.
class OfflineTopicGuide {
  static const assetPath = 'assets/offline_bank/guides.json';
  static const schema = 'mylaws-offline-guides/1';

  final String id;
  final String category;
  final List<String> sourceIds;
  final List<String> drafts;
  final String titleBn, titleEn, openerBn, openerEn, nextBn, nextEn;
  final List<String> stepsBn, stepsEn;

  /// The guide fits when one of these does: every pattern of `all` is in the question and none of `none`.
  final List<({List<RegExp> all, List<RegExp> none})> _when;

  OfflineTopicGuide._(Map<String, dynamic> j)
      : id = _text(j['id']),
        category = _text(j['category']),
        sourceIds = _list(j['sources']),
        drafts = _list(j['drafts']),
        titleBn = _text((j['title'] as Map)['bn']),
        titleEn = _text((j['title'] as Map)['en']),
        openerBn = _text((j['opener'] as Map)['bn']),
        openerEn = _text((j['opener'] as Map)['en']),
        nextBn = j['next'] == null ? '' : _text((j['next'] as Map)['bn']),
        nextEn = j['next'] == null ? '' : _text((j['next'] as Map)['en']),
        stepsBn = [for (final s in j['steps'] as List) _text((s as Map)['bn'])],
        stepsEn = [for (final s in j['steps'] as List) _text((s as Map)['en'])],
        _when = [
          for (final w in j['when'] as List)
            (all: _list((w as Map)['all']).map(_re).toList(), none: _list(w['none']).map(_re).toList()),
        ] {
    if (_when.isEmpty || _when.any((w) => w.all.isEmpty)) throw FormatException('guide $id: no pattern');
  }

  static String _text(Object? v) =>
      v is String && v.trim().isNotEmpty ? v : throw const FormatException('guide: empty text');
  static List<String> _list(Object? v) => v == null ? const [] : (v as List).map(_text).toList();

  static List<OfflineTopicGuide> _everydayGuides = const [];
  static List<OfflineTopicGuide> _guides = const [];
  static int get count => _everydayGuides.length + _guides.length;

  /// Loads the guides of the law pack in use, else the bundled ones.
  static Future<void> load() async {
    try {
      final (everyday, topics) = await LawPackFiles.instance.loadParsed(assetPath, parse);
      _everydayGuides = everyday;
      _guides = topics;
    } catch (e) {
      AppLogger.w('Offline guides not loaded: $e');
    }
  }

  /// The guides in [json]; throws when any part of it cannot be used.
  static (List<OfflineTopicGuide>, List<OfflineTopicGuide>) parse(String json) {
    final j = jsonDecode(json) as Map<String, dynamic>;
    if (j['schema'] != schema) throw FormatException('guides schema ${j['schema']}');
    List<OfflineTopicGuide> read(String k) {
      final list = [for (final g in j[k] as List) OfflineTopicGuide._(g as Map<String, dynamic>)];
      if (list.isEmpty || list.map((g) => g.id).toSet().length != list.length) throw FormatException('guides: $k');
      return list;
    }

    return (read('everyday'), read('topics'));
  }

  /// The guide for [message], or null. The first that applies wins.
  static OfflineTopicGuide? match(String message) => _first(_guides, message);

  /// The everyday guide for [message], or null. Looked up before the bank, whose nearest match for such a question
  /// is another problem's answer (boys drinking on a roof matched "care of parents").
  static OfflineTopicGuide? everyday(String message) => _first(_everydayGuides, message);

  static OfflineTopicGuide? _first(List<OfflineTopicGuide> guides, String message) {
    final t = _fold(message);
    for (final g in guides) {
      if (g._when.any((w) => w.all.every((p) => p.hasMatch(t)) && !w.none.any((p) => p.hasMatch(t)))) return g;
    }
    return null;
  }

  /// Lower case, one spelling for the nukta letters, single spaces.
  static String _fold(String s) => _nukta(s.toLowerCase()).replaceAll(RegExp(r'\s+'), ' ').trim();

  static String _nukta(String s) => s
      .replaceAll('\u09DF', '\u09AF\u09BC')
      .replaceAll('\u09DC', '\u09A1\u09BC')
      .replaceAll('\u09DD', '\u09A2\u09BC');

  static RegExp _re(String p) => RegExp(_nukta(p), unicode: true);
}
