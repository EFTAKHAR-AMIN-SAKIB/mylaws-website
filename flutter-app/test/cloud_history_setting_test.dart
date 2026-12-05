import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:mylaws/data/remote/online_api_client.dart';
import 'package:mylaws/domain/repositories/settings_repository.dart';

void main() {
  group('cloud history setting', () {
    test('defaults to on and survives copyWith', () {
      const s = UserSettings();
      expect(s.saveCloudHistory, isTrue);
      expect(s.copyWith(saveCloudHistory: false).copyWith(largerText: true).saveCloudHistory, isFalse);
    });

    test('API client sends X-MyLaws-Save-History: 0 only when history is off', () async {
      final seen = <Map<String, String>>[];
      final client = MockClient((req) async {
        seen.add(req.headers);
        return http.Response('{"ok":true}', 200, headers: {'content-type': 'application/json'});
      });
      final api = OnlineApiClient(baseUrl: 'https://api.test', client: client);
      await api.post('/api/answer', {'originalMessage': 'q'});
      api.saveHistory = false;
      await api.post('/api/answer', {'originalMessage': 'q'});
      expect(seen[0].containsKey('X-MyLaws-Save-History'), isFalse);
      expect(seen[1]['X-MyLaws-Save-History'], '0');
    });
  });
}
