import 'dart:async';
import 'dart:convert';
import 'dart:io' show SocketException;

import 'package:http/http.dart' as http;

import '../../domain/models/app_failure.dart';

/// A signed-in Firebase session. The ID token is what the website's /api/* routes verify.
class FirebaseSession {
  final String uid;
  final String? email;
  final String? displayName;
  final String idToken;
  final String refreshToken;
  final DateTime expiresAt;

  const FirebaseSession({
    required this.uid,
    required this.email,
    required this.displayName,
    required this.idToken,
    required this.refreshToken,
    required this.expiresAt,
  });

  /// Refresh a little before Firebase's 1 h expiry so a request never carries a stale token.
  bool get needsRefresh =>
      DateTime.now().isAfter(expiresAt.subtract(const Duration(minutes: 5)));

  FirebaseSession copyWith({String? idToken, String? refreshToken, DateTime? expiresAt}) =>
      FirebaseSession(
        uid: uid,
        email: email,
        displayName: displayName,
        idToken: idToken ?? this.idToken,
        refreshToken: refreshToken ?? this.refreshToken,
        expiresAt: expiresAt ?? this.expiresAt,
      );

  Map<String, dynamic> toJson() => {
        'uid': uid,
        'email': email,
        'displayName': displayName,
        'idToken': idToken,
        'refreshToken': refreshToken,
        'expiresAt': expiresAt.toIso8601String(),
      };

  static FirebaseSession? fromJson(Map<String, dynamic> j) {
    final uid = j['uid'] as String?;
    final idToken = j['idToken'] as String?;
    final refreshToken = j['refreshToken'] as String?;
    if (uid == null || idToken == null || refreshToken == null) return null;
    return FirebaseSession(
      uid: uid,
      email: j['email'] as String?,
      displayName: j['displayName'] as String?,
      idToken: idToken,
      refreshToken: refreshToken,
      expiresAt: DateTime.tryParse(j['expiresAt'] as String? ?? '') ?? DateTime.fromMillisecondsSinceEpoch(0),
    );
  }
}

/// Firebase Authentication over its public REST API (Identity Toolkit + Secure Token).
///
/// This gives the app real Firebase ID tokens, the same kind the website gets from the Firebase JS
/// SDK, without adding the native Firebase SDK. Passwords are sent only to Google over TLS and are
/// never stored on the phone.
class FirebaseAuthRestClient {
  final String apiKey;
  final http.Client _http;
  static const _timeout = Duration(seconds: 20);

  FirebaseAuthRestClient({required this.apiKey, http.Client? client})
      : _http = client ?? http.Client();

  bool get isConfigured => apiKey.isNotEmpty;

  Future<FirebaseSession> signInWithPassword(String email, String password) =>
      _identity('accounts:signInWithPassword', {
        'email': email,
        'password': password,
        'returnSecureToken': true,
      });

  Future<FirebaseSession> signUpWithPassword(String email, String password) =>
      _identity('accounts:signUp', {
        'email': email,
        'password': password,
        'returnSecureToken': true,
      });

  /// Exchanges a Google ID token (from google_sign_in, audience = the project's web client id)
  /// for a Firebase session.
  Future<FirebaseSession> signInWithGoogleIdToken(String googleIdToken) =>
      _identity('accounts:signInWithIdp', {
        'postBody': 'id_token=${Uri.encodeQueryComponent(googleIdToken)}&providerId=google.com',
        'requestUri': 'http://localhost',
        'returnSecureToken': true,
        'returnIdpCredential': true,
      });

  Future<FirebaseSession> refresh(FirebaseSession session) async {
    _ensureConfigured();
    final uri = Uri.parse('https://securetoken.googleapis.com/v1/token?key=$apiKey');
    final res = await _send(() => _http.post(
          uri,
          headers: {'Content-Type': 'application/x-www-form-urlencoded'},
          body: 'grant_type=refresh_token&refresh_token=${Uri.encodeQueryComponent(session.refreshToken)}',
        ));
    final body = _decode(res);
    if (res.statusCode != 200) throw _mapError(body);
    return session.copyWith(
      idToken: body['id_token'] as String,
      refreshToken: body['refresh_token'] as String? ?? session.refreshToken,
      expiresAt: _expiry(body['expires_in']),
    );
  }

  Future<FirebaseSession> _identity(String method, Map<String, dynamic> payload) async {
    _ensureConfigured();
    final uri = Uri.parse('https://identitytoolkit.googleapis.com/v1/$method?key=$apiKey');
    final res = await _send(() => _http.post(
          uri,
          headers: {'Content-Type': 'application/json'},
          body: jsonEncode(payload),
        ));
    final body = _decode(res);
    if (res.statusCode != 200) throw _mapError(body);
    return FirebaseSession(
      uid: body['localId'] as String,
      email: body['email'] as String?,
      displayName: (body['displayName'] as String?)?.trim().isNotEmpty == true
          ? body['displayName'] as String
          : null,
      idToken: body['idToken'] as String,
      refreshToken: body['refreshToken'] as String,
      expiresAt: _expiry(body['expiresIn']),
    );
  }

  void _ensureConfigured() {
    if (!isConfigured) {
      throw const AppFailure.auth(
        messageBn: 'এই সংস্করণে অনলাইন সাইন-ইন চালু নেই। অফলাইন আইন ভাণ্ডার থেকে উত্তর পাবেন।',
        messageEn: 'Online sign-in is not available in this build. Answers come from the offline law pack.',
        code: 'auth_not_configured',
      );
    }
  }

  Future<http.Response> _send(Future<http.Response> Function() fn) async {
    try {
      return await fn().timeout(_timeout);
    } on TimeoutException {
      throw const AppFailure.network(
        messageBn: 'সাইন-ইন করতে দেরি হচ্ছে। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।',
        messageEn: 'Sign-in is taking too long. Check your connection and try again.',
      );
    } on SocketException {
      throw const AppFailure.network(
        messageBn: 'ইন্টারনেট সংযোগ নেই। সংযোগ পেলে আবার সাইন-ইন করুন।',
        messageEn: 'No internet connection. Please sign in when you are back online.',
      );
    } on http.ClientException {
      throw const AppFailure.network(
        messageBn: 'ইন্টারনেট সংযোগ নেই। সংযোগ পেলে আবার সাইন-ইন করুন।',
        messageEn: 'No internet connection. Please sign in when you are back online.',
      );
    }
  }

  static Map<String, dynamic> _decode(http.Response res) {
    try {
      final v = jsonDecode(utf8.decode(res.bodyBytes));
      return v is Map<String, dynamic> ? v : <String, dynamic>{};
    } catch (_) {
      return <String, dynamic>{};
    }
  }

  static DateTime _expiry(dynamic expiresIn) {
    final secs = int.tryParse('${expiresIn ?? '3600'}') ?? 3600;
    return DateTime.now().add(Duration(seconds: secs));
  }

  /// Maps Firebase error codes to calm, bilingual messages. Never includes the email or password.
  static AppFailure _mapError(Map<String, dynamic> body) {
    final raw = ((body['error'] as Map?)?['message'] as String?) ?? '';
    final code = raw.split(':').first.trim();
    switch (code) {
      case 'EMAIL_EXISTS':
        return const AppFailure.auth(
          messageBn: 'এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা আছে। অনুগ্রহ করে সাইন ইন করুন।',
          messageEn: 'An account with this email already exists. Please sign in.',
          code: 'email_exists',
        );
      case 'EMAIL_NOT_FOUND':
      case 'INVALID_PASSWORD':
      case 'INVALID_LOGIN_CREDENTIALS':
        return const AppFailure.auth(
          messageBn: 'ইমেইল বা পাসওয়ার্ড মেলেনি। আবার দেখে নিন।',
          messageEn: 'The email or password is not correct. Please check and try again.',
          code: 'invalid_credentials',
        );
      case 'WEAK_PASSWORD':
        return const AppFailure.auth(
          messageBn: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।',
          messageEn: 'Password must be at least 6 characters.',
          code: 'weak_password',
        );
      case 'INVALID_EMAIL':
        return const AppFailure.auth(
          messageBn: 'অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা দিন।',
          messageEn: 'Please enter a valid email address.',
          code: 'invalid_email',
        );
      case 'USER_DISABLED':
        return const AppFailure.auth(
          messageBn: 'এই অ্যাকাউন্টটি বন্ধ করা আছে।',
          messageEn: 'This account has been disabled.',
          code: 'user_disabled',
        );
      case 'TOO_MANY_ATTEMPTS_TRY_LATER':
        return const AppFailure.auth(
          messageBn: 'অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।',
          messageEn: 'Too many attempts. Please wait a little and try again.',
          code: 'too_many_attempts',
        );
      case 'TOKEN_EXPIRED':
      case 'INVALID_REFRESH_TOKEN':
      case 'USER_NOT_FOUND':
        return const AppFailure.auth(
          messageBn: 'আপনার লগইন সেশনের মেয়াদ শেষ হয়েছে। দয়া করে আবার সাইন ইন করুন।',
          messageEn: 'Your session has expired. Please sign in again.',
          code: 'session_expired',
        );
      default:
        return const AppFailure.auth(
          messageBn: 'সাইন-ইন সম্পন্ন করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।',
          messageEn: 'Sign-in could not be completed. Please try again shortly.',
          code: 'auth_failed',
        );
    }
  }
}
