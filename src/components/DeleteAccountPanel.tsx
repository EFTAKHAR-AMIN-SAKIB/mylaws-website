'use client';

import React, { useState } from 'react';
import { Loader2, Trash2 } from 'lucide-react';
import { useApp } from '@/components/AppContext';
import { useAuth } from '@/components/AuthContext';
import { clearAllStoredConversations } from '@/lib/conversations';
import { clearPendingQuestion } from '@/lib/pendingQuestion';

type Phase = 'idle' | 'confirm' | 'deleting' | 'done' | 'relogin' | 'error';

/**
 * Self-service account deletion on the website (the Android app has had it in Settings). Calls
 * DELETE /api/user/account, which removes saved questions and the profile/quota row from D1, then the
 * Firebase login; this browser's saved conversations are cleared too. The person types DELETE (or
 * মুছুন) first, so one stray tap cannot do it.
 */
export function DeleteAccountPanel() {
  const { t } = useApp();
  const { user, getIdToken, signOutUser, openAuthModal } = useAuth();
  const [phase, setPhase] = useState<Phase>('idle');
  const [typed, setTyped] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  if (!user && phase !== 'done') {
    return (
      <p className="text-xs text-secondary-light font-hind">
        {t('অ্যাকাউন্ট মুছতে আগে সাইন ইন করুন।', 'Sign in to delete your account.')}{' '}
        <button
          type="button"
          onClick={() => openAuthModal('login')}
          className="font-semibold text-accent-light underline underline-offset-2 cursor-pointer"
        >
          {t('সাইন ইন', 'Sign in')}
        </button>
      </p>
    );
  }

  const confirmWordOk = /^(delete|মুছুন)$/i.test(typed.trim());

  const deleteAccount = async () => {
    setPhase('deleting');
    setMessage(null);
    try {
      const token = await getIdToken();
      if (!token) {
        setPhase('relogin');
        return;
      }
      const res = await fetch('/api/user/account', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok || (res.status === 409 && body?.dataDeleted)) {
        clearAllStoredConversations();
        clearPendingQuestion();
      }
      if (res.ok) {
        setPhase('done');
        await signOutUser().catch(() => {});
        return;
      }
      if (res.status === 409 && body?.error === 'requires_recent_login') {
        setPhase('relogin');
        return;
      }
      setMessage(t(body?.message || 'অ্যাকাউন্ট মোছা যায়নি। পরে আবার চেষ্টা করুন।', body?.messageEn || 'The account could not be deleted. Please try again later.'));
      setPhase('error');
    } catch {
      setMessage(t('ইন্টারনেট সংযোগ পাওয়া যায়নি; কিছুই মোছা হয়নি। আবার চেষ্টা করুন।', 'No connection, so nothing was deleted. Please try again.'));
      setPhase('error');
    }
  };

  if (phase === 'done') {
    return (
      <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-hind text-emerald-900" role="status">
        {t(
          'আপনার অ্যাকাউন্ট, সংরক্ষিত প্রশ্ন ও এই ব্রাউজারের আলোচনা মুছে ফেলা হয়েছে।',
          'Your account, saved questions and this browser’s conversations have been deleted.'
        )}
      </p>
    );
  }

  return (
    <div className="rounded-xl border border-red-200 bg-red-50/60 p-3.5 space-y-2.5 text-xs font-hind" data-testid="delete-account-panel">
      <p className="font-semibold text-red-900">{t('অ্যাকাউন্ট স্থায়ীভাবে মুছুন', 'Delete my account permanently')}</p>
      <p className="text-red-900/80 leading-relaxed">
        {t(
          'আপনার লগইন, অ্যাকাউন্টে রাখা সব প্রশ্ন, প্রোফাইল ও কোটার তথ্য এবং এই ব্রাউজারের আলোচনা মুছে যাবে। এটা আর ফেরানো যাবে না।',
          'This deletes your login, every question saved to your account, your profile and quota record, and this browser’s conversations. It cannot be undone.'
        )}
      </p>

      {phase === 'idle' && (
        <button
          type="button"
          onClick={() => setPhase('confirm')}
          className="tap-target inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 font-semibold text-red-800 hover:bg-red-100 cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          {t('অ্যাকাউন্ট মুছুন…', 'Delete account…')}
        </button>
      )}

      {(phase === 'confirm' || phase === 'deleting' || phase === 'error') && (
        <div className="space-y-2">
          <label className="block text-red-900">
            {t('নিশ্চিত করতে লিখুন: মুছুন', 'To confirm, type: DELETE')}
            <input
              type="text"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              disabled={phase === 'deleting'}
              autoComplete="off"
              className="mt-1 block w-full max-w-xs rounded-lg border border-red-300 bg-white px-2.5 py-1.5 text-sm text-primary-light focus:outline-none focus:ring-2 focus:ring-red-300"
              data-testid="delete-account-confirm-input"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={deleteAccount}
              disabled={!confirmWordOk || phase === 'deleting'}
              className="tap-target inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-3 py-1.5 font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              {phase === 'deleting' ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
              {t('স্থায়ীভাবে মুছুন', 'Delete permanently')}
            </button>
            <button
              type="button"
              onClick={() => {
                setPhase('idle');
                setTyped('');
                setMessage(null);
              }}
              disabled={phase === 'deleting'}
              className="tap-target rounded-lg border border-border-light bg-white px-3 py-1.5 font-semibold text-primary-light hover:bg-zinc-50 cursor-pointer"
            >
              {t('বাতিল', 'Cancel')}
            </button>
          </div>
          {message && (
            <p className="text-red-800" role="alert">
              {message}
            </p>
          )}
        </div>
      )}

      {phase === 'relogin' && (
        <div className="space-y-2" role="alert">
          <p className="text-red-900">
            {t(
              'আপনার প্রশ্নের ইতিহাস ও প্রোফাইল মুছে ফেলা হয়েছে। লগইনটি মুছতে নিরাপত্তার জন্য আবার সাইন ইন করে আবার “স্থায়ীভাবে মুছুন” চাপুন।',
              'Your question history and profile were deleted. For security, sign in again, then press “Delete permanently” again to remove the login.'
            )}
          </p>
          <button
            type="button"
            onClick={async () => {
              await signOutUser().catch(() => {});
              setPhase('confirm');
              openAuthModal('login');
            }}
            className="tap-target rounded-lg bg-black px-3 py-1.5 font-semibold text-white hover:bg-zinc-800 cursor-pointer"
          >
            {t('আবার সাইন ইন করুন', 'Sign in again')}
          </button>
        </div>
      )}
    </div>
  );
}
