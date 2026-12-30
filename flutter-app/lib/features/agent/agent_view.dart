import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../app/providers.dart';
import '../../core/data/helplines.dart';
import '../../core/theme/theme_extension.dart';
import '../../core/utils/dialer.dart';
import '../../core/utils/digits.dart';
import '../../core/utils/l10n.dart';
import '../../core/widgets/confirm_sheet.dart';
import '../../l10n/app_localizations.dart';
import '../conversation/composer.dart';
import '../conversation/user_bubble.dart';
import 'agent_controller.dart';
import 'agent_work.dart';
import 'case_file_sheet.dart';
import 'paper_reader.dart';
import 'stitch.dart';
import 'voice_stage.dart';

/// Agent mode: the person writes what happened, and sees each step of the work as it is done.
class AgentView extends ConsumerStatefulWidget {
  final VoidCallback onUseChat;
  const AgentView({super.key, required this.onUseChat});

  @override
  ConsumerState<AgentView> createState() => _AgentViewState();
}

class _AgentViewState extends ConsumerState<AgentView> with WidgetsBindingObserver {
  final _input = TextEditingController();
  final _scroll = ScrollController();
  final _question = GlobalKey();

  /// The talk keeps its place by itself until the person drags it away from the end.
  bool _following = true;

  /// The person went to the very end: stay there. Otherwise the last question is never pushed off the top.
  bool _atEnd = false;
  bool _dragged = false;
  double? _viewport;

  /// Where the talk is moving to. Each frame of the move reports new metrics, and must not start it again.
  double? _goingTo;
  double _keyboard = 0;

  /// During a call: the written page instead of the ring.
  bool _writing = false;

  /// The phone's camera or gallery is open for a paper: the app in the background is then not put away.
  bool _photo = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
  }

  /// The page's own MediaQuery hides the keyboard's height, so its coming and going is heard here.
  /// A phone that is put away, or another page on top, must not leave an open microphone behind.
  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.paused && !_photo) ref.read(agentProvider.notifier).endCall();
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (!TickerMode.valuesOf(context).enabled) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) ref.read(agentProvider.notifier).endCall();
      });
    }
  }

  @override
  void didChangeMetrics() {
    if (mounted) setState(() {});
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _input.dispose();
    _scroll.dispose();
    super.dispose();
  }

  Duration get _pace =>
      MediaQuery.disableAnimationsOf(context) ? Duration.zero : const Duration(milliseconds: 360);

  /// New words bring the question to the top, so an answer is read from its first line.
  void _follow(AgentState? old, AgentState now) {
    if (now.entries.length == (old?.entries.length ?? 0)) return;
    if (now.entries.lastOrNull is AnswerEntry) HapticFeedback.selectionClick();
    _following = true;
    _atEnd = false;
    WidgetsBinding.instance.addPostFrameCallback((_) => _settle());
  }

  /// Shows as much of the end as fits below the last question.
  void _settle() {
    if (!mounted || !_following || !_scroll.hasClients) return;
    final position = _scroll.position;
    var target = position.maxScrollExtent;
    final question = _question.currentContext?.findRenderObject();
    if (!_atEnd && question != null && question.attached) {
      final top = RenderAbstractViewport.of(question).getOffsetToReveal(question, 0).offset;
      if (top < target) target = top;
    }
    if (target == _goingTo || (target - position.pixels).abs() < 1) return;
    if (_pace == Duration.zero) {
      _scroll.jumpTo(target);
      return;
    }
    _goingTo = target;
    _scroll.animateTo(target, duration: _pace, curve: Curves.easeOutCubic).whenComplete(() {
      if (_goingTo == target) _goingTo = null;
    });
  }

  /// Steps, reply buttons and the case file bar arrive after the words, and each may cover the end. The keyboard
  /// moves the talk up with it, so the last line read stays in sight.
  bool _onMetrics(ScrollMetricsNotification n) {
    if (n.depth != 0 || !mounted || !_scroll.hasClients) return false;
    final position = _scroll.position;
    final grown = n.metrics.viewportDimension - (_viewport ?? n.metrics.viewportDimension);
    _viewport = n.metrics.viewportDimension;
    final keyboard = View.of(context).viewInsets.bottom;
    final keyboardMoved = keyboard != _keyboard;
    _keyboard = keyboard;
    if (keyboardMoved) {
      if (grown != 0 && !position.isScrollingNotifier.value) {
        _scroll.jumpTo((position.pixels - grown).clamp(0.0, position.maxScrollExtent));
      }
    } else if (keyboard == 0) {
      _settle();
    }
    return false;
  }

  bool _onScroll(ScrollNotification n) {
    if (n.depth != 0) return false;
    if (n is ScrollStartNotification && n.dragDetails != null) {
      _dragged = true;
      _following = false;
    } else if (n is ScrollEndNotification && _dragged) {
      _dragged = false;
      _following = _atEnd = n.metrics.extentAfter < 40;
    }
    return false;
  }

  @override
  Widget build(BuildContext context) {
    final settings = ref.watch(settingsProvider);
    final bn = settings.appLanguage == 'bn';
    final t = l10nFor(bn);
    String num(String s) => formatDigits(s, isBanglaText: bn, banglaNumerals: settings.banglaNumerals);
    final auth = ref.watch(authStateProvider);
    final user = auth.valueOrNull;
    final agent = ref.read(agentProvider.notifier);
    final s = ref.watch(agentProvider);
    ref.listen(agentProvider, _follow);
    ref.listen(agentProvider.select((s) => s.showFile), (was, now) {
      if (now > (was ?? 0) && (ModalRoute.of(context)?.isCurrent ?? false)) {
        FocusScope.of(context).unfocus();
        showCaseFile(context, isBangla: bn, num: num);
      }
    });

    // A guest would count as a new guest on every request, so the agent asks for a sign-in, as online chat does.
    if (!auth.isLoading && (user == null || user.isGuest)) {
      return _Welcome(
        title: t.agentSignInTitle,
        body: t.agentSignInBody,
        children: [
          const SizedBox(height: 28),
          FilledButton(
              key: const Key('agent_sign_in'),
              style: FilledButton.styleFrom(minimumSize: const Size(220, 48)),
              onPressed: () => context.go('/auth'),
              child: Text(t.agentSignIn)),
          const SizedBox(height: 4),
          TextButton(
              style: TextButton.styleFrom(minimumSize: const Size(220, 48)),
              onPressed: widget.onUseChat,
              child: Text(t.agentUseChat)),
        ],
      );
    }

    bool say(String text) => agent.send(text, language: settings.appLanguage);
    void openFile() {
      FocusScope.of(context).unfocus();
      showCaseFile(context, isBangla: bn, num: num);
    }

    void talk() {
      FocusScope.of(context).unfocus();
      setState(() => _writing = false);
      agent.talk(language: settings.appLanguage);
    }

    /// During a call the line stays, but the microphone and the voice rest while the person looks at the paper.
    Future<void> addPaper() async {
      if (_photo) return;
      _photo = true;
      FocusScope.of(context).unfocus();
      final micWasOn = s.call == CallPhase.live && s.micOn;
      if (s.call == CallPhase.live) agent.hush();
      if (micWasOn) await agent.toggleMic();
      if (!context.mounted) return;
      final letter = await showPaperReader(context, isBangla: bn);
      _photo = false;
      if (!mounted) return;
      if (letter != null) {
        final title = letter.title.trim().isEmpty ? t.paperUntitled : letter.title.trim();
        agent.send(t.paperEntry(title), language: settings.appLanguage, letter: letter);
      }
      final now = ref.read(agentProvider);
      if (micWasOn && now.call == CallPhase.live && !now.micOn) await agent.toggleMic();
    }

    final onCall = s.call != CallPhase.none;
    final typing = View.of(context).viewInsets.bottom > 0;
    final newTalk = s.entries.isEmpty || onCall
        ? null
        : () async {
            final sure = await ConfirmSheet.show(context,
                title: t.caseDeleteTitle,
                message: t.caseDeleteBody,
                confirmLabel: t.caseDelete,
                isDestructive: true);
            if (sure) agent.clear();
          };
    final head = s.entries.isEmpty && s.file.itemCount == 0 && !onCall
        ? const SizedBox.shrink()
        : TalkHead(file: s.file, noting: s.noting, isBangla: bn, num: num, onOpen: openFile, onNew: newTalk);
    final urgent = s.urgent == null
        ? const SizedBox.shrink()
        : _UrgentHelp(kind: s.urgent!, isBangla: bn, t: t, onClose: agent.dismissUrgent);
    Widget problem(String code) => _Problem(
        code: code,
        t: t,
        onRetry: agent.retry,
        onTalk: talk,
        onSettings: agent.openMicSettings,
        onUseChat: widget.onUseChat,
        onSignIn: () => context.go('/auth'));

    if (onCall && !_writing) {
      return Column(children: [
        head,
        urgent,
        if (s.problem != null) problem(s.problem!),
        Expanded(
          child: VoiceStage(
            state: s,
            isBangla: bn,
            num: num,
            level: agent.level,
            onMic: agent.toggleMic,
            onHush: agent.hush,
            onWrite: () => setState(() => _writing = true),
            onEnd: agent.endCall,
            onOpenFile: openFile,
          ),
        ),
      ]);
    }
    final lastPerson = s.entries.lastIndexWhere((e) => e is PersonEntry);
    return Column(
      children: [
        head,
        urgent,
        Expanded(
          child: s.entries.isEmpty
              ? _Welcome(
                  title: t.agentTitle,
                  body: t.agentIntro,
                  onTalk: talk,
                  talkLabel: t.agentTalk,
                  children: [
                      if (s.problem != null) problem(s.problem!),
                      const SizedBox(height: 24),
                      _PaperStart(t: t, onTap: addPaper),
                      const SizedBox(height: 20),
                      Text(t.agentCaution,
                          textAlign: TextAlign.center,
                          style: agentText(context, 13, color: context.appTheme.onSurfaceVariant)),
                      TextButton(
                        key: const Key('agent_privacy'),
                        style: TextButton.styleFrom(minimumSize: const Size(48, 48)),
                        onPressed: () => _showPrivacy(context, t),
                        child: Text(t.agentPrivacy,
                            style: agentText(context, 13, color: context.appTheme.calloutAccent)),
                      ),
                    ])
              : NotificationListener<ScrollMetricsNotification>(
                  onNotification: _onMetrics,
                  child: NotificationListener<ScrollNotification>(
                      onNotification: _onScroll,
                      child: SingleChildScrollView(
                        controller: _scroll,
                        keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
                        padding: const EdgeInsets.only(top: 8, bottom: 20),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            for (final (i, e) in s.entries.indexed)
                              switch (e) {
                                PersonEntry() => KeyedSubtree(
                                    key: i == lastPerson ? _question : ValueKey(e.id),
                                    child: e.letter == null
                                        ? UserBubble(text: e.text, isBangla: bn)
                                        : Column(
                                            crossAxisAlignment: CrossAxisAlignment.stretch,
                                            children: [
                                              UserBubble(text: e.text, isBangla: bn),
                                              PaperFold(letter: e.letter!, isBangla: bn),
                                            ],
                                          )),
                                AnswerEntry() =>
                                  _Answer(key: ValueKey(e.id), entry: e, state: s, isBangla: bn, num: num),
                              },
                            if (s.working || (onCall && s.work.isNotEmpty))
                              Padding(
                                padding: const EdgeInsets.fromLTRB(20, 12, 20, 0),
                                child: AgentWork(work: s.work, found: s.found, isBangla: bn, num: num),
                              ),
                            if (s.problem != null && !s.working) problem(s.problem!),
                            if (!s.working && s.problem == null && s.file.asks.isNotEmpty)
                              Padding(
                                padding: const EdgeInsets.fromLTRB(20, 12, 20, 0),
                                child: SoftEnter(
                                  child: Wrap(spacing: 8, runSpacing: 8, children: [
                                    for (final ask in s.file.asks)
                                      AgentChip(label: num(ask), onTap: () => say(ask)),
                                  ]),
                                ),
                              ),
                          ],
                        ),
                      ))),
        ),
        if (onCall)
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 0),
            child: InkWell(
              key: const Key('agent_back_to_voice'),
              borderRadius: BorderRadius.circular(26),
              onTap: () {
                FocusScope.of(context).unfocus();
                setState(() => _writing = false);
              },
              child: Row(children: [
                VoiceRing(
                  size: 52,
                  activity: s.activity,
                  starting: s.call == CallPhase.starting,
                  level: agent.level,
                  child: Icon(s.micOn ? Icons.mic_rounded : Icons.mic_off_rounded,
                      size: 18, color: context.appTheme.calloutAccent),
                ),
                const SizedBox(width: 8),
                Expanded(
                    child: Text(callStatus(s, t, num),
                        maxLines: 2,
                        style:
                            agentText(context, 14, height: 1.35, color: context.appTheme.onSurfaceVariant))),
                Text(t.voiceBack,
                    style: agentText(context, 14,
                        weight: FontWeight.w600, color: context.appTheme.calloutAccent)),
                const SizedBox(width: 8),
              ]),
            ),
          )
        else if (typing)
          const SizedBox.shrink(),
        Composer(
          controller: _input,
          isWorking: s.working,
          isBangla: bn,
          hintText: s.entries.isEmpty ? t.agentHint : t.agentHintNext,
          maxLength: AgentController.maxTyped,
          onVoice: onCall ? null : talk,
          voiceLabel: t.agentTalk,
          onPhoto: s.call == CallPhase.starting ? null : addPaper,
          photoLabel: t.paperAdd,
          onSend: () {
            if (say(_input.text)) _input.clear();
          },
          onStop: agent.stop,
        ),
      ],
    );
  }
}

void _showPrivacy(BuildContext context, AppLocalizations t) => showModalBottomSheet<void>(
      context: context,
      showDragHandle: true,
      isScrollControlled: true,
      backgroundColor: context.appTheme.surfaceContainerLow,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (context) => SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(24, 4, 24, 28),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(t.agentPrivacy, style: agentText(context, 18, weight: FontWeight.w600)),
              const SizedBox(height: 10),
              Text(t.agentPrivacyBody, style: agentText(context, 15.5, height: 1.65)),
            ],
          ),
        ),
      ),
    );

class _Welcome extends StatelessWidget {
  final String title;
  final String body;
  final VoidCallback? onTalk;
  final String? talkLabel;
  final List<Widget> children;
  const _Welcome(
      {required this.title, required this.body, required this.children, this.onTalk, this.talkLabel});

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final dark = Theme.of(context).brightness == Brightness.dark;
    return Center(
      child: SingleChildScrollView(
        padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 420),
          child: Column(
            children: [
              if (onTalk == null)
                StitchRing(
                  size: 104,
                  stroke: 2.5,
                  stitches: 36,
                  child: Image.asset(
                    dark ? 'assets/images/mylaws_emblem_gold.png' : 'assets/images/mylaws_emblem_light.png',
                    height: 54,
                    excludeFromSemantics: true,
                    errorBuilder: (_, __, ___) => Icon(Icons.balance, size: 40, color: ext.calloutAccent),
                  ),
                ),
              const SizedBox(height: 20),
              Semantics(
                header: true,
                child: Text(title,
                    textAlign: TextAlign.center,
                    style: agentText(context, 26, weight: FontWeight.w600, height: 1.3)
                        .copyWith(fontFamily: 'AnekBangla')),
              ),
              const SizedBox(height: 10),
              Text(body,
                  textAlign: TextAlign.center,
                  style: agentText(context, 15.5, height: 1.65, color: ext.onSurfaceVariant)),
              if (onTalk != null) ...[
                const SizedBox(height: 28),
                Semantics(
                  button: true,
                  label: talkLabel,
                  excludeSemantics: true,
                  child: InkWell(
                    key: const Key('agent_talk'),
                    customBorder: const CircleBorder(),
                    onTap: () {
                      HapticFeedback.mediumImpact();
                      onTalk!();
                    },
                    child: VoiceRing(
                      size: 188,
                      child: Container(
                        width: 104,
                        height: 104,
                        decoration: BoxDecoration(color: ext.onSurface, shape: BoxShape.circle),
                        child: Icon(Icons.mic_rounded, size: 42, color: ext.surface),
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 4),
                ExcludeSemantics(
                    child: Text(talkLabel ?? '', style: agentText(context, 17, weight: FontWeight.w600))),
              ],
              ...children,
            ],
          ),
        ),
      ),
    );
  }
}

/// The way in for someone who holds a letter and does not know what to ask.
class _PaperStart extends StatelessWidget {
  final AppLocalizations t;
  final VoidCallback onTap;
  const _PaperStart({required this.t, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    return Semantics(
      button: true,
      child: Material(
        color: ext.surface,
        shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(18), side: BorderSide(color: ext.borderSubtle)),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          key: const Key('agent_paper'),
          onTap: () {
            HapticFeedback.lightImpact();
            onTap();
          },
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
            child: Row(children: [
              Icon(Icons.photo_camera_outlined, size: 24, color: ext.calloutAccent),
              const SizedBox(width: 14),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(t.paperStart, style: agentText(context, 15.5, weight: FontWeight.w600)),
                  Text(t.paperStartHint,
                      style: agentText(context, 14, height: 1.45, color: ext.onSurfaceVariant)),
                ]),
              ),
            ]),
          ),
        ),
      ),
    );
  }
}

/// The agent's words on the page itself, without a bubble or a card.
class _Answer extends StatelessWidget {
  final AnswerEntry entry;
  final AgentState state;
  final bool isBangla;
  final Digits num;
  const _Answer(
      {super.key, required this.entry, required this.state, required this.isBangla, required this.num});

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final t = l10nFor(isBangla);
    final style = agentText(context, 16.5, height: 1.65);
    final paragraphs = num(entry.text).split(RegExp(r'\n+')).where((p) => p.trim().isNotEmpty).toList();
    return Padding(
      padding: const EdgeInsets.fromLTRB(20, 4, 20, 8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (entry.work.isNotEmpty) WorkFold(entry: entry, found: state.found, isBangla: isBangla, num: num),
          SelectionArea(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                for (final (i, p) in paragraphs.indexed)
                  SoftEnter(
                    delay: 60 * i.clamp(0, 6),
                    child: Padding(
                      padding: EdgeInsets.only(bottom: p.startsWith('- ') ? 6 : 12),
                      child: p.startsWith('- ')
                          ? Row(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text('•', style: style.copyWith(color: ext.calloutAccent)),
                                const SizedBox(width: 10),
                                Expanded(child: Text(p.substring(2), style: style)),
                              ],
                            )
                          : Text(p, style: style),
                    ),
                  ),
              ],
            ),
          ),
          if (entry.doubts.isNotEmpty)
            Container(
              margin: const EdgeInsets.only(top: 4, bottom: 8),
              padding: const EdgeInsets.only(left: 12),
              decoration: BoxDecoration(border: Border(left: BorderSide(color: ext.critical, width: 2))),
              child: Text('${t.agentDoubt}\n${entry.doubts.map((d) => '- ${num(d)}').join('\n')}',
                  style: agentText(context, 14, color: ext.onSurfaceVariant)),
            ),
          if (entry.used.isNotEmpty) ...[
            Text(t.agentBasis, style: agentText(context, 13.5, color: ext.onSurfaceVariant)),
            for (final id in entry.used)
              LawLine(id: id, record: state.found[id], isBangla: isBangla, num: num),
          ],
        ],
      ),
    );
  }
}

class _UrgentHelp extends StatelessWidget {
  final String kind;
  final bool isBangla;
  final AppLocalizations t;
  final VoidCallback onClose;
  const _UrgentHelp({required this.kind, required this.isBangla, required this.t, required this.onClose});

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final number = Helplines.emergency.number;
    return Semantics(
      liveRegion: true,
      container: true,
      child: Container(
        margin: const EdgeInsets.fromLTRB(16, 4, 16, 8),
        padding: const EdgeInsets.fromLTRB(16, 12, 4, 12),
        decoration: BoxDecoration(
          color: ext.surface,
          borderRadius: BorderRadius.circular(18),
          border: Border.all(color: ext.critical, width: 1.4),
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(kind == 'self_harm' ? t.agentUrgentSelfHarm : t.agentUrgentDanger,
                      style: agentText(context, 15)),
                  const SizedBox(height: 10),
                  FilledButton.icon(
                    style: FilledButton.styleFrom(
                        backgroundColor: ext.critical,
                        foregroundColor: Theme.of(context).colorScheme.onError,
                        minimumSize: const Size(44, 48)),
                    onPressed: () => openDialer(context, number, isBangla: isBangla),
                    icon: const Icon(Icons.call_rounded, size: 19),
                    label: Text(t.agentCall(number)),
                  ),
                ],
              ),
            ),
            IconButton(
                onPressed: onClose,
                tooltip: t.agentClose,
                icon: Icon(Icons.close_rounded, size: 20, color: ext.onSurfaceVariant)),
          ],
        ),
      ),
    );
  }
}

class _Problem extends StatelessWidget {
  final String code;
  final AppLocalizations t;
  final VoidCallback onRetry;
  final VoidCallback onTalk;
  final VoidCallback onSettings;
  final VoidCallback onUseChat;
  final VoidCallback onSignIn;
  const _Problem(
      {required this.code,
      required this.t,
      required this.onRetry,
      required this.onTalk,
      required this.onSettings,
      required this.onUseChat,
      required this.onSignIn});

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final retry = (t.agentRetry, onRetry);
    final chat = (t.agentUseChat, onUseChat);
    final again = (t.agentTalk, onTalk);
    final (text, actions) = switch (code) {
      'mic_blocked' => (t.voiceProblemBlocked, [again]),
      'mic_blocked_forever' => (t.voiceProblemBlocked, [(t.voiceOpenSettings, onSettings)]),
      'mic_failed' => (t.voiceProblemMic, [again]),
      'mic_lost' => (t.voiceProblemTaken, [again]),
      'voice_limit' => (t.voiceProblemLimit, const <(String, VoidCallback)>[]),
      'voice_busy' => (t.voiceProblemBusy, const <(String, VoidCallback)>[]),
      'voice_lost' => (t.voiceProblemLost, [again]),
      'voice_time_up' => (t.voiceProblemTime, [again]),
      'stopped' => (t.agentProblemStopped, [retry]),
      'offline' => (t.agentProblemOffline, [retry, chat]),
      'session_expired' => (t.agentProblemSession, [(t.agentSignIn, onSignIn)]),
      'agent_not_configured' => (t.agentProblemOff, [chat]),
      'rate_limited' => (t.agentProblemBusy, [retry]),
      _ when code.endsWith('_limit') => (t.agentProblemLimit, [chat]),
      _ => (t.agentProblemNoAnswer, [retry, chat]),
    };
    return Semantics(
      liveRegion: true,
      container: true,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(20, 12, 20, 0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(text, style: agentText(context, 15.5, color: ext.onSurfaceVariant)),
            Wrap(spacing: 8, children: [
              for (final (label, run) in actions)
                TextButton(
                    style: TextButton.styleFrom(
                        minimumSize: const Size(44, 48), padding: const EdgeInsets.symmetric(horizontal: 4)),
                    onPressed: run,
                    child: Text(label)),
            ]),
          ],
        ),
      ),
    );
  }
}
