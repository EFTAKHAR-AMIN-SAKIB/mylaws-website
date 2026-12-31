import 'dart:async';
import 'dart:convert';
import 'dart:io' show SocketException;
import 'dart:typed_data';

import 'package:http/http.dart' as http;

import '../../core/config/app_config.dart';
import '../../core/logging/app_logger.dart';
import '../../domain/models/app_failure.dart';

/// Supplies a valid Firebase ID token, refreshing it when needed. Returns null when signed out.
typedef IdTokenProvider = Future<String?> Function({bool forceRefresh});

/// HTTP client for the website backend (the same /api/* routes the website uses).
///
/// - Sends `Authorization: Bearer <Firebase ID token>` when the citizen is signed in.
/// - On 401 it refreshes the token once and retries; a second 401 becomes [AuthFailure].
/// - Maps 429 to [QuotaFailure] (daily quota) or [RateLimitFailure] (too many requests), timeouts
///   and missing connectivity to [NetworkFailure], 5xx to [ServiceUnavailableFailure]; every failure
///   carries a Bangla and an English message for the UI.
/// - Never logs request bodies, tokens or the citizen's text.
class OnlineApiClient {
  final String baseUrl;
  final http.Client _client;
  IdTokenProvider? _tokenProvider;

  /// Privacy setting: when false, the server counts questions for the daily limit but does not
  /// store them (header X-MyLaws-Save-History: 0). Kept in sync with Settings by MyLawsApp.
  bool saveHistory = false;

  OnlineApiClient({
    this.baseUrl = AppConfig.apiBaseUrl,
    http.Client? client,
    IdTokenProvider? tokenProvider,
  })  : _client = client ?? http.Client(),
        _tokenProvider = tokenProvider;

  void updateTokenProvider(IdTokenProvider provider) {
    _tokenProvider = provider;
  }

  Future<Map<String, String>> _headers({bool forceRefresh = false, bool json = true}) async {
    final headers = <String, String>{
      'Accept': 'application/json',
      if (json) 'Content-Type': 'application/json',
      'X-Client-Platform': 'flutter-android',
      if (!saveHistory) 'X-MyLaws-Save-History': '0',
    };
    final token = await _tokenProvider?.call(forceRefresh: forceRefresh);
    if (token != null && token.isNotEmpty) {
      headers['Authorization'] = 'Bearer $token';
    }
    return headers;
  }

  bool get hasTokenProvider => _tokenProvider != null;

  Future<Map<String, dynamic>> get(String path, {Duration? timeout}) =>
      _send('GET', path, timeout: timeout ?? AppConfig.standardApiTimeout);

  Future<Map<String, dynamic>> post(String path, Map<String, dynamic> body, {Duration? timeout}) =>
      _send('POST', path, body: body, timeout: timeout ?? AppConfig.onlineApiTimeout);

  /// A photo as it is, not wrapped in JSON.
  Future<Map<String, dynamic>> postJpeg(String path, Uint8List jpeg, {required Duration timeout}) =>
      _send('POST', path, jpeg: jpeg, timeout: timeout);

  Future<Map<String, dynamic>> delete(String path, {Duration? timeout}) =>
      _send('DELETE', path, timeout: timeout ?? AppConfig.standardApiTimeout);

  Future<Map<String, dynamic>> _send(
    String method,
    String path, {
    Map<String, dynamic>? body,
    Uint8List? jpeg,
    required Duration timeout,
  }) async {
    final uri = Uri.parse('$baseUrl$path');
    AppLogger.d('$method $path');

    Future<http.Response> attempt({bool forceRefresh = false}) async {
      final headers = await _headers(forceRefresh: forceRefresh, json: body != null);
      final req = http.Request(method, uri)..headers.addAll(headers);
      if (body != null) req.body = jsonEncode(body);
      if (jpeg != null) {
        req.headers['Content-Type'] = 'image/jpeg';
        req.bodyBytes = jpeg;
      }
      final streamed = await _client.send(req).timeout(timeout);
      return http.Response.fromStream(streamed).timeout(timeout);
    }

    try {
      var res = await attempt();
      if (res.statusCode == 401 && _tokenProvider != null) {
        // The ID token may have expired between our check and the server's: refresh once.
        res = await attempt(forceRefresh: true);
      }
      return handleResponse(res);
    } on AppFailure {
      rethrow;
    } on TimeoutException {
      throw const AppFailure.network(
        code: 'timeout',
        messageBn: 'সার্ভার থেকে উত্তর আসতে দেরি হচ্ছে। অফলাইন আইন ভাণ্ডার থেকে উত্তর দেখানো হচ্ছে।',
        messageEn: 'The server is taking too long. Showing an answer from the offline law pack.',
      );
    } on SocketException {
      throw _offline();
    } on http.ClientException {
      throw _offline();
    }
  }

  static AppFailure _offline() => const AppFailure.network(
        code: 'offline',
        messageBn: 'সার্ভারে পৌঁছানো যাচ্ছে না। অফলাইন আইন ভাণ্ডার থেকে উত্তর দেখানো হচ্ছে।',
        messageEn: 'Could not reach the server. Showing an answer from the offline law pack.',
      );

  /// Exposed for tests: maps a raw response to data or a typed, bilingual failure.
  static Map<String, dynamic> handleResponse(http.Response res) {
    final statusCode = res.statusCode;
    Map<String, dynamic> body = {};
    try {
      if (res.bodyBytes.isNotEmpty) {
        final decoded = jsonDecode(utf8.decode(res.bodyBytes));
        if (decoded is Map<String, dynamic>) body = decoded;
      }
    } catch (_) {}

    if (statusCode >= 200 && statusCode < 300) return body;

    final bn = body['message'] as String?;
    final en = body['messageEn'] as String?;
    final error = body['error'] as String?;

    if (statusCode == 401) {
      throw AppFailure.auth(
        code: 'unauthorized',
        messageBn: bn ?? 'আপনার লগইন সেশনের মেয়াদ শেষ হয়েছে। দয়া করে আবার সাইন ইন করুন।',
        messageEn: en ?? 'Your session has expired. Please sign in again.',
      );
    }
    if (statusCode == 429 && error == 'quota_exceeded') {
      final q = body['userQuota'] as Map<String, dynamic>?;
      throw QuotaFailure(
        messageBn: bn ?? 'আজকের অনলাইন প্রশ্নের সীমা শেষ হয়েছে।',
        messageEn: en ?? 'You have used today\'s online questions.',
        remaining: (q?['remaining'] as num?)?.toInt() ?? 0,
      );
    }
    if (statusCode == 429) {
      throw RateLimitFailure(
        // The agent's daily limits are not "wait a minute": keep their name, so the screen can say which it is.
        code: error != null && (error.startsWith('agent_') || error == 'photo_limit') ? error : 'RATE_LIMITED',
        messageBn: bn ?? 'অল্প সময়ে অনেক প্রশ্ন পাঠানো হয়েছে। এক মিনিট পর আবার চেষ্টা করুন।',
        messageEn: en ?? (error ?? 'Too many requests. Please wait a minute and try again.'),
      );
    }
    if (statusCode == 409 && error == 'requires_recent_login') {
      throw AppFailure.auth(
        code: 'requires_recent_login',
        messageBn: bn ?? 'নিরাপত্তার জন্য আবার সাইন ইন করে চেষ্টা করুন।',
        messageEn: en ?? 'For your security, please sign in again and retry.',
      );
    }
    if (statusCode == 400) {
      throw AppFailure.server(
        code: 'invalid_request',
        messageBn: 'প্রশ্নটি পাঠানো যায়নি। লেখাটি একটু ছোট করে আবার চেষ্টা করুন।',
        messageEn: en ?? (error ?? 'The question could not be sent. Please shorten it and try again.'),
      );
    }
    throw AppFailure.server(
      code: error ?? 'http_$statusCode',
      messageBn: bn ?? 'এই মুহূর্তে অনলাইন সহায়তা পাওয়া যাচ্ছে না। একটু পরে আবার চেষ্টা করুন।',
      messageEn: en ?? 'Online help is unavailable right now. Please try again shortly.',
    );
  }
}
