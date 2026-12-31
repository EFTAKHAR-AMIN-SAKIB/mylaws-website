'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useApp } from '@/components/AppContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { JourneyOverview } from '@/components/roadmap/JourneyOverview';
import { ReadyPhases } from '@/components/roadmap/ReadyPhases';
import { CurrentPhasePanel } from '@/components/roadmap/CurrentPhasePanel';
import { PlannedPhases } from '@/components/roadmap/PlannedPhases';

/**
 * A direct link such as /roadmap#phase-5: the browser jumps there before the web fonts and the saved language
 * have settled, and the text above then changes height. Line it up again once, unless the reader has moved.
 */
function useSettledHash(lang: string) {
  const moved = useRef(false);

  useEffect(() => {
    const stop = () => {
      moved.current = true;
    };
    const events = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
    events.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, stop));
  }, []);

  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    let current = true;
    const frame = requestAnimationFrame(() => {
      document.fonts.ready.then(() => {
        if (current && !moved.current) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
      });
    });
    return () => {
      current = false;
      cancelAnimationFrame(frame);
    };
  }, [lang]);
}

/** The MyLaws journey in six phases. All content and status come from src/data/roadmap.ts. */
export default function RoadmapPage() {
  const { lang, t } = useApp();
  useSettledHash(lang);

  return (
    <div className="rm-page min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <JourneyOverview />
        <ReadyPhases />
        <CurrentPhasePanel />
        <PlannedPhases />

        <section aria-labelledby="rm-close-title" className="border-t border-border-light">
          <div className="mx-auto flex max-w-7xl flex-col items-start gap-5 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-14 lg:px-8">
            <h2
              id="rm-close-title"
              className={`${lang === 'bn' ? 'font-anek' : 'font-display'} text-2xl font-bold text-primary-light sm:text-3xl [text-wrap:balance]`}
            >
              {t('যেটুকু তৈরি, এখনই কাজে লাগান।', 'Use what is ready today.')}
            </h2>
            <Link href="/ask" className="rm-btn">
              {t('প্রশ্ন করুন', 'Ask a question')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
