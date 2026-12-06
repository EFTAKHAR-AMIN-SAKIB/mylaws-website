// Phase D: the pieces between the bundled pack and the on-device model.
import 'package:flutter_test/flutter_test.dart';

import 'package:mylaws/core/config/on_device_models.dart';
import 'package:mylaws/core/data/legal_provisions_catalog.dart';
import 'package:mylaws/core/services/device_capability.dart';
import 'package:mylaws/core/services/offline_llm/edge_ai_runtime.dart';
import 'package:mylaws/core/services/offline_llm/grounded_offline_composer.dart';

import 'local_model_provider_test.dart' show phone;

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  setUpAll(LegalProvisionsCatalog.initialize);

  test('only real pack records may feed the model: no made-up fallback records', () {
    // getById invents a record for an unknown id (kept for display); getBundledById never does.
    expect(LegalProvisionsCatalog.getById('acquisition-999'), isNotNull);
    expect(LegalProvisionsCatalog.getBundledById('acquisition-999'), isNull);
    expect(LegalProvisionsCatalog.getBundledById('labour-123'), isNotNull);
    expect(LegalProvisionsCatalog.getBundledById('labor-123')?.id, LegalProvisionsCatalog.getBundledById('labour-123')?.id);
  });

  test('GroundingSource.fromRecord uses the record\'s checked fields in the answer language', () {
    final r = LegalProvisionsCatalog.getBundledById('labour-123')!;
    final bn = GroundingSource.fromRecord(r, isBangla: true);
    final en = GroundingSource.fromRecord(r, isBangla: false);
    expect(bn.id, 'labour-123');
    expect(bn.plainExplanation, r.plainExplanation!.trim());
    expect(bn.actAndSection, contains(r.getActName(true)));
    expect(en.plainExplanation, (r.plainExplanationEn ?? r.plainExplanation)!.trim());
    expect(en.actAndSection, contains('123'));
    // Every number in the source survives into the grounding text the validator checks against.
    expect(OfflineGroundingValidator.ungroundedClaims('ধারা 123', [bn.groundingText]), isEmpty);
  });

  test('the runtime is offered only on Android 11+ arm64 with enough RAM (and storage for downloads)', () {
    const spec = OnDeviceModels.gemma4E2b;
    expect(OnDeviceModelGate.check(spec, phone()), isEmpty);
    expect(OnDeviceModelGate.check(spec, phone(sdk: 29)), contains(ModelGateReason.androidTooOld));
    expect(OnDeviceModelGate.check(spec, phone(arm64: false)), contains(ModelGateReason.notArm64));
    expect(OnDeviceModelGate.check(spec, phone(ramGb: 4)), contains(ModelGateReason.notEnoughRam));
    expect(OnDeviceModelGate.check(spec, phone(freeGb: 2)), isEmpty);
    expect(OnDeviceModelGate.check(spec, phone(freeGb: 2), forDownload: true), [ModelGateReason.notEnoughStorage]);
    expect(OnDeviceModelGate.check(spec, DeviceCapability.unknown), [ModelGateReason.notAndroid]);
    expect(OnDeviceModelGate.runtimeSupported(phone(sdk: 29)), isFalse);
  });

  test('reasoning blocks are removed from a reply', () {
    expect(EdgeAiLocalLlmRuntime.stripThinking('<think>plan</think>\n\nউত্তর'), 'উত্তর');
    expect(EdgeAiLocalLlmRuntime.stripThinking('plain'), 'plain');
  });
}
