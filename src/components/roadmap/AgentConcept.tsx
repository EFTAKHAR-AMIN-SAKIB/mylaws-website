import React, { useEffect, useRef, useState } from 'react';
import { CalendarClock, FileText, ListChecks } from 'lucide-react';
import { useApp } from '@/components/AppContext';
import { AGENT_CONCEPT } from '@/data/roadmap';
import { prefersReducedMotion } from '@/lib/motion';

const ROW_ICONS = [FileText, ListChecks, CalendarClock];
// About four seconds: a question, an answer, and the file fills in as the facts arrive.
const MESSAGE_AT = [0, 700, 1700, 2400];
const ROW_AT = [1150, 2850, 3350];

const delay = (ms: number) => ({ '--rm-delay': `${ms}ms` }) as React.CSSProperties;

/**
 * True once, when the element first comes into view from below. Everything is visible until then, so nothing
 * depends on this running. If the page opens with it already on screen (a link to #phase-3), or it is
 * reached from below, it stays still rather than blinking out and back.
 */
function usePlayOnce<T extends Element>() {
  const ref = useRef<T | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let first = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          io.disconnect();
          if (!first && entry.boundingClientRect.top > 0) setPlaying(true);
        }
        first = false;
      },
      { rootMargin: '0px 0px -15% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return { ref, playing };
}

/** A short conversation turning into a case file. A drawing of the idea, with nothing to press. */
export function AgentConcept() {
  const { t } = useApp();
  const { ref, playing } = usePlayOnce<HTMLElement>();
  const { label, agent, citizen, messages, file, rows } = AGENT_CONCEPT;

  return (
    <figure ref={ref} className={`rm-concept ${playing ? 'is-playing' : ''}`}>
      <figcaption className="rm-concept-label">{t(label.bn, label.en)}</figcaption>
      <div className="rm-concept-body">
        <ol className="rm-chat">
          {messages.map((message, i) => (
            <li key={message.text.en} className={`rm-msg rm-msg-${message.from}`} style={delay(MESSAGE_AT[i])}>
              <span className="rm-msg-from">
                {message.from === 'agent' ? t(agent.bn, agent.en) : t(citizen.bn, citizen.en)}
              </span>{' '}
              <span className="rm-msg-text">{t(message.text.bn, message.text.en)}</span>
            </li>
          ))}
        </ol>

        {/* The same arrow as in TrustPillars: across on wide screens, down on a phone. */}
        <svg viewBox="0 0 36 32" fill="none" aria-hidden="true" className="rm-concept-arrow">
          <path d="M16 3C13 11 19 19 18 27" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M11.5 21.5L18 28.5L24.5 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

        <div className="rm-file">
          <p className="rm-file-title">{t(file.bn, file.en)}</p>
          <ul>
            {rows.map((row, i) => {
              const Icon = ROW_ICONS[i];
              return (
                <li key={row.en} className="rm-file-row" style={delay(ROW_AT[i])}>
                  <span className="rm-file-name">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {t(row.bn, row.en)}
                  </span>
                  <svg viewBox="0 0 160 20" fill="none" preserveAspectRatio="none" aria-hidden="true" className="rm-writing">
                    <path pathLength={1} d="M2 5C14 2.6 22 7.4 36 5C50 2.6 62 7 78 4.8C94 2.8 112 6.8 128 4.6C140 3 150 5.6 157 4.8" />
                    <path pathLength={1} d={i === 2 ? 'M2 15C16 12.8 26 17 40 15C52 13.2 62 16.4 72 15' : 'M2 15C16 12.8 30 17.2 48 15C66 12.8 82 17 98 14.8C108 13.6 116 15.8 122 15'} />
                  </svg>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </figure>
  );
}
