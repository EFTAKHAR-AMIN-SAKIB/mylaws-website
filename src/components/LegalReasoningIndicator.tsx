'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { Check } from 'lucide-react';
import { useApp } from './AppContext';
import { CORPUS } from '@/data/corpusStats';

/**
 * Shown while an answer is being prepared. All four stages are visible at once (done, current, still to
 * come), so the person sees progress instead of one changing line. The stages move on a timer, because
 * the server sends no progress events. The last stage stays current until the answer arrives, and a
 * quiet note appears if that takes a while.
 */

// When each stage becomes current, in ms after the question is sent. The model usually answers in
// 5–25 s, so the last stage is reached at about the time a fast answer would arrive.
const STAGE_AT_MS = [0, 1200, 3600, 8000];
const SLOW_NOTE_AT_MS = 14000;

export function LegalReasoningIndicator() {
  const { t } = useApp();
  const [active, setActive] = useState(0);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timers = STAGE_AT_MS.slice(1).map((ms, i) => window.setTimeout(() => setActive(i + 1), ms));
    timers.push(window.setTimeout(() => setSlow(true), SLOW_NOTE_AT_MS));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, []);

  const stages = [
    {
      title: t('প্রশ্নটি বোঝা হচ্ছে', 'Understanding your question'),
      detail: t('আপনার ঘটনার জরুরি তথ্যগুলো চিহ্নিত করা হচ্ছে', 'Picking out the facts that matter'),
    },
    {
      title: t('সংশ্লিষ্ট আইন খোঁজা হচ্ছে', 'Finding the relevant law'),
      detail: t(
        `${CORPUS.actsBn}টি আইনের ${CORPUS.provisionsBn}টি ধারার মধ্যে খোঁজা হচ্ছে`,
        `Searching ${CORPUS.provisionsEn} sections from ${CORPUS.actsEn} Acts`
      ),
    },
    {
      title: t('আইনের সাথে মিলিয়ে দেখা হচ্ছে', 'Checking against the law'),
      detail: t(
        'প্রতিটি ধারা, সময়সীমা ও শাস্তি মূল উৎসের সাথে যাচাই করা হচ্ছে',
        'Every section, deadline and penalty is checked against its source'
      ),
    },
    {
      title: t('করণীয় ধাপ সাজানো হচ্ছে', 'Preparing your next steps'),
      detail: t('কোথায় যাবেন, কী লাগবে: সহজ ভাষায়', 'Where to go and what to bring, in plain words'),
    },
  ];

  return (
    <div className="reasoning-in space-y-2.5" role="status" aria-live="polite">
      {/* Same identity row as an answer, so the answer appears where the eye already is. */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="relative h-8 w-8 shrink-0">
          <span className="reasoning-halo absolute inset-0 rounded-full bg-chat-ink/15" aria-hidden="true" />
          <div className="relative h-8 w-8 rounded-full bg-chat-soft border border-chat-line p-1 flex items-center justify-center shadow-[0_1px_2px_rgba(16,35,50,0.05)]">
            <Image src="/images/mylaws-assistant-avatar.png" alt="" width={32} height={32} className="w-full h-full object-contain" />
          </div>
        </div>
        <span className="font-cinzel text-xs font-bold text-chat-ink tracking-wide whitespace-nowrap">
          <span className="sm:hidden">{t('MyLaws সহকারী', 'MyLaws')}</span>
          <span className="hidden sm:inline">{t('MyLaws সহকারী', 'MyLaws Legal Assistant')}</span>
        </span>
        <span className="text-xs text-secondary-light font-hind truncate">{t('উত্তর তৈরি হচ্ছে…', 'Preparing your answer…')}</span>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-chat-line bg-white px-4 py-4 sm:px-5 sm:py-5 ask-card-shadow">
        {/* A slow, thin progress glide along the top edge. */}
        <div className="absolute inset-x-0 top-0 h-[2px] overflow-hidden bg-chat-soft" aria-hidden="true">
          <div className="reasoning-glide h-full w-1/3 bg-gradient-to-r from-transparent via-chat-ink/60 to-transparent" />
        </div>

        <ol className="space-y-3">
          {stages.map((stage, i) => {
            const state = i < active ? 'done' : i === active ? 'active' : 'pending';
            const isLast = i === stages.length - 1;
            return (
              <li key={i} className="relative flex gap-3">
                <div className="relative flex w-5 shrink-0 flex-col items-center">
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className={`absolute top-6 -bottom-3 w-[1.5px] transition-colors duration-300 ${
                        state === 'done' ? 'bg-chat-ink/35' : 'bg-chat-line'
                      }`}
                    />
                  )}
                  <span className="relative mt-0.5 flex h-5 w-5 items-center justify-center">
                    {state === 'done' && (
                      <span className="reasoning-check flex h-5 w-5 items-center justify-center rounded-full bg-chat-ink text-white">
                        <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                      </span>
                    )}
                    {state === 'active' && (
                      <>
                        <span className="absolute inset-0 rounded-full border-2 border-chat-line" aria-hidden="true" />
                        <span className="reasoning-spin absolute inset-0 rounded-full border-2 border-transparent border-t-chat-ink" aria-hidden="true" />
                        <span className="h-1.5 w-1.5 rounded-full bg-accent-light" aria-hidden="true" />
                      </>
                    )}
                    {state === 'pending' && (
                      <span className="h-2.5 w-2.5 rounded-full border border-chat-control/60 bg-white" aria-hidden="true" />
                    )}
                  </span>
                </div>

                <div className="min-w-0">
                  <p
                    className={`font-hind text-sm leading-6 transition-colors duration-300 ${
                      state === 'active'
                        ? 'font-semibold text-chat-ink'
                        : state === 'done'
                          ? 'text-secondary-light'
                          : 'text-secondary-light/85'
                    }`}
                  >
                    {stage.title}
                  </p>
                  {state === 'active' && (
                    <p key={`d-${i}`} className="reasoning-detail font-hind text-xs leading-5 text-secondary-light">
                      {stage.detail}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        {slow && (
          <p className="reasoning-detail mt-3.5 border-t border-chat-line pt-2.5 font-hind text-xs text-secondary-light">
            {t(
              'উত্তরটি আইনের সাথে মিলিয়ে দেখা হচ্ছে, আর কয়েক সেকেন্ড লাগতে পারে।',
              'The answer is being checked against the law; this can take a few more seconds.'
            )}
          </p>
        )}
      </div>
    </div>
  );
}
