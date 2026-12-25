'use client';

import React from 'react';
import { BookOpen, Check, FileText, FolderOpen, MessageCircle } from 'lucide-react';
import { useApp } from '@/components/AppContext';
import type { CaseFile } from '@/lib/agent/caseFile';
import s from './agent.module.css';

/** The four things the agent does, joined by a running stitch. With a case file, the finished part is sewn dark. */
export function Stages({ file }: { file?: CaseFile }) {
  const { t } = useApp();
  const stages = [
    { icon: MessageCircle, does: t('কথা শোনে', 'Listens'), has: t('কী হয়েছে', 'Your story'), done: !!file?.facts.length },
    { icon: BookOpen, does: t('আইন খোঁজে', 'Finds the law'), has: t('আইন', 'Law'), done: !!file?.lawIds.length },
    { icon: FolderOpen, does: t('কাগজ গোছায়', 'Sorts papers'), has: t('কাগজ', 'Papers'), done: !!file?.papers.length },
    { icon: FileText, does: t('দরখাস্ত লেখে', 'Writes it up'), has: t('দরখাস্ত', 'Application'), done: !!file?.application && !file.application.missing.length },
  ];
  return (
    <ol className={s.stages} aria-label={file ? t('কাজ কতদূর', 'How far we are') : t('এজেন্ট যা করে', 'What the agent does')}>
      {stages.map(({ icon: Icon, does, has, done }) => (
        <li key={does} data-done={done}>
          <span className={s.stageDot}>{done ? <Check className="h-4 w-4" aria-hidden="true" /> : <Icon className="h-4 w-4" aria-hidden="true" />}</span>
          <span>{file ? has : does}</span>
          {done && <span className="sr-only">{t(', হয়েছে', ', done')}</span>}
        </li>
      ))}
    </ol>
  );
}
