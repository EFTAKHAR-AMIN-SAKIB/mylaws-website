import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

import '../../domain/models/office_record.dart';
import '../../domain/repositories/office_repository.dart';
import 'online_api_client.dart';

/// Verified offices from the website's /api/offices (one directory for web and app), cached on the
/// phone for offline use. No office, address or phone number is written into the app itself.
class RemoteOfficeRepository implements OfficeRepository {
  static const _cacheKey = 'verified_offices_cache_v1';
  final OnlineApiClient _client;
  List<OfficeRecord>? _offices;

  RemoteOfficeRepository(this._client);

  @override
  Future<List<OfficeRecord>> getOffices() async {
    if (_offices != null) return _offices!;
    try {
      final json = await _client.get('/api/offices');
      final list = (json['offices'] as List<dynamic>? ?? const [])
          .whereType<Map>()
          .map((m) => OfficeRecord.fromJson(Map<String, dynamic>.from(m)))
          .toList();
      if (list.isNotEmpty) {
        _offices = list;
        final prefs = await SharedPreferences.getInstance();
        await prefs.setString(_cacheKey, jsonEncode(json['offices']));
        return list;
      }
    } catch (_) {}
    try {
      final prefs = await SharedPreferences.getInstance();
      final raw = prefs.getString(_cacheKey);
      if (raw != null) {
        _offices = (jsonDecode(raw) as List<dynamic>)
            .whereType<Map>()
            .map((m) => OfficeRecord.fromJson(Map<String, dynamic>.from(m)))
            .toList();
        return _offices!;
      }
    } catch (_) {}
    return const [];
  }

  @override
  Future<OfficeRecord?> getOfficeById(String id) async {
    final all = await getOffices();
    for (final o in all) {
      if (o.id == id) return o;
    }
    return null;
  }
}
