import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:mylaws/core/services/bangla_spelling.dart';
import 'package:mylaws/core/services/offline_topic_guides.dart';
import 'package:mylaws/domain/models/answer_request.dart';
import 'package:mylaws/core/config/law_pack_config.dart';
import 'package:mylaws/core/config/law_pack_public_key.dart';
import 'package:mylaws/core/data/legal_provisions_catalog.dart';
import 'package:mylaws/core/services/law_pack/law_pack_background.dart';
import 'package:mylaws/core/services/law_pack/law_pack_files.dart';
import 'package:mylaws/core/services/law_pack/law_pack_manifest.dart';
import 'package:mylaws/core/services/law_pack/law_pack_policy.dart';
import 'package:mylaws/core/services/law_pack/law_pack_store.dart';
import 'package:mylaws/core/services/law_pack/law_pack_updater.dart';
import 'package:mylaws/core/services/offline_bank/offline_bank.dart';
import 'package:mylaws/core/services/offline_legal_inference_engine.dart';
import 'package:mylaws/core/services/offline_llm/meaning_rules.g.dart';
import 'package:mylaws/core/services/offline_llm/offline_meaning_validator.dart';
import 'package:mylaws/domain/drafts/draft_template_catalog.dart';
import 'package:mylaws/domain/drafts/draft_templates.g.dart';
import 'package:mylaws/domain/models/draft_document.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'law_pack_fixtures.dart';

/// Over-the-air law packs (docs/OTA_LAW_PACK.md): the bundled pack is the default and the guaranteed
/// fallback; a downloaded pack is used only when every check passes.
void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  late TestKeys keys;
  late Directory root;
  late Map<String, String> bundledPack;
  late FakeBundle bundle;
  final bundledAt = DateTime.utc(2026, 12, 1);

  Map<String, String> newer(String marker, {int day = 10, String? corpus, String? hash}) => packFiles(
        corpusVersion: corpus ?? 'ota-$day',
        contentHash: hash ?? 'hash-$day',
        corpusPublishedAt: DateTime.utc(2026, 12, day),
        marker: marker,
      );

  setUpAll(() async {
    keys = await TestKeys.create();
    bundledPack = packFiles(corpusVersion: 'bundled-1', contentHash: 'hash-bundled', corpusPublishedAt: bundledAt);
    bundle = FakeBundle.fromPack(bundledPack);
  });

  setUp(() async {
    SharedPreferences.setMockInitialValues({});
    root = await Directory.systemTemp.createTemp('law_pack_test_');
  });

  tearDown(() async {
    if (await root.exists()) await root.delete(recursive: true);
  });

  /// A reloader that reads every data file the way the loaders do.
  LawDataReloader readAll(LawPackFiles f, {bool ok = true}) => () async {
        for (final p in [
          'assets/corpus/version.json',
          'assets/corpus/acts.json',
          'assets/corpus/provisions.json',
          'assets/corpus/procedures.json',
          'assets/offline_bank/bank.json',
          'assets/offline_bank/concepts.json',
          'assets/offline_bank/flows.json',
        ]) {
          await f.loadString(p);
        }
        return ok;
      };

  Future<(LawPackFiles, LawPackUpdater, FakeServer)> setup({String appVersion = '1.2.1', bool reloadOk = true}) async {
    final files = await newFiles(root, bundle, keys, appVersion: appVersion);
    final server = FakeServer();
    final updater = LawPackUpdater(files: files, reloader: readAll(files, ok: reloadOk), httpClient: server.client);
    return (files, updater, server);
  }

  String versionOf(String json) => (jsonDecode(json) as Map<String, dynamic>)['corpusVersion'] as String;

  group('config', () {
    test('LawPackConfig.appVersion is the pubspec version', () {
      final m = RegExp(r'^version:\s*(\d+\.\d+\.\d+)', multiLine: true).firstMatch(File('pubspec.yaml').readAsStringSync());
      expect(LawPackConfig.appVersion, m!.group(1));
    });

    test('the app trusts at least one 32-byte Ed25519 public key', () {
      expect(lawPackTrustedKeys, isNotEmpty);
      for (final k in lawPackTrustedKeys) {
        expect(base64Decode(k.publicKeyBase64), hasLength(32));
        expect(k.keyId, matches(RegExp(r'^[0-9a-f]{16}$')));
      }
    });

    test('the pack folder is never the on-device model folder', () {
      expect(LawPackConfig.folderName, isNot('mylaws_models'));
    });
  });

  group('manifest', () {
    test('parses a signed manifest', () async {
      final p = await buildPack(keys, version: '2026.12.20.0930', files: newer('M'));
      final m = await keys.verifier.open(p.envelope);
      expect(m.packVersion, '2026.12.20.0930');
      expect(m.corpusVersion, 'ota-10');
      expect(m.files, hasLength(8));
      expect(m.sha256, p.payload['sha256']);
      expect(m.notes(isBangla: true), contains('জন্ম নিবন্ধন'));
      expect(m.provisionCount, 3);
    });

    test('a bad signature is rejected', () async {
      final p = await buildPack(keys, version: '2026.12.20.0930', files: newer('M'));
      final env = jsonDecode(p.envelope) as Map<String, dynamic>;
      final payload = jsonDecode(utf8.decode(base64Decode(env['payload'] as String))) as Map<String, dynamic>;
      payload['minAppVersion'] = '0.0.1'; // tampered after signing
      env['payload'] = base64Encode(utf8.encode(jsonEncode(payload)));
      await expectLater(keys.verifier.open(jsonEncode(env)),
          throwsA(isA<LawPackException>().having((e) => e.code, 'code', LawPackError.badSignature)));

      final other = await TestKeys.create(); // right format, wrong key
      final foreign = await buildPack(other, version: '2026.12.20.0930', files: newer('M'));
      await expectLater(keys.verifier.open(foreign.envelope),
          throwsA(isA<LawPackException>().having((e) => e.code, 'code', LawPackError.badSignature)));
    });

    test('the production keys do not accept a test-signed manifest', () async {
      final p = await buildPack(keys, version: '2026.12.20.0930', files: newer('M'));
      await expectLater(const LawPackVerifier().open(p.envelope), throwsA(isA<LawPackException>()));
    });

    test('unsafe paths and odd fields are refused even when signed', () async {
      for (final mutate in <void Function(Map<String, dynamic>)>[
        (j) => (j['files'] as List).add({'path': '../evil.json', 'sizeBytes': 1, 'sha256': 'a' * 64}),
        (j) => j['archivePath'] = 'packs/other/law-pack.tar.gz',
        (j) => j['sha256'] = 'not-a-hash',
        (j) => (j['files'] as List).removeWhere((f) => (f as Map)['path'] == 'offline_bank/bank.json'),
      ]) {
        final p = await buildPack(keys, version: '2026.12.20.0930', files: newer('M'), mutatePayload: mutate);
        await expectLater(keys.verifier.open(p.envelope),
            throwsA(isA<LawPackException>().having((e) => e.code, 'code', LawPackError.badManifest)));
      }
    });
  });

  group('policy', () {
    test('version comparison', () {
      expect(LawPackPolicy.compareVersions('1.2.1', '1.2.1'), 0);
      expect(LawPackPolicy.compareVersions('1.10.0', '1.9.9'), 1);
      expect(LawPackPolicy.compareVersions('1.2', '1.2.1'), -1);
    });

    test('snooze: hidden for ~3 days for the same pack, a newer pack shows at once', () {
      final now = DateTime(2026, 12, 15, 10);
      final until = now.add(LawPackConfig.snoozeDuration);
      bool v(String? avail, DateTime at) =>
          LawPackPolicy.bannerVisible(availableVersion: avail, snoozedVersion: 'A', snoozedUntil: until, now: at);
      expect(v('A', now), isFalse);
      expect(v('A', now.add(const Duration(days: 2))), isFalse);
      expect(v('A', now.add(const Duration(days: 3))), isTrue);
      expect(v('B', now), isTrue);
      expect(v(null, now), isFalse);
      expect(LawPackPolicy.bannerVisible(availableVersion: 'A', snoozedVersion: null, snoozedUntil: null, now: now),
          isTrue);
    });

    test('check cadence: at most once per 12 h', () {
      final now = DateTime(2026, 12, 15, 12);
      expect(LawPackPolicy.isCheckDue(null, now, LawPackConfig.checkInterval), isTrue);
      expect(LawPackPolicy.isCheckDue(now.subtract(const Duration(hours: 11)), now, LawPackConfig.checkInterval),
          isFalse);
      expect(LawPackPolicy.isCheckDue(now.subtract(const Duration(hours: 12)), now, LawPackConfig.checkInterval),
          isTrue);
    });

    test('bundled newer than downloaded wins; same corpus only for the same app build', () async {
      final bundled = BundledLawData(
          corpusVersion: 'b', contentHash: 'H', publishedAt: DateTime.utc(2026, 12, 10), provisionCount: 3);
      Future<LawPackManifest> m(DateTime corpusAt, String hash) async {
        final files = packFiles(corpusVersion: 'x', contentHash: hash, corpusPublishedAt: corpusAt);
        return keys.verifier.open((await buildPack(keys, version: '2026.12.20.0930', files: files)).envelope);
      }

      bool wins(LawPackManifest p, String installed, String current) =>
          LawPackPolicy.packWinsOverBundled(pack: p, bundled: bundled, installedWithApp: installed, currentApp: current);
      expect(wins(await m(DateTime.utc(2026, 12, 11), 'N'), '1.2.1', '1.3.0'), isTrue); // newer corpus
      expect(wins(await m(DateTime.utc(2026, 12, 9), 'O'), '1.2.1', '1.2.1'), isFalse); // older corpus
      final same = await m(DateTime.utc(2026, 12, 10), 'H');
      expect(wins(same, '1.2.1', '1.2.1'), isTrue); // bank-only update, same app build
      expect(wins(same, '1.2.1', '1.3.0'), isFalse); // after an APK update the bundle wins
    });
  });

  group('install, switch and rollback', () {
    test('nothing installed: every file comes from the bundle', () async {
      final (files, _, _) = await setup();
      expect(files.active, isNull);
      expect(versionOf(await files.loadString('assets/corpus/version.json')), 'bundled-1');
      expect(await files.loadMeaningRules(), isNull);
    });

    test('check finds an update, install switches atomically and keeps the previous pack', () async {
      final (files, updater, server) = await setup();
      final v1 = await buildPack(keys, version: '2026.12.10.0900', files: newer('OTA-ONE', day: 10),
          publishedAt: DateTime.utc(2026, 12, 10, 9));
      server.publish(v1);

      final r = await updater.check(force: true);
      expect(r.status, LawPackCheckStatus.available);
      expect(r.manifest!.sizeBytes, v1.archive.length);

      final stages = <LawPackStage>{};
      await updater.install(r.manifest!, onProgress: (p) => stages.add(p.stage));
      expect(stages, containsAll(LawPackStage.values));
      expect(files.active!.version, '2026.12.10.0900');
      expect(versionOf(await files.loadString('assets/corpus/version.json')), 'ota-10');
      expect(await files.loadString('assets/corpus/provisions.json'), contains('OTA-ONE'));
      expect(await files.loadMeaningRules(), meaningRulesJson);

      final v2 = await buildPack(keys, version: '2026.12.12.0900', files: newer('OTA-TWO', day: 12),
          publishedAt: DateTime.utc(2026, 12, 12, 9));
      server.publish(v2);
      final r2 = await updater.check(force: true);
      expect(r2.status, LawPackCheckStatus.available);
      await updater.install(r2.manifest!);
      final state = await files.store!.readState();
      expect(state.active, '2026.12.12.0900');
      expect(state.previous, '2026.12.10.0900');
      expect(Directory('${root.path}/staging').existsSync(), isFalse);
      expect(Directory('${root.path}/downloads').listSync(), isEmpty);

      // A fresh start reads the same choice back from state.json (re-verified).
      final again = await newFiles(root, bundle, keys);
      expect(again.active!.version, '2026.12.12.0900');

      // One step back, then back to the bundle.
      expect(await updater.rollback(), isTrue);
      expect(files.active!.version, '2026.12.10.0900');
      expect(await files.loadString('assets/corpus/provisions.json'), contains('OTA-ONE'));
      expect(await updater.rollback(), isTrue);
      expect(files.active, isNull);
      expect(versionOf(await files.loadString('assets/corpus/version.json')), 'bundled-1');
      expect(Directory('${root.path}/packs').listSync(), isEmpty);
      // The pack left behind is snoozed, so the banner does not offer it again right away.
      expect(await updater.bannerVisibleFor('2026.12.10.0900'), isFalse);
    });

    test('the same pack is not offered twice, an older one is never offered', () async {
      final (files, updater, server) = await setup();
      final v1 = await buildPack(keys, version: '2026.12.10.0900', files: newer('A', day: 10),
          publishedAt: DateTime.utc(2026, 12, 10, 9));
      server.publish(v1);
      await updater.install((await updater.check(force: true)).manifest!);
      expect((await updater.check(force: true)).status, LawPackCheckStatus.upToDate);
      final old = await buildPack(keys, version: '2026.12.09.0900', files: newer('B', day: 9),
          publishedAt: DateTime.utc(2026, 12, 9, 9));
      server.publish(old);
      expect((await updater.check(force: true)).status, LawPackCheckStatus.upToDate);
      expect(files.active!.version, '2026.12.10.0900');
    });

    test('a pack identical to the bundle is not offered', () async {
      final (_, updater, server) = await setup();
      server.publish(await buildPack(keys, version: '2026.12.10.0900', files: bundledPack));
      expect((await updater.check(force: true)).status, LawPackCheckStatus.upToDate);
    });

    test('archive sha256 mismatch is rejected and nothing changes', () async {
      final (files, updater, server) = await setup();
      final p = await buildPack(keys, version: '2026.12.10.0900', files: newer('X'));
      server.publish(p);
      final m = (await updater.check(force: true)).manifest!;
      server.archives['packs/2026.12.10.0900/law-pack.tar.gz'] = [...p.archive]..[40] ^= 0xff;
      await expectLater(updater.install(m),
          throwsA(isA<LawPackException>().having((e) => e.code, 'code', LawPackError.checksum)));
      expect(files.active, isNull);
      expect(versionOf(await files.loadString('assets/corpus/version.json')), 'bundled-1');
      expect(await files.store!.partLength(m.sha256), 0); // the bad download is gone, a retry starts clean
    });

    test('a file whose sha256 differs from the manifest is rejected', () async {
      final (files, updater, server) = await setup();
      // The archive is consistent with its own sha256, but one file is not what the manifest signed.
      final p = await buildPack(keys, version: '2026.12.10.0900', files: newer('X'), mutateEntries: (e) {
        e['corpus/acts.json'] = utf8.encode('[{"id":"forged"}]');
        return e;
      });
      server.publish(p);
      await expectLater(updater.install((await updater.check(force: true)).manifest!),
          throwsA(isA<LawPackException>().having((e) => e.code, 'code', LawPackError.checksum)));
      expect(files.active, isNull);
    });

    test('a corrupt archive falls back to the bundle and is never offered again', () async {
      final (files, updater, server) = await setup();
      final p = await buildPack(keys, version: '2026.12.10.0900', files: newer('X'),
          mutateArchive: (_) => utf8.encode('this is not a gzip file at all'));
      server.publish(p);
      final m = (await updater.check(force: true)).manifest!;
      await expectLater(updater.install(m),
          throwsA(isA<LawPackException>().having((e) => e.code, 'code', LawPackError.corrupt)));
      expect(files.active, isNull);
      expect(versionOf(await files.loadString('assets/corpus/version.json')), 'bundled-1');
      expect((await files.store!.readState()).bad, contains('2026.12.10.0900'));
      expect((await updater.check(force: true)).status, LawPackCheckStatus.upToDate);
    });

    test('a bank built for another corpus fails the parse test', () async {
      final (files, updater, server) = await setup();
      final bad = packFiles(
          corpusVersion: 'ota-10', contentHash: 'h', corpusPublishedAt: DateTime.utc(2026, 12, 10),
          bankCorpusVersion: 'something-else');
      server.publish(await buildPack(keys, version: '2026.12.10.0900', files: bad));
      await expectLater(updater.install((await updater.check(force: true)).manifest!),
          throwsA(isA<LawPackException>().having((e) => e.code, 'code', LawPackError.corrupt)));
      expect(files.active, isNull);
    });

    test('broken draft templates fail the parse test; templates of an unknown schema are left alone', () async {
      final (files, updater, server) = await setup();
      final bad = Map.of(newer('X'))
        ..['drafts/templates.json'] = '{"schema":"mylaws-draft-templates/1","templatesVersion":"9.0.0","fields":{},"templates":[{"id":"gd"}]}';
      server.publish(await buildPack(keys, version: '2026.12.10.0900', files: bad));
      await expectLater(updater.install((await updater.check(force: true)).manifest!),
          throwsA(isA<LawPackException>().having((e) => e.code, 'code', LawPackError.corrupt)));
      expect(files.active, isNull);

      final future = Map.of(newer('Y', day: 11))..['drafts/templates.json'] = '{"schema":"mylaws-draft-templates/2"}';
      server.publish(await buildPack(keys, version: '2026.12.11.0900', files: future));
      await updater.install((await updater.check(force: true)).manifest!);
      expect(files.active!.version, '2026.12.11.0900');
      expect(DraftTemplateCatalog.usePackJson(await files.loadDraftTemplates()), isFalse);
      expect(DraftTemplateCatalog.instance, same(DraftTemplateCatalog.bundled));
    });

    test('broken meaning rules fail the parse test', () async {
      final (files, updater, server) = await setup();
      final bad = Map.of(newer('X'))..['meaning/meaning_rules.json'] = '{"schema":"mylaws-meaning-rules/1"}';
      server.publish(await buildPack(keys, version: '2026.12.10.0900', files: bad));
      await expectLater(updater.install((await updater.check(force: true)).manifest!), throwsA(isA<LawPackException>()));
      expect(files.active, isNull);
    });

    test('incompatible schema or minAppVersion is ignored', () async {
      final (files, updater, server) = await setup();
      server.publish(await buildPack(keys, version: '2026.12.10.0900', files: newer('X'), schemaVersion: 2));
      expect((await updater.check(force: true)).status, LawPackCheckStatus.incompatible);
      server.publish(await buildPack(keys, version: '2026.12.10.0901', files: newer('X'), minAppVersion: '9.0.0'));
      final r = await updater.check(force: true);
      expect(r.status, LawPackCheckStatus.incompatible);
      expect(await updater.isOffered(r.manifest!), isFalse);
      await expectLater(updater.install(r.manifest!), throwsA(isA<LawPackException>()));
      expect(files.active, isNull);
    });

    test('a bad signature from the server is ignored, the data in use is untouched', () async {
      final (files, updater, server) = await setup();
      final other = await TestKeys.create();
      server.publish(await buildPack(other, version: '2026.12.10.0900', files: newer('X')));
      final r = await updater.check(force: true);
      expect(r.status, LawPackCheckStatus.failed);
      expect(r.error, LawPackError.badSignature);
      expect(files.active, isNull);
    });

    test('offline: the check fails quietly', () async {
      final (_, updater, server) = await setup();
      server.offline = true;
      final r = await updater.check(force: true);
      expect(r.status, LawPackCheckStatus.failed);
      expect(r.error, LawPackError.offline);
    });

    test('a dropped download resumes with a Range request', () async {
      final (files, updater, server) = await setup();
      final p = await buildPack(keys, version: '2026.12.10.0900', files: newer('R'));
      server.publish(p);
      final m = (await updater.check(force: true)).manifest!;
      server.cutAfter = 2000;
      await expectLater(updater.install(m),
          throwsA(isA<LawPackException>().having((e) => e.code, 'code', LawPackError.offline)));
      expect(await files.store!.partLength(m.sha256), 2000);
      await updater.install(m);
      expect(server.rangeHeaders.last, 'bytes=2000-');
      expect(files.active!.version, '2026.12.10.0900');
    });

    test('a cancelled download keeps the old data', () async {
      final (files, updater, server) = await setup();
      server.publish(await buildPack(keys, version: '2026.12.10.0900', files: newer('C')));
      final m = (await updater.check(force: true)).manifest!;
      final token = LawPackCancelToken()..cancel();
      await expectLater(updater.install(m, cancel: token),
          throwsA(isA<LawPackException>().having((e) => e.code, 'code', LawPackError.cancelled)));
      expect(files.active, isNull);
    });

    test('if the reload fails, the old data is restored and the pack is marked bad', () async {
      final (files, _, server) = await setup();
      final updater = LawPackUpdater(files: files, reloader: readAll(files, ok: false), httpClient: server.client);
      server.publish(await buildPack(keys, version: '2026.12.10.0900', files: newer('L')));
      await expectLater(updater.install((await updater.check(force: true)).manifest!),
          throwsA(isA<LawPackException>().having((e) => e.code, 'code', LawPackError.loadFailed)));
      expect(files.active, isNull);
      expect((await files.store!.readState()).active, isNull);
      expect((await files.store!.readState()).bad, contains('2026.12.10.0900'));
    });

    test('a revoked pack is dropped on the next check (rollback = re-point the manifest)', () async {
      final (files, updater, server) = await setup();
      final good = await buildPack(keys, version: '2026.12.10.0900', files: newer('GOOD', day: 10),
          publishedAt: DateTime.utc(2026, 12, 10, 9));
      server.publish(good);
      await updater.install((await updater.check(force: true)).manifest!);
      final bad = await buildPack(keys, version: '2026.12.12.0900', files: newer('BAD', day: 12),
          publishedAt: DateTime.utc(2026, 12, 12, 9));
      server.publish(bad);
      await updater.install((await updater.check(force: true)).manifest!);
      expect(files.active!.version, '2026.12.12.0900');

      // The publisher re-points latest to the good pack and revokes the bad one.
      server.latest = (await buildPack(keys, version: '2026.12.10.0900', files: newer('GOOD', day: 10),
              publishedAt: DateTime.utc(2026, 12, 10, 9), revoked: ['2026.12.12.0900']))
          .envelope;
      final r = await updater.check(force: true);
      expect(r.rolledBack, isTrue);
      expect(files.active!.version, '2026.12.10.0900');
      expect(await files.loadString('assets/corpus/provisions.json'), contains('GOOD'));
      final again = await newFiles(root, bundle, keys);
      expect(again.active!.version, '2026.12.10.0900');
    });
  });

  group('start-up checks', () {
    Future<void> installOne(String version, Map<String, String> data) async {
      final (_, updater, server) = await setup();
      server.publish(await buildPack(keys, version: version, files: data));
      await updater.install((await updater.check(force: true)).manifest!);
    }

    test('after an APK update that bundles a newer pack, the bundle wins and the old pack is removed', () async {
      await installOne('2026.12.10.0900', newer('OLD', day: 10));
      final newerBundle = FakeBundle.fromPack(
          packFiles(corpusVersion: 'apk-2', contentHash: 'hash-apk', corpusPublishedAt: DateTime.utc(2026, 12, 14)));
      final files = await newFiles(root, newerBundle, keys, appVersion: '1.3.0');
      expect(files.active, isNull);
      expect(versionOf(await files.loadString('assets/corpus/version.json')), 'apk-2');
      expect((await files.store!.readState()).active, isNull);
      expect(Directory('${root.path}/packs').listSync(), isEmpty);
    });

    test('a damaged installed file sends the app back to the bundle', () async {
      await installOne('2026.12.10.0900', newer('D', day: 10));
      File('${root.path}/packs/2026.12.10.0900/offline_bank/bank.json').writeAsStringSync('{}');
      final files = await newFiles(root, bundle, keys);
      expect(files.active, isNull);
      expect(versionOf(await files.loadString('assets/corpus/version.json')), 'bundled-1');
    });

    test('a manifest edited on the device is not trusted', () async {
      await installOne('2026.12.10.0900', newer('E', day: 10));
      final f = File('${root.path}/packs/2026.12.10.0900/manifest.json');
      final env = jsonDecode(f.readAsStringSync()) as Map<String, dynamic>;
      env['signature'] = base64Encode(List.filled(64, 1));
      f.writeAsStringSync(jsonEncode(env));
      final files = await newFiles(root, bundle, keys);
      expect(files.active, isNull);
    });

    test('an unreadable state.json means the bundle', () async {
      await installOne('2026.12.10.0900', newer('S', day: 10));
      File('${root.path}/state.json').writeAsStringSync('{not json');
      final files = await newFiles(root, bundle, keys);
      expect(files.active, isNull);
    });

    test('no storage at all (web, tests): the bundle, exactly as before', () async {
      final files = LawPackFiles(bundle: bundle, store: null, verifier: keys.verifier);
      expect(versionOf(await files.loadString('assets/corpus/version.json')), 'bundled-1');
    });
  });

  group('the app answers from the new data without a restart', () {
    test('catalog, corpus version, offline bank and meaning rules reload in place', () async {
      final previous = LawPackFiles.instance;
      addTearDown(() async {
        LawPackFiles.instance = previous;
        await OfflineLegalInferenceEngine.reloadLawData(); // back to the real bundled assets
      });
      final files = await newFiles(root, bundle, keys);
      LawPackFiles.instance = files;
      final server = FakeServer();
      final updater = LawPackUpdater(
          files: files, reloader: OfflineLegalInferenceEngine.reloadLawData, httpClient: server.client);
      expect(await OfflineLegalInferenceEngine.reloadLawData(), isTrue);
      expect(OfflineLegalInferenceEngine.corpusVersion, 'bundled-1');
      final firstId = (jsonDecode(bundledPack['corpus/provisions.json']!) as List).first['id'] as String;
      expect(LegalProvisionsCatalog.getBundledById(firstId)!.originalText, isNot(contains('OTA-LIVE')));

      server.publish(await buildPack(keys, version: '2026.12.10.0900', files: newer('OTA-LIVE', day: 10)));
      await updater.install((await updater.check(force: true)).manifest!);
      expect(OfflineLegalInferenceEngine.corpusVersion, 'ota-10');
      expect(OfflineBank.instance?.corpusVersion, 'ota-10');
      expect(LegalProvisionsCatalog.getBundledById(firstId)!.originalText, contains('OTA-LIVE'));

      await updater.rollback();
      expect(OfflineLegalInferenceEngine.corpusVersion, 'bundled-1');
      expect(LegalProvisionsCatalog.getBundledById(firstId)!.originalText, isNot(contains('OTA-LIVE')));
    });
  });

  group('guides and spelling words from the pack', () {
    const guidesPath = 'offline_bank/guides.json', spellingPath = 'offline_bank/spelling.json';
    final realGuides = File('assets/$guidesPath').readAsStringSync();
    final realSpelling = File('assets/$spellingPath').readAsStringSync();

    /// The bundled guides with one more, as a later pack would carry them.
    String withGuide({String pattern = 'উড়ন্ত চাকি', List<String> sources = const []}) {
      final j = jsonDecode(realGuides) as Map<String, dynamic>;
      (j['everyday'] as List).insert(0, {
        'id': 'from_pack', 'category': 'general', 'sources': sources,
        'when': [{'all': [pattern]}],
        'title': {'bn': 'প্যাকের গাইড', 'en': 'Pack guide'},
        'opener': {'bn': 'প্যাক থেকে এসেছে।', 'en': 'From the pack.'},
        'steps': [{'bn': 'ধাপ', 'en': 'Step'}],
      });
      return jsonEncode(j);
    }

    Map<String, String> pack(String marker, int day, Map<String, String> extra) => packFiles(
        corpusVersion: 'ota-$day', contentHash: 'hash-$day', corpusPublishedAt: DateTime.utc(2026, 12, day),
        marker: marker, provisionCount: 100000)..addAll(extra);

    test('a new guide and a new spelling arrive with a pack, without a new app; rollback removes them', () async {
      final previous = LawPackFiles.instance;
      addTearDown(() async {
        LawPackFiles.instance = previous;
        await OfflineLegalInferenceEngine.reloadLawData();
      });
      final files = await newFiles(
          root, FakeBundle.fromPack({...bundledPack, guidesPath: realGuides, spellingPath: realSpelling}), keys);
      LawPackFiles.instance = files;
      final server = FakeServer();
      final updater = LawPackUpdater(
          files: files, reloader: OfflineLegalInferenceEngine.reloadLawData, httpClient: server.client);
      await OfflineLegalInferenceEngine.reloadLawData();
      const q = 'আকাশে উড়ন্ত চাকি দেখেছি';
      expect(OfflineTopicGuide.everyday(q), isNull);

      final spelling = jsonDecode(realSpelling) as Map<String, dynamic>;
      (spelling['seen'] as List).add(['ছাকিই', 'চাকি']);
      server.publish(await buildPack(keys, version: '2026.12.10.0900',
          files: pack('G', 10, {guidesPath: withGuide(), spellingPath: jsonEncode(spelling)})));
      await updater.install((await updater.check(force: true)).manifest!);
      expect(OfflineTopicGuide.everyday(q)?.id, 'from_pack');
      expect(BanglaSpelling.repair('ছাকিই'), 'চাকি');
      final r = await OfflineLegalInferenceEngine.generateOfflineAnswer(
          const AnswerRequest(requestId: 'q', originalMessage: 'আকাশে উড়ন্ত ছাকিই দেখেছি', language: 'bn', requestedMode: 'offline'));
      expect(r.plainLanguageExplanation!.meaning, contains('প্যাক থেকে এসেছে'));

      // An older pack without the files, and one of a later layout: the bundled copies are used.
      server.publish(await buildPack(keys, version: '2026.12.11.0900',
          publishedAt: DateTime.utc(2026, 12, 21), files: pack('H', 11, {guidesPath: '{"schema":"mylaws-offline-guides/2"}'})));
      await updater.install((await updater.check(force: true)).manifest!);
      expect(files.active!.version, '2026.12.11.0900');
      expect(OfflineTopicGuide.everyday(q), isNull);
      expect(OfflineTopicGuide.everyday('গ্যাস সিলিন্ডার থেকে গন্ধ বের হচ্ছে')?.id, 'gas_leak');
      expect(BanglaSpelling.repair('ছাকিই'), isNot('চাকি'));

      await updater.rollback();
      expect(OfflineTopicGuide.everyday(q)?.id, 'from_pack');
    });

    test('a pack with a broken guide or word list is refused', () async {
      final (files, updater, server) = await setup();
      var n = 0;
      for (final extra in [
        {guidesPath: withGuide(pattern: '([')},
        {guidesPath: withGuide(sources: ['no-such-section'])},
        {guidesPath: '{"schema":"mylaws-offline-guides/1","everyday":[],"topics":[]}'},
        {spellingPath: '{"schema":"mylaws-bangla-spelling/1","known":""}'},
      ]) {
        n++;
        server.publish(await buildPack(keys, version: '2026.12.10.090$n', files: pack('B$n', 10, extra)));
        await expectLater(updater.install((await updater.check(force: true)).manifest!),
            throwsA(isA<LawPackException>().having((e) => e.code, 'code', LawPackError.corrupt)), reason: '$n');
        expect(files.active, isNull);
      }
    });

    test('a pack whose only change is the guides is offered', () async {
      final files = await newFiles(root, FakeBundle.fromPack({...bundledPack, guidesPath: realGuides}), keys);
      final server = FakeServer();
      final updater = LawPackUpdater(files: files, reloader: readAll(files), httpClient: server.client);
      server.publish(await buildPack(keys, version: '2026.12.10.0900', files: {...bundledPack, guidesPath: realGuides}));
      expect((await updater.check(force: true)).status, LawPackCheckStatus.upToDate);
      server.publish(await buildPack(keys, version: '2026.12.10.0901', files: {...bundledPack, guidesPath: withGuide()}));
      expect((await updater.check(force: true)).status, LawPackCheckStatus.available);
    });
  });

  group('draft templates from the pack', () {
    /// The bundled templates with one correction and one new template, as a later pack would carry them.
    String corrected({String? version, bool dropGd = false}) {
      final j = jsonDecode(draftTemplatesJson) as Map<String, dynamic>;
      j['templatesVersion'] = version ?? DraftTemplateCatalog.bundled.templatesVersion;
      final templates = (j['templates'] as List).cast<Map<String, dynamic>>();
      final gd = templates.firstWhere((t) => t['id'] == 'gd');
      gd['titleBn'] = 'সংশোধিত জিডি শিরোনাম';
      final added = Map<String, dynamic>.from(jsonDecode(jsonEncode(gd)) as Map)
        ..['id'] = 'tenant_notice'
        ..['titleBn'] = 'ভাড়াটিয়ার নোটিশ'
        ..['groups'] = ['notice'];
      templates.add(added);
      if (dropGd) templates.removeWhere((t) => t['id'] == 'gd');
      return jsonEncode(j);
    }

    tearDown(() => DraftTemplateCatalog.usePackJson(null));

    test('a pack corrects a template and adds one; rollback brings the bundled ones back', () async {
      final previous = LawPackFiles.instance;
      addTearDown(() async {
        LawPackFiles.instance = previous;
        await OfflineLegalInferenceEngine.reloadLawData();
      });
      final files = await newFiles(root, bundle, keys);
      LawPackFiles.instance = files;
      final server = FakeServer();
      final updater = LawPackUpdater(
          files: files, reloader: OfflineLegalInferenceEngine.reloadLawData, httpClient: server.client);
      await OfflineLegalInferenceEngine.reloadLawData();
      expect(DocumentType.gd.titleBn, isNot('সংশোধিত জিডি শিরোনাম'));
      expect(DocumentType.values.map((t) => t.name), isNot(contains('tenant_notice')));

      final withTemplates = Map.of(newer('T', day: 10))..['drafts/templates.json'] = corrected();
      server.publish(await buildPack(keys, version: '2026.12.10.0900', files: withTemplates));
      await updater.install((await updater.check(force: true)).manifest!);
      expect(DraftDocument.templatesVersion, DraftTemplateCatalog.bundled.templatesVersion);
      expect(DocumentType.gd.titleBn, 'সংশোধিত জিডি শিরোনাম');
      final added = DocumentType.fromString('tenant_notice');
      expect(added.name, 'tenant_notice');
      expect(DocumentType.values, contains(added));
      expect(added.groups, ['notice']);
      expect(DraftDocument.createDefault(type: added).paragraphs, isNotEmpty);

      await updater.rollback();
      expect(DraftDocument.templatesVersion, DraftTemplateCatalog.bundled.templatesVersion);
      expect(DocumentType.gd.titleBn, isNot('সংশোধিত জিডি শিরোনাম'));
      expect(DocumentType.values.map((t) => t.name), isNot(contains('tenant_notice')));
    });

    test('older templates, or templates missing a built-in type, never replace the bundled ones', () {
      expect(DraftTemplateCatalog.usePackJson(corrected(version: '2.9.9')), isFalse);
      expect(DraftTemplateCatalog.usePackJson(corrected(dropGd: true)), isFalse);
      expect(DraftTemplateCatalog.usePackJson('not json'), isFalse);
      expect(DraftTemplateCatalog.instance, same(DraftTemplateCatalog.bundled));
      expect(DraftTemplateCatalog.usePackJson(corrected()), isTrue);
    });

    test('a pack whose only change is the templates is offered; the same templates are not', () async {
      final (_, updater, server) = await setup();
      final same = Map.of(bundledPack)..['drafts/templates.json'] = draftTemplatesJson.replaceAll('\r\n', '\n');
      server.publish(await buildPack(keys, version: '2026.12.10.0900', files: same));
      expect((await updater.check(force: true)).status, LawPackCheckStatus.upToDate);
      final changed = Map.of(bundledPack)..['drafts/templates.json'] = corrected();
      server.publish(await buildPack(keys, version: '2026.12.10.0901', files: changed));
      expect((await updater.check(force: true)).status, LawPackCheckStatus.available);
    });
  });

  group('background check', () {
    test('notifies once per new pack, never downloads', () async {
      final (files, updater, server) = await setup();
      server.publish(await buildPack(keys, version: '2026.12.10.0900', files: newer('N')));
      final shown = <String>[];
      Future<void> notify(LawPackManifest m, bool bn) async => shown.add('${m.packVersion}:$bn');
      await LawPackBackground.runCheck(updater: updater, notify: notify);
      await LawPackBackground.runCheck(updater: updater, notify: notify);
      expect(shown, ['2026.12.10.0900:true']);
      expect(files.active, isNull);
      expect(server.archives.length, 1);
      expect(server.rangeHeaders, isEmpty); // no archive request
      server.publish(await buildPack(keys, version: '2026.12.11.0900', files: newer('N2', day: 11),
          publishedAt: DateTime.utc(2026, 12, 21)));
      await LawPackBackground.runCheck(updater: updater, notify: notify);
      expect(shown, hasLength(2));
    });
  });

  group('meaning rules from the pack JSON == generated Dart constant', () {
    test('same bytes, same verdicts on the whole meaning error set', () {
      // What scripts/publish_law_pack.mjs puts in the pack: LF, trimmed, one final newline.
      final json = '${File('../src/lib/meaningRules.json').readAsStringSync().replaceAll('\r\n', '\n').trimRight()}\n';
      expect(json, meaningRulesJson.replaceAll('\r\n', '\n'));
      final cases = ((jsonDecode(File('../tests/eval/meaning_errors.json').readAsStringSync())
              as Map<String, dynamic>)['cases'] as List)
          .cast<Map<String, dynamic>>();
      List<String> run(Map<String, dynamic> c) => OfflineMeaningValidator.check(
            answer: c['answer'] as String,
            question: c['question'] as String,
            isBangla: c['language'] == 'bn',
            sources: (c['sources'] as List).map((s) => MeaningSource(s['id'] as String, s['text'] as String)).toList(),
          ).map((p) => p.toString()).toList();
      OfflineMeaningValidator.useRules(null);
      final fromDart = [for (final c in cases) run(c)];
      OfflineMeaningValidator.useRules(json);
      final fromPack = [for (final c in cases) run(c)];
      OfflineMeaningValidator.useRules(null);
      expect(fromPack, fromDart);
      expect(fromDart.where((p) => p.isNotEmpty), isNotEmpty); // the set really exercises the rules
    });

    test('invalid rules are refused and the current rules stay', () {
      expect(() => OfflineMeaningValidator.validateRules('{"schema":"x"}'), throwsA(anything));
      expect(() => OfflineMeaningValidator.useRules('not json'), throwsA(anything));
      expect(
          OfflineMeaningValidator.questionTopics('মালিক তিন মাসের বেতন দেয়নি'), isNotEmpty); // still the real rules
    });
  });

  test('LawPackStore never touches files outside its folder', () async {
    final store = LawPackStore(rootDir: () async => root);
    final outside = File('${root.parent.path}/law_pack_outside_${DateTime.now().microsecondsSinceEpoch}.txt')
      ..writeAsStringSync('keep');
    addTearDown(() => outside.existsSync() ? outside.deleteSync() : null);
    await store.prune({});
    await store.deleteAllParts();
    await store.deleteStaging();
    expect(outside.existsSync(), isTrue);
    expect(await store.fileSize('v', '../../${outside.path}'), isNull);
  });
}
