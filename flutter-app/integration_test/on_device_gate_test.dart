// Phase D device run: reads the real device facts through MainActivity's channel and checks what the
// on-device model gate decides on this device. It does not download or run a model.
//   flutter test integration_test/on_device_gate_test.dart --flavor dev -d <device>
// On an x86_64 emulator the expected result is "not offered" (the app runs as x86_64, and the runtime
// ships arm64 only); on an arm64 phone with Android 11+ and enough RAM it is "offered". The printed line
// is the evidence; nothing here measures model speed.
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';

import 'package:mylaws/core/config/on_device_models.dart';
import 'package:mylaws/core/services/device_capability.dart';

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('device facts reach Dart and the gate decides consistently', (tester) async {
    final d = await DeviceCapability.read();
    expect(d.isAndroid, isTrue);
    expect(d.sdkInt, greaterThanOrEqualTo(26));
    expect(d.abis, isNotEmpty);
    expect(d.processArch, isNotEmpty);
    expect(d.totalRamBytes, greaterThan(0));
    expect(d.freeStorageBytes, greaterThan(0));

    const spec = OnDeviceModels.gemma4E2b;
    final reasons = OnDeviceModelGate.check(spec, d, forDownload: true);
    final arm64 = d.processArch == 'aarch64' || d.processArch == 'arm64';
    expect(reasons.contains(ModelGateReason.notArm64), !arm64);
    expect(reasons.contains(ModelGateReason.androidTooOld), d.sdkInt < 30);
    // ignore: avoid_print
    print('GATE sdk=${d.sdkInt} abis=${d.abis.join(',')} processArch=${d.processArch} '
        'ramMB=${d.totalRamBytes ~/ (1024 * 1024)} freeMB=${d.freeStorageBytes ~/ (1024 * 1024)} '
        'unmetered=${d.unmeteredNetwork} reasons=${reasons.map((r) => r.name).join(',')}');
  });
}
