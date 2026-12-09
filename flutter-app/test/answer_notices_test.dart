import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mylaws/core/theme/app_theme.dart';
import 'package:mylaws/domain/models/answer_response.dart';
import 'package:mylaws/features/answer/answer_notices.dart';

Widget _wrap(Widget child) =>
    MaterialApp(theme: AppTheme.lightTheme, home: Scaffold(body: child));

void main() {
  const notice = ServiceNotice(
      kind: 'offline',
      messageBn: 'ইন্টারনেট সংযোগ নেই।',
      messageEn: 'No internet connection.');

  testWidgets('service notice shows the message in the chosen language',
      (tester) async {
    await tester.pumpWidget(
        _wrap(const ServiceNoticeBanner(notice: notice, isBangla: true)));
    expect(find.text('ইন্টারনেট সংযোগ নেই।'), findsOneWidget);
    expect(find.byIcon(Icons.wifi_off_rounded), findsOneWidget);
    await tester.pumpWidget(
        _wrap(const ServiceNoticeBanner(notice: notice, isBangla: false)));
    expect(find.text('No internet connection.'), findsOneWidget);
  });
}
