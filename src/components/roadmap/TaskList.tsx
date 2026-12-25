import React from 'react';
import type { Phase } from '@/data/roadmap';
import { useApp } from '@/components/AppContext';

/** A tick for what is done, a small open ring for what is not. */
export function TaskList({ phase, className = '' }: { phase: Phase; className?: string }) {
  const { t } = useApp();
  return (
    <ul className={`rm-tasks ${className}`}>
      {phase.tasks.map((task) => (
        <li key={task.text.en}>
          <svg viewBox="0 0 18 18" fill="none" aria-hidden="true" className="rm-task-icon">
            {task.done ? (
              <path d="M3.2 9.6L7.1 13.4L14.8 4.8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <path d="M9.6 3.6C6.3 3.3 3.7 5.7 3.6 8.8C3.5 12 5.9 14.4 9 14.4C12.2 14.4 14.5 12 14.4 9C14.3 6 12.1 3.8 9 3.7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            )}
          </svg>
          <span>
            {task.done && <span className="sr-only">{t('শেষ: ', 'Done: ')}</span>}
            {t(task.text.bn, task.text.en)}
          </span>
        </li>
      ))}
    </ul>
  );
}
