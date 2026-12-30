import 'dart:async';
import 'dart:convert';

import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:flutter/services.dart' show AssetBundle, rootBundle;

import '../../config/law_pack_config.dart';
import '../../logging/app_logger.dart';
import 'law_pack_manifest.dart';
import 'law_pack_policy.dart';
import 'law_pack_store.dart';

/// The downloaded pack that is switched on.
class ActiveLawPack {
  final LawPackManifest manifest;
  final String installedWithApp;
  const ActiveLawPack(this.manifest, this.installedWithApp);
  String get version => manifest.packVersion;
}

/// The one place every loader reads legal data from (corpus, procedures, offline bank, concepts, flows,
/// meaning rules). It returns the active downloaded file when a valid pack is switched on, else the
/// bundled asset, so the bundled pack stays the default and the guaranteed fallback.
///
/// A downloaded pack is used only when ALL of these hold, checked at start-up: state.json names it,
/// its manifest's Ed25519 signature verifies, its schema and minAppVersion fit this app, it is not
/// revoked or marked bad, every file is there at the signed size, and it is newer than the bundled pack
/// ([LawPackPolicy.packWinsOverBundled]). Anything else: the bundled assets, exactly as before.
class LawPackFiles {
  static LawPackFiles instance = LawPackFiles();

  final AssetBundle _bundle;
  final LawPackStore? _store;
  final LawPackVerifier _verifier;
  final String appVersion;

  LawPackFiles({AssetBundle? bundle, LawPackStore? store, LawPackVerifier? verifier, String? appVersion})
      : _bundle = bundle ?? rootBundle,
        _store = store ?? (kIsWeb || !LawPackConfig.updatesEnabled ? null : LawPackStore()),
        _verifier = verifier ?? const LawPackVerifier(),
        appVersion = appVersion ?? LawPackConfig.appVersion;

  LawPackStore? get store => _store;
  LawPackVerifier get verifier => _verifier;
  AssetBundle get bundle => _bundle;

  Future<void>? _ready;
  ActiveLawPack? _active;
  BundledLawData? _bundled;

  /// The pack in use; null = the bundled assets.
  ActiveLawPack? get active => _active;
  BundledLawData? get bundled => _bundled;

  Future<void> ensureReady() => _ready ??= _resolve();

  /// Asset path (assets/corpus/acts.json) -> pack path (corpus/acts.json).
  static String? packPathOf(String assetPath) =>
      assetPath.startsWith('assets/') ? assetPath.substring('assets/'.length) : null;

  /// The active pack's copy of [assetPath], or the bundled asset.
  Future<String> loadString(String assetPath) async {
    await ensureReady();
    final a = _active;
    final rel = packPathOf(assetPath);
    final store = _store;
    if (a != null && store != null && rel != null && a.manifest.file(rel) != null) {
      try {
        return await store.readText(a.version, rel);
      } catch (e) {
        AppLogger.w('Law pack ${a.version}: $rel unreadable, using the bundled pack ($e)');
        _active = null; // never mix: from now on everything comes from the bundle
      }
    }
    return _bundle.loadString(assetPath);
  }

  /// [assetPath] read by [parse]: the active pack's copy, or the bundled asset when the pack has none this app
  /// can read (packs made before the file existed, or a later layout).
  Future<T> loadParsed<T>(String assetPath, T Function(String text) parse) async {
    try {
      return parse(await loadString(assetPath));
    } catch (e) {
      if (_active == null) rethrow;
      AppLogger.w('Law pack: $assetPath not usable, using the bundled copy ($e)');
      return parse(await _bundle.loadString(assetPath));
    }
  }

  /// Meaning rules from the active pack; null = the generated constant (meaning_rules.g.dart).
  Future<String?> loadMeaningRules() async {
    await ensureReady();
    final a = _active;
    final store = _store;
    if (a == null || store == null) return null;
    try {
      return await store.readText(a.version, 'meaning/meaning_rules.json');
    } catch (_) {
      return null;
    }
  }

  /// Draft templates from the active pack (drafts/templates.json); null = the bundled constant
  /// (draft_templates.g.dart). Packs made before templates were added do not list the file.
  Future<String?> loadDraftTemplates() async {
    await ensureReady();
    final a = _active;
    final store = _store;
    if (a == null || store == null || a.manifest.file(kDraftTemplatesPath) == null) return null;
    try {
      return await store.readText(a.version, kDraftTemplatesPath);
    } catch (_) {
      return null;
    }
  }

  static const kDraftTemplatesPath = 'drafts/templates.json';

  Future<BundledLawData> readBundled() async {
    final j = jsonDecode(await _bundle.loadString('assets/corpus/version.json')) as Map<String, dynamic>;
    return BundledLawData(
      corpusVersion: j['corpusVersion'] as String? ?? '',
      contentHash: j['contentHash'] as String? ?? '',
      publishedAt: (DateTime.tryParse(j['publishedAt'] as String? ?? '') ?? DateTime.utc(2000)).toUtc(),
      provisionCount: (j['provisionCount'] as num?)?.toInt() ?? 0,
    );
  }

  Future<void> _resolve() async {
    try {
      _bundled = await readBundled();
    } catch (e) {
      AppLogger.w('Law pack: bundled version.json unreadable ($e)');
    }
    final store = _store;
    if (store == null || _bundled == null) return;
    try {
      final state = await store.readState();
      final active = await _usable(state, state.active, state.activeInstalledWithApp);
      if (active != null) {
        _active = active;
        AppLogger.i('Law pack ${active.version} in use (corpus ${active.manifest.corpusVersion})');
        return;
      }
      if (state.active != null) {
        // Not usable any more (superseded by a newer APK, revoked, damaged): try the previous one, else
        // the bundled pack. Either way the change is written down so it is decided once.
        final prev = await _usable(state, state.previous, state.previousInstalledWithApp);
        _active = prev;
        await store.writeState(state.copyWith(
          active: () => prev?.version,
          activeInstalledWithApp: () => prev?.installedWithApp,
          previous: () => null,
          previousInstalledWithApp: () => null,
        ));
        await store.prune({if (prev != null) prev.version});
        AppLogger.i('Law pack ${state.active} not used; now ${prev?.version ?? 'the bundled pack'}');
      }
    } catch (e) {
      _active = null;
      AppLogger.w('Law pack: using the bundled pack ($e)');
    }
  }

  /// [version] as an [ActiveLawPack] if every start-up check passes, else null.
  Future<ActiveLawPack?> _usable(LawPackState state, String? version, String? installedWithApp) async {
    final store = _store;
    final bundled = _bundled;
    if (version == null || store == null || bundled == null) return null;
    if (state.revoked.contains(version) || state.bad.contains(version)) return null;
    try {
      final env = await store.readManifest(version);
      if (env == null) return null;
      final m = await _verifier.open(env);
      if (m.packVersion != version) return null;
      if (LawPackPolicy.compat(m, appVersion: appVersion, supportedSchema: LawPackConfig.supportedSchemaVersion) !=
          LawPackCompat.ok) {
        return null;
      }
      if (!LawPackPolicy.packWinsOverBundled(
          pack: m, bundled: bundled, installedWithApp: installedWithApp ?? '', currentApp: appVersion)) {
        return null;
      }
      for (final f in m.files) {
        if (await store.fileSize(version, f.path) != f.sizeBytes) return null;
      }
      return ActiveLawPack(m, installedWithApp ?? appVersion);
    } catch (_) {
      return null;
    }
  }

  /// Switches to an installed pack (after the installer promoted it). Throws when it is not usable.
  Future<ActiveLawPack> activate(String version) async {
    await ensureReady();
    final store = _store;
    if (store == null) throw const LawPackException(LawPackError.storage, 'no store');
    final state = await store.readState();
    final pack = await _usable(state, version, appVersion);
    if (pack == null) throw const LawPackException(LawPackError.corrupt, 'installed pack not usable');
    _active = pack;
    return pack;
  }

  /// In-memory switch only (the caller writes state.json): null = bundled.
  void setActive(ActiveLawPack? pack) => _active = pack;

  /// Re-reads state.json (after a rollback was written).
  Future<ActiveLawPack?> usableFromState(String? version, String? installedWithApp) async {
    final store = _store;
    if (store == null) return null;
    return _usable(await store.readState(), version, installedWithApp);
  }

  /// Tests only: forget the resolved state so the next read resolves again.
  void resetForTest() {
    _ready = null;
    _active = null;
    _bundled = null;
  }
}
