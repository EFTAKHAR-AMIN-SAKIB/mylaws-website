'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, FileText } from 'lucide-react';
import { useApp } from '@/components/AppContext';
import { sendToDraftsPage } from '@/lib/agent/application';
import type { CaseFile } from '@/lib/agent/caseFile';
import { DRAFT_CATALOG, getDraftFields } from '@/lib/drafts';
import s from './agent.module.css';

/** The prepared application, with what is still missing and the way to open it. */
export function ApplicationCard({ application, className = '' }: { application: NonNullable<CaseFile['application']>; className?: string }) {
  const { lang, t, num } = useApp();
  const router = useRouter();
  const form = DRAFT_CATALOG.find((d) => d.id === application.type);
  if (!form) return null;
  const missing = getDraftFields(application.type).filter((f) => application.missing.includes(f.key));
  const named = missing.slice(0, 3).map((f) => f[lang]).join(', ');
  const more = missing.length - 3;
  return (
    <div className={`${s.application} ${className}`}>
      <p className={s.applicationName}>
        <FileText className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        {t(form.titleBn, form.titleEn)}
      </p>
      <p>
        {missing.length
          ? t(`এখনো লাগবে: ${named}${more > 0 ? `, আর ${num(String(more))}টা তথ্য` : ''}`, `Still needed: ${named}${more > 0 ? ` and ${more} more` : ''}`)
          : t('সব তথ্য বসানো হয়েছে। জমা দেওয়ার আগে পড়ে মিলিয়ে নিন।', 'All details are in. Read and check it before you submit it.')}
      </p>
      <button
        type="button"
        className={s.primary}
        onClick={() => {
          sendToDraftsPage(application.type, application.values);
          router.push('/drafts');
        }}
      >
        {t('দরখাস্ত খুলে পড়ুন', 'Open and read it')}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
