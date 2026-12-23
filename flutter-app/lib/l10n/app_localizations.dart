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
  /// **'Law data updates and the on-phone AI'**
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
