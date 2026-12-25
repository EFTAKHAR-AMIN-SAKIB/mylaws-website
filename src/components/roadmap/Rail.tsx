import React from 'react';

/**
 * One piece of the ink line, from one stop to the next. Each piece fills the gap it is given, so the line is
 * right at every width: across from Tailwind's lg up, down the left side below it (see .rm-track).
 */
const ACROSS = [
  'M0 8C34 4.4 62 11.4 100 8.4C138 5.4 168 11 200 8',
  'M0 8C28 11.2 66 5 104 7.4C142 9.8 172 5.2 200 8',
  'M0 8C40 5.6 74 10.6 112 9C150 7.4 174 5.4 200 8',
];
const DOWN = [
  'M8 0C4.6 17 11.2 31 8.4 50C5.6 69 10.8 84 8 100',
  'M8 0C11.2 14 5 33 7.4 52C9.8 71 5.2 86 8 100',
  'M8 0C5.8 20 10.6 37 9 56C7.4 75 5.6 87 8 100',
];

export function InkSegment({ solid, index = 0, delay }: { solid: boolean; index?: number; delay?: number }) {
  const style = delay === undefined ? undefined : ({ '--rm-delay': `${delay}ms` } as React.CSSProperties);
  const lines = [
    { key: 'h', viewBox: '0 0 200 16', d: ACROSS[index % ACROSS.length], className: 'rm-seg-h' },
    { key: 'v', viewBox: '0 0 16 100', d: DOWN[index % DOWN.length], className: 'rm-seg-v' },
  ];
  return (
    <span className={`rm-seg ${solid ? 'rm-seg-solid' : 'rm-seg-dashed'}`} style={style} aria-hidden="true">
      {lines.map((line) => (
        <svg key={line.key} viewBox={line.viewBox} preserveAspectRatio="none" fill="none" className={line.className}>
          {/* The pencil plan. Under a solid piece it shows only until the ink has been drawn over it. */}
          <path d={line.d} className="rm-pencil" vectorEffect="non-scaling-stroke" />
          {solid && <path d={line.d} className="rm-ink" pathLength={1} />}
        </svg>
      ))}
    </span>
  );
}
