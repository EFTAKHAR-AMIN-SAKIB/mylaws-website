import 'online_api_client.dart';

/// One question the server stored for the signed-in citizen (website: /api/user/history).
class CloudHistoryItem {
  final String id;
  final String question;
  final String language;
  final String responseSnippet;
  final DateTime? createdAt;

  const CloudHistoryItem({
    required this.id,
    required this.question,
    required this.language,
    required this.responseSnippet,
    required this.createdAt,
  });

  factory CloudHistoryItem.fromJson(Map<String, dynamic> j) => CloudHistoryItem(
        id: j['id'] as String? ?? '',
        question: j['question'] as String? ?? '',
        language: j['language'] as String? ?? 'bn',
        responseSnippet: j['responseSnippet'] as String? ?? '',
        createdAt: DateTime.tryParse(j['createdAt'] as String? ?? ''),
      );
}

/// The questions stored with the citizen's account on the server (same data the website shows).
class CloudHistoryRepository {
  final OnlineApiClient _client;
  CloudHistoryRepository(this._client);

  Future<List<CloudHistoryItem>> fetch() async {
    final json = await _client.get('/api/user/history');
    return (json['history'] as List<dynamic>? ?? const [])
        .whereType<Map>()
        .map((m) => CloudHistoryItem.fromJson(Map<String, dynamic>.from(m)))
        .toList();
  }

  /// Deletes one stored question, or all of them when [id] is null.
  Future<void> delete({String? id}) =>
      _client.delete(id == null ? '/api/user/history' : '/api/user/history?id=${Uri.encodeQueryComponent(id)}');
}
