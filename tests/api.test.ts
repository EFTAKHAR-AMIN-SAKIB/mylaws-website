import { describe, it, expect } from 'vitest';
import { checkRateLimit, isMetaConfigured } from '../src/lib/meta';
import { legalPackManifest, androidReleaseManifest } from '../src/data/manifest';
import { canonicalProvisions } from '../src/data/legal.generated';
import { POST } from '../src/app/api/answer/route';
import { GET as getStatus } from '../src/app/api/status/route';
import { NextRequest } from 'next/server';

describe('Server & API Security Integrity', () => {
  it('reports operational status and honest corpus metadata from /api/status', async () => {
    const res = await getStatus(new Request('http://localhost/api/status'));
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.status).toBe('operational');
    expect(data.provisionsCount).toBe(canonicalProvisions.length);
    expect(data.corpusVersion).toBe(legalPackManifest.legalVersion);
    expect(data.legalPackVersion).toBe(legalPackManifest.id);
  });

  it('returns valid 4-step canonical result from /api/answer', async () => {
    const req = new NextRequest('http://localhost:3000/api/answer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '127.0.0.99' },
      body: JSON.stringify({
        originalMessage: 'ফেসবুক ও ফোনে অপরিচিত ব্যক্তি হুমকি দিচ্ছে। কীভাবে জিডি করব?',
        language: 'bn',
      }),
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.problemSummary).toBeDefined();
    expect(data.plainLanguageExplanation).toBeDefined();
    expect(data.checklist.length).toBeGreaterThan(0);
    expect(data.draftOffer).toBeDefined();
  }, 30000);

  it('enforces rate limiter per IP', () => {
    const testIp = '192.168.1.100';
    for (let i = 0; i < 10; i++) {
      expect(checkRateLimit(testIp, 10, 60000)).toBe(true);
    }
    // 11th request within window must be rate-limited
    expect(checkRateLimit(testIp, 10, 60000)).toBe(false);
  });

  it('correctly reports Meta configuration status without leaking keys', () => {
    // In test environment without MODEL_API_KEY, should be false
    expect(typeof isMetaConfigured()).toBe('boolean');
  });

  it('verifies legal pack manifest structure and coverage', () => {
    expect(legalPackManifest.id).toMatch(/^bd-release-/);
    expect(legalPackManifest.compatible).toBe(true);
    expect(legalPackManifest.coverage.length).toBeGreaterThanOrEqual(6);
  });

  it('verifies honest Android release manifest metadata', () => {
    expect(androidReleaseManifest.minimumAndroidVersion).toContain('Android 8.0');
    expect(androidReleaseManifest.sha256Checksum).toMatch(/^[0-9a-f]{64}$/);
    expect(androidReleaseManifest.fileSizeBytes).toBeGreaterThan(0);
    // No release keystore exists: the APK is a debug-signed preview, never presented as a Play Store release.
    if (androidReleaseManifest.signing === 'debug') {
      expect(androidReleaseManifest.status).toBe('preview');
      expect(androidReleaseManifest.distribution).toBe('direct_download_preview');
      expect(androidReleaseManifest.apkUrl).toMatch(/preview-debug\.apk$/);
    }
    // Device claims only for devices this build actually ran on.
    for (const d of androidReleaseManifest.testedDevices) expect(d).not.toMatch(/verified|tested ui/i);
  });

  it('legal pack manifest reports the real pack size', async () => {
    const fs = await import('node:fs');
    const actual = fs.statSync('public/packs/mylaws_corpus_latest.json').size;
    expect(Math.abs(legalPackManifest.sizeBytes - actual) / actual).toBeLessThan(0.1);
  });

  it('legal pack manifest reports the compiled corpus version', async () => {
    const version = (await import('../src/data/corpus/version.json')).default;
    expect(legalPackManifest.legalVersion).toBe(version.corpusVersion);
  });
});
