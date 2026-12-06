// The call buttons (999, 16699, offices) and bdlaws links use url_launcher's canLaunchUrl. On Android 11+
// (targetSdk 30 and above) that returns false unless the manifest declares the intents in <queries>.
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

void main() {
  final manifest = File('android/app/src/main/AndroidManifest.xml').readAsStringSync();

  test('declares package visibility for tel: and https: links', () {
    final queries = RegExp(r'<queries>([\s\S]*?)</queries>').firstMatch(manifest)?.group(1) ?? '';
    expect(queries, contains('android.intent.action.DIAL'));
    expect(RegExp(r'android:scheme="tel"').allMatches(queries).length, greaterThanOrEqualTo(1));
    expect(queries, contains('android:scheme="https"'));
  });

  test('requests no permission beyond network access', () {
    final perms = RegExp(r'uses-permission android:name="([^"]+)"').allMatches(manifest).map((m) => m[1]).toSet();
    expect(perms.difference({'android.permission.INTERNET', 'android.permission.ACCESS_NETWORK_STATE'}), isEmpty);
  });

  test('backups stay off (answers can hold sensitive questions)', () {
    expect(manifest, contains('android:allowBackup="false"'));
  });
}
