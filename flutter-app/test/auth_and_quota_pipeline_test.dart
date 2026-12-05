import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:mylaws/core/theme/app_theme.dart';
import 'package:mylaws/core/widgets/profile_quota_pill.dart';
import 'package:mylaws/data/remote/firebase_auth_rest_client.dart';
import 'package:mylaws/data/remote/online_api_client.dart';
import 'package:mylaws/data/remote/online_auth_repository.dart';
import 'package:mylaws/data/remote/online_quota_repository.dart';
import 'package:mylaws/data/remote/session_store.dart';
import 'package:mylaws/domain/models/app_failure.dart';
import 'package:mylaws/domain/models/user_quota.dart';
import 'package:mylaws/domain/repositories/auth_repository.dart';
import 'package:mylaws/features/conversation/composer.dart';

const _api = 'https://api.test';
const _password = 'correct-horse-battery';

/// A fake Firebase + MyLaws backend. Records every request so tests can check headers and paths.
class _FakeBackend {
  final requests = <http.Request>[];
  String currentIdToken = 'id-token-1';
  bool rejectFirstApiCall = false;
  int accountDeleteStatus = 200;
  Map<String, dynamic> quota = {
    'dailyLimit': 20,
    'usedToday': 3,
    'remaining': 17,
    'canQuery': true,
    'isKnown': true,
  };

  late final MockClient client = MockClient((req) async {
    requests.add(req);
    final url = req.url.toString();
    if (url.contains('identitytoolkit.googleapis.com')) {
      final body = jsonDecode(req.body) as Map<String, dynamic>;
      if (body['password'] != _password) {
        return http.Response(jsonEncode({'error': {'message': 'INVALID_LOGIN_CREDENTIALS'}}), 400);
      }
      return http.Response(
        jsonEncode({
          'localId': 'uid_karim',
          'email': body['email'],
          'displayName': 'Karim',
          'idToken': currentIdToken,
          'refreshToken': 'refresh-1',
          'expiresIn': '3600',
        }),
        200,
      );
    }
    if (url.contains('securetoken.googleapis.com')) {
      currentIdToken = 'id-token-2';
      return http.Response(
        jsonEncode({'id_token': currentIdToken, 'refresh_token': 'refresh-2', 'expires_in': '3600'}),
        200,
      );
    }
    if (url.startsWith(_api)) {
      final auth = req.headers['Authorization'];
      if (rejectFirstApiCall) {
        rejectFirstApiCall = false;
        return http.Response(jsonEncode({'error': 'unauthorized'}), 401);
      }
      if (auth != 'Bearer $currentIdToken') {
        return http.Response(jsonEncode({'error': 'unauthorized'}), 401);
      }
      if (req.url.path == '/api/user/sync') {
        return http.Response(jsonEncode({'success': true, 'quota': quota}), 200);
      }
      if (req.url.path == '/api/user/account' && req.method == 'DELETE') {
        return http.Response(
          jsonEncode(accountDeleteStatus == 200
              ? {'success': true, 'deleted': {'history': true, 'profile': true, 'account': true}}
              : {'error': 'account_delete_failed'}),
          accountDeleteStatus,
        );
      }
    }
    return http.Response('{}', 404);
  });

  Iterable<http.Request> apiCalls(String path) => requests.where((r) => r.url.path == path);
}

class _Harness {
  final backend = _FakeBackend();
  final store = InMemorySessionStore();
  late OnlineApiClient api;
  late OnlineAuthRepository auth;

  _Harness({String firebaseKey = 'test-key'}) {
    boot(firebaseKey: firebaseKey);
  }

  /// Creates a fresh repository on the same session store, like an app restart.
  void boot({String firebaseKey = 'test-key'}) {
    api = OnlineApiClient(baseUrl: _api, client: backend.client);
    auth = OnlineAuthRepository(
      api,
      firebase: FirebaseAuthRestClient(apiKey: firebaseKey, client: backend.client),
      sessionStore: store,
    );
  }
}

Future<void> _settle() => Future<void>.delayed(const Duration(milliseconds: 20));

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  group('OnlineAuthRepository: real Firebase sessions', () {
    setUp(() => SharedPreferences.setMockInitialValues({}));

    test('fresh launch without a session starts signed out', () async {
      final h = _Harness();
      await h.auth.ready;
      expect(h.auth.currentUser, isNull);
    });

    test('invalid email or short password is refused before any request', () async {
      final h = _Harness();
      await expectLater(h.auth.signInWithEmail('notanemail', '123456'), throwsA(isA<AuthFailure>()));
      await expectLater(h.auth.signInWithEmail('citizen@test.com', '123'), throwsA(isA<AuthFailure>()));
      expect(h.backend.requests, isEmpty);
    });

    test('wrong password is reported, not accepted', () async {
      final h = _Harness();
      await expectLater(
        h.auth.signInWithEmail('citizen@test.com', 'wrong-password'),
        throwsA(isA<AuthFailure>().having((f) => f.code, 'code', 'invalid_credentials')),
      );
      expect(h.auth.currentUser, isNull);
    });

    test('sign-in keeps a Firebase session across restarts and never stores the password', () async {
      final h = _Harness();
      final user = await h.auth.signInWithEmail('citizen@test.com', _password);
      expect(user.uid, 'uid_karim');
      expect((await h.store.read())?.idToken, 'id-token-1');

      final prefs = await SharedPreferences.getInstance();
      for (final k in prefs.getKeys()) {
        expect('${prefs.get(k)}', isNot(contains(_password)), reason: 'pref $k must not hold the password');
      }

      h.boot();
      await h.auth.ready;
      expect(h.auth.currentUser?.uid, 'uid_karim');
    });

    test('sign-in creates the server profile with the ID token', () async {
      final h = _Harness();
      await h.auth.signInWithEmail('citizen@test.com', _password);
      await _settle();
      final sync = h.backend.apiCalls('/api/user/sync').toList();
      expect(sync, hasLength(1));
      expect(sync.single.headers['Authorization'], 'Bearer id-token-1');
    });

    test('a 401 refreshes the token once and retries', () async {
      final h = _Harness();
      await h.auth.signInWithEmail('citizen@test.com', _password);
      await _settle();
      h.backend.rejectFirstApiCall = true;
      final json = await h.api.post('/api/user/sync', const {});
      expect(json['success'], isTrue);
      expect(h.backend.requests.where((r) => r.url.host == 'securetoken.googleapis.com'), hasLength(1));
      expect((await h.store.read())?.idToken, 'id-token-2');
    });

    test('sign-out clears the session and stays signed out after restart', () async {
      final h = _Harness();
      await h.auth.signInWithEmail('citizen@test.com', _password);
      await h.auth.signOut();
      expect(h.auth.currentUser, isNull);
      expect(await h.store.read(), isNull);
      h.boot();
      await h.auth.ready;
      expect(h.auth.currentUser, isNull);
    });

    test('leftovers of the old local sign-in (incl. plain-text passwords) are purged', () async {
      SharedPreferences.setMockInitialValues({
        'auth_uid': 'google_user_syn',
        'auth_email': 'user@gmail.com',
        'auth_display_name': 'Google Account User',
        'user_pwd_user@gmail.com': 'secret123',
      });
      final h = _Harness();
      await h.auth.ready;
      final prefs = await SharedPreferences.getInstance();
      expect(h.auth.currentUser, isNull);
      expect(prefs.getString('auth_uid'), isNull);
      expect(prefs.getKeys().where((k) => k.startsWith('user_pwd_')), isEmpty);
    });

    test('Google sign-in is refused honestly when online auth is not configured', () async {
      final h = _Harness(firebaseKey: '');
      await expectLater(
        h.auth.signInWithGoogle(),
        throwsA(isA<AuthFailure>().having((f) => f.code, 'code', 'auth_not_configured')),
      );
      expect(h.auth.currentUser, isNull);
    });

    test('deleteAccount deletes on the server first, then erases local data', () async {
      SharedPreferences.setMockInitialValues({'saved_conversations_v1': '[]'});
      final h = _Harness();
      await h.auth.signInWithEmail('citizen@test.com', _password);
      await h.auth.deleteAccount();
      final del = h.backend.apiCalls('/api/user/account').single;
      expect(del.method, 'DELETE');
      expect(del.headers['Authorization'], 'Bearer id-token-1');
      final prefs = await SharedPreferences.getInstance();
      expect(prefs.getString('saved_conversations_v1'), isNull);
      expect(h.auth.currentUser, isNull);
    });

    test('deleteAccount keeps everything when the server refuses', () async {
      SharedPreferences.setMockInitialValues({'saved_conversations_v1': '[]'});
      final h = _Harness();
      await h.auth.signInWithEmail('citizen@test.com', _password);
      h.backend.accountDeleteStatus = 502;
      await expectLater(h.auth.deleteAccount(), throwsA(isA<AppFailure>()));
      final prefs = await SharedPreferences.getInstance();
      expect(prefs.getString('saved_conversations_v1'), '[]');
      expect(h.auth.currentUser?.uid, 'uid_karim');
    });
  });

  group('OnlineQuotaRepository: the server owns the quota', () {
    setUp(() => SharedPreferences.setMockInitialValues({}));

    test('signed-out users have an unknown quota that never blocks', () async {
      final repo = OnlineQuotaRepository(OnlineApiClient(baseUrl: _api, client: _FakeBackend().client));
      final q = await repo.getQuota();
      expect(q.isKnown, isFalse);
      expect(q.isExhausted, isFalse);
    });

    test('signed-in quota comes from /api/user/sync, not a hard-coded number', () async {
      final h = _Harness();
      await h.auth.signInWithEmail('citizen@test.com', _password);
      final repo = OnlineQuotaRepository(h.api, hasSession: () async => true);
      final q = await repo.refreshFromServer();
      expect(q.isKnown, isTrue);
      expect(q.dailyLimit, 20);
      expect(q.remaining, 17);
    });

    test('recordQuery does not count locally', () async {
      final h = _Harness();
      await h.auth.signInWithEmail('citizen@test.com', _password);
      final repo = OnlineQuotaRepository(h.api, hasSession: () async => true);
      await repo.refreshFromServer();
      final after = await repo.recordQuery();
      expect(after.usedToday, 3);
    });

    test('a cached count from an earlier Bangladesh day is reset', () async {
      SharedPreferences.setMockInitialValues({
        'quota_cache_v2': jsonEncode({
          'date': '2026-11-01',
          'quota': {'dailyLimit': 20, 'usedToday': 20, 'remaining': 0, 'canQuery': false, 'isKnown': true},
        }),
      });
      final backend = _FakeBackend();
      final repo = OnlineQuotaRepository(OnlineApiClient(baseUrl: _api, client: backend.client),
          hasSession: () async => true);
      final q = await repo.getQuota();
      expect(q.usedToday, 0);
      expect(q.remaining, 20);
      expect(q.isExhausted, isFalse);
    });

    test('updateQuota ignores unknown values', () async {
      final h = _Harness();
      await h.auth.signInWithEmail('citizen@test.com', _password);
      final repo = OnlineQuotaRepository(h.api, hasSession: () async => true);
      await repo.refreshFromServer();
      repo.updateQuota(const UserQuota.unknown());
      expect((await repo.recordQuery()).dailyLimit, 20);
    });

    test('Bangladesh date is UTC+6', () {
      expect(OnlineQuotaRepository.bangladeshDate(DateTime.utc(2026, 12, 4, 18, 30)), '2026-12-05');
      expect(OnlineQuotaRepository.bangladeshDate(DateTime.utc(2026, 12, 4, 17, 59)), '2026-12-04');
    });
  });

  group('ProfileQuotaPill & Composer', () {
    testWidgets('ProfileQuotaPill shows the server quota and user info', (tester) async {
      const quota = UserQuota(dailyLimit: 30, usedToday: 0, remaining: 30, canQuery: true);
      const user = AuthUser(uid: 'user_123', email: 'karim@mylaws.bd', displayName: 'Karim Rahman');

      await tester.pumpWidget(MaterialApp(
        theme: AppTheme.lightTheme,
        home: Scaffold(
          appBar: AppBar(actions: [
            ProfileQuotaPill(
              user: user,
              quota: quota,
              isBangla: true,
              onNewConversation: () {},
              onSignOut: () {},
            ),
          ]),
        ),
      ));
      await tester.pumpAndSettle();

      expect(find.text('30'), findsOneWidget);
      expect(find.text('K'), findsOneWidget);
      await tester.tap(find.byType(ProfileQuotaPill));
      await tester.pumpAndSettle();
      expect(find.text('Karim Rahman'), findsOneWidget);
      expect(find.text('karim@mylaws.bd'), findsOneWidget);
      expect(find.text('30/30'), findsOneWidget);
      expect(find.text('সাইন আউট'), findsOneWidget);
    });

    testWidgets('ProfileQuotaPill shows Guest & Sign In when user is null', (tester) async {
      bool signInTapped = false;
      await tester.pumpWidget(MaterialApp(
        theme: AppTheme.lightTheme,
        home: Scaffold(
          appBar: AppBar(actions: [
            ProfileQuotaPill(
              user: null,
              quota: const UserQuota.unknown(),
              isBangla: true,
              onNewConversation: () {},
              onSignOut: () {},
              onSignIn: () => signInTapped = true,
            ),
          ]),
        ),
      ));
      await tester.pumpAndSettle();
      await tester.tap(find.byType(ProfileQuotaPill));
      await tester.pumpAndSettle();
      expect(find.text('অতিথি নাগরিক'), findsOneWidget);
      await tester.tap(find.text('সাইন ইন করুন'));
      await tester.pumpAndSettle();
      expect(signInTapped, isTrue);
    });

    testWidgets('an exhausted quota does not block: the answer comes from the offline pack', (tester) async {
      final controller = TextEditingController(text: 'আমার অধিকার সম্পর্কে বলুন');
      bool sendCalled = false;
      const exhausted = UserQuota(dailyLimit: 30, usedToday: 30, remaining: 0, canQuery: false);

      await tester.pumpWidget(MaterialApp(
        theme: AppTheme.lightTheme,
        home: Scaffold(
          body: Composer(
            controller: controller,
            isWorking: false,
            isBangla: true,
            quota: exhausted,
            onSend: () => sendCalled = true,
            onStop: () {},
          ),
        ),
      ));
      await tester.pumpAndSettle();

      controller.clear();
      await tester.pump();
      expect(find.textContaining('অফলাইন আইন ভাণ্ডার'), findsOneWidget);

      controller.text = 'আমার অধিকার সম্পর্কে বলুন';
      await tester.pump();
      await tester.tap(find.byIcon(Icons.arrow_upward_rounded));
      await tester.pump();
      expect(sendCalled, isTrue);
    });
  });
}
