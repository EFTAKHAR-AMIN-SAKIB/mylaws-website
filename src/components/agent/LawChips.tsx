'use client';

import React, { useEffect, useState } from 'react';
import { useApp } from '@/components/AppContext';
import { findProvision } from '@/components/SourceDrawer';
import { getSourceLabel } from '@/components/SourceChipLabel';
import { fetchProvision } from '@/lib/provisionClientCache';
import s from './agent.module.css';

/** Some records are a notice or a question page, whose "section" is a whole English title. */
const chipText = (section: string, read: string) => (section && section.length <= 32 ? section : read);

/** Law sections to open, under the name of their law, so one law's name is not repeated on every chip. */
export function LawChips({ ids, onOpen }: { ids: string[]; onOpen: (id: string) => void }) {
  const { lang, t, num } = useApp();
  const [, setLoaded] = useState(0);
  const list = ids.join(' ');
  useEffect(() => {
    let live = true;
    for (const id of list.split(' ')) {
      if (id && !findProvision(id)) void fetchProvision(id).then((p) => live && p && setLoaded((n) => n + 1));
    }
    return () => {
      live = false;
    };
  }, [list]);

  const groups = new Map<string, Array<{ id: string; section: string; full: string }>>();
  for (const id of ids) {
    const full = findProvision(id) ? num(getSourceLabel(id, lang)) : t('আইনি ধারা', 'Law section');
    const [act, ...rest] = full.split(' · ');
    groups.set(act, [...(groups.get(act) ?? []), { id, section: chipText(rest.join(' · '), t('পড়ুন', 'Read')), full }]);
  }
  return (
    <div className={s.laws}>
      {[...groups].map(([act, sections]) => (
        <div key={act}>
          <p className={s.lawName}>{act}</p>
          <div className={s.chips}>
            {sections.map(({ id, section, full }) => (
              <button key={id} type="button" className={s.chip} aria-label={full} title={full} onClick={() => onOpen(id)}>
                <span>{section}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
