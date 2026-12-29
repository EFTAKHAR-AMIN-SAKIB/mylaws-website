'use client';

import React from 'react';
import s from './agent.module.css';

/** A tick box whose tick is sewn in two stitches. Not a cross-stitch: a cross reads as "no". */
export function StitchCheck({ checked, onChange, children }: { checked: boolean; onChange: () => void; children: React.ReactNode }) {
  return (
    <label className={s.check} data-on={checked}>
      <input type="checkbox" className="sr-only" checked={checked} onChange={onChange} />
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="4" />
        <path pathLength="1" d="M6.5 12.5 L10.2 16.4" />
        <path pathLength="1" d="M10.6 16 L17.6 7.6" />
      </svg>
      <span>{children}</span>
    </label>
  );
}

/** How much is done, as stitches on a cloth: sewn ones are dark. */
export function StitchBar({ done, of, label }: { done: number; of: number; label: string }) {
  return (
    <span className={s.stitchBar} role="img" aria-label={label}>
      {Array.from({ length: of }, (_, i) => (
        <i key={i} data-on={i < done} />
      ))}
    </span>
  );
}
