'use client';

import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useApp } from '@/components/AppContext';
import { getSourceLabel } from '@/components/SourceChipLabel';
import { caseFileText, caseItemCount, type CaseFile } from '@/lib/agent/caseFile';
import { ApplicationCard } from './ApplicationCard';
import { LawChips } from './LawChips';
import { Stages } from './Stages';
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
  const [copied, setCopied] = useState(false);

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

      <Stages file={file} />
      {file.application && <ApplicationCard application={file.application} />}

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
          <LawChips ids={file.lawIds} onOpen={onOpenLaw} />
        </Part>
      )}

      <button type="button" className={s.plain} onClick={copy}>
        {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
        <span aria-live="polite">{copied ? t('কপি হয়েছে', 'Copied') : t('পুরো ফাইল কপি করুন', 'Copy the whole file')}</span>
      </button>
    </div>
  );
}
