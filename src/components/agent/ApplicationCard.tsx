'use client';

import React, { useId, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileText } from 'lucide-react';
import { useApp } from '@/components/AppContext';
import { sendToDraftsPage } from '@/lib/agent/application';
import type { CaseFile } from '@/lib/agent/caseFile';
import { DRAFT_CATALOG, getActiveDraftFields } from '@/lib/drafts';
import { StitchBar } from './Stitch';
import s from './agent.module.css';

/** The prepared application: how much of it is filled in, the next missing detail to write in here, and the way to open it. */
export function ApplicationCard({
  application,
  onFill,
  className = '',
}: {
  application: NonNullable<CaseFile['application']>;
  onFill: (key: string, value: string) => void;
  className?: string;
}) {
  const { lang, t, num } = useApp();
  const router = useRouter();
  const inputId = useId();
  const [value, setValue] = useState('');
  const [skipped, setSkipped] = useState<string[]>([]);
  const form = DRAFT_CATALOG.find((d) => d.id === application.type);
  if (!form) return null;
  const required = getActiveDraftFields(application.type, application.values).filter((f) => f.required);
  const missing = required.filter((f) => application.missing.includes(f.key));
  const filled = required.length - missing.length;
  // Lists with several answers are filled in on the application page.
  const open = missing.filter((f) => f.kind !== 'multichoice');
  const next = open.find((f) => !skipped.includes(f.key)) ?? open[0];
  const put = (v: string) => {
    if (!next || !v.trim()) return;
    onFill(next.key, v);
    setValue('');
  };
  const progress = t(`${num(String(required.length))}টার মধ্যে ${num(String(filled))}টা তথ্য বসেছে`, `${filled} of ${required.length} details filled in`);
  return (
    <div className={`${s.application} ${className}`}>
      <p className={s.applicationName}>
        <FileText className="mt-1 h-5 w-5 shrink-0" aria-hidden="true" />
        {t(form.titleBn, form.titleEn)}
      </p>
      <StitchBar done={filled} of={required.length} label={progress} />
      <p className={s.quiet}>{missing.length ? progress : t('সব তথ্য বসেছে। জমা দেওয়ার আগে পড়ে মিলিয়ে নিন।', 'All details are in. Read and check it before you submit it.')}</p>
      {next && (
        <form
          className={s.fill}
          onSubmit={(e) => {
            e.preventDefault();
            put(value);
          }}
        >
          <label htmlFor={inputId}>{next[lang]}</label>
          {next.options.length ? (
            <div className={s.fillChoices} role="group" aria-label={next[lang]}>
              {next.options.map((o) => (
                <button key={o.id} type="button" className={s.tap} onClick={() => put(o.id)}>
                  {o[lang]}
                </button>
              ))}
            </div>
          ) : (
            <div className={s.fillRow}>
              <input id={inputId} value={value} maxLength={1500} autoComplete="off" onChange={(e) => setValue(e.target.value)} />
              <button type="submit" className={s.fillPut} disabled={!value.trim()}>
                {t('বসান', 'Add')}
              </button>
            </div>
          )}
          <p className={s.quiet}>
            {t('এখানে যা লিখবেন, তা এই ব্রাউজারেই থাকে।', 'What you write here stays in this browser.')}{' '}
            {open.length > 1 && (
              <button
                type="button"
                className={s.link}
                onClick={() => {
                  setSkipped((list) => (list.length >= open.length - 1 ? [next.key] : [...list, next.key]));
                  setValue('');
                }}
              >
                {t('পরেরটা দেখুন', 'Show the next one')}
              </button>
            )}
          </p>
        </form>
      )}
      <button
        type="button"
        className={s.primary}
        onClick={() => {
          sendToDraftsPage(application.type, application.values);
          router.push('/drafts');
        }}
      >
        {t('দরখাস্ত খুলে পড়ুন', 'Open and read it')}
      </button>
    </div>
  );
}
