import React from 'react';
import Link from 'next/link';
import { useApp } from '@/components/AppContext';
import { AGENT_CONCEPT, currentPhase } from '@/data/roadmap';
import { AgentConcept } from './AgentConcept';
import { PhaseMark, StatusLabel } from './PhaseMark';
import { TaskList } from './TaskList';

const AGENT_PHASE = 3;

/** The one bold spot on the page: navy, the assistant's colour. What works already has a tick; the rest does not. */
export function CurrentPhasePanel() {
  const { lang, t, num } = useApp();
  const phase = currentPhase();
  if (!phase) return null;
  const isAgent = phase.id === AGENT_PHASE;

  return (
    <section id={`phase-${phase.id}`} aria-labelledby={`phase-${phase.id}-title`} className="rm-panel">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20 lg:px-8">
        <div className={isAgent ? 'grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-8 sm:gap-10 xl:gap-16 items-center' : ''}>
          <div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <PhaseMark status={phase.status} />
              <span className="rm-number">{t(`ধাপ ${num(String(phase.id))}`, `Phase ${phase.id}`)}</span>
              <StatusLabel status={phase.status} />
            </div>
            <h2
              id={`phase-${phase.id}-title`}
              className={`${lang === 'bn' ? 'font-anek' : 'font-display'} mt-5 text-4xl sm:text-5xl xl:text-6xl font-bold tracking-tight`}
            >
              {t(phase.title.bn, phase.title.en)}
            </h2>
            <p className="rm-panel-summary">{t(phase.summary.bn, phase.summary.en)}</p>
            <TaskList phase={phase} className="mt-7" />
            {phase.link && (
              <Link href={phase.link.href} className="rm-btn rm-btn-light mt-8">
                {t(phase.link.label.bn, phase.link.label.en)}
              </Link>
            )}
          </div>
          {isAgent && <AgentConcept />}
        </div>
        {isAgent && <p className="rm-promise">{t(AGENT_CONCEPT.promise.bn, AGENT_CONCEPT.promise.en)}</p>}
      </div>
    </section>
  );
}
