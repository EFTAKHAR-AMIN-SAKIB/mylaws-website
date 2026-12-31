import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:mylaws/data/local/local_settings_repository.dart';
import 'package:mylaws/data/remote/online_api_client.dart';
import 'package:mylaws/domain/repositories/settings_repository.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  group('cloud history setting', () {
    TestWidgetsFlutterBinding.ensureInitialized();

    test('defaults to off and survives copyWith', () {
      const s = UserSettings();
      expect(s.saveCloudHistory, isFalse);
      expect(s.copyWith(saveCloudHistory: true).copyWith(largerText: true).saveCloudHistory, isTrue);
      expect(OnlineApiClient(baseUrl: 'https://api.test').saveHistory, isFalse);
    });

    test('an old default of on is not taken as a choice, and a real choice is kept', () async {
      SharedPreferences.setMockInitialValues({
        'user_settings_v1': jsonEncode({'appLanguage': 'bn', 'saveCloudHistory': true}),
      });
      final old = await LocalSettingsRepository().getSettings();
      expect(old.appLanguage, 'bn');
      expect(old.saveCloudHistory, isFalse);

      await LocalSettingsRepository().updateSettings(old.copyWith(saveCloudHistory: true));
      expect((await LocalSettingsRepository().getSettings()).saveCloudHistory, isTrue);
    });

    test('API client sends X-MyLaws-Save-History: 0 only when history is off', () async {
      final seen = <Map<String, String>>[];
      final client = MockClient((req) async {
        seen.add(req.headers);
        return http.Response('{"ok":true}', 200, headers: {'content-type': 'application/json'});
      });
      final api = OnlineApiClient(baseUrl: 'https://api.test', client: client);
      api.saveHistory = true;
      await api.post('/api/answer', {'originalMessage': 'q'});
      api.saveHistory = false;
      await api.post('/api/answer', {'originalMessage': 'q'});
      expect(seen[0].containsKey('X-MyLaws-Save-History'), isFalse);
      expect(seen[1]['X-MyLaws-Save-History'], '0');
    });
  });
}
