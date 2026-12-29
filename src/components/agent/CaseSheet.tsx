'use client';

import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '@/components/AppContext';
import { findProvision } from '@/components/SourceDrawer';
import { getSourceLabel } from '@/components/SourceChipLabel';
import { feeText, type CaseFile } from '@/lib/agent/caseFile';
import { bnDate } from '@/lib/agent/realDates';

const H = ({ children }: { children: React.ReactNode }) => <h2 style={{ fontSize: 17, fontWeight: 700, margin: '20px 0 6px', color: '#734f1d' }}>{children}</h2>;

/** The case on paper, for a lawyer or a legal aid office. It is drawn off the screen, saved as a PDF and taken away.
 * On the body, not in the folder: html2canvas cuts away what lies outside a scrolling parent, and the PDF comes out blank. */
export function CaseSheet({ file, onDone }: { file: CaseFile; onDone: (ok: boolean) => void }) {
  const { lang, t, num } = useApp();
  const ref = useRef<HTMLDivElement>(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  useEffect(() => {
    let mine = true;
    void (async () => {
      try {
        const { exportElementToA4Pdf } = await import('@/lib/pdf');
        if (mine && ref.current) await exportElementToA4Pdf(ref.current, 'MyLaws_Case_File.pdf');
        if (mine) doneRef.current(true);
      } catch {
        if (mine) doneRef.current(false);
      }
    })();
    return () => {
      mine = false;
    };
  }, []);
  const today = lang === 'bn' ? bnDate(0, Date.now()) : new Date().toLocaleDateString('en-GB', { dateStyle: 'long' });
  return createPortal(
    <div aria-hidden="true" style={{ position: 'fixed', left: -10000, top: 0, width: 750 }}>
      <div ref={ref} style={{ width: 750, padding: '36px 44px', background: '#fff', color: '#111827', fontSize: 15, lineHeight: 1.75 }}>
        <p style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.5 }}>{file.title || t('কেস ফাইল', 'Case file')}</p>
        <p>{t(`MyLaws এজেন্টের সাথে কথা বলে তৈরি, ${today}। যিনি কথা বলেছেন, তথ্যগুলো তাঁর নিজের দেওয়া।`, `Prepared in a talk with the MyLaws agent, ${today}. The facts are as the person told them.`)}</p>
        {file.facts.length > 0 && <H>{t('যা হয়েছে', 'What happened')}</H>}
        {file.facts.map((f) => <p key={f.label}><b>{f.label}:</b> {f.value}</p>)}
        {file.dates.length > 0 && <H>{t('তারিখ', 'Dates')}</H>}
        {file.dates.map((d) => <p key={d.what}><b>{d.when}:</b> {d.what}</p>)}
        {file.papers.length > 0 && <H>{t('কাগজপত্র', 'Papers')}</H>}
        {file.papers.map((p) => <p key={p.name}><b>{p.have ? t('আছে:', 'Have:') : t('লাগবে:', 'Need:')}</b> {num(p.name)}</p>)}
        {file.guide && file.guide.fees.length > 0 && <H>{t('সরকারি ফি', 'Official fees')}</H>}
        {file.guide?.fees.map((f) => feeText(f, lang)).map((f) => <p key={f.what}>{f.what}{f.amount ? `: ${num(f.amount)}` : ''}</p>)}
        {file.guide?.limit && <p>{file.guide.limit}</p>}
        {file.lawIds.length > 0 && <H>{t('যে আইন কাজে লাগতে পারে', 'Laws that may apply')}</H>}
        {file.lawIds.map((id) => <p key={id}><b>{num(getSourceLabel(id, lang))}:</b> {findProvision(id)?.explanation?.[lang]}</p>)}
        {file.nextSteps.length > 0 && <H>{t('এরপর যা করার', 'Next steps')}</H>}
        {file.nextSteps.map((x) => <p key={x}><b>{file.done.includes(x) ? t('হয়েছে:', 'Done:') : t('বাকি:', 'To do:')}</b> {num(x)}</p>)}
        <p style={{ marginTop: 24, borderTop: '1px solid #9ca3af', paddingTop: 8, fontSize: 13 }}>
          {t('এটি আইনি পরামর্শ নয়। ব্যবহারের আগে সব তথ্য ও আইনের ধারা মিলিয়ে নিন। বিনামূল্যে সরকারি আইনি সহায়তা: ১৬৬৯৯।', 'This is not legal advice. Check every fact and section before you use it. Free government legal aid: 16699.')}
        </p>
      </div>
    </div>,
    document.body
  );
}
