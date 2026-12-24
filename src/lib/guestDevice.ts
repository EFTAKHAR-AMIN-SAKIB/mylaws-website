/**
 * Client-side device identity and daily guest-limit cache.
 *
 * The server (src/lib/guestLimit.ts) is the source of truth: it counts the daily allowance per device, by the
 * signed HttpOnly cookie and this device ID, and stores only salted hashes of them. This helper keeps a stable device ID
 * across reloads/network changes and remembers when the server has already gated this device today
 * so subsequent clicks open the sign-in modal immediately without flickering an unanswered bubble.
 */

const DEVICE_ID_KEY = 'mylaws_device_id';
const GUEST_LOCKED_DAY_KEY = 'mylaws_guest_locked_day';
const DEVICE_ID_RE = /^[a-zA-Z0-9_-]{16,64}$/;

let memoryDeviceId: string | null = null;

function bangladeshTodayKey(): string {
  return new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Returns a stable opaque device identifier persisted in browser storage. */
export function getOrCreateGuestDeviceId(): string {
  if (typeof window === 'undefined') return '';

  try {
    const stored = window.localStorage.getItem(DEVICE_ID_KEY);
    if (stored && DEVICE_ID_RE.test(stored)) {
      memoryDeviceId = stored;
      try {
        window.sessionStorage.setItem(DEVICE_ID_KEY, stored);
      } catch {}
      return stored;
    }
  } catch {}

  try {
    const sessionStored = window.sessionStorage.getItem(DEVICE_ID_KEY);
    if (sessionStored && DEVICE_ID_RE.test(sessionStored)) {
      memoryDeviceId = sessionStored;
      try {
        window.localStorage.setItem(DEVICE_ID_KEY, sessionStored);
      } catch {}
      return sessionStored;
    }
  } catch {}

  const id = memoryDeviceId && DEVICE_ID_RE.test(memoryDeviceId) ? memoryDeviceId : generateId();
  memoryDeviceId = id;
  try {
    window.localStorage.setItem(DEVICE_ID_KEY, id);
  } catch {}
  try {
    window.sessionStorage.setItem(DEVICE_ID_KEY, id);
  } catch {}
  return id;
}

/** Marks that the server already required sign-in for this device on today's Bangladesh date. */
export function markGuestLimitReachedToday(): void {
  if (typeof window === 'undefined') return;
  const today = bangladeshTodayKey();
  try {
    window.localStorage.setItem(GUEST_LOCKED_DAY_KEY, today);
  } catch {}
  try {
    window.sessionStorage.setItem(GUEST_LOCKED_DAY_KEY, today);
  } catch {}
}

/** True if this device was already gated by the server on today's Bangladesh date. */
export function isGuestLimitReachedToday(): boolean {
  if (typeof window === 'undefined') return false;
  const today = bangladeshTodayKey();
  try {
    if (window.localStorage.getItem(GUEST_LOCKED_DAY_KEY) === today) return true;
  } catch {}
  try {
    if (window.sessionStorage.getItem(GUEST_LOCKED_DAY_KEY) === today) return true;
  } catch {}
  return false;
}
