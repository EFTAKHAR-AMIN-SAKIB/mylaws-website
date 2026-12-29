// Real fonts and PNG renders for widget tests (test renders, not phone screenshots).
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';

const _shots = String.fromEnvironment('SHOTS');

Future<void> loadAppFonts() async {
  const files = {
    'AnekBangla': ['anek_400', 'anek_500', 'anek_600'],
    'Hind': ['hind_regular', 'hind_medium', 'hind_semibold'],
    'Newsreader': ['newsreader_medium', 'newsreader_semibold'],
    'NotoSansBengali': ['bangla'],
  };
  for (final f in files.entries) {
    final loader = FontLoader(f.key);
    for (final name in f.value) {
      loader.addFont(rootBundle.load('assets/fonts/$name.ttf'));
    }
    await loader.load();
  }
  await (FontLoader('MaterialIcons')
        ..addFont(rootBundle.load('fonts/MaterialIcons-Regular.otf')))
      .load();
}

/// A phone of [size] at [scale] text, reset after the test.
void usePhone(WidgetTester tester, {Size size = const Size(360, 760), double textScale = 1}) {
  tester.view.devicePixelRatio = 2;
  tester.view.physicalSize = size * 2;
  tester.platformDispatcher.textScaleFactorTestValue = textScale;
  addTearDown(tester.view.reset);
  addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
}

/// Saves the screen as a PNG when the tests run with --dart-define=SHOTS=<folder>.
Future<void> shoot(WidgetTester tester, String name) async {
  if (_shots.isEmpty) return;
  await tester.runAsync(() async {
    for (final e in find.byType(Image).evaluate()) {
      await precacheImage((e.widget as Image).image, e);
    }
  });
  await tester.pump();
  final layer = tester.binding.renderViews.first.debugLayer! as OffsetLayer;
  await tester.runAsync(() async {
    final image = await layer.toImage(Offset.zero & tester.view.physicalSize);
    final png = await image.toByteData(format: ui.ImageByteFormat.png);
    File('$_shots/$name.png')
      ..parent.createSync(recursive: true)
      ..writeAsBytesSync(png!.buffer.asUint8List());
  });
}
