/**
 * Plain words for a failed sign-in: what happened and what the person can do next. Provider error text, codes and
 * setup instructions are never shown.
 */
export type AuthAction = 'google' | 'login' | 'signup' | 'reset';

export interface AuthMessage {
  bn: string;
  en: string;
}

/** The provider's error code ("auth/..."), or "unknown". Safe to log: it never contains an email address. */
export function authErrorCode(err: unknown): string {
  const code = (err as { code?: unknown } | null | undefined)?.code;
  return typeof code === 'string' && /^auth\/[a-z-]+$/.test(code) ? code : 'unknown';
}

const BY_CODE: Record<string, AuthMessage> = {
  'auth/popup-closed-by-user': {
    bn: 'লগইন শেষ হওয়ার আগেই জানালাটি বন্ধ হয়ে গেছে। আবার চেষ্টা করুন।',
    en: 'The sign-in window closed before you finished. Please try again.',
  },
  'auth/popup-blocked': {
    bn: 'আপনার ব্রাউজার লগইনের জানালাটি খুলতে দেয়নি। পপ-আপ চালু করে আবার চেষ্টা করুন, অথবা ইমেইল দিয়ে লগইন করুন।',
    en: 'Your browser blocked the sign-in window. Allow pop-ups and try again, or use your email instead.',
  },
  'auth/email-already-in-use': {
    bn: 'এই ইমেইলে আগে থেকেই একটি অ্যাকাউন্ট আছে। নতুন অ্যাকাউন্ট না খুলে লগইন করুন।',
    en: 'This email already has an account. Please sign in instead.',
  },
  'auth/account-exists-with-different-credential': {
    bn: 'এই ইমেইলে আগে থেকেই একটি অ্যাকাউন্ট আছে। ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন।',
    en: 'This email already has an account. Please sign in with your email and password.',
  },
  'auth/invalid-credential': {
    bn: 'ইমেইল বা পাসওয়ার্ড মিলছে না। আবার দেখে লিখুন। পাসওয়ার্ড মনে না থাকলে লগইন পাতা থেকে নতুন পাসওয়ার্ড নিন।',
    en: 'The email or password does not match. Check both and try again. If you forgot your password, reset it on the login page.',
  },
  'auth/invalid-email': {
    bn: 'ইমেইলটি ঠিকভাবে লেখা হয়নি। আবার দেখে লিখুন।',
    en: 'That email address does not look right. Please check it.',
  },
  'auth/weak-password': {
    bn: 'আরেকটু শক্ত পাসওয়ার্ড দিন, কমপক্ষে ৬ অক্ষরের।',
    en: 'Please choose a stronger password, at least 6 characters.',
  },
  'auth/too-many-requests': {
    bn: 'অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।',
    en: 'There were too many attempts. Please wait a while and try again.',
  },
  'auth/network-request-failed': {
    bn: 'ইন্টারনেট সংযোগ পাওয়া যাচ্ছে না। সংযোগ দেখে আবার চেষ্টা করুন।',
    en: 'We could not connect. Check your internet and try again.',
  },
  'auth/user-disabled': {
    bn: 'এই অ্যাকাউন্টটি বন্ধ আছে। অন্য অ্যাকাউন্ট দিয়ে লগইন করুন।',
    en: 'This account is turned off. Please sign in with another account.',
  },
};
BY_CODE['auth/cancelled-popup-request'] = BY_CODE['auth/popup-closed-by-user'];
BY_CODE['auth/user-cancelled'] = BY_CODE['auth/popup-closed-by-user'];
BY_CODE['auth/wrong-password'] = BY_CODE['auth/invalid-credential'];
BY_CODE['auth/user-not-found'] = BY_CODE['auth/invalid-credential'];
BY_CODE['auth/missing-email'] = BY_CODE['auth/invalid-email'];

const GENERAL: Record<AuthAction, AuthMessage> = {
  google: {
    bn: 'গুগল দিয়ে এখন লগইন করা যাচ্ছে না। একটু পরে আবার চেষ্টা করুন, অথবা ইমেইল দিয়ে লগইন করুন।',
    en: 'Google sign-in is not working right now. Try again shortly, or use your email instead.',
  },
  login: {
    bn: 'এখন লগইন করা যাচ্ছে না। একটু পরে আবার চেষ্টা করুন।',
    en: 'We could not sign you in right now. Please try again shortly.',
  },
  signup: {
    bn: 'এখন অ্যাকাউন্ট খোলা যাচ্ছে না। একটু পরে আবার চেষ্টা করুন।',
    en: 'We could not create your account right now. Please try again shortly.',
  },
  reset: {
    bn: 'পাসওয়ার্ড বদলানোর লিংক পাঠানো যায়নি। ইমেইলটি ঠিক আছে কি না দেখে আবার চেষ্টা করুন।',
    en: 'We could not send the reset link. Check the email address and try again.',
  },
};

export function authErrorMessage(err: unknown, action: AuthAction): AuthMessage {
  const code = authErrorCode(err);
  if (action === 'reset' && code === 'auth/user-not-found') return GENERAL.reset;
  return BY_CODE[code] ?? GENERAL[action];
}
