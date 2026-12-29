'use client';

import React, { useEffect, useRef, useState } from 'react';
import { CalendarPlus, Check, Copy, Download, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import { useApp } from '@/components/AppContext';
import { getSourceLabel } from '@/components/SourceChipLabel';
import { caseFileText, caseItemCount, feeText, type CaseFile, type Fact } from '@/lib/agent/caseFile';
import { calendarDay, dhakaToday, reminderFile } from '@/lib/agent/reminder';
import { dateLabel } from '@/lib/sectionLabel';
import { scrollBehavior } from '@/lib/motion';
import { ApplicationCard } from './ApplicationCard';
import { CaseSheet } from './CaseSheet';
import { LawChips } from './LawChips';
import { Stages } from './Stages';
import { StitchCheck } from './Stitch';
import type { useAgentCall } from './useAgentCall';
import s from './agent.module.css';

type Edit = ReturnType<typeof useAgentCall>['edit'];

/** A row that was written while the person watched is marked for a moment, so they see what changed. */
function Row({ born, className = '', children }: { born: number; className?: string; children: React.ReactNode }) {
  const [fresh] = useState(() => Date.now() - born > 1_200);
  return <li className={`${className} ${fresh ? s.fresh : ''}`}>{children}</li>;
}

/** corrected: the fact the person just corrected. Its row is drawn anew, and the keyboard must stay on it. */
function FactRow({ fact, edit, corrected }: { fact: Fact; edit: Edit; corrected: React.RefObject<string> }) {
  const { t } = useApp();
  const [value, setValue] = useState<string | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (corrected.current !== fact.label) return;
    corrected.current = '';
    buttonRef.current?.focus();
  }, [corrected, fact.label]);
  const close = () => {
    setValue(null);
    requestAnimationFrame(() => buttonRef.current?.focus());
  };
  if (value === null) {
    return (
      <button ref={buttonRef} type="button" className={s.fact} onClick={() => setValue(fact.value)}>
        <span className={s.factLabel}>{fact.label}</span>
        <span className={s.factValue}>{fact.value}</span>
        <Pencil className="h-4 w-4" aria-hidden="true" />
        <span className="sr-only">{t('ঠিক করুন', 'Correct it')}</span>
      </button>
    );
  }
  return (
    <form
      className={s.factEdit}
      onSubmit={(e) => {
        e.preventDefault();
        const text = value.trim();
        if (text && text !== fact.value) {
          corrected.current = fact.label;
          edit.correctFact(fact.label, text);
        }
        close();
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        e.stopPropagation();
        close();
      }}
    >
      <label>
        {fact.label}
        <textarea autoFocus rows={2} maxLength={300} value={value} onChange={(e) => setValue(e.target.value)} />
      </label>
      <div>
        <button type="submit" className={s.fillPut} disabled={!value.trim()}>{t('ঠিক আছে', 'Save')}</button>
        <button type="button" className={s.link} onClick={close}>{t('থাক', 'Cancel')}</button>
        <button type="button" className={s.remove} onClick={() => edit.removeFact(fact.label)}>
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          {t('মুছুন', 'Remove')}
        </button>
      </div>
    </form>
  );
}

export function CaseFilePanel({ file, edit, onOpenLaw }: { file: CaseFile; edit: Edit; onOpenLaw: (id: string) => void }) {
  const { lang, t, num } = useApp();
  const [copied, setCopied] = useState(false);
  const [pdf, setPdf] = useState<'idle' | 'making' | 'failed'>('idle');
  const [born] = useState(() => Date.now());
  const corrected = useRef('');
  const ref = useRef<HTMLDivElement>(null);

  if (caseItemCount(file) === 0) {
    return (
      <div className={s.fileEmpty}>
        <span className={s.emptyThread} aria-hidden="true" />
        <p>{t('কথা এগোলে এই ফাইল নিজে থেকেই ভরে উঠবে: কী হয়েছে, কোন আইন, কোন কাগজ, কত ফি, আর আপনার দরখাস্ত।', 'This file fills itself in as you talk: what happened, which law, which papers, what it costs, and your application.')}</p>
      </div>
    );
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(num(caseFileText(file, lang, (id) => getSourceLabel(id, lang))));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };
  const remind = (what: string, day: string) => {
    const note = t('MyLaws কেস ফাইল থেকে। তারিখটা মিলিয়ে নিন।', 'From your MyLaws case file. Check the date.');
    const url = URL.createObjectURL(new Blob([reminderFile(what, day, note)], { type: 'text/calendar;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `MyLaws_${day}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };
  const today = dhakaToday();
  const { guide } = file;

  return (
    <div className={s.fileBody} ref={ref}>
      {file.title && <p className={s.fileTitle}>{file.title}</p>}
      <Stages file={file} onGo={(id) => ref.current?.querySelector(`[data-part="${id}"]`)?.scrollIntoView({ block: 'start', behavior: scrollBehavior() })} />

      {file.application && (
        <div data-part="application">
          <ApplicationCard application={file.application} onFill={edit.fillApplication} />
        </div>
      )}

      {file.nextSteps.length > 0 && (
        <section className={s.part}>
          <h3>{t('এরপর যা করবেন', 'What to do next')}</h3>
          <ul>
            {file.nextSteps.map((step) => (
              <Row key={step} born={born}>
                <StitchCheck checked={file.done.includes(step)} onChange={() => edit.toggleStep(step)}>{num(step)}</StitchCheck>
              </Row>
            ))}
          </ul>
        </section>
      )}

      {guide && (guide.fees.length > 0 || guide.limit || guide.online) && (
        <section className={s.guide}>
          <h3>{t('সরকারি নিয়ম', 'The official way')}: {guide.title}</h3>
          {guide.fees.length > 0 && (
            <dl>
              {guide.fees.map((f) => feeText(f, lang)).map((f) => (
                <div key={f.what}>
                  <dt>{num(f.what)}</dt>
                  {f.amount && <dd>{num(f.amount)}</dd>}
                </div>
              ))}
            </dl>
          )}
          {guide.limit && (
            <details>
              <summary>{t('কত দিন লাগে', 'How long it takes')}</summary>
              <p>{num(guide.limit)}</p>
            </details>
          )}
          {guide.online && (
            <a href={guide.online.url} target="_blank" rel="noopener noreferrer">
              {guide.online.label}
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">{t('(নতুন পাতায় খুলবে)', '(opens a new page)')}</span>
            </a>
          )}
          <p className={s.quiet}>{t(`${num(dateLabel(guide.checked, 'bn'))} তারিখে মেলানো। জমা দেওয়ার আগে অফিসে জেনে নিন।`, `Checked on ${dateLabel(guide.checked, 'en')}. Ask the office before you apply.`)}</p>
        </section>
      )}

      {file.dates.length > 0 && (
        <section className={s.part}>
          <h3>{t('তারিখ', 'Dates')}</h3>
          <ul>
            {file.dates.map((d) => {
              const day = calendarDay(d.when);
              return (
                <Row key={d.what} born={born} className={s.date}>
                  <span>
                    <b>{num(d.when)}</b>
                    {num(d.what)}
                  </span>
                  {day && day > today && (
                    <button type="button" className={s.iconButton} onClick={() => remind(d.what, day)} aria-label={t(`ক্যালেন্ডারে রাখুন: ${d.what}`, `Add to calendar: ${d.what}`)} title={t('ক্যালেন্ডারে রাখুন', 'Add to calendar')}>
                      <CalendarPlus className="h-5 w-5" aria-hidden="true" />
                    </button>
                  )}
                </Row>
              );
            })}
          </ul>
        </section>
      )}

      {file.papers.length > 0 && (
        <section className={s.part} data-part="papers">
          <h3>{t('কাগজপত্র', 'Papers')}</h3>
          <p className={s.quiet}>{t('যেটা আপনার কাছে আছে, তাতে চাপ দিন।', 'Tap the ones you have.')}</p>
          <ul>
            {file.papers.map((p) => (
              <Row key={p.name} born={born}>
                <StitchCheck checked={p.have} onChange={() => edit.togglePaper(p.name)}>{num(p.name)}</StitchCheck>
              </Row>
            ))}
          </ul>
        </section>
      )}

      {file.facts.length > 0 && (
        <section className={s.part} data-part="facts">
          <h3>{t('যা হয়েছে', 'What happened')}</h3>
          <p className={s.quiet}>{t('কিছু ভুল থাকলে চাপ দিয়ে ঠিক করুন।', 'Tap a line to correct it.')}</p>
          <ul>
            {file.facts.map((f) => (
              <Row key={`${f.label}|${f.value}`} born={born}>
                <FactRow fact={f} edit={edit} corrected={corrected} />
              </Row>
            ))}
          </ul>
        </section>
      )}

      {file.lawIds.length > 0 && (
        <section className={s.part} data-part="law">
          <h3>{t('যে আইন কাজে লাগবে', 'Laws that apply')}</h3>
          <LawChips ids={file.lawIds} onOpen={onOpenLaw} />
        </section>
      )}

      <div className={s.take}>
        <button type="button" className={s.outline} disabled={pdf === 'making'} onClick={() => setPdf('making')}>
          <Download className="h-5 w-5" aria-hidden="true" />
          <span aria-live="polite">{pdf === 'making' ? t('পিডিএফ তৈরি হচ্ছে…', 'Making the PDF…') : t('উকিলকে দেখানোর পিডিএফ', 'PDF for a lawyer')}</span>
        </button>
        <button type="button" className={s.outline} onClick={copy}>
          {copied ? <Check className="h-5 w-5" aria-hidden="true" /> : <Copy className="h-5 w-5" aria-hidden="true" />}
          <span aria-live="polite">{copied ? t('কপি হয়েছে', 'Copied') : t('কপি করুন', 'Copy')}</span>
        </button>
        {pdf === 'failed' && <p role="alert">{t('পিডিএফ তৈরি করা যায়নি। আবার চেষ্টা করুন, বা কপি করে নিন।', 'The PDF could not be made. Try again, or copy the file.')}</p>}
      </div>
      {pdf === 'making' && <CaseSheet file={file} onDone={(ok) => setPdf(ok ? 'idle' : 'failed')} />}
    </div>
  );
}
