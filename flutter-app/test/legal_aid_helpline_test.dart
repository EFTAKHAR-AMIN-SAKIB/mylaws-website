// Helpline numbers live in one file, checked against the offices' own pages (sources in helplines.dart).
// Legal aid is 16699; "16430" is only the tail of the long code +880 9612 316430. The DIFE helpline is 16357;
// the About screen once showed 16358.
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:mylaws/core/data/helplines.dart';

void main() {
  test('the helplines are the official numbers', () {
    expect(Helplines.emergency.number, '999');
    expect(Helplines.legalAid.number, '16699');
    expect(Helplines.labour.number, '16357');
    expect(Helplines.consumer.number, '16121');
  });

  test('no screen shows a wrong number', () {
    for (final file in Directory('lib/features').listSync(recursive: true).whereType<File>()) {
      final src = file.readAsStringSync();
      expect(src.contains('16430') || src.contains('16358'), isFalse, reason: file.path);
    }
  });
}
