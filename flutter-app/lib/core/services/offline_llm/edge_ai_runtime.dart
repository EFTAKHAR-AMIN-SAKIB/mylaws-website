import 'dart:async';

import 'package:flutter_edge_ai/flutter_edge_ai.dart';
import 'package:flutter_edge_ai_litertlm/flutter_edge_ai_litertlm.dart';

import '../../config/on_device_models.dart';
import 'grounded_offline_composer.dart';

/// [LocalLlmRuntime] on flutter_edge_ai + LiteRT-LM. Only created after OnDeviceModelGate allowed the
/// phone (Android 11+, arm64) and the model file passed its SHA-256 check. The file stays the app's:
/// it is installed in place with `fromFile`, and the app deletes it itself.
class EdgeAiLocalLlmRuntime implements LocalLlmRuntime {
  final InferenceModel _model;
  bool _closed = false;
  bool _busy = false;

  /// Hard limit for one reply. On expiry the native generation is stopped (not just abandoned), so the next
  /// question can use the model again.
  static Duration generationLimit = const Duration(seconds: 60);

  EdgeAiLocalLlmRuntime._(this._model);

  static bool _initialized = false;

  /// Loads [spec] from [path]. Throws if the runtime or the model cannot load; the caller then keeps
  /// the deterministic answers.
  static Future<EdgeAiLocalLlmRuntime> load(
      OnDeviceModelSpec spec, String path) async {
    if (!_initialized) {
      await FlutterEdgeAi.initialize(inferenceEngines: [const LiteRtLmEngine()]);
      _initialized = true;
    }
    await FlutterEdgeAi.installModel(
      modelType: modelTypeFor(spec.family),
      fileType: ModelFileType.litertlm,
    ).fromFile(path).install();
    // maxTokens is the context window (prompt + reply); the prompts are at most ~1,200 tokens.
    final model = await FlutterEdgeAi.getActiveModel(maxTokens: 2048);
    return EdgeAiLocalLlmRuntime._(model);
  }

  static ModelType modelTypeFor(String family) => switch (family) {
        'gemma4' => ModelType.gemma4,
        'qwen3' => ModelType.qwen3,
        _ => ModelType.general,
      };

  @override
  bool get isReady => !_closed && !_model.isClosed && !_busy;

  @override
  Future<String> generate({
    required String systemPrompt,
    required String userPrompt,
    int maxTokens = 380,
    double temperature = 0.2,
  }) async {
    if (_busy) throw StateError('model busy');
    _busy = true;
    InferenceModelSession? session;
    try {
      session = await _model.openSession(
        systemInstruction: systemPrompt,
        temperature: temperature,
        maxOutputTokens: maxTokens,
        enableThinking: false,
      );
      await session.addQueryChunk(Message(text: userPrompt, isUser: true));
      final reply = await session.getResponse().timeout(generationLimit, onTimeout: () async {
        try {
          await session!.stopGeneration();
        } catch (_) {}
        throw TimeoutException('on-device reply', generationLimit);
      });
      return stripThinking(reply);
    } finally {
      try {
        await session?.close();
      } catch (_) {}
      _busy = false;
    }
  }

  /// Removes any reasoning block a model printed despite thinking being off.
  static String stripThinking(String s) =>
      s.replaceAll(RegExp(r'<think>[\s\S]*?</think>'), '').trim();

  Future<void> close() async {
    _closed = true;
    await _model.close();
  }

  /// Unregisters the file from flutter_edge_ai (it does not delete a `fromFile` file).
  static Future<void> uninstall(OnDeviceModelSpec spec) async {
    if (!_initialized) return;
    try {
      await FlutterEdgeAi.uninstallModel(spec.fileName);
    } catch (_) {}
  }
}
