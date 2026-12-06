import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Production 1.2.0 (2026-12-06): /ask is prerendered at build time in UTC, and the greeting read the clock during
// render, so a visitor whose hour fell in a different greeting band got React error #418 (hydration mismatch).
// The greeting must read the hour only after mount.
describe('/ask greeting does not read the clock during render', () => {
  const src = readFileSync('src/app/ask/page.tsx', 'utf8');
  const start = src.indexOf('const getGreeting = () => {');
  const body = src.slice(start, src.indexOf('\n  };', start));

  it('getGreeting has no Date call', () => {
    expect(start).toBeGreaterThan(0);
    expect(body).not.toMatch(/new Date\(|Date\.now\(/);
  });

  it('the hour is set in an effect and starts as null', () => {
    expect(src).toMatch(/useState<number \| null>\(null\)/);
    expect(src).toMatch(/useEffect\(\(\) => \{ setHour\(new Date\(\)\.getHours\(\)\); \}, \[\]\)/);
  });
});
