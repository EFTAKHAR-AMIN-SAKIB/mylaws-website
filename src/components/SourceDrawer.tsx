'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from './AppContext';
import { useEscapeKey } from '@/lib/useEscapeKey';
import type { Provision } from '@/data/legal';
import { fetchProvision, getCachedProvision } from '@/lib/provisionClientCache';
import { dateLabel, plainTitle, sectionLabel } from '@/lib/sectionLabel';
import { X, ExternalLink, ShieldCheck, AlertCircle, Calendar, Loader2 } from 'lucide-react';

interface SourceDrawerProps {
  sourceId: string | null;
  onClose: () => void;
}


/** Synchronous lookup in the browser provision store (populated from answers and /api/sources). */
export function findProvision(sourceId: string | null | undefined): Provision | undefined {
  return getCachedProvision(sourceId);
}

export function SourceDrawer({ sourceId, onClose }: SourceDrawerProps) {
  const { lang, t, num } = useApp();
  const [provision, setProvision] = useState<Provision | undefined>(() => getCachedProvision(sourceId));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!sourceId) {
      setProvision(undefined);
      return;
    }
    const cached = getCachedProvision(sourceId);
    setProvision(cached);
    if (!cached) {
      setLoading(true);
      fetchProvision(sourceId).then((p) => {
        if (!cancelled) {
          setProvision(p);
          setLoading(false);
        }
      });
    }
    return () => {
      cancelled = true;
    };
  }, [sourceId]);

  useEscapeKey(Boolean(sourceId), onClose);

  if (!sourceId) return null;

  // Drawn on <body>, so the bottom menu and the floating button stay underneath it.
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm transition-opacity"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-xl rounded-t-3xl sm:rounded-2xl border-t sm:border border-border-light bg-surface-light shadow-2xl overflow-hidden animate-bottom-sheet sm:animate-in sm:zoom-in-95 max-h-[85vh] sm:max-h-[90vh] flex flex-col pb-safe">
        {/* Mobile Drag Indicator Bar */}
        <div className="w-10 h-1 rounded-full bg-secondary-light/30 mx-auto mt-2.5 -mb-1 sm:hidden shrink-0" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-border-light/70 px-5 sm:px-6 py-3.5 sm:py-4 bg-bg-light/50 shrink-0">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-accent-light" />
            <h3 className="text-sm font-bold text-primary-light">
              {t('আইনের ধারা', 'Section of the law')}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-secondary-light hover:bg-border-light/40 active-press transition-colors"
            aria-label={t('বন্ধ করুন', 'Close')}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-5 sm:p-6 space-y-5">
          {provision ? (
            <>
              {/* Instrument & Section Title */}
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-accent-light dark:text-accent-dark">
                  {num(provision.act[lang])}
                </span>
                <h4 className="text-lg font-bold font-display text-primary-light dark:text-primary-dark mt-0.5">
                  {num(sectionLabel(provision.section, lang))}: {num(plainTitle(provision.title[lang]))}
                </h4>
              </div>

              {/* Verbatim Excerpt */}
              <div className="p-4 rounded-xl bg-surface-cardLight border border-border-light/80 border-l-4 border-l-accent-light space-y-2 shadow-sm">
                <span className="text-xs sm:text-xs uppercase font-bold text-accent-light tracking-wider font-cinzel block">
                  {t('আইনের মূল পাঠ থেকে:', 'From the text of the law:')}
                </span>
                <p className="font-sans text-[13.5px] sm:text-sm font-normal not-italic leading-relaxed text-[#231F1C] tracking-normal select-text">
                  &ldquo;{provision.quote}&rdquo;
                </p>
              </div>

              {/* Plain Language Explanation */}
              <div className="space-y-1 text-xs">
                <h5 className="font-semibold text-primary-light dark:text-primary-dark">
                  {t('সহজ ভাষায়:', 'In plain words:')}
                </h5>
                <p className="text-secondary-light dark:text-secondary-dark leading-relaxed">
                  {num(provision.explanation[lang])}
                </p>
              </div>

              {/* Caution & Boundary */}
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-accent-light/5 dark:bg-accent-dark/10 border border-accent-light/20 dark:border-accent-dark/20 text-xs">
                <AlertCircle className="h-4 w-4 text-accent-light dark:text-accent-dark shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-semibold text-primary-light dark:text-primary-dark">
                    {t('খেয়াল রাখুন:', 'Keep in mind:')}
                  </span>
                  <p className="text-secondary-light dark:text-secondary-dark leading-relaxed">
                    {num(provision.caution[lang])}
                  </p>
                </div>
              </div>

              {/* Verification & Official Link */}
              <div className="pt-3 border-t border-border-light/60 dark:border-border-dark/60 flex flex-wrap items-center justify-between text-xs text-secondary-light dark:text-secondary-dark gap-2">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-accent-light dark:text-accent-dark" />
                  <span>
                    {t('পাঠ সংগ্রহের তারিখ: ', 'Retrieved: ')}
                    <span className="font-medium text-primary-light dark:text-primary-dark">{num(dateLabel(provision.checkedOn, lang))}</span>
                  </span>
                </div>

                <a
                  href={provision.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-accent-light dark:text-accent-dark hover:underline"
                >
                  <span>{t('সরকারি সাইটে পুরো পাঠ দেখুন', 'Read it on the official site')}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </>
          ) : loading ? (
            <div className="flex flex-col items-center justify-center gap-2.5 py-10 text-secondary-light text-xs">
              <Loader2 className="h-5 w-5 animate-spin text-accent-light" />
              <p>{t('আইনের ধারা লোড হচ্ছে...', 'Loading statutory section...')}</p>
            </div>
          ) : (
            <div className="text-center py-8 text-secondary-light dark:text-secondary-dark">
              <p>{t('ধারাটি পাওয়া যায়নি।', 'This section could not be found.')}</p>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
