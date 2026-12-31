import 'dart:async';
import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

import '../../domain/repositories/settings_repository.dart';

/// Settings persisted on the phone (the release build previously kept them in memory only, so the
/// chosen language and theme were lost on every restart).
class LocalSettingsRepository implements SettingsRepository {
  static const _key = 'user_settings_v1';

  /// Up to 1.2.6 account history was on by default and stored as 'saveCloudHistory', so an old `true`
  /// does not mean the citizen chose it. It is not read any more: history stays on the phone until
  /// they turn it on in Settings.
  static const _accountHistoryKey = 'accountHistoryOptIn';
  final _controller = StreamController<UserSettings>.broadcast();
  UserSettings? _cached;

  @override
  Future<UserSettings> getSettings() async {
    if (_cached != null) return _cached!;
    try {
      final prefs = await SharedPreferences.getInstance();
      final raw = prefs.getString(_key);
      _cached = raw == null ? const UserSettings() : _fromJson(jsonDecode(raw) as Map<String, dynamic>);
    } catch (_) {
      _cached = const UserSettings();
    }
    return _cached!;
  }

  @override
  Stream<UserSettings> watchSettings() {
    scheduleMicrotask(() async => _controller.add(await getSettings()));
    return _controller.stream;
  }

  @override
  Future<void> updateSettings(UserSettings settings) async {
    _cached = settings;
    _controller.add(settings);
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_key, jsonEncode(_toJson(settings)));
    } catch (_) {}
  }

  static Map<String, dynamic> _toJson(UserSettings s) => {
        'themeMode': s.themeMode.name,
        'appLanguage': s.appLanguage,
        'answerLanguage': s.answerLanguage.name,
        'largerText': s.largerText,
        'wifiOnly': s.wifiOnly,
        'autoUpdateLaws': s.autoUpdateLaws,
        'preferOffline': s.preferOffline,
        'cloudProcessingAllowed': s.cloudProcessingAllowed,
        'cloudHistorySync': s.cloudHistorySync,
        'hideContentInAppSwitcher': s.hideContentInAppSwitcher,
        'banglaNumerals': s.banglaNumerals,
        _accountHistoryKey: s.saveCloudHistory,
      };

  static T _enum<T extends Enum>(List<T> values, Object? name, T fallback) =>
      values.where((v) => v.name == name).firstOrNull ?? fallback;

  static UserSettings _fromJson(Map<String, dynamic> j) {
    const d = UserSettings();
    return UserSettings(
      themeMode: _enum(AppThemeMode.values, j['themeMode'], d.themeMode),
      appLanguage: j['appLanguage'] == 'bn' || j['appLanguage'] == 'en' ? j['appLanguage'] as String : d.appLanguage,
      answerLanguage: _enum(AnswerLanguagePreference.values, j['answerLanguage'], d.answerLanguage),
      largerText: j['largerText'] as bool? ?? d.largerText,
      wifiOnly: j['wifiOnly'] as bool? ?? d.wifiOnly,
      autoUpdateLaws: j['autoUpdateLaws'] as bool? ?? d.autoUpdateLaws,
      preferOffline: j['preferOffline'] as bool? ?? d.preferOffline,
      cloudProcessingAllowed: j['cloudProcessingAllowed'] as bool? ?? d.cloudProcessingAllowed,
      cloudHistorySync: j['cloudHistorySync'] as bool? ?? d.cloudHistorySync,
      hideContentInAppSwitcher: j['hideContentInAppSwitcher'] as bool? ?? d.hideContentInAppSwitcher,
      banglaNumerals: j['banglaNumerals'] as bool? ?? d.banglaNumerals,
      saveCloudHistory: j[_accountHistoryKey] as bool? ?? d.saveCloudHistory,
    );
  }
}
