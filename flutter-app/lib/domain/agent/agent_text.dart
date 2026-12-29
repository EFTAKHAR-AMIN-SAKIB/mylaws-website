/// Text helpers of the agent. Ports of small pieces of the website (src/lib/claimNumbers.ts,
/// src/lib/agent/realDates.ts); test/fixtures/agent_parity.json holds both to the same results.
library;

/// JavaScript's `normalize('NFC')` for Bangla: য়, ড়, ঢ় as letter + nukta, ো and ৌ as one sign.
String nfc(String s) => s
    .replaceAll('\u09DF', '\u09AF\u09BC')
    .replaceAll('\u09DC', '\u09A1\u09BC')
    .replaceAll('\u09DD', '\u09A2\u09BC')
    .replaceAll('\u09C7\u09BE', '\u09CB')
    .replaceAll('\u09C7\u09D7', '\u09CC');

String latinDigits(String s) => s.replaceAllMapped(RegExp('[০-৯]'), (m) => '${m[0]!.codeUnitAt(0) - 0x09E6}');
String banglaDigits(String s) =>
    s.replaceAllMapped(RegExp('[0-9]'), (m) => String.fromCharCode(0x09E6 + int.parse(m[0]!)));

/// Latin digits, without the commas inside numbers.
String normalizeDigits(String s) =>
    latinDigits(s).replaceAllMapped(RegExp(r'(\d),(?=\d{2,3}\b)'), (m) => m[1]!);

/// After a look at its tools the voice sometimes starts its sentence again: the broken start is left out.
/// The website does the same in src/lib/agent/transcript.ts.
final _startedAgain = RegExp(r'(^|[।?!]\s*)(\S+(?:\s+\S+)+?)\s+\2(?=\s)', unicode: true);
String tidyCaption(String text) =>
    text.replaceAll(RegExp(r'মাই\s?লজ'), 'MyLaws').replaceAllMapped(_startedAgain, (m) => '${m[1]}${m[2]}');

final _paper = RegExp('আবেদন|দরখাস্ত|কেস ফাইল|application|draft|case file|abedon|dorkhast', caseSensitive: false);
final _look = RegExp('দেখাও|দেখান|দেখাবে|দেখি|দেখব|দেখতে|খোল|খুলে|\\bshow|\\bopen|\\bsee\\b|dekha[on]|dekhi|dekhte',
    caseSensitive: false);

/// "Show me the application": the page opens it itself, whatever the model does.
bool asksToSeeApplication(String said) =>
    said.length <= 120 && _paper.hasMatch(said) && _look.hasMatch(said);

String cutTo(String s, int max) => s.length > max ? s.substring(0, max) : s;

/* ---- Dates a language model wrote, made fit for a paper that is read days later ---- */

const _dhaka = Duration(hours: 6);
final List<String> months = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', //
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
].map(nfc).toList(growable: false);
final String _month = months.join('|');

String _dateInWords(int y, int m, int d) => banglaDigits('$d ${months[m - 1]}, $y');

/// The day [daysAgo] before [now] in Bangladesh, in words.
String bnDate(int daysAgo, DateTime now) {
  final d = now.toUtc().add(_dhaka).subtract(Duration(days: daysAgo));
  return _dateInWords(d.year, d.month, d.day);
}

String _timeInWords(int h, int min) {
  final part = h < 4
      ? 'রাত'
      : h < 6
          ? 'ভোর'
          : h < 12
              ? 'সকাল'
              : h < 15
                  ? 'দুপুর'
                  : h < 18
                      ? 'বিকাল'
                      : h < 20
                          ? 'সন্ধ্যা'
                          : 'রাত';
  final hour = h % 12 == 0 ? 12 : h % 12;
  return banglaDigits('$part $hour:${'$min'.padLeft(2, '0')}');
}

final _isoDate = RegExp(
    r'(?<!\d)(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?(?!\d)');
final _isoInBangla = RegExp(r'[০-৯]{4}-[০-৯]{2}-[০-৯]{2}(?:[T ][০-৯]{2}:[০-৯]{2}(?::[০-৯]{2})?)?');

String _isoWords(Match m) {
  final month = int.parse(m[2]!), day = int.parse(m[3]!);
  final hour = m[4] == null ? null : int.parse(m[4]!);
  if (month < 1 || month > 12 || day < 1 || day > 31 || (hour ?? 0) > 23) return m[0]!;
  final date = _dateInWords(int.parse(m[1]!), month, day);
  return hour == null ? date : '$date, ${_timeInWords(hour, int.parse(m[5]!))}';
}

final _pastYear = RegExp('গত বছর|আগের বছর|বছর আগে|last year|years? ago', caseSensitive: false);
final _dayMonthYear =
    RegExp('([০-৯0-9]{1,2})(\\s+)($_month)(,?\\s+)([০-৯0-9]{4})(?![০-৯0-9])', unicode: true);

/// Models sometimes write last year for "yesterday". A year the person never said is moved to this year, unless
/// that would put the date in the future. [said] is everything the person wrote.
String rightYear(String text, String said, DateTime now) {
  final today = now.toUtc().add(_dhaka);
  final heard = latinDigits(said);
  if (_pastYear.hasMatch(said)) return text;
  return text.replaceAllMapped(_dayMonthYear, (m) {
    final y = latinDigits(m[5]!);
    if (int.parse(y) != today.year - 1 || heard.contains(y)) return m[0]!;
    final moved = DateTime.utc(today.year, months.indexOf(m[3]!) + 1, int.parse(latinDigits(m[1]!)));
    if (moved.isAfter(today)) return m[0]!;
    return '${m[1]}${m[2]}${m[3]}${m[4]}${banglaDigits('${today.year}')}';
  });
}

RegExp _alone(String word) => RegExp('(?<![\\p{L}\\p{M}])(?:$word)(?![\\p{L}\\p{M}])', unicode: true);
final _dated = RegExp('[০-৯0-9]\\s*(?:$_month)', unicode: true);
final _yesterday = _alone('গতকাল|গতকালকে');
final _today = _alone('আজকে|আজ');

/// Real dates, in words, and in the year the person means.
String withRealDates(String raw, {required DateTime now, String said = ''}) {
  final plain = raw.replaceAllMapped(_isoInBangla, (m) => latinDigits(m[0]!));
  final text = rightYear(nfc(plain.replaceAllMapped(_isoDate, _isoWords)), said, now);
  // Already dated, as in "গতকাল (২৪ ডিসেম্বর)": leave it.
  if (_dated.hasMatch(text)) return text;
  return text.replaceAll(_yesterday, bnDate(1, now)).replaceAll(_today, bnDate(0, now));
}

/// Chat models like headings and stars; the talk shows plain sentences.
String cleanWritten(String text) => text
    .replaceAll(RegExp(r'\*\*|__|`'), '')
    .replaceAll(RegExp(r'^\s{0,3}#{1,6}\s+', multiLine: true), '')
    .replaceAll(RegExp(r'^\s*[*•]\s+', multiLine: true), '- ')
    .replaceAll(RegExp(r'\n{3,}'), '\n\n')
    .trim();
