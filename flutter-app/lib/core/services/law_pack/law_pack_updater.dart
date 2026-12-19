import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart' as crypto;
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

import '../../config/law_pack_config.dart';
import '../../logging/app_logger.dart';
import '../../../domain/drafts/draft_templates.g.dart';
import '../offline_llm/meaning_rules.g.dart';
import 'law_pack_files.dart';
import 'law_pack_manifest.dart';
import 'law_pack_policy.dart';
import 'law_pack_store.dart';

enum LawPackStage { downloading, verifying, installing, reloading }

class LawPackProgress {
  final LawPackStage stage;
  final int receivedBytes;
  final int totalBytes;
  const LawPackProgress(this.stage, this.receivedBytes, this.totalBytes);
  double get fraction => totalBytes > 0 ? (receivedBytes / totalBytes).clamp(0.0, 1.0) : 0.0;
}

class LawPackCancelToken {
  bool _cancelled = false;
  final _listeners = <void Function()>[];
  bool get isCancelled => _cancelled;
  void cancel() {
    if (_cancelled) return;
    _cancelled = true;
    for (final l in List.of(_listeners)) {
      l();
    }
  }

  void _onCancel(void Function() l) => _listeners.add(l);
}

enum LawPackCheckStatus { upToDate, available, incompatible, notDue, failed, disabled }

class LawPackCheckResult {
  final LawPackCheckStatus status;
  final LawPackManifest? manifest;
  final LawPackError? error;

  /// The pack in use was revoked by the publisher and the app went back (data reloaded).
  final bool rolledBack;
  const LawPackCheckResult(this.status, {this.manifest, this.error, this.rolledBack = false});
}

/// Reloads every in-memory copy of the legal data from [LawPackFiles]; true when all of it loaded.
typedef LawDataReloader = Future<bool> Function();

/// Checks, downloads, verifies, installs, switches and rolls back law packs. No UI here.
class LawPackUpdater {
  final LawPackFiles files;
  final http.Client Function() _httpClient;
  final LawDataReloader reloader;
  final DateTime Function() _now;

  LawPackUpdater({
    required this.files,
    required this.reloader,
    http.Client Function()? httpClient,
    DateTime Function()? now,
  })  : _httpClient = httpClient ?? http.Client.new,
        _now = now ?? DateTime.now;

  static const kLastCheck = 'law_pack_last_check_ms';
  static const kCachedManifest = 'law_pack_cached_manifest';
  static const kSnoozedVersion = 'law_pack_snoozed_version';
  static const kSnoozedUntil = 'law_pack_snoozed_until_ms';
  static const kNotifiedVersion = 'law_pack_notified_version';

  bool get enabled => LawPackConfig.updatesEnabled && files.store != null;

  Future<DateTime?> lastCheckedAt() async {
    final ms = (await SharedPreferences.getInstance()).getInt(kLastCheck);
    return ms == null ? null : DateTime.fromMillisecondsSinceEpoch(ms);
  }

  // ---------- check ----------

  /// Reads the signed manifest (at most once per [LawPackConfig.checkInterval] unless [force]).
  /// Never throws: a failure is a result, and the data in use is untouched. [background]: the WorkManager
  /// task; it only reads and reports (revocations are applied by the app itself, where data is reloaded).
  Future<LawPackCheckResult> check({bool force = false, bool background = false}) async {
    if (!enabled) return const LawPackCheckResult(LawPackCheckStatus.disabled);
    await files.ensureReady();
    final prefs = await SharedPreferences.getInstance();
    final lastMs = prefs.getInt(kLastCheck);
    final last = lastMs == null ? null : DateTime.fromMillisecondsSinceEpoch(lastMs);
    if (!force && !LawPackPolicy.isCheckDue(last, _now(), LawPackConfig.checkInterval)) {
      final cached = await cachedAvailable();
      return cached != null
          ? LawPackCheckResult(LawPackCheckStatus.available, manifest: cached)
          : const LawPackCheckResult(LawPackCheckStatus.notDue);
    }

    final String body;
    final client = _httpClient();
    try {
      final r = await client
          .get(Uri.parse(LawPackConfig.latestManifestUrl), headers: {'Cache-Control': 'no-cache'})
          .timeout(LawPackConfig.manifestTimeout);
      if (r.statusCode != 200) {
        return const LawPackCheckResult(LawPackCheckStatus.failed, error: LawPackError.server);
      }
      body = utf8.decode(r.bodyBytes);
    } on TimeoutException {
      return const LawPackCheckResult(LawPackCheckStatus.failed, error: LawPackError.offline);
    } on SocketException {
      return const LawPackCheckResult(LawPackCheckStatus.failed, error: LawPackError.offline);
    } on http.ClientException {
      return const LawPackCheckResult(LawPackCheckStatus.failed, error: LawPackError.offline);
    } catch (_) {
      return const LawPackCheckResult(LawPackCheckStatus.failed, error: LawPackError.server);
    } finally {
      client.close();
    }

    final LawPackManifest m;
    try {
      m = await files.verifier.open(body);
    } on LawPackException catch (e) {
      AppLogger.w('Law pack manifest refused: ${e.code.name}');
      return LawPackCheckResult(LawPackCheckStatus.failed, error: e.code);
    }
    await prefs.setInt(kLastCheck, _now().millisecondsSinceEpoch);
    await prefs.setString(kCachedManifest, m.envelope);

    final rolledBack = background ? false : await applyRevocations(m.revokedPackVersions);
    if (LawPackPolicy.compat(m, appVersion: files.appVersion, supportedSchema: LawPackConfig.supportedSchemaVersion) !=
        LawPackCompat.ok) {
      return LawPackCheckResult(LawPackCheckStatus.incompatible, manifest: m, rolledBack: rolledBack);
    }
    return await isOffered(m)
        ? LawPackCheckResult(LawPackCheckStatus.available, manifest: m, rolledBack: rolledBack)
        : LawPackCheckResult(LawPackCheckStatus.upToDate, manifest: m, rolledBack: rolledBack);
  }

  /// The last verified manifest, if it is still an update for this device (so the banner survives a
  /// restart without network). Re-verified: a stored manifest is never trusted on its own.
  Future<LawPackManifest?> cachedAvailable() async {
    if (!enabled) return null;
    final raw = (await SharedPreferences.getInstance()).getString(kCachedManifest);
    if (raw == null) return null;
    try {
      final m = await files.verifier.open(raw);
      return await isOffered(m) ? m : null;
    } catch (_) {
      return null;
    }
  }

  /// Whether [m] is an update worth offering on this device.
  Future<bool> isOffered(LawPackManifest m) async {
    await files.ensureReady();
    final store = files.store;
    final bundled = files.bundled;
    if (store == null || bundled == null) return false;
    if (LawPackPolicy.compat(m, appVersion: files.appVersion, supportedSchema: LawPackConfig.supportedSchemaVersion) !=
        LawPackCompat.ok) {
      return false;
    }
    final state = await store.readState();
    if (state.bad.contains(m.packVersion) || state.revoked.contains(m.packVersion)) return false;
    final active = files.active;
    if (active?.version == m.packVersion) return false;
    if (!LawPackPolicy.packWinsOverBundled(
        pack: m, bundled: bundled, installedWithApp: files.appVersion, currentApp: files.appVersion)) {
      return false;
    }
    if (active != null) return m.publishedAt.isAfter(active.manifest.publishedAt);
    return !await _sameAsBundled(m);
  }

  final _sameCache = <String, bool>{};

  /// Same corpus build and the same bytes in every file the app also bundles = nothing new.
  Future<bool> _sameAsBundled(LawPackManifest m) async {
    final bundled = files.bundled;
    if (bundled == null || m.contentHash != bundled.contentHash) return false;
    final cached = _sameCache[m.sha256];
    if (cached != null) return cached;
    var same = true;
    for (final f in m.files) {
      String? sha;
      if (f.path == 'meaning/meaning_rules.json') {
        // The pack ships the constant's text with LF line ends (a CRLF checkout must not look "new").
        sha = crypto.sha256.convert(utf8.encode(meaningRulesJson.replaceAll('\r\n', '\n'))).toString();
      } else if (f.path == 'drafts/templates.json') {
        sha = crypto.sha256.convert(utf8.encode(draftTemplatesJson.replaceAll('\r\n', '\n'))).toString();
      } else {
        try {
          final data = await files.bundle.load('assets/${f.path}');
          sha = crypto.sha256.convert(data.buffer.asUint8List(data.offsetInBytes, data.lengthInBytes)).toString();
        } catch (_) {
          sha = null; // not bundled (e.g. life events): not something the app reads today
        }
      }
      if (sha != null && sha != f.sha256) {
        same = false;
        break;
      }
    }
    return _sameCache[m.sha256] = same;
  }

  // ---------- snooze / notification bookkeeping ----------

  Future<void> snooze(String packVersion) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(kSnoozedVersion, packVersion);
    await prefs.setInt(kSnoozedUntil, _now().add(LawPackConfig.snoozeDuration).millisecondsSinceEpoch);
  }

  Future<bool> bannerVisibleFor(String? packVersion) async {
    final prefs = await SharedPreferences.getInstance();
    final until = prefs.getInt(kSnoozedUntil);
    return LawPackPolicy.bannerVisible(
      availableVersion: packVersion,
      snoozedVersion: prefs.getString(kSnoozedVersion),
      snoozedUntil: until == null ? null : DateTime.fromMillisecondsSinceEpoch(until),
      now: _now(),
    );
  }

  // ---------- install ----------

  /// Downloads (resuming a partial file), verifies the archive and every file, unpacks into staging,
  /// parse-tests, switches atomically (the old pack stays as one-step rollback) and reloads the data.
  /// If anything fails, the data in use is unchanged (or restored) and a [LawPackException] is thrown.
  Future<ActiveLawPack> install(
    LawPackManifest m, {
    void Function(LawPackProgress)? onProgress,
    LawPackCancelToken? cancel,
  }) async {
    final store = files.store;
    if (store == null) throw const LawPackException(LawPackError.storage, 'updates are off');
    await files.ensureReady();
    if (LawPackPolicy.compat(m, appVersion: files.appVersion, supportedSchema: LawPackConfig.supportedSchemaVersion) !=
        LawPackCompat.ok) {
      throw const LawPackException(LawPackError.incompatible);
    }
    try {
      await _download(store, m, onProgress, cancel);
      _checkCancel(cancel);
      onProgress?.call(LawPackProgress(LawPackStage.verifying, m.sizeBytes, m.sizeBytes));
      if (await store.partSha256(m.sha256) != m.sha256) {
        await store.deletePart(m.sha256);
        throw const LawPackException(LawPackError.checksum, 'archive');
      }
      _checkCancel(cancel);
      onProgress?.call(LawPackProgress(LawPackStage.installing, m.sizeBytes, m.sizeBytes));
      try {
        await store.unpackToStaging(m);
      } on LawPackException catch (e) {
        await store.deletePart(m.sha256);
        await store.deleteStaging();
        if (e.code == LawPackError.corrupt) await _markBad(store, m.packVersion);
        rethrow;
      }
      _checkCancel(cancel);
      await store.promote(m.packVersion);
    } on FileSystemException catch (e) {
      throw LawPackException(LawPackError.storage, e.message);
    }

    // Switch: in memory first, then state.json (atomic), then reload every cache.
    onProgress?.call(LawPackProgress(LawPackStage.reloading, m.sizeBytes, m.sizeBytes));
    final before = await store.readState();
    final old = files.active;
    final ActiveLawPack pack;
    try {
      pack = await files.activate(m.packVersion);
    } on LawPackException {
      await _markBad(store, m.packVersion);
      await store.prune({if (old != null) old.version});
      rethrow;
    }
    await store.writeState(before.copyWith(
      active: () => m.packVersion,
      activeInstalledWithApp: () => files.appVersion,
      previous: () => old?.version == m.packVersion ? before.previous : old?.version,
      previousInstalledWithApp: () =>
          old?.version == m.packVersion ? before.previousInstalledWithApp : old?.installedWithApp,
    ));
    var ok = false;
    try {
      // A file that could not be read makes LawPackFiles drop to the bundled pack: that is a failure too.
      ok = await reloader() && files.active?.version == m.packVersion;
    } catch (e) {
      AppLogger.w('Law pack reload failed: $e');
    }
    if (!ok) {
      // Put everything back exactly as it was and never offer this pack again.
      files.setActive(old);
      await store.writeState(before.copyWith(bad: {...before.bad, m.packVersion}.toList()));
      await reloader();
      await store.prune({if (old != null) old.version, if (before.previous != null) before.previous!});
      throw const LawPackException(LawPackError.loadFailed);
    }
    final after = await store.readState();
    await store.prune({after.active!, if (after.previous != null) after.previous!});
    await store.deletePart(m.sha256);
    await store.deleteStaging();
    AppLogger.i('Law pack ${m.packVersion} installed (${m.provisionCount} provisions)');
    return pack;
  }

  void _checkCancel(LawPackCancelToken? c) {
    if (c?.isCancelled ?? false) throw const LawPackException(LawPackError.cancelled);
  }

  Future<void> _download(
    LawPackStore store,
    LawPackManifest m,
    void Function(LawPackProgress)? onProgress,
    LawPackCancelToken? cancel,
  ) async {
    var have = await store.partLength(m.sha256);
    if (have > m.sizeBytes) {
      await store.deletePart(m.sha256);
      have = 0;
    }
    onProgress?.call(LawPackProgress(LawPackStage.downloading, have, m.sizeBytes));
    if (have == m.sizeBytes) return;
    final client = _httpClient();
    cancel?._onCancel(client.close);
    IOSink? sink;
    try {
      final req = http.Request('GET', Uri.parse(LawPackConfig.archiveUrl(m.archivePath)));
      if (have > 0) req.headers['Range'] = 'bytes=$have-';
      final resp = await client.send(req).timeout(LawPackConfig.manifestTimeout);
      if (resp.statusCode == 416 && have > 0) {
        // The server says we already have it all (or the file changed): the hash check decides.
        await resp.stream.drain<void>();
        return;
      }
      if (resp.statusCode != 200 && resp.statusCode != 206) {
        await resp.stream.drain<void>();
        throw LawPackException(LawPackError.server, 'HTTP ${resp.statusCode}');
      }
      final append = resp.statusCode == 206 && have > 0;
      if (!append) have = 0; // the server ignored Range: start again
      final file = await store.partFile(m.sha256);
      sink = file.openWrite(mode: append ? FileMode.append : FileMode.write);
      await for (final chunk in resp.stream.timeout(LawPackConfig.downloadIdleTimeout)) {
        _checkCancel(cancel);
        sink.add(chunk);
        have += chunk.length;
        if (have > m.sizeBytes) throw const LawPackException(LawPackError.checksum, 'too long');
        onProgress?.call(LawPackProgress(LawPackStage.downloading, have, m.sizeBytes));
      }
      await sink.flush();
    } on LawPackException {
      rethrow;
    } catch (e) {
      if (cancel?.isCancelled ?? false) throw const LawPackException(LawPackError.cancelled);
      if (e is FileSystemException) throw LawPackException(LawPackError.storage, e.message);
      throw LawPackException(LawPackError.offline, e.runtimeType.toString());
    } finally {
      await sink?.close();
      client.close();
    }
  }

  Future<void> _markBad(LawPackStore store, String version) async {
    final s = await store.readState();
    if (!s.bad.contains(version)) await store.writeState(s.copyWith(bad: [...s.bad, version]));
  }

  // ---------- rollback ----------

  bool get canRollback => files.active != null;

  /// One step back: to the previous downloaded pack if it is still usable, else to the bundled pack.
  /// The pack left behind is snoozed so the banner does not immediately offer it again.
  Future<bool> rollback() async {
    final store = files.store;
    final current = files.active;
    if (store == null || current == null) return false;
    final state = await store.readState();
    final prev = await files.usableFromState(state.previous, state.previousInstalledWithApp);
    files.setActive(prev);
    await store.writeState(state.copyWith(
      active: () => prev?.version,
      activeInstalledWithApp: () => prev?.installedWithApp,
      previous: () => null,
      previousInstalledWithApp: () => null,
    ));
    final ok = await reloader();
    await store.prune({if (prev != null) prev.version});
    await snooze(current.version);
    AppLogger.i('Law pack rolled back from ${current.version} to ${prev?.version ?? 'the bundled pack'}');
    return ok;
  }

  /// Applies the publisher's revocations (from a verified manifest). True when the pack in use was
  /// revoked and the app went back to the previous pack or the bundled one.
  Future<bool> applyRevocations(List<String> revoked) async {
    final store = files.store;
    if (store == null || revoked.isEmpty) return false;
    final state = await store.readState();
    final merged = {...state.revoked, ...revoked}.toList();
    if (merged.length != state.revoked.length) await store.writeState(state.copyWith(revoked: merged));
    final active = files.active;
    if (active == null || !revoked.contains(active.version)) return false;
    final s = await store.readState();
    final prev = await files.usableFromState(s.previous, s.previousInstalledWithApp);
    files.setActive(prev);
    await store.writeState(s.copyWith(
      active: () => prev?.version,
      activeInstalledWithApp: () => prev?.installedWithApp,
      previous: () => null,
      previousInstalledWithApp: () => null,
    ));
    await reloader();
    await store.prune({if (prev != null) prev.version});
    AppLogger.w('Law pack ${active.version} was revoked by the publisher; now ${prev?.version ?? 'bundled'}');
    return true;
  }
}
