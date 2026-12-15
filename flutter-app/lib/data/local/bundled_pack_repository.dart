import 'dart:async';
import 'dart:convert';

import 'package:flutter/services.dart' show AssetBundle;

import '../../core/services/law_pack/law_pack_files.dart';
import '../../core/services/law_pack/law_pack_manifest.dart';
import '../../core/services/law_pack/law_pack_updater.dart';
import '../../core/utils/json_isolate.dart';
import '../../domain/models/pack_state.dart';
import '../../domain/repositories/pack_repository.dart';

/// Facts about the law pack in use: the bundled assets (assets/corpus/version.json + the provision, act
/// and procedure files) or a downloaded over-the-air pack (docs/OTA_LAW_PACK.md), read through
/// LawPackFiles. Nothing is hard-coded: the version, release hash and counts are what the pack holds.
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

  /// The downloaded pack in use (null = the pack bundled in the APK).
  final String? packVersion;
  final DateTime? packPublishedAt;
  bool get isDownloaded => packVersion != null;

  const BundledCorpusInfo({
    required this.corpusVersion,
    required this.contentHash,
    required this.publishedAt,
    required this.provisionCount,
    required this.actsCount,
    required this.procedureCount,
    required this.categories,
    required this.sizeBytes,
    this.packVersion,
    this.packPublishedAt,
  });
}

/// The law pack in use: always installed (the bundled one can never be removed). With an [updater],
/// checkForUpdates/installPack/cancelInstall/removePack drive over-the-air packs; removePack goes one
/// step back (previous pack or the bundled one). The UI uses LawPackController directly.
class BundledPackRepository implements PackRepository {
  /// Null: read through LawPackFiles (downloaded pack or bundled assets). Tests may pass a bundle.
  final AssetBundle? _bundle;
  final LawPackUpdater? _updater;
  final _controller = StreamController<PackState>.broadcast();
  Future<BundledCorpusInfo>? _info;
  PackState? _state;
  LawPackManifest? _available;
  LawPackCancelToken? _cancel;

  BundledPackRepository({AssetBundle? bundle, LawPackUpdater? updater})
      : _bundle = bundle,
        _updater = updater;

  Future<BundledCorpusInfo> info() => _info ??= _load();

  /// Forgets the cached facts after a law-pack switch and tells listeners.
  Future<void> refresh() async {
    _info = null;
    _state = await _compute();
    _controller.add(_state!);
  }

  Future<String> _read(String path) {
    final b = _bundle;
    return b != null ? b.loadString(path) : LawPackFiles.instance.loadString(path);
  }

  Future<BundledCorpusInfo> _load() async {
    final versionRaw = await _read('assets/corpus/version.json');
    final provRaw = await _read('assets/corpus/provisions.json');
    final actsRaw = await _read('assets/corpus/acts.json');
    final proceduresRaw = await _read('assets/corpus/procedures.json');
    final active = _bundle == null ? LawPackFiles.instance.active : null;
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
      throw StateError('Law pack corpus does not match its version.json');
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
      packVersion: active?.version,
      packPublishedAt: active?.manifest.publishedAt,
    );
  }

  Future<PackState> _compute() async {
    try {
      final i = await info();
      return PackState(
        id: i.corpusVersion,
        legalVersion: i.corpusVersion,
        indexVersion: i.contentHash.length >= 12 ? i.contentHash.substring(0, 12) : i.contentHash,
        status: _available != null ? InstallStatus.needsUpdate : InstallStatus.ready,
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
    final u = _updater;
    if (u != null) {
      final r = await u.check(force: true);
      _available = r.status == LawPackCheckStatus.available ? r.manifest : null;
      _state = await _compute();
    }
    _state ??= await _compute();
    _controller.add(_state!);
    return _state!;
  }

  @override
  Future<void> installPack() async {
    final u = _updater, m = _available;
    if (u == null || m == null) return;
    _cancel = LawPackCancelToken();
    await u.install(m, cancel: _cancel);
    _available = null;
    await refresh();
  }

  @override
  Future<void> cancelInstall() async => _cancel?.cancel();

  /// The bundled pack cannot be removed: it is part of the app and the offline answers depend on it.
  /// A downloaded pack is removed by going one step back (previous pack, else the bundled one).
  @override
  Future<void> removePack() async {
    final u = _updater;
    if (u == null || !u.canRollback) return;
    await u.rollback();
    await refresh();
  }
}
