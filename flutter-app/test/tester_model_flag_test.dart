import 'package:flutter_test/flutter_test.dart';

import 'package:mylaws/core/config/on_device_models.dart';

/// The offline model is offered only in tester builds (--dart-define=MYLAWS_TESTER_MODEL=true) until
/// a model passes the benchmark. Run this file both ways:
///   flutter test test/tester_model_flag_test.dart
///   flutter test --dart-define=MYLAWS_TESTER_MODEL=true test/tester_model_flag_test.dart
void main() {
  test('no model has passed the benchmark yet', () {
    expect(OnDeviceModels.all.where((m) => m.offered), isEmpty);
  });

  if (OnDeviceModels.testerPreview) {
    test('tester build: Gemma 4 E2B is offered and labelled as a preview', () {
      expect(OnDeviceModels.offered, same(OnDeviceModels.gemma4E2b));
      expect(OnDeviceModels.isTesterPreview, isTrue);
    });
  } else {
    test('public build: no model is offered for download', () {
      expect(OnDeviceModels.offered, isNull);
      expect(OnDeviceModels.isTesterPreview, isFalse);
    });
  }
}
