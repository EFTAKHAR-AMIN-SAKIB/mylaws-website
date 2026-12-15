import 'dart:convert';

import 'package:flutter/services.dart' show AssetBundle;

import '../../core/services/law_pack/law_pack_files.dart';
import '../../domain/models/procedure_record.dart';

/// The procedures of the law pack in use (assets/corpus/procedures.json or a downloaded pack's copy,
/// through LawPackFiles; roadmap 3.1).
///
/// Same rule as the website (src/lib/procedures.ts): a procedure is offered only when one of the
/// provisions it rests on was already matched, so it can never pull an answer away from the law
/// that was found. The file ships as `[]` until wave 1 adds procedures; then nothing here changes.
class BundledProcedureCatalog {
  /// Null: read through LawPackFiles. A bundle given here (tests) is read directly.
  final AssetBundle? _bundle;
  Future<List<ProcedureRecord>>? _all;

  BundledProcedureCatalog({AssetBundle? bundle}) : _bundle = bundle;

  static const assetPath = 'assets/corpus/procedures.json';

  Future<List<ProcedureRecord>> all() => _all ??= _load();

  Future<List<ProcedureRecord>> _load() async {
    final bundle = _bundle;
    final raw = bundle != null ? await bundle.loadString(assetPath) : await LawPackFiles.instance.loadString(assetPath);
    final list = jsonDecode(raw) as List<dynamic>;
    return List.unmodifiable(list.map((e) => ProcedureRecord.fromJson(e as Map<String, dynamic>)));
  }

  /// Procedures resting on any of [matchedProvisionIds] (best-ranked provision first), at most [limit].
  Future<List<ProcedureRecord>> forMatchedProvisions(List<String> matchedProvisionIds, {int limit = 2}) async {
    return selectForMatchedProvisions(await all(), matchedProvisionIds, limit: limit);
  }

  /// Pure selection, shared with tests: ranks by the rank of the matched legal-basis provisions.
  static List<ProcedureRecord> selectForMatchedProvisions(
    List<ProcedureRecord> pool,
    List<String> matchedProvisionIds, {
    int limit = 2,
  }) {
    if (pool.isEmpty || matchedProvisionIds.isEmpty) return const [];
    final rank = <String, int>{};
    for (var i = 0; i < matchedProvisionIds.length; i++) {
      rank.putIfAbsent(matchedProvisionIds[i], () => i);
    }
    final scored = <(ProcedureRecord, double)>[];
    for (final p in pool) {
      var score = 0.0;
      for (final id in p.legalBasis) {
        final r = rank[id];
        if (r != null) score += 1 / (1 + r);
      }
      if (score > 0) scored.add((p, score));
    }
    scored.sort((a, b) {
      final byScore = b.$2.compareTo(a.$2);
      return byScore != 0 ? byScore : a.$1.id.compareTo(b.$1.id);
    });
    return scored.take(limit).map((e) => e.$1).toList();
  }
}
