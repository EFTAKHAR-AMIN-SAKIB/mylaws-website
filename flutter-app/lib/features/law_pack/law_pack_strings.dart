import '../../core/services/law_pack/law_pack_manifest.dart';

/// Every word the law-pack update UI shows, Bangla first (polite "আপনি"), English supported.
/// Kept in one place, like the rest of the app's inline bn/en text. Numbers and counts are never
/// written here: they come from the signed manifest or the pack in use.
class LawPackStrings {
  final bool bn;
  const LawPackStrings(this.bn);

  static const _digits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  String digits(String s) => bn ? s.replaceAllMapped(RegExp(r'[0-9]'), (m) => _digits[int.parse(m[0]!)]) : s;

  /// 1753 -> "১,৭৫৩" / "1,753".
  String count(int n) {
    final s = n.abs().toString();
    final b = StringBuffer(n < 0 ? '-' : '');
    for (var i = 0; i < s.length; i++) {
      if (i > 0 && (s.length - i) % 3 == 0) b.write(',');
      b.write(s[i]);
    }
    return digits(b.toString());
  }

  String size(int bytes) {
    if (bytes < 1024 * 1024) return digits('${(bytes / 1024).ceil()} KB');
    return digits('${(bytes / (1024 * 1024)).toStringAsFixed(1)} MB');
  }

  static const _bnMonths = [
    'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', //
    'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
  ];
  static const _enMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  String date(DateTime d) {
    final l = d.toLocal();
    return bn ? digits('${l.day} ${_bnMonths[l.month - 1]} ${l.year}') : '${l.day} ${_enMonths[l.month - 1]} ${l.year}';
  }

  String dateTime(DateTime d) {
    final l = d.toLocal();
    final hh = l.hour.toString().padLeft(2, '0'), mm = l.minute.toString().padLeft(2, '0');
    return '${date(l)}, ${digits('$hh:$mm')}';
  }

  String lastChecked(DateTime? d, DateTime now) {
    if (d == null) return bn ? 'এখনো যাচাই করা হয়নি' : 'Not checked yet';
    final ago = now.difference(d);
    if (ago.inMinutes < 2) return bn ? 'এইমাত্র' : 'Just now';
    if (ago.inMinutes < 60) return bn ? '${digits('${ago.inMinutes}')} মিনিট আগে' : '${ago.inMinutes} min ago';
    if (ago.inHours < 24) return bn ? '${digits('${ago.inHours}')} ঘণ্টা আগে' : '${ago.inHours} h ago';
    return dateTime(d);
  }

  // ---- banner ----
  String get bannerTitle => bn ? 'নতুন আইনি তথ্য এসেছে' : 'New legal information is here';
  String get updateNow => bn ? 'এখনই আপডেট করুন' : 'Update now';
  String get later => bn ? 'পরে' : 'Later';
  String get bannerSemantics => bn ? 'আইনি তথ্যের নতুন হালনাগাদ পাওয়া যাচ্ছে' : 'A law data update is available';
  String downloadSize(int bytes) => bn ? '${size(bytes)} ডাউনলোড' : '${size(bytes)} download';

  // ---- sheet ----
  String get sheetTitle => bn ? 'আইনি তথ্য হালনাগাদ' : 'Law data update';
  String get whatsNew => bn ? 'নতুন যা আছে' : "What's new";
  String version(String v) => bn ? 'সংস্করণ ${digits(v)}' : 'Version $v';
  String provisions(int n) => bn ? '${count(n)}টি ধারা' : '${count(n)} sections';
  String get dataNote => bn
      ? 'শুধু আইনি তথ্য নামবে, অ্যাপ বদলাবে না। মোবাইল ডেটায় আনুমানিক এতটুকু খরচ হবে।'
      : 'Only legal data is downloaded, the app itself does not change. On mobile data this is about the size shown.';
  String get stageDownloading => bn ? 'ডাউনলোড' : 'Download';
  String get stageChecking => bn ? 'যাচাই' : 'Check';
  String get stageInstalling => bn ? 'ইনস্টল' : 'Install';
  String get downloadingNow => bn ? 'নতুন তথ্য নামানো হচ্ছে…' : 'Downloading the new data…';
  String get checkingNow => bn ? 'প্রতিটি ফাইল যাচাই করা হচ্ছে…' : 'Checking every file…';
  String get installingNow => bn ? 'নতুন তথ্য চালু করা হচ্ছে…' : 'Switching to the new data…';
  String progressBytes(int done, int total) => '${size(done)} / ${size(total)}';
  String get cancel => bn ? 'বাতিল' : 'Cancel';
  String get keepUsing => bn ? 'ডাউনলোড চলাকালীনও অ্যাপ ব্যবহার করতে পারবেন।' : 'You can keep using the app meanwhile.';
  String get successTitle => bn ? 'আপডেট সম্পন্ন' : 'Update complete';
  String success(int provisionCount) => bn
      ? 'আপডেট সম্পন্ন — এখন ${count(provisionCount)}টি ধারা অফলাইনে আছে'
      : 'Update complete — ${count(provisionCount)} sections are now available offline';
  String get successSub => bn
      ? 'নতুন তথ্য এখনই কাজ করছে, ইন্টারনেট ছাড়াও।'
      : 'The new data is already in use, even without internet.';
  String get done => bn ? 'ঠিক আছে' : 'Done';

  // ---- errors: always say the old data still works ----
  String get failTitle => bn ? 'এখন আপডেট করা গেল না' : "Couldn't update right now";
  String get stillWorks => bn
      ? 'চিন্তা নেই — আপনার আগের আইনি তথ্য আগের মতোই কাজ করছে।'
      : 'No worries — your current legal data keeps working as before.';
  String get retry => bn ? 'আবার চেষ্টা করুন' : 'Try again';
  String error(LawPackError? e) => switch (e) {
        LawPackError.offline => bn
            ? 'ইন্টারনেট সংযোগ পাওয়া যায়নি। সংযোগ পেলে আবার চেষ্টা করুন, যতটুকু নেমেছে সেখান থেকেই শুরু হবে।'
            : 'No internet connection. Try again when you are online; it continues where it stopped.',
        LawPackError.checksum => bn
            ? 'ডাউনলোড করা তথ্য পুরোপুরি মেলেনি, তাই ব্যবহার করা হয়নি। আবার চেষ্টা করুন।'
            : 'The downloaded data did not match exactly, so it was not used. Please try again.',
        LawPackError.badSignature || LawPackError.badManifest => bn
            ? 'হালনাগাদটি যাচাই করা যায়নি, তাই নিরাপত্তার জন্য ব্যবহার করা হয়নি।'
            : 'The update could not be verified, so it was not used, for your safety.',
        LawPackError.incompatible => bn
            ? 'এই হালনাগাদের জন্য অ্যাপের নতুন সংস্করণ দরকার।'
            : 'This update needs a newer version of the app.',
        LawPackError.storage => bn
            ? 'ফোনে জায়গা কম বা ফাইল লেখা যায়নি। কিছু জায়গা খালি করে আবার চেষ্টা করুন।'
            : 'Not enough space, or the file could not be saved. Free some space and try again.',
        LawPackError.cancelled => bn ? 'ডাউনলোড বাতিল করা হয়েছে।' : 'The download was cancelled.',
        LawPackError.corrupt || LawPackError.loadFailed => bn
            ? 'নতুন তথ্যে একটি সমস্যা ধরা পড়েছে, তাই সেটি চালু করা হয়নি।'
            : 'We found a problem in the new data, so it was not switched on.',
        _ => bn ? 'সার্ভারে সাময়িক সমস্যা হচ্ছে। একটু পরে আবার চেষ্টা করুন।' : 'The server has a temporary problem. Try again a little later.',
      };

  // ---- notifications ----
  String get notifyAsk => bn ? 'নতুন আইনি তথ্য এলে জানিয়ে দেব?' : 'Tell you when new legal data arrives?';
  String get notifyAskSub =>
      bn ? 'দিনে বড়জোর একবার, শুধু নতুন তথ্য এলে।' : 'At most once a day, only when there is something new.';
  String get notifyTurnOn => bn ? 'চালু করুন' : 'Turn on';
  String get notifyOn => bn ? 'নোটিফিকেশন চালু আছে' : 'Notifications are on';
  String get notifyOff => bn
      ? 'নোটিফিকেশন বন্ধ। তবু অ্যাপ খুললেই নতুন তথ্যের খবর দেখতে পাবেন।'
      : 'Notifications are off. You will still see new data when you open the app.';
  static String notificationTitle(bool bn) => bn ? 'MyLaws: নতুন আইনি তথ্য আপডেট এসেছে' : 'MyLaws: new legal data is available';

  // ---- Downloads & Offline Center ----
  String get packTitle => bn ? 'বাংলাদেশ আইনি প্যাকেজ' : 'Bangladesh Legal Pack';
  String get badgeBundled => bn ? 'অ্যাপের সাথে যুক্ত' : 'Included with app';
  String get badgeUpdated => bn ? 'হালনাগাদ করা' : 'Updated';
  String get labelVersion => bn ? 'সংস্করণ' : 'Version';
  String get labelDate => bn ? 'তথ্যের তারিখ' : 'Data date';
  String get labelLastChecked => bn ? 'সর্বশেষ যাচাই' : 'Last checked';
  String get checkForUpdates => bn ? 'হালনাগাদ যাচাই করুন' : 'Check for updates';
  String get upToDate => bn ? 'আপনার আইনি তথ্য সর্বশেষ সংস্করণে আছে।' : 'Your legal data is up to date.';
  String get updateAvailable => bn ? 'নতুন হালনাগাদ আছে' : 'An update is available';
  String updateButton(int bytes) => bn ? 'আপডেট করুন (${size(bytes)})' : 'Update (${size(bytes)})';
  String get rollback => bn ? 'আগের তথ্যে ফিরে যান' : 'Go back to the previous data';
  String get rollbackConfirmTitle => bn ? 'আগের তথ্যে ফিরে যাবেন?' : 'Go back to the previous data?';
  String get rollbackConfirmBody => bn
      ? 'সর্বশেষ হালনাগাদ সরিয়ে আগের আইনি তথ্য আবার চালু হবে। পরে চাইলে আবার আপডেট করতে পারবেন।'
      : 'The latest update is removed and the previous legal data is used again. You can update again later.';
  String get rollbackDone => bn ? 'আগের আইনি তথ্য আবার চালু হয়েছে।' : 'The previous legal data is back in use.';
  String get confirm => bn ? 'হ্যাঁ, ফিরে যান' : 'Yes, go back';
  String get revokedNotice => bn
      ? 'একটি হালনাগাদ প্রকাশক তুলে নিয়েছেন, তাই আগের নির্ভরযোগ্য তথ্য আবার চালু করা হয়েছে।'
      : 'An update was withdrawn by the publisher, so the previous reliable data is back in use.';
  String get needsAppUpdate => bn
      ? 'নতুন আইনি তথ্যের জন্য অ্যাপটি হালনাগাদ করুন।'
      : 'Update the app to get the newest legal data.';
}
