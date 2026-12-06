import { NextRequest, NextResponse } from 'next/server';
import { verifyFirebaseToken, deleteAllUserDataFromD1 } from '@/lib/userDb';
import { isCloudflareConfigured } from '@/lib/cloudflare';
import { logEvent, errorFields } from '@/lib/log';

const NO_STORE = { 'Cache-Control': 'private, no-store, max-age=0' };

/**
 * DELETE /api/user/account — permanent, self-service account deletion (Google Play requirement).
 *
 * Order matters: the citizen's stored questions and profile/quota row are deleted from D1 first
 * (that is the personal data), then the Firebase Auth user is deleted with the citizen's own ID
 * token (Identity Toolkit `accounts:delete`; no service-account key is needed for self-deletion).
 *
 * Responses:
 *  200 { success: true, deleted: { history, profile, account } }
 *  401 missing/invalid token
 *  409 { error: 'requires_recent_login', dataDeleted: true } — Firebase wants a fresh sign-in before
 *      deleting the login itself; the app asks the citizen to sign in again and retries.
 *  503 the database could not be reached; nothing was deleted, try again later.
 */
export async function DELETE(req: NextRequest) {
  const match = (req.headers.get('authorization') || '').match(/^Bearer\s+(.+)$/i);
  const token = match?.[1];
  if (!token) {
    return NextResponse.json(
      {
        error: 'unauthorized',
        message: 'অ্যাকাউন্ট মুছতে অনুগ্রহ করে সাইন ইন করুন।',
        messageEn: 'Please sign in to delete your account.',
      },
      { status: 401, headers: NO_STORE }
    );
  }

  const user = await verifyFirebaseToken(token);
  if (!user) {
    return NextResponse.json(
      {
        error: 'unauthorized',
        message: 'আপনার লগইন সেশনের মেয়াদ শেষ হয়েছে। দয়া করে পুনরায় সাইন ইন করুন।',
        messageEn: 'Your session has expired. Please sign in again.',
      },
      { status: 401, headers: NO_STORE }
    );
  }

  // 1. Personal data in D1.
  if (isCloudflareConfigured()) {
    const ok = await deleteAllUserDataFromD1(user.uid);
    if (!ok) {
      return NextResponse.json(
        {
          error: 'storage_unavailable',
          message: 'এই মুহূর্তে আপনার তথ্য মোছা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।',
          messageEn: 'We could not delete your data right now. Nothing was deleted. Please try again later.',
        },
        { status: 503, headers: NO_STORE }
      );
    }
  }

  // 2. The Firebase login itself.
  const firebase = await deleteFirebaseUser(token, user.provider === 'test');
  if (firebase === 'requires_recent_login') {
    return NextResponse.json(
      {
        error: 'requires_recent_login',
        dataDeleted: true,
        message:
          'আপনার প্রশ্নের ইতিহাস ও প্রোফাইল মুছে ফেলা হয়েছে। লগইন অ্যাকাউন্টটি মুছতে আবার সাইন ইন করে আবার চেষ্টা করুন।',
        messageEn:
          'Your question history and profile were deleted. To delete the login itself, please sign in again and retry.',
      },
      { status: 409, headers: NO_STORE }
    );
  }
  if (firebase === 'failed') {
    return NextResponse.json(
      {
        error: 'account_delete_failed',
        dataDeleted: true,
        message: 'আপনার তথ্য মুছে ফেলা হয়েছে, কিন্তু লগইন অ্যাকাউন্টটি এখন মোছা যায়নি। পরে আবার চেষ্টা করুন।',
        messageEn: 'Your data was deleted, but the login could not be deleted right now. Please try again later.',
      },
      { status: 502, headers: NO_STORE }
    );
  }

  return NextResponse.json(
    { success: true, deleted: { history: true, profile: true, account: true } },
    { headers: NO_STORE }
  );
}

async function deleteFirebaseUser(
  idToken: string,
  isTestUser: boolean
): Promise<'deleted' | 'requires_recent_login' | 'failed'> {
  if (isTestUser) return 'deleted';
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey) return 'failed';
  try {
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) return 'deleted';
    const body = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
    const code = body.error?.message || '';
    if (code.startsWith('USER_NOT_FOUND')) return 'deleted';
    if (code.startsWith('CREDENTIAL_TOO_OLD_LOGIN_AGAIN') || code.startsWith('TOKEN_EXPIRED')) {
      return 'requires_recent_login';
    }
    logEvent('error', 'account_delete_firebase_failed', { status: res.status, code: code.split(':')[0] });
    return 'failed';
  } catch (err) {
    logEvent('error', 'account_delete_firebase_failed', errorFields(err));
    return 'failed';
  }
}
