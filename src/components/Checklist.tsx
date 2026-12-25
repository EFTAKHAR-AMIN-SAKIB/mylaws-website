'use client';

import React, { useState } from 'react';
import { useApp } from './AppContext';
import type { ChecklistStep, DocumentType } from '@/types/contracts';
import { toEnglishNum } from '@/lib/followup';
import { detectDraftType } from '@/lib/drafts';
import { answerTextClass } from '@/lib/answerTextClass';
import { SourceChipLabel } from './SourceChipLabel';
import {
  CheckCircle2,
  Shield,
  Building,
  HelpCircle,
  FileText,
  ArrowRight,
  ChevronDown,
} from 'lucide-react';

interface ChecklistProps {
  caseId?: string;
  steps: ChecklistStep[];
  onOpenSource: (sourceId: string) => void;
  onOpenOffice: (officeId: string) => void;
  onStartDraft?: (draftType: DocumentType, stepText: string) => void;
  variant?: 'cards' | 'lineByLine';
  hideHeader?: boolean;
  asDropdown?: boolean;
  defaultOpen?: boolean;
}

export function Checklist({
  caseId,
  steps,
  onOpenSource,
  onOpenOffice,
  onStartDraft,
  variant = 'cards',
  hideHeader = false,
  asDropdown = false,
  defaultOpen = false,
}: ChecklistProps) {
  const { t, lang, num } = useApp();
  const [completed, setCompleted] = useState<Record<string, boolean>>({});

  // Reset completion state when caseId changes so steps from a previous query don't bleed over
  React.useEffect(() => {
    setCompleted({});
  }, [caseId]);

  const toggle = (id: string) => {
    setCompleted((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (!steps || steps.length === 0) return null;

  const completedCount = Object.values(completed).filter(Boolean).length;

  if (variant === 'lineByLine') {
    const listMarkup = (
      <div className="space-y-2.5">
        {steps.map((step, idx) => {
          const isDone = !!completed[step.id];
          const numLabel = num(`${idx + 1}.`);
          const stepDraftType = step.draftType || detectDraftType(step.text);

          return (
            <div
              key={step.id}
              className={`p-3.5 sm:p-4 rounded-xl border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isDone
                  ? 'bg-chat-user/55 border-chat-userLine'
                  : 'bg-white border-chat-line hover:border-chat-ink/30 shadow-[0_1px_2px_rgba(16,35,50,0.03)]'
              }`}
            >
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id={`chk-${step.id}`}
                  checked={isDone}
                  onChange={() => toggle(step.id)}
                  className="mt-1 h-4 w-4 rounded accent-chat-ink cursor-pointer shrink-0"
                />
                <div className="flex-1 space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-xs sm:text-sm text-chat-ink font-anek shrink-0 mt-0.5">
                      {numLabel}
                    </span>
                    <label
                      htmlFor={`chk-${step.id}`}
                      className={`block cursor-pointer ${answerTextClass(step.text, true)} ${
                        isDone
                          ? 'line-through opacity-70 text-secondary-light'
                          : 'font-medium text-chat-ink'
                      }`}
                    >
                      {toEnglishNum(step.text)}
                    </label>
                  </div>

                  {/* Conditions & Badges */}
                  <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
                    {step.condition && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-chat-soft border border-chat-line text-secondary-light">
                        <HelpCircle className="h-3 w-3 text-secondary-light" />
                        <span>{toEnglishNum(step.condition)}</span>
                      </span>
                    )}

                    {/* Sources buttons */}
                    {step.sourceIds?.map((srcId) => (
                      <button
                        key={srcId}
                        type="button"
                        onClick={() => onOpenSource(srcId)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-chat-soft text-chat-ink border border-chat-line hover:bg-chat-ink hover:text-white hover:border-chat-ink transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] font-hind font-semibold cursor-pointer"
                      >
                        <Shield className="h-3 w-3 shrink-0" />
                        <SourceChipLabel sid={srcId} lang={lang} />
                      </button>
                    ))}

                    {/* Office button */}
                    {step.officeId && (
                      <button
                        key={step.officeId}
                        type="button"
                        onClick={() => onOpenOffice(step.officeId!)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-chat-soft text-chat-ink border border-chat-line hover:bg-chat-ink hover:text-white hover:border-chat-ink transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] font-medium cursor-pointer"
                      >
                        <Building className="h-3 w-3" />
                        <span>{t('সরকারি দপ্তর ও হেল্পলাইন', 'Verified Office')}</span>
                      </button>
                    )}
                  </div>

                  {/* Evidence lists */}
                  {(step.requiredDocuments?.length || step.helpfulEvidence?.length) ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 text-xs text-secondary-light border-t border-chat-line">
                      {step.requiredDocuments && step.requiredDocuments.length > 0 && (
                        <div>
                          <span className="font-semibold text-chat-ink">
                            {t('প্রয়োজনীয় নথি: ', 'Required Docs: ')}
                          </span>
                          <span>{step.requiredDocuments.join(', ')}</span>
                        </div>
                      )}
                      {step.helpfulEvidence && step.helpfulEvidence.length > 0 && (
                        <div>
                          <span className="font-semibold text-chat-ink">
                            {t('সহায়ক প্রমাণ: ', 'Helpful Evidence: ')}
                          </span>
                          <span>{step.helpfulEvidence.join(', ')}</span>
                        </div>
                      )}
                    </div>
                  ) : null}

                  {/* Actionable Draft Trigger */}
                  {stepDraftType && onStartDraft && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => onStartDraft(stepDraftType, step.text)}
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-chat-soft hover:bg-chat-ink text-chat-ink hover:text-white transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] text-xs font-semibold font-anek border border-chat-line hover:border-chat-ink shadow-[0_1px_2px_rgba(16,35,50,0.04)] cursor-pointer group active-press"
                      >
                        <FileText className="h-3.5 w-3.5 text-accent-light group-hover:text-white transition-colors" />
                        <span>{t('এই আবেদনের খসড়া তৈরি করুন', 'Draft this application')}</span>
                        <ArrowRight className="h-3 w-3 opacity-70 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );

    if (asDropdown) {
      const progressPct = steps.length > 0 ? Math.round((completedCount / steps.length) * 100) : 0;
      return (
        <details
          open={defaultOpen}
          className="group rounded-2xl border border-chat-line bg-chat-soft/55 hover:border-chat-ink/30 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-[0_1px_2px_rgba(16,35,50,0.04)] overflow-hidden"
        >
          <summary className="relative flex items-center justify-between gap-3 p-3.5 sm:p-4 cursor-pointer select-none list-none [&::-webkit-details-marker]:hidden text-xs sm:text-sm font-anek font-bold text-chat-ink hover:bg-chat-soft transition-colors">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-6 w-6 rounded-lg bg-white border border-chat-line text-chat-ink flex items-center justify-center shrink-0">
                <CheckCircle2 className="h-3.5 w-3.5 text-accent-light" />
              </div>
              <span className="font-semibold text-chat-ink font-anek whitespace-nowrap">
                <span className="sm:hidden">{t('এখন করণীয়:', 'Next steps:')}</span>
                <span className="hidden sm:inline">{t('এখন আপনার করণীয়:', 'Immediate steps to take:')}</span>
              </span>
              <span className="text-xs font-normal text-secondary-light font-hind hidden sm:inline-block whitespace-nowrap">
                • {t(`${num(String(steps.length))}টি পদক্ষেপ`, `${steps.length} actionable steps`)}
              </span>
            </div>

            <div className="flex items-center gap-2 text-chat-ink shrink-0">
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-hind font-semibold border whitespace-nowrap ${
                  completedCount > 0 && completedCount === steps.length
                    ? 'bg-chat-verifiedBg text-chat-verifiedText border-chat-verifiedLine'
                    : 'bg-white text-chat-ink border-chat-line'
                }`}
              >
                {num(`${completedCount} / ${steps.length}`)} {t('সম্পন্ন', 'done')}
              </span>
              <span className="text-xs font-hind font-semibold text-secondary-light group-open:hidden hidden sm:inline">
                {t('দেখুন', 'Expand')}
              </span>
              <span className="text-xs font-hind font-semibold text-secondary-light hidden group-open:inline">
                {t('সংক্ষেপ করুন', 'Collapse')}
              </span>
              <ChevronDown className="h-4 w-4 text-secondary-light transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-open:rotate-180" />
            </div>

            {completedCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 h-[2px] bg-chat-ink transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ width: `${progressPct}%` }}
              />
            )}
          </summary>

          <div className="p-3 sm:p-4 border-t border-chat-line bg-chat-soft/35">
            {listMarkup}
          </div>
        </details>
      );
    }

    return (
      <div className="space-y-3">
        {!hideHeader && (
          <div className="flex items-center justify-between pb-1">
            <h4 className="font-anek text-sm sm:text-base font-bold text-primary-light flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-accent-light shrink-0" />
              <span>{t('এখন আপনার করণীয়:', 'Immediate Steps You Should Take:')}</span>
            </h4>
            <span className="text-xs text-secondary-light font-hind">
              {num(`${completedCount} / ${steps.length}`)} {t('সম্পন্ন', 'completed')}
            </span>
          </div>
        )}

        {listMarkup}
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between">
        <h3 className="font-cinzel text-xs sm:text-sm font-bold uppercase tracking-[0.12em] text-primary-light dark:text-accent-dark flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-accent-light dark:text-accent-dark" />
          <span>{t('আপনি এখন যা করতে পারেন', 'ACTION CHECKLIST')}</span>
        </h3>
        <span className="text-xs text-secondary-light dark:text-secondary-dark font-cinzel">
          {num(`${completedCount} / ${steps.length}`)} {t('সম্পন্ন', 'COMPLETED')}
        </span>
      </div>

      <div className="space-y-3">
        {steps.map((step) => {
          const isDone = !!completed[step.id];
          const stepDraftType = step.draftType || detectDraftType(step.text);

          return (
            <div
              key={step.id}
              className={`p-4 sm:p-5 rounded-2xl border transition-all shadow-sm ${
                isDone
                  ? 'bg-accent-light/10 border-accent-light/30 dark:bg-accent-dark/15 dark:border-accent-dark/30'
                  : 'bg-surface-cardLight border-border-light dark:bg-surface-cardDark dark:border-border-dark'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <input
                  type="checkbox"
                  id={`chk-${step.id}`}
                  checked={isDone}
                  onChange={() => toggle(step.id)}
                  className="mt-1 h-5 w-5 rounded-md accent-accent-light dark:accent-accent-dark cursor-pointer shrink-0"
                />
                <div className="flex-1 space-y-2.5">
                  <label
                    htmlFor={`chk-${step.id}`}
                    className={`block cursor-pointer ${answerTextClass(step.text, true)} ${
                      isDone
                        ? 'line-through opacity-70 text-secondary-light dark:text-secondary-dark'
                        : 'font-medium text-primary-light dark:text-primary-dark'
                    }`}
                  >
                    {toEnglishNum(step.text)}
                  </label>

                  {/* Conditions & Badges */}
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                    {step.condition && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark text-secondary-light dark:text-secondary-dark">
                        <HelpCircle className="h-3 w-3" />
                        <span>{toEnglishNum(step.condition)}</span>
                      </span>
                    )}

                    {/* Sources buttons */}
                    {step.sourceIds?.map((srcId) => (
                      <button
                        key={srcId}
                        type="button"
                        onClick={() => onOpenSource(srcId)}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-accent-light/10 dark:bg-accent-dark/15 text-accent-light dark:text-accent-dark border border-accent-light/20 dark:border-accent-dark/30 hover:underline font-hind font-semibold cursor-pointer"
                      >
                        <Shield className="h-3 w-3 shrink-0" />
                        <SourceChipLabel sid={srcId} lang={lang} />
                      </button>
                    ))}

                    {/* Office button */}
                    {step.officeId && (
                      <button
                        onClick={() => onOpenOffice(step.officeId!)}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-accent-light/10 dark:bg-accent-dark/15 text-accent-light dark:text-accent-dark border border-accent-light/20 dark:border-accent-dark/30 hover:underline font-medium cursor-pointer"
                      >
                        <Building className="h-3 w-3" />
                        <span>{t('সরকারি দপ্তর ও হেল্পলাইন', 'Verified Office')}</span>
                      </button>
                    )}
                  </div>

                  {/* Evidence lists */}
                  {(step.requiredDocuments?.length || step.helpfulEvidence?.length) ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-xs text-secondary-light dark:text-secondary-dark border-t border-border-light/60 dark:border-border-dark/60">
                      {step.requiredDocuments && step.requiredDocuments.length > 0 && (
                        <div>
                          <span className="font-semibold text-primary-light dark:text-primary-dark">
                            {t('প্রয়োজনীয় নথি: ', 'Required Docs: ')}
                          </span>
                          <span>{step.requiredDocuments.join(', ')}</span>
                        </div>
                      )}
                      {step.helpfulEvidence && step.helpfulEvidence.length > 0 && (
                        <div>
                          <span className="font-semibold text-primary-light dark:text-primary-dark">
                            {t('সহায়ক প্রমাণ: ', 'Helpful Evidence: ')}
                          </span>
                          <span>{step.helpfulEvidence.join(', ')}</span>
                        </div>
                      )}
                    </div>
                  ) : null}

                  {/* Actionable Draft Trigger */}
                  {stepDraftType && onStartDraft && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => onStartDraft(stepDraftType, step.text)}
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-accent-light/10 hover:bg-accent-light text-accent-light hover:text-white transition-all text-xs font-semibold font-anek border border-accent-light/25 shadow-[0_1px_2px_rgba(16,35,50,0.04)] cursor-pointer group active-press"
                      >
                        <FileText className="h-3.5 w-3.5 text-accent-light group-hover:text-white transition-colors" />
                        <span>{t('এই আবেদনের খসড়া তৈরি করুন', 'Draft This Application')}</span>
                        <ArrowRight className="h-3 w-3 opacity-70 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
