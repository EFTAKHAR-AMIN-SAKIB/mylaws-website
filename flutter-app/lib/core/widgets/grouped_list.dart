import 'package:flutter/material.dart';

import '../theme/theme_extension.dart';

/// Screen margin used by every list screen.
const double kScreenMargin = 20;

/// A titled card of rows separated by hairlines: the one list pattern for Settings, About and Offline.
class GroupedSection extends StatelessWidget {
  final String? title;
  final String? footer;
  final List<Widget> children;

  /// Where the hairline between rows starts: under the text when the rows have icons.
  final double dividerIndent;

  const GroupedSection({
    super.key,
    this.title,
    this.footer,
    this.dividerIndent = 16,
    required this.children,
  });

  /// For rows that all have a leading icon.
  const GroupedSection.withIcons({
    super.key,
    this.title,
    this.footer,
    required this.children,
  }) : dividerIndent = 54;

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final text = Theme.of(context).textTheme;
    return Padding(
      padding: const EdgeInsets.only(bottom: 28),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (title != null)
            Padding(
              padding: const EdgeInsets.fromLTRB(4, 0, 4, 10),
              child: Semantics(
                header: true,
                child: Text(title!, style: text.titleMedium),
              ),
            ),
          Card(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                for (var i = 0; i < children.length; i++) ...[
                  if (i > 0) Divider(indent: dividerIndent),
                  children[i],
                ],
              ],
            ),
          ),
          if (footer != null)
            Padding(
              padding: const EdgeInsets.fromLTRB(4, 10, 4, 0),
              child: Text(
                footer!,
                style: text.bodySmall?.copyWith(
                    fontSize: 13, height: 1.5, color: ext.onSurfaceVariant),
              ),
            ),
        ],
      ),
    );
  }
}

/// One row: icon, title, an optional line of help, and what it does (chevron, switch, value or button).
class GroupedRow extends StatelessWidget {
  final IconData? icon;
  final String title;
  final String? subtitle;
  final Widget? trailing;
  final VoidCallback? onTap;

  /// Red text and icon, for deleting.
  final bool isDestructive;

  /// Shows a chevron: the row opens another screen.
  final bool opensScreen;

  const GroupedRow({
    super.key,
    this.icon,
    required this.title,
    this.subtitle,
    this.trailing,
    this.onTap,
    this.isDestructive = false,
    this.opensScreen = false,
  });

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final text = Theme.of(context).textTheme;
    final color = isDestructive ? ext.critical : ext.onSurface;
    return InkWell(
      onTap: onTap,
      child: ConstrainedBox(
        constraints: const BoxConstraints(minHeight: 56),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
          child: Row(
            children: [
              if (icon != null) ...[
                Icon(icon,
                    size: 22, color: isDestructive ? ext.critical : ext.primary),
                const SizedBox(width: 16),
              ],
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text(title,
                        style: text.bodyLarge?.copyWith(
                            fontWeight: FontWeight.w500,
                            height: 1.4,
                            color: color)),
                    if (subtitle != null)
                      Padding(
                        padding: const EdgeInsets.only(top: 2),
                        child: Text(
                          subtitle!,
                          style: text.bodySmall?.copyWith(
                              fontSize: 13.5,
                              height: 1.45,
                              color: ext.onSurfaceVariant),
                        ),
                      ),
                  ],
                ),
              ),
              if (trailing != null) ...[const SizedBox(width: 12), trailing!],
              if (opensScreen) ...[
                const SizedBox(width: 8),
                Icon(Icons.chevron_right_rounded,
                    size: 22, color: ext.onSurfaceVariant),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

/// A row whose whole width toggles the switch.
class GroupedSwitchRow extends StatelessWidget {
  final IconData? icon;
  final String title;
  final String? subtitle;
  final bool value;
  final ValueChanged<bool> onChanged;

  const GroupedSwitchRow({
    super.key,
    this.icon,
    required this.title,
    this.subtitle,
    required this.value,
    required this.onChanged,
  });

  @override
  Widget build(BuildContext context) => MergeSemantics(
        child: GroupedRow(
          icon: icon,
          title: title,
          subtitle: subtitle,
          onTap: () => onChanged(!value),
          trailing: Switch(value: value, onChanged: onChanged),
        ),
      );
}

/// A label with a full-width choice under it. Every option is visible, so there is nothing to open.
class GroupedChoiceRow<T extends Object> extends StatelessWidget {
  final String title;
  final T value;
  final Map<T, String> options;
  final ValueChanged<T> onChanged;

  const GroupedChoiceRow({
    super.key,
    required this.title,
    required this.value,
    required this.options,
    required this.onChanged,
  });

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 14, 16, 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(title,
              style: text.bodyLarge
                  ?.copyWith(fontWeight: FontWeight.w500, height: 1.4)),
          const SizedBox(height: 10),
          SegmentedButton<T>(
            showSelectedIcon: false,
            segments: [
              for (final e in options.entries)
                ButtonSegment(
                    value: e.key,
                    label: Text(e.value, textAlign: TextAlign.center)),
            ],
            selected: {value},
            onSelectionChanged: (s) => onChanged(s.first),
          ),
        ],
      ),
    );
  }
}

/// A short status word. Always text, never colour alone.
class StatusTag extends StatelessWidget {
  final String label;
  final Color? color;
  final IconData? icon;

  const StatusTag({super.key, required this.label, this.color, this.icon});

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final c = color ?? ext.onSurfaceVariant;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(
        color: color == null
            ? ext.surfaceContainer
            : color!.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (icon != null) ...[
            Icon(icon, size: 14, color: c),
            const SizedBox(width: 4),
          ],
          Flexible(
            child: Text(label,
                style: Theme.of(context)
                    .textTheme
                    .labelMedium
                    ?.copyWith(fontSize: 12.5, color: c)),
          ),
        ],
      ),
    );
  }
}

/// The search box of the list screens.
class AppSearchField extends StatelessWidget {
  final TextEditingController controller;
  final String hint;
  final String clearLabel;
  final ValueChanged<String> onChanged;

  const AppSearchField({
    super.key,
    required this.controller,
    required this.hint,
    required this.clearLabel,
    required this.onChanged,
  });

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    return TextField(
      controller: controller,
      textInputAction: TextInputAction.search,
      onChanged: onChanged,
      decoration: InputDecoration(
        hintText: hint,
        prefixIcon: Icon(Icons.search, color: ext.onSurfaceVariant),
        suffixIcon: controller.text.isEmpty
            ? null
            : IconButton(
                icon: const Icon(Icons.clear),
                tooltip: clearLabel,
                onPressed: () {
                  controller.clear();
                  onChanged('');
                },
              ),
      ),
    );
  }
}

/// A row of filters that scrolls sideways; the chosen one is filled.
class FilterBar extends StatelessWidget {
  final Map<String, String> options;
  final String selected;
  final ValueChanged<String> onSelected;

  const FilterBar({
    super.key,
    required this.options,
    required this.selected,
    required this.onSelected,
  });

  @override
  Widget build(BuildContext context) {
    final onAction = Theme.of(context).chipTheme.secondaryLabelStyle?.color;
    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      padding: const EdgeInsets.symmetric(horizontal: kScreenMargin),
      child: Row(
        children: [
          for (final e in options.entries)
            Padding(
              padding: const EdgeInsets.only(right: 8),
              child: ChoiceChip(
                label: Text(e.value),
                labelStyle:
                    e.key == selected ? TextStyle(color: onAction) : null,
                selected: e.key == selected,
                onSelected: (_) => onSelected(e.key),
              ),
            ),
        ],
      ),
    );
  }
}

/// Nothing to show yet, and what to do about it.
class EmptyState extends StatelessWidget {
  final IconData icon;
  final String title;
  final String? body;
  final Widget? action;

  const EmptyState({
    super.key,
    required this.icon,
    required this.title,
    this.body,
    this.action,
  });

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final text = Theme.of(context).textTheme;
    return Center(
      child: SingleChildScrollView(
        padding: const EdgeInsets.symmetric(horizontal: 36, vertical: 24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, size: 44, color: ext.primary),
            const SizedBox(height: 16),
            Text(title, textAlign: TextAlign.center, style: text.titleLarge),
            if (body != null) ...[
              const SizedBox(height: 8),
              Text(body!,
                  textAlign: TextAlign.center,
                  style: text.bodyMedium?.copyWith(
                      fontSize: 15, color: ext.onSurfaceVariant)),
            ],
            if (action != null) ...[const SizedBox(height: 20), action!],
          ],
        ),
      ),
    );
  }
}
