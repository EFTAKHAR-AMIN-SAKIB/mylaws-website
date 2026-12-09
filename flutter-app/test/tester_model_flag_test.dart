import 'package:flutter_test/flutter_test.dart';

import 'package:mylaws/core/config/on_device_models.dart';

/// Release 1.2.1 offers Gemma 4 E2B as a Beta by default; `--dart-define=MYLAWS_TESTER_MODEL=false`
/// turns it off. Run this file both ways:
///   flutter test test/tester_model_flag_test.dart
///   flutter test --dart-define=MYLAWS_TESTER_MODEL=false test/tester_model_flag_test.dart
void main() {
  test('no model has passed the benchmark yet', () {
    expect(OnDeviceModels.all.where((m) => m.offered), isEmpty);
  });

  test('the Beta model still needs a capable phone (6 GB RAM)', () {
    expect(OnDeviceModels.gemma4E2b.minRamBytes, 6 * 1024 * 1024 * 1024);
  });

  if (OnDeviceModels.betaPreview) {
    test('default build: Gemma 4 E2B is offered and labelled as a Beta', () {
      expect(OnDeviceModels.offered, same(OnDeviceModels.gemma4E2b));
      expect(OnDeviceModels.isTesterPreview, isTrue);
    });
  } else {
    test('Beta switched off: no model is offered for download', () {
      expect(OnDeviceModels.offered, isNull);
      expect(OnDeviceModels.isTesterPreview, isFalse);
    });
  }
}
