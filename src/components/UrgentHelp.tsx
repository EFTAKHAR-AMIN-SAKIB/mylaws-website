'use client';

import React from 'react';
import { Phone } from 'lucide-react';
import { urgentGuidance, type UrgentKind } from '@/lib/emergency';

/**
 * The 999 or self-harm guidance, shown the moment an urgent message is sent. Anything about signing in or limits
 * goes in [children], under the guidance.
 */
export function UrgentHelp({
  kind,
  language,
  children,
}: {
  kind: UrgentKind;
  language: 'bn' | 'en';
  children?: React.ReactNode;
}) {
  return (
    <div
      role="alert"
      data-testid="urgent-help"
      className="w-full rounded-2xl border-2 border-red-700/70 bg-red-50 p-4 text-left text-red-950 shadow-sm font-hind"
    >
      <p className="text-base leading-relaxed font-semibold">{urgentGuidance(kind, language)}</p>
      <a
        href="tel:999"
        className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-red-700 px-5 py-2.5 text-base font-bold text-white hover:bg-red-800"
      >
        <Phone className="h-5 w-5" aria-hidden="true" />
        {language === 'bn' ? '৯৯৯ নম্বরে ফোন করুন' : 'Call 999'}
      </a>
      {children ? <div className="mt-3 border-t border-red-700/25 pt-3 text-base leading-relaxed">{children}</div> : null}
    </div>
  );
}
