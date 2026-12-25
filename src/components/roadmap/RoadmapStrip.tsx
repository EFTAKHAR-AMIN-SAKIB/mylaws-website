import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useApp } from '@/components/AppContext';
import { journeySentence, PHASES } from '@/data/roadmap';
import { InkSegment } from './Rail';
import { PhaseMark } from './PhaseMark';

/** Home page: one line on where MyLaws stands, and the way to /roadmap for phone visitors. */
export function RoadmapStrip() {
  const { lang, t } = useApp();
  const sentence = journeySentence();

  return (
    <section id="roadmap" aria-labelledby="roadmap-strip-title" className="rm-strip scroll-mt-16">
      <div className="mx-auto flex max-w-7xl flex-col gap-x-10 gap-y-4 px-4 py-7 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="space-y-1">
          <p className="rm-eyebrow">{t('আমাদের যাত্রা', 'Our journey')}</p>
          <h2 id="roadmap-strip-title" className={`${lang === 'bn' ? 'font-anek' : 'font-display'} text-xl font-bold text-primary-light`}>
            {t(sentence.bn, sentence.en)}
          </h2>
        </div>
        {/* The sentence above says the same in words. */}
        <div className="rm-strip-line" aria-hidden="true">
          {PHASES.map((phase, i) => (
            <React.Fragment key={phase.id}>
              <PhaseMark status={phase.status} />
              {i < PHASES.length - 1 && <InkSegment solid={phase.status === 'complete'} index={i} />}
            </React.Fragment>
          ))}
        </div>
        <Link href="/roadmap" className="rm-link self-stretch sm:self-start lg:self-auto">
          {t('পুরো যাত্রাটা দেখুন', 'See our journey')}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
