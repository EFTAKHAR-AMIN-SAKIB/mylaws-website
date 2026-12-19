import 'package:flutter/widgets.dart';

import '../../l10n/app_localizations.dart';

/// The ARB strings for the app language chosen in Settings.
AppLocalizations l10nFor(bool isBangla) =>
    lookupAppLocalizations(Locale(isBangla ? 'bn' : 'en'));

/// Counts, dates and versions in the app's own labels: ১২৩ in Bangla, 123 in English.
String uiDigits(Object value, bool isBangla) {
  final text = '$value';
  if (!isBangla) return text;
  return text.replaceAllMapped(
      RegExp('[0-9]'), (m) => String.fromCharCode(0x09E6 + int.parse(m[0]!)));
}

/// 1753 -> 1,753 / ১,৭৫৩.
String uiCount(int value, bool isBangla) => uiDigits(
    '$value'.replaceAllMapped(RegExp(r'(\d)(?=(\d{3})+$)'), (m) => '${m[1]},'),
    isBangla);

const _monthsBn = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', //
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
];
const _monthsEn = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', //
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/// "আজ", "গতকাল", "১২ ডিসেম্বর" or "১২ ডিসেম্বর ২০২৫" (the year only when it is not this year).
String uiDay(DateTime date, bool isBangla, {DateTime? now}) {
  final d = date.toLocal();
  final today = (now ?? DateTime.now()).toLocal();
  final days = DateTime.utc(today.year, today.month, today.day)
      .difference(DateTime.utc(d.year, d.month, d.day))
      .inDays;
  final t = l10nFor(isBangla);
  if (days == 0) return t.dateToday;
  if (days == 1) return t.dateYesterday;
  return uiDate(d, isBangla, withYear: d.year != today.year);
}

String uiDate(DateTime date, bool isBangla, {bool withYear = true}) {
  final d = date.toLocal();
  final month = (isBangla ? _monthsBn : _monthsEn)[d.month - 1];
  return uiDigits(
      '${d.day} $month${withYear ? ' ${d.year}' : ''}', isBangla);
}
