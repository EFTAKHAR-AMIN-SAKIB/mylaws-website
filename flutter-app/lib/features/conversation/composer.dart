import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_theme.dart';
import '../../domain/models/user_quota.dart';
import '../voice_typing/dictation_bar.dart';

class Composer extends StatefulWidget {
  final TextEditingController controller;
  final bool isWorking;
  final bool isBangla;
  final UserQuota? quota;
  final VoidCallback onSend;
  final VoidCallback onStop;
  final VoidCallback? onNewChat;
  final ValueChanged<String>? onChanged;

  /// The agent has its own words here, and a shorter limit.
  final String? hintText;
  final String? newChatLabel;
  final int maxLength;

  /// With nothing written, the button on the right starts a spoken talk instead of sending.
  final VoidCallback? onVoice;
  final String? voiceLabel;

  /// Adds a photo of a paper.
  final VoidCallback? onPhoto;
  final String? photoLabel;

  /// Voice typing: a button that writes out what is said into this box.
  final ComposerDictation? dictation;

  const Composer({
    super.key,
    required this.controller,
    required this.isWorking,
    required this.isBangla,
    this.quota,
    required this.onSend,
    required this.onStop,
    this.onNewChat,
    this.onChanged,
    this.hintText,
    this.newChatLabel,
    this.maxLength = 3000,
    this.onVoice,
    this.voiceLabel,
    this.onPhoto,
    this.photoLabel,
    this.dictation,
  });

  @override
  State<Composer> createState() => _ComposerState();
}

class _ComposerState extends State<Composer> {
  int get maxChars => widget.maxLength;
  final FocusNode _focusNode = FocusNode();
  bool _isFocused = false;

  @override
  void initState() {
    super.initState();
    _focusNode.addListener(_handleFocusChanged);
    // Text set by the app (an example card, Clear) must enable or disable Send too, not only typing.
    widget.controller.addListener(_handleTextChanged);
  }

  void _handleTextChanged() {
    if (mounted) setState(() {});
  }

  @override
  void didUpdateWidget(covariant Composer oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.controller != widget.controller) {
      oldWidget.controller.removeListener(_handleTextChanged);
      widget.controller.addListener(_handleTextChanged);
    }
  }

  void _handleFocusChanged() {
    if (mounted && _isFocused != _focusNode.hasFocus) {
      setState(() {
        _isFocused = _focusNode.hasFocus;
      });
    }
  }

  @override
  void dispose() {
    widget.controller.removeListener(_handleTextChanged);
    _focusNode.removeListener(_handleFocusChanged);
    _focusNode.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final text = widget.controller.text;
    // An exhausted online quota never blocks the citizen: the answer then comes from the offline
    // law pack, and the hint says so. The limit shown is the server's, never a hard-coded number.
    final hasQuota = widget.quota == null || !widget.quota!.isExhausted;
    final dictation = widget.dictation;
    // While words are still coming in, the person has not read them yet.
    final dictating = dictation?.active ?? false;
    final canSend = !dictating &&
        text.trim().isNotEmpty && !widget.isWorking && text.length <= maxChars;
    final showCounter = text.length > maxChars - 500;

    final warmSurface = isDark ? AppColors.darkSurface : AppColors.lightSurface;
    // The app's gold accent (as on the drafts and law-pack cards), used for the focus ring and glow.
    final gold = isDark ? const Color(0xFFD8AE6A) : const Color(0xFF8C6735);
    // Warm brown instead of grey, so the shadow sits naturally on the paper-coloured background.
    const shadowInk = Color(0xFF4A3520);
    final still = MediaQuery.of(context).disableAnimations;
    final ease = still ? Duration.zero : const Duration(milliseconds: 220);

    return SafeArea(
      top: false,
      child: AnimatedContainer(
        duration: ease,
        curve: Curves.easeOutCubic,
        margin: const EdgeInsets.fromLTRB(16, 6, 16, 16),
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 7),
        constraints: const BoxConstraints(minHeight: 56),
        decoration: BoxDecoration(
          color: warmSurface,
          borderRadius: BorderRadius.circular(32),
          border: Border.all(
            color: _isFocused
                ? gold.withValues(alpha: isDark ? 0.85 : 0.6)
                : (isDark ? AppColors.darkOutline : AppColors.subtleGridBorder),
            width: _isFocused ? 1.5 : 1.2,
          ),
          boxShadow: [
            // A soft glow while typing; the same two layers at rest, so the change animates smoothly.
            BoxShadow(
              color: (_isFocused ? gold : shadowInk).withValues(
                  alpha: _isFocused
                      ? (isDark ? 0.22 : 0.16)
                      : (isDark ? 0.3 : 0.07)),
              blurRadius: _isFocused ? 22 : 18,
              offset: const Offset(0, 6),
            ),
            BoxShadow(
              color: (isDark ? Colors.black : shadowInk)
                  .withValues(alpha: isDark ? 0.25 : 0.05),
              blurRadius: 4,
              offset: const Offset(0, 1),
            ),
          ],
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            if (showCounter) ...[
              Padding(
                padding: const EdgeInsets.only(bottom: 2, right: 14),
                child: Text(
                  '${text.length} / $maxChars',
                  style: TextStyle(
                    fontSize: 11,
                    color: text.length > maxChars
                        ? (isDark ? AppColors.darkError : AppColors.lightError)
                        : (isDark
                            ? AppColors.darkSecondaryText
                            : AppColors.lightSecondaryText),
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            ],
            AnimatedSize(
              duration: ease,
              curve: Curves.easeOutCubic,
              alignment: Alignment.bottomCenter,
              child: dictating
                  ? DictationBar(dictation: dictation!, accent: gold)
                  : const SizedBox(width: double.infinity),
            ),
            Row(
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                // Left Option: Start New Chat Button (Iconic speech bubble for conversation)
                if (widget.onNewChat != null) ...[
                  Tooltip(
                    message: widget.newChatLabel ??
                        (widget.isBangla
                            ? 'নতুন আলোচনা / New Chat'
                            : 'Start New Chat'),
                    child: InkWell(
                      onTap: widget.isWorking || dictating
                          ? null
                          : () {
                              HapticFeedback.lightImpact();
                              widget.onNewChat?.call();
                            },
                      borderRadius: BorderRadius.circular(21),
                      child: Container(
                        width: 42,
                        height: 42,
                        decoration: BoxDecoration(
                          color: widget.isWorking
                              ? (isDark
                                  ? const Color(0xFF26211C)
                                      .withValues(alpha: 0.4)
                                  : const Color(0xFFEFEAE1)
                                      .withValues(alpha: 0.4))
                              : (isDark
                                  ? const Color(0xFF26211C)
                                  : const Color(0xFFEFEAE1)),
                          shape: BoxShape.circle,
                        ),
                        alignment: Alignment.center,
                        child: _NewChatIcon(
                          size: 21,
                          color: isDark
                              ? const Color(0xFFD8CCA8)
                              : const Color(0xFF423B33),
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                ],

                if (widget.onPhoto != null)
                  IconButton(
                    key: const Key('composer_photo'),
                    style: IconButton.styleFrom(
                      foregroundColor: isDark ? AppColors.darkSecondaryText : AppColors.lightSecondaryText,
                      minimumSize: const Size(48, 48),
                      padding: EdgeInsets.zero,
                    ),
                    tooltip: widget.photoLabel,
                    onPressed: widget.isWorking
                        ? null
                        : () {
                            HapticFeedback.lightImpact();
                            widget.onPhoto?.call();
                          },
                    icon: const Icon(Icons.photo_camera_outlined, size: 23),
                  ),

                // Center: Fully seamless transparent text input (Roomy and legible)
                Expanded(
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 4),
                    child: TextField(
                      focusNode: _focusNode,
                      controller: widget.controller,
                      cursorColor: isDark
                          ? const Color(0xFFD8AE6A)
                          : const Color(0xFF231F1C),
                      enabled: !widget.isWorking,
                      readOnly: dictating,
                      minLines: 1,
                      maxLines: 5,
                      textInputAction: TextInputAction.newline,
                      onChanged: (val) {
                        setState(() {});
                        widget.onChanged?.call(val);
                      },
                      style: TextStyle(
                        fontFamily: 'Hind',
                        fontFamilyFallback: AppTheme.fontFallbacks,
                        fontSize: 16.0,
                        fontWeight: FontWeight.w500,
                        height: 1.45,
                        color: isDark
                            ? AppColors.darkText
                            : const Color(0xFF1E1A17),
                      ),
                      decoration: InputDecoration(
                        filled: false,
                        fillColor: Colors.transparent,
                        isDense: true,
                        hintText: !hasQuota
                            ? (widget.isBangla
                                ? 'আজকের অনলাইন প্রশ্ন শেষ। এখন অফলাইন আইন ভাণ্ডার থেকে উত্তর পাবেন।'
                                : "Today's online questions are used. Answers now come from the offline law pack.")
                            : widget.hintText ??
                                (widget.isBangla
                                    ? 'কী সাহায্য চান? এখানে লিখুন...'
                                    : 'Type or describe your situation...'),
                        hintStyle: TextStyle(
                          fontFamily: 'Hind',
                          fontFamilyFallback: AppTheme.fontFallbacks,
                          fontSize: 15.0,
                          fontWeight: FontWeight.w400,
                          color: !hasQuota
                              ? (isDark
                                  ? const Color(0xFFF59E0B)
                                  : const Color(0xFFD97706))
                              : (isDark
                                  ? AppColors.darkSecondaryText
                                  : AppColors.lightSecondaryText),
                        ),
                        border: InputBorder.none,
                        enabledBorder: InputBorder.none,
                        focusedBorder: InputBorder.none,
                        disabledBorder: InputBorder.none,
                        errorBorder: InputBorder.none,
                        contentPadding: const EdgeInsets.symmetric(
                            horizontal: 4, vertical: 10),
                      ),
                    ),
                  ),
                ),
                if (dictation != null && !widget.isWorking)
                  DictationButton(dictation: dictation, accent: gold),
                SizedBox(width: dictation == null ? 8 : 4),

                // Right Option: High-Contrast Tactile Circular Send / Stop Button
                if (widget.isWorking)
                  IconButton.filled(
                    style: IconButton.styleFrom(
                      // The same ink as Send: stopping is ordinary, and red is kept for real danger.
                      backgroundColor: isDark
                          ? const Color(0xFFF1EDE1)
                          : const Color(0xFF1E1A17),
                      foregroundColor:
                          isDark ? const Color(0xFF141210) : Colors.white,
                      minimumSize: const Size(42, 42),
                      padding: EdgeInsets.zero,
                    ),
                    tooltip: widget.isBangla ? 'থামান' : 'Stop',
                    onPressed: () {
                      HapticFeedback.mediumImpact();
                      widget.onStop();
                    },
                    icon: const Icon(Icons.stop_rounded, size: 22),
                  )
                else if (widget.onVoice != null && text.trim().isEmpty)
                  IconButton(
                    key: const Key('composer_voice'),
                    style: IconButton.styleFrom(
                      backgroundColor: gold.withValues(alpha: isDark ? 0.18 : 0.12),
                      foregroundColor: gold,
                      minimumSize: const Size(48, 48),
                      padding: EdgeInsets.zero,
                    ),
                    tooltip: widget.voiceLabel,
                    onPressed: () {
                      HapticFeedback.lightImpact();
                      widget.onVoice?.call();
                    },
                    icon: const Icon(Icons.mic_rounded, size: 23),
                  )
                else
                  // Grows a little into place when there is something to send.
                  AnimatedScale(
                    scale: canSend ? 1.0 : 0.9,
                    duration: still
                        ? Duration.zero
                        : const Duration(milliseconds: 200),
                    curve: Curves.easeOutBack,
                    child: Container(
                      width: 42,
                      height: 42,
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        boxShadow: canSend
                            ? [
                                BoxShadow(
                                  color: (isDark ? Colors.white : Colors.black)
                                      .withValues(alpha: isDark ? 0.2 : 0.16),
                                  blurRadius: 6,
                                  offset: const Offset(0, 2),
                                ),
                              ]
                            : null,
                      ),
                      child: IconButton.filled(
                        style: IconButton.styleFrom(
                          backgroundColor: canSend
                              ? (isDark
                                  ? const Color(0xFFF1EDE1)
                                  : const Color(0xFF1E1A17))
                              : (isDark
                                  ? const Color(0xFF26211C)
                                  : const Color(0xFFEFEAE1)),
                          foregroundColor: canSend
                              ? (isDark
                                  ? const Color(0xFF141210)
                                  : Colors.white)
                              : (isDark
                                  ? const Color(0xFF6B6258)
                                  : const Color(0xFFA59A8B)),
                          minimumSize: const Size(48, 48),
                          padding: EdgeInsets.zero,
                        ),
                        tooltip: !hasQuota
                            ? (widget.isBangla
                                ? 'অফলাইন উত্তরের জন্য পাঠান'
                                : 'Send for an offline answer')
                            : (widget.isBangla ? 'পাঠান' : 'Send'),
                        onPressed: canSend
                            ? () {
                                HapticFeedback.lightImpact();
                                widget.onSend();
                              }
                            : null,
                        icon: const Icon(Icons.arrow_upward_rounded, size: 21),
                      ),
                    ),
                  ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

/// Iconic speech bubble with a centered plus sign indicating "Start New Chat"
/// rather than conversation history.
class _NewChatIcon extends StatelessWidget {
  final Color color;
  final double size;

  const _NewChatIcon({
    required this.color,
    this.size = 21,
  });

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: size,
      height: size,
      child: Stack(
        alignment: Alignment.center,
        clipBehavior: Clip.none,
        children: [
          Icon(
            Icons.chat_bubble_outline_rounded,
            size: size,
            color: color,
          ),
          IgnorePointer(
            child: Padding(
              padding: EdgeInsets.only(bottom: size * 0.12),
              child: Icon(
                Icons.add_rounded,
                size: (size * 0.52).roundToDouble(),
                color: color,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
