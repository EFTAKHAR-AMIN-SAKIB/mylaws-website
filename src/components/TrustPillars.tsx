'use client';

/**
 * "Built for trust" section directly under the live phone preview.
 * Warm parchment, ink and bronze editorial design combining:
 *   - Kinetic typography for the headline + calm editorial trust ribbon
 *   - Hand-drawn sketchy ink accents (animated SVG underlines, loops, curved arrows)
 *   - Two immediately understandable cards:
 *       01. Zero AI hallucination (RAG grounded in the verified Bangladesh Code)
 *       02. Local first privacy (stored on device by default; optional cloud backup)
 */
import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Cloud,
  FileText,
  ListChecks,
  Lock,
  MessageSquare,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useApp } from '@/components/AppContext';
import { CORPUS } from '@/data/corpusStats';

function useInView<T extends Element>(threshold = 0.2) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return { ref, inView };
}

/* ------------------------------------------- Hand-drawn sketchy SVG strokes */

function SketchUnderline({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 20"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`tp-sketch-underline ${className}`}
    >
      <path
        d="M4 11.5C78 5.2 218 4.4 316 10.6"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
        className="tp-draw-path"
      />
      <path
        d="M28 16.5C114 12.6 210 11.8 292 15.2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.45"
        className="tp-draw-path tp-draw-delay"
      />
    </svg>
  );
}

function SketchCircle({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 92"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`tp-sketch-circle ${className}`}
    >
      <path
        d="M28 22C94 5 268 4 332 21C356 28 355 62 324 72C258 88 86 86 24 71C2 65 1 32 36 16"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        className="tp-draw-path tp-draw-delay-2"
      />
      <path
        d="M52 14C128 3 256 4 316 16"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.4"
        className="tp-draw-path tp-draw-delay-2"
      />
    </svg>
  );
}

function SketchSpark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="tp-sketch-spark">
      <path
        d="M12 2.5C12.7 8 16 11.3 21.5 12C16 12.7 12.7 16 12 21.5C11.3 16 8 12.7 2.5 12C8 11.3 11.3 8 12 2.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

function SketchDownArrow({ active = true }: { active?: boolean }) {
  return (
    <svg
      viewBox="0 0 36 32"
      fill="none"
      aria-hidden="true"
      className={`tp-sketch-arrow ${active ? 'is-active' : ''}`}
    >
      <path
        d="M16 3C13 11 19 19 18 27"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray={active ? undefined : '4 4'}
      />
      <path
        d="M11.5 21.5L18 28.5L24.5 21"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SketchCheck() {
  return (
    <svg viewBox="0 0 18 18" fill="none" aria-hidden="true" className="h-4 w-4 shrink-0 text-[#825A23] mt-0.5">
      <path
        d="M3.2 9.6L7.1 13.4L14.8 4.8"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ------------------------------------------- Kinetic word mask helper */

function KineticLine({
  words,
  baseDelay,
}: {
  words: Array<{ text: string; muted?: boolean; accent?: 'underline' | 'circle' }>;
  baseDelay: number;
}) {
  return (
    <span className="tp-kline">
      {words.map((item, i) => (
        <React.Fragment key={`${item.text}-${i}`}>
          <span className="tp-kword-mask">
            <span
              className={`tp-kword ${item.muted ? 'tp-kword-muted' : ''} ${item.accent ? `tp-kword-${item.accent}` : ''}`}
              style={{ transitionDelay: `${baseDelay + i * 80}ms` }}
            >
              {item.accent === 'underline' && <span className="tp-kword-hilite" aria-hidden="true" />}
              <span className="relative z-10">{item.text}</span>
              {item.accent === 'underline' && <SketchUnderline />}
              {item.accent === 'circle' && (
                <>
                  <SketchCircle />
                  <SketchSpark />
                </>
              )}
            </span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </span>
  );
}

/* --------------------------------------------------- Visual 1: RAG Grounding */

function GroundedVisual({ bn, t }: { bn: boolean; t: (b: string, e: string) => string }) {
  return (
    <div className="tp-sketch-board" aria-label={t('গেজেট থেকে যাচাইকৃত উত্তর প্রক্রিয়া', 'Verified statute to answer flow')}>
      {/* Step 1: Verified statute */}
      <div className="tp-paper-note">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="tp-icon-badge">
              <BookOpen className="h-3.5 w-3.5" />
            </span>
            <span className="font-hind text-xs font-semibold text-[#161412]">
              {t('দণ্ডবিধি ১৮৬০ · বাংলাদেশ কোড', 'Penal Code, 1860')}
            </span>
          </div>
          <span className="tp-code-pill shrink-0">{bn ? 'ধারা ৩৭৯' : 's.379'}</span>
        </div>
        <p className="mt-2 font-hind text-xs text-[#4A453E] leading-relaxed">
          {bn ? (
            <>
              “কেহ চুরি করিলে{' '}
              <mark className="tp-highlight">সর্বোচ্চ তিন বৎসর কারাদণ্ড, অর্থদণ্ড বা উভয় দণ্ডে</mark>{' '}
              দণ্ডিত হইবেন।”
            </>
          ) : (
            <>
              “Whoever commits theft shall be punished with{' '}
              <mark className="tp-highlight">imprisonment up to three years, or with fine, or with both.</mark>”
            </>
          )}
        </p>
      </div>

      {/* Hand-drawn arrow + annotation */}
      <div className="tp-arrow-row" aria-hidden="true">
        <SketchDownArrow active />
        <span className="tp-margin-note">
          <ShieldCheck className="h-3.5 w-3.5 text-[#825A23]" />
          {t('আগে আইন খোঁজে, তারপর উত্তর দেয়', 'reads the statute first, then answers')}
        </span>
      </div>

      {/* Step 2: Cited answer */}
      <div className="tp-paper-note tp-paper-answer">
        <div className="flex items-center justify-between gap-2">
          <span className="font-hind text-xs font-semibold text-[#6B4819]">
            {t('MyLaws উত্তর', 'MyLaws answer')}
          </span>
          <span className="tp-verified-tag">{t('শূন্য অনুমান', 'Zero guesswork')}</span>
        </div>
        <p className="mt-1.5 font-hind text-sm text-[#161412] leading-relaxed">
          {t(
            'চুরির সর্বোচ্চ শাস্তি ৩ বছর কারাদণ্ড, জরিমানা অথবা উভয়ই।',
            'Theft carries up to 3 years in prison, a fine, or both.'
          )}
          <span className="tp-cite">{bn ? 'ধারা ৩৭৯' : 's.379'}</span>
        </p>
      </div>
    </div>
  );
}

/* --------------------------------------------------- Visual 2: Local First */

function PrivacyVisual({ t }: { t: (b: string, e: string) => string }) {
  const [cloudOn, setCloudOn] = useState(false);

  const localItems = [
    { icon: MessageSquare, label: t('কথোপকথন', 'Chats') },
    { icon: ListChecks, label: t('ধাপসমূহ', 'Steps') },
    { icon: FileText, label: t('খসড়া', 'Drafts') },
  ];

  return (
    <div className="tp-sketch-board">
      {/* Device vault */}
      <div className="tp-paper-note">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="tp-icon-badge">
              <Smartphone className="h-3.5 w-3.5" />
            </span>
            <span className="font-hind text-xs font-semibold text-[#161412]">
              {t('আপনার ডিভাইস', 'Your device')}
            </span>
          </div>
          <span className="tp-local-badge shrink-0">
            <span className="tp-live-dot" aria-hidden="true" />
            {t('ডিফল্ট লোকাল', 'Local by default')}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          {localItems.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="tp-vault-chip">
                <Icon className="h-3.5 w-3.5 text-[#825A23] shrink-0" />
                <span className="truncate">{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Hand-drawn arrow + annotation */}
      <div className="tp-arrow-row" aria-hidden="true">
        <SketchDownArrow active={cloudOn} />
        <span className="tp-margin-note">
          <Lock className="h-3.5 w-3.5 text-[#825A23]" />
          {cloudOn
            ? t('আপনার অনুমতিতে ক্লাউডে সিঙ্ক হচ্ছে', 'syncing to cloud by your choice')
            : t('ইতিহাস এই ডিভাইসেই থাকে', 'history stays on this device')}
        </span>
      </div>

      {/* Optional cloud backup row */}
      <div className={`tp-paper-note tp-paper-cloud ${cloudOn ? 'is-active' : ''}`}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className={`tp-cloud-icon ${cloudOn ? 'is-active' : ''}`}>
              <Cloud className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <span className="block font-hind text-xs font-semibold text-[#161412]">
                {t('ঐচ্ছিক ক্লাউড ব্যাকআপ', 'Optional cloud backup')}
              </span>
              <span className="block font-hind text-xs text-[#4A453E]">
                {cloudOn
                  ? t('চালু · যখন খুশি বন্ধ করুন', 'On · turn off any time')
                  : t('বন্ধ · কেবল চাইলে চালু করুন', 'Off · enable only if needed')}
              </span>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={cloudOn}
            aria-label={t('ক্লাউড ব্যাকআপ চালু বা বন্ধ করুন', 'Toggle optional cloud backup')}
            onClick={() => setCloudOn((v) => !v)}
            className={`tp-switch ${cloudOn ? 'is-on' : ''}`}
          >
            <span className="tp-switch-knob" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Section */

export function TrustPillars() {
  const { lang, t } = useApp();
  const bn = lang === 'bn';
  const headerView = useInView<HTMLDivElement>(0.25);
  const cardsView = useInView<HTMLDivElement>(0.15);

  const cards = [
    {
      index: '01',
      chip: t('আইনের ধারায় যাচাই', 'Checked against the law'),
      chipIcon: ShieldCheck,
      title: t('প্রতিটি উত্তর, আইনের ধারায় যাচাইকৃত।', 'Every answer, traced back to the law.'),
      body: t(
        'MyLaws রিট্রিভাল অগমেন্টেড জেনারেশন (RAG) ব্যবহার করে। আগে বাংলাদেশ কোড থেকে সঠিক ধারা খুঁজে নেয়, তারপর কেবল সেই লেখা থেকেই উত্তর দেয়।',
        'MyLaws runs on retrieval augmented generation (RAG). It locates the exact section in the verified Bangladesh Code first, then answers strictly from that text.'
      ),
      visual: <GroundedVisual bn={bn} t={t} />,
      facts: [
        t(CORPUS.actsBn + 'টি আইনের ' + CORPUS.provisionsBn + 'টি যাচাইকৃত ধারা থেকে সরাসরি খোঁজে', 'Retrieves directly from ' + CORPUS.provisionsEn + ' verified sections across ' + CORPUS.actsEn + ' Acts'),
        t('উৎসে নেই এমন ধারা নম্বর বা সংখ্যা থাকলে সেই উত্তর বাতিল হয়', 'An answer with a section number or figure that is not in its sources is rejected'),
        t('প্রতিটি উত্তরের সাথে মূল ধারাটি খুলে পড়ে দেখা যায়', 'Open the cited statute and verify every word yourself'),
      ],
    },
    {
      index: '02',
      chip: t('লোকাল ফার্স্ট প্রাইভেসি', 'Local first privacy'),
      chipIcon: Lock,
      title: t('প্রথমে আপনার ডিভাইসে। ক্লাউডে কেবল আপনি চাইলে।', 'Your device first. The cloud only if you choose.'),
      body: t(
        'আপনার কথোপকথন, ধাপসমূহ ও খসড়া ডিফল্টভাবে আপনার নিজের ডিভাইসেই থাকে। অন্য ডিভাইস থেকে দেখতে চাইলে ক্লাউড ব্যাকআপ চালু করুন, যখন খুশি বন্ধ করুন।',
        'Your conversations, steps and drafts stay on your own device by default. Want cross device access? Turn on cloud backup and switch it off whenever you like.'
      ),
      visual: <PrivacyVisual t={t} />,
      facts: [
        t('ডিফল্টভাবে আপনার ব্রাউজার বা ফোনেই সংরক্ষিত থাকে', 'Stored locally in your browser or phone by default'),
        t('উত্তর তৈরির জন্য প্রশ্নটি আমাদের সার্ভার ও এআই সেবায় যায়; অ্যাকাউন্টে রাখা হয় শুধু আপনি চালু করলে', 'To answer, your question goes to our server and an AI service; it is kept in your account only if you turn that on'),
        t('যেকোনো সময় এক ক্লিকেই নিজের ইতিহাস মুছে ফেলুন', 'Clear your entire history whenever you want'),
      ],
    },
  ];

  return (
    <section
      id="trust"
      aria-labelledby="trust-title"
      className="tp-section relative py-10 sm:py-24 scroll-mt-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Kinetic Typography Header */}
        <div
          ref={headerView.ref}
          className={`mx-auto max-w-4xl sm:text-center tp-kinetic ${headerView.inView ? 'is-in' : ''}`}
        >
          <span className="tp-eyebrow">
            <span className="tp-eyebrow-dot" aria-hidden="true" />
            {t('এআই যুগে আস্থার জন্য তৈরি', 'Built for trust in the AI era')}
          </span>

          <h2
            id="trust-title"
            className={`${bn ? 'font-anek leading-[1.35]' : 'font-display leading-[1.2]'} sm:mt-5 text-2xl sm:text-4xl lg:text-5xl font-bold text-[#161412] tracking-tight`}
          >
            {bn ? (
              <>
                <KineticLine
                  baseDelay={60}
                  words={[
                    { text: 'উত্তর আসে', muted: true },
                    { text: 'আইন থেকে।', accent: 'underline' },
                  ]}
                />
                <KineticLine
                  baseDelay={260}
                  words={[
                    { text: 'তথ্য থাকে', muted: true },
                    { text: 'আপনার কাছে।', accent: 'circle' },
                  ]}
                />
              </>
            ) : (
              <>
                <KineticLine
                  baseDelay={60}
                  words={[
                    { text: 'Answers', muted: true },
                    { text: 'grounded in law.', accent: 'underline' },
                  ]}
                />
                <KineticLine
                  baseDelay={260}
                  words={[
                    { text: 'Data that', muted: true },
                    { text: 'stays with you.', accent: 'circle' },
                  ]}
                />
              </>
            )}
          </h2>

          <p className="hidden sm:block mx-auto mt-6 max-w-2xl font-hind text-sm sm:text-base text-[#4A453E] leading-relaxed [text-wrap:pretty]">
            {t(
              'এআই নিয়ে মানুষের সবচেয়ে বড় দুই দুশ্চিন্তা: বানানো উত্তর আর ব্যক্তিগত তথ্যের নিরাপত্তা। MyLaws শুরু থেকেই এই দুটি সমাধানকে কেন্দ্র করে তৈরি।',
              'The two biggest concerns with AI today are made up answers and lost privacy. MyLaws is built from the ground up to solve both.'
            )}
          </p>
        </div>

        {/* Two annotated sketchy editorial cards */}
        <div
          ref={cardsView.ref}
          className={`mt-5 sm:mt-12 grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-6 tp-cards ${cardsView.inView ? 'is-in' : ''}`}
        >
          {cards.map((card, idx) => {
            const ChipIcon = card.chipIcon;
            return (
              <article
                key={card.index}
                className="tp-card"
                style={{ transitionDelay: `${idx * 120}ms` }}
              >
                <header className="hidden sm:flex items-center justify-between gap-4">
                  <span className="tp-chip">
                    <ChipIcon className="h-3.5 w-3.5" />
                    {card.chip}
                  </span>
                  <span className="tp-index" aria-hidden="true">
                    {card.index}
                  </span>
                </header>

                <h3
                  className={`${bn ? 'font-anek leading-snug' : 'font-display leading-tight'} sm:mt-5 text-xl sm:text-3xl font-semibold text-[#161412] tracking-tight [text-wrap:balance]`}
                >
                  {card.title}
                </h3>
                <p className="hidden sm:block mt-3 font-hind text-sm sm:text-base text-[#4A453E] leading-relaxed [text-wrap:pretty]">
                  {card.body}
                </p>

                {/* Tablet and desktop: on a phone the facts below say the same thing in fewer boxes */}
                <div className="hidden sm:block mt-6">{card.visual}</div>

                <ul className="mt-3 sm:mt-6 space-y-2.5 sm:border-t border-dashed border-[#D8CCB8] sm:pt-5">
                  {card.facts.map((fact) => (
                    <li
                      key={fact}
                      className="flex items-start gap-2.5 font-hind text-sm text-[#3A342C]"
                    >
                      <SketchCheck />
                      <span>{fact}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        {/* Clean CTA strip */}
        <div className="mt-3 sm:mt-10 flex flex-col sm:flex-row sm:items-center sm:justify-center gap-3">
          <Link href="/ask" className="tp-btn-primary max-sm:!hidden">
            {t('একটি আইনি প্রশ্ন করুন', 'Ask a legal question')}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/privacy" className="tp-btn-ghost">
            {t('প্রাইভেসি নীতি পড়ুন', 'Read the privacy policy')}
          </Link>
        </div>
      </div>
    </section>
  );
}
