// Every screen, in Bangla and English, light and dark, at normal and large text, on a small phone (360 x 760):
// nothing may overflow or throw. The real fonts are loaded, so the widths are the ones users get.
//
// To look at the screens, save them as PNG files (these are test renders, not phone screenshots):
//   flutter test test/screens_layout_test.dart --dart-define=SHOTS=build/screens
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mylaws/app/app.dart';
import 'package:mylaws/app/providers.dart';
import 'package:mylaws/app/router.dart';
import 'package:mylaws/core/services/saved_conversation_service.dart';
import 'package:mylaws/data/fixtures/demo_fixture_adapter.dart';
import 'package:mylaws/core/data/legal_provisions_catalog.dart';
import 'package:mylaws/domain/models/draft_document.dart';
import 'package:mylaws/domain/repositories/settings_repository.dart';
import 'package:mylaws/features/downloads/downloads_screen.dart';
import 'package:shared_preferences/shared_preferences.dart';

const _shots = String.fromEnvironment('SHOTS');

Future<void> _loadFonts() async {
  const files = {
    'AnekBangla': ['anek_400', 'anek_500', 'anek_600'],
    'Hind': ['hind_regular', 'hind_medium', 'hind_semibold'],
    'Newsreader': ['newsreader_medium', 'newsreader_semibold'],
    'NotoSansBengali': ['bangla'],
  };
  for (final f in files.entries) {
    final loader = FontLoader(f.key);
    for (final name in f.value) {
      loader.addFont(rootBundle.load('assets/fonts/$name.ttf'));
    }
    await loader.load();
  }
  final icons = FontLoader('MaterialIcons')..addFont(rootBundle.load('fonts/MaterialIcons-Regular.otf'));
  await icons.load();
}

const _answer = '**বকেয়া বেতন** আদায়ের জন্য আপনি শ্রম আদালতে দরখাস্ত করতে পারেন।';

Future<void> _seed() async {
  SharedPreferences.setMockInitialValues({});
  SavedConversationService.resetCacheForTest();
  final now = DateTime.now();
  for (final (id, q, age) in [
    ('wage', 'মালিক তিন মাসের বেতন দিচ্ছে না, আমি এখন কী করতে পারি?', 0),
    ('gd', 'My phone was stolen on the bus. How do I file a GD?', 1),
    ('land', 'জমির নামজারি করতে কত দিন লাগে আর কী কী কাগজ লাগবে?', 9),
  ]) {
    final at = now.subtract(Duration(days: age));
    await SavedConversationService.saveConversation(ConversationState(caseId: id, messages: [
      ChatMessage(id: '$id-u', role: 'user', text: q, timestamp: at),
      ChatMessage(id: '$id-a', role: 'assistant', text: _answer, timestamp: at),
    ]));
  }
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUpAll(() async {
    await _loadFonts();
    await LegalProvisionsCatalog.initialize();
  });

  Future<void> settle(WidgetTester tester) async {
    for (var i = 0; i < 6; i++) {
      await tester.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 30)));
      await tester.pump(const Duration(milliseconds: 250));
    }
  }

  Future<void> shoot(WidgetTester tester, String name) async {
    if (_shots.isEmpty) return;
    await tester.runAsync(() async {
      for (final e in find.byType(Image).evaluate()) {
        await precacheImage((e.widget as Image).image, e);
      }
    });
    await tester.pump();
    final layer = tester.binding.renderViews.first.debugLayer! as OffsetLayer;
    await tester.runAsync(() async {
      final size = tester.view.physicalSize;
      final image = await layer.toImage(Offset.zero & size);
      final png = await image.toByteData(format: ui.ImageByteFormat.png);
      final file = File('$_shots/$name.png')..parent.createSync(recursive: true);
      file.writeAsBytesSync(png!.buffer.asUint8List());
    });
  }

  for (final lang in ['bn', 'en']) {
    for (final dark in [false, true]) {
      for (final scale in [1.0, 1.3, 2.0]) {
        final tag = '$lang-${dark ? 'dark' : 'light'}-$scale';
        testWidgets('no overflow on any screen: $tag', (tester) async {
          tester.view.physicalSize = const Size(360 * 2, 760 * 2);
          tester.view.devicePixelRatio = 2;
          tester.platformDispatcher.textScaleFactorTestValue = scale;
          addTearDown(tester.view.reset);
          addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);

          final demo = DemoFixtureAdapter(
              readFixture: (f) => File('contract/fixtures/$f').readAsString());
          await demo.updateSettings(UserSettings(
              appLanguage: lang, themeMode: dark ? AppThemeMode.dark : AppThemeMode.light));
          await tester.runAsync(() async {
            await _seed();
            await demo.saveDraft(DraftDocument.createDefault(type: DocumentType.dife, id: 'd1'));
          });

          final container = ProviderContainer(overrides: [
            settingsRepositoryProvider.overrideWithValue(demo),
            authRepositoryProvider.overrideWithValue(demo),
            quotaRepositoryProvider.overrideWithValue(demo),
            answerRepositoryProvider.overrideWithValue(demo),
            draftRepositoryProvider.overrideWithValue(demo),
          ]);
          addTearDown(container.dispose);
          // Read the real bundled pack outside the fake clock.
          await tester.runAsync(() => container.read(bundledCorpusInfoProvider.future));
          await tester.runAsync(() => container.read(packStateProvider.future));

          await tester.pumpWidget(UncontrolledProviderScope(container: container, child: const MyLawsApp()));
          await tester.pump(const Duration(seconds: 1));
          await settle(tester);
          final router = container.read(appRouterProvider);

          void ok(String screen) => expect(tester.takeException(), isNull, reason: '$screen $tag');

          ok('home');
          await shoot(tester, '$tag/home');
          await tester.tap(find.byIcon(Icons.menu));
          await settle(tester);
          ok('drawer');
          await shoot(tester, '$tag/drawer');

          for (final route in ['conversations', 'drafts', 'sources', 'downloads', 'settings', 'about', 'auth']) {
            router.go('/$route');
            await settle(tester);
            ok(route);
            await shoot(tester, '$tag/$route');
            final lists = find.byType(Scrollable).evaluate().where((e) =>
                (e.widget as Scrollable).axisDirection == AxisDirection.down &&
                (e as StatefulElement).state is ScrollableState &&
                (e.state as ScrollableState).position.maxScrollExtent > 0);
            if (lists.isEmpty) continue;
            final position = ((lists.first as StatefulElement).state as ScrollableState).position;
            for (var page = 2; page <= 5 && position.pixels < position.maxScrollExtent; page++) {
              position.jumpTo((position.pixels + 600).clamp(0, position.maxScrollExtent));
              await settle(tester);
              ok('$route page $page');
              await shoot(tester, '$tag/$route-$page');
            }
          }

          router.go('/drafts');
          await settle(tester);
          await tester.tap(find.byType(Tab).last);
          await settle(tester);
          ok('saved drafts');
          await shoot(tester, '$tag/drafts-saved');

          router.go('/');
          await settle(tester);
          container
              .read(conversationProvider.notifier)
              .sendNarrative('মালিক তিন মাসের বেতন দিচ্ছে না', language: lang);
          for (var i = 0; i < 8; i++) {
            await tester.pump(const Duration(seconds: 1));
            await settle(tester);
          }
          ok('answer');
          await shoot(tester, '$tag/answer');
          await tester.pump(const Duration(seconds: 30));
        });
      }
    }
  }
}
