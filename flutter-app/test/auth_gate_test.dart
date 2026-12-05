import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mylaws/app/providers.dart';
import 'package:mylaws/core/theme/app_theme.dart';
import 'package:mylaws/domain/models/app_failure.dart';
import 'package:mylaws/domain/repositories/auth_repository.dart';
import 'package:mylaws/features/auth/auth_gate_screen.dart';

/// Stands in for Google: either returns a verified user or fails the way the real repository does.
class _FakeAuth implements AuthRepository {
  final bool googleSucceeds;
  int googleCalls = 0;
  _FakeAuth({required this.googleSucceeds});

  static const _user = AuthUser(uid: 'uid_google', email: 'karim@gmail.com', displayName: 'Karim');

  @override
  Future<AuthUser> signInWithGoogle() async {
    googleCalls++;
    if (googleSucceeds) return _user;
    throw const AppFailure.auth(
      code: 'google_cancelled',
      messageBn: 'গুগল সাইন-ইন বাতিল করা হয়েছে।',
      messageEn: 'Google sign-in was cancelled.',
    );
  }

  @override
  Stream<AuthUser?> authStateChanges() => Stream<AuthUser?>.value(null);
  @override
  AuthUser? get currentUser => null;
  @override
  Future<AuthUser> signInWithEmail(String email, String password) async => _user;
  @override
  Future<AuthUser> signUpWithEmail(String email, String password) async => _user;
  @override
  Future<AuthUser> continueAsGuest() async => _user;
  @override
  Future<void> signOut() async {}
  @override
  Future<void> deleteAccount() async {}
}

Finder _googleButton() => find.byWidgetPredicate((w) =>
    w is Text && (w.data == 'Continue with Google' || w.data == 'Google দিয়ে এগিয়ে যান'));

Future<void> _pumpGate(WidgetTester tester, _FakeAuth auth, {VoidCallback? onAuthenticated}) async {
  await tester.pumpWidget(
    ProviderScope(
      overrides: [authRepositoryProvider.overrideWithValue(auth)],
      child: MaterialApp(
        theme: AppTheme.darkTheme,
        home: AuthGateScreen(onAuthenticated: onAuthenticated),
      ),
    ),
  );
  await tester.pumpAndSettle();
}

void main() {
  group('Auth gate', () {
    testWidgets('renders Google sign-in and email inputs, no guest login', (tester) async {
      await _pumpGate(tester, _FakeAuth(googleSucceeds: true));
      expect(_googleButton(), findsOneWidget);
      expect(
        find.byWidgetPredicate((w) =>
            w is Text && (w.data == 'Email address' || w.data == 'Email Address' || w.data == 'ইমেইল ঠিকানা')),
        findsOneWidget,
      );
      expect(find.byWidgetPredicate((w) => w is Text && (w.data == 'Password' || w.data == 'পাসওয়ার্ড')),
          findsOneWidget);
      expect(find.text('অ্যাকাউন্ট ছাড়াই চালিয়ে যান'), findsNothing);
      expect(find.text('Continue as Guest'), findsNothing);
    });

    testWidgets('verified Google sign-in calls back', (tester) async {
      final auth = _FakeAuth(googleSucceeds: true);
      var authenticated = false;
      await _pumpGate(tester, auth, onAuthenticated: () => authenticated = true);
      await tester.tap(_googleButton());
      await tester.pumpAndSettle();
      expect(auth.googleCalls, 1);
      expect(authenticated, isTrue);
    });

    testWidgets('failed Google sign-in shows the reason and does not sign in', (tester) async {
      final auth = _FakeAuth(googleSucceeds: false);
      var authenticated = false;
      await _pumpGate(tester, auth, onAuthenticated: () => authenticated = true);
      await tester.tap(_googleButton());
      await tester.pumpAndSettle();
      expect(authenticated, isFalse);
      expect(
        find.byWidgetPredicate((w) =>
            w is Text && (w.data == 'Google sign-in was cancelled.' || w.data == 'গুগল সাইন-ইন বাতিল করা হয়েছে।')),
        findsOneWidget,
      );
      // No unverified fallback dialog asking the citizen to type an email "for Google".
      expect(find.byType(AlertDialog), findsNothing);
    });
  });
}
