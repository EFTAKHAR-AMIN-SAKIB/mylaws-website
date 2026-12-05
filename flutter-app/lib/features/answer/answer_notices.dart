import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../domain/models/answer_response.dart';

/// Why this answer came from the offline pack (no internet, slow server, sign-in, quota...).
class ServiceNoticeBanner extends StatelessWidget {
  final ServiceNotice notice;
  final bool isBangla;

  const ServiceNoticeBanner({super.key, required this.notice, required this.isBangla});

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
          border: Border.all(color: isDark ? const Color(0xFF453B31) : const Color(0xFFE0D6C6)),
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(_icon, size: 20, color: fg),
            const SizedBox(width: 10),
            Expanded(
              child: Text(
                isBangla ? notice.messageBn : notice.messageEn,
                style: TextStyle(fontSize: 14, height: isBangla ? 1.6 : 1.45, color: fg),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// Calm note for answers where no verified law section covered the question, with a one-tap call
/// to the government's free legal aid helpline (16699, from the verified office directory).
class GeneralGuidanceNote extends StatelessWidget {
  final bool isBangla;
  const GeneralGuidanceNote({super.key, required this.isBangla});

  static const legalAidNumber = '16699';

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final fg = isDark ? const Color(0xFFD9E4EC) : const Color(0xFF26404F);
    return Container(
      key: const Key('general_guidance_note'),
      margin: const EdgeInsets.fromLTRB(16, 8, 16, 0),
      padding: const EdgeInsets.fromLTRB(14, 12, 8, 8),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF1C262D) : const Color(0xFFEEF4F7),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: isDark ? const Color(0xFF2F3F4A) : const Color(0xFFD3E1E9)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            isBangla
                ? 'এই প্রশ্নের জন্য যাচাইকৃত আইনের নির্দিষ্ট ধারা পাওয়া যায়নি। নিচের কথাগুলো সাধারণ দিকনির্দেশনা। নিশ্চিত হতে বিনামূল্যে সরকারি আইনি সহায়তা নিন।'
                : 'No specific verified law section was found for this question. What follows is general guidance. For certainty, get free government legal aid.',
            style: TextStyle(fontSize: 14, height: isBangla ? 1.6 : 1.45, color: fg),
          ),
          Align(
            alignment: Alignment.centerLeft,
            child: TextButton.icon(
              style: TextButton.styleFrom(minimumSize: const Size(48, 48), foregroundColor: fg),
              onPressed: () => launchUrl(Uri(scheme: 'tel', path: legalAidNumber)),
              icon: const Icon(Icons.call_rounded, size: 20),
              label: Text(isBangla ? 'আইনি সহায়তা ১৬৬৯৯-এ কল করুন' : 'Call legal aid 16699'),
            ),
          ),
        ],
      ),
    );
  }
}
