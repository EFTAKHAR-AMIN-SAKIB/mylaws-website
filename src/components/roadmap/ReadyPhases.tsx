import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useApp } from '@/components/AppContext';
import { PHASES, tasksDone } from '@/data/roadmap';
import { PhaseMark, StatusLabel } from './PhaseMark';
import { TaskList } from './TaskList';

export function ReadyPhases() {
  const { lang, t, num } = useApp();
  const heading = lang === 'bn' ? 'font-anek' : 'font-display';

  return (
    <section aria-labelledby="rm-ready-title" className="border-t border-border-light py-12 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 id="rm-ready-title" className={`${heading} text-2xl sm:text-4xl font-bold text-primary-light`}>
          {t('যা তৈরি আছে', 'What is ready')}
        </h2>
        <div className="mt-6 sm:mt-10 grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
          {PHASES.filter((p) => p.status === 'complete').map((phase) => {
            const count = tasksDone(phase);
            return (
              <article key={phase.id} id={`phase-${phase.id}`} aria-labelledby={`phase-${phase.id}-title`} className="rm-card rm-anchor">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <PhaseMark status={phase.status} className="rm-mark-sm" />
                  <span className="rm-number">{t(`ফেজ ${num(String(phase.id))}`, `Phase ${phase.id}`)}</span>
                  <StatusLabel status={phase.status} />
                </div>
                <h3 id={`phase-${phase.id}-title`} className={`${heading} mt-4 text-xl sm:text-[1.75rem] font-bold text-primary-light`}>
                  {t(phase.title.bn, phase.title.en)}
                </h3>
                <p className="rm-summary">{t(phase.summary.bn, phase.summary.en)}</p>
                <TaskList phase={phase} className="mt-5" />
                <div className="rm-card-foot">
                  <span className="rm-done-count">{t(count.bn, count.en)}</span>
                  {phase.link && (
                    <Link href={phase.link.href} className="rm-link">
                      {t(phase.link.label.bn, phase.link.label.en)}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
