'use client';

import React, { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { useApp } from '@/components/AppContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { TurntableScales } from '@/components/TurntableScales';
import { PhoneShowcase } from '@/components/PhoneShowcase';
import { TrustPillars } from '@/components/TrustPillars';
import { RoadmapStrip } from '@/components/roadmap/RoadmapStrip';
import { TOPIC_ICONS } from '@/components/topicIcons';
import { HOME_TOPIC_IDS, TOPICS } from '@/data/topics';
import {
  CheckCircle2,
  ChevronRight,
  MessageSquare,
  PhoneCall,
  Smartphone,
} from 'lucide-react';

/**
 * True once the screen is wide enough for the 3D scales (Tailwind's lg). Hiding the canvas with CSS was not
 * enough: it still mounted on phones and downloaded all 180 frames (about 5 MB).
 */
function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return isDesktop;
}

export default function HomePage() {
  const { lang, t } = useApp();
  const turntableContainerRef = useRef<HTMLDivElement | null>(null);
  const isDesktop = useIsDesktop();

  const homeTopics = TOPICS.filter((topic) => HOME_TOPIC_IDS.includes(topic.id));

  return (
    <div className="min-h-screen flex flex-col bg-white text-primary-light transition-colors relative isolate">
      <div className="home-ambient" aria-hidden="true" />
      <Header />

      <main className="flex-1">
        {/* Hero: what MyLaws does, with the 3D scales beside it on desktop */}
        <section
          ref={turntableContainerRef}
          className="relative w-full bg-white border-b border-border-light/80 pt-8 pb-9 sm:py-12 lg:py-16 flex items-center min-h-[auto] lg:min-h-[min(800px,calc(100vh-5rem))]"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-7 space-y-5 sm:space-y-6">
                {lang === 'bn' ? (
                  <div className="space-y-3 max-w-[680px]">
                    <h1 className="font-anek text-3xl sm:text-4xl lg:text-4xl xl:text-[2.625rem] font-extrabold text-primary-light leading-[1.24] tracking-tight">
                      <span className="block sm:whitespace-nowrap">MyLaws: আইনি সমস্যার সহজ সমাধান</span>
                      <span className="block text-accent-light bn-italic mt-1">নিজের ভাষায়, সহজ কথায়।</span>
                    </h1>
                    <p className="hidden sm:block font-hind text-base sm:text-lg font-semibold text-accent-light bn-italic tracking-wide">
                      আপনার অধিকার বুঝুন। নির্ভরযোগ্য পরবর্তী পদক্ষেপ নিন।
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3 max-w-[700px]">
                    <h1 className="font-display text-4xl sm:text-[2.625rem] lg:text-[2.5rem] xl:text-[3.25rem] font-bold tracking-tight leading-[1.14] text-primary-light">
                      <span className="block">Intelligent Legal Help</span>
                      <span className="block lg:whitespace-nowrap">
                        for Bangladesh,{' '}
                        <span className="text-accent-light italic whitespace-nowrap">In Plain Words.</span>
                      </span>
                    </h1>
                    <p className="hidden sm:block font-display text-lg sm:text-xl font-medium text-accent-light italic">
                      Understand your rights. Take verified legal action.
                    </p>
                  </div>
                )}

                {/* Phones get one sentence and one button; the steps are shown right below on the phone preview */}
                <p className="sm:hidden font-editorial text-[1.0625rem] font-medium text-[#2E2A25] leading-[1.68] tracking-[-0.01em] [text-wrap:pretty]">
                  {t(
                    'সমস্যাটি লিখুন। MyLaws আপনার অধিকার ও আইন বুঝিয়ে দেবে, আর এরপর কী করবেন তা বলে দেবে।',
                    'Describe your problem. MyLaws explains your rights and the law, and tells you what to do next.'
                  )}
                </p>
                <p className="hidden sm:block font-editorial text-[1.0625rem] sm:text-[1.15rem] lg:text-[1.1875rem] font-medium text-[#2E2A25] leading-[1.65] tracking-[-0.01em] max-w-[630px] [text-wrap:pretty]">
                  {t(
                    'নিজের ভাষায় আপনার সমস্যাটি লিখুন। MyLaws সহজ ভাষায় আপনার অধিকার ও আইন বুঝিয়ে দেবে এবং এরপর কী করবেন তা স্পষ্টভাবে বলে দেবে। প্রয়োজনে জিডি কিংবা আবেদনপত্র তৈরিতেও সাহায্য করবে।',
                    'Describe your legal issue in your own words. MyLaws explains your rights and the relevant law clearly, walks you through what to do next, and helps draft a GD or complaint application whenever you need one.'
                  )}
                </p>

                {/* One filled button; the header and the sections below use the same pair */}
                <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:pt-1">
                  <Link href="/ask" className="btn-ink">
                    <MessageSquare className="h-[18px] w-[18px] text-[#E8CF9C]" aria-hidden="true" />
                    {t('প্রশ্ন করুন', 'Ask a question')}
                  </Link>
                  <Link href="/download" className="btn-line max-sm:!hidden">
                    <Smartphone className="h-[18px] w-[18px]" aria-hidden="true" />
                    {t('অ্যান্ড্রয়েড অ্যাপ নিন', 'Get the Android app')}
                  </Link>
                </div>

                <p className="flex items-start gap-1.5 font-hind text-base text-secondary-light">
                  <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-accent-light" aria-hidden="true" />
                  <span>
                    {t(
                      'বিনামূল্যে দিনে ৪টি প্রশ্ন, সাইন-ইন করলে ৩০টি।',
                      'Free: 4 questions a day, or 30 when you sign in.'
                    )}
                  </span>
                </p>
              </div>

              {/* 3D scales of justice: desktop only, and only mounted there */}
              <div className="hidden lg:flex lg:col-span-5 items-center justify-center py-2 px-1">
                {isDesktop && <TurntableScales containerRef={turntableContainerRef} />}
              </div>
            </div>
          </div>
        </section>

        {/* The MyLaws flow played on a phone */}
        <PhoneShowcase />

        {/* Three plain reasons to trust it */}
        <TrustPillars />

        {/* Topics: short links into "আইন ও বিষয়" */}
        <section aria-labelledby="home-topics-title" className="border-b border-border-light/80 bg-white py-10 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
              <h2 id="home-topics-title" className="home-title">
                {t('কোন বিষয়ে জানতে চান?', 'What do you need help with?')}
              </h2>
              <Link href="/sources" className="home-link tap-target max-sm:!hidden">
                {t('সব আইন ও বিষয় দেখুন', 'See all laws and topics')}
              </Link>
            </div>
            {/* Phones: one list with thin dividers. Wider screens: separate cards. */}
            <ul className="mt-5 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 sm:gap-4 max-sm:divide-y max-sm:divide-border-light max-sm:overflow-hidden max-sm:rounded-2xl max-sm:border max-sm:border-border-light max-sm:bg-surface-cardLight">
              {homeTopics.map((topic) => {
                const Icon = TOPIC_ICONS[topic.id];
                return (
                  <li key={topic.id}>
                    <Link
                      href={`/sources?topic=${topic.id}`}
                      className="group flex h-full min-h-[56px] items-center sm:items-start gap-3 sm:gap-4 sm:rounded-2xl sm:border border-border-light bg-surface-cardLight px-4 py-2.5 sm:p-5 transition-colors hover:border-accent-light"
                    >
                      <Icon className="h-5 w-5 sm:mt-0.5 sm:h-6 sm:w-6 shrink-0 text-accent-light" aria-hidden="true" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-hind text-base sm:text-lg font-semibold text-primary-light leading-snug">{t(topic.title.bn, topic.title.en)}</span>
                        <span className="mt-1 hidden sm:block font-hind text-base text-secondary-light leading-relaxed">{t(topic.summary.bn, topic.summary.en)}</span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-accent-light sm:hidden" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 sm:hidden">
              <Link href="/sources" className="home-link tap-target">
                {t('সব আইন ও বিষয় দেখুন', 'See all laws and topics')}
              </Link>
            </p>
          </div>
        </section>

        {/* Government legal aid strip */}
        <aside aria-label={t('সরকারি আইনি সহায়তা', 'Government legal aid')} className="border-b border-border-light/80 bg-white">
          <div className="mx-auto flex max-w-7xl flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6 px-4 py-7 sm:px-6 lg:px-8">
            <p className="font-hind text-base sm:text-lg text-secondary-light">
              <strong className="font-bold text-primary-light">{t('আইনজীবী দরকার, কিন্তু টাকা নেই?', 'Need a lawyer but can’t afford one?')}</strong>{' '}
              {t('সরকারি খরচে আইনজীবী পেতে ফোন করুন।', 'Call to ask for a government-paid lawyer.')}
            </p>
            <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-3">
              <a
                href="tel:16699"
                className="btn-line"
              >
                <PhoneCall className="h-[18px] w-[18px]" aria-hidden="true" />
                {t('১৬৬৯৯-এ কল করুন', 'Call 16699')}
              </a>
              <Link href="/lawyers" className="home-link tap-target whitespace-nowrap">
                {t('কোথায় যাবেন', 'Where to go')}
              </Link>
            </div>
          </div>
        </aside>

        {/* Where MyLaws stands, and the way to /roadmap */}
        <RoadmapStrip />
      </main>

      <Footer />
    </div>
  );
}
