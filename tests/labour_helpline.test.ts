import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

/** DIFE's worker helpline is 16357 (dife.gov.bd, lima.dife.gov.bd, read 2026-12-23). People were told 16104. */
const SERVED = [
  'src/data/offices.ts',
  'src/data/legal.generated.ts',
  'src/components/CasePreview.tsx',
  'src/lib/everydayContent.ts',
  'src/lib/workflow.ts',
  'public/packs/mylaws_corpus_latest.json',
  'public/packs/mylaws_offline_rag_compact.json',
  'flutter-app/assets/corpus/provisions.json',
  'flutter-app/assets/offline_bank/bank.json',
  'flutter-app/lib/core/services/offline_legal_inference_engine.dart',
  'flutter-app/lib/core/services/offline_llm/grounded_offline_composer.dart',
];

describe('labour helpline', () => {
  it.each(SERVED)('%s does not give the old number', (file) => {
    const text = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
    expect(text).not.toMatch(/16104|১৬১০৪/);
  });
});
