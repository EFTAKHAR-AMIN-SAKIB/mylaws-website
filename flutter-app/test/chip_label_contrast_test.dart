import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:mylaws/core/theme/app_colors.dart';
import 'package:mylaws/core/theme/app_theme.dart';

/// A selected chip is filled with the theme's selected colour. Its label must stay readable on that fill
/// (draft choices, clarification answers): it once used the unselected ink and vanished.
void main() {
  for (final entry in {'light': AppTheme.lightTheme, 'dark': AppTheme.darkTheme}.entries) {
    testWidgets('${entry.key}: a selected chip label is readable on its fill', (tester) async {
      await tester.pumpWidget(MaterialApp(
        theme: entry.value,
        home: Scaffold(
          body: Column(children: [
            FilterChip(label: const Text('on'), selected: true, onSelected: (_) {}),
            FilterChip(label: const Text('off'), selected: false, onSelected: (_) {}),
            ChoiceChip(label: const Text('choice'), selected: true, onSelected: (_) {}),
          ]),
        ),
      ));
      final chip = entry.value.chipTheme;
      Color labelColor(String text) =>
          tester.widget<DefaultTextStyle>(find.ancestor(of: find.text(text), matching: find.byType(DefaultTextStyle)).first).style.color!;

      for (final selected in ['on', 'choice']) {
        expect(AppColors.contrastRatio(labelColor(selected), chip.selectedColor!), greaterThanOrEqualTo(4.5),
            reason: 'selected "$selected" label on the selected fill');
      }
      expect(AppColors.contrastRatio(labelColor('off'), chip.backgroundColor!), greaterThanOrEqualTo(4.5),
          reason: 'unselected label on the chip background');
    });
  }
}
