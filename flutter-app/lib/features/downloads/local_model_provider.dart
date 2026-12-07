import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

import '../../core/config/on_device_models.dart';
import '../../core/logging/app_logger.dart';
import '../../core/services/device_capability.dart';
import '../../core/services/model_file_storage/model_file_storage.dart';
import '../../core/services/offline_legal_inference_engine.dart';
import '../../core/services/offline_llm/edge_ai_runtime.dart';
import '../../core/services/offline_llm/grounded_offline_composer.dart';
import '../../domain/models/pack_state.dart';

/// Why a download did not start or did not finish. The UI turns these into words.
enum ModelDownloadIssue {
  none,
  needsWifi,
  deviceUnsupported,
  notEnoughStorage,
  network,
  checksumMismatch,
  runtimeFailed,
}

/// On-device model download (Phase D). The file is pinned to a Hugging Face commit and its SHA-256
/// (lib/core/config/on_device_models.dart); it is only used after the hash matches on the phone.
/// Downloads resume with HTTP Range, wait for Wi-Fi (an unmetered network) unless the citizen allows
/// mobile data, and are refused on phones the runtime cannot serve (OnDeviceModelGate).
class LocalAiModelState {
  final OnDeviceModelSpec spec;
  final int totalBytes;
  final int downloadedBytes;
  final int diskSizeBytes;
  final double progress;
  final InstallStatus status;
  final double speedBytesPerSec;
  final ModelDownloadIssue issue;
  final List<ModelGateReason> gateReasons;
  final bool allowMobileData;
  final bool isAutoConfigured;
  final bool runtimeLoaded;
  final String? localPath;

  /// Bytes freed by deleting files from earlier app versions at start-up.
  final int legacyBytesFreed;

  const LocalAiModelState({
    this.spec = OnDeviceModels.gemma4E2b,
    this.totalBytes = 0,
    this.downloadedBytes = 0,
    this.diskSizeBytes = 0,
    this.progress = 0.0,
    this.status = InstallStatus.notInstalled,
    this.speedBytesPerSec = 0.0,
    this.issue = ModelDownloadIssue.none,
    this.gateReasons = const [],
    this.allowMobileData = false,
    this.isAutoConfigured = false,
    this.runtimeLoaded = false,
    this.localPath,
    this.legacyBytesFreed = 0,
  });

  String get modelId => spec.fileName;
  String get modelName => spec.displayName;
  String get downloadUrl => spec.url;
  String get expectedSha256 => spec.sha256;

  LocalAiModelState copyWith({
    int? totalBytes,
    int? downloadedBytes,
    int? diskSizeBytes,
    double? progress,
    InstallStatus? status,
    double? speedBytesPerSec,
    ModelDownloadIssue? issue,
    List<ModelGateReason>? gateReasons,
    bool? allowMobileData,
    bool? isAutoConfigured,
    bool? runtimeLoaded,
    String? localPath,
    int? legacyBytesFreed,
  }) {
    return LocalAiModelState(
      spec: spec,
      totalBytes: totalBytes ?? this.totalBytes,
      downloadedBytes: downloadedBytes ?? this.downloadedBytes,
      diskSizeBytes: diskSizeBytes ?? this.diskSizeBytes,
      progress: progress ?? this.progress,
      status: status ?? this.status,
      speedBytesPerSec: speedBytesPerSec ?? this.speedBytesPerSec,
      issue: issue ?? this.issue,
      gateReasons: gateReasons ?? this.gateReasons,
      allowMobileData: allowMobileData ?? this.allowMobileData,
      isAutoConfigured: isAutoConfigured ?? this.isAutoConfigured,
      runtimeLoaded: runtimeLoaded ?? this.runtimeLoaded,
      localPath: localPath ?? this.localPath,
      legacyBytesFreed: legacyBytesFreed ?? this.legacyBytesFreed,
    );
  }

  /// Estimated seconds remaining based on download speed
  int get remainingSeconds {
    if (speedBytesPerSec <= 0) return 60;
    final remainingBytes = totalBytes - downloadedBytes;
    if (remainingBytes <= 0) return 0;
    return (remainingBytes / speedBytesPerSec).ceil();
  }

  /// Human-readable progress text, e.g. "২০২ MB / ৪৬৮ MB (৫১%)"
  String getProgressSummary({required bool isBn}) {
    final downloadedMb = (downloadedBytes / (1024 * 1024)).toStringAsFixed(0);
    final totalMb = (totalBytes / (1024 * 1024)).toStringAsFixed(0);
    final pct = (progress * 100).toInt().clamp(0, 100);

    if (isBn) {
      return '${_toBanglaDigits(downloadedMb)} MB / ${_toBanglaDigits(totalMb)} MB (${_toBanglaDigits(pct.toString())}%)';
    }
    return '$downloadedMb MB / $totalMb MB ($pct%)';
  }

  /// Human-readable remaining time & speed text
  String getRemainingText({required bool isBn}) {
    if (status == InstallStatus.paused) {
      return isBn
          ? 'ডাউনলোড স্থগিত / বিরতি (পুনরায় চালু করতে চাপুন)'
          : 'Download paused (tap Resume to continue)';
    }
    final speedMb = (speedBytesPerSec / (1024 * 1024)).toStringAsFixed(1);
    final sec = remainingSeconds;
    final mins = sec ~/ 60;
    final remSec = sec % 60;

    if (isBn) {
      final timePart = mins > 0
          ? '${_toBanglaDigits(mins.toString())} মিনিট ${_toBanglaDigits(remSec.toString())} সেকেন্ড'
          : '${_toBanglaDigits(remSec.toString())} সেকেন্ড';
      return 'গতি: ${_toBanglaDigits(speedMb)} MB/s • বাকি প্রায় $timePart';
    }
    final timePart = mins > 0 ? '${mins}m ${remSec}s' : '${remSec}s';
    return 'Speed: $speedMb MB/s • ~$timePart remaining';
  }

  static String _toBanglaDigits(String input) {
    const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    return input.replaceAllMapped(RegExp('[0-9]'), (m) => bn[int.parse(m[0]!)]);
  }
}

typedef CapabilityReader = Future<DeviceCapability> Function();
typedef RuntimeLoader = Future<LocalLlmRuntime> Function(OnDeviceModelSpec spec, String path);

class LocalAiModelNotifier extends StateNotifier<LocalAiModelState> {
  /// Set once the file's SHA-256 matched; keyed by the hash, so a new pinned file needs a new check.
  static const String _prefVerifiedPrefix = 'key_on_device_model_verified_';
  static const String _prefAllowMobileData = 'key_on_device_model_allow_mobile_data';
  static const String prefInstalledKey = 'key_local_ai_model_installed';

  final http.Client? _customHttpClient;
  final CapabilityReader _readCapability;
  final RuntimeLoader? _loadRuntime;
  http.Client? _httpClient;
  StreamSubscription<List<int>>? _streamSub;
  ModelFileSink? _fileSink;
  DateTime? _lastSpeedCalcTime;
  int _bytesSinceLastSpeedCalc = 0;
  LocalLlmRuntime? _runtime;

  /// Completes when start-up (restore, legacy clean-up) has finished; for tests.
  late final Future<void> ready;

  LocalAiModelNotifier({
    http.Client? httpClient,
    OnDeviceModelSpec? spec,
    CapabilityReader? readCapability,
    RuntimeLoader? loadRuntime,
  })  : _customHttpClient = httpClient,
        _readCapability = readCapability ?? DeviceCapability.read,
        _loadRuntime = loadRuntime,
        super(LocalAiModelState(
          spec: spec ?? OnDeviceModels.offered ?? OnDeviceModels.gemma4E2b,
          totalBytes: (spec ?? OnDeviceModels.offered ?? OnDeviceModels.gemma4E2b).sizeBytes,
        )) {
    ready = _loadPersistedState();
  }

  String get _verifiedKey => '$_prefVerifiedPrefix${state.spec.sha256}';

  Future<void> _loadPersistedState() async {
    try {
      final legacy = await ModelFileStorage.instance.deleteLegacyFiles();
      if (legacy > 0) AppLogger.i('Deleted an old unused model file ($legacy bytes).');

      final prefs = await SharedPreferences.getInstance();
      final cap = await _readCapability();
      final size = await ModelFileStorage.instance.getLocalFileSizeBytes(state.modelId);
      final path = await ModelFileStorage.instance.getModelFilePath(state.modelId);
      final verified = prefs.getBool(_verifiedKey) ?? false;
      final complete = size == state.spec.sizeBytes;

      state = state.copyWith(
        allowMobileData: prefs.getBool(_prefAllowMobileData) ?? false,
        gateReasons: OnDeviceModelGate.check(state.spec, cap),
        legacyBytesFreed: legacy,
        localPath: path,
      );

      if (complete && verified) {
        state = state.copyWith(
          status: InstallStatus.ready,
          progress: 1.0,
          downloadedBytes: size,
          diskSizeBytes: size,
          isAutoConfigured: true,
        );
        await OfflineLegalInferenceEngine.setModelInstalled(true);
        await _activateRuntime(cap);
      } else {
        if (verified) await prefs.remove(_verifiedKey);
        state = state.copyWith(
          status: size > 0 ? InstallStatus.paused : InstallStatus.notInstalled,
          progress: size > 0 ? (size / state.spec.sizeBytes).clamp(0.0, 1.0) : 0.0,
          downloadedBytes: size,
          diskSizeBytes: size,
          isAutoConfigured: false,
        );
        await OfflineLegalInferenceEngine.setModelInstalled(false);
      }
    } catch (e) {
      AppLogger.w('Failed to load on-device model state: ${e.runtimeType}');
    }
  }

  /// Loads the runtime and hands it to the offline engine, only on a phone the gate allows.
  Future<void> _activateRuntime(DeviceCapability cap) async {
    final loader = _loadRuntime;
    final path = state.localPath;
    if (loader == null || path == null) return;
    if (OnDeviceModelGate.check(state.spec, cap).isNotEmpty) return;
    try {
      _runtime = await loader(state.spec, path);
      OfflineLegalInferenceEngine.localRuntime = _runtime;
      state = state.copyWith(runtimeLoaded: true, issue: ModelDownloadIssue.none);
    } catch (e) {
      AppLogger.w('On-device model failed to load: ${e.runtimeType}');
      OfflineLegalInferenceEngine.localRuntime = null;
      state = state.copyWith(runtimeLoaded: false, issue: ModelDownloadIssue.runtimeFailed);
    }
  }

  Future<void>? _loading;

  /// The loaded model, loading it first if the file is installed and verified (used by the offline engine on
  /// the first offline question, so the Downloads screen need not be opened). Null if no model can run.
  Future<LocalLlmRuntime?> ensureRuntime() async {
    await ready;
    if (_runtime != null) return _runtime;
    if (state.status != InstallStatus.ready || state.issue == ModelDownloadIssue.runtimeFailed) return null;
    _loading ??= () async {
      try {
        await _activateRuntime(await _readCapability());
      } finally {
        _loading = null;
      }
    }();
    await _loading;
    return _runtime;
  }

  Future<void> setAllowMobileData(bool allow) async {
    state = state.copyWith(allowMobileData: allow);
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_prefAllowMobileData, allow);
  }

  /// Starts or resumes the download.
  Future<void> startDownload() async {
    if (state.status == InstallStatus.downloading || state.status == InstallStatus.ready) return;

    final cap = await _readCapability();
    final reasons = OnDeviceModelGate.check(state.spec, cap, forDownload: true);
    if (reasons.isNotEmpty) {
      state = state.copyWith(
        gateReasons: reasons,
        issue: reasons.length == 1 && reasons.first == ModelGateReason.notEnoughStorage
            ? ModelDownloadIssue.notEnoughStorage
            : ModelDownloadIssue.deviceUnsupported,
      );
      return;
    }
    if (!cap.unmeteredNetwork && !state.allowMobileData) {
      state = state.copyWith(issue: ModelDownloadIssue.needsWifi);
      return;
    }

    final existingBytes = await ModelFileStorage.instance.getLocalFileSizeBytes(state.modelId);
    if (existingBytes >= state.spec.sizeBytes) {
      await _verifyAndActivate(cap);
      return;
    }

    state = state.copyWith(status: InstallStatus.downloading, issue: ModelDownloadIssue.none);
    _httpClient?.close();
    _httpClient = _customHttpClient ?? http.Client();

    try {
      final request = http.Request('GET', Uri.parse(state.spec.url));
      if (existingBytes > 0) request.headers['Range'] = 'bytes=$existingBytes-';
      final response = await _httpClient!.send(request);
      if (response.statusCode != 200 && response.statusCode != 206) {
        throw http.ClientException('HTTP ${response.statusCode}');
      }

      // 200 instead of 206: the server ignored Range, so start again from 0.
      final resumed = response.statusCode == 206;
      final startBytes = resumed ? existingBytes : 0;
      final total = state.spec.sizeBytes;

      _fileSink =
          await ModelFileStorage.instance.openWriteStream(state.modelId, append: resumed && startBytes > 0);
      state = state.copyWith(totalBytes: total, downloadedBytes: startBytes, diskSizeBytes: startBytes);

      _lastSpeedCalcTime = DateTime.now();
      _bytesSinceLastSpeedCalc = 0;
      var received = startBytes;

      _streamSub = response.stream.listen(
        (chunk) {
          _fileSink?.add(chunk);
          received += chunk.length;
          _bytesSinceLastSpeedCalc += chunk.length;
          final now = DateTime.now();
          final elapsed = now.difference(_lastSpeedCalcTime!).inMilliseconds;
          var speed = state.speedBytesPerSec;
          if (elapsed >= 500) {
            speed = _bytesSinceLastSpeedCalc / (elapsed / 1000.0);
            _bytesSinceLastSpeedCalc = 0;
            _lastSpeedCalcTime = now;
          }
          state = state.copyWith(
            downloadedBytes: received,
            diskSizeBytes: received,
            progress: (received / total).clamp(0.0, 1.0),
            speedBytesPerSec: speed,
          );
        },
        onDone: () async {
          await _closeSink();
          final size = await ModelFileStorage.instance.getLocalFileSizeBytes(state.modelId);
          if (size >= total) {
            await _verifyAndActivate(cap);
          } else {
            state = state.copyWith(
              status: InstallStatus.paused,
              downloadedBytes: size,
              diskSizeBytes: size,
              speedBytesPerSec: 0.0,
              issue: ModelDownloadIssue.network,
            );
          }
        },
        onError: (Object err) async {
          await _closeSink();
          final size = await ModelFileStorage.instance.getLocalFileSizeBytes(state.modelId);
          AppLogger.w('Model download stream error: ${err.runtimeType}');
          state = state.copyWith(
            status: InstallStatus.paused,
            downloadedBytes: size,
            diskSizeBytes: size,
            speedBytesPerSec: 0.0,
            issue: ModelDownloadIssue.network,
          );
        },
        cancelOnError: true,
      );
    } catch (e) {
      await _closeSink();
      final size = await ModelFileStorage.instance.getLocalFileSizeBytes(state.modelId);
      AppLogger.w('Model download did not start: ${e.runtimeType}');
      state = state.copyWith(
        status: size > 0 ? InstallStatus.paused : InstallStatus.notInstalled,
        downloadedBytes: size,
        diskSizeBytes: size,
        issue: ModelDownloadIssue.network,
      );
    }
  }

  /// Checks the SHA-256 of the complete file. A mismatch deletes it; a match marks it ready and loads it.
  Future<void> _verifyAndActivate(DeviceCapability cap) async {
    final size = await ModelFileStorage.instance.getLocalFileSizeBytes(state.modelId);
    final hash = await ModelFileStorage.instance.sha256Of(state.modelId);
    final prefs = await SharedPreferences.getInstance();
    if (size != state.spec.sizeBytes || hash.toLowerCase() != state.spec.sha256) {
      AppLogger.w('Model file failed its SHA-256 check; deleted.');
      await ModelFileStorage.instance.deleteModelFile(state.modelId);
      await prefs.remove(_verifiedKey);
      state = state.copyWith(
        status: InstallStatus.corrupt,
        progress: 0.0,
        downloadedBytes: 0,
        diskSizeBytes: 0,
        speedBytesPerSec: 0.0,
        issue: ModelDownloadIssue.checksumMismatch,
      );
      return;
    }
    await prefs.setBool(_verifiedKey, true);
    await prefs.setBool(prefInstalledKey, true);
    await OfflineLegalInferenceEngine.setModelInstalled(true);
    state = state.copyWith(
      status: InstallStatus.ready,
      progress: 1.0,
      downloadedBytes: size,
      diskSizeBytes: size,
      speedBytesPerSec: 0.0,
      isAutoConfigured: true,
      issue: ModelDownloadIssue.none,
    );
    await _activateRuntime(cap);
  }

  Future<void> _closeSink() async {
    await _fileSink?.flush();
    await _fileSink?.close();
    _fileSink = null;
  }

  Future<void> _stopTransfer() async {
    await _streamSub?.cancel();
    _streamSub = null;
    _httpClient?.close();
    _httpClient = null;
    await _closeSink();
  }

  /// Pauses an active download, keeping the bytes on disk.
  Future<void> pauseDownload() async {
    await _stopTransfer();
    final size = await ModelFileStorage.instance.getLocalFileSizeBytes(state.modelId);
    state = state.copyWith(
        status: InstallStatus.paused, speedBytesPerSec: 0.0, diskSizeBytes: size, downloadedBytes: size);
  }

  Future<void> resumeDownload() async {
    if (state.status != InstallStatus.paused) return;
    await startDownload();
  }

  /// Stops the download and deletes the partial file.
  Future<void> cancelDownload() async {
    await _stopTransfer();
    await ModelFileStorage.instance.deleteModelFile(state.modelId);
    state = state.copyWith(
      status: InstallStatus.notInstalled,
      progress: 0.0,
      downloadedBytes: 0,
      diskSizeBytes: 0,
      speedBytesPerSec: 0.0,
      issue: ModelDownloadIssue.none,
    );
  }

  /// Settings → delete: unloads the model, deletes the file and frees the space.
  Future<void> removeModel() async {
    OfflineLegalInferenceEngine.localRuntime = null;
    final rt = _runtime;
    _runtime = null;
    if (rt is EdgeAiLocalLlmRuntime) {
      try {
        await rt.close();
      } catch (_) {}
    }
    if (_loadRuntime != null) await EdgeAiLocalLlmRuntime.uninstall(state.spec);
    await cancelDownload();
    state = state.copyWith(isAutoConfigured: false, runtimeLoaded: false);
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.remove(_verifiedKey);
      await prefs.setBool(prefInstalledKey, false);
      await OfflineLegalInferenceEngine.setModelInstalled(false);
    } catch (e) {
      AppLogger.w('Failed to clear model state: ${e.runtimeType}');
    }
  }

  @override
  void dispose() {
    _streamSub?.cancel();
    _httpClient?.close();
    _fileSink?.close();
    super.dispose();
  }
}

final localAiModelProvider = StateNotifierProvider<LocalAiModelNotifier, LocalAiModelState>((ref) {
  return LocalAiModelNotifier(loadRuntime: EdgeAiLocalLlmRuntime.load);
});
