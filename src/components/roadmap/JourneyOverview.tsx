import React from 'react';
import { useApp } from '@/components/AppContext';
import { journeySentence, PHASES, roadmapProgress } from '@/data/roadmap';
import { InkSegment } from './Rail';
import { PhaseMark, StatusLabel } from './PhaseMark';

// The opening, once, about two seconds: each finished stop is ticked, then the ink runs on to the next one.
const START = 150;
const STEP = 700;
const INK_AFTER_TICK = 200;

/** The first screen. It has to work alone, as one slide: 2 done, Agent Mode next, and a plan after that. */
export function JourneyOverview() {
  const { lang, t, num } = useApp();
  const { percent, remaining, done } = roadmapProgress();
  const sentence = journeySentence();
  const heading = lang === 'bn' ? 'font-anek' : 'font-display';

  return (
    <section aria-labelledby="rm-title" className="rm-overview rm-live">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rm-overview-head">
          <div className="min-w-0">
            <p className="rm-eyebrow">{t('আমাদের যাত্রা', 'Our journey')}</p>
            <h1
              id="rm-title"
              className={`${heading} mt-1 lg:mt-3 text-[1.625rem] sm:text-4xl xl:text-5xl font-bold leading-[1.2] tracking-tight text-primary-light [text-wrap:balance]`}
            >
              {t('প্রত্যেক নাগরিকের জন্য আইনি সহায়তা', 'Legal help for every citizen')}
            </h1>
            <p className="rm-sentence">{t(sentence.bn, sentence.en)}</p>
          </div>

          <div className="rm-progress">
            <p className="rm-progress-figure">
              <span className="sr-only">{num(`${percent}%`)}</span>
              <PercentCount percent={percent} duration={START + done * STEP} />
              <span className="rm-progress-words">
                <span className="rm-progress-done">{t('সম্পূর্ণ', 'complete')}</span>{' '}
                <span className="rm-progress-left">{t(`${num(`${remaining}%`)} বাকি`, `${remaining}% to go`)}</span>
              </span>
            </p>
            <p className="rm-progress-note">{t('সম্পূর্ণ ফেজের হিসাবে', 'Counted by completed phases')}</p>
          </div>
        </div>

        <ol className="rm-rail rm-rail-overview" style={{ '--rm-cols': PHASES.length } as React.CSSProperties}>
          {PHASES.map((phase, i) => {
            const at = START + i * STEP;
            return (
              <li key={phase.id}>
                <a href={`#phase-${phase.id}`} className={`rm-stop rm-stop-link rm-stop-${phase.status}`}>
                  <span className="rm-track">
                    <PhaseMark status={phase.status} number={num(String(phase.id))} delay={at} />
                    {i < PHASES.length - 1 && (
                      <InkSegment solid={phase.status === 'complete'} index={i} delay={at + INK_AFTER_TICK} />
                    )}
                  </span>
                  <span className="rm-stop-text">
                    <span className="rm-number">{t(`ফেজ ${num(String(phase.id))}`, `Phase ${phase.id}`)}</span>{' '}
                    <span className={`rm-stop-title ${heading}`}>{t(phase.title.bn, phase.title.en)}</span>{' '}
                    <StatusLabel status={phase.status} />{' '}
                    <span className="rm-caption">{t(phase.caption.bn, phase.caption.en)}</span>
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/**
 * Counts from 0 by sliding a column of numbers, in CSS only: it starts with the ink, needs no script, and
 * where animation is off the final number is simply there. The numbers are CSS content, so they are never
 * read out, copied or indexed.
 */
function PercentCount({ percent, duration }: { percent: number; duration: number }) {
  const { num } = useApp();
  return (
    <span className="rm-count" aria-hidden="true">
      <span
        className="rm-count-column"
        style={{
          transform: `translateY(-${(percent / (percent + 1)) * 100}%)`,
          animationDuration: `${duration}ms`,
          animationTimingFunction: `steps(${Math.max(percent, 1)}, end)`,
        }}
      >
        {Array.from({ length: percent + 1 }, (_, n) => (
          <span key={n} data-value={num(`${n}%`)} />
        ))}
      </span>
    </span>
  );
}
