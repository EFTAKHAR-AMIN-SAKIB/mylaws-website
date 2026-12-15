import 'dart:convert';

import 'dart:ui' show DartPluginRegistrant;

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:workmanager/workmanager.dart';

import '../../../features/law_pack/law_pack_strings.dart';
import '../../config/law_pack_config.dart';
import '../../logging/app_logger.dart';
import 'law_pack_files.dart';
import 'law_pack_manifest.dart';
import 'law_pack_updater.dart';

/// The one local notification: "new law data is available". Android only; everything else in the
/// update flow works without it (and without the permission).
class LawPackNotifications {
  static final FlutterLocalNotificationsPlugin _plugin = FlutterLocalNotificationsPlugin();
  static const _channelId = 'law_pack_updates';
  static const _payload = 'law_pack';
  static const _id = 4201;
  static const kPrompted = 'law_pack_notify_prompted';

  /// Bumped when a notification is tapped: the home screen listens and opens the update sheet.
  static final ValueNotifier<int> openRequests = ValueNotifier<int>(0);

  static bool get supported => !kIsWeb && defaultTargetPlatform == TargetPlatform.android;
  static bool _ready = false;

  static Future<void> init() async {
    if (!supported || _ready) return;
    try {
      await _plugin.initialize(
        settings: const InitializationSettings(android: AndroidInitializationSettings('ic_stat_law_pack')),
        onDidReceiveNotificationResponse: (r) {
          if (r.payload == _payload) openRequests.value++;
        },
      );
      _ready = true;
      final launch = await _plugin.getNotificationAppLaunchDetails();
      if ((launch?.didNotificationLaunchApp ?? false) && launch?.notificationResponse?.payload == _payload) {
        openRequests.value++;
      }
    } catch (e) {
      AppLogger.w('Notifications unavailable: $e');
    }
  }

  static AndroidFlutterLocalNotificationsPlugin? get _android =>
      _plugin.resolvePlatformSpecificImplementation<AndroidFlutterLocalNotificationsPlugin>();

  static Future<bool> enabled() async {
    if (!supported) return false;
    try {
      await init();
      return await _android?.areNotificationsEnabled() ?? false;
    } catch (_) {
      return false;
    }
  }

  /// Asks for the Android 13+ permission. Called only from a polite in-context prompt, never at launch.
  static Future<bool> requestPermission() async {
    if (!supported) return false;
    try {
      await init();
      final prefs = await SharedPreferences.getInstance();
      await prefs.setBool(kPrompted, true);
      return await _android?.requestNotificationsPermission() ?? false;
    } catch (_) {
      return false;
    }
  }

  static Future<bool> wasPrompted() async {
    try {
      return (await SharedPreferences.getInstance()).getBool(kPrompted) ?? false;
    } catch (_) {
      return true;
    }
  }

  static Future<void> showUpdateAvailable(LawPackManifest m, {required bool isBangla}) async {
    if (!supported) return;
    await init();
    final s = LawPackStrings(isBangla);
    final notes = m.notes(isBangla: isBangla);
    await _plugin.show(
      id: _id,
      title: LawPackStrings.notificationTitle(isBangla),
      body: notes.isEmpty ? s.downloadSize(m.sizeBytes) : '$notes · ${s.size(m.sizeBytes)}',
      notificationDetails: NotificationDetails(
        android: AndroidNotificationDetails(
          _channelId,
          isBangla ? 'আইনি তথ্যের হালনাগাদ' : 'Law data updates',
          channelDescription: isBangla
              ? 'নতুন আইনি তথ্য এলে দিনে বড়জোর একবার জানায়'
              : 'Tells you, at most once a day, when new legal data is available',
          importance: Importance.defaultImportance,
          priority: Priority.defaultPriority,
          icon: 'ic_stat_law_pack',
          styleInformation: BigTextStyleInformation(notes),
        ),
      ),
      payload: _payload,
    );
  }
}

/// Once-a-day background check (WorkManager, unmetered or not: it only reads a ~2 KB manifest). It
/// never downloads a pack and never switches data; it shows one notification per new pack.
class LawPackBackground {
  static const uniqueName = 'mylaws-law-pack-daily-check';
  static const taskName = 'lawPackCheck';

  static Future<void> register() async {
    if (kIsWeb ||
        defaultTargetPlatform != TargetPlatform.android ||
        !LawPackConfig.backgroundEnabled ||
        !LawPackConfig.updatesEnabled) {
      return;
    }
    try {
      await Workmanager().initialize(lawPackBackgroundDispatcher);
      await Workmanager().registerPeriodicTask(
        uniqueName,
        taskName,
        frequency: const Duration(hours: 24),
        initialDelay: const Duration(hours: 2),
        constraints: Constraints(networkType: NetworkType.connected),
        existingWorkPolicy: ExistingPeriodicWorkPolicy.keep,
      );
    } catch (e) {
      // No background check on this phone: check-on-launch/resume and the home banner still work.
      AppLogger.w('Law pack background check not registered: $e');
    }
  }

  /// The background task body (also called directly by tests with a fake notifier).
  static Future<bool> runCheck({
    LawPackUpdater? updater,
    Future<void> Function(LawPackManifest m, bool isBangla)? notify,
  }) async {
    try {
      final u = updater ?? LawPackUpdater(files: LawPackFiles.instance, reloader: () async => true);
      final r = await u.check(force: true, background: true);
      final m = r.manifest;
      if (r.status != LawPackCheckStatus.available || m == null) return true;
      final prefs = await SharedPreferences.getInstance();
      await prefs.reload();
      if (prefs.getString(LawPackUpdater.kNotifiedVersion) == m.packVersion) return true;
      final isBangla = _appLanguage(prefs) != 'en';
      await (notify ?? (m, bn) => LawPackNotifications.showUpdateAvailable(m, isBangla: bn))(m, isBangla);
      await prefs.setString(LawPackUpdater.kNotifiedVersion, m.packVersion);
    } catch (e) {
      AppLogger.w('Law pack background check failed: $e');
    }
    return true; // never ask WorkManager to retry in a loop
  }

  static String _appLanguage(SharedPreferences prefs) {
    try {
      final raw = prefs.getString('user_settings_v1');
      if (raw == null) return 'bn';
      return (jsonDecode(raw) as Map<String, dynamic>)['appLanguage'] as String? ?? 'bn';
    } catch (_) {
      return 'bn';
    }
  }
}

@pragma('vm:entry-point')
void lawPackBackgroundDispatcher() {
  Workmanager().executeTask((task, inputData) async {
    WidgetsFlutterBinding.ensureInitialized();
    DartPluginRegistrant.ensureInitialized();
    return LawPackBackground.runCheck();
  });
}
