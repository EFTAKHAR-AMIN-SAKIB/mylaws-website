import 'dart:async';
import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

import '../../core/logging/app_logger.dart';
import '../../domain/models/user_quota.dart';
import '../../domain/repositories/quota_repository.dart';
import 'online_api_client.dart';

/// The daily quota is owned by the server (D1, Bangladesh calendar day). The app only shows the
/// last value the server returned; it never counts, invents or hard-codes a limit. Guests and
/// signed-out users have an unknown quota, which is not displayed and never blocks them.
class OnlineQuotaRepository implements QuotaRepository {
  static const _cacheKey = 'quota_cache_v2';

  final OnlineApiClient _client;
  final Future<bool> Function()? _hasSession;
  final _controller = StreamController<UserQuota>.broadcast();
  UserQuota _latest = const UserQuota.unknown();

  OnlineQuotaRepository(this._client, {Future<bool> Function()? hasSession})
      : _hasSession = hasSession;

  /// Calendar date in Bangladesh (UTC+6, no DST), matching the server's quota day.
  static String bangladeshDate([DateTime? now]) {
    final bst = (now ?? DateTime.now()).toUtc().add(const Duration(hours: 6));
    return '${bst.year.toString().padLeft(4, '0')}-${bst.month.toString().padLeft(2, '0')}-${bst.day.toString().padLeft(2, '0')}';
  }

  Future<bool> _signedIn() async => _hasSession == null ? false : await _hasSession();

  void _emit(UserQuota q) {
    _latest = q;
    _controller.add(q);
  }

  Future<UserQuota> _readCache() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final raw = prefs.getString(_cacheKey);
      if (raw == null) return const UserQuota.unknown();
      final j = jsonDecode(raw) as Map<String, dynamic>;
      final q = UserQuota.fromJson(j['quota'] as Map<String, dynamic>);
      if (!q.isKnown) return q;
      if (j['date'] != bangladeshDate()) {
        // A new day in Bangladesh: the server has reset the count too.
        return q.copyWith(usedToday: 0, remaining: q.dailyLimit, canQuery: true);
      }
      return q;
    } catch (_) {
      return const UserQuota.unknown();
    }
  }

  Future<void> _writeCache(UserQuota q) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_cacheKey, jsonEncode({'date': bangladeshDate(), 'quota': q.toJson()}));
    } catch (_) {}
  }

  /// Fetches the authoritative quota (POST /api/user/sync also upserts the profile row).
  Future<UserQuota> refreshFromServer() async {
    if (!await _signedIn()) {
      _emit(const UserQuota.unknown());
      return _latest;
    }
    try {
      final json = await _client.post('/api/user/sync', const {});
      final q = json['quota'];
      if (q is Map<String, dynamic>) {
        final quota = UserQuota.fromJson(q);
        await _writeCache(quota);
        _emit(quota);
      }
    } catch (e) {
      AppLogger.w('Quota sync failed (${e.runtimeType}); keeping last known value.');
    }
    return _latest;
  }

  @override
  Future<UserQuota> getQuota() async {
    if (!await _signedIn()) {
      _emit(const UserQuota.unknown());
      return _latest;
    }
    final cached = await _readCache();
    _emit(cached);
    unawaited(refreshFromServer());
    return cached;
  }

  @override
  Stream<UserQuota> watchQuota() {
    scheduleMicrotask(() => getQuota());
    return _controller.stream;
  }

  /// The server counts questions; the app does not. Returns the last known value.
  @override
  Future<UserQuota> recordQuery() async => _latest;

  @override
  void updateQuota(UserQuota quota) {
    if (!quota.isKnown) return;
    _emit(quota);
    unawaited(_writeCache(quota));
  }
}
