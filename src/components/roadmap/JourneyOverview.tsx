import React from 'react';
import { ChevronRight } from 'lucide-react';
import { useApp } from '@/components/AppContext';
import { journeySentence, PHASES } from '@/data/roadmap';
import { InkSegment } from './Rail';
import { PhaseMark, StatusLabel } from './PhaseMark';

// The opening, once, about two seconds: each finished stop is ticked, then the ink runs on to the next one.
const START = 150;
const STEP = 700;
const INK_AFTER_TICK = 200;

// The current phase gets the widest column: it is what the visitor should look at.
const COLUMNS = PHASES.map((p) => `minmax(0, ${p.status === 'current' ? 1.45 : 1}fr)`).join(' ');

/** The first screen. It has to work alone, as one slide: 2 done, Agent Mode in progress, and a plan after that. */
export function JourneyOverview() {
  const { lang, t, num } = useApp();
  const sentence = journeySentence();
  const heading = lang === 'bn' ? 'font-anek' : 'font-display';

  return (
    <section aria-labelledby="rm-title" className="rm-overview rm-live">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="rm-eyebrow">{t('আমাদের যাত্রা', 'Our journey')}</p>
        <h1 id="rm-title" className={`${heading} rm-title`}>
          {t('আইনের সাহায্য, সবার জন্য', 'Legal help for every citizen')}
        </h1>
        <p className="rm-sentence">
          {/* Where it does not fit on one line, it breaks between the two sentences */}
          {t(sentence.bn, sentence.en)
            .split(/(?<=[।.]) /)
            .map((part) => (
              <React.Fragment key={part}>
                <span className="inline-block">{part}</span>{' '}
              </React.Fragment>
            ))}
        </p>

        <ol className="rm-rail rm-rail-overview" style={{ '--rm-columns': COLUMNS } as React.CSSProperties}>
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
                    <span className="rm-number">{t(`ধাপ ${num(String(phase.id))}`, `Phase ${phase.id}`)}</span>{' '}
                    <span className={`rm-stop-title ${heading}`}>{t(phase.title.bn, phase.title.en)}</span>{' '}
                    <StatusLabel status={phase.status} />{' '}
                    <span className="rm-caption">{t(phase.caption.bn, phase.caption.en)}</span>
                    <ChevronRight className="rm-stop-chevron h-4 w-4 shrink-0" aria-hidden="true" />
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
