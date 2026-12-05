import 'package:flutter_test/flutter_test.dart';
import 'package:mylaws/core/utils/digits.dart';
import 'package:mylaws/domain/repositories/settings_repository.dart';

void main() {
  group('Bangla numerals setting', () {
    test('defaults to ASCII digits, also in Bangla text', () {
      expect(const UserSettings().banglaNumerals, isFalse);
      expect(formatDigits('ধারা ১২৩', isBanglaText: true, banglaNumerals: false), 'ধারা 123');
    });

    test('shows Bangla digits in Bangla text when chosen, never in English text', () {
      expect(formatDigits('ধারা 123, 16699', isBanglaText: true, banglaNumerals: true), 'ধারা ১২৩, ১৬৬৯৯');
      expect(formatDigits('Section 123', isBanglaText: false, banglaNumerals: true), 'Section 123');
    });

    test('copyWith keeps and changes the setting', () {
      const s = UserSettings();
      expect(s.copyWith(banglaNumerals: true).banglaNumerals, isTrue);
      expect(s.copyWith(banglaNumerals: true).copyWith(largerText: true).banglaNumerals, isTrue);
    });
  });
}
