import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart' show PlatformException;
import 'package:google_sign_in/google_sign_in.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../../core/config/app_config.dart';
import '../../core/logging/app_logger.dart';
import '../../core/services/local_data_eraser.dart';
import '../../domain/models/app_failure.dart';
import '../../domain/repositories/auth_repository.dart';
import 'firebase_auth_rest_client.dart';
import 'online_api_client.dart';
import 'session_store.dart';

/// Real authentication against the shared Firebase project, producing Firebase ID tokens that the
/// website's /api/* routes verify. Replaces the earlier local-only sign-in, which stored passwords in
/// plain text and accepted any typed "Google email" without verification.
class OnlineAuthRepository implements AuthRepository {
  static const _guestKey = 'auth_guest';
  static const _googleWebClientId =
      '1098361838653-2psmqpql99chqdf16hf4gnuhdveahf59.apps.googleusercontent.com';

  final OnlineApiClient _client;
  final FirebaseAuthRestClient _firebase;
  final SessionStore _store;
  final GoogleSignIn _googleSignIn;
  final _authStateController = StreamController<AuthUser?>.broadcast();

  AuthUser? _currentUser;
  FirebaseSession? _session;
  Future<FirebaseSession?>? _refreshing;
  late final Future<void> ready;

  OnlineAuthRepository(
    this._client, {
    FirebaseAuthRestClient? firebase,
    SessionStore? sessionStore,
    GoogleSignIn? googleSignIn,
  })  : _firebase = firebase ?? FirebaseAuthRestClient(apiKey: AppConfig.firebaseWebApiKey),
        _store = sessionStore ?? SecureSessionStore(),
        _googleSignIn = googleSignIn ??
            GoogleSignIn(
              // The web OAuth client of the shared Firebase project: Google issues an ID token for
              // it, and Firebase accepts that token in accounts:signInWithIdp.
              serverClientId: kIsWeb ? null : _googleWebClientId,
              clientId: kIsWeb ? _googleWebClientId : null,
              scopes: const ['email', 'profile'],
            ) {
    _client.updateTokenProvider(getIdToken);
    ready = _restoreSession();
  }

  bool get isOnlineAuthAvailable => _firebase.isConfigured;

  Future<void> _restoreSession() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      // Remove everything the old fake sign-in left behind (including plain-text passwords).
      await LocalDataEraser.purgeLegacyPasswords(prefs);
      for (final k in const ['auth_uid', 'auth_email', 'auth_display_name', 'auth_token', 'auth_signed_out']) {
        await prefs.remove(k);
      }

      final session = await _store.read();
      if (session != null) {
        _session = session;
        _setUser(_userFrom(session));
        return;
      }
      if (prefs.getBool(_guestKey) ?? false) {
        _setUser(_guest);
        return;
      }
      _setUser(null);
    } catch (e) {
      AppLogger.w('Session restore failed: ${e.runtimeType}');
      _setUser(null);
    }
  }

  static const _guest = AuthUser(uid: 'guest_local_user', displayName: 'অতিথি নাগরিক', isGuest: true);

  static AuthUser _userFrom(FirebaseSession s) => AuthUser(
        uid: s.uid,
        email: s.email,
        displayName: s.displayName ??
            (s.email != null && s.email!.contains('@') ? s.email!.split('@').first : null),
      );

  void _setUser(AuthUser? user) {
    _currentUser = user;
    _authStateController.add(user);
  }

  /// A valid Firebase ID token for the signed-in citizen, refreshed when close to expiry.
  /// Returns null for guests and signed-out users.
  Future<String?> getIdToken({bool forceRefresh = false}) async {
    await ready;
    final s = _session;
    if (s == null) return null;
    if (!forceRefresh && !s.needsRefresh) return s.idToken;

    _refreshing ??= _doRefresh(s).whenComplete(() => _refreshing = null);
    final refreshed = await _refreshing;
    return refreshed?.idToken;
  }

  Future<FirebaseSession?> _doRefresh(FirebaseSession s) async {
    try {
      final next = await _firebase.refresh(s);
      _session = next;
      await _store.write(next);
      return next;
    } on AuthFailure catch (e) {
      // Only a definite answer ends the session: the refresh token was revoked or expired, or the
      // account was deleted or disabled elsewhere. Any other error (a server error, an unexpected
      // code) keeps the saved session; the next request tries the refresh again.
      if (e.code == 'session_expired' || e.code == 'user_disabled') {
        await _clearSession();
        _setUser(null);
        return null;
      }
      AppLogger.w('Token refresh failed, session kept: ${e.code}');
      return s;
    } on AppFailure {
      // Offline: keep the old token; the request will fail as "offline" and use the offline pack.
      return s;
    }
  }

  Future<AuthUser> _establish(FirebaseSession session) async {
    _session = session;
    await _store.write(session);
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_guestKey);
    final user = _userFrom(session);
    _setUser(user);
    // Create/refresh the profile + quota row on the server; failure is harmless (fails open).
    unawaited(_client.post('/api/user/sync', const {}).then((_) {}, onError: (_) {}));
    return user;
  }

  @override
  Stream<AuthUser?> authStateChanges() {
    scheduleMicrotask(() => _authStateController.add(_currentUser));
    return _authStateController.stream;
  }

  @override
  AuthUser? get currentUser => _currentUser;

  static void _validate(String email, String password) {
    if (!email.contains('@') || !email.contains('.')) {
      throw const AppFailure.auth(
        messageBn: 'অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা দিন।',
        messageEn: 'Please enter a valid email address.',
        code: 'invalid_email',
      );
    }
    if (password.length < 6) {
      throw const AppFailure.auth(
        messageBn: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।',
        messageEn: 'Password must be at least 6 characters.',
        code: 'weak_password',
      );
    }
  }

  @override
  Future<AuthUser> signInWithEmail(String email, String password) async {
    final e = email.trim();
    _validate(e, password);
    return _establish(await _firebase.signInWithPassword(e, password));
  }

  @override
  Future<AuthUser> signUpWithEmail(String email, String password) async {
    final e = email.trim();
    _validate(e, password);
    return _establish(await _firebase.signUpWithPassword(e, password));
  }

  @override
  Future<AuthUser> signInWithGoogle() async {
    if (!_firebase.isConfigured) {
      throw const AppFailure.auth(
        code: 'auth_not_configured',
        messageBn: 'এই সংস্করণে অনলাইন সাইন-ইন চালু নেই। অফলাইন আইন ভাণ্ডার থেকে উত্তর পাবেন।',
        messageEn: 'Online sign-in is not available in this build. Answers come from the offline law pack.',
      );
    }
    GoogleSignInAccount? account;
    try {
      // Always show the account picker.
      try {
        await _googleSignIn.signOut();
      } catch (_) {}
      account = await _googleSignIn.signIn().timeout(const Duration(seconds: 60), onTimeout: () => null);
    } catch (e) {
      // The Play Services code says why (it holds no personal data): "ApiException: 10" (DEVELOPER_ERROR)
      // means this APK's signing certificate SHA-1 is not registered for bd.mylaws.frontend in the
      // Firebase / Google Cloud project; "12500" is a missing support email or consent screen; "7" is network.
      AppLogger.e('Google sign-in error: ${e is PlatformException ? '${e.code} ${e.message}' : e.runtimeType}');
      throw const AppFailure.auth(
        code: 'google_unavailable',
        messageBn: 'গুগল সাইন-ইন এখন কাজ করছে না। ইমেইল ও পাসওয়ার্ড দিয়ে সাইন ইন করুন, অথবা পরে চেষ্টা করুন।',
        messageEn: 'Google sign-in is not working right now. Please sign in with email and password, or try later.',
      );
    }
    if (account == null) {
      throw const AppFailure.auth(
        code: 'google_cancelled',
        messageBn: 'গুগল সাইন-ইন বাতিল করা হয়েছে।',
        messageEn: 'Google sign-in was cancelled.',
      );
    }
    final googleIdToken = (await account.authentication).idToken;
    if (googleIdToken == null || googleIdToken.isEmpty) {
      throw const AppFailure.auth(
        code: 'google_no_token',
        messageBn: 'গুগল থেকে যাচাইকৃত পরিচয় পাওয়া যায়নি। ইমেইল ও পাসওয়ার্ড দিয়ে সাইন ইন করুন।',
        messageEn: 'Google did not return a verified identity. Please sign in with email and password.',
      );
    }
    return _establish(await _firebase.signInWithGoogleIdToken(googleIdToken));
  }

  @override
  Future<AuthUser> continueAsGuest() async {
    await _clearSession();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_guestKey, true);
    _setUser(_guest);
    return _guest;
  }

  Future<void> _clearSession() async {
    _session = null;
    await _store.clear();
  }

  @override
  Future<void> signOut() async {
    try {
      await _googleSignIn.signOut();
    } catch (_) {}
    await _clearSession();
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_guestKey);
    _setUser(null);
  }

  @override
  Future<void> deleteAccount() async {
    final user = _currentUser;
    if (user != null && !user.isGuest && _session != null) {
      // Server first: if it fails, the citizen is told and nothing is silently "deleted".
      await _client.delete('/api/user/account');
      try {
        await _googleSignIn.disconnect();
      } catch (_) {}
    }
    await LocalDataEraser.eraseAll();
    await signOut();
  }
}
