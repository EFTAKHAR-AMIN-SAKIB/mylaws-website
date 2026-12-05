import 'dart:convert';

import 'package:flutter_secure_storage/flutter_secure_storage.dart';

import 'firebase_auth_rest_client.dart';

/// Where the signed-in Firebase session (ID + refresh token) is kept between launches.
abstract class SessionStore {
  Future<FirebaseSession?> read();
  Future<void> write(FirebaseSession session);
  Future<void> clear();
}

/// Android Keystore-backed encrypted storage. Tokens never go to SharedPreferences or logs.
class SecureSessionStore implements SessionStore {
  static const _key = 'mylaws_firebase_session_v1';
  final FlutterSecureStorage _storage;

  SecureSessionStore([FlutterSecureStorage? storage])
      : _storage = storage ?? const FlutterSecureStorage();

  @override
  Future<FirebaseSession?> read() async {
    try {
      final raw = await _storage.read(key: _key);
      if (raw == null || raw.isEmpty) return null;
      return FirebaseSession.fromJson(jsonDecode(raw) as Map<String, dynamic>);
    } catch (_) {
      return null;
    }
  }

  @override
  Future<void> write(FirebaseSession session) =>
      _storage.write(key: _key, value: jsonEncode(session.toJson()));

  @override
  Future<void> clear() => _storage.delete(key: _key);
}

/// For tests and for platforms without secure storage.
class InMemorySessionStore implements SessionStore {
  FirebaseSession? _session;
  InMemorySessionStore([this._session]);

  @override
  Future<FirebaseSession?> read() async => _session;

  @override
  Future<void> write(FirebaseSession session) async => _session = session;

  @override
  Future<void> clear() async => _session = null;
}
