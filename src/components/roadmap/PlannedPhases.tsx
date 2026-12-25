import React from 'react';
import { useApp } from '@/components/AppContext';
import { PHASES, PLANNED_NOTE } from '@/data/roadmap';
import { InkSegment } from './Rail';
import { PhaseMark, StatusLabel } from './PhaseMark';
import { TaskList } from './TaskList';

export function PlannedPhases() {
  const { lang, t, num } = useApp();
  const heading = lang === 'bn' ? 'font-anek' : 'font-display';
  const planned = PHASES.filter((p) => p.status === 'planned');
  if (planned.length === 0) return null;

  return (
    <section aria-labelledby="rm-planned-title" className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 id="rm-planned-title" className={`${heading} text-2xl sm:text-4xl font-bold text-primary-light`}>
          {t('তারপর যা যা আসবে', 'Where we are going')}
        </h2>
        <ol className="rm-rail rm-rail-planned mt-6 sm:mt-10" style={{ '--rm-columns': `repeat(${planned.length}, minmax(0, 1fr))` } as React.CSSProperties}>
          {planned.map((phase, i) => (
            <li key={phase.id} id={`phase-${phase.id}`} className="rm-stop rm-anchor">
              <span className="rm-track rm-planned-track">
                <PhaseMark status={phase.status} number={num(String(phase.id))} />
                {i < planned.length - 1 && <InkSegment solid={false} index={i + 1} />}
              </span>
              <article aria-labelledby={`phase-${phase.id}-title`} className="rm-plan-card">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <PhaseMark status={phase.status} number={num(String(phase.id))} className="rm-mark-sm sm:hidden" />
                  <span className="rm-number">{t(`ধাপ ${num(String(phase.id))}`, `Phase ${phase.id}`)}</span>
                  <StatusLabel status={phase.status} />
                </div>
                <h3 id={`phase-${phase.id}-title`} className={`${heading} mt-3 text-xl sm:text-2xl font-bold text-primary-light`}>
                  {t(phase.title.bn, phase.title.en)}
                </h3>
                <p className="rm-summary">{t(phase.summary.bn, phase.summary.en)}</p>
                <TaskList phase={phase} className="mt-4" />
              </article>
              {i < planned.length - 1 && (
                <span className="rm-planned-joiner" aria-hidden="true">
                  <InkSegment solid={false} index={i + 1} />
                </span>
              )}
            </li>
          ))}
        </ol>
        <p className="rm-note">{t(PLANNED_NOTE.bn, PLANNED_NOTE.en)}</p>
      </div>
    </section>
  );
}
