'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowUpRight, CornerDownLeft, Scale, Sparkles, X } from 'lucide-react';
import { useApp } from './AppContext';
import { JusticeGavelAvatar } from './JusticeGavelAvatar';

export function FloatingAgent() {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, t } = useApp();

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      const id = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
      return () => window.clearTimeout(id);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [isOpen]);

  // Hide on /ask since that route IS the assistant view itself
  if (pathname?.startsWith('/ask')) {
    return null;
  }

  const sendToAssistant = (text: string) => {
    const trimmed = text.trim();
    setIsOpen(false);
    setQuery('');
    if (trimmed) {
      router.push(`/ask?prompt=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/ask');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      inputRef.current?.focus();
      return;
    }
    sendToAssistant(query);
  };

  const quickPrompts = [
    {
      bn: 'বকেয়া বেতন পাচ্ছি না',
      en: 'Unpaid salary from employer',
    },
    {
      bn: 'জন্ম নিবন্ধন সংশোধন',
      en: 'Birth certificate correction',
    },
    {
      bn: 'অনলাইন কেনাকাটায় প্রতারণা',
      en: 'Online shopping scam',
    },
  ];

  return (
    <div
      ref={containerRef}
      className="no-print fixed bottom-20 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-3"
    >
      {/* Expanded MyLaws AI Agent Command Card */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label={t('MyLaws এআই এজেন্ট', 'MyLaws AI Agent')}
          className="w-[min(calc(100vw-2rem),376px)] rounded-2xl border border-[#B8860B]/45 bg-[#15110E] text-white shadow-[0_24px_60px_rgba(12,9,6,0.45)] overflow-hidden animate-in fade-in slide-in-from-bottom-3 duration-200"
        >
          {/* Top Metallic Legal Chamber Header */}
          <div className="relative px-4 py-3.5 bg-gradient-to-r from-[#1D1610] via-[#261C14] to-[#1A140F] border-b border-[#D4A74A]/25 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <span
                  aria-hidden="true"
                  className="agent-orbit-ring pointer-events-none absolute -inset-1 rounded-full border border-dashed border-[#D4A74A]/65"
                />
                <JusticeGavelAvatar size={40} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-bold text-white truncate">
                    {t('MyLaws এআই এজেন্ট', 'MyLaws AI Agent')}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-1.5 py-0.5 text-[10px] font-mono text-emerald-300">
                    <span className="flex items-end gap-[2px] h-2.5" aria-hidden="true">
                      <span className="agent-bar w-[2px] h-2 bg-emerald-400 rounded-full" />
                      <span className="agent-bar agent-bar-2 w-[2px] h-2.5 bg-emerald-300 rounded-full" />
                      <span className="agent-bar agent-bar-3 w-[2px] h-1.5 bg-emerald-400 rounded-full" />
                    </span>
                    <span>LIVE</span>
                  </span>
                </div>
                <p className="text-[11px] font-hind text-[#E3C996]/80 truncate">
                  {t('১১৫টি আইন · যাচাইকৃত আইনি উত্তর', '115 Statutes Indexed · Verified Grounding')}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white transition-colors cursor-pointer shrink-0"
              aria-label={t('বন্ধ করুন', 'Close agent')}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Warm Parchment Workspace inside Dark Agent Frame */}
          <div className="bg-[#FAF6EC] text-[#211B15] p-4 space-y-3.5">
            <div className="flex items-start gap-2.5 rounded-xl bg-white border border-[#E2D2B5] px-3.5 py-2.5 shadow-2xs">
              <Scale className="h-4 w-4 text-[#825A23] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-xs sm:text-sm font-hind text-[#2C241B] leading-relaxed">
                {t(
                  'আপনার প্রশ্নটি নিচে লিখে পাঠান—এজেন্ট আপনাকে সরাসরি সহকারী পেজে নিয়ে উত্তর তৈরি করে দেবে।',
                  'Describe your issue below—the agent will take you straight to the assistant and run your query immediately.'
                )}
              </p>
            </div>

            {/* Quick Starter Chips */}
            <div className="space-y-1.5">
              <span className="block text-[11px] font-semibold text-[#6E5636] font-hind">
                {t('দ্রুত জিজ্ঞাসা করুন:', 'Quick prompts:')}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {quickPrompts.map((item) => {
                  const label = lang === 'bn' ? item.bn : item.en;
                  return (
                    <button
                      key={item.en}
                      type="button"
                      onClick={() => sendToAssistant(label)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#D4BE9B] bg-white hover:bg-[#825A23] hover:text-white hover:border-[#825A23] px-2.5 py-1 text-xs font-hind text-[#4A3820] transition-colors cursor-pointer"
                    >
                      <Sparkles className="h-3 w-3 shrink-0 opacity-75" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Command Input */}
            <form onSubmit={handleSubmit} className="space-y-2.5">
              <div className="relative rounded-xl border border-[#C6AE88] bg-white focus-within:border-[#825A23] focus-within:ring-2 focus-within:ring-[#825A23]/15 transition-all">
                <textarea
                  ref={inputRef}
                  rows={2}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      if (query.trim()) sendToAssistant(query);
                    }
                  }}
                  placeholder={t(
                    'যেমন: বাড়িওয়ালা অগ্রিম টাকা ফেরত দিচ্ছে না...',
                    'e.g., My landlord refuses to return my deposit...'
                  )}
                  className="w-full resize-none bg-transparent px-3 py-2.5 text-sm font-hind text-[#1E1A16] placeholder:text-[#8B7D6B] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => sendToAssistant('')}
                  className="text-xs font-hind font-semibold text-[#6B4E24] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>{t('সম্পূর্ণ সহকারী খুলুন', 'Open full workspace')}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>

                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1A140F] hover:bg-[#825A23] text-white px-4 py-2 text-xs font-bold font-hind shadow-sm transition-colors cursor-pointer active:scale-95"
                >
                  <span>{t('এজেন্টকে পাঠান', 'Send to Agent')}</span>
                  <CornerDownLeft className="h-3.5 w-3.5 text-[#F2D7A6]" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Unique Floating AI Agent Medallion + Capsule */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={t('MyLaws এআই এজেন্টকে জিজ্ঞাসা করুন', 'Ask MyLaws AI Agent')}
        className="group relative flex items-center gap-3 rounded-2xl bg-gradient-to-r from-[#17120E]/95 via-[#221A13]/95 to-[#17120E]/95 text-white border border-[#D4A74A]/50 hover:border-[#F2D7A6] pl-2 pr-4 py-2 shadow-[0_16px_38px_rgba(18,13,9,0.34)] backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 active:scale-95 cursor-pointer"
      >
        {/* Medallion with rotating orbital AI ring */}
        <div className="relative shrink-0">
          <span
            aria-hidden="true"
            className="agent-orbit-ring pointer-events-none absolute -inset-1 rounded-full border border-dashed border-[#D4A74A]/70 group-hover:border-[#F2D7A6]"
          />
          <JusticeGavelAvatar size={38} />
          <span
            className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3 items-center justify-center rounded-full bg-[#17120E]"
            aria-hidden="true"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          </span>
        </div>

        <div className="text-left min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold font-hind text-white tracking-wide">
              {t('MyLaws এআই', 'MyLaws AI')}
            </span>
            {/* Animated 3-bar agent waveform */}
            <span className="flex items-end gap-[2px] h-2.5" aria-hidden="true">
              <span className="agent-bar w-[2px] h-2 bg-[#D4A74A] rounded-full" />
              <span className="agent-bar agent-bar-2 w-[2px] h-2.5 bg-[#F2D7A6] rounded-full" />
              <span className="agent-bar agent-bar-3 w-[2px] h-1.5 bg-[#D4A74A] rounded-full" />
            </span>
          </div>
          <span className="hidden sm:flex items-center gap-0.5 text-[11px] font-hind text-[#E6CFA3]">
            <span>{t('এখানে প্রশ্ন লিখুন', 'Ask a legal question')}</span>
            <span className="agent-cursor-blink font-mono text-[#F2D7A6]" aria-hidden="true">
              _
            </span>
          </span>
        </div>
      </button>
    </div>
  );
}
