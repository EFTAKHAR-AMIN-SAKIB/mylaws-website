import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import 'l10n.dart';

/// Opens the phone app with [number] filled in. The citizen presses call; the app never calls by itself.
Future<void> openDialer(BuildContext context, String number,
    {required bool isBangla}) async {
  final messenger = ScaffoldMessenger.of(context);
  var opened = false;
  try {
    opened = await launchUrl(Uri(scheme: 'tel', path: number));
  } catch (_) {}
  if (!opened) {
    messenger.showSnackBar(
        SnackBar(content: Text(l10nFor(isBangla).dialFailed(number))));
  }
}

/// Opens a web page in the browser.
Future<void> openWebPage(BuildContext context, String url,
    {required bool isBangla}) async {
  final messenger = ScaffoldMessenger.of(context);
  var opened = false;
  try {
    opened =
        await launchUrl(Uri.parse(url), mode: LaunchMode.externalApplication);
  } catch (_) {}
  if (!opened) {
    messenger.showSnackBar(
        SnackBar(content: Text(l10nFor(isBangla).linkFailed(url))));
  }
}
