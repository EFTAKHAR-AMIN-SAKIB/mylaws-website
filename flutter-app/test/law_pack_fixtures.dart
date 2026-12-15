import 'dart:convert';
import 'dart:io';

import 'package:archive/archive.dart';
import 'package:crypto/crypto.dart' as crypto;
import 'package:cryptography/cryptography.dart';
import 'package:flutter/foundation.dart' show FlutterError;
import 'package:flutter/services.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:mylaws/core/config/law_pack_public_key.dart';
import 'package:mylaws/core/services/law_pack/law_pack_files.dart';
import 'package:mylaws/core/services/law_pack/law_pack_manifest.dart';
import 'package:mylaws/core/services/law_pack/law_pack_store.dart';
import 'package:mylaws/core/services/offline_llm/meaning_rules.g.dart';

/// Small but real law packs for tests: a few real provisions, acts and bank intents from the app's
/// assets, signed with a throwaway Ed25519 key (never the production key).
class TestKeys {
  final SimpleKeyPair pair;
  final LawPackTrustedKey trusted;
  TestKeys._(this.pair, this.trusted);

  static Future<TestKeys> create() async {
    final pair = await Ed25519().newKeyPair();
    final pub = await pair.extractPublicKey();
    final id = crypto.sha256.convert(pub.bytes).toString().substring(0, 16);
    return TestKeys._(pair, LawPackTrustedKey(id, base64Encode(pub.bytes)));
  }

  LawPackVerifier get verifier => LawPackVerifier([trusted]);

  Future<String> sign(Map<String, dynamic> payload, {String? keyId}) async {
    final bytes = utf8.encode(jsonEncode(payload));
    final sig = await Ed25519().sign(bytes, keyPair: pair);
    return jsonEncode({
      'format': LawPackVerifier.format,
      'keyId': keyId ?? trusted.keyId,
      'payload': base64Encode(bytes),
      'signature': base64Encode(sig.bytes),
    });
  }
}

class _Real {
  static List<dynamic>? provisions;
  static List<dynamic>? acts;
  static Map<String, dynamic>? bank;
  static Map<String, dynamic>? concepts;
  static Map<String, dynamic>? flows;
  static void load() {
    provisions ??= jsonDecode(File('assets/corpus/provisions.json').readAsStringSync()) as List<dynamic>;
    acts ??= jsonDecode(File('assets/corpus/acts.json').readAsStringSync()) as List<dynamic>;
    bank ??= jsonDecode(File('assets/offline_bank/bank.json').readAsStringSync()) as Map<String, dynamic>;
    concepts ??= jsonDecode(File('assets/offline_bank/concepts.json').readAsStringSync()) as Map<String, dynamic>;
    flows ??= jsonDecode(File('assets/offline_bank/flows.json').readAsStringSync()) as Map<String, dynamic>;
  }
}

/// The data files of one pack (pack path -> text).
Map<String, String> packFiles({
  required String corpusVersion,
  required String contentHash,
  required DateTime corpusPublishedAt,
  int provisionCount = 3,
  String? marker,
  String? bankCorpusVersion,
  String meaningRules = meaningRulesJson,
}) {
  _Real.load();
  final provisions = [
    for (final p in _Real.provisions!.take(provisionCount)) Map<String, dynamic>.from(p as Map),
  ];
  if (marker != null) provisions.first['originalText'] = '${provisions.first['originalText']} $marker';
  final acts = _Real.acts!.take(2).toList();
  final bank = Map<String, dynamic>.from(_Real.bank!)
    ..['intents'] = (_Real.bank!['intents'] as List).take(3).toList()
    ..['corpusVersion'] = bankCorpusVersion ?? corpusVersion
    ..['corpusHash'] = contentHash;
  return {
    'corpus/version.json': jsonEncode({
      'corpusVersion': corpusVersion,
      'publishedAt': corpusPublishedAt.toUtc().toIso8601String(),
      'contentHash': contentHash,
      'provisionCount': provisions.length,
      'actsCount': acts.length,
      'procedureCount': 0,
    }),
    'corpus/acts.json': jsonEncode(acts),
    'corpus/provisions.json': jsonEncode(provisions),
    'corpus/procedures.json': '[]',
    'offline_bank/bank.json': jsonEncode(bank),
    'offline_bank/concepts.json': jsonEncode(_Real.concepts),
    'offline_bank/flows.json': jsonEncode(_Real.flows),
    'meaning/meaning_rules.json': meaningRules,
  };
}

List<int> tarGz(Map<String, List<int>> entries) {
  final a = Archive();
  final names = entries.keys.toList()..sort();
  for (final n in names) {
    a.addFile(ArchiveFile(n, entries[n]!.length, entries[n]!));
  }
  return gzip.encode(TarEncoder().encodeBytes(a));
}

class BuiltPack {
  final String version;
  final Map<String, dynamic> payload;
  final String envelope;
  final List<int> archive;
  BuiltPack(this.version, this.payload, this.envelope, this.archive);
}

/// Builds and signs a pack. The hooks let tests break exactly one thing.
Future<BuiltPack> buildPack(
  TestKeys keys, {
  required String version,
  required Map<String, String> files,
  DateTime? publishedAt,
  String minAppVersion = '1.0.0',
  int schemaVersion = 1,
  List<String> revoked = const [],
  List<int> Function(List<int> archive)? mutateArchive,
  void Function(Map<String, dynamic> payload)? mutatePayload,
  Map<String, List<int>> Function(Map<String, List<int>> entries)? mutateEntries,
}) async {
  final bytes = {for (final e in files.entries) e.key: utf8.encode(e.value)};
  var entries = mutateEntries != null ? mutateEntries(Map.of(bytes)) : bytes;
  var archive = tarGz(entries);
  if (mutateArchive != null) archive = mutateArchive(archive);
  final version_ = jsonDecode(files['corpus/version.json']!) as Map<String, dynamic>;
  final payload = <String, dynamic>{
    'schemaVersion': schemaVersion,
    'packVersion': version,
    'publishedAt': (publishedAt ?? DateTime.utc(2026, 12, 20)).toIso8601String(),
    'minAppVersion': minAppVersion,
    'corpusVersion': version_['corpusVersion'],
    'contentHash': version_['contentHash'],
    'corpusPublishedAt': version_['publishedAt'],
    'archivePath': 'packs/$version/law-pack.tar.gz',
    'sizeBytes': archive.length,
    'sha256': crypto.sha256.convert(archive).toString(),
    'unpackedBytes': bytes.values.fold<int>(0, (n, b) => n + b.length),
    'counts': {'provisions': (jsonDecode(files['corpus/provisions.json']!) as List).length},
    'files': [
      for (final k in (bytes.keys.toList()..sort()))
        {'path': k, 'sizeBytes': bytes[k]!.length, 'sha256': crypto.sha256.convert(bytes[k]!).toString()},
    ],
    'releaseNotes': {'bn': 'জন্ম নিবন্ধন সংশোধনের নতুন প্রক্রিয়া যোগ হয়েছে', 'en': 'New birth registration correction steps'},
    'revokedPackVersions': revoked,
  };
  mutatePayload?.call(payload);
  return BuiltPack(version, payload, await keys.sign(payload), archive);
}

/// An asset bundle with the "bundled" pack (asset path -> text).
class FakeBundle extends CachingAssetBundle {
  final Map<String, String> files;
  FakeBundle(this.files);

  factory FakeBundle.fromPack(Map<String, String> pack) =>
      FakeBundle({for (final e in pack.entries) if (e.key != 'meaning/meaning_rules.json') 'assets/${e.key}': e.value});

  @override
  Future<ByteData> load(String key) async {
    final s = files[key];
    if (s == null) throw FlutterError('missing asset $key');
    return ByteData.sublistView(Uint8List.fromList(utf8.encode(s)));
  }

  @override
  Future<String> loadString(String key, {bool cache = true}) async {
    final s = files[key];
    if (s == null) throw FlutterError('missing asset $key');
    return s;
  }
}

/// A server for the latest manifest and pack archives, with byte ranges (like cloudflare/law-pack).
class FakeServer {
  String? latest;
  final archives = <String, List<int>>{};
  int requests = 0;
  final rangeHeaders = <String?>[];
  bool offline = false;

  /// Stop the archive body after this many bytes (simulates a dropped connection).
  int? cutAfter;

  void publish(BuiltPack p, {bool asLatest = true}) {
    archives['packs/${p.version}/law-pack.tar.gz'] = p.archive;
    if (asLatest) latest = p.envelope;
  }

  http.Client client() => MockClient.streaming((req, body) async {
        requests++;
        if (offline) throw const SocketException('offline');
        final path = req.url.path;
        if (path.endsWith('/v1/latest/manifest.json')) {
          if (latest == null) return http.StreamedResponse(const Stream.empty(), 404);
          final b = utf8.encode(latest!);
          return http.StreamedResponse(Stream.value(b), 200, contentLength: b.length);
        }
        final key = path.substring(path.indexOf('/v1/') + 4);
        final data = archives[key];
        if (data == null) return http.StreamedResponse(const Stream.empty(), 404);
        final range = req.headers['Range'];
        rangeHeaders.add(range);
        var start = 0;
        if (range != null) {
          start = int.parse(RegExp(r'bytes=(\d+)-').firstMatch(range)!.group(1)!);
          if (start >= data.length) return http.StreamedResponse(const Stream.empty(), 416);
        }
        var slice = data.sublist(start);
        final cut = cutAfter;
        if (cut != null && slice.length > cut) {
          cutAfter = null;
          final head = slice.sublist(0, cut);
          return http.StreamedResponse(
            Stream.fromIterable([head]).asyncExpand((c) async* {
              yield c;
              throw const SocketException('connection dropped');
            }),
            range != null ? 206 : 200,
          );
        }
        return http.StreamedResponse(Stream.value(slice), range != null ? 206 : 200, contentLength: slice.length);
      });
}

Future<LawPackFiles> newFiles(Directory root, FakeBundle bundle, TestKeys keys, {String appVersion = '1.2.1'}) async {
  final f = LawPackFiles(
    bundle: bundle,
    store: LawPackStore(rootDir: () async => root),
    verifier: keys.verifier,
    appVersion: appVersion,
  );
  await f.ensureReady();
  return f;
}
