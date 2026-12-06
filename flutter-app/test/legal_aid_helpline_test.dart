// The national legal aid helpline is 16699 (bangladesh.gov.bd emergency hotline page, checked 2026-12-06;
// "16430" there is only the tail of the long code +880 9612 316430). The app must not show 16430 as the number.
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

void main() {
  test('screens show 16699 as the legal aid helpline, never 16430', () {
    for (final path in ['lib/features/about/about_screen.dart', 'lib/features/home/home_screen.dart']) {
      final src = File(path).readAsStringSync();
      expect(src.contains('16430'), isFalse, reason: path);
    }
    expect(File('lib/features/about/about_screen.dart').readAsStringSync(), contains("number: '16699'"));
  });
}
