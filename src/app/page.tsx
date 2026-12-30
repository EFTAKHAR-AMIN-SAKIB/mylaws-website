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
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  FileText,
  ListChecks,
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

  const promises = [
    { icon: BookOpen, title: t('আইন বুঝুন', 'Understand'), caption: t('সহজ ভাষায়', 'in plain words') },
    { icon: ListChecks, title: t('করণীয় জানুন', 'Next steps'), caption: t('ধাপে ধাপে', 'one by one') },
    { icon: FileText, title: t('আবেদন নিন', 'Application'), caption: t('জমার জন্য তৈরি', 'ready to print') },
  ];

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

                <ul className="hidden sm:grid grid-cols-3 max-w-xl rounded-2xl border border-border-light bg-surface-cardLight py-3 shadow-2xs divide-x divide-border-light">
                  {promises.map(({ icon: Icon, title, caption }) => (
                    <li key={title} className="flex flex-col items-center px-1 text-center">
                      <span className="mb-1.5 grid h-9 w-9 place-items-center rounded-xl bg-accent-light/10 text-accent-light" aria-hidden="true">
                        <Icon className="h-[18px] w-[18px]" />
                      </span>
                      <span className="font-anek text-[15px] sm:text-base font-bold text-primary-light leading-snug">{title}</span>
                      <span className="font-hind text-sm text-secondary-light leading-snug">{caption}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/ask"
                  className="sm:hidden flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-accent-light px-5 py-3 font-hind text-base font-bold text-white transition-colors hover:bg-[#6E4B1C] active-press"
                >
                  {t('প্রশ্ন করুন', 'Ask a question')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                {/* Assistant and app buttons (tablet and desktop) */}
                <div className="hidden sm:flex flex-row items-center gap-3.5 pt-1">
                  <Link
                    href="/ask"
                    className="glassy-action-btn group inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold tracking-wider transition-all shadow-sm hover:scale-[1.02] active:scale-95"
                    title={t('অনলাইন এআই সহকারী খুলুন', 'Open Online AI Assistant')}
                  >
                    <span className="glassy-shimmer-beam" aria-hidden="true" />
                    <span className="relative z-10 flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-accent-light group-hover:scale-110 transition-transform shrink-0" />
                      <span className={lang === 'bn' ? 'font-hind font-bold text-xs text-primary-light' : 'font-cinzel font-bold text-xs tracking-wider text-primary-light'}>
                        {t('অনলাইন সহকারী', 'OPEN ASSISTANT')}
                      </span>
                      <span className="ml-0.5 rounded px-1.5 py-0.5 text-[10px] font-bold tracking-tight bg-black text-white shadow-2xs">
                        AI
                      </span>
                    </span>
                  </Link>

                  <Link
                    href="/download"
                    className="glassy-action-btn glassy-delay group inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold tracking-wider transition-all shadow-sm hover:scale-[1.02] active:scale-95"
                    title={t('অ্যান্ড্রয়েড অ্যাপ ডাউনলোড করুন', 'Download Android App (APK)')}
                  >
                    <span className="glassy-shimmer-beam" aria-hidden="true" />
                    <span className="relative z-10 flex items-center gap-2">
                      <Smartphone className="h-4 w-4 text-accent-light group-hover:scale-110 transition-transform shrink-0" />
                      <span className={lang === 'bn' ? 'font-hind font-bold text-xs text-primary-light' : 'font-cinzel font-bold text-xs tracking-wider text-primary-light'}>
                        {t('অফলাইন অ্যাপ', 'GET APP')}
                      </span>
                      <span className="ml-0.5 rounded px-1.5 py-0.5 text-[10px] font-bold tracking-tight bg-black text-white shadow-2xs">
                        APK
                      </span>
                    </span>
                  </Link>
                </div>

                <p className="flex items-start gap-1.5 font-hind text-sm text-secondary-light">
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

        {/* Where MyLaws stands, and the way to /roadmap */}
        <RoadmapStrip />

        {/* Topics: short links into "আইন ও বিষয়" */}
        <section aria-labelledby="home-topics-title" className="border-b border-border-light/80 bg-white py-10 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 id="home-topics-title" className="font-display sm:text-center text-2xl sm:text-4xl font-bold text-primary-light [text-wrap:balance]">
              {t('কোন বিষয়ে জানতে চান?', 'What do you need help with?')}
            </h2>
            {/* Phones: one list with thin dividers. Wider screens: separate cards. */}
            <ul className="mt-5 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 sm:gap-4 max-sm:divide-y max-sm:divide-border-light max-sm:overflow-hidden max-sm:rounded-2xl max-sm:border max-sm:border-border-light max-sm:bg-surface-cardLight">
              {homeTopics.map((topic) => {
                const Icon = TOPIC_ICONS[topic.id];
                return (
                  <li key={topic.id}>
                    <Link
                      href={`/sources?topic=${topic.id}`}
                      className="group flex min-h-[56px] sm:min-h-[52px] items-center gap-3 sm:rounded-xl sm:border border-border-light bg-surface-cardLight px-4 sm:px-3.5 py-2.5 transition-colors hover:border-accent-light"
                    >
                      <Icon className="h-5 w-5 shrink-0 text-accent-light" aria-hidden="true" />
                      <span className="min-w-0 flex-1 font-hind text-base font-semibold text-primary-light">{t(topic.title.bn, topic.title.en)}</span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-accent-light transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 sm:mt-5 sm:text-center">
              <Link href="/sources" className="tap-target inline-flex items-center gap-1.5 font-hind text-base font-semibold text-accent-light hover:underline">
                {t('সব আইন ও বিষয় দেখুন', 'See all laws and topics')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </p>
          </div>
        </section>

        {/* Government legal aid strip */}
        <aside aria-label={t('সরকারি আইনি সহায়তা', 'Government legal aid')} className="bg-white">
          <div className="mx-auto flex max-w-7xl flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6 px-4 py-5 sm:px-6 lg:px-8">
            <p className="font-hind text-base text-secondary-light">
              <strong className="font-bold text-primary-light">{t('আইনজীবী দরকার, কিন্তু টাকা নেই?', 'Need a lawyer but can’t afford one?')}</strong>{' '}
              {t('সরকারি খরচে আইনজীবী পেতে ফোন করুন।', 'Call to ask for a government-paid lawyer.')}
            </p>
            <div className="flex shrink-0 items-center gap-5">
              <a
                href="tel:16699"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#5C3F17] px-4 py-2.5 font-hind text-base font-bold text-[#FFF9E6] transition-colors hover:bg-[#3F2A0E] whitespace-nowrap"
              >
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
                {t('১৬৬৯৯-এ কল করুন', 'Call 16699')}
              </a>
              <Link href="/lawyers" className="tap-target inline-flex items-center gap-1 font-hind text-base font-semibold text-[#5C3F17] underline underline-offset-4 whitespace-nowrap">
                {t('কোথায় যাবেন', 'Where to go')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </aside>
      </main>

      <Footer />
    </div>
  );
}
