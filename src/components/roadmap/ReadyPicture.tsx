import React from 'react';
import { BookOpen, Image as ImageIcon, Printer } from 'lucide-react';
import { useApp } from '@/components/AppContext';
import { READY_EXAMPLE } from '@/data/roadmap';

/** Phase 1 in one look: a question, and an answer that names its section. */
export function AnswerPicture() {
  const { t } = useApp();
  const { question, answer, section } = READY_EXAMPLE;
  return (
    <div className="rm-picture rm-picture-answer">
      <p className="rm-msg-text rm-picture-question">{t(question.bn, question.en)}</p>
      <div className="rm-picture-reply">
        <p>{t(answer.bn, answer.en)}</p>
        <span className="rm-cite">
          <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
          {t(section.bn, section.en)}
        </span>
      </div>
    </div>
  );
}

/** Phase 2 in one look: a written application with its photo, ready for the printer. */
export function PaperPicture() {
  const { t } = useApp();
  const { paper, photo, print } = READY_EXAMPLE;
  return (
    <div className="rm-picture rm-picture-paper">
      <div className="rm-sheet">
        <p className="rm-sheet-title">{t(paper.bn, paper.en)}</p>
        <div className="rm-sheet-body">
          <svg viewBox="0 0 160 56" fill="none" preserveAspectRatio="none" aria-hidden="true" className="rm-sheet-lines">
            <path d="M2 6C22 3.4 38 8.4 60 6C84 3.6 104 8.2 128 5.6C140 4.4 150 6.6 157 6" />
            <path d="M2 21C18 18.8 36 23.4 56 21C80 18.4 100 23 124 20.6C138 19.4 148 21.6 154 21" />
            <path d="M2 36C24 33.6 40 38.4 64 36C86 33.8 108 38 130 35.8C142 34.8 150 36.4 157 36" />
            <path d="M2 51C16 49 30 53 46 51C62 49 78 52.6 92 51" />
          </svg>
          <span className="rm-photo">
            <ImageIcon className="h-6 w-6" aria-hidden="true" />
            {t(photo.bn, photo.en)}
          </span>
        </div>
      </div>
      <span className="rm-print">
        <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
        {t(print.bn, print.en)}
      </span>
    </div>
  );
}
