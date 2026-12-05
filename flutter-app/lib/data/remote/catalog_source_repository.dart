import '../../core/data/legal_provisions_catalog.dart';
import '../../domain/models/source_record.dart';
import '../../domain/repositories/source_repository.dart';
import 'online_api_client.dart';

/// Verified provisions: the bundled corpus first (works offline), then the website's /api/sources
/// for an id the phone does not have yet (e.g. a newer corpus on the server).
class CatalogSourceRepository implements SourceRepository {
  final OnlineApiClient? _client;
  final Map<String, SourceRecord> _remoteCache = {};

  CatalogSourceRepository([this._client]);

  @override
  Future<SourceRecord?> getSourceById(String id) async {
    await LegalProvisionsCatalog.initialize();
    final local = LegalProvisionsCatalog.getById(id);
    if (local != null) return local;
    if (_remoteCache.containsKey(id)) return _remoteCache[id];
    final client = _client;
    if (client == null) return null;
    try {
      final json = await client.get('/api/sources?id=${Uri.encodeQueryComponent(id)}');
      final list = json['provisions'] as List<dynamic>? ?? const [];
      if (list.isEmpty) return null;
      final rec = SourceRecord.fromJson(Map<String, dynamic>.from(list.first as Map));
      _remoteCache[id] = rec;
      return rec;
    } catch (_) {
      return null;
    }
  }

  @override
  Future<List<SourceRecord>> searchSources({String? query, String? category}) async {
    await LegalProvisionsCatalog.initialize();
    if (query != null && query.trim().isNotEmpty) {
      return LegalProvisionsCatalog.searchProvisions(query, limit: 20, category: category);
    }
    final all = LegalProvisionsCatalog.getAllProvisions();
    if (category == null) return all;
    return all.where((p) => p.categories.contains(category)).toList();
  }
}
