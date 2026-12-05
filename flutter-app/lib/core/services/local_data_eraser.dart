import 'package:shared_preferences/shared_preferences.dart';

import 'saved_conversation_service.dart';

/// Removes the citizen's own content from this phone (used after account deletion and on request).
/// App preferences such as language and theme are kept; they are not personal content.
class LocalDataEraser {
  static const personalKeys = <String>[
    'saved_conversations_v1',
    'saved_drafts_v1',
    'quota_date',
    'quota_used_today',
    'quota_cache_v2',
    // Legacy keys from the old fake sign-in (plain-text password copies were stored as user_pwd_*).
    'auth_uid',
    'auth_email',
    'auth_display_name',
    'auth_token',
    'auth_guest',
  ];

  static Future<void> eraseAll() async {
    final prefs = await SharedPreferences.getInstance();
    for (final k in personalKeys) {
      await prefs.remove(k);
    }
    await purgeLegacyPasswords(prefs);
    SavedConversationService.resetCacheForTest();
  }

  /// The earlier fake email sign-in stored passwords in plain text (user_pwd_<email>). Delete them.
  static Future<void> purgeLegacyPasswords(SharedPreferences prefs) async {
    for (final k in prefs.getKeys().where((k) => k.startsWith('user_pwd_')).toList()) {
      await prefs.remove(k);
    }
  }
}
