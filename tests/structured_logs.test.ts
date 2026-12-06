import { describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { errorFields, logEvent } from '../src/lib/log';

describe('structured logs', () => {
  it('one JSON line with ts, level and event; identifiers kept', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const line = logEvent('warn', 'quota_check_failed', { route: 'answer', ok: false, n: 3 });
    const o = JSON.parse(line);
    expect(o).toMatchObject({ level: 'warn', event: 'quota_check_failed', route: 'answer', ok: false, n: 3 });
    expect(Date.parse(o.ts)).not.toBeNaN();
    expect(spy).toHaveBeenCalledWith(line);
    spy.mockRestore();
  });

  it('free text, Bangla, URLs with keys and long strings are redacted', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const o = JSON.parse(
      logEvent('info', 'x', {
        q: 'my husband beat me',
        bn: 'মালিক বেতন দেয়নি',
        url: 'https://api.example.com/v1?key=abc',
        long: 'a'.repeat(81),
        ok: 'gemini-2.5-flash',
      })
    );
    expect(o.q).toBe('[redacted]');
    expect(o.bn).toBe('[redacted]');
    expect(o.url).toBe('[redacted]');
    expect(o.long).toBe('[redacted]');
    expect(o.ok).toBe('gemini-2.5-flash');
  });

  it('errors are logged by name and status, never by message', () => {
    const e = Object.assign(new TypeError('prompt was: my landlord evicted me'), { status: 503 });
    expect(errorFields(e)).toEqual({ error: 'TypeError', status: 503 });
    expect(JSON.stringify(errorFields(e))).not.toContain('landlord');
  });

  it('server code logs only through logEvent', () => {
    const roots = ['src/app/api', 'src/lib'];
    const clientOnly = new Set(['src/lib/conversations.ts', 'src/lib/log.ts']);
    const offenders: string[] = [];
    const walk = (d: string) => {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const p = path.join(d, e.name).replace(/\\/g, '/');
        if (e.isDirectory()) walk(p);
        else if (/\.tsx?$/.test(e.name) && !clientOnly.has(p) && /console\.(log|warn|error|info)\(/.test(fs.readFileSync(p, 'utf8'))) offenders.push(p);
      }
    };
    roots.forEach(walk);
    expect(offenders).toEqual([]);
  });
});
