import 'dart:convert';
import 'dart:io';
import 'dart:isolate';

import 'package:archive/archive.dart';
import 'package:crypto/crypto.dart' as crypto;
import 'package:path/path.dart' as p;
import 'package:path_provider/path_provider.dart';

import '../../config/law_pack_config.dart';
import 'law_pack_content_check.dart';
import 'law_pack_manifest.dart';

/// Which downloaded pack is switched on, and the one before it (one-step rollback).
class LawPackState {
  final String? active;
  final String? activeInstalledWithApp;
  final String? previous;
  final String? previousInstalledWithApp;

  /// Pack versions the publisher revoked (from a signed manifest): never used again.
  final List<String> revoked;

  /// Pack versions whose content failed here (parse test or load): never offered again.
  final List<String> bad;

  const LawPackState({
    this.active,
    this.activeInstalledWithApp,
    this.previous,
    this.previousInstalledWithApp,
    this.revoked = const [],
    this.bad = const [],
  });

  static const empty = LawPackState();

  factory LawPackState.fromJson(Map<String, dynamic> j) => LawPackState(
        active: j['active'] as String?,
        activeInstalledWithApp: j['activeInstalledWithApp'] as String?,
        previous: j['previous'] as String?,
        previousInstalledWithApp: j['previousInstalledWithApp'] as String?,
        revoked: ((j['revoked'] as List?) ?? const []).whereType<String>().toList(),
        bad: ((j['bad'] as List?) ?? const []).whereType<String>().toList(),
      );

  Map<String, dynamic> toJson() => {
        'active': active,
        'activeInstalledWithApp': activeInstalledWithApp,
        'previous': previous,
        'previousInstalledWithApp': previousInstalledWithApp,
        'revoked': revoked,
        'bad': bad,
      };

  LawPackState copyWith({
    String? Function()? active,
    String? Function()? activeInstalledWithApp,
    String? Function()? previous,
    String? Function()? previousInstalledWithApp,
    List<String>? revoked,
    List<String>? bad,
  }) =>
      LawPackState(
        active: active != null ? active() : this.active,
        activeInstalledWithApp: activeInstalledWithApp != null ? activeInstalledWithApp() : this.activeInstalledWithApp,
        previous: previous != null ? previous() : this.previous,
        previousInstalledWithApp:
            previousInstalledWithApp != null ? previousInstalledWithApp() : this.previousInstalledWithApp,
        revoked: revoked ?? this.revoked,
        bad: bad ?? this.bad,
      );
}

/// Files of downloaded packs, under <app documents>/mylaws_law_pack (never the model folder):
///
///   state.json                     which pack is on (written atomically: temp file + rename)
///   packs/<version>/manifest.json  the signed manifest, re-verified at every start
///   packs/<version>/<pack files>   e.g. corpus/provisions.json
///   staging/<version>/             unpacked and parse-tested here, then renamed into packs/
///   downloads/<sha256>.part        resumable download (keyed by the archive hash, so never mixed up)
class LawPackStore {
  final Future<Directory> Function() _rootDir;
  LawPackStore({Future<Directory> Function()? rootDir}) : _rootDir = rootDir ?? _defaultRoot;

  static Future<Directory> _defaultRoot() async =>
      Directory(p.join((await getApplicationDocumentsDirectory()).path, LawPackConfig.folderName));

  Directory? _root;
  Future<Directory> root() async {
    final d = _root ??= await _rootDir();
    if (!await d.exists()) await d.create(recursive: true);
    return d;
  }

  Future<String> _packDir(String version) async => p.join((await root()).path, 'packs', version);

  Future<LawPackState> readState() async {
    try {
      final f = File(p.join((await root()).path, 'state.json'));
      if (!await f.exists()) return LawPackState.empty;
      return LawPackState.fromJson(jsonDecode(await f.readAsString()) as Map<String, dynamic>);
    } catch (_) {
      return LawPackState.empty; // unreadable state = bundled pack
    }
  }

  /// Atomic: a crash leaves either the old or the new state.json, never half of one.
  Future<void> writeState(LawPackState s) async {
    final dir = (await root()).path;
    final tmp = File(p.join(dir, 'state.json.tmp'));
    await tmp.writeAsString(jsonEncode(s.toJson()), flush: true);
    await tmp.rename(p.join(dir, 'state.json'));
  }

  Future<String?> readManifest(String version) async {
    final f = File(p.join(await _packDir(version), 'manifest.json'));
    return await f.exists() ? f.readAsString() : null;
  }

  Future<bool> hasPack(String version) async => Directory(await _packDir(version)).exists();

  Future<int?> fileSize(String version, String relPath) async {
    if (!LawPackManifest.isSafePath(relPath)) return null;
    final f = File(p.join(await _packDir(version), relPath));
    return await f.exists() ? await f.length() : null;
  }

  Future<String> readText(String version, String relPath) async {
    if (!LawPackManifest.isSafePath(relPath)) throw const LawPackException(LawPackError.corrupt, 'path');
    return File(p.join(await _packDir(version), relPath)).readAsString();
  }

  /// SHA-256 of every installed file, off the UI isolate (used for "is this pack still intact?").
  Future<bool> verifyFiles(LawPackManifest m) async {
    final dir = await _packDir(m.packVersion);
    final files = [for (final f in m.files) (f.path, f.sizeBytes, f.sha256)];
    return Isolate.run(() {
      for (final (rel, size, sha) in files) {
        final f = File(p.join(dir, rel));
        if (!f.existsSync() || f.lengthSync() != size) return false;
        if (crypto.sha256.convert(f.readAsBytesSync()).toString() != sha) return false;
      }
      return true;
    });
  }

  // ---------- download ----------

  Future<File> partFile(String archiveSha) async {
    final d = Directory(p.join((await root()).path, 'downloads'));
    if (!await d.exists()) await d.create(recursive: true);
    return File(p.join(d.path, '$archiveSha.part'));
  }

  Future<int> partLength(String archiveSha) async {
    final f = await partFile(archiveSha);
    return await f.exists() ? await f.length() : 0;
  }

  Future<String> partSha256(String archiveSha) async {
    final path = (await partFile(archiveSha)).path;
    return Isolate.run(() async => (await crypto.sha256.bind(File(path).openRead()).first).toString());
  }

  Future<void> deletePart(String archiveSha) async {
    final f = await partFile(archiveSha);
    if (await f.exists()) await f.delete();
  }

  Future<void> deleteAllParts() async {
    final d = Directory(p.join((await root()).path, 'downloads'));
    if (await d.exists()) await d.delete(recursive: true);
  }

  // ---------- install ----------

  /// Unpacks the downloaded archive into staging/<version>, checks every entry against [m] (no extra
  /// entry, no unsafe path, size and SHA-256 per file), parse-tests the content like the loaders will,
  /// then writes the signed manifest last. Runs off the UI isolate. Throws [LawPackException].
  Future<void> unpackToStaging(LawPackManifest m) async {
    final part = (await partFile(m.sha256)).path;
    final staging = p.join((await root()).path, 'staging', m.packVersion);
    await Isolate.run(() => _unpack(part, staging, m));
  }

  static void _unpack(String partPath, String stagingPath, LawPackManifest m) {
    final Archive archive;
    try {
      archive = TarDecoder().decodeBytes(gzip.decode(File(partPath).readAsBytesSync()));
    } catch (e) {
      throw LawPackException(LawPackError.corrupt, 'archive: $e');
    }
    final entries = <String, List<int>>{};
    for (final f in archive.files) {
      if (!f.isFile) continue;
      final name = f.name;
      if (!LawPackManifest.isSafePath(name) || m.file(name) == null || entries.containsKey(name)) {
        throw LawPackException(LawPackError.corrupt, 'unexpected entry $name');
      }
      entries[name] = f.content;
    }
    final texts = <String, String>{};
    for (final mf in m.files) {
      final bytes = entries[mf.path];
      if (bytes == null) throw LawPackException(LawPackError.corrupt, 'missing ${mf.path}');
      if (bytes.length != mf.sizeBytes || crypto.sha256.convert(bytes).toString() != mf.sha256) {
        throw LawPackException(LawPackError.checksum, mf.path);
      }
      try {
        texts[mf.path] = utf8.decode(bytes);
      } catch (_) {
        throw LawPackException(LawPackError.corrupt, '${mf.path} is not UTF-8');
      }
    }
    LawPackContentCheck.check(texts, m);

    final dir = Directory(stagingPath);
    if (dir.existsSync()) dir.deleteSync(recursive: true);
    for (final mf in m.files) {
      final f = File(p.join(stagingPath, mf.path));
      f.parent.createSync(recursive: true);
      f.writeAsBytesSync(entries[mf.path]!, flush: true);
    }
    File(p.join(stagingPath, 'manifest.json')).writeAsStringSync(m.envelope, flush: true);
  }

  /// Moves staging/<version> to packs/<version> with one directory rename (same volume).
  Future<void> promote(String version) async {
    final staging = Directory(p.join((await root()).path, 'staging', version));
    final target = Directory(await _packDir(version));
    if (!await staging.exists()) throw const LawPackException(LawPackError.storage, 'no staging');
    if (await target.exists()) await target.delete(recursive: true);
    await target.parent.create(recursive: true);
    await staging.rename(target.path);
  }

  Future<void> deleteStaging() async {
    final d = Directory(p.join((await root()).path, 'staging'));
    if (await d.exists()) await d.delete(recursive: true);
  }

  /// Deletes every installed pack except [keep]. Only touches this folder.
  Future<void> prune(Set<String> keep) async {
    final d = Directory(p.join((await root()).path, 'packs'));
    if (!await d.exists()) return;
    await for (final e in d.list()) {
      if (e is Directory && !keep.contains(p.basename(e.path))) await e.delete(recursive: true);
    }
  }
}
