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

  test('the Beta model is offered to 4 GB phones (Android reports them as about 3.5-3.8 GiB)', () {
    expect(OnDeviceModels.gemma4E2b.minRamBytes, 7 * 1024 * 1024 * 1024 ~/ 2);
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
