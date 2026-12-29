'use client';

import React from 'react';
import { BookOpen, Check, FileText, FolderOpen, MessageCircle } from 'lucide-react';
import { useApp } from '@/components/AppContext';
import type { CaseFile } from '@/lib/agent/caseFile';
import s from './agent.module.css';

export type StageId = 'facts' | 'law' | 'papers' | 'application';

export const stagesDone = (file: CaseFile): Record<StageId, boolean> => ({
  facts: file.facts.length > 0,
  law: file.lawIds.length > 0,
  papers: file.papers.length > 0,
  application: Boolean(file.application && !file.application.missing.length),
});

/** The four parts of a case, sewn together one after another. Pressing a part shows it in the file. */
export function Stages({ file, onGo }: { file: CaseFile; onGo: (id: StageId) => void }) {
  const { t } = useApp();
  const done = stagesDone(file);
  const there: Record<StageId, boolean> = { ...done, application: Boolean(file.application) };
  const stages: Array<{ id: StageId; icon: typeof Check; name: string }> = [
    { id: 'facts', icon: MessageCircle, name: t('কী হয়েছে', 'Your story') },
    { id: 'law', icon: BookOpen, name: t('আইন', 'Law') },
    { id: 'papers', icon: FolderOpen, name: t('কাগজ', 'Papers') },
    { id: 'application', icon: FileText, name: t('দরখাস্ত', 'Application') },
  ];
  return (
    <ol className={s.stages} aria-label={t('কাজ কতদূর', 'How far we are')}>
      {stages.map(({ id, icon: Icon, name }) => (
        <li key={id} data-done={done[id]}>
          <button type="button" disabled={!there[id]} onClick={() => onGo(id)}>
            <span className={s.stageDot}>{done[id] ? <Check className="h-4 w-4" aria-hidden="true" /> : <Icon className="h-4 w-4" aria-hidden="true" />}</span>
            {name}
            {done[id] && <span className="sr-only">{t(', হয়েছে', ', done')}</span>}
          </button>
        </li>
      ))}
    </ol>
  );
}
