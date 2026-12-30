import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../app/providers.dart';
import '../../core/theme/app_theme.dart';
import '../../core/theme/theme_extension.dart';
import '../../core/widgets/app_bar_shell.dart';
import '../../core/widgets/language_capsule.dart';
import '../../core/widgets/profile_quota_pill.dart';
import '../../core/widgets/state_banner.dart';
import '../../domain/models/user_quota.dart';
import '../../l10n/app_localizations.dart';
import '../../core/utils/l10n.dart';
import '../agent/agent_view.dart';
import '../agent/mode_switch.dart';
import '../conversation/composer.dart';
import '../conversation/thread_view.dart';
import '../drawer/drawer_shell.dart';
import '../law_pack/law_pack_banner.dart';
import '../voice_typing/dictation_bar.dart';
import '../voice_typing/voice_packs_sheet.dart';
import '../voice_typing/voice_typing_controller.dart';
import '../law_pack/law_pack_sheet.dart';
import '../../core/services/law_pack/law_pack_background.dart';

class HomeScreen extends ConsumerStatefulWidget {
  const HomeScreen({super.key});

  @override
  ConsumerState<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends ConsumerState<HomeScreen>
    with WidgetsBindingObserver {
  final TextEditingController _composerController = TextEditingController();
  final GlobalKey<ScaffoldState> _scaffoldKey = GlobalKey<ScaffoldState>();

  int _sheetRequestsSeen = 0;

  String? _spoken;

  /// The agent's side is built when it is first opened, and then kept as it was left.
  bool _agentOpened = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    // A tap on the "new law data" notification opens the update sheet here.
    LawPackNotifications.openRequests.addListener(_openLawPackSheet);
    if (LawPackNotifications.openRequests.value > 0) {
      WidgetsBinding.instance.addPostFrameCallback((_) => _openLawPackSheet());
    }
  }

  void _openLawPackSheet() {
    final n = LawPackNotifications.openRequests.value;
    if (!mounted || n == _sheetRequestsSeen) return;
    _sheetRequestsSeen = n;
    showLawPackSheet(context);
  }

  /// A phone that is put away must not leave an open microphone behind.
  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.paused) {
      ref.read(voiceTypingProvider.notifier).cancel();
    }
  }

  /// Nor must another page on top of this one.
  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (!TickerMode.valuesOf(context).enabled) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) ref.read(voiceTypingProvider.notifier).cancel();
      });
    }
  }

  /// Words that are spoken go after what is in the box already.
  void Function(String) _writeInto() {
    final before = _composerController.text.trimRight();
    return (words) {
      final text = before.isEmpty || words.isEmpty ? '$before$words' : '$before $words';
      _composerController.value = TextEditingValue(
          text: text, selection: TextSelection.collapsed(offset: text.length));
    };
  }

  Future<void> _dictate(String lang) async {
    final voice = ref.read(voiceTypingProvider.notifier);
    if (ref.read(voiceTypingProvider).active) return voice.stop();
    FocusScope.of(context).unfocus();
    if (!await voice.check()) {
      if (!mounted || !await showVoicePacksSheet(context)) return;
    }
    if (mounted) await voice.start(lang: lang, onText: _writeInto());
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    LawPackNotifications.openRequests.removeListener(_openLawPackSheet);
    _composerController.dispose();
    super.dispose();
  }

  void _sendMessage(String text, String lang) {
    if (text.trim().isEmpty) return;
    ref.read(conversationProvider.notifier).sendNarrative(text, language: lang);
    _composerController.clear();
  }

  void _stopGeneration() {
    ref.read(conversationProvider.notifier).stop();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final ext = context.appTheme;
    final convState = ref.watch(conversationProvider);
    final quotaAsync = ref.watch(quotaStateProvider);
    final authAsync = ref.watch(authStateProvider);
    final settings = ref.watch(settingsProvider);

    final lang = settings.appLanguage;
    final isBn = lang == 'bn';
    final mode = ref.watch(homeModeProvider);
    if (mode == HomeMode.agent) _agentOpened = true;
    ref.listen(voiceTypingProvider.select((v) => v.problem), (_, problem) {
      // The download has its own page for what goes wrong there.
      if (problem == null || ref.read(voiceTypingProvider).packs != PackPhase.ready) return;
      showVoiceProblem(context, problem, isBangla: isBn,
          openSettings: ref.read(voiceTypingProvider.notifier).openMicSettings);
    });
    void setMode(HomeMode m) {
      ref.read(voiceTypingProvider.notifier).cancel();
      FocusScope.of(context).unfocus();
      ref.read(homeModeProvider.notifier).state = m;
    }

    // A saved or a new conversation is chat: opening one from the menu shows it.
    ref.listen(conversationProvider.select((c) => c.caseId),
        (_, __) => ref.read(homeModeProvider.notifier).state = HomeMode.chat);

    return Scaffold(
      key: _scaffoldKey,
      drawer: const DrawerShell(),
      appBar: AppBarShell(
        title: '',
        showBack: false,
        backgroundColor: Colors.transparent,
        leading: IconButton(
          icon: const Icon(Icons.menu),
          tooltip: isBn ? 'মেন্যু খুলুন' : 'Open menu',
          onPressed: () => _scaffoldKey.currentState?.openDrawer(),
        ),
        actions: [
          // 1. Language Toggle
          LanguageCapsule(
            currentLocale: lang,
            onLocaleChanged: (newLang) {
              ref.read(settingsProvider.notifier).setLocale(newLang);
            },
          ),
          const SizedBox(width: 8),
          // 2. User Profile Section (Sign in / Sign out / Account details & Settings)
          ProfileQuotaPill(
            user: authAsync.value,
            quota: quotaAsync.value,
            isBangla: isBn,
            onNewConversation: () {
              _composerController.clear();
              ref.read(conversationProvider.notifier).startNewConversation();
            },
            onSavedConversations: () => context.push('/conversations'),
            onSettings: () => context.push('/settings'),
            onSignIn: () => context.go('/auth'),
            onSignOut: () async {
              await ref.read(authRepositoryProvider).signOut();
              if (context.mounted) {
                context.go('/auth');
              }
            },
          ),
          const SizedBox(width: 12),
        ],
      ),
      body: SafeArea(
        child: Column(
          children: [
            ModeSwitch(mode: mode, isBangla: isBn, onChanged: setMode),
            Expanded(
              child: Stack(
                children: [
                  _side(
                    mode == HomeMode.chat,
                    _buildChat(
                        context, convState, quotaAsync.value, lang, ext, theme),
                  ),
                  if (_agentOpened)
                    _side(
                      mode == HomeMode.agent,
                      AgentView(onUseChat: () => setMode(HomeMode.chat)),
                    ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  /// Both sides stay alive, so a talk, its place on the page and half-written words are not lost by switching.
  Widget _side(bool shown, Widget child) => Positioned.fill(
        child: Offstage(
          offstage: !shown,
          child: TickerMode(
            enabled: shown,
            child: ExcludeFocus(
              excluding: !shown,
              child: AnimatedOpacity(
                opacity: shown ? 1 : 0,
                duration: MediaQuery.disableAnimationsOf(context)
                    ? Duration.zero
                    : const Duration(milliseconds: 220),
                child: child,
              ),
            ),
          ),
        ),
      );

  Widget _buildChat(BuildContext context, ConversationState convState,
      UserQuota? quota, String lang, AppThemeExtension ext, ThemeData theme) {
    final isBn = lang == 'bn';
    final isDark = theme.brightness == Brightness.dark;
    final voice = ref.watch(voiceTypingProvider);
    // The language last spoken in; the app's own language at first.
    final spoken = _spoken ?? lang;
    return Column(
      children: [
        // Error banner if any
        if (convState.errorMessage != null)
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: StateBanner(
              type: BannerType.error,
              message: convState.errorMessage!,
            ),
          ),

        // New law data available (over-the-air law pack): only on the landing view, never mid-conversation.
        if (convState.messages.isEmpty) const LawPackHomeBanner(),

        // Main body
        Expanded(
          child: convState.messages.isEmpty
              ? _buildEmptyState(
                  context,
                  isBn,
                  ext,
                  theme,
                )
              : ThreadView(
                  messages: convState.messages,
                  isWorking: convState.isWorking,
                  isBangla: isBn,
                  onStop: _stopGeneration,
                  onQuickReply: (text) => ref
                      .read(conversationProvider.notifier)
                      .sendNarrative(text, language: lang),
                  onClarify: (text, fact) => ref
                      .read(conversationProvider.notifier)
                      .sendNarrative(text, language: lang, facts: [fact]),
                  onEditMessage: (id, text) => ref
                      .read(conversationProvider.notifier)
                      .editAndResend(id, text, language: lang),
                  onChecklistToggled: (stepId) {
                    ref
                        .read(conversationProvider.notifier)
                        .toggleChecklistStep(stepId);
                  },
                ),
        ),

        // Quota Exhausted Banner
        if (quota != null && quota.remaining <= 0)
          Container(
            margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: isDark ? const Color(0xFF2E1C12) : const Color(0xFFFFF7ED),
              borderRadius: BorderRadius.circular(14),
              border: Border.all(
                color:
                    isDark ? const Color(0xFF9A3412) : const Color(0xFFFDBA74),
                width: 1.2,
              ),
            ),
            child: Row(
              children: [
                Icon(
                  Icons.schedule_rounded,
                  color: isDark
                      ? const Color(0xFFFB923C)
                      : const Color(0xFFC2410C),
                  size: 20,
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        l10nFor(isBn).homeQuotaTitle('${quota.dailyLimit}'),
                        style: TextStyle(
                          fontWeight: FontWeight.w700,
                          fontSize: 12.5,
                          color: isDark
                              ? const Color(0xFFFED7AA)
                              : const Color(0xFF9A3412),
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        isBn
                            ? 'বাংলাদেশ সময় প্রতিদিন রাত 12:00টায় আপনার কোটা নবায়ন হবে। জরুরি সহায়তায় 999 বা 16699 নম্বরে যোগাযোগ করুন।'
                            : 'Your quota renews daily at 12:00 AM (BST). For emergency legal aid, call 999 or 16699.',
                        style: TextStyle(
                          fontSize: 11,
                          color: isDark
                              ? const Color(0xFFE5D5C5)
                              : const Color(0xFF7C2D12),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),

        // Floating Capsule Composer (Claude-style)
        Composer(
          controller: _composerController,
          isWorking: convState.isWorking,
          isBangla: isBn,
          quota: quota,
          onNewChat: () {
            _composerController.clear();
            ref.read(conversationProvider.notifier).startNewConversation();
          },
          onSend: () => _sendMessage(_composerController.text, lang),
          onStop: _stopGeneration,
          dictation: ComposerDictation(
            phase: voice.dictation,
            level: voice.level,
            lang: voice.active ? voice.lang : spoken,
            isBangla: isBn,
            onToggle: () => _dictate(spoken),
            onLanguage: (l) {
              setState(() => _spoken = l);
              ref
                  .read(voiceTypingProvider.notifier)
                  .switchLanguage(l, onText: _writeInto);
            },
          ),
        ),
      ],
    );
  }

  String _getGreeting({bool isBn = false}) {
    if (isBn) {
      return 'স্বাগতম!';
    }
    return 'Welcome back';
  }

  Widget _buildEmptyState(
    BuildContext context,
    bool isBn,
    AppThemeExtension ext,
    ThemeData theme,
  ) {
    final isDark = theme.brightness == Brightness.dark;
    final greeting = _getGreeting(isBn: isBn);

    return Center(
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          mainAxisAlignment: MainAxisAlignment.center,
          crossAxisAlignment: CrossAxisAlignment.center,
          children: [
            // 1. Center Focal Emblem
            Image.asset(
              isDark
                  ? 'assets/images/mylaws_emblem_gold.png'
                  : 'assets/images/mylaws_emblem_light.png',
              height: 72,
              fit: BoxFit.contain,
              errorBuilder: (_, __, ___) => Image.asset(
                isDark
                    ? 'assets/images/mylaws_brand_logo_dark.png'
                    : 'assets/images/mylaws_brand_logo_transparent.png',
                height: 72,
                fit: BoxFit.contain,
                errorBuilder: (_, __, ___) => Icon(
                  Icons.balance,
                  size: 54,
                  color: isDark ? ext.calloutAccent : ext.primary,
                ),
              ),
            ),
            const SizedBox(height: 20),

            // 2. Greeting and one supporting line. Bundled fonts only (AnekBangla, Hind Siliguri,
            // Newsreader), so the landing view looks the same offline on first launch.
            _WelcomeHeading(
                text: greeting, isBangla: isBn, color: ext.onSurface),
            const SizedBox(height: 14),
            ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 340),
              child: Text(
                lookupAppLocalizations(Locale(isBn ? 'bn' : 'en'))
                    .homeSupporting,
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontFamily: 'Hind',
                  fontFamilyFallback: AppTheme.fontFallbacks,
                  fontSize: isBn ? 15.5 : 15,
                  fontWeight: FontWeight.w400,
                  height: isBn ? 1.7 : 1.6,
                  color: ext.onSurface.withValues(alpha: isDark ? 0.7 : 0.64),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// The landing greeting. It fades and rises into place once; with reduced motion it simply appears.
/// (Not typed letter by letter: Bangla conjuncts such as স্ব would flash half-formed.)
class _WelcomeHeading extends StatelessWidget {
  final String text;
  final bool isBangla;
  final Color color;

  const _WelcomeHeading(
      {required this.text, required this.isBangla, required this.color});

  @override
  Widget build(BuildContext context) {
    final still = MediaQuery.of(context).disableAnimations;
    final heading = Text(
      text,
      textAlign: TextAlign.center,
      style: TextStyle(
        fontFamily: isBangla ? 'AnekBangla' : 'Newsreader',
        fontFamilyFallback: AppTheme.fontFallbacks,
        fontSize: 34,
        fontWeight: FontWeight.w600,
        height: isBangla ? 1.25 : 1.15,
        // Bangla conjuncts need their natural spacing; the serif can sit a little tighter.
        letterSpacing: isBangla ? 0 : -0.4,
        color: color,
      ),
    );
    if (still) return heading;
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: const Duration(milliseconds: 560),
      curve: Curves.easeOutCubic,
      builder: (context, v, child) => Opacity(
        opacity: v,
        child:
            Transform.translate(offset: Offset(0, (1 - v) * 10), child: child),
      ),
      child: heading,
    );
  }
}
