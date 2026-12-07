import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../app/providers.dart';
import '../../data/remote/online_auth_repository.dart';
import '../../core/theme/app_colors.dart';

class StartupScreen extends ConsumerStatefulWidget {
  final VoidCallback? onReady;

  const StartupScreen({super.key, this.onReady});

  @override
  ConsumerState<StartupScreen> createState() => _StartupScreenState();
}

class _StartupScreenState extends ConsumerState<StartupScreen> {
  final bool _isMigrating = false;

  @override
  void initState() {
    super.initState();
    _bootstrap();
  }

  Future<void> _bootstrap() async {
    // Wait for the saved session to be read from encrypted storage before choosing a screen. Before
    // this, a fixed 600 ms delay was used: on a cold start (Android had closed the app, hours later)
    // the Keystore read could take longer, currentUser was still null and the sign-in screen opened
    // although the session was saved. The wait is capped so a broken store cannot hold the app.
    final authRepo = ref.read(authRepositoryProvider);
    await Future.wait([
      Future<void>.delayed(const Duration(milliseconds: 600)),
      if (authRepo is OnlineAuthRepository)
        authRepo.ready.timeout(const Duration(seconds: 8), onTimeout: () {}),
    ]);

    if (mounted) {
      if (widget.onReady != null) {
        widget.onReady!();
      } else {
        if (authRepo.currentUser == null) {
          context.go('/auth');
        } else {
          context.go('/');
        }
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final isBangla = ref.watch(settingsProvider).appLanguage == 'bn';

    return Scaffold(
      backgroundColor:
          isDark ? AppColors.darkBackground : AppColors.lightBackground,
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Image.asset(
              isDark
                  ? 'assets/images/mylaws_brand_logo_dark.png'
                  : 'assets/images/mylaws_brand_logo_transparent.png',
              height: 72,
              fit: BoxFit.contain,
              errorBuilder: (_, __, ___) => Image.asset(
                'assets/images/mylaws_brand_logo.png',
                height: 72,
                fit: BoxFit.contain,
              ),
            ),
            const SizedBox(height: 16),
            if (_isMigrating) ...[
              Text(
                isBangla
                    ? 'আপনার সংরক্ষিত তথ্য নতুন অ্যাপে আনা হচ্ছে...'
                    : 'Migrating your saved data to the new app...',
                style: TextStyle(
                  fontSize: 13,
                  color: isDark
                      ? AppColors.darkSecondaryText
                      : AppColors.lightSecondaryText,
                ),
              ),
              const SizedBox(height: 12),
            ],
            SizedBox(
              width: 24,
              height: 24,
              child: CircularProgressIndicator(
                strokeWidth: 2.5,
                color: isDark ? AppColors.darkPrimary : AppColors.lightPrimary,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
