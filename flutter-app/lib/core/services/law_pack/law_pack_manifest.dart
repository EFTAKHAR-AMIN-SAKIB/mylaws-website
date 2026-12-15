import 'dart:convert';

import 'package:cryptography/cryptography.dart';

import '../../config/law_pack_public_key.dart';

/// Why a manifest, download or install was refused. The app never shows these codes; the UI maps
/// them to friendly sentences that always say the old data still works.
enum LawPackError {
  offline,
  server,
  badSignature,
  badManifest,
  incompatible,
  checksum,
  corrupt,
  loadFailed,
  storage,
  cancelled,
}

class LawPackException implements Exception {
  final LawPackError code;
  final String detail;
  const LawPackException(this.code, [this.detail = '']);
  @override
  String toString() => 'LawPackException(${code.name}${detail.isEmpty ? '' : ': $detail'})';
}

class LawPackFileEntry {
  final String path;
  final int sizeBytes;
  final String sha256;
  const LawPackFileEntry(this.path, this.sizeBytes, this.sha256);
}

/// A verified law-pack manifest. Only [LawPackVerifier.open] makes one, after the Ed25519 signature
/// over the payload bytes checked out against a key compiled into the app.
class LawPackManifest {
  final int schemaVersion;
  final String packVersion;
  final DateTime publishedAt;
  final String minAppVersion;
  final String corpusVersion;
  final String contentHash;
  final DateTime corpusPublishedAt;
  final String archivePath;
  final int sizeBytes;
  final String sha256;
  final int unpackedBytes;
  final Map<String, int> counts;
  final List<LawPackFileEntry> files;
  final Map<String, String> releaseNotes;
  final List<String> revokedPackVersions;

  /// The signed envelope exactly as served (stored next to the installed files and re-verified at start-up).
  final String envelope;

  const LawPackManifest({
    required this.schemaVersion,
    required this.packVersion,
    required this.publishedAt,
    required this.minAppVersion,
    required this.corpusVersion,
    required this.contentHash,
    required this.corpusPublishedAt,
    required this.archivePath,
    required this.sizeBytes,
    required this.sha256,
    required this.unpackedBytes,
    required this.counts,
    required this.files,
    required this.releaseNotes,
    required this.revokedPackVersions,
    required this.envelope,
  });

  int get provisionCount => counts['provisions'] ?? 0;
  String notes({required bool isBangla}) => releaseNotes[isBangla ? 'bn' : 'en'] ?? releaseNotes['en'] ?? '';
  LawPackFileEntry? file(String path) {
    for (final f in files) {
      if (f.path == path) return f;
    }
    return null;
  }

  /// Files the app cannot work without; a pack missing any of them is refused.
  static const requiredFiles = [
    'corpus/version.json',
    'corpus/acts.json',
    'corpus/provisions.json',
    'corpus/procedures.json',
    'offline_bank/bank.json',
    'offline_bank/concepts.json',
    'offline_bank/flows.json',
    'meaning/meaning_rules.json',
  ];

  static final _packVersionRe = RegExp(r'^\d{4}\.\d{2}\.\d{2}\.\d{4}(?:-[a-z0-9]{1,12})?$');
  static final _shaRe = RegExp(r'^[0-9a-f]{64}$');
  static final _pathRe = RegExp(r'^[a-z_]+/[a-z_]+\.json$');
  static final _semverRe = RegExp(r'^\d+\.\d+\.\d+$');

  static bool isSafePath(String p) => _pathRe.hasMatch(p) && !p.contains('..');

  /// Builds a manifest from the verified payload; throws [LawPackException] (badManifest) on any odd field.
  factory LawPackManifest.fromPayload(Map<String, dynamic> j, String envelope) {
    T need<T>(String k) {
      final v = j[k];
      if (v is! T) throw LawPackException(LawPackError.badManifest, 'field $k');
      return v;
    }

    DateTime date(String k) {
      final d = DateTime.tryParse(need<String>(k));
      if (d == null) throw LawPackException(LawPackError.badManifest, 'date $k');
      return d.toUtc();
    }

    final packVersion = need<String>('packVersion');
    if (!_packVersionRe.hasMatch(packVersion)) throw const LawPackException(LawPackError.badManifest, 'packVersion');
    final sha = need<String>('sha256');
    if (!_shaRe.hasMatch(sha)) throw const LawPackException(LawPackError.badManifest, 'sha256');
    final archivePath = need<String>('archivePath');
    if (archivePath != 'packs/$packVersion/law-pack.tar.gz') {
      throw const LawPackException(LawPackError.badManifest, 'archivePath');
    }
    final minApp = need<String>('minAppVersion');
    if (!_semverRe.hasMatch(minApp)) throw const LawPackException(LawPackError.badManifest, 'minAppVersion');
    final files = <LawPackFileEntry>[];
    final seen = <String>{};
    for (final f in need<List<dynamic>>('files')) {
      if (f is! Map) throw const LawPackException(LawPackError.badManifest, 'files');
      final path = f['path'];
      final size = f['sizeBytes'];
      final fsha = f['sha256'];
      if (path is! String || !isSafePath(path) || size is! int || size < 0 || fsha is! String || !_shaRe.hasMatch(fsha)) {
        throw const LawPackException(LawPackError.badManifest, 'file entry');
      }
      if (!seen.add(path)) throw const LawPackException(LawPackError.badManifest, 'duplicate file');
      files.add(LawPackFileEntry(path, size, fsha));
    }
    for (final r in requiredFiles) {
      if (!seen.contains(r)) throw LawPackException(LawPackError.badManifest, 'missing $r');
    }
    final size = need<int>('sizeBytes');
    if (size <= 0) throw const LawPackException(LawPackError.badManifest, 'sizeBytes');
    final notes = <String, String>{};
    (need<Map<String, dynamic>>('releaseNotes')).forEach((k, v) {
      if (v is String) notes[k] = v;
    });
    final counts = <String, int>{};
    ((j['counts'] as Map?) ?? const {}).forEach((k, v) {
      if (k is String && v is int) counts[k] = v;
    });
    return LawPackManifest(
      schemaVersion: need<int>('schemaVersion'),
      packVersion: packVersion,
      publishedAt: date('publishedAt'),
      minAppVersion: minApp,
      corpusVersion: need<String>('corpusVersion'),
      contentHash: need<String>('contentHash'),
      corpusPublishedAt: date('corpusPublishedAt'),
      archivePath: archivePath,
      sizeBytes: size,
      sha256: sha,
      unpackedBytes: (j['unpackedBytes'] as int?) ?? files.fold<int>(0, (n, f) => n + f.sizeBytes),
      counts: counts,
      files: files,
      releaseNotes: notes,
      revokedPackVersions: ((j['revokedPackVersions'] as List?) ?? const []).whereType<String>().toList(),
      envelope: envelope,
    );
  }
}

/// Opens a served manifest: Ed25519 signature over the exact payload bytes, by a trusted key.
class LawPackVerifier {
  final List<LawPackTrustedKey> keys;
  const LawPackVerifier([this.keys = lawPackTrustedKeys]);

  static const format = 'mylaws-law-pack-manifest/1';

  Future<LawPackManifest> open(String envelopeJson) async {
    final Map<String, dynamic> env;
    try {
      env = jsonDecode(envelopeJson) as Map<String, dynamic>;
    } catch (_) {
      throw const LawPackException(LawPackError.badManifest, 'not JSON');
    }
    if (env['format'] != format) throw const LawPackException(LawPackError.badManifest, 'format');
    final List<int> payload;
    final List<int> sig;
    try {
      payload = base64Decode(env['payload'] as String);
      sig = base64Decode(env['signature'] as String);
    } catch (_) {
      throw const LawPackException(LawPackError.badSignature, 'encoding');
    }
    if (sig.length != 64) throw const LawPackException(LawPackError.badSignature, 'length');
    final keyId = env['keyId'];
    // Try the named key first, then every trusted key (keyId is only a hint, the signature decides).
    final ordered = [...keys.where((k) => k.keyId == keyId), ...keys.where((k) => k.keyId != keyId)];
    var ok = false;
    for (final k in ordered) {
      final pub = SimplePublicKey(base64Decode(k.publicKeyBase64), type: KeyPairType.ed25519);
      if (await Ed25519().verify(payload, signature: Signature(sig, publicKey: pub))) {
        ok = true;
        break;
      }
    }
    if (!ok) throw const LawPackException(LawPackError.badSignature);
    final Map<String, dynamic> j;
    try {
      j = jsonDecode(utf8.decode(payload)) as Map<String, dynamic>;
    } catch (_) {
      throw const LawPackException(LawPackError.badManifest, 'payload');
    }
    return LawPackManifest.fromPayload(j, envelopeJson);
  }
}
