'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Lang } from '@/data/legal';
import { formatDigits } from '@/lib/text';

/** How digits are shown in Bangla text: 123 (default, unambiguous on every phone font) or ১২৩. */
export type Numerals = 'latin' | 'bangla';

interface AppContextType {
  lang: Lang;
  setLang: (lang: Lang) => void;
  theme: 'light';
  toggleTheme: () => void;
  t: (bn: string, en: string) => string;
  numerals: Numerals;
  setNumerals: (n: Numerals) => void;
  /** Digits in answer text, following the numerals setting (only applies to Bangla). */
  num: (text: string | null | undefined) => string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');
  const [mounted, setMounted] = useState(false);
  const [numerals, setNumeralsState] = useState<Numerals>('latin');

  useEffect(() => {
    // Exclusively light mode: remove any dark class and clear legacy theme preference
    try {
      localStorage.removeItem('mylaws_theme');
      document.documentElement.classList.remove('dark');
    } catch {}

    try {
      const urlParams = new URLSearchParams(window.location.search);
      const paramLang = urlParams.get('lang');
      if (paramLang === 'bn' || paramLang === 'en') {
        setLangState(paramLang);
        localStorage.setItem('mylaws_lang_v2', paramLang);
        localStorage.setItem('mylaws_lang', paramLang);
      } else {
        const savedLang = localStorage.getItem('mylaws_lang_v2') as Lang;
        if (savedLang && (savedLang === 'bn' || savedLang === 'en')) {
          setLangState(savedLang);
        } else {
          setLangState('en');
        }
      }
    } catch {
      // In private browsing or restricted environments, keep in-memory defaults
    }
    try {
      if (localStorage.getItem('mylaws_numerals') === 'bangla') setNumeralsState('bangla');
    } catch {}
    setMounted(true);
  }, []);

  const setNumerals = (n: Numerals) => {
    setNumeralsState(n);
    try {
      localStorage.setItem('mylaws_numerals', n);
    } catch {}
  };

  const num = (text: string | null | undefined): string => formatDigits(text, lang, numerals);

  const setLang = (newLang: Lang) => {
    setLangState(newLang);
    try {
      localStorage.setItem('mylaws_lang_v2', newLang);
      localStorage.setItem('mylaws_lang', newLang);
    } catch {}
  };

  // Locked to light mode: no-op toggle preserved for interface stability
  const toggleTheme = () => {
    document.documentElement.classList.remove('dark');
  };

  const t = (bnText: string, enText: string) => (lang === 'bn' ? bnText : enText);

  return (
    <AppContext.Provider value={{ lang, setLang, theme: 'light', toggleTheme, t, numerals, setNumerals, num }}>
      <div className={mounted ? '' : 'invisible'}>{children}</div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
