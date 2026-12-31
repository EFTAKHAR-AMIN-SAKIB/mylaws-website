import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:intl/intl.dart' as intl;

import 'app_localizations_bn.dart';
import 'app_localizations_en.dart';

// ignore_for_file: type=lint

/// Callers can lookup localized strings with an instance of AppLocalizations
/// returned by `AppLocalizations.of(context)`.
///
/// Applications need to include `AppLocalizations.delegate()` in their app's
/// `localizationDelegates` list, and the locales they support in the app's
/// `supportedLocales` list. For example:
///
/// ```dart
/// import 'l10n/app_localizations.dart';
///
/// return MaterialApp(
///   localizationsDelegates: AppLocalizations.localizationsDelegates,
///   supportedLocales: AppLocalizations.supportedLocales,
///   home: MyApplicationHome(),
/// );
/// ```
///
/// ## Update pubspec.yaml
///
/// Please make sure to update your pubspec.yaml to include the following
/// packages:
///
/// ```yaml
/// dependencies:
///   # Internationalization support.
///   flutter_localizations:
///     sdk: flutter
///   intl: any # Use the pinned version from flutter_localizations
///
///   # Rest of dependencies
/// ```
///
/// ## iOS Applications
///
/// iOS applications define key application metadata, including supported
/// locales, in an Info.plist file that is built into the application bundle.
/// To configure the locales supported by your app, you’ll need to edit this
/// file.
///
/// First, open your project’s ios/Runner.xcworkspace Xcode workspace file.
/// Then, in the Project Navigator, open the Info.plist file under the Runner
/// project’s Runner folder.
///
/// Next, select the Information Property List item, select Add Item from the
/// Editor menu, then select Localizations from the pop-up menu.
///
/// Select and expand the newly-created Localizations item then, for each
/// locale your application supports, add a new item and select the locale
/// you wish to add from the pop-up menu in the Value field. This list should
/// be consistent with the languages listed in the AppLocalizations.supportedLocales
/// property.
abstract class AppLocalizations {
  AppLocalizations(String locale)
      : localeName = intl.Intl.canonicalizedLocale(locale.toString());

  final String localeName;

  static AppLocalizations? of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations);
  }

  static const LocalizationsDelegate<AppLocalizations> delegate =
      _AppLocalizationsDelegate();

  /// A list of this localizations delegate along with the default localizations
  /// delegates.
  ///
  /// Returns a list of localizations delegates containing this delegate along with
  /// GlobalMaterialLocalizations.delegate, GlobalCupertinoLocalizations.delegate,
  /// and GlobalWidgetsLocalizations.delegate.
  ///
  /// Additional delegates can be added by appending to this list in
  /// MaterialApp. This list does not have to be used at all if a custom list
  /// of delegates is preferred or required.
  static const List<LocalizationsDelegate<dynamic>> localizationsDelegates =
      <LocalizationsDelegate<dynamic>>[
    delegate,
    GlobalMaterialLocalizations.delegate,
    GlobalCupertinoLocalizations.delegate,
    GlobalWidgetsLocalizations.delegate,
  ];

  /// A list of this localizations delegate's supported locales.
  static const List<Locale> supportedLocales = <Locale>[
    Locale('bn'),
    Locale('en')
  ];

  /// No description provided for @appName.
  ///
  /// In en, this message translates to:
  /// **'MyLaws'**
  String get appName;

  /// No description provided for @appSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Bangladesh Legal Information & Document Preparation'**
  String get appSubtitle;

  /// No description provided for @homeGreeting.
  ///
  /// In en, this message translates to:
  /// **'Tell us what happened'**
  String get homeGreeting;

  /// No description provided for @homeSupporting.
  ///
  /// In en, this message translates to:
  /// **'Describe the situation in your own words.\nWe\'ll help you understand the next steps in simple terms.'**
  String get homeSupporting;

  /// No description provided for @composerHint.
  ///
  /// In en, this message translates to:
  /// **'Write your legal question or situation here...'**
  String get composerHint;

  /// No description provided for @send.
  ///
  /// In en, this message translates to:
  /// **'Send'**
  String get send;

  /// No description provided for @stop.
  ///
  /// In en, this message translates to:
  /// **'Stop'**
  String get stop;

  /// No description provided for @retry.
  ///
  /// In en, this message translates to:
  /// **'Retry'**
  String get retry;

  /// No description provided for @edit.
  ///
  /// In en, this message translates to:
  /// **'Edit'**
  String get edit;

  /// No description provided for @characterLimit.
  ///
  /// In en, this message translates to:
  /// **'{count} / {limit}'**
  String characterLimit(int count, int limit);

  /// No description provided for @signIn.
  ///
  /// In en, this message translates to:
  /// **'Sign In'**
  String get signIn;

  /// No description provided for @signUp.
  ///
  /// In en, this message translates to:
  /// **'Create Account'**
  String get signUp;

  /// No description provided for @signOut.
  ///
  /// In en, this message translates to:
  /// **'Sign Out'**
  String get signOut;

  /// No description provided for @continueWithGoogle.
  ///
  /// In en, this message translates to:
  /// **'Continue with Google'**
  String get continueWithGoogle;

  /// No description provided for @continueAsGuest.
  ///
  /// In en, this message translates to:
  /// **'Continue without an account'**
  String get continueAsGuest;

  /// No description provided for @guestNotice.
  ///
  /// In en, this message translates to:
  /// **'Guest mode: Online assistant is disabled. Installed legal sources, local drafts, and offline guidance work completely on your phone.'**
  String get guestNotice;

  /// No description provided for @email.
  ///
  /// In en, this message translates to:
  /// **'Email address'**
  String get email;

  /// No description provided for @password.
  ///
  /// In en, this message translates to:
  /// **'Password'**
  String get password;

  /// No description provided for @forgotPassword.
  ///
  /// In en, this message translates to:
  /// **'Forgot password?'**
  String get forgotPassword;

  /// No description provided for @account.
  ///
  /// In en, this message translates to:
  /// **'Account'**
  String get account;

  /// No description provided for @modeOnline.
  ///
  /// In en, this message translates to:
  /// **'Online Assistant'**
  String get modeOnline;

  /// No description provided for @modeOnlineGuided.
  ///
  /// In en, this message translates to:
  /// **'Online Guided'**
  String get modeOnlineGuided;

  /// No description provided for @modeOfflineInstalled.
  ///
  /// In en, this message translates to:
  /// **'Offline: Law Pack Installed'**
  String get modeOfflineInstalled;

  /// No description provided for @modeOfflineUnavailable.
  ///
  /// In en, this message translates to:
  /// **'Offline: Install Law Pack'**
  String get modeOfflineUnavailable;

  /// No description provided for @modeSample.
  ///
  /// In en, this message translates to:
  /// **'Sample Mode (Dev)'**
  String get modeSample;

  /// No description provided for @quotaRemaining.
  ///
  /// In en, this message translates to:
  /// **'{remaining} of {limit} questions left today'**
  String quotaRemaining(int remaining, int limit);

  /// No description provided for @quotaExhausted.
  ///
  /// In en, this message translates to:
  /// **'Today\'s online question limit is reached. Installed legal sources and drafts still work.'**
  String get quotaExhausted;

  /// No description provided for @quotaUnknown.
  ///
  /// In en, this message translates to:
  /// **'Quota: Unknown (Offline/Guest)'**
  String get quotaUnknown;

  /// No description provided for @sources.
  ///
  /// In en, this message translates to:
  /// **'Legal Sources'**
  String get sources;

  /// No description provided for @sourcesCount.
  ///
  /// In en, this message translates to:
  /// **'{count} sources cited'**
  String sourcesCount(int count);

  /// No description provided for @sourceVerified.
  ///
  /// In en, this message translates to:
  /// **'In Force'**
  String get sourceVerified;

  /// No description provided for @sourceMachineChecked.
  ///
  /// In en, this message translates to:
  /// **'Machine-checked, not reviewed by a lawyer'**
  String get sourceMachineChecked;

  /// No description provided for @viewOriginalLaw.
  ///
  /// In en, this message translates to:
  /// **'View original statutory section'**
  String get viewOriginalLaw;

  /// No description provided for @openOfficialLink.
  ///
  /// In en, this message translates to:
  /// **'Open official BDLaws portal'**
  String get openOfficialLink;

  /// No description provided for @checklist.
  ///
  /// In en, this message translates to:
  /// **'Action Checklist'**
  String get checklist;

  /// No description provided for @requiredDocuments.
  ///
  /// In en, this message translates to:
  /// **'Required Documents'**
  String get requiredDocuments;

  /// No description provided for @helpfulEvidence.
  ///
  /// In en, this message translates to:
  /// **'Helpful Evidence'**
  String get helpfulEvidence;

  /// No description provided for @undo.
  ///
  /// In en, this message translates to:
  /// **'Undo'**
  String get undo;

  /// No description provided for @stepRecheck.
  ///
  /// In en, this message translates to:
  /// **'Needs recheck after update'**
  String get stepRecheck;

  /// No description provided for @drafts.
  ///
  /// In en, this message translates to:
  /// **'Drafts'**
  String get drafts;

  /// No description provided for @prepareDraft.
  ///
  /// In en, this message translates to:
  /// **'Prepare Draft'**
  String get prepareDraft;

  /// No description provided for @draftNotice.
  ///
  /// In en, this message translates to:
  /// **'This is a preparation draft. It has not been filed or submitted to any authority.'**
  String get draftNotice;

  /// No description provided for @incompleteDraft.
  ///
  /// In en, this message translates to:
  /// **'Incomplete Draft · Details Needed'**
  String get incompleteDraft;

  /// No description provided for @readyDraft.
  ///
  /// In en, this message translates to:
  /// **'Draft Ready for Review & Export'**
  String get readyDraft;

  /// No description provided for @reviewCheckbox.
  ///
  /// In en, this message translates to:
  /// **'I have reviewed all facts, dates, and recipient details.'**
  String get reviewCheckbox;

  /// No description provided for @copyText.
  ///
  /// In en, this message translates to:
  /// **'Copy Text'**
  String get copyText;

  /// No description provided for @savePdf.
  ///
  /// In en, this message translates to:
  /// **'Save PDF'**
  String get savePdf;

  /// No description provided for @sharePdf.
  ///
  /// In en, this message translates to:
  /// **'Share PDF'**
  String get sharePdf;

  /// No description provided for @print.
  ///
  /// In en, this message translates to:
  /// **'Print'**
  String get print;

  /// No description provided for @downloads.
  ///
  /// In en, this message translates to:
  /// **'Downloads & Offline'**
  String get downloads;

  /// No description provided for @legalPack.
  ///
  /// In en, this message translates to:
  /// **'Statutory Law Pack'**
  String get legalPack;

  /// No description provided for @legalPackDesc.
  ///
  /// In en, this message translates to:
  /// **'Official statutory provisions for offline search and citation verification.'**
  String get legalPackDesc;

  /// No description provided for @localModel.
  ///
  /// In en, this message translates to:
  /// **'Offline AI Model (Optional)'**
  String get localModel;

  /// No description provided for @localModelDesc.
  ///
  /// In en, this message translates to:
  /// **'Runs on-device AI for legal guidance. Requires compatible 4GB+ RAM Android device.'**
  String get localModelDesc;

  /// No description provided for @installedVersion.
  ///
  /// In en, this message translates to:
  /// **'Installed: {version}'**
  String installedVersion(String version);

  /// No description provided for @checkForUpdates.
  ///
  /// In en, this message translates to:
  /// **'Check for Updates'**
  String get checkForUpdates;

  /// No description provided for @removePack.
  ///
  /// In en, this message translates to:
  /// **'Remove Pack'**
  String get removePack;

  /// No description provided for @settings.
  ///
  /// In en, this message translates to:
  /// **'Settings'**
  String get settings;

  /// No description provided for @appearance.
  ///
  /// In en, this message translates to:
  /// **'Appearance'**
  String get appearance;

  /// No description provided for @themeSystem.
  ///
  /// In en, this message translates to:
  /// **'System Default'**
  String get themeSystem;

  /// No description provided for @themeLight.
  ///
  /// In en, this message translates to:
  /// **'Light Theme'**
  String get themeLight;

  /// No description provided for @themeDark.
  ///
  /// In en, this message translates to:
  /// **'Dark Theme'**
  String get themeDark;

  /// No description provided for @language.
  ///
  /// In en, this message translates to:
  /// **'Language'**
  String get language;

  /// No description provided for @largerText.
  ///
  /// In en, this message translates to:
  /// **'Larger Text'**
  String get largerText;

  /// No description provided for @wifiOnly.
  ///
  /// In en, this message translates to:
  /// **'Download over Wi-Fi only'**
  String get wifiOnly;

  /// No description provided for @autoUpdate.
  ///
  /// In en, this message translates to:
  /// **'Auto-update public legal pack'**
  String get autoUpdate;

  /// No description provided for @preferOffline.
  ///
  /// In en, this message translates to:
  /// **'Prefer offline processing'**
  String get preferOffline;

  /// No description provided for @privacy.
  ///
  /// In en, this message translates to:
  /// **'Privacy & Data'**
  String get privacy;

  /// No description provided for @cloudProcessing.
  ///
  /// In en, this message translates to:
  /// **'Allow cloud AI processing'**
  String get cloudProcessing;

  /// No description provided for @cloudHistory.
  ///
  /// In en, this message translates to:
  /// **'Sync conversation history to cloud'**
  String get cloudHistory;

  /// No description provided for @hideContentSwitcher.
  ///
  /// In en, this message translates to:
  /// **'Hide content in app switcher'**
  String get hideContentSwitcher;

  /// No description provided for @deleteConversations.
  ///
  /// In en, this message translates to:
  /// **'Delete local conversations'**
  String get deleteConversations;

  /// No description provided for @deleteDrafts.
  ///
  /// In en, this message translates to:
  /// **'Delete local drafts'**
  String get deleteDrafts;

  /// No description provided for @deleteAllLocal.
  ///
  /// In en, this message translates to:
  /// **'Delete all local data'**
  String get deleteAllLocal;

  /// No description provided for @deleteCloudHistory.
  ///
  /// In en, this message translates to:
  /// **'Delete cloud history'**
  String get deleteCloudHistory;

  /// No description provided for @deleteAccount.
  ///
  /// In en, this message translates to:
  /// **'Delete account permanently'**
  String get deleteAccount;

  /// No description provided for @about.
  ///
  /// In en, this message translates to:
  /// **'About & Disclaimer'**
  String get about;

  /// No description provided for @disclaimerText.
  ///
  /// In en, this message translates to:
  /// **'MyLaws provides legal information and document preparation assistance. It is NOT a lawyer, NOT a law firm, and NOT a government authority. It never files or submits anything on your behalf.'**
  String get disclaimerText;

  /// No description provided for @licenses.
  ///
  /// In en, this message translates to:
  /// **'Open Source Licenses'**
  String get licenses;

  /// No description provided for @clarificationNeeded.
  ///
  /// In en, this message translates to:
  /// **'Clarification Needed'**
  String get clarificationNeeded;

  /// No description provided for @clarificationWhy.
  ///
  /// In en, this message translates to:
  /// **'Why we ask: {reason}'**
  String clarificationWhy(String reason);

  /// No description provided for @skip.
  ///
  /// In en, this message translates to:
  /// **'Skip'**
  String get skip;

  /// No description provided for @dontKnow.
  ///
  /// In en, this message translates to:
  /// **'I don\'t know'**
  String get dontKnow;

  /// No description provided for @supersededNotice.
  ///
  /// In en, this message translates to:
  /// **'Updated after your correction.'**
  String get supersededNotice;

  /// No description provided for @showPreviousGuidance.
  ///
  /// In en, this message translates to:
  /// **'Show previous guidance'**
  String get showPreviousGuidance;

  /// No description provided for @hidePreviousGuidance.
  ///
  /// In en, this message translates to:
  /// **'Hide previous guidance'**
  String get hidePreviousGuidance;

  /// No description provided for @noConnection.
  ///
  /// In en, this message translates to:
  /// **'No internet connection. Your message is saved.'**
  String get noConnection;

  /// No description provided for @serviceUnavailable.
  ///
  /// In en, this message translates to:
  /// **'Online help is currently unavailable. Please try again shortly.'**
  String get serviceUnavailable;

  /// No description provided for @insufficientSources.
  ///
  /// In en, this message translates to:
  /// **'We could not find enough reliable legal sources for this situation, so we will not guess.'**
  String get insufficientSources;

  /// No description provided for @unsupportedScope.
  ///
  /// In en, this message translates to:
  /// **'This inquiry falls outside the scope of Bangladesh statutory law.'**
  String get unsupportedScope;

  /// No description provided for @emergencyNotice.
  ///
  /// In en, this message translates to:
  /// **'Emergency detected. Please contact national emergency services immediately.'**
  String get emergencyNotice;

  /// Heading over the follow-up question chips under an offline answer
  ///
  /// In en, this message translates to:
  /// **'You can also ask'**
  String get guidedAlsoAsk;

  /// Screen-reader hint for the clarifying answer chips
  ///
  /// In en, this message translates to:
  /// **'Tap an answer'**
  String get guidedOptionsLabel;

  /// Shown when the answer could not be rewritten in Bangla (offline or service unavailable)
  ///
  /// In en, this message translates to:
  /// **'This answer could not be shown in Bangla right now. Check that you are online and signed in, then tap again.'**
  String get translateNeedsInternet;

  /// Shown when the answer could not be rewritten in English (offline or service unavailable)
  ///
  /// In en, this message translates to:
  /// **'This answer could not be shown in English right now. Check that you are online and signed in, then tap again.'**
  String get translateNeedsInternetToEnglish;

  /// Shown on the on-device model card in tester builds only
  ///
  /// In en, this message translates to:
  /// **'Beta model for phones with 4 GB+ RAM (faster with 6 GB or more). It runs only on your phone and is still being tested: every answer it writes is checked against the law pack, and if a check fails the rule-based answer is shown. Future updates will add a Lightweight model for more phones and a Pro model for the most capable ones. Please report anything wrong.'**
  String get modelTesterPreviewNotice;

  /// Shown while an answer is prepared
  ///
  /// In en, this message translates to:
  /// **'Preparing your answer…'**
  String get thinkingPreparing;

  /// Shown while an answer is prepared
  ///
  /// In en, this message translates to:
  /// **'Understanding your question'**
  String get thinkingStep1;

  /// Shown while an answer is prepared
  ///
  /// In en, this message translates to:
  /// **'Picking out the facts that matter'**
  String get thinkingStep1Desc;

  /// Shown while an answer is prepared
  ///
  /// In en, this message translates to:
  /// **'Finding the relevant law'**
  String get thinkingStep2;

  /// Shown while an answer is prepared
  ///
  /// In en, this message translates to:
  /// **'Searching the sections of Bangladesh law'**
  String get thinkingStep2Desc;

  /// Shown while an answer is prepared
  ///
  /// In en, this message translates to:
  /// **'Checking against the law'**
  String get thinkingStep3;

  /// Shown while an answer is prepared
  ///
  /// In en, this message translates to:
  /// **'Every section, deadline and penalty is checked against its source'**
  String get thinkingStep3Desc;

  /// Shown while an answer is prepared
  ///
  /// In en, this message translates to:
  /// **'Preparing your next steps'**
  String get thinkingStep4;

  /// Shown while an answer is prepared
  ///
  /// In en, this message translates to:
  /// **'Where to go and what to bring, in plain words'**
  String get thinkingStep4Desc;

  /// Shown while an answer is prepared
  ///
  /// In en, this message translates to:
  /// **'The answer is being checked against the law; this can take a few more seconds.'**
  String get thinkingSlow;

  /// Shown while an answer is prepared
  ///
  /// In en, this message translates to:
  /// **'Stop'**
  String get thinkingStop;

  /// Offline thinking stage title
  ///
  /// In en, this message translates to:
  /// **'Starting the AI on your phone'**
  String get thinkingOfflineLoading;

  /// Offline thinking stage detail
  ///
  /// In en, this message translates to:
  /// **'Loading the model into memory. This happens once per app start.'**
  String get thinkingOfflineLoadingDesc;

  /// Offline thinking stage title
  ///
  /// In en, this message translates to:
  /// **'Searching the law pack on your phone'**
  String get thinkingOfflineSearching;

  /// Offline thinking stage detail
  ///
  /// In en, this message translates to:
  /// **'Finding the sections that fit your situation, without internet.'**
  String get thinkingOfflineSearchingDesc;

  /// Offline thinking stage title
  ///
  /// In en, this message translates to:
  /// **'The AI on your phone is writing'**
  String get thinkingOfflineWriting;

  /// Offline thinking stage detail
  ///
  /// In en, this message translates to:
  /// **'It explains the law in plain words, then every number is checked. Up to 1 minute.'**
  String get thinkingOfflineWritingDesc;

  /// Seconds the answer has been running
  ///
  /// In en, this message translates to:
  /// **'{seconds} s'**
  String thinkingSeconds(String seconds);

  /// Chat message action
  ///
  /// In en, this message translates to:
  /// **'Copy'**
  String get messageCopy;

  /// Chat message action
  ///
  /// In en, this message translates to:
  /// **'Edit'**
  String get messageEdit;

  /// Chat message action
  ///
  /// In en, this message translates to:
  /// **'Copied'**
  String get messageCopied;

  /// Chat message action
  ///
  /// In en, this message translates to:
  /// **'Cancel'**
  String get messageEditCancel;

  /// Chat message action
  ///
  /// In en, this message translates to:
  /// **'Send'**
  String get messageEditSend;

  /// Chat message action
  ///
  /// In en, this message translates to:
  /// **'Edit your question'**
  String get messageEditHint;

  /// Chat message action
  ///
  /// In en, this message translates to:
  /// **'The answers after this question will be replaced.'**
  String get messageEditNote;

  /// No description provided for @dateToday.
  ///
  /// In en, this message translates to:
  /// **'Today'**
  String get dateToday;

  /// No description provided for @dateYesterday.
  ///
  /// In en, this message translates to:
  /// **'Yesterday'**
  String get dateYesterday;

  /// No description provided for @cancel.
  ///
  /// In en, this message translates to:
  /// **'Cancel'**
  String get cancel;

  /// No description provided for @navNewConversation.
  ///
  /// In en, this message translates to:
  /// **'New conversation'**
  String get navNewConversation;

  /// No description provided for @navSavedConversations.
  ///
  /// In en, this message translates to:
  /// **'Saved conversations'**
  String get navSavedConversations;

  /// No description provided for @navDrafts.
  ///
  /// In en, this message translates to:
  /// **'Drafts & applications'**
  String get navDrafts;

  /// No description provided for @navLaws.
  ///
  /// In en, this message translates to:
  /// **'Laws & sections'**
  String get navLaws;

  /// No description provided for @navOffline.
  ///
  /// In en, this message translates to:
  /// **'Offline & updates'**
  String get navOffline;

  /// No description provided for @navSettings.
  ///
  /// In en, this message translates to:
  /// **'Settings'**
  String get navSettings;

  /// No description provided for @navAbout.
  ///
  /// In en, this message translates to:
  /// **'About MyLaws'**
  String get navAbout;

  /// No description provided for @urgentHelp.
  ///
  /// In en, this message translates to:
  /// **'Need help right now?'**
  String get urgentHelp;

  /// No description provided for @callLabel.
  ///
  /// In en, this message translates to:
  /// **'Call {name}, {number}'**
  String callLabel(String name, String number);

  /// No description provided for @dialFailed.
  ///
  /// In en, this message translates to:
  /// **'The phone app could not be opened. Please dial {number} yourself.'**
  String dialFailed(String number);

  /// No description provided for @linkFailed.
  ///
  /// In en, this message translates to:
  /// **'The page could not be opened: {url}'**
  String linkFailed(String url);

  /// No description provided for @aboutIntro.
  ///
  /// In en, this message translates to:
  /// **'Write what happened. MyLaws finds the law that fits, explains the next steps and helps you write the application.'**
  String get aboutIntro;

  /// No description provided for @aboutVersion.
  ///
  /// In en, this message translates to:
  /// **'Version {version}'**
  String aboutVersion(String version);

  /// No description provided for @aboutHelplines.
  ///
  /// In en, this message translates to:
  /// **'Helplines'**
  String get aboutHelplines;

  /// No description provided for @aboutLawCounts.
  ///
  /// In en, this message translates to:
  /// **'{sections} sections from {acts} Acts, from bdlaws.minlaw.gov.bd'**
  String aboutLawCounts(String sections, String acts);

  /// No description provided for @aboutMore.
  ///
  /// In en, this message translates to:
  /// **'On the website'**
  String get aboutMore;

  /// No description provided for @aboutWebsite.
  ///
  /// In en, this message translates to:
  /// **'MyLaws website'**
  String get aboutWebsite;

  /// No description provided for @aboutPrivacyPolicy.
  ///
  /// In en, this message translates to:
  /// **'Privacy policy'**
  String get aboutPrivacyPolicy;

  /// No description provided for @aboutTerms.
  ///
  /// In en, this message translates to:
  /// **'Terms of use'**
  String get aboutTerms;

  /// No description provided for @aboutLicenses.
  ///
  /// In en, this message translates to:
  /// **'Licences'**
  String get aboutLicenses;

  /// No description provided for @settingsAccount.
  ///
  /// In en, this message translates to:
  /// **'Account'**
  String get settingsAccount;

  /// No description provided for @settingsGuest.
  ///
  /// In en, this message translates to:
  /// **'Using MyLaws as a guest'**
  String get settingsGuest;

  /// No description provided for @settingsGuestBody.
  ///
  /// In en, this message translates to:
  /// **'Sign in to get online answers.'**
  String get settingsGuestBody;

  /// No description provided for @settingsSignIn.
  ///
  /// In en, this message translates to:
  /// **'Sign in'**
  String get settingsSignIn;

  /// No description provided for @settingsSignOut.
  ///
  /// In en, this message translates to:
  /// **'Sign out'**
  String get settingsSignOut;

  /// No description provided for @settingsSignOutTitle.
  ///
  /// In en, this message translates to:
  /// **'Sign out?'**
  String get settingsSignOutTitle;

  /// No description provided for @settingsSignOutBody.
  ///
  /// In en, this message translates to:
  /// **'Conversations and drafts saved on this phone stay here.'**
  String get settingsSignOutBody;

  /// No description provided for @settingsAppearance.
  ///
  /// In en, this message translates to:
  /// **'Appearance'**
  String get settingsAppearance;

  /// No description provided for @settingsTheme.
  ///
  /// In en, this message translates to:
  /// **'Theme'**
  String get settingsTheme;

  /// No description provided for @settingsThemeSystem.
  ///
  /// In en, this message translates to:
  /// **'Phone'**
  String get settingsThemeSystem;

  /// No description provided for @settingsThemeLight.
  ///
  /// In en, this message translates to:
  /// **'Light'**
  String get settingsThemeLight;

  /// No description provided for @settingsThemeDark.
  ///
  /// In en, this message translates to:
  /// **'Dark'**
  String get settingsThemeDark;

  /// No description provided for @settingsLargerText.
  ///
  /// In en, this message translates to:
  /// **'Larger text'**
  String get settingsLargerText;

  /// No description provided for @settingsLargerTextBody.
  ///
  /// In en, this message translates to:
  /// **'Makes all text in the app bigger'**
  String get settingsLargerTextBody;

  /// No description provided for @settingsLanguage.
  ///
  /// In en, this message translates to:
  /// **'Language'**
  String get settingsLanguage;

  /// No description provided for @settingsAppLanguage.
  ///
  /// In en, this message translates to:
  /// **'App language'**
  String get settingsAppLanguage;

  /// No description provided for @settingsBanglaDigits.
  ///
  /// In en, this message translates to:
  /// **'Bangla digits in Bangla answers'**
  String get settingsBanglaDigits;

  /// No description provided for @settingsBanglaDigitsBody.
  ///
  /// In en, this message translates to:
  /// **'Shows ১২৩ instead of 123'**
  String get settingsBanglaDigitsBody;

  /// No description provided for @settingsOffline.
  ///
  /// In en, this message translates to:
  /// **'Offline'**
  String get settingsOffline;

  /// No description provided for @settingsPreferOffline.
  ///
  /// In en, this message translates to:
  /// **'Always answer offline'**
  String get settingsPreferOffline;

  /// No description provided for @settingsPreferOfflineBody.
  ///
  /// In en, this message translates to:
  /// **'Uses only the law on this phone, even when you have internet'**
  String get settingsPreferOfflineBody;

  /// No description provided for @settingsOfflineLink.
  ///
  /// In en, this message translates to:
  /// **'Offline & updates'**
  String get settingsOfflineLink;

  /// No description provided for @settingsOfflineLinkBody.
  ///
  /// In en, this message translates to:
  /// **'Law data updates and answers kept on your phone'**
  String get settingsOfflineLinkBody;

  /// No description provided for @settingsPrivacy.
  ///
  /// In en, this message translates to:
  /// **'Privacy and data'**
  String get settingsPrivacy;

  /// No description provided for @settingsCloudHistory.
  ///
  /// In en, this message translates to:
  /// **'Keep my questions in my account'**
  String get settingsCloudHistory;

  /// No description provided for @settingsCloudHistoryBody.
  ///
  /// In en, this message translates to:
  /// **'Deleted after 90 days. When off, questions count toward the daily limit but are not stored.'**
  String get settingsCloudHistoryBody;

  /// No description provided for @settingsCloudHistoryOffBody.
  ///
  /// In en, this message translates to:
  /// **'Off — saved on this phone only. Online questions count toward your daily limit, not stored on our server.'**
  String get settingsCloudHistoryOffBody;

  /// No description provided for @settingsCloudHistoryOnBody.
  ///
  /// In en, this message translates to:
  /// **'On — online questions are also kept in your account for 90 days. Turn off anytime.'**
  String get settingsCloudHistoryOnBody;

  /// No description provided for @settingsCloudHistoryTurnedOn.
  ///
  /// In en, this message translates to:
  /// **'Account history is on (kept for 90 days).'**
  String get settingsCloudHistoryTurnedOn;

  /// No description provided for @settingsCloudHistoryTurnedOff.
  ///
  /// In en, this message translates to:
  /// **'Account history is off — new questions stay on this phone only.'**
  String get settingsCloudHistoryTurnedOff;

  /// No description provided for @settingsPrivacyFooterSignedIn.
  ///
  /// In en, this message translates to:
  /// **'Saved conversations and drafts always stay on this phone. This switch only applies to future online questions.'**
  String get settingsPrivacyFooterSignedIn;

  /// No description provided for @settingsPrivacyFooterGuest.
  ///
  /// In en, this message translates to:
  /// **'Your conversations and drafts stay on this phone only. Sign in to manage account history.'**
  String get settingsPrivacyFooterGuest;

  /// No description provided for @conversationsCloudOffTitle.
  ///
  /// In en, this message translates to:
  /// **'Saved on this phone only'**
  String get conversationsCloudOffTitle;

  /// No description provided for @conversationsCloudOffBody.
  ///
  /// In en, this message translates to:
  /// **'Account history is off. Turn on to also keep online questions in your account (90 days).'**
  String get conversationsCloudOffBody;

  /// No description provided for @conversationsCloudOnTitle.
  ///
  /// In en, this message translates to:
  /// **'Also saved in your account'**
  String get conversationsCloudOnTitle;

  /// No description provided for @conversationsCloudOnBody.
  ///
  /// In en, this message translates to:
  /// **'Online questions are kept in your account for 90 days. Turn off to keep them on this phone only.'**
  String get conversationsCloudOnBody;

  /// No description provided for @settingsDeleteConversations.
  ///
  /// In en, this message translates to:
  /// **'Delete saved conversations'**
  String get settingsDeleteConversations;

  /// No description provided for @settingsDeleteConversationsConfirm.
  ///
  /// In en, this message translates to:
  /// **'Saved conversations on this phone: {count}. They will be deleted, and this cannot be undone.'**
  String settingsDeleteConversationsConfirm(String count);

  /// No description provided for @settingsDeleteConversationsTitle.
  ///
  /// In en, this message translates to:
  /// **'Delete saved conversations?'**
  String get settingsDeleteConversationsTitle;

  /// No description provided for @settingsConversationsDeleted.
  ///
  /// In en, this message translates to:
  /// **'Saved conversations deleted'**
  String get settingsConversationsDeleted;

  /// No description provided for @settingsNoConversations.
  ///
  /// In en, this message translates to:
  /// **'There are no saved conversations on this phone.'**
  String get settingsNoConversations;

  /// No description provided for @settingsDeleteDrafts.
  ///
  /// In en, this message translates to:
  /// **'Delete saved drafts'**
  String get settingsDeleteDrafts;

  /// No description provided for @settingsDeleteDraftsTitle.
  ///
  /// In en, this message translates to:
  /// **'Delete saved drafts?'**
  String get settingsDeleteDraftsTitle;

  /// No description provided for @settingsDeleteDraftsConfirm.
  ///
  /// In en, this message translates to:
  /// **'Saved drafts on this phone: {count}. They will be deleted, and this cannot be undone.'**
  String settingsDeleteDraftsConfirm(String count);

  /// No description provided for @settingsDraftsDeleted.
  ///
  /// In en, this message translates to:
  /// **'Saved drafts deleted'**
  String get settingsDraftsDeleted;

  /// No description provided for @settingsNoDrafts.
  ///
  /// In en, this message translates to:
  /// **'There are no saved drafts on this phone.'**
  String get settingsNoDrafts;

  /// No description provided for @settingsDeleteFailed.
  ///
  /// In en, this message translates to:
  /// **'Could not delete. Please try again.'**
  String get settingsDeleteFailed;

  /// No description provided for @settingsDelete.
  ///
  /// In en, this message translates to:
  /// **'Delete'**
  String get settingsDelete;

  /// No description provided for @settingsDeleteAccount.
  ///
  /// In en, this message translates to:
  /// **'Delete account'**
  String get settingsDeleteAccount;

  /// No description provided for @settingsDeleteAccountBody.
  ///
  /// In en, this message translates to:
  /// **'Your account, its history and everything saved on this phone'**
  String get settingsDeleteAccountBody;

  /// No description provided for @conversationsSearch.
  ///
  /// In en, this message translates to:
  /// **'Search conversations...'**
  String get conversationsSearch;

  /// No description provided for @conversationsMessages.
  ///
  /// In en, this message translates to:
  /// **'{count} messages'**
  String conversationsMessages(String count);

  /// No description provided for @clearSearch.
  ///
  /// In en, this message translates to:
  /// **'Clear search'**
  String get clearSearch;

  /// No description provided for @draftsTemplates.
  ///
  /// In en, this message translates to:
  /// **'Templates'**
  String get draftsTemplates;

  /// No description provided for @draftsSaved.
  ///
  /// In en, this message translates to:
  /// **'Saved'**
  String get draftsSaved;

  /// No description provided for @draftsIntro.
  ///
  /// In en, this message translates to:
  /// **'Choose one, fill in your details, then save or print it as an A4 PDF.'**
  String get draftsIntro;

  /// No description provided for @draftsAll.
  ///
  /// In en, this message translates to:
  /// **'All'**
  String get draftsAll;

  /// No description provided for @draftsCourt.
  ///
  /// In en, this message translates to:
  /// **'Court'**
  String get draftsCourt;

  /// No description provided for @draftsLand.
  ///
  /// In en, this message translates to:
  /// **'Land'**
  String get draftsLand;

  /// No description provided for @draftsNotice.
  ///
  /// In en, this message translates to:
  /// **'Legal notice'**
  String get draftsNotice;

  /// No description provided for @draftsWorkConsumer.
  ///
  /// In en, this message translates to:
  /// **'Work & consumer'**
  String get draftsWorkConsumer;

  /// No description provided for @draftsPolice.
  ///
  /// In en, this message translates to:
  /// **'Police'**
  String get draftsPolice;

  /// No description provided for @draftsIdentity.
  ///
  /// In en, this message translates to:
  /// **'Certificates & ID'**
  String get draftsIdentity;

  /// No description provided for @draftsGoesTo.
  ///
  /// In en, this message translates to:
  /// **'Goes to: {office}'**
  String draftsGoesTo(String office);

  /// No description provided for @draftsEmptyTitle.
  ///
  /// In en, this message translates to:
  /// **'No saved drafts yet'**
  String get draftsEmptyTitle;

  /// No description provided for @draftsEmptyBody.
  ///
  /// In en, this message translates to:
  /// **'Drafts you save are kept on this phone. Start from a template.'**
  String get draftsEmptyBody;

  /// No description provided for @draftsBrowse.
  ///
  /// In en, this message translates to:
  /// **'Choose a template'**
  String get draftsBrowse;

  /// No description provided for @draftsLoadFailed.
  ///
  /// In en, this message translates to:
  /// **'Your drafts could not be opened. Please try again.'**
  String get draftsLoadFailed;

  /// No description provided for @draftsReviewed.
  ///
  /// In en, this message translates to:
  /// **'Reviewed'**
  String get draftsReviewed;

  /// No description provided for @draftsInProgress.
  ///
  /// In en, this message translates to:
  /// **'In progress'**
  String get draftsInProgress;

  /// No description provided for @lawsSearch.
  ///
  /// In en, this message translates to:
  /// **'Search a section, Act or topic...'**
  String get lawsSearch;

  /// No description provided for @lawsResults.
  ///
  /// In en, this message translates to:
  /// **'{count} sections'**
  String lawsResults(String count);

  /// No description provided for @lawsBestMatches.
  ///
  /// In en, this message translates to:
  /// **'{count} best matches'**
  String lawsBestMatches(String count);

  /// No description provided for @lawsAll.
  ///
  /// In en, this message translates to:
  /// **'All'**
  String get lawsAll;

  /// No description provided for @lawsWork.
  ///
  /// In en, this message translates to:
  /// **'Work'**
  String get lawsWork;

  /// No description provided for @lawsCriminal.
  ///
  /// In en, this message translates to:
  /// **'Criminal'**
  String get lawsCriminal;

  /// No description provided for @lawsConsumer.
  ///
  /// In en, this message translates to:
  /// **'Consumer'**
  String get lawsConsumer;

  /// No description provided for @lawsCyber.
  ///
  /// In en, this message translates to:
  /// **'Cyber'**
  String get lawsCyber;

  /// No description provided for @lawsLand.
  ///
  /// In en, this message translates to:
  /// **'Land'**
  String get lawsLand;

  /// No description provided for @lawsFamily.
  ///
  /// In en, this message translates to:
  /// **'Family'**
  String get lawsFamily;

  /// No description provided for @lawsRights.
  ///
  /// In en, this message translates to:
  /// **'Rights'**
  String get lawsRights;

  /// No description provided for @lawsEmptyTitle.
  ///
  /// In en, this message translates to:
  /// **'No sections found'**
  String get lawsEmptyTitle;

  /// No description provided for @lawsEmptyBody.
  ///
  /// In en, this message translates to:
  /// **'Try a simpler word, or choose another topic.'**
  String get lawsEmptyBody;

  /// No description provided for @offlineReady.
  ///
  /// In en, this message translates to:
  /// **'Ready to use without internet'**
  String get offlineReady;

  /// No description provided for @offlineReading.
  ///
  /// In en, this message translates to:
  /// **'Reading the law data...'**
  String get offlineReading;

  /// No description provided for @offlineProblem.
  ///
  /// In en, this message translates to:
  /// **'The law data could not be read'**
  String get offlineProblem;

  /// No description provided for @offlineReadyBody.
  ///
  /// In en, this message translates to:
  /// **'You can read laws, get basic answers and write drafts offline.'**
  String get offlineReadyBody;

  /// No description provided for @offlineProblemBody.
  ///
  /// In en, this message translates to:
  /// **'Please install the app again.'**
  String get offlineProblemBody;

  /// No description provided for @aboutDisclaimer.
  ///
  /// In en, this message translates to:
  /// **'This is not a lawyer\'s advice or a government service. Talk to a lawyer before you take legal action.'**
  String get aboutDisclaimer;

  /// No description provided for @aboutLegalHelp.
  ///
  /// In en, this message translates to:
  /// **'Lawyers and legal help'**
  String get aboutLegalHelp;

  /// No description provided for @draftDiscardTitle.
  ///
  /// In en, this message translates to:
  /// **'Discard changes to this draft?'**
  String get draftDiscardTitle;

  /// No description provided for @draftDiscardBody.
  ///
  /// In en, this message translates to:
  /// **'If you go back without saving, your changes will be lost.'**
  String get draftDiscardBody;

  /// No description provided for @draftDiscardConfirm.
  ///
  /// In en, this message translates to:
  /// **'Discard changes'**
  String get draftDiscardConfirm;

  /// No description provided for @draftDiscardCancel.
  ///
  /// In en, this message translates to:
  /// **'Keep editing'**
  String get draftDiscardCancel;

  /// No description provided for @modeLabel.
  ///
  /// In en, this message translates to:
  /// **'How you want help'**
  String get modeLabel;

  /// No description provided for @modeChat.
  ///
  /// In en, this message translates to:
  /// **'Chat'**
  String get modeChat;

  /// No description provided for @modeAgent.
  ///
  /// In en, this message translates to:
  /// **'Agent'**
  String get modeAgent;

  /// No description provided for @agentTitle.
  ///
  /// In en, this message translates to:
  /// **'Tell me what happened'**
  String get agentTitle;

  /// No description provided for @agentIntro.
  ///
  /// In en, this message translates to:
  /// **'Say it in your own words. I find the law and put your papers and application in order.'**
  String get agentIntro;

  /// No description provided for @agentCaution.
  ///
  /// In en, this message translates to:
  /// **'The agent is not a lawyer and can be wrong. Never say an NID number, PIN or password.'**
  String get agentCaution;

  /// No description provided for @agentHint.
  ///
  /// In en, this message translates to:
  /// **'Or write it here'**
  String get agentHint;

  /// No description provided for @agentHintNext.
  ///
  /// In en, this message translates to:
  /// **'Write, or press the mic and talk'**
  String get agentHintNext;

  /// No description provided for @agentNew.
  ///
  /// In en, this message translates to:
  /// **'Start again'**
  String get agentNew;

  /// No description provided for @agentSignInTitle.
  ///
  /// In en, this message translates to:
  /// **'Sign in to use the agent'**
  String get agentSignInTitle;

  /// No description provided for @agentSignInBody.
  ///
  /// In en, this message translates to:
  /// **'Without signing in you can still ask in Chat, even with no internet.'**
  String get agentSignInBody;

  /// No description provided for @agentSignIn.
  ///
  /// In en, this message translates to:
  /// **'Sign in'**
  String get agentSignIn;

  /// No description provided for @agentUseChat.
  ///
  /// In en, this message translates to:
  /// **'Go to Chat'**
  String get agentUseChat;

  /// No description provided for @agentRetry.
  ///
  /// In en, this message translates to:
  /// **'Try again'**
  String get agentRetry;

  /// No description provided for @agentClose.
  ///
  /// In en, this message translates to:
  /// **'Close'**
  String get agentClose;

  /// No description provided for @workSearching.
  ///
  /// In en, this message translates to:
  /// **'Looking for the law'**
  String get workSearching;

  /// No description provided for @workFound.
  ///
  /// In en, this message translates to:
  /// **'Sections found: {count}'**
  String workFound(String count);

  /// No description provided for @workNotFound.
  ///
  /// In en, this message translates to:
  /// **'No matching section found'**
  String get workNotFound;

  /// No description provided for @workSearchFailed.
  ///
  /// In en, this message translates to:
  /// **'The law search did not work'**
  String get workSearchFailed;

  /// No description provided for @workThinking.
  ///
  /// In en, this message translates to:
  /// **'Thinking'**
  String get workThinking;

  /// No description provided for @workReading.
  ///
  /// In en, this message translates to:
  /// **'Reading the sections and writing'**
  String get workReading;

  /// No description provided for @workFields.
  ///
  /// In en, this message translates to:
  /// **'Checked what the application needs'**
  String get workFields;

  /// No description provided for @workApplication.
  ///
  /// In en, this message translates to:
  /// **'Application prepared: {name}'**
  String workApplication(String name);

  /// No description provided for @workRecheck.
  ///
  /// In en, this message translates to:
  /// **'Checking against the sources and writing again'**
  String get workRecheck;

  /// No description provided for @workRechecked.
  ///
  /// In en, this message translates to:
  /// **'Checked against the sources and written again'**
  String get workRechecked;

  /// No description provided for @workFolded.
  ///
  /// In en, this message translates to:
  /// **'Written from the law. Sections read: {count}'**
  String workFolded(String count);

  /// No description provided for @workFoldedPlain.
  ///
  /// In en, this message translates to:
  /// **'What I did'**
  String get workFoldedPlain;

  /// No description provided for @workMoreLaws.
  ///
  /// In en, this message translates to:
  /// **'{count} more'**
  String workMoreLaws(String count);

  /// No description provided for @agentBasis.
  ///
  /// In en, this message translates to:
  /// **'Based on'**
  String get agentBasis;

  /// No description provided for @agentDoubt.
  ///
  /// In en, this message translates to:
  /// **'We could not match these in our law library. Check them before you use them:'**
  String get agentDoubt;

  /// No description provided for @agentUrgentDanger.
  ///
  /// In en, this message translates to:
  /// **'If you or anyone else is in danger right now, call 999. Move to a safe place if you can.'**
  String get agentUrgentDanger;

  /// No description provided for @agentUrgentSelfHarm.
  ///
  /// In en, this message translates to:
  /// **'I am really sorry you are going through this. If you are thinking of harming yourself, call 999 now, or ask someone you trust to stay with you. You are not alone.'**
  String get agentUrgentSelfHarm;

  /// No description provided for @agentCall.
  ///
  /// In en, this message translates to:
  /// **'Call {number}'**
  String agentCall(String number);

  /// No description provided for @agentProblemStopped.
  ///
  /// In en, this message translates to:
  /// **'Stopped.'**
  String get agentProblemStopped;

  /// No description provided for @agentProblemOffline.
  ///
  /// In en, this message translates to:
  /// **'Could not reach the server. Check that you are online and try again. Chat also answers offline.'**
  String get agentProblemOffline;

  /// No description provided for @agentProblemLimit.
  ///
  /// In en, this message translates to:
  /// **'You have reached today’s limit for the agent. Come back tomorrow, or ask in Chat now.'**
  String get agentProblemLimit;

  /// No description provided for @agentProblemBusy.
  ///
  /// In en, this message translates to:
  /// **'Too many tries in a short time. Try again in a minute.'**
  String get agentProblemBusy;

  /// No description provided for @agentProblemSession.
  ///
  /// In en, this message translates to:
  /// **'Your sign-in has expired. Please sign in again.'**
  String get agentProblemSession;

  /// No description provided for @agentProblemOff.
  ///
  /// In en, this message translates to:
  /// **'The agent is not switched on now. You can ask in Chat.'**
  String get agentProblemOff;

  /// No description provided for @agentProblemNoAnswer.
  ///
  /// In en, this message translates to:
  /// **'The answer did not come through. Try again in a moment.'**
  String get agentProblemNoAnswer;

  /// No description provided for @caseFile.
  ///
  /// In en, this message translates to:
  /// **'Case file'**
  String get caseFile;

  /// No description provided for @caseWriting.
  ///
  /// In en, this message translates to:
  /// **'Writing in the file'**
  String get caseWriting;

  /// No description provided for @caseCount.
  ///
  /// In en, this message translates to:
  /// **'Items written: {count}'**
  String caseCount(String count);

  /// No description provided for @caseMissing.
  ///
  /// In en, this message translates to:
  /// **'Details still needed: {count}'**
  String caseMissing(String count);

  /// No description provided for @caseReady.
  ///
  /// In en, this message translates to:
  /// **'The application is ready to read'**
  String get caseReady;

  /// No description provided for @stageStory.
  ///
  /// In en, this message translates to:
  /// **'Your story'**
  String get stageStory;

  /// No description provided for @stageLaw.
  ///
  /// In en, this message translates to:
  /// **'Law'**
  String get stageLaw;

  /// No description provided for @stagePapers.
  ///
  /// In en, this message translates to:
  /// **'Papers'**
  String get stagePapers;

  /// No description provided for @stageApplication.
  ///
  /// In en, this message translates to:
  /// **'Application'**
  String get stageApplication;

  /// No description provided for @stageDone.
  ///
  /// In en, this message translates to:
  /// **'done'**
  String get stageDone;

  /// No description provided for @caseSteps.
  ///
  /// In en, this message translates to:
  /// **'What to do next'**
  String get caseSteps;

  /// No description provided for @caseOfficial.
  ///
  /// In en, this message translates to:
  /// **'The official way: {title}'**
  String caseOfficial(String title);

  /// No description provided for @caseFeeFree.
  ///
  /// In en, this message translates to:
  /// **'free'**
  String get caseFeeFree;

  /// No description provided for @caseFeeTaka.
  ///
  /// In en, this message translates to:
  /// **'{amount} taka'**
  String caseFeeTaka(String amount);

  /// No description provided for @caseChecked.
  ///
  /// In en, this message translates to:
  /// **'Checked on {date}. Ask the office before you apply.'**
  String caseChecked(String date);

  /// No description provided for @caseDates.
  ///
  /// In en, this message translates to:
  /// **'Dates'**
  String get caseDates;

  /// No description provided for @casePapers.
  ///
  /// In en, this message translates to:
  /// **'Papers'**
  String get casePapers;

  /// No description provided for @casePapersHint.
  ///
  /// In en, this message translates to:
  /// **'Tap the ones you have.'**
  String get casePapersHint;

  /// No description provided for @casePaperHave.
  ///
  /// In en, this message translates to:
  /// **'have it'**
  String get casePaperHave;

  /// No description provided for @casePaperNeed.
  ///
  /// In en, this message translates to:
  /// **'still needed'**
  String get casePaperNeed;

  /// No description provided for @caseFacts.
  ///
  /// In en, this message translates to:
  /// **'What happened'**
  String get caseFacts;

  /// No description provided for @caseFactsHint.
  ///
  /// In en, this message translates to:
  /// **'Tap a line to correct it.'**
  String get caseFactsHint;

  /// No description provided for @caseLaws.
  ///
  /// In en, this message translates to:
  /// **'Laws that apply'**
  String get caseLaws;

  /// No description provided for @caseSave.
  ///
  /// In en, this message translates to:
  /// **'Save'**
  String get caseSave;

  /// No description provided for @caseRemove.
  ///
  /// In en, this message translates to:
  /// **'Remove'**
  String get caseRemove;

  /// No description provided for @caseCopy.
  ///
  /// In en, this message translates to:
  /// **'Copy'**
  String get caseCopy;

  /// No description provided for @caseCopied.
  ///
  /// In en, this message translates to:
  /// **'Copied'**
  String get caseCopied;

  /// No description provided for @caseDelete.
  ///
  /// In en, this message translates to:
  /// **'Delete everything'**
  String get caseDelete;

  /// No description provided for @caseDeleteTitle.
  ///
  /// In en, this message translates to:
  /// **'Delete the talk and the case file?'**
  String get caseDeleteTitle;

  /// No description provided for @caseDeleteBody.
  ///
  /// In en, this message translates to:
  /// **'This cannot be undone.'**
  String get caseDeleteBody;

  /// No description provided for @caseKept.
  ///
  /// In en, this message translates to:
  /// **'This talk and file stay only while the app is open. Copy them if you need them later.'**
  String get caseKept;

  /// No description provided for @caseCopyNote.
  ///
  /// In en, this message translates to:
  /// **'Prepared in a talk with the MyLaws agent. Check every detail before you use it.'**
  String get caseCopyNote;

  /// No description provided for @applicationProgress.
  ///
  /// In en, this message translates to:
  /// **'{filled} of {total} details filled in'**
  String applicationProgress(String filled, String total);

  /// No description provided for @applicationFull.
  ///
  /// In en, this message translates to:
  /// **'All details are in. Read and check it before you submit it.'**
  String get applicationFull;

  /// No description provided for @applicationPut.
  ///
  /// In en, this message translates to:
  /// **'Add'**
  String get applicationPut;

  /// No description provided for @applicationNext.
  ///
  /// In en, this message translates to:
  /// **'Show the next one'**
  String get applicationNext;

  /// No description provided for @applicationPrivate.
  ///
  /// In en, this message translates to:
  /// **'What you write here stays on this phone.'**
  String get applicationPrivate;

  /// No description provided for @applicationOpen.
  ///
  /// In en, this message translates to:
  /// **'Open and read it'**
  String get applicationOpen;

  /// No description provided for @homeQuotaTitle.
  ///
  /// In en, this message translates to:
  /// **'You have used today’s {limit} questions'**
  String homeQuotaTitle(String limit);

  /// No description provided for @agentTalk.
  ///
  /// In en, this message translates to:
  /// **'Talk now'**
  String get agentTalk;

  /// No description provided for @agentPrivacy.
  ///
  /// In en, this message translates to:
  /// **'Where do my words go?'**
  String get agentPrivacy;

  /// No description provided for @agentPrivacyBody.
  ///
  /// In en, this message translates to:
  /// **'When you speak, your words go to Google to make the answer. When you write, they go to our AI service. A photo of a paper goes to Meta’s AI service to be read; MyLaws does not keep it. MyLaws does not keep a recording of your voice, and none is saved on this phone. The talk and the case file are gone when you close the app.'**
  String get agentPrivacyBody;

  /// No description provided for @voiceConnecting.
  ///
  /// In en, this message translates to:
  /// **'Connecting'**
  String get voiceConnecting;

  /// No description provided for @voiceListening.
  ///
  /// In en, this message translates to:
  /// **'Listening, go ahead'**
  String get voiceListening;

  /// No description provided for @voiceThinking.
  ///
  /// In en, this message translates to:
  /// **'Thinking'**
  String get voiceThinking;

  /// No description provided for @voiceSearching.
  ///
  /// In en, this message translates to:
  /// **'Looking for the law'**
  String get voiceSearching;

  /// No description provided for @voiceSpeaking.
  ///
  /// In en, this message translates to:
  /// **'Speaking. You can cut in'**
  String get voiceSpeaking;

  /// No description provided for @voiceQuiet.
  ///
  /// In en, this message translates to:
  /// **'The mic is off'**
  String get voiceQuiet;

  /// No description provided for @voiceReconnecting.
  ///
  /// In en, this message translates to:
  /// **'The line dropped, connecting again'**
  String get voiceReconnecting;

  /// No description provided for @voiceSilent.
  ///
  /// In en, this message translates to:
  /// **'No sound is coming from the mic'**
  String get voiceSilent;

  /// No description provided for @voiceUnheard.
  ///
  /// In en, this message translates to:
  /// **'I did not catch that, please say it again'**
  String get voiceUnheard;

  /// No description provided for @voiceWrite.
  ///
  /// In en, this message translates to:
  /// **'Write'**
  String get voiceWrite;

  /// No description provided for @voiceMicOff.
  ///
  /// In en, this message translates to:
  /// **'Turn mic off'**
  String get voiceMicOff;

  /// No description provided for @voiceMicOn.
  ///
  /// In en, this message translates to:
  /// **'Turn mic on'**
  String get voiceMicOn;

  /// No description provided for @voiceEnd.
  ///
  /// In en, this message translates to:
  /// **'End'**
  String get voiceEnd;

  /// No description provided for @voiceHush.
  ///
  /// In en, this message translates to:
  /// **'Stop the agent speaking'**
  String get voiceHush;

  /// No description provided for @voiceApplication.
  ///
  /// In en, this message translates to:
  /// **'See the application'**
  String get voiceApplication;

  /// No description provided for @voiceBack.
  ///
  /// In en, this message translates to:
  /// **'Back to the talk'**
  String get voiceBack;

  /// No description provided for @voiceProblemBlocked.
  ///
  /// In en, this message translates to:
  /// **'The microphone is not allowed. Allow it to speak, or go on in writing.'**
  String get voiceProblemBlocked;

  /// No description provided for @voiceProblemMic.
  ///
  /// In en, this message translates to:
  /// **'The microphone did not start. See if another app is using it, or write instead.'**
  String get voiceProblemMic;

  /// No description provided for @voiceProblemTaken.
  ///
  /// In en, this message translates to:
  /// **'The phone needed the sound for something else, so the talk stopped. You can start again.'**
  String get voiceProblemTaken;

  /// No description provided for @voiceProblemLimit.
  ///
  /// In en, this message translates to:
  /// **'You have used today\'s spoken talks. The agent works the same way in writing.'**
  String get voiceProblemLimit;

  /// No description provided for @voiceProblemBusy.
  ///
  /// In en, this message translates to:
  /// **'No voice line is free now. The agent works the same way in writing.'**
  String get voiceProblemBusy;

  /// No description provided for @voiceProblemLost.
  ///
  /// In en, this message translates to:
  /// **'The line dropped. What was said is kept, and you can start again.'**
  String get voiceProblemLost;

  /// No description provided for @voiceProblemTime.
  ///
  /// In en, this message translates to:
  /// **'The time for this talk is up. Start again to go on from here.'**
  String get voiceProblemTime;

  /// No description provided for @voiceOpenSettings.
  ///
  /// In en, this message translates to:
  /// **'Open settings'**
  String get voiceOpenSettings;

  /// No description provided for @voiceReading.
  ///
  /// In en, this message translates to:
  /// **'Sections found: {count}. Reading them'**
  String voiceReading(String count);

  /// No description provided for @voiceMinutes.
  ///
  /// In en, this message translates to:
  /// **'{count} min left'**
  String voiceMinutes(String count);

  /// No description provided for @paperAdd.
  ///
  /// In en, this message translates to:
  /// **'Add a photo of a letter or notice'**
  String get paperAdd;

  /// No description provided for @paperStart.
  ///
  /// In en, this message translates to:
  /// **'Got a letter or a notice?'**
  String get paperStart;

  /// No description provided for @paperStartHint.
  ///
  /// In en, this message translates to:
  /// **'Take a photo and I will explain what it says.'**
  String get paperStartHint;

  /// No description provided for @paperTitle.
  ///
  /// In en, this message translates to:
  /// **'Photo of a paper'**
  String get paperTitle;

  /// No description provided for @paperIntro.
  ///
  /// In en, this message translates to:
  /// **'Give a photo of a letter, a notice or another paper. I will explain what it says and what to do.'**
  String get paperIntro;

  /// No description provided for @paperTake.
  ///
  /// In en, this message translates to:
  /// **'Take a photo'**
  String get paperTake;

  /// No description provided for @paperChoose.
  ///
  /// In en, this message translates to:
  /// **'Choose from the gallery'**
  String get paperChoose;

  /// No description provided for @paperTip.
  ///
  /// In en, this message translates to:
  /// **'Take it in good light, straight from above, with the whole paper in view.'**
  String get paperTip;

  /// No description provided for @paperOpening.
  ///
  /// In en, this message translates to:
  /// **'Opening the photo…'**
  String get paperOpening;

  /// No description provided for @paperPhotoLabel.
  ///
  /// In en, this message translates to:
  /// **'Your photo of the paper. Tap to make it bigger'**
  String get paperPhotoLabel;

  /// No description provided for @paperLook.
  ///
  /// In en, this message translates to:
  /// **'Is the whole paper in view, and are the words clear? Then have it read.'**
  String get paperLook;

  /// No description provided for @paperPrivacy.
  ///
  /// In en, this message translates to:
  /// **'To be read, the photo goes to Meta’s AI service, with any names and addresses on it. The words then go to the agent’s AI services. MyLaws keeps neither. Do not send a photo of an ID card, passport or bank card.'**
  String get paperPrivacy;

  /// No description provided for @paperSend.
  ///
  /// In en, this message translates to:
  /// **'Send it to be read'**
  String get paperSend;

  /// No description provided for @paperAnother.
  ///
  /// In en, this message translates to:
  /// **'Choose another photo'**
  String get paperAnother;

  /// No description provided for @paperReading.
  ///
  /// In en, this message translates to:
  /// **'Reading the words. This takes a few seconds…'**
  String get paperReading;

  /// No description provided for @paperCompare.
  ///
  /// In en, this message translates to:
  /// **'Compare it with the photo'**
  String get paperCompare;

  /// No description provided for @paperNumbers.
  ///
  /// In en, this message translates to:
  /// **'Are the dates and amounts right?'**
  String get paperNumbers;

  /// No description provided for @paperNumbersHint.
  ///
  /// In en, this message translates to:
  /// **'They can be misread. Tap one that is wrong and correct it.'**
  String get paperNumbersHint;

  /// No description provided for @paperWords.
  ///
  /// In en, this message translates to:
  /// **'What I read'**
  String get paperWords;

  /// No description provided for @paperCut.
  ///
  /// In en, this message translates to:
  /// **'The paper is long, so the end was left out.'**
  String get paperCut;

  /// No description provided for @paperUse.
  ///
  /// In en, this message translates to:
  /// **'It is right, explain it'**
  String get paperUse;

  /// No description provided for @paperFold.
  ///
  /// In en, this message translates to:
  /// **'What the paper says'**
  String get paperFold;

  /// No description provided for @paperEntry.
  ///
  /// In en, this message translates to:
  /// **'Photo of a paper: {title}'**
  String paperEntry(String title);

  /// No description provided for @paperUntitled.
  ///
  /// In en, this message translates to:
  /// **'letter'**
  String get paperUntitled;

  /// No description provided for @paperNoApp.
  ///
  /// In en, this message translates to:
  /// **'The camera or gallery could not be opened on this phone. Try the other way.'**
  String get paperNoApp;

  /// No description provided for @paperNotPicture.
  ///
  /// In en, this message translates to:
  /// **'This is not a picture we can open. Choose a JPG or PNG.'**
  String get paperNotPicture;

  /// No description provided for @paperTooBig.
  ///
  /// In en, this message translates to:
  /// **'The picture is too big. Take it again, closer to the paper.'**
  String get paperTooBig;

  /// No description provided for @paperCannotOpen.
  ///
  /// In en, this message translates to:
  /// **'The picture cannot be opened. Take it again or choose another.'**
  String get paperCannotOpen;

  /// No description provided for @paperUnreadable.
  ///
  /// In en, this message translates to:
  /// **'The words could not be read. Take it again in good light, straight from above, with the whole paper in view.'**
  String get paperUnreadable;

  /// No description provided for @paperPrivateCard.
  ///
  /// In en, this message translates to:
  /// **'This looks like an ID or a bank card. The agent does not need it. Choose a photo of a letter or notice.'**
  String get paperPrivateCard;

  /// No description provided for @paperLimit.
  ///
  /// In en, this message translates to:
  /// **'You have used today’s photo readings. Type or say what the paper says.'**
  String get paperLimit;

  /// No description provided for @paperTooFast.
  ///
  /// In en, this message translates to:
  /// **'Too many photos in a short time. Try again in a minute.'**
  String get paperTooFast;

  /// No description provided for @paperOff.
  ///
  /// In en, this message translates to:
  /// **'Photo reading is not switched on now. Type what the paper says.'**
  String get paperOff;

  /// No description provided for @paperFailed.
  ///
  /// In en, this message translates to:
  /// **'The photo could not be read. Check your internet and try again, or type what the paper says.'**
  String get paperFailed;

  /// No description provided for @voiceType.
  ///
  /// In en, this message translates to:
  /// **'Speak to type'**
  String get voiceType;

  /// No description provided for @voiceTypeStop.
  ///
  /// In en, this message translates to:
  /// **'Done speaking'**
  String get voiceTypeStop;

  /// No description provided for @voiceTypeStarting.
  ///
  /// In en, this message translates to:
  /// **'Getting ready…'**
  String get voiceTypeStarting;

  /// No description provided for @voiceTypeListening.
  ///
  /// In en, this message translates to:
  /// **'Speak, I am writing it down'**
  String get voiceTypeListening;

  /// No description provided for @voiceTypeFinishing.
  ///
  /// In en, this message translates to:
  /// **'Writing the last words…'**
  String get voiceTypeFinishing;

  /// No description provided for @voicePackTitle.
  ///
  /// In en, this message translates to:
  /// **'Speak instead of typing'**
  String get voicePackTitle;

  /// No description provided for @voicePackBody.
  ///
  /// In en, this message translates to:
  /// **'Say your problem in Bangla or English and it is written in the chat box. After this one download it works without internet too.'**
  String get voicePackBody;

  /// No description provided for @voicePackPrivate.
  ///
  /// In en, this message translates to:
  /// **'Your voice stays on this phone.'**
  String get voicePackPrivate;

  /// No description provided for @voicePackBn.
  ///
  /// In en, this message translates to:
  /// **'Bangla'**
  String get voicePackBn;

  /// No description provided for @voicePackEn.
  ///
  /// In en, this message translates to:
  /// **'English'**
  String get voicePackEn;

  /// No description provided for @voicePackGet.
  ///
  /// In en, this message translates to:
  /// **'Download'**
  String get voicePackGet;

  /// No description provided for @voicePackData.
  ///
  /// In en, this message translates to:
  /// **'You are on mobile data. Wi-Fi is better for this.'**
  String get voicePackData;

  /// No description provided for @voicePackLoading.
  ///
  /// In en, this message translates to:
  /// **'Downloading…'**
  String get voicePackLoading;

  /// No description provided for @voicePackSetup.
  ///
  /// In en, this message translates to:
  /// **'Setting up…'**
  String get voicePackSetup;

  /// No description provided for @voicePackKeep.
  ///
  /// In en, this message translates to:
  /// **'You can close this. The download goes on while the app is open.'**
  String get voicePackKeep;

  /// No description provided for @voicePackDone.
  ///
  /// In en, this message translates to:
  /// **'Ready'**
  String get voicePackDone;

  /// No description provided for @voicePackDoneBody.
  ///
  /// In en, this message translates to:
  /// **'Press the microphone and speak. Check names, amounts and dates before you send.'**
  String get voicePackDoneBody;

  /// No description provided for @voicePackStart.
  ///
  /// In en, this message translates to:
  /// **'Start speaking'**
  String get voicePackStart;

  /// No description provided for @voicePackRetry.
  ///
  /// In en, this message translates to:
  /// **'Try again'**
  String get voicePackRetry;

  /// No description provided for @voiceOffline.
  ///
  /// In en, this message translates to:
  /// **'The download stopped. Check your internet and try again; it goes on from where it was.'**
  String get voiceOffline;

  /// No description provided for @voiceStorage.
  ///
  /// In en, this message translates to:
  /// **'There is not enough free space on this phone. Free some space and try again.'**
  String get voiceStorage;

  /// No description provided for @voiceDamaged.
  ///
  /// In en, this message translates to:
  /// **'The download was damaged. Please try again.'**
  String get voiceDamaged;

  /// No description provided for @voiceMicBlocked.
  ///
  /// In en, this message translates to:
  /// **'The microphone is not allowed. Allow it to speak, or type instead.'**
  String get voiceMicBlocked;

  /// No description provided for @voiceMicFailed.
  ///
  /// In en, this message translates to:
  /// **'The microphone did not start. See if another app is using it, or type instead.'**
  String get voiceMicFailed;

  /// No description provided for @voiceEngine.
  ///
  /// In en, this message translates to:
  /// **'Voice typing does not work on this phone. Please type instead.'**
  String get voiceEngine;

  /// No description provided for @voiceNothing.
  ///
  /// In en, this message translates to:
  /// **'No words were heard. Speak a little closer to the phone.'**
  String get voiceNothing;

  /// No description provided for @voiceSettings.
  ///
  /// In en, this message translates to:
  /// **'Settings'**
  String get voiceSettings;
}

class _AppLocalizationsDelegate
    extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationsDelegate();

  @override
  Future<AppLocalizations> load(Locale locale) {
    return SynchronousFuture<AppLocalizations>(lookupAppLocalizations(locale));
  }

  @override
  bool isSupported(Locale locale) =>
      <String>['bn', 'en'].contains(locale.languageCode);

  @override
  bool shouldReload(_AppLocalizationsDelegate old) => false;
}

AppLocalizations lookupAppLocalizations(Locale locale) {
  // Lookup logic when only language code is specified.
  switch (locale.languageCode) {
    case 'bn':
      return AppLocalizationsBn();
    case 'en':
      return AppLocalizationsEn();
  }

  throw FlutterError(
      'AppLocalizations.delegate failed to load unsupported locale "$locale". This is likely '
      'an issue with the localizations generation tool. Please file an issue '
      'on GitHub with a reproducible sample app and the gen-l10n configuration '
      'that was used.');
}
