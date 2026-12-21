'use client';

import React, { useEffect, useState } from 'react';
import { findProvision } from '@/components/SourceDrawer';
import { fetchProvision } from '@/lib/provisionClientCache';

export function getSourceLabel(sid: string, currentLang: 'en' | 'bn'): string {
  const prov = findProvision(sid);
  if (prov) {
    const actName = currentLang === 'bn' ? prov.act.bn : prov.act.en;
    const shortAct = actName.split(',')[0].split('(')[0].trim();
    const normalizedSection =
      prov.id === 'consumer-76' && prov.section === 'Section 76(1)'
        ? 'Section 76(1)–(4)'
        : prov.section;
    // "Section 379" reads as "ধারা 379" in Bangla (likewise article, rule, clause), shown after a dot.
    const section =
      currentLang === 'bn' && normalizedSection
        ? normalizedSection
            .replace(/^section\s*/i, 'ধারা ')
            .replace(/^article\s*/i, 'অনুচ্ছেদ ')
            .replace(/^rule\s*/i, 'বিধি ')
            .replace(/^clause\s*/i, 'দফা ')
        : normalizedSection;
    return section ? `${shortAct} · ${section}` : shortAct;
  }
  return sid;
}

/**
 * A source chip's label: the act and section name, never the internal id ("penal-379"). When the section
 * did not arrive with the answer (saved chats, the demo answer) it is fetched from /api/sources; until then
 * the chip just says "law section".
 */
export function SourceChipLabel({ sid, lang }: { sid: string; lang: 'en' | 'bn' }) {
  const known = Boolean(findProvision(sid));
  const [, setLoaded] = useState(0);
  useEffect(() => {
    if (known) return;
    let live = true;
    fetchProvision(sid).then((p) => {
      if (live && p) setLoaded((n) => n + 1);
    });
    return () => {
      live = false;
    };
  }, [sid, known]);
  return <span>{known ? getSourceLabel(sid, lang) : lang === 'bn' ? 'আইনি ধারা' : 'Law section'}</span>;
}
