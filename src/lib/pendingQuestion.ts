/**
 * A question typed before signing in. It waits in sessionStorage (this tab only, gone when the tab
 * closes), never in the URL, so it does not end up in browser history, logs or a shared link; /ask
 * sends it as soon as the person is signed in.
 */
const KEY = 'mylaws_pending_question';
const MAX_CHARS = 4000;

export function savePendingQuestion(question: string): void {
  const q = question.trim().slice(0, MAX_CHARS);
  if (!q) return;
  try {
    sessionStorage.setItem(KEY, q);
  } catch {
    // Storage blocked: the question stays in the input box instead.
  }
}

export function readPendingQuestion(): string | null {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function clearPendingQuestion(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {}
}

/** A same-site path to go to after sign-in; anything else (another site, "//host") becomes /ask. */
export function safeRedirectPath(raw: string | null | undefined): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) return '/ask';
  return raw;
}
