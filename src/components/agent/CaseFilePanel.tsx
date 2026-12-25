'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check, Copy, FileText } from 'lucide-react';
import { useApp } from '@/components/AppContext';
import { getSourceLabel, SourceChipLabel } from '@/components/SourceChipLabel';
import { caseFileText, caseItemCount, type CaseFile } from '@/lib/agent/caseFile';
import { sendToDraftsPage } from '@/lib/agent/application';
import { DRAFT_CATALOG, getDraftFields } from '@/lib/drafts';
import s from './agent.module.css';

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className={s.part}>
      <h3>{title}</h3>
      {children}
    </section>
  );
}

export function CaseFilePanel({ file, onOpenLaw }: { file: CaseFile; onOpenLaw: (id: string) => void }) {
  const { lang, t, num } = useApp();
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const app = file.application;
  const form = app && DRAFT_CATALOG.find((d) => d.id === app.type);
  const missing = app ? getDraftFields(app.type).filter((f) => app.missing.includes(f.key)) : [];

  if (caseItemCount(file) === 0) {
    return (
      <div className={s.fileEmpty}>
        <p>{t('কথা বলতে বলতে এজেন্ট এখানে লিখে রাখবে:', 'While you talk, the agent writes down here:')}</p>
        <ul>
          <li>{t('কী হয়েছে, কে, কবে, কোথায়', 'What happened, who, when and where')}</li>
          <li>{t('কোন আইন কাজে লাগবে', 'Which laws apply')}</li>
          <li>{t('কোন কাগজ আছে, কোনটা লাগবে', 'Papers you have and papers you need')}</li>
          <li>{t('জরুরি তারিখ আর পরের কাজ', 'Important dates and next steps')}</li>
          <li>{t('আপনার দরখাস্ত', 'Your application')}</li>
        </ul>
      </div>
    );
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(caseFileText(file, lang, (id) => num(getSourceLabel(id, lang))));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className={s.fileBody}>
      {file.title && <p className={s.fileTitle}>{file.title}</p>}

      {app && form && (
        <div className={s.application}>
          <p className={s.applicationName}>
            <FileText className="h-5 w-5 shrink-0" aria-hidden="true" />
            {t(form.titleBn, form.titleEn)}
          </p>
          <p>
            {missing.length
              ? `${t('এখনো লাগবে: ', 'Still needed: ')}${missing.map((f) => f[lang]).join(', ')}`
              : t('সব তথ্য বসানো হয়েছে। জমা দেওয়ার আগে পড়ে মিলিয়ে নিন।', 'All details are in. Read and check it before you submit it.')}
          </p>
          <button
            type="button"
            className={s.primary}
            onClick={() => {
              sendToDraftsPage(app.type, app.values);
              router.push('/drafts');
            }}
          >
            {t('দরখাস্ত খুলে পড়ুন', 'Open and read it')}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {file.nextSteps.length > 0 && (
        <Part title={t('এরপর যা করবেন', 'What to do next')}>
          <ol className={s.steps}>
            {file.nextSteps.map((step, i) => (
              <li key={i}>
                <span aria-hidden="true">{num(String(i + 1))}</span>
                {step}
              </li>
            ))}
          </ol>
        </Part>
      )}
      {file.facts.length > 0 && (
        <Part title={t('যা হয়েছে', 'What happened')}>
          <dl className={s.facts}>
            {file.facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </Part>
      )}
      {file.dates.length > 0 && (
        <Part title={t('তারিখ', 'Dates')}>
          <dl className={s.facts}>
            {file.dates.map((d) => (
              <div key={d.what}>
                <dt>{d.what}</dt>
                <dd>{d.when}</dd>
              </div>
            ))}
          </dl>
        </Part>
      )}
      {file.papers.length > 0 && (
        <Part title={t('কাগজপত্র', 'Papers')}>
          <ul className={s.papers}>
            {file.papers.map((p) => (
              <li key={p.name}>
                <span>{p.name}</span>
                <span data-have={p.have}>{p.have ? t('আছে', 'Have it') : t('লাগবে', 'Needed')}</span>
              </li>
            ))}
          </ul>
        </Part>
      )}
      {file.lawIds.length > 0 && (
        <Part title={t('যে আইন কাজে লাগবে', 'Laws that apply')}>
          <div className={s.chips}>
            {file.lawIds.map((id) => (
              <button key={id} type="button" className={s.chip} onClick={() => onOpenLaw(id)}>
                <SourceChipLabel sid={id} lang={lang} />
              </button>
            ))}
          </div>
        </Part>
      )}

      <button type="button" className={s.plain} onClick={copy}>
        {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
        <span aria-live="polite">{copied ? t('কপি হয়েছে', 'Copied') : t('পুরো ফাইল কপি করুন', 'Copy the whole file')}</span>
      </button>
    </div>
  );
}
