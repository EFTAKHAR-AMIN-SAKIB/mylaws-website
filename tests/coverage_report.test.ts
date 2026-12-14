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
    // 1736 + the 5 ORGBDR/BDRIS official notices of Wave 1.1 (act_bdr_official_notices).
    expect(data.layers.provisions).toBe(1741);
    expect(data.layers.activeProvisions + data.layers.repealedProvisions).toBe(data.layers.provisions);
    expect(data.layers.repealedProvisions).toBeGreaterThan(0);
    // Missing topics with 0 active sections must be marked missing (❌)
    const stageC = data.stages.find((s: { code: string }) => s.code === 'C');
    expect(stageC).toBeDefined();
    const boardCert = stageC?.rows.find((r: { id: string }) => r.id === 'board_certificate_correction');
    expect(boardCert).toBeDefined();
    expect(boardCert?.statusKey).toBe('missing');
    expect(boardCert?.statusEmoji).toBe('❌');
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
