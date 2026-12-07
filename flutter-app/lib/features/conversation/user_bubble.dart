import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../core/theme/app_colors.dart';
import '../../l10n/app_localizations.dart';

/// The citizen's message. Tap it for Copy and Edit; Edit turns the bubble into an editor, and Send asks the
/// question again (the answers after it are replaced), like other chat apps.
class UserBubble extends StatefulWidget {
  final String text;
  final bool isBangla;

  /// Null when editing is not allowed (an answer is being written).
  final ValueChanged<String>? onEditSubmitted;

  const UserBubble({
    super.key,
    required this.text,
    this.isBangla = true,
    this.onEditSubmitted,
  });

  @override
  State<UserBubble> createState() => _UserBubbleState();
}

class _UserBubbleState extends State<UserBubble> {
  bool _showActions = false;
  bool _editing = false;
  late final TextEditingController _controller = TextEditingController(text: widget.text);
  final FocusNode _focus = FocusNode();
  Timer? _revealTimer;

  @override
  void didUpdateWidget(UserBubble old) {
    super.didUpdateWidget(old);
    if (old.onEditSubmitted != null && widget.onEditSubmitted == null && _editing) {
      setState(() => _editing = false);
    }
  }

  @override
  void dispose() {
    _revealTimer?.cancel();
    _controller.dispose();
    _focus.dispose();
    super.dispose();
  }

  void _startEdit() {
    HapticFeedback.selectionClick();
    _controller.text = widget.text;
    _controller.selection = TextSelection.collapsed(offset: _controller.text.length);
    setState(() {
      _editing = true;
      _showActions = false;
    });
    WidgetsBinding.instance.addPostFrameCallback((_) => _focus.requestFocus());
    // Once the keyboard is up, bring the whole editor (with Cancel and Send) to the top of the thread, so the
    // composer and the scroll-down button do not cover it.
    _revealTimer?.cancel();
    _revealTimer = Timer(const Duration(milliseconds: 450), () {
      if (!mounted || !_editing) return;
      Scrollable.ensureVisible(
        context,
        alignment: 0.02,
        duration: const Duration(milliseconds: 260),
        curve: Curves.easeOutCubic,
      );
    });
  }

  void _submit() {
    final t = _controller.text.trim();
    if (t.isEmpty) return;
    setState(() => _editing = false);
    if (t != widget.text.trim()) widget.onEditSubmitted?.call(t);
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final l10n = lookupAppLocalizations(Locale(widget.isBangla ? 'bn' : 'en'));
    final primary = isDark ? AppColors.darkPrimary : AppColors.lightPrimary;
    final textColor = isDark ? AppColors.darkText : AppColors.lightText;
    final muted = isDark ? AppColors.darkSecondaryText : AppColors.lightSecondaryText;
    final maxWidth = MediaQuery.of(context).size.width * (_editing ? 0.92 : 0.82);

    final bubble = AnimatedContainer(
      duration: const Duration(milliseconds: 220),
      curve: Curves.easeOutCubic,
      constraints: BoxConstraints(maxWidth: maxWidth),
      padding: EdgeInsets.fromLTRB(16, 12, 16, _editing ? 8 : 12),
      decoration: BoxDecoration(
        color: isDark ? AppColors.darkPrimaryContainer : AppColors.lightPrimaryContainer,
        borderRadius: const BorderRadius.only(
          topLeft: Radius.circular(18),
          topRight: Radius.circular(18),
          bottomLeft: Radius.circular(18),
          bottomRight: Radius.circular(6),
        ),
        border: Border.all(
          color: primary.withValues(alpha: _editing || _showActions ? 0.6 : 0.25),
          width: _editing ? 1.4 : 0.8,
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: isDark ? 0.18 : 0.035),
            blurRadius: 8,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: _editing
          ? Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              mainAxisSize: MainAxisSize.min,
              children: [
                TextField(
                  key: const Key('user_bubble_editor'),
                  controller: _controller,
                  focusNode: _focus,
                  minLines: 1,
                  maxLines: 8,
                  textInputAction: TextInputAction.newline,
                  style: TextStyle(fontSize: 15, height: 1.45, color: textColor),
                  decoration: InputDecoration(
                    isCollapsed: true,
                    filled: false,
                    border: InputBorder.none,
                    enabledBorder: InputBorder.none,
                    focusedBorder: InputBorder.none,
                    hintText: l10n.messageEditHint,
                    hintStyle: TextStyle(color: muted),
                  ),
                ),
                const SizedBox(height: 8),
                Text(l10n.messageEditNote, style: TextStyle(fontSize: 11.5, color: muted, height: 1.3)),
                const SizedBox(height: 4),
                Row(
                  mainAxisAlignment: MainAxisAlignment.end,
                  children: [
                    TextButton(
                      onPressed: () => setState(() => _editing = false),
                      child: Text(l10n.messageEditCancel),
                    ),
                    const SizedBox(width: 6),
                    FilledButton.icon(
                      key: const Key('user_bubble_send_edit'),
                      style: FilledButton.styleFrom(
                        visualDensity: VisualDensity.compact,
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                      ),
                      onPressed: _submit,
                      icon: const Icon(Icons.arrow_upward_rounded, size: 16),
                      label: Text(l10n.messageEditSend),
                    ),
                  ],
                ),
              ],
            )
          : Text(
              widget.text,
              style: TextStyle(fontSize: 15, height: 1.45, color: textColor),
            ),
    );

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.end,
        children: [
          GestureDetector(
            behavior: HitTestBehavior.opaque,
            onTap: _editing ? null : () => setState(() => _showActions = !_showActions),
            onLongPress: _editing || widget.onEditSubmitted == null ? null : _startEdit,
            child: bubble,
          ),
          AnimatedSize(
            duration: const Duration(milliseconds: 200),
            curve: Curves.easeOutCubic,
            child: _showActions && !_editing
                ? Padding(
                    padding: const EdgeInsets.only(top: 4),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        _ActionChip(
                          icon: Icons.copy_rounded,
                          label: l10n.messageCopy,
                          color: muted,
                          onTap: () async {
                            await Clipboard.setData(ClipboardData(text: widget.text));
                            if (!context.mounted) return;
                            setState(() => _showActions = false);
                            ScaffoldMessenger.maybeOf(context)?.showSnackBar(
                              SnackBar(content: Text(l10n.messageCopied), duration: const Duration(seconds: 1)),
                            );
                          },
                        ),
                        if (widget.onEditSubmitted != null)
                          _ActionChip(
                            key: const Key('user_bubble_edit'),
                            icon: Icons.edit_outlined,
                            label: l10n.messageEdit,
                            color: muted,
                            onTap: _startEdit,
                          ),
                      ],
                    ),
                  )
                : const SizedBox(width: double.infinity),
          ),
        ],
      ),
    );
  }
}

class _ActionChip extends StatelessWidget {
  final IconData icon;
  final String label;
  final Color color;
  final VoidCallback onTap;

  const _ActionChip({super.key, required this.icon, required this.label, required this.color, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return InkWell(
      borderRadius: BorderRadius.circular(10),
      onTap: onTap,
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, size: 15, color: color),
            const SizedBox(width: 5),
            Text(label, style: TextStyle(fontSize: 12.5, color: color, fontWeight: FontWeight.w600)),
          ],
        ),
      ),
    );
  }
}
