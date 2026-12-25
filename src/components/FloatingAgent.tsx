'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowRight,
  ArrowUp,
  BookOpenCheck,
  ChevronDown,
  FileText,
  History,
  Landmark,
  Loader2,
  MessageSquareText,
  Scale,
  X,
} from 'lucide-react';
import { useApp } from './AppContext';
import { useAuth } from './AuthContext';
import { JusticeGavelAvatar } from './JusticeGavelAvatar';
import { getStoredConversations, type StoredConversation } from '@/lib/conversations';
import { urgentKind } from '@/lib/emergency';

const DRAFT_KEY = 'mylaws_agent_draft';

// Routes where a floating "ask" button makes no sense: the assistant itself and the sign-in flow. On /roadmap
// it would cover the phases, and that page has its own ways to /ask.
const HIDDEN_ROUTES = ['/ask', '/login', '/roadmap'];

const STARTERS = [
  {
    bn: 'মালিক তিন মাসের বেতন দিচ্ছে না',
    en: 'My employer has not paid my salary for three months',
    shortBn: 'বকেয়া বেতন',
    shortEn: 'Unpaid salary',
  },
  {
    bn: 'বাড়িওয়ালা অগ্রিম টাকা ফেরত দিচ্ছে না',
    en: 'My landlord refuses to return my advance deposit',
    shortBn: 'বাড়িভাড়া ও অগ্রিম',
    shortEn: 'Rent deposit',
  },
  {
    bn: 'অনলাইনে টাকা দিয়ে পণ্য পাইনি, প্রতারণার শিকার হয়েছি',
    en: 'I paid online but never received the product',
    shortBn: 'অনলাইন প্রতারণা',
    shortEn: 'Online scam',
  },
  {
    bn: 'জন্ম নিবন্ধনে নামের বানান ভুল, কীভাবে সংশোধন করব',
    en: 'How do I correct a spelling mistake in my birth certificate',
    shortBn: 'জন্ম নিবন্ধন সংশোধন',
    shortEn: 'Birth certificate fix',
  },
];

export function FloatingAgent() {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, t, num } = useApp();
  const { user, quota } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [sending, setSending] = useState(false);
  const [recent, setRecent] = useState<StoredConversation[]>([]);

  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const hidden = HIDDEN_ROUTES.some((r) => pathname?.startsWith(r));

  const close = useCallback((restoreFocus = true) => {
    setIsOpen(false);
    if (restoreFocus) window.setTimeout(() => triggerRef.current?.focus(), 0);
  }, []);

  // Restore an unsent draft so closing the panel never loses what the user typed.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(DRAFT_KEY);
      if (saved) setQuery(saved);
    } catch {}
  }, []);

  useEffect(() => {
    try {
      if (query) sessionStorage.setItem(DRAFT_KEY, query);
      else sessionStorage.removeItem(DRAFT_KEY);
    } catch {}
  }, [query]);

  // Reset the sending state after navigation (e.g. the user comes back from /ask).
  useEffect(() => {
    setSending(false);
    setIsOpen(false);
  }, [pathname]);

  // On open: focus the box (cursor at the end) and load recent conversations.
  useEffect(() => {
    if (!isOpen) return;
    try {
      setRecent(
        getStoredConversations()
          .filter((c) => c.turns && c.turns.length > 0)
          .slice(0, 2)
      );
    } catch {}
    const id = window.setTimeout(() => {
      const el = inputRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    }, 80);
    return () => window.clearTimeout(id);
  }, [isOpen]);

  // Escape / click outside closes the panel.
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        close(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [isOpen, close]);

  // "/" opens the agent from anywhere, unless the user is already typing somewhere.
  useEffect(() => {
    if (hidden) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      // The launcher is only on screen from Tailwind's lg up; below that the tab bar opens the assistant.
      if (!window.matchMedia('(min-width: 1024px)').matches) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      e.preventDefault();
      setIsOpen(true);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hidden]);

  // Auto-grow the text box up to a few lines.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 168)}px`;
  }, [query, isOpen]);

  if (hidden) return null;

  const trimmed = query.trim();
  const outOfQuota = !!user && !!quota && quota.remaining <= 0;

  const send = (text: string) => {
    const value = text.trim();
    if (!value) {
      inputRef.current?.focus();
      return;
    }
    setSending(true);
    setQuery('');
    try {
      sessionStorage.removeItem(DRAFT_KEY);
    } catch {}
    router.push(`/ask?prompt=${encodeURIComponent(value)}`);
  };

  const applyStarter = (text: string) => {
    setQuery(text);
    window.setTimeout(() => {
      const el = inputRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(text.length, text.length);
      }
    }, 0);
  };

  const steps = [
    { icon: MessageSquareText, label: t('ঘটনা লিখুন', 'Describe') },
    { icon: BookOpenCheck, label: t('আইনসহ উত্তর', 'Cited answer') },
    { icon: FileText, label: t('করণীয় ও খসড়া', 'Steps & draft') },
  ];

  const statusLine = !user
    ? t('বাংলাদেশের যাচাইকৃত আইন ও করণীয় ধাপ সাথে সাথেই জানুন', 'Get verified Bangladesh statutes and clear steps right away')
    : outOfQuota
      ? t('আজকের প্রশ্ন শেষ — রাত ১২টায় আবার চালু হবে', 'Today’s questions are used up — they refresh at midnight')
      : t(
          `আজ আরও ${num(String(quota?.remaining ?? 30))}টি প্রশ্ন করতে পারবেন`,
          `${quota?.remaining ?? 30} of ${quota?.dailyLimit ?? 30} questions left today`
        );

  return (
    <div
      ref={containerRef}
      className="no-print hidden lg:flex fixed bottom-6 right-6 z-50 flex-col items-end gap-3"
    >
      {isOpen && (
        <div
          role="dialog"
          aria-modal="false"
          aria-labelledby="mylaws-agent-title"
          className="agent-panel w-[calc(100vw-1.5rem)] sm:w-[392px] max-h-[min(640px,calc(100dvh-8rem))] flex flex-col overflow-hidden rounded-2xl border border-[#DCCDB0] bg-[#FFFCF5] text-[#231F1C] shadow-[0_28px_70px_-18px_rgba(46,33,22,0.45),0_2px_6px_rgba(46,33,22,0.08)] dark:bg-[#1F1B17] dark:border-[#4A3F31] dark:text-[#F1EDE1]"
        >
          {/* Header */}
          <div className="relative flex items-center justify-between gap-3 px-4 pt-4 pb-3.5 border-b border-[#E8DCC6] bg-gradient-to-b from-[#F7EFDF] to-[#FFFCF5] dark:from-[#2A241D] dark:to-[#1F1B17] dark:border-[#3A3129]">
            <div className="flex items-center gap-3 min-w-0">
              <span className="relative shrink-0 rounded-full p-[2px] bg-gradient-to-br from-[#E9CF94] via-[#A77A3A] to-[#6B4A1C] shadow-sm">
                <JusticeGavelAvatar size={40} />
              </span>
              <div className="min-w-0">
                <p className="font-cinzel text-[10px] font-bold tracking-[0.22em] text-[#9A6F32] uppercase leading-none">
                  {t('আইনি সহকারী', 'Legal Assistant')}
                </p>
                <h2
                  id="mylaws-agent-title"
                  className={`mt-1 text-[15px] font-bold leading-tight text-[#231F1C] dark:text-[#F1EDE1] ${lang === 'bn' ? 'font-hind' : 'font-display'}`}
                >
                  {t('আপনার সমস্যা লিখুন', 'Ask MyLaws AI')}
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={() => close()}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#6E665A] hover:bg-[#EFE4CF] hover:text-[#231F1C] dark:text-[#A89F91] dark:hover:bg-[#2E271F] transition-colors cursor-pointer"
              aria-label={t('বন্ধ করুন', 'Close')}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 space-y-4">
            {/* How it works: three steps, joined by a thin gold rule behind the icons */}
            <ol className="relative grid grid-cols-3 gap-1 text-[11px] font-hind text-[#6E5636] dark:text-[#C9B38A]">
              <span
                aria-hidden="true"
                className="absolute left-[16.6%] right-[16.6%] top-3 h-px bg-[#E2D3B6] dark:bg-[#4A3F31]"
              />
              {steps.map((step, i) => {
                const Icon = step.icon;
                return (
                  <li key={step.label} className="relative flex flex-col items-center gap-1 text-center">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#D9C6A0] bg-[#FFFCF5] text-[#825A23] dark:bg-[#1F1B17] dark:border-[#5A4A33]">
                      <Icon className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <span className="font-semibold leading-tight">
                      <span className="sr-only">{num(`${i + 1}.`)} </span>
                      {step.label}
                    </span>
                  </li>
                );
              })}
            </ol>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(query);
              }}
            >
              <label htmlFor="mylaws-agent-input" className="sr-only">
                {t('আপনার আইনি সমস্যা লিখুন', 'Describe your legal problem')}
              </label>
              <div className="rounded-xl border border-[#CDB892] bg-white shadow-[inset_0_1px_2px_rgba(46,33,22,0.05)] focus-within:border-[#825A23] focus-within:ring-[3px] focus-within:ring-[rgba(130,90,35,0.16)] transition-all dark:bg-[#161310] dark:border-[#5A4A33]">
                <textarea
                  id="mylaws-agent-input"
                  ref={inputRef}
                  rows={3}
                  value={query}
                  maxLength={2000}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      send(query);
                    }
                  }}
                  placeholder={t(
                    'কী ঘটেছে নিজের ভাষায় লিখুন — কে, কবে, কোথায়…',
                    'Tell us what happened in your own words — who, when, where…'
                  )}
                  className="block w-full min-h-[76px] resize-none bg-transparent px-3.5 pt-3 pb-1 text-sm leading-relaxed font-hind text-[#1E1A16] placeholder:text-[#9A8C78] focus:outline-none dark:text-[#F1EDE1]"
                />
                <div className="flex items-center justify-between gap-2 px-2.5 pb-2.5">
                  <span className="hidden sm:inline text-[10.5px] font-hind text-[#9A8C78]">
                    {t('এন্টার চাপলে প্রশ্ন যাবে', 'Enter to send · Shift+Enter for a new line')}
                  </span>
                  <span className="sm:hidden text-[10.5px] font-hind text-[#9A8C78]">
                    {t('বাংলা বা ইংরেজিতে', 'Bangla or English')}
                  </span>
                  <button
                    type="submit"
                    disabled={!trimmed || sending || (outOfQuota && !urgentKind(trimmed))}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#231F1C] px-3.5 py-2 text-xs font-bold font-hind text-[#FDF6E7] shadow-sm transition-all hover:bg-[#825A23] active:scale-95 disabled:cursor-not-allowed disabled:bg-[#D9CDB8] disabled:text-[#8B7D6B] disabled:shadow-none cursor-pointer dark:bg-[#E8CF9C] dark:text-[#231F1C] dark:hover:bg-[#F4E2BD] dark:disabled:bg-[#3A3129] dark:disabled:text-[#7A6E5E]"
                  >
                    {sending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{sending ? t('খুলছে…', 'Opening…') : t('জিজ্ঞাসা করুন', 'Ask')}</span>
                  </button>
                </div>
              </div>
              <p
                className={`mt-2 flex items-center gap-1.5 text-[11px] font-hind ${outOfQuota ? 'text-[#B4532A]' : 'text-[#7A6E5E] dark:text-[#A89F91]'}`}
                aria-live="polite"
              >
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${outOfQuota ? 'bg-[#B4532A]' : 'bg-[#4F8A5B]'}`} aria-hidden="true" />
                {statusLine}
              </p>
            </form>

            {/* Starters: fill the box so the user can add their own details before sending */}
            <div>
              <p className="mb-2 font-cinzel text-[10px] font-bold tracking-[0.2em] uppercase text-[#9A8C78]">
                {t('সাধারণ সমস্যা', 'Common situations')}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {STARTERS.map((s) => {
                  const full = lang === 'bn' ? s.bn : s.en;
                  const active = query === full;
                  return (
                    <button
                      key={s.en}
                      type="button"
                      onClick={() => applyStarter(full)}
                      title={full}
                      className={`rounded-full border px-3 py-1.5 text-xs font-hind font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-[#825A23] bg-[#825A23] text-white'
                          : 'border-[#E0D1B4] bg-[#FBF5E8] text-[#4A3820] hover:border-[#A77A3A] hover:bg-[#F3E7CF] dark:bg-[#2A241D] dark:border-[#4A3F31] dark:text-[#E8CF9C]'
                      }`}
                    >
                      {lang === 'bn' ? s.shortBn : s.shortEn}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Continue a recent conversation */}
            {recent.length > 0 && (
              <div>
                <p className="mb-2 font-cinzel text-[10px] font-bold tracking-[0.2em] uppercase text-[#9A8C78]">
                  {t('আগের কথোপকথন', 'Pick up where you left off')}
                </p>
                <ul className="space-y-1">
                  {recent.map((c) => (
                    <li key={c.id}>
                      <Link
                        href={`/ask?id=${encodeURIComponent(c.id)}`}
                        className="group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-hind text-[#2C241B] hover:bg-[#F3E9D6] transition-colors dark:text-[#E9E2D4] dark:hover:bg-[#2A241D]"
                      >
                        <History className="h-3.5 w-3.5 shrink-0 text-[#A77A3A]" aria-hidden="true" />
                        <span className="flex-1 truncate">{c.title || c.turns[0]?.content}</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#B8A98F] transition-transform group-hover:translate-x-0.5 group-hover:text-[#825A23]" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Footer: other ways forward */}
          <div className="grid grid-cols-2 border-t border-[#E8DCC6] bg-[#FAF4E7] text-xs font-hind font-semibold dark:bg-[#1A1714] dark:border-[#3A3129]">
            <Link
              href="/ask"
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-[#5C4320] hover:bg-[#F1E6CF] hover:text-[#231F1C] transition-colors dark:text-[#D9C39A] dark:hover:bg-[#2A241D]"
            >
              <Landmark className="h-3.5 w-3.5" aria-hidden="true" />
              {t('পূর্ণ সহকারী', 'Full assistant')}
            </Link>
            <Link
              href="/lawyers"
              className="flex items-center justify-center gap-1.5 border-l border-[#E8DCC6] px-3 py-2.5 text-[#5C4320] hover:bg-[#F1E6CF] hover:text-[#231F1C] transition-colors dark:text-[#D9C39A] dark:border-[#3A3129] dark:hover:bg-[#2A241D]"
            >
              <Scale className="h-3.5 w-3.5" aria-hidden="true" />
              {t('ফ্রি আইনি সহায়তা', 'Free legal aid')}
            </Link>
          </div>
        </div>
      )}

      {/* Launcher */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => (isOpen ? close() : setIsOpen(true))}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={isOpen ? t('এআই সহকারী বন্ধ করুন', 'Close MyLaws AI') : t('আপনার সমস্যা লিখুন', 'Ask MyLaws AI')}
        className={`agent-launcher group relative flex items-center gap-3 rounded-full border bg-[#FFFCF5]/95 p-1.5 sm:pr-4 text-left backdrop-blur-md transition-all duration-200 cursor-pointer active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A77A3A] dark:bg-[#1F1B17]/95 ${
          isOpen
            ? 'border-[#A77A3A] shadow-[0_10px_28px_-12px_rgba(46,33,22,0.5)]'
            : 'border-[#D9C6A0] shadow-[0_16px_36px_-14px_rgba(46,33,22,0.45),0_2px_6px_rgba(46,33,22,0.08)] hover:-translate-y-0.5 hover:border-[#A77A3A] dark:border-[#5A4A33]'
        }`}
      >
        <span className="relative shrink-0 rounded-full p-[2px] bg-gradient-to-br from-[#E9CF94] via-[#A77A3A] to-[#6B4A1C]">
          {!isOpen && <span aria-hidden="true" className="agent-halo absolute inset-0 rounded-full" />}
          <JusticeGavelAvatar size={40} />
        </span>

        <span className="hidden sm:flex flex-col min-w-0 leading-tight">
          <span className="font-cinzel text-[10px] font-bold tracking-[0.2em] uppercase text-[#9A6F32]">
            MyLaws AI
          </span>
          <span className="mt-0.5 text-[13px] font-hind font-semibold text-[#231F1C] dark:text-[#F1EDE1]">
            {isOpen ? t('বন্ধ করুন', 'Close') : t('আইনি প্রশ্ন করুন', 'Ask a legal question')}
          </span>
        </span>

        <span className="hidden sm:flex items-center pl-1">
          {isOpen ? (
            <ChevronDown className="h-4 w-4 text-[#9A6F32]" aria-hidden="true" />
          ) : (
            <kbd
              className="rounded-md border border-[#E0D1B4] bg-[#F7EFDF] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#825A23] dark:bg-[#2A241D] dark:border-[#4A3F31]"
              title={t('যেকোনো পাতা থেকে / চাপুন', 'Press / from any page')}
            >
              /
            </kbd>
          )}
        </span>
      </button>
    </div>
  );
}
