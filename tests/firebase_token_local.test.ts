import { describe, it, expect, beforeAll } from 'vitest';
import { SignJWT, generateKeyPair, exportJWK, createLocalJWKSet, type JWTVerifyGetKey } from 'jose';
import { verifyFirebaseIdTokenLocally } from '../src/lib/firebaseToken';

const PROJECT = 'mylaws-test-project';
let keySet: JWTVerifyGetKey;
let privateKey: CryptoKey;
let otherPrivateKey: CryptoKey;

async function token(
  overrides: Record<string, unknown> = {},
  opts: { key?: CryptoKey; kid?: string; alg?: string; iss?: string; aud?: string; exp?: number; iat?: number } = {}
) {
  const now = Math.floor(Date.now() / 1000);
  return new SignJWT({
    auth_time: now - 10,
    email: 'citizen@example.com',
    name: 'Citizen',
    firebase: { sign_in_provider: 'google.com' },
    ...overrides,
  })
    .setProtectedHeader({ alg: opts.alg ?? 'RS256', kid: opts.kid ?? 'k1' })
    .setIssuer(opts.iss ?? `https://securetoken.google.com/${PROJECT}`)
    .setAudience(opts.aud ?? PROJECT)
    .setSubject((overrides.sub as string) ?? 'uid_abc')
    .setIssuedAt(opts.iat ?? now - 10)
    .setExpirationTime(opts.exp ?? now + 3600)
    .sign(opts.key ?? privateKey);
}

beforeAll(async () => {
  const a = await generateKeyPair('RS256');
  const b = await generateKeyPair('RS256');
  privateKey = a.privateKey as CryptoKey;
  otherPrivateKey = b.privateKey as CryptoKey;
  const jwk = { ...(await exportJWK(a.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
  keySet = createLocalJWKSet({ keys: [jwk] });
});

describe('Firebase ID token verification (local, jose)', () => {
  it('accepts a valid token and maps its claims', async () => {
    const user = await verifyFirebaseIdTokenLocally(await token(), { projectId: PROJECT, keySet });
    expect(user).toEqual({
      uid: 'uid_abc',
      email: 'citizen@example.com',
      displayName: 'Citizen',
      photoUrl: null,
      provider: 'google.com',
    });
  });

  it('rejects a token signed by another key', async () => {
    expect(await verifyFirebaseIdTokenLocally(await token({}, { key: otherPrivateKey }), { projectId: PROJECT, keySet })).toBeNull();
  });

  it('rejects another project (issuer or audience)', async () => {
    expect(
      await verifyFirebaseIdTokenLocally(await token({}, { iss: 'https://securetoken.google.com/other' }), { projectId: PROJECT, keySet })
    ).toBeNull();
    expect(await verifyFirebaseIdTokenLocally(await token({}, { aud: 'other' }), { projectId: PROJECT, keySet })).toBeNull();
  });

  it('rejects an expired token and one issued in the future', async () => {
    const now = Math.floor(Date.now() / 1000);
    expect(
      await verifyFirebaseIdTokenLocally(await token({}, { iat: now - 7200, exp: now - 3600 }), { projectId: PROJECT, keySet })
    ).toBeNull();
    expect(await verifyFirebaseIdTokenLocally(await token({ auth_time: now + 3600 }), { projectId: PROJECT, keySet })).toBeNull();
  });

  it('rejects an empty subject, a tampered payload and garbage', async () => {
    expect(await verifyFirebaseIdTokenLocally(await token({ sub: '' }), { projectId: PROJECT, keySet })).toBeNull();
    const [h, , s] = (await token()).split('.');
    const forged = Buffer.from(JSON.stringify({ sub: 'admin', aud: PROJECT })).toString('base64url');
    expect(await verifyFirebaseIdTokenLocally(`${h}.${forged}.${s}`, { projectId: PROJECT, keySet })).toBeNull();
    expect(await verifyFirebaseIdTokenLocally('not.a.jwt', { projectId: PROJECT, keySet })).toBeNull();
    expect(await verifyFirebaseIdTokenLocally('', { projectId: PROJECT, keySet })).toBeNull();
  });

  it('refuses unsigned tokens (alg none)', async () => {
    const enc = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
    const now = Math.floor(Date.now() / 1000);
    const unsigned = `${enc({ alg: 'none', kid: 'k1' })}.${enc({
      sub: 'x',
      aud: PROJECT,
      iss: `https://securetoken.google.com/${PROJECT}`,
      iat: now,
      exp: now + 60,
      auth_time: now,
    })}.`;
    expect(await verifyFirebaseIdTokenLocally(unsigned, { projectId: PROJECT, keySet })).toBeNull();
  });
});
