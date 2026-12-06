import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';

import '../config/on_device_models.dart';

/// What the phone offers for an on-device model, read through MainActivity (channel bd.mylaws.app/device).
class DeviceCapability {
  final bool isAndroid;
  final int sdkInt;
  final List<String> abis;

  /// os.arch of the app process (aarch64 on an arm64 phone); empty when unknown.
  final String processArch;
  final int totalRamBytes;
  final int freeStorageBytes;
  final bool unmeteredNetwork;

  const DeviceCapability({
    required this.isAndroid,
    required this.sdkInt,
    required this.abis,
    this.processArch = '',
    required this.totalRamBytes,
    required this.freeStorageBytes,
    required this.unmeteredNetwork,
  });

  static const unknown = DeviceCapability(
      isAndroid: false,
      sdkInt: 0,
      abis: [],
      totalRamBytes: 0,
      freeStorageBytes: 0,
      unmeteredNetwork: false);

  static const _channel = MethodChannel('bd.mylaws.app/device');

  static Future<DeviceCapability> read() async {
    if (kIsWeb || defaultTargetPlatform != TargetPlatform.android) {
      return unknown;
    }
    try {
      final m = await _channel.invokeMapMethod<String, Object?>('capabilities');
      if (m == null) return unknown;
      return DeviceCapability(
        isAndroid: true,
        sdkInt: (m['sdkInt'] as num?)?.toInt() ?? 0,
        abis: ((m['abis'] as List?) ?? const []).map((e) => '$e').toList(),
        processArch: (m['processArch'] as String?) ?? '',
        totalRamBytes: (m['totalRamBytes'] as num?)?.toInt() ?? 0,
        freeStorageBytes: (m['freeStorageBytes'] as num?)?.toInt() ?? 0,
        unmeteredNetwork: m['unmetered'] == true,
      );
    } catch (_) {
      return unknown;
    }
  }
}

enum ModelGateReason {
  notAndroid,
  androidTooOld,
  notArm64,
  notEnoughRam,
  notEnoughStorage
}

/// Whether [spec] may run on this phone. The LiteRT-LM runtime ships only arm64-v8a and its native
/// library fails to load below Android 11 (API 30), so the app (minSdk 26) never loads it there.
class OnDeviceModelGate {
  static const minSdk = 30;

  /// Reasons the model cannot run here; empty means it can. [forDownload] also checks free storage.
  static List<ModelGateReason> check(OnDeviceModelSpec spec, DeviceCapability d,
      {bool forDownload = false}) {
    if (!d.isAndroid) return const [ModelGateReason.notAndroid];
    final out = <ModelGateReason>[];
    if (d.sdkInt < minSdk) out.add(ModelGateReason.androidTooOld);
    if (!runsArm64(d)) out.add(ModelGateReason.notArm64);
    if (d.totalRamBytes < spec.minRamBytes) {
      out.add(ModelGateReason.notEnoughRam);
    }
    if (forDownload && d.freeStorageBytes < spec.minFreeBytes) {
      out.add(ModelGateReason.notEnoughStorage);
    }
    return out;
  }

  /// The app process itself is arm64 (not only able to translate arm64 code, like an x86_64 emulator).
  static bool runsArm64(DeviceCapability d) => d.processArch.isNotEmpty
      ? d.processArch == 'aarch64' || d.processArch == 'arm64'
      : d.abis.isNotEmpty && d.abis.first == 'arm64-v8a';

  /// Can the runtime be loaded at all (independent of a model)?
  static bool runtimeSupported(DeviceCapability d) =>
      d.isAndroid && d.sdkInt >= minSdk && runsArm64(d);
}
