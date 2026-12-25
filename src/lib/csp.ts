// Content-Security-Policy, sent as Content-Security-Policy-Report-Only (M9): browsers report what it
// would block to /api/csp-report but block nothing yet. Enforce it only after the reports are clean.
//
// script-src keeps 'unsafe-inline' because Next.js streams page data in inline <script> tags. Removing it
// needs a per-request nonce from middleware, which turns every static page dynamic (slower first byte).
// apis.google.com and the Firebase auth domain are used only by "Sign in with Google".
const firebaseAuthDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;
const authFrame = firebaseAuthDomain ? `https://${firebaseAuthDomain}` : '';

const directives: Record<string, string[]> = {
  'default-src': ["'self'"],
  'script-src': ["'self'", "'unsafe-inline'", 'https://apis.google.com'],
  'style-src': ["'self'", "'unsafe-inline'"],
  'img-src': ["'self'", 'data:', 'blob:', 'https://*.googleusercontent.com'],
  'font-src': ["'self'"],
  'connect-src': [
    "'self'",
    'https://identitytoolkit.googleapis.com',
    'https://securetoken.googleapis.com',
    'https://www.googleapis.com',
    'https://apis.google.com',
    // Agent Mode's live voice line (src/lib/agent/liveClient.ts).
    'wss://generativelanguage.googleapis.com',
  ],
  'frame-src': ['https://*.firebaseapp.com', 'https://accounts.google.com', 'https://apis.google.com', authFrame],
  'worker-src': ["'self'", 'blob:'],
  'manifest-src': ["'self'"],
  'media-src': ["'self'"],
  'object-src': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
  'frame-ancestors': ["'none'"],
  'report-uri': ['/api/csp-report'],
  'report-to': ['csp'],
};

export const CSP_REPORT_ONLY = Object.entries(directives)
  .map(([name, values]) => [name, ...values.filter(Boolean)].join(' '))
  .join('; ');
