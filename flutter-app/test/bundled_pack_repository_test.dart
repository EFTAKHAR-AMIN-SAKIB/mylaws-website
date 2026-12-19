import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:mylaws/core/utils/l10n.dart';
import 'package:mylaws/app/providers.dart';
import 'package:mylaws/core/config/on_device_models.dart';
import 'package:mylaws/core/theme/app_theme.dart';
import 'package:mylaws/data/local/bundled_pack_repository.dart';
import 'package:mylaws/domain/models/pack_state.dart';
import 'package:mylaws/features/downloads/downloads_screen.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  final version = jsonDecode(File('assets/corpus/version.json').readAsStringSync()) as Map<String, dynamic>;

  test('pack info comes from the bundled assets, matching version.json', () async {
    final info = await BundledPackRepository().info();
    expect(info.corpusVersion, version['corpusVersion']);
    expect(info.contentHash, version['contentHash']);
    expect(info.provisionCount, (jsonDecode(File('assets/corpus/provisions.json').readAsStringSync()) as List).length);
    expect(info.actsCount, (jsonDecode(File('assets/corpus/acts.json').readAsStringSync()) as List).length);
    expect(info.categories, isNotEmpty);
    expect(info.sizeBytes, greaterThan(0));
  });

  test('pack state is ready with the real version and hash', () async {
    final state = await BundledPackRepository().checkForUpdates();
    expect(state.status, InstallStatus.ready);
    expect(state.legalVersion, version['corpusVersion']);
    expect(state.sha256, version['contentHash']);
  });

  testWidgets('Downloads screen shows real counts and no model download', (tester) async {
    SharedPreferences.setMockInitialValues({});
    final repo = BundledPackRepository();
    final info = await tester.runAsync(() => repo.info());
    await tester.pumpWidget(ProviderScope(
      overrides: [packRepositoryProvider.overrideWithValue(repo)],
      child: MaterialApp(theme: AppTheme.lightTheme, home: const DownloadsScreen()),
    ));
    await tester.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 50)));
    await tester.pump();

    expect(find.textContaining(uiCount(info!.provisionCount, false)), findsWidgets);
    expect(find.textContaining('${info.actsCount}'), findsWidgets);
    if (OnDeviceModels.betaPreview) {
      // 1.2.1: the Beta model is offered, always with its Beta notice.
      expect(find.byKey(const Key('local_model_tester_preview')), findsOneWidget);
    } else {
      expect(find.textContaining('468'), findsNothing);
      expect(find.textContaining('808'), findsNothing);
      expect(find.byKey(const Key('local_model_coming_soon')), findsOneWidget);
      expect(find.text('Download'), findsNothing);
      expect(find.byKey(const Key('local_model_free_space')), findsNothing);
    }
  });
}
