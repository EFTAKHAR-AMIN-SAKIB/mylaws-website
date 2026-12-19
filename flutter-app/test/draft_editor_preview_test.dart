import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:mylaws/core/theme/app_theme.dart';
import 'package:mylaws/domain/models/draft_document.dart';
import 'package:mylaws/features/drafts/draft_editor_screen.dart';

/// The preview must show what the form holds now, also when the reader opens it with the tab rather than
/// the "View A4 Preview" button (it once showed the draft as it was when the screen opened).
void main() {
  testWidgets('opening the Preview tab shows the facts just typed and the default date', (tester) async {
    tester.view.physicalSize = const Size(900, 1800);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);

    const type = DocumentType.domestic_violence;
    await tester.pumpWidget(ProviderScope(
      child: MaterialApp(
        theme: AppTheme.lightTheme,
        home: DraftEditorScreen(type: type, initialDraft: DraftDocument.createDefault(type: type)),
      ),
    ));
    await tester.pumpAndSettle();

    await tester.enterText(find.byType(TextField).first, 'Rahima Khatun');
    await tester.pump();

    await tester.tap(find.byType(Tab).at(1));
    await tester.pumpAndSettle();

    expect(find.textContaining('Rahima Khatun', findRichText: true), findsWidgets);
    // The application date defaults to today, so the preview must not ask for it.
    expect(find.textContaining('আবেদনের তারিখ লিখুন', findRichText: true), findsNothing);
  });
}
