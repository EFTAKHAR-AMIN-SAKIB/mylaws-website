import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:mylaws/app/providers.dart';
import 'package:mylaws/data/remote/firebase_auth_rest_client.dart';
import 'package:mylaws/data/remote/online_api_client.dart';
import 'package:mylaws/data/remote/online_auth_repository.dart';
import 'package:mylaws/data/remote/session_store.dart';
import 'package:mylaws/features/startup/startup_screen.dart';

/// Citizen report (2026-12-07): "I sign in, and a few hours later the app shows the sign-in screen
/// again." Two causes: the start-up screen chose a screen after a fixed 600 ms without waiting for
/// the saved session to be read (a cold start after Android closed the app can take longer), and any
/// unrecognised token-refresh error signed the citizen out.

FirebaseSession _session({required DateTime expiresAt}) => FirebaseSession(
      uid: 'uid_karim',
      email: 'citizen@test.com',
      displayName: 'Karim',
      idToken: 'id-token-old',
      refreshToken: 'refresh-1',
      expiresAt: expiresAt,
    );

/// A store whose read is slow, like the Android Keystore on a cold start.
class _SlowStore extends InMemorySessionStore {
  final Duration delay;
  _SlowStore(super.session, this.delay);

  @override
  Future<FirebaseSession?> read() async {
    await Future<void>.delayed(delay);
    return super.read();
  }
}

OnlineAuthRepository _repo(SessionStore store, http.Client client) {
  final api = OnlineApiClient(baseUrl: 'https://api.test', client: client);
  return OnlineAuthRepository(
    api,
    firebase: FirebaseAuthRestClient(apiKey: 'test-key', client: client),
    sessionStore: store,
  );
}

MockClient _refreshAnswer(int status, Map<String, dynamic> body) => MockClient((req) async {
      if (req.url.host == 'securetoken.googleapis.com') return http.Response(jsonEncode(body), status);
      return http.Response('{}', 404);
    });

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  setUp(() => SharedPreferences.setMockInitialValues({}));

  testWidgets('a slow session restore still opens the app signed in, not the sign-in screen', (tester) async {
    final store = _SlowStore(
      _session(expiresAt: DateTime.now().add(const Duration(minutes: 50))),
      const Duration(seconds: 2),
    );
    final repo = _repo(store, _refreshAnswer(500, const {}));
    final router = GoRouter(initialLocation: '/startup', routes: [
      GoRoute(path: '/startup', builder: (_, __) => const StartupScreen()),
      GoRoute(path: '/', builder: (_, __) => const Scaffold(body: Text('HOME'))),
      GoRoute(path: '/auth', builder: (_, __) => const Scaffold(body: Text('SIGN-IN'))),
    ]);
    await tester.pumpWidget(ProviderScope(
      overrides: [authRepositoryProvider.overrideWithValue(repo)],
      child: MaterialApp.router(routerConfig: router),
    ));
    await tester.pump(const Duration(seconds: 1)); // past the old 600 ms cut-off
    expect(find.text('SIGN-IN'), findsNothing);
    await tester.pump(const Duration(seconds: 2));
    await tester.pumpAndSettle();
    expect(find.text('HOME'), findsOneWidget);
    expect(find.text('SIGN-IN'), findsNothing);
  });

  group('token refresh', () {
    final expired = DateTime.now().subtract(const Duration(hours: 3));

    test('a server error keeps the session (the next request tries again)', () async {
      final store = InMemorySessionStore(_session(expiresAt: expired));
      final repo = _repo(store, _refreshAnswer(503, {'error': {'message': 'BACKEND_ERROR'}}));
      await repo.ready;
      await repo.getIdToken();
      expect(repo.currentUser?.uid, 'uid_karim');
      expect(await store.read(), isNotNull);
    });

    test('a revoked refresh token signs out', () async {
      final store = InMemorySessionStore(_session(expiresAt: expired));
      final repo = _repo(store, _refreshAnswer(400, {'error': {'message': 'INVALID_REFRESH_TOKEN'}}));
      await repo.ready;
      expect(await repo.getIdToken(), isNull);
      expect(repo.currentUser, isNull);
      expect(await store.read(), isNull);
    });

    test('an expired ID token is refreshed hours later and the citizen stays signed in', () async {
      final store = InMemorySessionStore(_session(expiresAt: expired));
      final repo = _repo(
        store,
        _refreshAnswer(200, {'id_token': 'id-token-new', 'refresh_token': 'refresh-2', 'expires_in': '3600'}),
      );
      await repo.ready;
      expect(await repo.getIdToken(), 'id-token-new');
      expect(repo.currentUser?.uid, 'uid_karim');
      expect((await store.read())?.idToken, 'id-token-new');
    });
  });
}
