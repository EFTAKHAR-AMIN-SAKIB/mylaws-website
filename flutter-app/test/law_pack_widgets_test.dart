import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mylaws/core/services/law_pack/law_pack_manifest.dart';
import 'package:mylaws/core/services/law_pack/law_pack_updater.dart';
import 'package:mylaws/core/theme/app_theme.dart';
import 'package:mylaws/features/law_pack/law_pack_banner.dart';
import 'package:mylaws/features/law_pack/law_pack_controller.dart';
import 'package:mylaws/features/law_pack/law_pack_sheet.dart';
import 'package:mylaws/features/law_pack/law_pack_strings.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'law_pack_fixtures.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  late TestKeys keys;
  late LawPackManifest manifest;

  setUpAll(() async {
    keys = await TestKeys.create();
    final p = await buildPack(keys,
        version: '2026.12.20.0930',
        files: packFiles(corpusVersion: 'ota', contentHash: 'h', corpusPublishedAt: DateTime.utc(2026, 12, 19)));
    manifest = await keys.verifier.open(p.envelope);
  });

  Widget host(Widget child, {bool dark = false, double textScale = 1}) => MaterialApp(
        theme: AppTheme.lightTheme,
        darkTheme: AppTheme.darkTheme,
        themeMode: dark ? ThemeMode.dark : ThemeMode.light,
        home: MediaQuery(
          data: MediaQueryData(size: const Size(390, 844), textScaler: TextScaler.linear(textScale)),
          child: Scaffold(body: SingleChildScrollView(child: child)),
        ),
      );

  group('strings', () {
    test('Bangla digits and grouping', () {
      const bn = LawPackStrings(true);
      expect(bn.count(1800), '১,৮০০');
      expect(bn.count(1753), '১,৭৫৩');
      expect(bn.success(1800), 'আপডেট সম্পন্ন — এখন ১,৮০০টি ধারা অফলাইনে আছে');
      expect(bn.size(1468006), '১.৪ MB');
      expect(const LawPackStrings(false).count(1234567), '1,234,567');
    });

    test('every error says the old data still works', () {
      for (final lang in [true, false]) {
        final s = LawPackStrings(lang);
        for (final e in [...LawPackError.values, null]) {
          expect(s.error(e), isNotEmpty);
        }
        expect(s.stillWorks, isNotEmpty);
      }
    });
  });

  group('home banner', () {
    for (final dark in [false, true]) {
      testWidgets('shows title, what is new, size, and both buttons (${dark ? 'dark' : 'light'})', (tester) async {
        var updates = 0, laters = 0;
        await tester.pumpWidget(host(
          LawPackBanner(
            manifest: manifest,
            strings: const LawPackStrings(true),
            onUpdate: () => updates++,
            onLater: () => laters++,
          ),
          dark: dark,
        ));
        await tester.pump(const Duration(milliseconds: 100));
        expect(find.text('নতুন আইনি তথ্য এসেছে'), findsOneWidget);
        expect(find.text('জন্ম নিবন্ধন সংশোধনের নতুন প্রক্রিয়া যোগ হয়েছে'), findsOneWidget);
        expect(find.textContaining('ডাউনলোড'), findsOneWidget);
        await tester.tap(find.byKey(const Key('law_pack_banner_update')));
        await tester.tap(find.byKey(const Key('law_pack_banner_later')));
        expect(updates, 1);
        expect(laters, 1);
        expect(tester.takeException(), isNull);
      });
    }

    testWidgets('English, large text: no overflow, buttons at least 44 px high', (tester) async {
      await tester.pumpWidget(host(
        LawPackBanner(manifest: manifest, strings: const LawPackStrings(false), onUpdate: () {}, onLater: () {}),
        textScale: 1.6,
      ));
      await tester.pump(const Duration(milliseconds: 100));
      expect(find.text('New legal information is here'), findsOneWidget);
      expect(find.text('Update now'), findsOneWidget);
      expect(tester.getSize(find.byKey(const Key('law_pack_banner_update'))).height, greaterThanOrEqualTo(44));
      expect(tester.getSize(find.byKey(const Key('law_pack_banner_later'))).height, greaterThanOrEqualTo(44));
      expect(tester.takeException(), isNull);
    });

    testWidgets('has an accessible label', (tester) async {
      final handle = tester.ensureSemantics();
      await tester.pumpWidget(host(
          LawPackBanner(manifest: manifest, strings: const LawPackStrings(true), onUpdate: () {}, onLater: () {})));
      await tester.pump(const Duration(milliseconds: 100));
      expect(find.bySemanticsLabel(RegExp('আইনি তথ্যের নতুন হালনাগাদ')), findsOneWidget);
      handle.dispose();
    });
  });

  group('update sheet', () {
    Future<Map<String, int>> pumpSheet(WidgetTester tester, LawPackUiState state,
        {bool bn = true, bool dark = false, bool notify = false}) async {
      final calls = <String, int>{};
      void hit(String k) => calls[k] = (calls[k] ?? 0) + 1;
      await tester.pumpWidget(host(
        LawPackSheetView(
          state: state,
          strings: LawPackStrings(bn),
          showNotifyAsk: notify,
          onUpdate: () => hit('update'),
          onRetry: () => hit('retry'),
          onCancel: () => hit('cancel'),
          onLater: () => hit('later'),
          onClose: () => hit('close'),
          onNotify: () => hit('notify'),
        ),
        dark: dark,
      ));
      await tester.pump(const Duration(milliseconds: 600));
      return calls;
    }

    testWidgets('offer: what is new, size, version, update', (tester) async {
      final calls = await pumpSheet(tester, LawPackUiState(phase: LawPackPhase.available, available: manifest));
      expect(find.byKey(const Key('law_pack_sheet_offer')), findsOneWidget);
      expect(find.text('নতুন যা আছে'), findsOneWidget);
      expect(find.text('জন্ম নিবন্ধন সংশোধনের নতুন প্রক্রিয়া যোগ হয়েছে'), findsOneWidget);
      expect(find.textContaining('সংস্করণ ২০২৬.১২.২০.০৯৩০'), findsOneWidget);
      expect(find.textContaining('ডাউনলোড'), findsOneWidget);
      expect(find.text('৩টি ধারা'), findsOneWidget); // from the signed manifest, never hard-coded
      await tester.tap(find.byKey(const Key('law_pack_sheet_update')));
      expect(calls['update'], 1);
    });

    testWidgets('downloading: ring with percent, bytes, stages and cancel', (tester) async {
      final calls = await pumpSheet(
          tester,
          LawPackUiState(
              phase: LawPackPhase.downloading,
              available: manifest,
              receivedBytes: manifest.sizeBytes ~/ 2,
              totalBytes: manifest.sizeBytes));
      expect(find.byKey(const Key('law_pack_sheet_progress')), findsOneWidget);
      expect(find.text('৫০%'), findsOneWidget);
      expect(find.text('ডাউনলোড'), findsOneWidget);
      expect(find.text('যাচাই'), findsOneWidget);
      expect(find.text('ইনস্টল'), findsOneWidget);
      await tester.tap(find.byKey(const Key('law_pack_sheet_cancel')));
      expect(calls['cancel'], 1);
    });

    testWidgets('checking and installing: no cancel, no percent', (tester) async {
      for (final phase in [LawPackPhase.verifying, LawPackPhase.installing]) {
        await pumpSheet(tester, LawPackUiState(phase: phase, available: manifest, totalBytes: 10, receivedBytes: 10));
        expect(find.byKey(const Key('law_pack_sheet_cancel')), findsNothing);
        expect(find.textContaining('%'), findsNothing);
      }
    });

    testWidgets('success: the count from the new pack, in Bangla digits', (tester) async {
      final calls = await pumpSheet(tester,
          const LawPackUiState(phase: LawPackPhase.success, installedProvisionCount: 1800), notify: true);
      expect(find.text('আপডেট সম্পন্ন — এখন ১,৮০০টি ধারা অফলাইনে আছে'), findsOneWidget);
      expect(find.byKey(const Key('law_pack_notify_ask')), findsOneWidget);
      await tester.tap(find.text('চালু করুন'));
      await tester.tap(find.byKey(const Key('law_pack_sheet_done')));
      expect(calls['notify'], 1);
      expect(calls['close'], 1);
    });

    testWidgets('success without the notification prompt when not asked for', (tester) async {
      await pumpSheet(tester, const LawPackUiState(phase: LawPackPhase.success, installedProvisionCount: 3));
      expect(find.byKey(const Key('law_pack_notify_ask')), findsNothing);
    });

    testWidgets('failed offline: friendly, retry, old data still works', (tester) async {
      final calls = await pumpSheet(tester,
          LawPackUiState(phase: LawPackPhase.failed, available: manifest, error: LawPackError.offline));
      expect(find.text('এখন আপডেট করা গেল না'), findsOneWidget);
      expect(find.textContaining('আগের আইনি তথ্য আগের মতোই কাজ করছে'), findsOneWidget);
      await tester.tap(find.byKey(const Key('law_pack_sheet_retry')));
      expect(calls['retry'], 1);
    });

    testWidgets('failed on content: no pointless retry', (tester) async {
      await pumpSheet(
          tester, LawPackUiState(phase: LawPackPhase.failed, available: manifest, error: LawPackError.corrupt),
          bn: false);
      expect(find.text("Couldn't update right now"), findsOneWidget);
      expect(find.textContaining('keeps working as before'), findsOneWidget);
      expect(find.byKey(const Key('law_pack_sheet_retry')), findsNothing);
    });

    testWidgets('dark mode renders every state', (tester) async {
      for (final st in [
        LawPackUiState(phase: LawPackPhase.available, available: manifest),
        LawPackUiState(phase: LawPackPhase.downloading, available: manifest, receivedBytes: 1, totalBytes: 4),
        const LawPackUiState(phase: LawPackPhase.success, installedProvisionCount: 5),
        LawPackUiState(phase: LawPackPhase.failed, available: manifest, error: LawPackError.checksum),
      ]) {
        await pumpSheet(tester, st, dark: true);
        expect(tester.takeException(), isNull);
      }
    });
  });

  group('controller', () {
    late Directory root;
    setUp(() async {
      SharedPreferences.setMockInitialValues({});
      root = await Directory.systemTemp.createTemp('law_pack_ctrl_');
    });
    tearDown(() async => root.delete(recursive: true));

    test('check -> banner, later -> snoozed, install -> success with the new count', () async {
      final bundled = packFiles(corpusVersion: 'b', contentHash: 'hb', corpusPublishedAt: DateTime.utc(2026, 12, 1));
      final files = await newFiles(root, FakeBundle.fromPack(bundled), keys);
      final server = FakeServer()
        ..publish(await buildPack(keys,
            version: '2026.12.20.0930',
            files: packFiles(
                corpusVersion: 'n', contentHash: 'hn', corpusPublishedAt: DateTime.utc(2026, 12, 19), provisionCount: 5)));
      var switched = 0;
      final c = LawPackController(
        LawPackUpdater(files: files, reloader: () async => true, httpClient: server.client),
        afterSwitch: () async => switched++,
        start: false,
      );
      await Future<void>.delayed(const Duration(milliseconds: 50));
      expect(await c.check(manual: true), LawPackCheckStatus.available);
      expect(c.state.bannerVisible, isTrue);
      expect(c.state.phase, LawPackPhase.available);

      await c.snooze();
      expect(c.state.bannerVisible, isFalse);
      await c.check(manual: true);
      expect(c.state.bannerVisible, isFalse, reason: 'same pack, snoozed for ~3 days');
      expect(c.state.available, isNotNull, reason: 'the Downloads Center still offers it');

      await c.install();
      expect(c.state.phase, LawPackPhase.success);
      expect(c.state.installedProvisionCount, 5);
      expect(c.state.activeVersion, '2026.12.20.0930');
      expect(c.state.canRollback, isTrue);
      expect(switched, 1);
      c.settle();
      expect(c.state.phase, LawPackPhase.idle);
      expect(await c.rollback(), isTrue);
      expect(c.state.activeVersion, isNull);
      c.dispose();
    });
  });
}
