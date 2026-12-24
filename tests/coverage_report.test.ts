import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { buildCoverageData, renderCoverageMarkdown } from '../scripts/coverage_report.mjs';

const ROOT = path.resolve(__dirname, '..');

describe('Section 7 coverage report and lifeEvents.json taxonomy', () => {
  const data = buildCoverageData(ROOT);

  it('covers all 13 life stages (A-M) with zero referential integrity errors', () => {
    expect(data.stages.map((s: any) => s.code)).toEqual([
      'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
    ]);
    expect(data.integrity.errors).toEqual([]);
    expect(data.integrity.unmappedActs).toEqual([]);
    expect(data.integrity.unmappedOfflineTopics).toEqual([]);
    expect(data.totals.topics).toBeGreaterThanOrEqual(69);
    expect(data.evalMeta.hasLifeEventsEval).toBe(true);
    expect(data.evalMeta.lifeEventsCases).toBe(345);
  });

  it('distinguishes active provisions from repealed reference provisions', () => {
    // 1736 + 5 ORGBDR/BDRIS (Wave 1.1) + 4 NID (Wave 1.3) + 3 DIP e-Passport (Wave 1.4) + 5 Education Board (Wave 1.5)
    // + 9 Birth and Death Registration Rules 2018 (Wave 1.1) + Court-fees Act Sch. I Art. 11 (Wave 2.2) + 14 pension, provident fund and Public Service Act sections (Wave 2.4) + 36 education sections (Wave 3.1)
    // + 18 sections for everyday problems (2026-12-23).
    expect(data.layers.provisions).toBe(1831);
    expect(data.layers.activeProvisions + data.layers.repealedProvisions).toBe(data.layers.provisions);
    expect(data.layers.repealedProvisions).toBeGreaterThan(0);
    // Wave 1.5: board_certificate_correction is now covered; missing topics with 0 active sections remain ❌.
    const stageC = data.stages.find((s: { code: string }) => s.code === 'C');
    expect(stageC).toBeDefined();
    const boardCert = stageC?.rows.find((r: { id: string }) => r.id === 'board_certificate_correction');
    expect(boardCert).toBeDefined();
    expect(boardCert?.statusKey).toBe('good');
    expect(boardCert?.statusEmoji).toBe('✅');
    // Wave 3.1: compulsory primary education now has sections but no offline topic, so it is 🟡.
    const primaryEdu = stageC?.rows.find((r: { id: string }) => r.id === 'compulsory_primary_education');
    expect(primaryEdu).toBeDefined();
    expect(primaryEdu?.statusKey).toBe('partial');
    expect(primaryEdu?.statusEmoji).toBe('🟡');
    const stageH = data.stages.find((s: { code: string }) => s.code === 'H');
    const mentalHealth = stageH?.rows.find((r: { id: string }) => r.id === 'mental_health');
    expect(mentalHealth).toBeDefined();
    expect(mentalHealth?.statusKey).toBe('missing');
    expect(mentalHealth?.statusEmoji).toBe('❌');
  });

  it('renders docs/coverage/COVERAGE.md with every stage and summary table', () => {
    const md = renderCoverageMarkdown(data);
    expect(md).toContain('# MyLaws Coverage Report');
    expect(md).toContain('## Coverage by Life Stage (A–M)');
    for (const stage of data.stages) {
      expect(md).toContain(`### ${stage.code}. ${stage.titleEn}`);
    }
    const diskPath = path.join(ROOT, 'docs/coverage/COVERAGE.md');
    expect(fs.existsSync(diskPath)).toBe(true);
    const disk = fs.readFileSync(diskPath, 'utf8');
    expect(disk).toContain(data.corpusVersion);
  });
});
