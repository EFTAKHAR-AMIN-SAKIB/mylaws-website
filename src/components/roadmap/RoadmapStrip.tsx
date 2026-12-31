import React from 'react';
import Link from 'next/link';
import { useApp } from '@/components/AppContext';
import { currentPhase, PHASES, roadmapProgress } from '@/data/roadmap';
import { toBanglaNum } from '@/lib/text';
import { InkSegment } from './Rail';
import { PhaseMark } from './PhaseMark';

/** Home page: one line on where MyLaws stands, and the way to /roadmap for phone visitors. */
export function RoadmapStrip() {
  const { lang, t } = useApp();
  const { total, done } = roadmapProgress();
  const now = currentPhase();

  return (
    <section id="roadmap" aria-labelledby="roadmap-strip-title" className="rm-strip scroll-mt-16">
      <div className="mx-auto flex max-w-7xl flex-col gap-x-10 gap-y-4 px-4 py-7 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="space-y-1">
          <h2 id="roadmap-strip-title" className={`${lang === 'bn' ? 'font-anek' : 'font-display'} text-xl font-bold text-primary-light`}>
            {t(`আমাদের যাত্রা: ${toBanglaNum(total)}টা ধাপের ${toBanglaNum(done)}টা শেষ`, `Our journey: ${done} of ${total} phases complete`)}
          </h2>
          {now && (
            <p className="font-hind text-base text-secondary-light">
              {t(`এখন কাজ চলছে: ${now.title.bn}`, `Now in progress: ${now.title.en}`)}
            </p>
          )}
        </div>
        {/* The words above say the same. */}
        <div className="rm-strip-line" aria-hidden="true">
          {PHASES.map((phase, i) => (
            <React.Fragment key={phase.id}>
              <PhaseMark status={phase.status} />
              {i < PHASES.length - 1 && <InkSegment solid={phase.status === 'complete'} index={i} />}
            </React.Fragment>
          ))}
        </div>
        <Link href="/roadmap" className="home-link tap-target self-start lg:self-auto">
          {t('পুরো যাত্রাটা দেখুন', 'See our journey')}
        </Link>
      </div>
    </section>
  );
}
