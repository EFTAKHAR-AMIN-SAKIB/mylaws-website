import React from 'react';
import { STATUS_LABEL, type PhaseStatus } from '@/data/roadmap';
import { useApp } from '@/components/AppContext';

/**
 * The three states, told apart by shape as well as colour: a filled circle with a tick, a larger open ring
 * with a dot, and a dashed ring with the phase number. Decorative: the state is always written out beside it.
 */
export function PhaseMark({
  status,
  number,
  delay,
  className = '',
}: {
  status: PhaseStatus;
  /** Drawn inside a planned ring. Left out where the mark is too small to read it. */
  number?: string;
  /** When the tick or the pulse plays, inside .rm-live. */
  delay?: number;
  className?: string;
}) {
  const style = delay === undefined ? undefined : ({ '--rm-delay': `${delay}ms` } as React.CSSProperties);
  return (
    <span className={`rm-mark rm-mark-${status} ${className}`} style={style} aria-hidden="true">
      {status === 'current' && <span className="rm-pulse" />}
      <svg viewBox="0 0 48 48" fill="none">
        {status === 'complete' && (
          <>
            <path
              d="M25 2.6C37.6 2.9 45.9 12 45.4 24.4C44.9 36.8 36 45.6 23.6 45.3C11.2 45 2.4 35.8 2.7 23.6C3 11.4 12.6 2.3 25 2.6Z"
              fill="currentColor"
            />
            <path
              d="M14.2 25.4L21 32L34.2 16.6"
              className="rm-tick"
              pathLength={1}
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}
        {status === 'current' && (
          <>
            <path
              d="M27.6 3.4C15.4 1.8 4.4 10.4 3.4 22.6C2.4 35 11.4 44.8 23.6 45C36 45.2 45 36 44.8 24C44.6 12.4 36.4 3.6 24.4 3.4"
              stroke="currentColor"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <circle cx="24" cy="24.2" r="8" fill="currentColor" />
          </>
        )}
        {status === 'planned' && (
          <circle cx="24" cy="24" r="21" stroke="currentColor" strokeWidth="2.4" strokeDasharray="6 5" strokeLinecap="round" />
        )}
      </svg>
      {status === 'planned' && number && <span className="rm-mark-number">{number}</span>}
    </span>
  );
}

/** The state in words. */
export function StatusLabel({ status }: { status: PhaseStatus }) {
  const { t } = useApp();
  const label = STATUS_LABEL[status];
  return <span className={`rm-status rm-status-${status}`}>{t(label.bn, label.en)}</span>;
}
