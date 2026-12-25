'use client';

import React, { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/lib/motion';
import type { CallActivity } from './useAgentCall';
import s from './agent.module.css';

const STITCHES = 40;

/**
 * The agent's voice, drawn as a ring of running stitches like the edge of a nakshi kantha. The stitches grow with the
 * sound: bronze while it listens, navy while it speaks.
 */
export function VoiceRing({ activity, level, children }: { activity: CallActivity | 'idle' | 'starting'; level?: () => number; children?: React.ReactNode }) {
  const ref = useRef<SVGSVGElement>(null);
  const moving = activity === 'listening' || activity === 'speaking';

  useEffect(() => {
    const lines = ref.current?.querySelectorAll(':scope > line');
    if (!lines) return;
    const draw = (heights: number[]) => lines.forEach((l, i) => l.setAttribute('y2', String(11 - heights[i])));
    const flat = new Array<number>(STITCHES).fill(0);
    if (!moving || !level || prefersReducedMotion()) {
      draw(flat);
      return;
    }
    // Newest sound at the top, running down both sides, so speech looks like it travels around the edge.
    const trail = new Array<number>(STITCHES / 2 + 1).fill(0);
    let frame = 0;
    let tick = 0;
    const loop = () => {
      if (tick++ % 2 === 0) {
        trail.unshift(trail[0] * 0.45 + level() * 0.55);
        trail.pop();
        draw(flat.map((_, i) => trail[Math.min(i, STITCHES - i)] * 7));
      }
      frame = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(frame);
  }, [moving, level]);

  return (
    <span className={s.ring} data-activity={activity}>
      <svg ref={ref} viewBox="0 0 100 100" aria-hidden="true">
        {Array.from({ length: STITCHES }, (_, i) => (
          <line key={i} x1="50" x2="50" y1="13.5" y2="11" transform={`rotate(${(360 / STITCHES) * i} 50 50)`} />
        ))}
      </svg>
      <span className={s.ringCentre}>{children}</span>
    </span>
  );
}
