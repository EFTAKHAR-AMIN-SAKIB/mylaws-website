import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mylaws/app/providers.dart';
import 'package:mylaws/core/theme/app_theme.dart';
import 'package:mylaws/data/local/local_settings_repository.dart';
import 'package:mylaws/domain/repositories/auth_repository.dart';
import 'package:mylaws/features/library/saved_conversations_screen.dart';
import 'package:mylaws/features/settings/settings_screen.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  const signedInUser = AuthUser(
    uid: 'u1',
    email: 'citizen@example.com',
    isGuest: false,
  );

  Widget wrap(Widget child, {AuthUser? user}) {
    return ProviderScope(
      overrides: [
        authStateProvider.overrideWith((ref) => Stream.value(user)),
        settingsRepositoryProvider
            .overrideWithValue(LocalSettingsRepository()),
      ],
      child: MaterialApp(
        theme: AppTheme.lightTheme,
        home: child,
      ),
    );
  }

  group('cloud history UI', () {
    setUp(() {
      SharedPreferences.setMockInitialValues({});
    });

    testWidgets(
      'Settings starts off with phone-only copy, toggles on with feedback and persists',
      (tester) async {
        await tester.pumpWidget(wrap(const SettingsScreen(), user: signedInUser));
        await tester.pumpAndSettle();

        final row = find.byKey(const Key('setting_save_cloud_history'));
        await tester.scrollUntilVisible(row, 300);
        await tester.pumpAndSettle();

        expect(row, findsOneWidget);
        expect(find.byIcon(Icons.smartphone_outlined), findsOneWidget);
        expect(
          find.textContaining('Off — saved on this phone only'),
          findsOneWidget,
        );
        expect(
          find.textContaining('Saved conversations and drafts always stay on this phone'),
          findsOneWidget,
        );

        await tester.tap(row);
        await tester.pumpAndSettle();

        expect(find.byIcon(Icons.cloud_done_outlined), findsOneWidget);
        expect(
          find.textContaining('On — online questions are also kept in your account for 90 days'),
          findsOneWidget,
        );
        expect(
          find.text('Account history is on (kept for 90 days).'),
          findsOneWidget,
        );
        expect(
          (await LocalSettingsRepository().getSettings()).saveCloudHistory,
          isTrue,
        );

        await tester.tap(row);
        await tester.pumpAndSettle();

        expect(find.byIcon(Icons.smartphone_outlined), findsOneWidget);
        expect(
          find.text('Account history is off — new questions stay on this phone only.'),
          findsOneWidget,
        );
        expect(
          (await LocalSettingsRepository().getSettings()).saveCloudHistory,
          isFalse,
        );
      },
    );

    testWidgets(
      'Saved conversations shows quick toggle for signed-in users',
      (tester) async {
        await tester.pumpWidget(
          wrap(const SavedConversationsScreen(), user: signedInUser),
        );
        await tester.pumpAndSettle();

        final card = find.byKey(const Key('conversations_cloud_history_card'));
        final toggle =
            find.byKey(const Key('conversations_cloud_history_switch'));
        expect(card, findsOneWidget);
        expect(find.text('Saved on this phone only'), findsOneWidget);

        await tester.tap(toggle);
        await tester.pumpAndSettle();

        expect(find.text('Also saved in your account'), findsOneWidget);
        expect(
          (await LocalSettingsRepository().getSettings()).saveCloudHistory,
          isTrue,
        );
      },
    );

    testWidgets(
      'Saved conversations hides quick toggle for guests',
      (tester) async {
        await tester.pumpWidget(
          wrap(
            const SavedConversationsScreen(),
            user: const AuthUser(uid: 'guest', isGuest: true),
          ),
        );
        await tester.pumpAndSettle();

        expect(
          find.byKey(const Key('conversations_cloud_history_card')),
          findsNothing,
        );
      },
    );
  });
}
