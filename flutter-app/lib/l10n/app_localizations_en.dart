// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for English (`en`).
class AppLocalizationsEn extends AppLocalizations {
  AppLocalizationsEn([String locale = 'en']) : super(locale);

  @override
  String get appName => 'MyLaws';

  @override
  String get appSubtitle =>
      'Bangladesh Legal Information & Document Preparation';

  @override
  String get homeGreeting => 'Tell us what happened';

  @override
  String get homeSupporting =>
      'Describe the situation in your own words.\nWe\'ll help you understand the next steps in simple terms.';

  @override
  String get composerHint => 'Write your legal question or situation here...';

  @override
  String get send => 'Send';

  @override
  String get stop => 'Stop';

  @override
  String get retry => 'Retry';

  @override
  String get edit => 'Edit';

  @override
  String characterLimit(int count, int limit) {
    return '$count / $limit';
  }

  @override
  String get signIn => 'Sign In';

  @override
  String get signUp => 'Create Account';

  @override
  String get signOut => 'Sign Out';

  @override
  String get continueWithGoogle => 'Continue with Google';

  @override
  String get continueAsGuest => 'Continue without an account';

  @override
  String get guestNotice =>
      'Guest mode: Online assistant is disabled. Installed legal sources, local drafts, and offline guidance work completely on your phone.';

  @override
  String get email => 'Email address';

  @override
  String get password => 'Password';

  @override
  String get forgotPassword => 'Forgot password?';

  @override
  String get account => 'Account';

  @override
  String get modeOnline => 'Online Assistant';

  @override
  String get modeOnlineGuided => 'Online Guided';

  @override
  String get modeOfflineInstalled => 'Offline: Law Pack Installed';

  @override
  String get modeOfflineUnavailable => 'Offline: Install Law Pack';

  @override
  String get modeSample => 'Sample Mode (Dev)';

  @override
  String quotaRemaining(int remaining, int limit) {
    return '$remaining of $limit questions left today';
  }

  @override
  String get quotaExhausted =>
      'Today\'s online question limit is reached. Installed legal sources and drafts still work.';

  @override
  String get quotaUnknown => 'Quota: Unknown (Offline/Guest)';

  @override
  String get sources => 'Legal Sources';

  @override
  String sourcesCount(int count) {
    return '$count sources cited';
  }

  @override
  String get sourceVerified => 'In Force';

  @override
  String get sourceMachineChecked =>
      'Machine-checked, not reviewed by a lawyer';

  @override
  String get viewOriginalLaw => 'View original statutory section';

  @override
  String get openOfficialLink => 'Open official BDLaws portal';

  @override
  String get checklist => 'Action Checklist';

  @override
  String get requiredDocuments => 'Required Documents';

  @override
  String get helpfulEvidence => 'Helpful Evidence';

  @override
  String get undo => 'Undo';

  @override
  String get stepRecheck => 'Needs recheck after update';

  @override
  String get drafts => 'Drafts';

  @override
  String get prepareDraft => 'Prepare Draft';

  @override
  String get draftNotice =>
      'This is a preparation draft. It has not been filed or submitted to any authority.';

  @override
  String get incompleteDraft => 'Incomplete Draft · Details Needed';

  @override
  String get readyDraft => 'Draft Ready for Review & Export';

  @override
  String get reviewCheckbox =>
      'I have reviewed all facts, dates, and recipient details.';

  @override
  String get copyText => 'Copy Text';

  @override
  String get savePdf => 'Save PDF';

  @override
  String get sharePdf => 'Share PDF';

  @override
  String get print => 'Print';

  @override
  String get downloads => 'Downloads & Offline';

  @override
  String get legalPack => 'Statutory Law Pack';

  @override
  String get legalPackDesc =>
      'Official statutory provisions for offline search and citation verification.';

  @override
  String get localModel => 'Offline AI Model (Optional)';

  @override
  String get localModelDesc =>
      'Runs on-device AI for legal guidance. Requires compatible 4GB+ RAM Android device.';

  @override
  String installedVersion(String version) {
    return 'Installed: $version';
  }

  @override
  String get checkForUpdates => 'Check for Updates';

  @override
  String get removePack => 'Remove Pack';

  @override
  String get settings => 'Settings';

  @override
  String get appearance => 'Appearance';

  @override
  String get themeSystem => 'System Default';

  @override
  String get themeLight => 'Light Theme';

  @override
  String get themeDark => 'Dark Theme';

  @override
  String get language => 'Language';

  @override
  String get largerText => 'Larger Text';

  @override
  String get wifiOnly => 'Download over Wi-Fi only';

  @override
  String get autoUpdate => 'Auto-update public legal pack';

  @override
  String get preferOffline => 'Prefer offline processing';

  @override
  String get privacy => 'Privacy & Data';

  @override
  String get cloudProcessing => 'Allow cloud AI processing';

  @override
  String get cloudHistory => 'Sync conversation history to cloud';

  @override
  String get hideContentSwitcher => 'Hide content in app switcher';

  @override
  String get deleteConversations => 'Delete local conversations';

  @override
  String get deleteDrafts => 'Delete local drafts';

  @override
  String get deleteAllLocal => 'Delete all local data';

  @override
  String get deleteCloudHistory => 'Delete cloud history';

  @override
  String get deleteAccount => 'Delete account permanently';

  @override
  String get about => 'About & Disclaimer';

  @override
  String get disclaimerText =>
      'MyLaws provides legal information and document preparation assistance. It is NOT a lawyer, NOT a law firm, and NOT a government authority. It never files or submits anything on your behalf.';

  @override
  String get licenses => 'Open Source Licenses';

  @override
  String get clarificationNeeded => 'Clarification Needed';

  @override
  String clarificationWhy(String reason) {
    return 'Why we ask: $reason';
  }

  @override
  String get skip => 'Skip';

  @override
  String get dontKnow => 'I don\'t know';

  @override
  String get supersededNotice => 'Updated after your correction.';

  @override
  String get showPreviousGuidance => 'Show previous guidance';

  @override
  String get hidePreviousGuidance => 'Hide previous guidance';

  @override
  String get noConnection => 'No internet connection. Your message is saved.';

  @override
  String get serviceUnavailable =>
      'Online help is currently unavailable. Please try again shortly.';

  @override
  String get insufficientSources =>
      'We could not find enough reliable legal sources for this situation, so we will not guess.';

  @override
  String get unsupportedScope =>
      'This inquiry falls outside the scope of Bangladesh statutory law.';

  @override
  String get emergencyNotice =>
      'Emergency detected. Please contact national emergency services immediately.';

  @override
  String get guidedAlsoAsk => 'You can also ask';

  @override
  String get guidedOptionsLabel => 'Tap an answer';

  @override
  String get translateNeedsInternet =>
      'This answer could not be shown in Bangla right now. Check that you are online and signed in, then tap again.';

  @override
  String get translateNeedsInternetToEnglish =>
      'This answer could not be shown in English right now. Check that you are online and signed in, then tap again.';

  @override
  String get modelTesterPreviewNotice =>
      'Beta model for phones with 4 GB+ RAM (faster with 6 GB or more). It runs only on your phone and is still being tested: every answer it writes is checked against the law pack, and if a check fails the rule-based answer is shown. Future updates will add a Lightweight model for more phones and a Pro model for the most capable ones. Please report anything wrong.';

  @override
  String get thinkingPreparing => 'Preparing your answer…';

  @override
  String get thinkingStep1 => 'Understanding your question';

  @override
  String get thinkingStep1Desc => 'Picking out the facts that matter';

  @override
  String get thinkingStep2 => 'Finding the relevant law';

  @override
  String get thinkingStep2Desc => 'Searching the sections of Bangladesh law';

  @override
  String get thinkingStep3 => 'Checking against the law';

  @override
  String get thinkingStep3Desc =>
      'Every section, deadline and penalty is checked against its source';

  @override
  String get thinkingStep4 => 'Preparing your next steps';

  @override
  String get thinkingStep4Desc =>
      'Where to go and what to bring, in plain words';

  @override
  String get thinkingSlow =>
      'The answer is being checked against the law; this can take a few more seconds.';

  @override
  String get thinkingStop => 'Stop';

  @override
  String get thinkingOfflineLoading => 'Starting the AI on your phone';

  @override
  String get thinkingOfflineLoadingDesc =>
      'Loading the model into memory. This happens once per app start.';

  @override
  String get thinkingOfflineSearching => 'Searching the law pack on your phone';

  @override
  String get thinkingOfflineSearchingDesc =>
      'Finding the sections that fit your situation, without internet.';

  @override
  String get thinkingOfflineWriting => 'The AI on your phone is writing';

  @override
  String get thinkingOfflineWritingDesc =>
      'It explains the law in plain words, then every number is checked. Up to 1 minute.';

  @override
  String thinkingSeconds(String seconds) {
    return '$seconds s';
  }

  @override
  String get messageCopy => 'Copy';

  @override
  String get messageEdit => 'Edit';

  @override
  String get messageCopied => 'Copied';

  @override
  String get messageEditCancel => 'Cancel';

  @override
  String get messageEditSend => 'Send';

  @override
  String get messageEditHint => 'Edit your question';

  @override
  String get messageEditNote =>
      'The answers after this question will be replaced.';

  @override
  String get dateToday => 'Today';

  @override
  String get dateYesterday => 'Yesterday';

  @override
  String get cancel => 'Cancel';

  @override
  String get navNewConversation => 'New conversation';

  @override
  String get navSavedConversations => 'Saved conversations';

  @override
  String get navDrafts => 'Drafts & applications';

  @override
  String get navLaws => 'Laws & sections';

  @override
  String get navOffline => 'Offline & updates';

  @override
  String get navSettings => 'Settings';

  @override
  String get navAbout => 'About MyLaws';

  @override
  String get urgentHelp => 'Need help right now?';

  @override
  String callLabel(String name, String number) {
    return 'Call $name, $number';
  }

  @override
  String dialFailed(String number) {
    return 'The phone app could not be opened. Please dial $number yourself.';
  }

  @override
  String linkFailed(String url) {
    return 'The page could not be opened: $url';
  }

  @override
  String get aboutIntro =>
      'Write what happened. MyLaws finds the law that fits, explains the next steps and helps you write the application.';

  @override
  String aboutVersion(String version) {
    return 'Version $version';
  }

  @override
  String get aboutHelplines => 'Helplines';

  @override
  String aboutLawCounts(String sections, String acts) {
    return '$sections sections from $acts Acts, from bdlaws.minlaw.gov.bd';
  }

  @override
  String get aboutMore => 'On the website';

  @override
  String get aboutWebsite => 'MyLaws website';

  @override
  String get aboutPrivacyPolicy => 'Privacy policy';

  @override
  String get aboutTerms => 'Terms of use';

  @override
  String get aboutLicenses => 'Licences';

  @override
  String get settingsAccount => 'Account';

  @override
  String get settingsGuest => 'Using MyLaws as a guest';

  @override
  String get settingsGuestBody => 'Sign in to get online answers.';

  @override
  String get settingsSignIn => 'Sign in';

  @override
  String get settingsSignOut => 'Sign out';

  @override
  String get settingsSignOutTitle => 'Sign out?';

  @override
  String get settingsSignOutBody =>
      'Conversations and drafts saved on this phone stay here.';

  @override
  String get settingsAppearance => 'Appearance';

  @override
  String get settingsTheme => 'Theme';

  @override
  String get settingsThemeSystem => 'Phone';

  @override
  String get settingsThemeLight => 'Light';

  @override
  String get settingsThemeDark => 'Dark';

  @override
  String get settingsLargerText => 'Larger text';

  @override
  String get settingsLargerTextBody => 'Makes all text in the app bigger';

  @override
  String get settingsLanguage => 'Language';

  @override
  String get settingsAppLanguage => 'App language';

  @override
  String get settingsBanglaDigits => 'Bangla digits in Bangla answers';

  @override
  String get settingsBanglaDigitsBody => 'Shows ১২৩ instead of 123';

  @override
  String get settingsOffline => 'Offline';

  @override
  String get settingsPreferOffline => 'Always answer offline';

  @override
  String get settingsPreferOfflineBody =>
      'Uses only the law on this phone, even when you have internet';

  @override
  String get settingsOfflineLink => 'Offline & updates';

  @override
  String get settingsOfflineLinkBody => 'Law data updates and the on-phone AI';

  @override
  String get settingsPrivacy => 'Privacy and data';

  @override
  String get settingsCloudHistory => 'Keep my questions in my account';

  @override
  String get settingsCloudHistoryBody =>
      'Deleted after 90 days. When off, questions count toward the daily limit but are not stored.';

  @override
  String get settingsDeleteConversations => 'Delete saved conversations';

  @override
  String settingsDeleteConversationsConfirm(String count) {
    return 'Saved conversations on this phone: $count. They will be deleted, and this cannot be undone.';
  }

  @override
  String get settingsDeleteConversationsTitle => 'Delete saved conversations?';

  @override
  String get settingsConversationsDeleted => 'Saved conversations deleted';

  @override
  String get settingsNoConversations =>
      'There are no saved conversations on this phone.';

  @override
  String get settingsDeleteDrafts => 'Delete saved drafts';

  @override
  String get settingsDeleteDraftsTitle => 'Delete saved drafts?';

  @override
  String settingsDeleteDraftsConfirm(String count) {
    return 'Saved drafts on this phone: $count. They will be deleted, and this cannot be undone.';
  }

  @override
  String get settingsDraftsDeleted => 'Saved drafts deleted';

  @override
  String get settingsNoDrafts => 'There are no saved drafts on this phone.';

  @override
  String get settingsDeleteFailed => 'Could not delete. Please try again.';

  @override
  String get settingsDelete => 'Delete';

  @override
  String get settingsDeleteAccount => 'Delete account';

  @override
  String get settingsDeleteAccountBody =>
      'Your account, its history and everything saved on this phone';

  @override
  String get conversationsSearch => 'Search conversations...';

  @override
  String conversationsMessages(String count) {
    return '$count messages';
  }

  @override
  String get clearSearch => 'Clear search';

  @override
  String get draftsTemplates => 'Templates';

  @override
  String get draftsSaved => 'Saved';

  @override
  String get draftsIntro =>
      'Choose one, fill in your details, then save or print it as an A4 PDF.';

  @override
  String get draftsAll => 'All';

  @override
  String get draftsCourt => 'Court';

  @override
  String get draftsLand => 'Land';

  @override
  String get draftsNotice => 'Legal notice';

  @override
  String get draftsWorkConsumer => 'Work & consumer';

  @override
  String get draftsPolice => 'Police';

  @override
  String get draftsIdentity => 'Certificates & ID';

  @override
  String draftsGoesTo(String office) {
    return 'Goes to: $office';
  }

  @override
  String get draftsEmptyTitle => 'No saved drafts yet';

  @override
  String get draftsEmptyBody =>
      'Drafts you save are kept on this phone. Start from a template.';

  @override
  String get draftsBrowse => 'Choose a template';

  @override
  String get draftsLoadFailed =>
      'Your drafts could not be opened. Please try again.';

  @override
  String get draftsReviewed => 'Reviewed';

  @override
  String get draftsInProgress => 'In progress';

  @override
  String get lawsSearch => 'Search a section, Act or topic...';

  @override
  String lawsResults(String count) {
    return '$count sections';
  }

  @override
  String lawsBestMatches(String count) {
    return '$count best matches';
  }

  @override
  String get lawsAll => 'All';

  @override
  String get lawsWork => 'Work';

  @override
  String get lawsCriminal => 'Criminal';

  @override
  String get lawsConsumer => 'Consumer';

  @override
  String get lawsCyber => 'Cyber';

  @override
  String get lawsLand => 'Land';

  @override
  String get lawsFamily => 'Family';

  @override
  String get lawsRights => 'Rights';

  @override
  String get lawsEmptyTitle => 'No sections found';

  @override
  String get lawsEmptyBody => 'Try a simpler word, or choose another topic.';

  @override
  String get offlineReady => 'Ready to use without internet';

  @override
  String get offlineReading => 'Reading the law data...';

  @override
  String get offlineProblem => 'The law data could not be read';

  @override
  String get offlineReadyBody =>
      'You can read laws, get basic answers and write drafts offline.';

  @override
  String get offlineProblemBody => 'Please install the app again.';

  @override
  String get aboutDisclaimer =>
      'This is not a lawyer\'s advice or a government service. Talk to a lawyer before you take legal action.';

  @override
  String get aboutLegalHelp => 'Lawyers and legal help';

  @override
  String get draftDiscardTitle => 'Discard changes to this draft?';

  @override
  String get draftDiscardBody =>
      'If you go back without saving, your changes will be lost.';

  @override
  String get draftDiscardConfirm => 'Discard changes';

  @override
  String get draftDiscardCancel => 'Keep editing';
}
