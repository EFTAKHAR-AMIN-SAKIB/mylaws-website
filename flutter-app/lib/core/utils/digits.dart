/// Digits for display. Bangla answers keep ASCII digits (123) by default, which read unambiguously
/// on every phone font; a citizen can choose Bangla digits (১২৩) in Settings. English text
/// always keeps 123. Same rule as the website (src/lib/text.ts formatDigits).
String formatDigits(String text, {required bool isBanglaText, required bool banglaNumerals}) {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  final latin = text.replaceAllMapped(RegExp('[০-৯]'), (m) => '${m[0]!.codeUnitAt(0) - 0x09E6}');
  if (!isBanglaText || !banglaNumerals) return latin;
  return latin.replaceAllMapped(RegExp(r'[0-9]'), (m) => bn[int.parse(m[0]!)]);
}
