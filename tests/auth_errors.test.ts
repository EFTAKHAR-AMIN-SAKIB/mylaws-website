/** Sign-in errors are plain words with a next step: no provider text, codes, setup steps or infrastructure names. */
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { authErrorCode, authErrorMessage, type AuthAction } from '../src/lib/authErrors';

const TECHNICAL = /firebase|console|vercel|domain|auth\/|credential|cloudflare|\bD1\b|ফায়ারবেস|ডোমেন|ক্লাউডফ্লেয়ার/i;
const CODES = [
  'auth/popup-closed-by-user', 'auth/popup-blocked', 'auth/cancelled-popup-request', 'auth/unauthorized-domain',
  'auth/email-already-in-use', 'auth/wrong-password', 'auth/invalid-credential', 'auth/user-not-found',
  'auth/invalid-email', 'auth/weak-password', 'auth/too-many-requests', 'auth/network-request-failed',
  'auth/user-disabled', 'auth/operation-not-allowed', 'auth/internal-error', 'auth/something-new',
];

describe('Sign-in error messages', () => {
  it.each(['google', 'login', 'signup', 'reset'] as AuthAction[])('%s: short, plain and bilingual for every code', (action) => {
    for (const code of CODES) {
      const err = Object.assign(new Error(`Firebase: Error (${code}).`), { code });
      const { bn, en } = authErrorMessage(err, action);
      for (const text of [bn, en]) {
        expect(text).not.toMatch(TECHNICAL);
        expect(text.length).toBeLessThan(160);
      }
      expect(bn).toMatch(/[\u0980-\u09FF]/);
      expect(bn).not.toMatch(/[A-Za-z]/);
    }
  });

  it('copes with errors that have no code, and logs only a code', () => {
    expect(authErrorMessage(new Error('boom'), 'login').en).toMatch(/try again/);
    expect(authErrorMessage(undefined, 'google').en).toMatch(/email/);
    expect(authErrorCode({ code: 'person@example.com' })).toBe('unknown');
  });

  it.each(['src/app/login/page.tsx', 'src/components/AuthModal.tsx'])('%s has no developer text or raw errors', (file) => {
    const s = fs.readFileSync(file, 'utf8');
    expect(s).not.toMatch(/Firebase|vercel\.app|Cloudflare|ক্লাউডফ্লেয়ার|err\.message|console\.error/);
  });
});
