import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../core/services/offline_legal_inference_engine.dart';
import '../core/theme/app_theme.dart';
import '../features/downloads/local_model_provider.dart';
import '../domain/repositories/settings_repository.dart';
import 'providers.dart';
import 'router.dart';

class MyLawsApp extends ConsumerWidget {
  const MyLawsApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final router = ref.watch(appRouterProvider);
    final settings = ref.watch(settingsProvider);
    ref.read(apiClientProvider).saveHistory = settings.saveCloudHistory;
    // The on-device model loads on the first offline question, not only after the Downloads screen opened.
    OfflineLegalInferenceEngine.runtimeLoader ??= () => ref.read(localAiModelProvider.notifier).ensureRuntime();

    final ThemeMode themeMode;
    switch (settings.themeMode) {
      case AppThemeMode.light:
        themeMode = ThemeMode.light;
        break;
      case AppThemeMode.dark:
        themeMode = ThemeMode.dark;
        break;
      case AppThemeMode.system:
        themeMode = ThemeMode.system;
        break;
    }

    return MaterialApp.router(
      title: 'MyLaws',
      debugShowCheckedModeBanner: false,
      routerConfig: router,
      themeMode: themeMode,
      theme: AppTheme.lightTheme,
      darkTheme: AppTheme.darkTheme,
      builder: (context, child) {
        if (!settings.largerText) return child!;
        // On top of the phone's own text size, never instead of it.
        final media = MediaQuery.of(context);
        return MediaQuery(
          data: media.copyWith(
            textScaler: TextScaler.linear(media.textScaler.scale(16) / 16 * 1.15),
          ),
          child: child!,
        );
      },
      locale: Locale(settings.appLanguage),
      supportedLocales: const [
        Locale('en', 'US'),
        Locale('bn', 'BD'),
      ],
      localizationsDelegates: const [
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
    );
  }
}
