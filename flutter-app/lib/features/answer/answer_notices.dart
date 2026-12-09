import 'package:flutter/material.dart';

import '../../domain/models/answer_response.dart';

/// Why this answer came from the offline pack (no internet, slow server, sign-in, quota...).
class ServiceNoticeBanner extends StatelessWidget {
  final ServiceNotice notice;
  final bool isBangla;

  const ServiceNoticeBanner(
      {super.key, required this.notice, required this.isBangla});

  IconData get _icon => switch (notice.kind) {
        'offline' => Icons.wifi_off_rounded,
        'timeout' => Icons.hourglass_bottom_rounded,
        'signin_required' => Icons.login_rounded,
        'quota' => Icons.event_available_rounded,
        _ => Icons.info_outline_rounded,
      };

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final fg = isDark ? const Color(0xFFE7DCCB) : const Color(0xFF4A3F33);
    return Semantics(
      container: true,
      liveRegion: true,
      child: Container(
        key: const Key('service_notice_banner'),
        margin: const EdgeInsets.fromLTRB(16, 8, 16, 0),
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
        decoration: BoxDecoration(
          color: isDark ? const Color(0xFF2A241E) : const Color(0xFFF3EEE5),
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
              color:
                  isDark ? const Color(0xFF453B31) : const Color(0xFFE0D6C6)),
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(_icon, size: 20, color: fg),
            const SizedBox(width: 10),
            Expanded(
              child: Text(
                isBangla ? notice.messageBn : notice.messageEn,
                style: TextStyle(
                    fontSize: 14, height: isBangla ? 1.6 : 1.45, color: fg),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
