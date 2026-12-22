// Settings do what they say (the old "clear" rows reported success and deleted nothing, and "larger text"
// changed nothing), and About shows live facts instead of typed ones.
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mylaws/app/app.dart';
import 'package:mylaws/app/providers.dart';
import 'package:mylaws/app/router.dart';
import 'package:mylaws/core/config/law_pack_config.dart';
import 'package:mylaws/core/services/saved_conversation_service.dart';
import 'package:mylaws/data/fixtures/demo_fixture_adapter.dart';
import 'package:mylaws/domain/models/draft_document.dart';
import 'package:mylaws/domain/repositories/settings_repository.dart';
import 'package:mylaws/features/downloads/downloads_screen.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  late DemoFixtureAdapter demo;

  setUp(() {
    SharedPreferences.setMockInitialValues({});
    SavedConversationService.resetCacheForTest();
    demo = DemoFixtureAdapter(readFixture: (f) => File('contract/fixtures/$f').readAsString());
  });

  Future<void> settle(WidgetTester tester) async {
    for (var i = 0; i < 5; i++) {
      await tester.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 20)));
      await tester.pump(const Duration(milliseconds: 250));
    }
  }

  Future<ProviderContainer> open(WidgetTester tester, String route) async {
    tester.view.physicalSize = const Size(400, 3200);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    await demo.updateSettings(const UserSettings(appLanguage: 'en', themeMode: AppThemeMode.light));
    final container = ProviderContainer(overrides: [
      settingsRepositoryProvider.overrideWithValue(demo),
      authRepositoryProvider.overrideWithValue(demo),
      quotaRepositoryProvider.overrideWithValue(demo),
      answerRepositoryProvider.overrideWithValue(demo),
      draftRepositoryProvider.overrideWithValue(demo),
    ]);
    addTearDown(container.dispose);
    await tester.runAsync(() => container.read(bundledCorpusInfoProvider.future));
    await tester.pumpWidget(UncontrolledProviderScope(container: container, child: const MyLawsApp()));
    await tester.pump(const Duration(seconds: 1));
    await settle(tester);
    container.read(appRouterProvider).go(route);
    await settle(tester);
    return container;
  }

  testWidgets('deleting saved conversations asks first, then really deletes them', (tester) async {
    await tester.runAsync(() => SavedConversationService.saveConversation(ConversationState(caseId: 'a', messages: [
          ChatMessage(id: 'u', role: 'user', text: 'Unpaid wages', timestamp: DateTime(2026, 12)),
        ])));
    await open(tester, '/settings');

    await tester.tap(find.byKey(const Key('setting_delete_conversations')));
    await settle(tester);
    expect(find.textContaining('on this phone: 1'), findsOneWidget);
    expect(await tester.runAsync(SavedConversationService.getConversations), hasLength(1));

    await tester.tap(find.widgetWithText(ElevatedButton, 'Delete'));
    await settle(tester);
    SavedConversationService.resetCacheForTest();
    expect(await tester.runAsync(SavedConversationService.getConversations), isEmpty);
  });

  testWidgets('deleting saved drafts really deletes them', (tester) async {
    await demo.saveDraft(DraftDocument.createDefault(type: DocumentType.gd, id: 'd1'));
    await open(tester, '/settings');
    await tester.tap(find.byKey(const Key('setting_delete_drafts')));
    await settle(tester);
    expect(await demo.getSavedDrafts(), hasLength(1));
    await tester.tap(find.widgetWithText(ElevatedButton, 'Delete'));
    await settle(tester);
    expect(await demo.getSavedDrafts(), isEmpty);
  });

  testWidgets('larger text makes the text larger, on top of the phone setting', (tester) async {
    await open(tester, '/settings');
    double scale() =>
        MediaQuery.textScalerOf(tester.element(find.byKey(const Key('setting_larger_text')))).scale(10) / 10;
    expect(scale(), 1);
    await tester.tap(find.byKey(const Key('setting_larger_text')));
    await settle(tester);
    expect(scale(), closeTo(1.15, 0.001));
  });

  testWidgets('About shows the running version and the counts of the pack in use', (tester) async {
    final container = await open(tester, '/about');
    final info = container.read(bundledCorpusInfoProvider).value!;
    final shown = tester
        .widgetList<Text>(find.byType(Text))
        .map((t) => (t.data ?? '').replaceAll(',', ''))
        .join('\n');
    expect(shown, contains(LawPackConfig.appVersion));
    expect(shown, contains('${info.provisionCount}'));
    expect(shown, contains('${info.actsCount}'));
    expect(shown.toLowerCase(), isNot(contains('hackathon')));
    expect(shown.toLowerCase(), isNot(contains('end-to-end')));
    for (final number in ['999', '16699', '16357', '16121']) {
      expect(find.text(number), findsOneWidget);
    }
  });

  testWidgets('About opens the pages of www.mylaws.app in the language of the app', (tester) async {
    final opened = <String>[];
    tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(
        const MethodChannel('plugins.flutter.io/url_launcher'), (call) async {
      if (call.method == 'launch') opened.add((call.arguments as Map)['url'] as String);
      return true;
    });
    await open(tester, '/about');
    for (final path in ['/', '/lawyers', '/privacy', '/terms']) {
      await tester.tap(find.byKey(Key('about_page_$path')));
      await settle(tester);
    }
    expect(opened, [
      for (final path in ['/', '/lawyers', '/privacy', '/terms']) 'https://www.mylaws.app$path?lang=en',
    ]);
  });

  testWidgets('every template is listed once under All', (tester) async {
    tester.view.physicalSize = const Size(400, 6000);
    await open(tester, '/drafts');
    tester.view.physicalSize = const Size(400, 6000);
    await settle(tester);
    // The list follows DocumentType.values, so scrolling down reaches each card in turn, however many there are.
    final list = find.descendant(of: find.byType(ListView).first, matching: find.byType(Scrollable)).first;
    for (final type in DocumentType.values) {
      await tester.scrollUntilVisible(find.text(type.titleEn), 300, scrollable: list);
      expect(find.text(type.titleEn), findsOneWidget, reason: type.name);
    }
  });
}
