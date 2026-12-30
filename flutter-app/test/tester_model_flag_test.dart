import 'package:flutter_test/flutter_test.dart';

import 'package:mylaws/core/config/on_device_models.dart';

/// No model is offered: the app ships no model runtime since 1.2.6.
void main() {
  test('no model has passed the benchmark yet', () {
    expect(OnDeviceModels.all.where((m) => m.offered), isEmpty);
  });

  test('the Beta model is offered to 4 GB phones (Android reports them as about 3.5-3.8 GiB)', () {
    expect(OnDeviceModels.gemma4E2b.minRamBytes, 7 * 1024 * 1024 * 1024 ~/ 2);
  });

  test('Beta switched off: no model is offered for download', () {
    expect(OnDeviceModels.offered, isNull);
    expect(OnDeviceModels.isTesterPreview, isFalse);
  });
}
