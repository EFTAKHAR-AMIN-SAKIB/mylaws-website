import 'package:flutter/widgets.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../app/providers.dart';
import '../../core/logging/app_logger.dart';
import '../../core/services/law_pack/law_pack_files.dart';
import '../../core/services/law_pack/law_pack_manifest.dart';
import '../../core/services/law_pack/law_pack_updater.dart';
import '../../core/services/offline_legal_inference_engine.dart';
import '../../data/local/bundled_pack_repository.dart';

enum LawPackPhase { idle, checking, available, downloading, verifying, installing, success, failed }

class LawPackUiState {
  final LawPackPhase phase;

  /// The update on offer (verified manifest), if any.
  final LawPackManifest? available;
  final bool bannerVisible;
  final int receivedBytes;
  final int totalBytes;
  final LawPackError? error;
  final DateTime? lastChecked;

  /// Result of the last check the citizen asked for (Downloads Center message).
  final LawPackCheckStatus? lastManualCheck;

  /// The downloaded pack in use (null = bundled).
  final String? activeVersion;
  final DateTime? activePublishedAt;
  final bool canRollback;

  /// After a successful install: what is now offline.
  final int? installedProvisionCount;

  /// The pack in use was revoked by the publisher and the app went back.
  final bool revokedNotice;

  const LawPackUiState({
    this.phase = LawPackPhase.idle,
    this.available,
    this.bannerVisible = false,
    this.receivedBytes = 0,
    this.totalBytes = 0,
    this.error,
    this.lastChecked,
    this.lastManualCheck,
    this.activeVersion,
    this.activePublishedAt,
    this.canRollback = false,
    this.installedProvisionCount,
    this.revokedNotice = false,
  });

  bool get busy =>
      phase == LawPackPhase.downloading || phase == LawPackPhase.verifying || phase == LawPackPhase.installing;
  double get progress => totalBytes > 0 ? (receivedBytes / totalBytes).clamp(0.0, 1.0) : 0.0;

  LawPackUiState copyWith({
    LawPackPhase? phase,
    LawPackManifest? Function()? available,
    bool? bannerVisible,
    int? receivedBytes,
    int? totalBytes,
    LawPackError? Function()? error,
    DateTime? Function()? lastChecked,
    LawPackCheckStatus? Function()? lastManualCheck,
    String? Function()? activeVersion,
    DateTime? Function()? activePublishedAt,
    bool? canRollback,
    int? Function()? installedProvisionCount,
    bool? revokedNotice,
  }) =>
      LawPackUiState(
        phase: phase ?? this.phase,
        available: available != null ? available() : this.available,
        bannerVisible: bannerVisible ?? this.bannerVisible,
        receivedBytes: receivedBytes ?? this.receivedBytes,
        totalBytes: totalBytes ?? this.totalBytes,
        error: error != null ? error() : this.error,
        lastChecked: lastChecked != null ? lastChecked() : this.lastChecked,
        lastManualCheck: lastManualCheck != null ? lastManualCheck() : this.lastManualCheck,
        activeVersion: activeVersion != null ? activeVersion() : this.activeVersion,
        activePublishedAt: activePublishedAt != null ? activePublishedAt() : this.activePublishedAt,
        canRollback: canRollback ?? this.canRollback,
        installedProvisionCount:
            installedProvisionCount != null ? installedProvisionCount() : this.installedProvisionCount,
        revokedNotice: revokedNotice ?? this.revokedNotice,
      );
}

/// Drives the over-the-air law-pack UI: home banner, update sheet, Downloads & Offline Center.
class LawPackController extends StateNotifier<LawPackUiState> {
  final LawPackUpdater _updater;
  final Future<void> Function()? _afterSwitch;
  AppLifecycleListener? _lifecycle;
  LawPackCancelToken? _cancel;

  /// Set by the production entrypoints: check on launch and on every resume (at most once per ~12 h).
  /// Tests leave it off, so no widget test ever touches the network.
  static bool autoStart = false;

  LawPackController(this._updater, {Future<void> Function()? afterSwitch, bool? start})
      : _afterSwitch = afterSwitch,
        super(const LawPackUiState()) {
    _init(start ?? autoStart);
  }

  Future<void> _init(bool start) async {
    if (!_updater.enabled) return;
    try {
      await _refreshLocal();
      final cached = await _updater.cachedAvailable();
      if (cached != null && mounted) await _offer(cached);
    } catch (e) {
      AppLogger.w('Law pack state not read: $e');
    }
    if (start && mounted) {
      _lifecycle = AppLifecycleListener(onResume: () => check());
      await check();
    }
  }

  Future<void> _refreshLocal() async {
    await _updater.files.ensureReady();
    final a = _updater.files.active;
    final last = await _updater.lastCheckedAt();
    if (!mounted) return;
    state = state.copyWith(
      activeVersion: () => a?.version,
      activePublishedAt: () => a?.manifest.publishedAt,
      canRollback: _updater.canRollback,
      lastChecked: () => last,
    );
  }

  Future<void> _offer(LawPackManifest? m) async {
    final banner = m != null && await _updater.bannerVisibleFor(m.packVersion);
    if (!mounted) return;
    state = state.copyWith(
      available: () => m,
      bannerVisible: banner,
      phase: state.busy || state.phase == LawPackPhase.success || state.phase == LawPackPhase.failed
          ? state.phase
          : (m != null ? LawPackPhase.available : LawPackPhase.idle),
    );
  }

  /// [manual]: the citizen tapped "Check for updates" (always asks the server, shows the outcome).
  Future<LawPackCheckStatus> check({bool manual = false}) async {
    if (state.busy || !_updater.enabled) return LawPackCheckStatus.disabled;
    if (manual) state = state.copyWith(phase: LawPackPhase.checking, lastManualCheck: () => null);
    LawPackCheckResult r;
    try {
      r = await _updater.check(force: manual);
    } catch (e) {
      r = const LawPackCheckResult(LawPackCheckStatus.failed, error: LawPackError.server);
    }
    if (!mounted) return r.status;
    if (r.rolledBack) {
      await _afterSwitch?.call();
      state = state.copyWith(revokedNotice: true);
    }
    await _refreshLocal();
    if (manual) state = state.copyWith(phase: LawPackPhase.idle, lastManualCheck: () => r.status);
    if (r.status == LawPackCheckStatus.available) {
      await _offer(r.manifest);
    } else if (r.status == LawPackCheckStatus.upToDate || r.status == LawPackCheckStatus.incompatible) {
      await _offer(null);
    }
    return r.status;
  }

  Future<void> install() async {
    final m = state.available;
    if (m == null || state.busy) return;
    _cancel = LawPackCancelToken();
    state = state.copyWith(
      phase: LawPackPhase.downloading,
      receivedBytes: 0,
      totalBytes: m.sizeBytes,
      error: () => null,
      bannerVisible: false,
    );
    try {
      await _updater.install(m, cancel: _cancel, onProgress: (p) {
        if (!mounted) return;
        final phase = switch (p.stage) {
          LawPackStage.downloading => LawPackPhase.downloading,
          LawPackStage.verifying => LawPackPhase.verifying,
          LawPackStage.installing || LawPackStage.reloading => LawPackPhase.installing,
        };
        state = state.copyWith(phase: phase, receivedBytes: p.receivedBytes, totalBytes: p.totalBytes);
      });
      await _afterSwitch?.call();
      if (!mounted) return;
      state = state.copyWith(
        phase: LawPackPhase.success,
        available: () => null,
        installedProvisionCount: () => m.provisionCount,
        revokedNotice: false,
      );
      await _refreshLocal();
    } on LawPackException catch (e) {
      if (!mounted) return;
      state = state.copyWith(phase: LawPackPhase.failed, error: () => e.code);
      await _refreshLocal();
    } catch (e) {
      AppLogger.w('Law pack install failed: $e');
      if (!mounted) return;
      state = state.copyWith(phase: LawPackPhase.failed, error: () => LawPackError.server);
    }
  }

  void cancel() => _cancel?.cancel();

  /// "পরে": hides the banner for this pack for ~3 days (a newer pack shows again at once).
  Future<void> snooze() async {
    final m = state.available;
    state = state.copyWith(bannerVisible: false);
    if (m != null) await _updater.snooze(m.packVersion);
  }

  Future<bool> rollback() async {
    if (state.busy) return false;
    final ok = await _updater.rollback();
    await _afterSwitch?.call();
    await _refreshLocal();
    return ok;
  }

  /// The sheet closed: a finished or failed run goes back to "available" or "idle".
  void settle() {
    if (state.busy) return;
    state = state.copyWith(
      phase: state.available != null ? LawPackPhase.available : LawPackPhase.idle,
      error: () => null,
    );
  }

  void dismissRevokedNotice() => state = state.copyWith(revokedNotice: false);

  @override
  void dispose() {
    _lifecycle?.dispose();
    _cancel?.cancel();
    super.dispose();
  }
}

/// The updater, with a reloader that refreshes every copy of the legal data in place (no restart).
final lawPackUpdaterProvider = Provider<LawPackUpdater>((ref) {
  return LawPackUpdater(files: LawPackFiles.instance, reloader: OfflineLegalInferenceEngine.reloadLawData);
});

final lawPackControllerProvider = StateNotifierProvider<LawPackController, LawPackUiState>((ref) {
  return LawPackController(
    ref.watch(lawPackUpdaterProvider),
    afterSwitch: () async {
      final repo = ref.read(packRepositoryProvider);
      if (repo is BundledPackRepository) await repo.refresh();
    },
  );
});
