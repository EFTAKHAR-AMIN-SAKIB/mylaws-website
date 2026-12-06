import 'dart:async';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:mylaws/core/config/on_device_models.dart';
import 'package:mylaws/core/services/device_capability.dart';
import 'package:mylaws/core/services/model_file_storage/model_file_storage.dart';
import 'package:mylaws/core/services/model_file_storage/model_file_storage_stub.dart';
import 'package:mylaws/domain/models/pack_state.dart';
import 'package:mylaws/features/downloads/local_model_provider.dart';

const _mb = 1024 * 1024;

/// A small spec so the tests do not stream gigabytes.
const testSpec = OnDeviceModelSpec(
  id: 'test-model',
  displayName: 'Test model',
  family: 'gemma4',
  fileName: 'test-model.litertlm',
  url: 'https://huggingface.co/org/repo/resolve/0123456789abcdef/test-model.litertlm',
  sha256: 'aa11',
  sizeBytes: 10 * _mb,
  minRamBytes: 4 * 1024 * _mb,
  offered: true,
);

DeviceCapability phone({int sdk = 34, bool arm64 = true, int ramGb = 8, int freeGb = 20, bool wifi = true}) =>
    DeviceCapability(
      isAndroid: true,
      sdkInt: sdk,
      abis: arm64 ? const ['arm64-v8a', 'armeabi-v7a'] : const ['x86_64'],
      totalRamBytes: ramGb * 1024 * _mb,
      freeStorageBytes: freeGb * 1024 * _mb,
      unmeteredNetwork: wifi,
    );

MockClient chunks(int count, {int status = 200, List<String>? ranges}) =>
    MockClient.streaming((request, _) async {
      ranges?.add(request.headers['Range'] ?? '');
      final stream = Stream<List<int>>.periodic(const Duration(milliseconds: 10), (_) => List.filled(_mb, 0)).take(count);
      // Like Hugging Face: a Range request gets 206 Partial Content.
      final partial = (request.headers['Range'] ?? '').isNotEmpty;
      return http.StreamedResponse(stream, partial ? 206 : status, contentLength: count * _mb);
    });

ModelFileStorageStub get stub => ModelFileStorage.instance as ModelFileStorageStub;

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUp(() {
    SharedPreferences.setMockInitialValues({});
    ModelFileStorage.instance = ModelFileStorageStub();
  });

  LocalAiModelNotifier make({http.Client? client, DeviceCapability? cap}) => LocalAiModelNotifier(
        httpClient: client,
        spec: testSpec,
        readCapability: () async => cap ?? phone(),
      );

  group('On-device model download, integrity and lifecycle', () {
    test('default configuration is the pinned spec: exact size, commit-pinned URL and SHA-256', () {
      final state = make().state;
      expect(state.status, InstallStatus.notInstalled);
      expect(state.totalBytes, testSpec.sizeBytes);
      expect(state.progress, 0.0);
      expect(state.downloadUrl, testSpec.url);
      expect(state.expectedSha256, testSpec.sha256);
    });

    test('the shipped catalog pins every model to a commit and a SHA-256, on Hugging Face only', () {
      for (final m in OnDeviceModels.all) {
        expect(m.url, startsWith('https://huggingface.co/litert-community/'));
        expect(m.url, matches(RegExp(r'/resolve/[0-9a-f]{40}/')));
        expect(m.url, endsWith('/${m.fileName}'));
        expect(m.sha256, matches(RegExp(r'^[0-9a-f]{64}$')));
        expect(m.sizeBytes, greaterThan(100 * _mb));
      }
    });

    test('start download updates status to downloading; cancel deletes the partial file', () async {
      final n = make(client: chunks(5));
      await n.ready;
      await n.startDownload();
      expect(n.state.status, InstallStatus.downloading);

      await n.cancelDownload();
      expect(n.state.status, InstallStatus.notInstalled);
      expect(await stub.getLocalFileSizeBytes(testSpec.fileName), 0);
    });

    test('pause and resume keeps progress and asks the server for the rest with Range', () async {
      final ranges = <String>[];
      final n = make(client: chunks(8, ranges: ranges));
      await n.ready;
      await n.startDownload();
      await Future.delayed(const Duration(milliseconds: 40));
      await n.pauseDownload();
      expect(n.state.status, InstallStatus.paused);
      final pausedBytes = n.state.downloadedBytes;
      final pausedProgress = n.state.progress;
      expect(pausedBytes, greaterThan(0));

      await n.resumeDownload();
      expect(n.state.status, InstallStatus.downloading);
      expect(n.state.progress, greaterThanOrEqualTo(pausedProgress));
      expect(n.state.downloadedBytes, greaterThanOrEqualTo(pausedBytes));
      expect(ranges.last, 'bytes=$pausedBytes-');

      await n.cancelDownload();
      expect(n.state.status, InstallStatus.notInstalled);
    });

    test('a complete file with the right SHA-256 becomes ready and is remembered as verified', () async {
      stub.mockSha256 = testSpec.sha256;
      final n = make(client: chunks(10));
      await n.ready;
      final done = Completer<void>();
      n.addListener((s) {
        if (s.status == InstallStatus.ready && !done.isCompleted) done.complete();
      });
      await n.startDownload();
      await done.future.timeout(const Duration(seconds: 10));

      expect(n.state.progress, 1.0);
      expect(n.state.isAutoConfigured, true);
      final prefs = await SharedPreferences.getInstance();
      expect(prefs.getBool('key_on_device_model_verified_${testSpec.sha256}'), true);
    });

    test('a complete file with the wrong SHA-256 is deleted and never marked ready', () async {
      stub.mockSha256 = 'ff00';
      final n = make(client: chunks(10));
      await n.ready;
      final done = Completer<void>();
      n.addListener((s) {
        if (s.status == InstallStatus.corrupt && !done.isCompleted) done.complete();
      });
      await n.startDownload();
      await done.future.timeout(const Duration(seconds: 10));

      expect(n.state.issue, ModelDownloadIssue.checksumMismatch);
      expect(await stub.getLocalFileSizeBytes(testSpec.fileName), 0);
      final prefs = await SharedPreferences.getInstance();
      expect(prefs.getBool('key_on_device_model_verified_${testSpec.sha256}'), isNull);
    });

    test('waits for Wi-Fi by default; mobile data only after the citizen allows it', () async {
      var requests = 0;
      final client = MockClient.streaming((_, __) async {
        requests++;
        return http.StreamedResponse(const Stream.empty(), 200, contentLength: 0);
      });
      final n = make(client: client, cap: phone(wifi: false));
      await n.ready;
      await n.startDownload();
      expect(n.state.issue, ModelDownloadIssue.needsWifi);
      expect(n.state.status, InstallStatus.notInstalled);
      expect(requests, 0);

      await n.setAllowMobileData(true);
      await n.startDownload();
      expect(requests, 1);
    });

    test('phones the runtime cannot serve are refused before any download', () async {
      for (final cap in [phone(sdk: 29), phone(arm64: false), phone(ramGb: 3), phone(freeGb: 0)]) {
        var requests = 0;
        final client = MockClient((_) async {
          requests++;
          return http.Response('', 200);
        });
        final n = make(client: client, cap: cap);
        await n.ready;
        await n.startDownload();
        expect(n.state.status, InstallStatus.notInstalled);
        expect(n.state.issue, isNot(ModelDownloadIssue.none));
        expect(requests, 0);
      }
    });

    test('formatted progress and remaining text produce human-readable strings', () {
      const state = LocalAiModelState(
        totalBytes: 807694464, // ~770 MB
        downloadedBytes: 201923616, // ~192 MB (25%)
        progress: 0.25,
        status: InstallStatus.downloading,
      );
      expect(state.getProgressSummary(isBn: true), contains('MB'));
      expect(state.getProgressSummary(isBn: true), contains('২৫%'));
      expect(state.getProgressSummary(isBn: false), contains('193 MB / 770 MB (25%)'));
      final bnRemaining = state.getRemainingText(isBn: true);
      expect(bnRemaining, contains('গতি'));
      expect(bnRemaining, contains('বাকি'));
    });

    test('remove model deletes the file and resets state', () async {
      stub.setMockInstalled(true, sizeBytes: testSpec.sizeBytes);
      final n = make();
      await n.ready;
      await n.removeModel();
      expect(n.state.status, InstallStatus.notInstalled);
      expect(n.state.progress, 0.0);
      expect(n.state.downloadedBytes, 0);
      expect(await stub.getLocalFileSizeBytes(testSpec.fileName), 0);
    });

    test('old GGUF files from earlier versions are deleted at start-up', () async {
      stub.setMockLegacyFile(491400032);
      final n = make();
      await n.ready;
      expect(n.state.legacyBytesFreed, 491400032);
      expect(await stub.deleteLegacyFiles(), 0);
    });
  });
}
