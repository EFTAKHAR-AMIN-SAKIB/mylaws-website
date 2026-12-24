'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from './AppContext';
import {
  Sparkles,
  FileText,
  BookOpen,
  Home,
} from 'lucide-react';

export function MobileBottomNav() {
  const pathname = usePathname();
  const { lang, t } = useApp();

  // Primary mobile navigation items:
  // 1. Home (Overview)
  // 2. Assistant (the only assistant button below desktop width)
  // 3. Drafts (Legal Petitions & GDs)
  // 4. Laws & Topics (topic pages and the law search)
  // Legal help (/lawyers) is reached from the landing page's legal-aid note and the footer.
  const navItems = [
    {
      href: '/',
      label: t('হোম', 'Home'),
      icon: Home,
      exact: true,
    },
    {
      href: '/ask',
      label: t('সহকারী', 'Assistant'),
      icon: Sparkles,
      exact: false,
    },
    {
      href: '/drafts',
      label: t('খসড়া', 'Drafts'),
      icon: FileText,
      exact: false,
    },
    {
      href: '/sources',
      label: t('আইন ও বিষয়', 'Laws'),
      icon: BookOpen,
      exact: false,
    },
  ];

  return (
    <nav
      aria-label={t('মোবাইল মেনু', 'Mobile Navigation')}
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FBF9F5]/95 dark:bg-[#1a1715]/95 backdrop-blur-xl border-t border-[#E7E2D6] dark:border-[#38312B]/80 pb-[calc(env(safe-area-inset-bottom,0px)+6px)] pt-1.5 transition-transform duration-200"
      id="mobile-bottom-nav"
    >
      <div className="flex items-center justify-between px-1 max-w-md mx-auto w-full">
        {navItems.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center py-1 px-0.5 flex-auto min-w-0 rounded-xl transition-all duration-150 active:scale-95 ${
                isActive
                  ? 'text-[#825A23] font-semibold'
                  : 'text-[#5A534A] dark:text-[#A89F91] hover:text-[#231F1C] dark:hover:text-[#F1EDE1]'
              }`}
            >
              <div
                className={`flex h-7 w-14 items-center justify-center rounded-full transition-colors ${
                  isActive ? 'bg-[#825A23]/[0.12] text-[#825A23]' : ''
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>

              <span
                className={`text-xs mt-0.5 leading-tight tracking-tight truncate max-w-full text-center ${
                  lang === 'bn' ? 'font-hind font-semibold' : 'font-cinzel'
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
