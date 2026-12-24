// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Bengali Bangla (`bn`).
class AppLocalizationsBn extends AppLocalizations {
  AppLocalizationsBn([String locale = 'bn']) : super(locale);

  @override
  String get appName => 'MyLaws';

  @override
  String get appSubtitle =>
      'বাংলাদেশের আইনি তথ্য ও খসড়া প্রস্তুতিতে সাহায্যকারী';

  @override
  String get homeGreeting => 'কী হয়েছে বলুন';

  @override
  String get homeSupporting =>
      'আপনার কথায় ঘটনাটা লিখুন।\nসহজ ভাষায় পরের ধাপ বুঝতে সাহায্য করব।';

  @override
  String get composerHint => 'আপনার আইনি প্রশ্ন বা সমস্যা এখানে লিখুন...';

  @override
  String get send => 'পাঠান';

  @override
  String get stop => 'থামান';

  @override
  String get retry => 'পুনরায় চেষ্টা';

  @override
  String get edit => 'সম্পাদনা';

  @override
  String characterLimit(int count, int limit) {
    return '$count / $limit';
  }

  @override
  String get signIn => 'সাইন ইন';

  @override
  String get signUp => 'নতুন অ্যাকাউন্ট তৈরি';

  @override
  String get signOut => 'সাইন আউট';

  @override
  String get continueWithGoogle => 'গুগল দিয়ে এগিয়ে যান';

  @override
  String get continueAsGuest => 'অ্যাকাউন্ট ছাড়াই চালিয়ে যান';

  @override
  String get guestNotice =>
      'অতিথি মোড: অনলাইন সহকারী বন্ধ থাকবে। তবে ফোনে ইনস্টল করা আইন ভাণ্ডার, স্থানীয় খসড়া ও অফলাইন গাইড সম্পূর্ণ চলবে।';

  @override
  String get email => 'ইমেইল ঠিকানা';

  @override
  String get password => 'পাসওয়ার্ড';

  @override
  String get forgotPassword => 'পাসওয়ার্ড ভুলে গেছেন?';

  @override
  String get account => 'অ্যাকাউন্ট';

  @override
  String get modeOnline => 'অনলাইন সহকারী';

  @override
  String get modeOnlineGuided => 'অনলাইন নির্দেশিকা';

  @override
  String get modeOfflineInstalled => 'অফলাইন: আইন ভাণ্ডার সক্রিয়';

  @override
  String get modeOfflineUnavailable => 'অফলাইন: আইন ভাণ্ডার প্রয়োজন';

  @override
  String get modeSample => 'নমুনা মোড (Dev)';

  @override
  String quotaRemaining(int remaining, int limit) {
    return 'আজ আর $remainingটি প্রশ্ন বাকি (মোট $limitটি)';
  }

  @override
  String get quotaExhausted =>
      'আজকের অনলাইন প্রশ্নের সীমা শেষ হয়েছে। ইনস্টল করা আইনের তথ্য ও খসড়া আগের মতোই ব্যবহার করতে পারবেন।';

  @override
  String get quotaUnknown => 'কোটা: অজানা (অফলাইন/অতিথি)';

  @override
  String get sources => 'আইনি উৎসসমূহ';

  @override
  String sourcesCount(int count) {
    return '$countটি ধারা উল্লেখিত';
  }

  @override
  String get sourceVerified => 'কার্যকর আইন';

  @override
  String get sourceMachineChecked =>
      'যন্ত্রের মাধ্যমে যাচাইকৃত, আইনজীবীর পর্যালোচনা নয়';

  @override
  String get viewOriginalLaw => 'মূল আইনের ধারা দেখুন';

  @override
  String get openOfficialLink => 'সরকারি BDLaws পোর্টালে দেখুন';

  @override
  String get checklist => 'করণীয় পদক্ষেপের তালিকা';

  @override
  String get requiredDocuments => 'প্রয়োজনীয় কাগজপত্র';

  @override
  String get helpfulEvidence => 'সহায়ক প্রমাণাদি';

  @override
  String get undo => 'পূর্বাবস্থায় ফেরান';

  @override
  String get stepRecheck => 'তথ্য পরিবর্তনের পর পুনরায় যাচাই প্রয়োজন';

  @override
  String get drafts => 'আইনি খসড়া';

  @override
  String get prepareDraft => 'খসড়া প্রস্তুত করুন';

  @override
  String get draftNotice =>
      'এটি শুধু প্রস্তুতির খসড়া। এটি কোনো আদালত বা সরকারি দপ্তরে দাখিল করা হয়নি।';

  @override
  String get incompleteDraft => 'অসম্পূর্ণ খসড়া · আরো তথ্য প্রয়োজন';

  @override
  String get readyDraft => 'খসড়া প্রস্তুত · পর্যালোচিত';

  @override
  String get reviewCheckbox =>
      'আমি সকল তথ্য, তারিখ ও প্রাপকের নাম সতর্কতার সাথে পড়ে যাচাই করেছি।';

  @override
  String get copyText => 'লেখা কপি করুন';

  @override
  String get savePdf => 'পিডিএফ সংরক্ষণ';

  @override
  String get sharePdf => 'পিডিএফ শেয়ার';

  @override
  String get print => 'প্রিন্ট করুন';

  @override
  String get downloads => 'ডাউনলোড ও অফলাইন';

  @override
  String get legalPack => 'আইনি তথ্যের ভাণ্ডার';

  @override
  String get legalPackDesc =>
      'ইন্টারনেট ছাড়াই আইনের ধারা দেখতে ও যাচাই করতে অফলাইন আইন প্যাক ডাউনলোড করুন।';

  @override
  String get localModel => 'অফলাইন এআই মডেল (ঐচ্ছিক)';

  @override
  String get localModelDesc =>
      'ইন্টারনেট ছাড়া ফোনে এআই চালাতে ব্যবহার হয়। ৪ জিবি+ র‍্যামের উপযুক্ত অ্যান্ড্রয়েড ফোন প্রয়োজন।';

  @override
  String installedVersion(String version) {
    return 'ইনস্টল করা সংস্করণ: $version';
  }

  @override
  String get checkForUpdates => 'আপডেট পরীক্ষা করুন';

  @override
  String get removePack => 'প্যাক মুছে ফেলুন';

  @override
  String get settings => 'সেটিংস';

  @override
  String get appearance => 'অ্যাপের রূপ';

  @override
  String get themeSystem => 'সিস্টেমের মতো';

  @override
  String get themeLight => 'হালকা (লাইট)';

  @override
  String get themeDark => 'গাঢ় (ডার্ক)';

  @override
  String get language => 'ভাষা';

  @override
  String get largerText => 'বড় আকারের লেখা';

  @override
  String get wifiOnly => 'শুধু ওয়াইফাই-তে ডাউনলোড করুন';

  @override
  String get autoUpdate => 'আইন ভাণ্ডার স্বয়ংক্রিয় আপডেট';

  @override
  String get preferOffline => 'অফলাইনে কাজ অগ্রাধিকার দিন';

  @override
  String get privacy => 'গোপনীয়তা ও তথ্য';

  @override
  String get cloudProcessing => 'ক্লাউডে এআই বিশ্লেষণের অনুমতি';

  @override
  String get cloudHistory => 'কথোপকথন ক্লাউডে সেভ করুন';

  @override
  String get hideContentSwitcher => 'অ্যাপ সুইচারে তথ্য আড়াল করুন';

  @override
  String get deleteConversations => 'ফোনে সংরক্ষিত আলাপ মুছুন';

  @override
  String get deleteDrafts => 'ফোনে সংরক্ষিত খসড়া মুছুন';

  @override
  String get deleteAllLocal => 'ফোনের সকল স্থানীয় তথ্য মুছুন';

  @override
  String get deleteCloudHistory => 'ক্লাউডের ইতিহাস মুছুন';

  @override
  String get deleteAccount => 'অ্যাকাউন্ট স্থায়ীভাবে মুছুন';

  @override
  String get about => 'MyLaws সম্পর্কে ও সতর্কতা';

  @override
  String get disclaimerText =>
      'MyLaws সাধারণ মানুষকে আইনি তথ্য বুঝতে ও আবেদনপত্র প্রস্তুত করতে সহায়তা করে। এটি আইনজীবী নয় এবং কোনো সরকারি কর্তৃপক্ষ নয়। এটি আপনার পক্ষে কোনো আবেদন জমা দেয় না।';

  @override
  String get licenses => 'মুক্ত উৎসের লাইসেন্সসমূহ';

  @override
  String get clarificationNeeded => 'কিছু তথ্য স্পষ্ট জানা প্রয়োজন';

  @override
  String clarificationWhy(String reason) {
    return 'কেন জানতে চাইছি: $reason';
  }

  @override
  String get skip => 'এড়িয়ে যান';

  @override
  String get dontKnow => 'জানা নেই';

  @override
  String get supersededNotice => 'আপনার সংশোধনের কারণে এই উত্তর আপডেট হয়েছে।';

  @override
  String get showPreviousGuidance => 'পূর্ববর্তী দিকনির্দেশনা দেখুন';

  @override
  String get hidePreviousGuidance => 'পূর্ববর্তী দিকনির্দেশনা লুকান';

  @override
  String get noConnection =>
      'ইন্টারনেট সংযোগ পাওয়া যাচ্ছে না। আপনার লেখা সংরক্ষিত আছে।';

  @override
  String get serviceUnavailable =>
      'এই মুহূর্তে অনলাইন সহায়তা পাওয়া যাচ্ছে না। একটু পরে আবার চেষ্টা করুন।';

  @override
  String get insufficientSources =>
      'এই বিষয়ে আমাদের কাছে যথেষ্ট নির্ভরযোগ্য আইনগত তথ্য নেই, তাই অনুমান করে কিছু বলছি না।';

  @override
  String get unsupportedScope =>
      'এই বিষয়টি বাংলাদেশের আইনি কাঠামোর আওতাভুক্ত নয়।';

  @override
  String get emergencyNotice =>
      'জরুরি পরিস্থিতি শনাক্ত হয়েছে। অবিলম্বে জাতীয় জরুরি সেবা ৯৯৯ নম্বরে যোগাযোগ করুন।';

  @override
  String get guidedAlsoAsk => 'আরও জানতে চাইলে';

  @override
  String get guidedOptionsLabel => 'একটি উত্তর বেছে নিন';

  @override
  String get translateNeedsInternet =>
      'এই মুহূর্তে উত্তরটি বাংলায় দেখানো যায়নি। ইন্টারনেট চালু ও সাইন ইন করা আছে কি না দেখে আবার চাপুন।';

  @override
  String get translateNeedsInternetToEnglish =>
      'এই মুহূর্তে উত্তরটি ইংরেজিতে দেখানো যায়নি। ইন্টারনেট চালু ও সাইন ইন করা আছে কি না দেখে আবার চাপুন।';

  @override
  String get modelTesterPreviewNotice =>
      'বেটা মডেল, ৪ জিবি বা তার বেশি র‍্যামের ফোনের জন্য (৬ জিবি বা বেশি হলে আরও দ্রুত চলে)। এটি শুধু আপনার ফোনে চলে এবং এখনো পরীক্ষাধীন: এর লেখা প্রতিটি উত্তর আইন ভাণ্ডারের সাথে মেলানো হয়, না মিললে নিয়মভিত্তিক উত্তর দেখানো হয়। পরবর্তী আপডেটে আরও বেশি ফোনের জন্য একটি হালকা (Lightweight) মডেল এবং সবচেয়ে শক্তিশালী ফোনের জন্য একটি প্রো (Pro) মডেল যোগ হবে। কোনো ভুল দেখলে জানান।';

  @override
  String get thinkingPreparing => 'উত্তর তৈরি হচ্ছে…';

  @override
  String get thinkingStep1 => 'প্রশ্নটি বোঝা হচ্ছে';

  @override
  String get thinkingStep1Desc =>
      'আপনার ঘটনার জরুরি তথ্যগুলো চিহ্নিত করা হচ্ছে';

  @override
  String get thinkingStep2 => 'সংশ্লিষ্ট আইন খোঁজা হচ্ছে';

  @override
  String get thinkingStep2Desc =>
      'বাংলাদেশের আইনের ধারাগুলোর মধ্যে খোঁজা হচ্ছে';

  @override
  String get thinkingStep3 => 'আইনের সাথে মিলিয়ে দেখা হচ্ছে';

  @override
  String get thinkingStep3Desc =>
      'প্রতিটি ধারা, সময়সীমা ও শাস্তি মূল উৎসের সাথে যাচাই করা হচ্ছে';

  @override
  String get thinkingStep4 => 'করণীয় ধাপ সাজানো হচ্ছে';

  @override
  String get thinkingStep4Desc => 'কোথায় যাবেন, কী লাগবে: সহজ ভাষায়';

  @override
  String get thinkingSlow =>
      'উত্তরটি আইনের সাথে মিলিয়ে দেখা হচ্ছে, আর কয়েক সেকেন্ড লাগতে পারে।';

  @override
  String get thinkingStop => 'থামান';

  @override
  String get thinkingOfflineLoading => 'আপনার ফোনের এআই চালু হচ্ছে';

  @override
  String get thinkingOfflineLoadingDesc =>
      'মডেলটি মেমোরিতে নেওয়া হচ্ছে। অ্যাপ খোলার পর একবারই এটি হয়।';

  @override
  String get thinkingOfflineSearching => 'ফোনের আইন ভাণ্ডারে খোঁজা হচ্ছে';

  @override
  String get thinkingOfflineSearchingDesc =>
      'ইন্টারনেট ছাড়াই আপনার অবস্থার সাথে মেলে এমন ধারা খোঁজা হচ্ছে।';

  @override
  String get thinkingOfflineWriting => 'আপনার ফোনের এআই উত্তর লিখছে';

  @override
  String get thinkingOfflineWritingDesc =>
      'সহজ ভাষায় আইন বুঝিয়ে লিখছে, তারপর প্রতিটি সংখ্যা যাচাই হবে। সর্বোচ্চ ১ মিনিট।';

  @override
  String thinkingSeconds(String seconds) {
    return '$seconds সেকেন্ড';
  }

  @override
  String get messageCopy => 'কপি';

  @override
  String get messageEdit => 'সম্পাদনা';

  @override
  String get messageCopied => 'কপি হয়েছে';

  @override
  String get messageEditCancel => 'বাতিল';

  @override
  String get messageEditSend => 'পাঠান';

  @override
  String get messageEditHint => 'আপনার প্রশ্নটি ঠিক করুন';

  @override
  String get messageEditNote =>
      'এই প্রশ্নের পরের উত্তরগুলো নতুন উত্তরে বদলে যাবে।';

  @override
  String get dateToday => 'আজ';

  @override
  String get dateYesterday => 'গতকাল';

  @override
  String get cancel => 'বাতিল';

  @override
  String get navNewConversation => 'নতুন আলাপ';

  @override
  String get navSavedConversations => 'সংরক্ষিত আলাপ';

  @override
  String get navDrafts => 'খসড়া ও আবেদন';

  @override
  String get navLaws => 'আইন ও ধারা';

  @override
  String get navOffline => 'অফলাইন ও আপডেট';

  @override
  String get navSettings => 'সেটিংস';

  @override
  String get navAbout => 'MyLaws সম্পর্কে';

  @override
  String get urgentHelp => 'এখনই সাহায্য দরকার?';

  @override
  String callLabel(String name, String number) {
    return '$name, $number নম্বরে কল করুন';
  }

  @override
  String dialFailed(String number) {
    return 'ফোন অ্যাপ খোলা যায়নি। নিজে $number নম্বরে কল করুন।';
  }

  @override
  String linkFailed(String url) {
    return 'পেজটি খোলা যায়নি: $url';
  }

  @override
  String get aboutIntro =>
      'কী হয়েছে লিখুন। MyLaws মানানসই আইন খুঁজে দেয়, পরের ধাপ বুঝিয়ে বলে আর আবেদন লিখতে সাহায্য করে।';

  @override
  String aboutVersion(String version) {
    return 'সংস্করণ $version';
  }

  @override
  String get aboutHelplines => 'হেল্পলাইন';

  @override
  String aboutLawCounts(String sections, String acts) {
    return '$actsটি আইনের $sectionsটি ধারা, উৎস bdlaws.minlaw.gov.bd';
  }

  @override
  String get aboutMore => 'ওয়েবসাইটে দেখুন';

  @override
  String get aboutWebsite => 'MyLaws ওয়েবসাইট';

  @override
  String get aboutPrivacyPolicy => 'গোপনীয়তা নীতি';

  @override
  String get aboutTerms => 'ব্যবহারের শর্ত';

  @override
  String get aboutLicenses => 'লাইসেন্স';

  @override
  String get settingsAccount => 'অ্যাকাউন্ট';

  @override
  String get settingsGuest => 'অতিথি হিসেবে ব্যবহার করছেন';

  @override
  String get settingsGuestBody => 'অনলাইন উত্তর পেতে সাইন ইন করুন।';

  @override
  String get settingsSignIn => 'সাইন ইন';

  @override
  String get settingsSignOut => 'সাইন আউট';

  @override
  String get settingsSignOutTitle => 'সাইন আউট করবেন?';

  @override
  String get settingsSignOutBody => 'এই ফোনে সংরক্ষিত আলাপ ও খসড়া থেকে যাবে।';

  @override
  String get settingsAppearance => 'চেহারা';

  @override
  String get settingsTheme => 'থিম';

  @override
  String get settingsThemeSystem => 'ফোনের মতো';

  @override
  String get settingsThemeLight => 'লাইট';

  @override
  String get settingsThemeDark => 'ডার্ক';

  @override
  String get settingsLargerText => 'বড় লেখা';

  @override
  String get settingsLargerTextBody => 'অ্যাপের সব লেখা বড় দেখাবে';

  @override
  String get settingsLanguage => 'ভাষা';

  @override
  String get settingsAppLanguage => 'অ্যাপের ভাষা';

  @override
  String get settingsBanglaDigits => 'বাংলা উত্তরে বাংলা সংখ্যা';

  @override
  String get settingsBanglaDigitsBody => '123-এর বদলে ১২৩ দেখাবে';

  @override
  String get settingsOffline => 'অফলাইন';

  @override
  String get settingsPreferOffline => 'সব সময় অফলাইনে উত্তর';

  @override
  String get settingsPreferOfflineBody =>
      'ইন্টারনেট থাকলেও শুধু এই ফোনের আইনি তথ্য থেকে উত্তর দেবে';

  @override
  String get settingsOfflineLink => 'অফলাইন ও আপডেট';

  @override
  String get settingsOfflineLinkBody => 'আইনি তথ্যের আপডেট ও ফোনে চলা এআই';

  @override
  String get settingsPrivacy => 'গোপনীয়তা ও তথ্য';

  @override
  String get settingsCloudHistory => 'প্রশ্ন অ্যাকাউন্টে রাখুন';

  @override
  String get settingsCloudHistoryBody =>
      '৯০ দিন পর মুছে যায়। বন্ধ থাকলে প্রশ্ন শুধু দৈনিক সীমায় গোনা হয়, রাখা হয় না।';

  @override
  String get settingsDeleteConversations => 'সংরক্ষিত আলাপ মুছুন';

  @override
  String settingsDeleteConversationsConfirm(String count) {
    return 'এই ফোন থেকে $countটি সংরক্ষিত আলাপ মুছে যাবে। আর ফেরানো যাবে না।';
  }

  @override
  String get settingsDeleteConversationsTitle => 'সংরক্ষিত আলাপ মুছবেন?';

  @override
  String get settingsConversationsDeleted => 'সংরক্ষিত আলাপ মুছে ফেলা হয়েছে';

  @override
  String get settingsNoConversations => 'এই ফোনে কোনো সংরক্ষিত আলাপ নেই।';

  @override
  String get settingsDeleteDrafts => 'সংরক্ষিত খসড়া মুছুন';

  @override
  String get settingsDeleteDraftsTitle => 'সংরক্ষিত খসড়া মুছবেন?';

  @override
  String settingsDeleteDraftsConfirm(String count) {
    return 'এই ফোন থেকে $countটি সংরক্ষিত খসড়া মুছে যাবে। আর ফেরানো যাবে না।';
  }

  @override
  String get settingsDraftsDeleted => 'সংরক্ষিত খসড়া মুছে ফেলা হয়েছে';

  @override
  String get settingsNoDrafts => 'এই ফোনে কোনো সংরক্ষিত খসড়া নেই।';

  @override
  String get settingsDeleteFailed => 'মোছা যায়নি। আবার চেষ্টা করুন।';

  @override
  String get settingsDelete => 'মুছে ফেলুন';

  @override
  String get settingsDeleteAccount => 'অ্যাকাউন্ট মুছুন';

  @override
  String get settingsDeleteAccountBody =>
      'অ্যাকাউন্ট, এর ইতিহাস ও এই ফোনে সংরক্ষিত সবকিছু';

  @override
  String get conversationsSearch => 'আলাপ খুঁজুন...';

  @override
  String conversationsMessages(String count) {
    return '$countটি বার্তা';
  }

  @override
  String get clearSearch => 'খোঁজা মুছুন';

  @override
  String get draftsTemplates => 'টেমপ্লেট';

  @override
  String get draftsSaved => 'সংরক্ষিত';

  @override
  String get draftsIntro =>
      'একটি বেছে নিন, আপনার তথ্য লিখুন, তারপর A4 PDF হিসেবে সেভ বা প্রিন্ট করুন।';

  @override
  String get draftsAll => 'সব';

  @override
  String get draftsCourt => 'আদালত';

  @override
  String get draftsLand => 'জমি';

  @override
  String get draftsNotice => 'আইনি নোটিশ';

  @override
  String get draftsWorkConsumer => 'শ্রম ও ভোক্তা';

  @override
  String get draftsPolice => 'থানা';

  @override
  String get draftsIdentity => 'সনদ ও পরিচয়পত্র';

  @override
  String draftsGoesTo(String office) {
    return 'যেখানে দেবেন: $office';
  }

  @override
  String get draftsEmptyTitle => 'এখনো কোনো সংরক্ষিত খসড়া নেই';

  @override
  String get draftsEmptyBody =>
      'আপনার সেভ করা খসড়া এই ফোনেই থাকবে। একটি টেমপ্লেট দিয়ে শুরু করুন।';

  @override
  String get draftsBrowse => 'টেমপ্লেট বেছে নিন';

  @override
  String get draftsLoadFailed => 'আপনার খসড়া খোলা যায়নি। আবার চেষ্টা করুন।';

  @override
  String get draftsReviewed => 'দেখে নেওয়া হয়েছে';

  @override
  String get draftsInProgress => 'কাজ চলছে';

  @override
  String get lawsSearch => 'ধারা, আইন বা বিষয় খুঁজুন...';

  @override
  String lawsResults(String count) {
    return '$countটি ধারা';
  }

  @override
  String lawsBestMatches(String count) {
    return 'সবচেয়ে মানানসই $countটি ধারা';
  }

  @override
  String get lawsAll => 'সব';

  @override
  String get lawsWork => 'শ্রম';

  @override
  String get lawsCriminal => 'ফৌজদারি';

  @override
  String get lawsConsumer => 'ভোক্তা';

  @override
  String get lawsCyber => 'সাইবার';

  @override
  String get lawsLand => 'জমি';

  @override
  String get lawsFamily => 'পারিবারিক';

  @override
  String get lawsRights => 'সংবিধান ও অধিকার';

  @override
  String get lawsEmptyTitle => 'কোনো ধারা পাওয়া যায়নি';

  @override
  String get lawsEmptyBody => 'আরও সহজ শব্দ লিখুন, বা অন্য বিষয় বেছে নিন।';

  @override
  String get offlineReady => 'ইন্টারনেট ছাড়াই ব্যবহারের জন্য প্রস্তুত';

  @override
  String get offlineReading => 'আইনি তথ্য পড়া হচ্ছে...';

  @override
  String get offlineProblem => 'আইনি তথ্য পড়া যায়নি';

  @override
  String get offlineReadyBody =>
      'ইন্টারনেট ছাড়াও আইন পড়তে, প্রাথমিক উত্তর পেতে ও খসড়া লিখতে পারবেন।';

  @override
  String get offlineProblemBody => 'অ্যাপটি আবার ইনস্টল করুন।';

  @override
  String get aboutDisclaimer =>
      'এটি আইনজীবীর পরামর্শ বা সরকারি সেবা নয়। আইনি পদক্ষেপ নেওয়ার আগে আইনজীবীর সাথে কথা বলুন।';

  @override
  String get aboutLegalHelp => 'আইনজীবী ও আইনি সাহায্য';

  @override
  String get draftDiscardTitle => 'খসড়া পরিবর্তন বাতিল করবেন?';

  @override
  String get draftDiscardBody =>
      'আপনার পরিবর্তনগুলো সংরক্ষণ না করে ফিরে গেলে তা হারিয়ে যাবে।';

  @override
  String get draftDiscardConfirm => 'পরিবর্তন বাতিল';

  @override
  String get draftDiscardCancel => 'সম্পাদনা চালিয়ে যান';
}
