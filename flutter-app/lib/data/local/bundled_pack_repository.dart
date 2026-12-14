import 'dart:async';
import 'dart:convert';

import 'package:flutter/services.dart' show AssetBundle, rootBundle;

import '../../core/utils/json_isolate.dart';
import '../../domain/models/pack_state.dart';
import '../../domain/repositories/pack_repository.dart';

/// Facts about the law pack that ships inside the app, read from the bundled assets
/// (assets/corpus/version.json + the provision, act and procedure files). Nothing is hard-coded: the version,
/// release hash and counts are exactly what scripts/export_app_corpus.mjs wrote from the website's
/// corpus.
class BundledCorpusInfo {
  final String corpusVersion;
  final String contentHash;
  final DateTime? publishedAt;
  final int provisionCount;
  final int actsCount;

  /// Step-by-step procedures (roadmap 3.1) in assets/corpus/procedures.json; 0 until wave 1.
  final int procedureCount;
  final List<String> categories;
  final int sizeBytes;

  const BundledCorpusInfo({
    required this.corpusVersion,
    required this.contentHash,
    required this.publishedAt,
    required this.provisionCount,
    required this.actsCount,
    required this.procedureCount,
    required this.categories,
    required this.sizeBytes,
  });
}

/// The law pack is bundled with the app and always installed. There is no separate pack download
/// yet, so install/remove are not offered; updates arrive with app updates.
class BundledPackRepository implements PackRepository {
  final AssetBundle _bundle;
  final _controller = StreamController<PackState>.broadcast();
  Future<BundledCorpusInfo>? _info;
  PackState? _state;

  BundledPackRepository({AssetBundle? bundle}) : _bundle = bundle ?? rootBundle;

  Future<BundledCorpusInfo> info() => _info ??= _load();

  Future<BundledCorpusInfo> _load() async {
    final versionRaw = await _bundle.loadString('assets/corpus/version.json');
    final provRaw = await _bundle.loadString('assets/corpus/provisions.json');
    final actsRaw = await _bundle.loadString('assets/corpus/acts.json');
    final proceduresRaw = await _bundle.loadString('assets/corpus/procedures.json');
    final version = jsonDecode(versionRaw) as Map<String, dynamic>;
    final provisions = await decodeJsonOffMain(provRaw) as List<dynamic>;
    final acts = jsonDecode(actsRaw) as List<dynamic>;
    final procedures = jsonDecode(proceduresRaw) as List<dynamic>;

    final categories = <String>{};
    for (final p in provisions) {
      final c = (p as Map)['primaryCategory'];
      if (c is String && c.isNotEmpty) categories.add(c);
    }

    final declaredProvisions = (version['provisionCount'] as num?)?.toInt();
    final declaredActs = (version['actsCount'] as num?)?.toInt();
    final declaredProcedures = (version['procedureCount'] as num?)?.toInt();
    if (declaredProvisions != null && declaredProvisions != provisions.length ||
        declaredActs != null && declaredActs != acts.length ||
        declaredProcedures != null && declaredProcedures != procedures.length) {
      throw StateError('Bundled corpus does not match its version.json');
    }

    return BundledCorpusInfo(
      corpusVersion: version['corpusVersion'] as String? ?? '',
      contentHash: version['contentHash'] as String? ?? '',
      publishedAt: DateTime.tryParse(version['publishedAt'] as String? ?? ''),
      provisionCount: provisions.length,
      actsCount: acts.length,
      procedureCount: procedures.length,
      categories: categories.toList()..sort(),
      sizeBytes: utf8.encode(provRaw).length + utf8.encode(actsRaw).length + utf8.encode(proceduresRaw).length,
    );
  }

  Future<PackState> _compute() async {
    try {
      final i = await info();
      return PackState(
        id: i.corpusVersion,
        legalVersion: i.corpusVersion,
        indexVersion: i.contentHash.length >= 12 ? i.contentHash.substring(0, 12) : i.contentHash,
        status: InstallStatus.ready,
        compatible: true,
        coverage: i.categories,
        sizeBytes: i.sizeBytes,
        completedBytes: i.sizeBytes,
        sha256: i.contentHash,
      );
    } catch (e) {
      return const PackState(id: 'bundled', status: InstallStatus.corrupt, compatible: false, error: 'bundled_corpus_unreadable');
    }
  }

  @override
  Stream<PackState> watchPackState() {
    scheduleMicrotask(() async {
      _state ??= await _compute();
      _controller.add(_state!);
    });
    return _controller.stream;
  }

  @override
  Future<PackState> checkForUpdates() async {
    _state ??= await _compute();
    _controller.add(_state!);
    return _state!;
  }

  @override
  Future<void> installPack() async {}

  @override
  Future<void> cancelInstall() async {}

  /// The bundled pack cannot be removed: it is part of the app and the offline answers depend on it.
  @override
  Future<void> removePack() async {}
}
