import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose';

/**
 * Local verification of Firebase ID tokens (no round-trip to Google per request).
 *
 * Checks what the Firebase Admin SDK checks: RS256 signature against Google's published
 * securetoken keys, issuer https://securetoken.google.com/<projectId>, audience <projectId>,
 * expiry and issued-at (60 s clock tolerance), a non-empty subject, and auth_time not in the future.
 *
 * Like the Admin SDK without checkRevoked, it does not notice a revoked or deleted account until
 * the token expires (at most one hour).
 */
const FIREBASE_JWKS_URL = new URL(
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'
);

let remoteKeySet: JWTVerifyGetKey | null = null;
function googleKeySet(): JWTVerifyGetKey {
  // jose caches the keys and refetches on an unknown kid (cooldown 30 s, max age 10 min).
  if (!remoteKeySet) remoteKeySet = createRemoteJWKSet(FIREBASE_JWKS_URL, { timeoutDuration: 5000 });
  return remoteKeySet;
}

export interface FirebaseTokenClaims {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoUrl: string | null;
  provider: string | null;
}

export async function verifyFirebaseIdTokenLocally(
  idToken: string,
  options: { projectId: string; keySet?: JWTVerifyGetKey; now?: Date }
): Promise<FirebaseTokenClaims | null> {
  if (!idToken || !options.projectId) return null;
  try {
    const { payload } = await jwtVerify(idToken, options.keySet ?? googleKeySet(), {
      algorithms: ['RS256'],
      issuer: `https://securetoken.google.com/${options.projectId}`,
      audience: options.projectId,
      clockTolerance: 60,
      currentDate: options.now,
    });
    const sub = typeof payload.sub === 'string' ? payload.sub : '';
    if (!sub || sub.length > 128) return null;
    const nowSec = Math.floor((options.now ?? new Date()).getTime() / 1000);
    const authTime = typeof payload.auth_time === 'number' ? payload.auth_time : NaN;
    if (!Number.isFinite(authTime) || authTime > nowSec + 60) return null;
    const firebase = (payload.firebase ?? {}) as { sign_in_provider?: unknown };
    return {
      uid: sub,
      email: typeof payload.email === 'string' ? payload.email : null,
      displayName: typeof payload.name === 'string' ? payload.name : null,
      photoUrl: typeof payload.picture === 'string' ? payload.picture : null,
      provider: typeof firebase.sign_in_provider === 'string' ? firebase.sign_in_provider : null,
    };
  } catch {
    return null;
  }
}
