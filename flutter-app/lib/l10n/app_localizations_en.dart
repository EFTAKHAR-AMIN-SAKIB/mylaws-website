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
  String get settingsOfflineLinkBody =>
      'Law data updates and answers kept on your phone';

  @override
  String get settingsPrivacy => 'Privacy and data';

  @override
  String get settingsCloudHistory => 'Keep my questions in my account';

  @override
  String get settingsCloudHistoryBody =>
      'Deleted after 90 days. When off, questions count toward the daily limit but are not stored.';

  @override
  String get settingsCloudHistoryOffBody =>
      'Off — saved on this phone only. Online questions count toward your daily limit, not stored on our server.';

  @override
  String get settingsCloudHistoryOnBody =>
      'On — online questions are also kept in your account for 90 days. Turn off anytime.';

  @override
  String get settingsCloudHistoryTurnedOn =>
      'Account history is on (kept for 90 days).';

  @override
  String get settingsCloudHistoryTurnedOff =>
      'Account history is off — new questions stay on this phone only.';

  @override
  String get settingsPrivacyFooterSignedIn =>
      'Saved conversations and drafts always stay on this phone. This switch only applies to future online questions.';

  @override
  String get settingsPrivacyFooterGuest =>
      'Your conversations and drafts stay on this phone only. Sign in to manage account history.';

  @override
  String get conversationsCloudOffTitle => 'Saved on this phone only';

  @override
  String get conversationsCloudOffBody =>
      'Account history is off. Turn on to also keep online questions in your account (90 days).';

  @override
  String get conversationsCloudOnTitle => 'Also saved in your account';

  @override
  String get conversationsCloudOnBody =>
      'Online questions are kept in your account for 90 days. Turn off to keep them on this phone only.';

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

  @override
  String get modeLabel => 'How you want help';

  @override
  String get modeChat => 'Chat';

  @override
  String get modeAgent => 'Agent';

  @override
  String get agentTitle => 'Tell me what happened';

  @override
  String get agentIntro =>
      'Say it in your own words. I find the law and put your papers and application in order.';

  @override
  String get agentCaution =>
      'The agent is not a lawyer and can be wrong. Never say an NID number, PIN or password.';

  @override
  String get agentHint => 'Or write it here';

  @override
  String get agentHintNext => 'Write, or press the mic and talk';

  @override
  String get agentNew => 'Start again';

  @override
  String get agentSignInTitle => 'Sign in to use the agent';

  @override
  String get agentSignInBody =>
      'Without signing in you can still ask in Chat, even with no internet.';

  @override
  String get agentSignIn => 'Sign in';

  @override
  String get agentUseChat => 'Go to Chat';

  @override
  String get agentRetry => 'Try again';

  @override
  String get agentClose => 'Close';

  @override
  String get workSearching => 'Looking for the law';

  @override
  String workFound(String count) {
    return 'Sections found: $count';
  }

  @override
  String get workNotFound => 'No matching section found';

  @override
  String get workSearchFailed => 'The law search did not work';

  @override
  String get workThinking => 'Thinking';

  @override
  String get workReading => 'Reading the sections and writing';

  @override
  String get workFields => 'Checked what the application needs';

  @override
  String workApplication(String name) {
    return 'Application prepared: $name';
  }

  @override
  String get workRecheck => 'Checking against the sources and writing again';

  @override
  String get workRechecked => 'Checked against the sources and written again';

  @override
  String workFolded(String count) {
    return 'Written from the law. Sections read: $count';
  }

  @override
  String get workFoldedPlain => 'What I did';

  @override
  String workMoreLaws(String count) {
    return '$count more';
  }

  @override
  String get agentBasis => 'Based on';

  @override
  String get agentDoubt =>
      'We could not match these in our law library. Check them before you use them:';

  @override
  String get agentUrgentDanger =>
      'If you or anyone else is in danger right now, call 999. Move to a safe place if you can.';

  @override
  String get agentUrgentSelfHarm =>
      'I am really sorry you are going through this. If you are thinking of harming yourself, call 999 now, or ask someone you trust to stay with you. You are not alone.';

  @override
  String agentCall(String number) {
    return 'Call $number';
  }

  @override
  String get agentProblemStopped => 'Stopped.';

  @override
  String get agentProblemOffline =>
      'Could not reach the server. Check that you are online and try again. Chat also answers offline.';

  @override
  String get agentProblemLimit =>
      'You have reached today’s limit for the agent. Come back tomorrow, or ask in Chat now.';

  @override
  String get agentProblemBusy =>
      'Too many tries in a short time. Try again in a minute.';

  @override
  String get agentProblemSession =>
      'Your sign-in has expired. Please sign in again.';

  @override
  String get agentProblemOff =>
      'The agent is not switched on now. You can ask in Chat.';

  @override
  String get agentProblemNoAnswer =>
      'The answer did not come through. Try again in a moment.';

  @override
  String get caseFile => 'Case file';

  @override
  String get caseWriting => 'Writing in the file';

  @override
  String caseCount(String count) {
    return 'Items written: $count';
  }

  @override
  String caseMissing(String count) {
    return 'Details still needed: $count';
  }

  @override
  String get caseReady => 'The application is ready to read';

  @override
  String get stageStory => 'Your story';

  @override
  String get stageLaw => 'Law';

  @override
  String get stagePapers => 'Papers';

  @override
  String get stageApplication => 'Application';

  @override
  String get stageDone => 'done';

  @override
  String get caseSteps => 'What to do next';

  @override
  String caseOfficial(String title) {
    return 'The official way: $title';
  }

  @override
  String get caseFeeFree => 'free';

  @override
  String caseFeeTaka(String amount) {
    return '$amount taka';
  }

  @override
  String caseChecked(String date) {
    return 'Checked on $date. Ask the office before you apply.';
  }

  @override
  String get caseDates => 'Dates';

  @override
  String get casePapers => 'Papers';

  @override
  String get casePapersHint => 'Tap the ones you have.';

  @override
  String get casePaperHave => 'have it';

  @override
  String get casePaperNeed => 'still needed';

  @override
  String get caseFacts => 'What happened';

  @override
  String get caseFactsHint => 'Tap a line to correct it.';

  @override
  String get caseLaws => 'Laws that apply';

  @override
  String get caseSave => 'Save';

  @override
  String get caseRemove => 'Remove';

  @override
  String get caseCopy => 'Copy';

  @override
  String get caseCopied => 'Copied';

  @override
  String get caseDelete => 'Delete everything';

  @override
  String get caseDeleteTitle => 'Delete the talk and the case file?';

  @override
  String get caseDeleteBody => 'This cannot be undone.';

  @override
  String get caseKept =>
      'This talk and file stay only while the app is open. Copy them if you need them later.';

  @override
  String get caseCopyNote =>
      'Prepared in a talk with the MyLaws agent. Check every detail before you use it.';

  @override
  String applicationProgress(String filled, String total) {
    return '$filled of $total details filled in';
  }

  @override
  String get applicationFull =>
      'All details are in. Read and check it before you submit it.';

  @override
  String get applicationPut => 'Add';

  @override
  String get applicationNext => 'Show the next one';

  @override
  String get applicationPrivate => 'What you write here stays on this phone.';

  @override
  String get applicationOpen => 'Open and read it';

  @override
  String homeQuotaTitle(String limit) {
    return 'You have used today’s $limit questions';
  }

  @override
  String get agentTalk => 'Talk now';

  @override
  String get agentPrivacy => 'Where do my words go?';

  @override
  String get agentPrivacyBody =>
      'When you speak, your words go to Google to make the answer. When you write, they go to our AI service. A photo of a paper goes to Meta’s AI service to be read; MyLaws does not keep it. MyLaws does not keep a recording of your voice, and none is saved on this phone. The talk and the case file are gone when you close the app.';

  @override
  String get voiceConnecting => 'Connecting';

  @override
  String get voiceListening => 'Listening, go ahead';

  @override
  String get voiceThinking => 'Thinking';

  @override
  String get voiceSearching => 'Looking for the law';

  @override
  String get voiceSpeaking => 'Speaking. You can cut in';

  @override
  String get voiceQuiet => 'The mic is off';

  @override
  String get voiceReconnecting => 'The line dropped, connecting again';

  @override
  String get voiceSilent => 'No sound is coming from the mic';

  @override
  String get voiceUnheard => 'I did not catch that, please say it again';

  @override
  String get voiceWrite => 'Write';

  @override
  String get voiceMicOff => 'Turn mic off';

  @override
  String get voiceMicOn => 'Turn mic on';

  @override
  String get voiceEnd => 'End';

  @override
  String get voiceHush => 'Stop the agent speaking';

  @override
  String get voiceApplication => 'See the application';

  @override
  String get voiceBack => 'Back to the talk';

  @override
  String get voiceProblemBlocked =>
      'The microphone is not allowed. Allow it to speak, or go on in writing.';

  @override
  String get voiceProblemMic =>
      'The microphone did not start. See if another app is using it, or write instead.';

  @override
  String get voiceProblemTaken =>
      'The phone needed the sound for something else, so the talk stopped. You can start again.';

  @override
  String get voiceProblemLimit =>
      'You have used today\'s spoken talks. The agent works the same way in writing.';

  @override
  String get voiceProblemBusy =>
      'No voice line is free now. The agent works the same way in writing.';

  @override
  String get voiceProblemLost =>
      'The line dropped. What was said is kept, and you can start again.';

  @override
  String get voiceProblemTime =>
      'The time for this talk is up. Start again to go on from here.';

  @override
  String get voiceOpenSettings => 'Open settings';

  @override
  String voiceReading(String count) {
    return 'Sections found: $count. Reading them';
  }

  @override
  String voiceMinutes(String count) {
    return '$count min left';
  }

  @override
  String get paperAdd => 'Add a photo of a letter or notice';

  @override
  String get paperStart => 'Got a letter or a notice?';

  @override
  String get paperStartHint => 'Take a photo and I will explain what it says.';

  @override
  String get paperTitle => 'Photo of a paper';

  @override
  String get paperIntro =>
      'Give a photo of a letter, a notice or another paper. I will explain what it says and what to do.';

  @override
  String get paperTake => 'Take a photo';

  @override
  String get paperChoose => 'Choose from the gallery';

  @override
  String get paperTip =>
      'Take it in good light, straight from above, with the whole paper in view.';

  @override
  String get paperOpening => 'Opening the photo…';

  @override
  String get paperPhotoLabel =>
      'Your photo of the paper. Tap to make it bigger';

  @override
  String get paperLook =>
      'Is the whole paper in view, and are the words clear? Then have it read.';

  @override
  String get paperPrivacy =>
      'To be read, the photo goes to Meta’s AI service, with any names and addresses on it. The words then go to the agent’s AI services. MyLaws keeps neither. Do not send a photo of an ID card, passport or bank card.';

  @override
  String get paperSend => 'Send it to be read';

  @override
  String get paperAnother => 'Choose another photo';

  @override
  String get paperReading => 'Reading the words. This takes a few seconds…';

  @override
  String get paperCompare => 'Compare it with the photo';

  @override
  String get paperNumbers => 'Are the dates and amounts right?';

  @override
  String get paperNumbersHint =>
      'They can be misread. Tap one that is wrong and correct it.';

  @override
  String get paperWords => 'What I read';

  @override
  String get paperCut => 'The paper is long, so the end was left out.';

  @override
  String get paperUse => 'It is right, explain it';

  @override
  String get paperFold => 'What the paper says';

  @override
  String paperEntry(String title) {
    return 'Photo of a paper: $title';
  }

  @override
  String get paperUntitled => 'letter';

  @override
  String get paperNoApp =>
      'The camera or gallery could not be opened on this phone. Try the other way.';

  @override
  String get paperNotPicture =>
      'This is not a picture we can open. Choose a JPG or PNG.';

  @override
  String get paperTooBig =>
      'The picture is too big. Take it again, closer to the paper.';

  @override
  String get paperCannotOpen =>
      'The picture cannot be opened. Take it again or choose another.';

  @override
  String get paperUnreadable =>
      'The words could not be read. Take it again in good light, straight from above, with the whole paper in view.';

  @override
  String get paperPrivateCard =>
      'This looks like an ID or a bank card. The agent does not need it. Choose a photo of a letter or notice.';

  @override
  String get paperLimit =>
      'You have used today’s photo readings. Type or say what the paper says.';

  @override
  String get paperTooFast =>
      'Too many photos in a short time. Try again in a minute.';

  @override
  String get paperOff =>
      'Photo reading is not switched on now. Type what the paper says.';

  @override
  String get paperFailed =>
      'The photo could not be read. Check your internet and try again, or type what the paper says.';

  @override
  String get voiceType => 'Speak to type';

  @override
  String get voiceTypeStop => 'Done speaking';

  @override
  String get voiceTypeStarting => 'Getting ready…';

  @override
  String get voiceTypeListening => 'Speak, I am writing it down';

  @override
  String get voiceTypeFinishing => 'Writing the last words…';

  @override
  String get voicePackTitle => 'Speak instead of typing';

  @override
  String get voicePackBody =>
      'Say your problem in Bangla or English and it is written in the chat box. After this one download it works without internet too.';

  @override
  String get voicePackPrivate => 'Your voice stays on this phone.';

  @override
  String get voicePackBn => 'Bangla';

  @override
  String get voicePackEn => 'English';

  @override
  String get voicePackGet => 'Download';

  @override
  String get voicePackData =>
      'You are on mobile data. Wi-Fi is better for this.';

  @override
  String get voicePackLoading => 'Downloading…';

  @override
  String get voicePackSetup => 'Setting up…';

  @override
  String get voicePackKeep =>
      'You can close this. The download goes on while the app is open.';

  @override
  String get voicePackDone => 'Ready';

  @override
  String get voicePackDoneBody =>
      'Press the microphone and speak. Check names, amounts and dates before you send.';

  @override
  String get voicePackStart => 'Start speaking';

  @override
  String get voicePackRetry => 'Try again';

  @override
  String get voiceOffline =>
      'The download stopped. Check your internet and try again; it goes on from where it was.';

  @override
  String get voiceStorage =>
      'There is not enough free space on this phone. Free some space and try again.';

  @override
  String get voiceDamaged => 'The download was damaged. Please try again.';

  @override
  String get voiceMicBlocked =>
      'The microphone is not allowed. Allow it to speak, or type instead.';

  @override
  String get voiceMicFailed =>
      'The microphone did not start. See if another app is using it, or type instead.';

  @override
  String get voiceEngine =>
      'Voice typing does not work on this phone. Please type instead.';

  @override
  String get voiceNothing =>
      'No words were heard. Speak a little closer to the phone.';

  @override
  String get voiceSettings => 'Settings';
}
