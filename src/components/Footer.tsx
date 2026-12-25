'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from './AppContext';
import { BrandLogo } from './BrandLogo';
import { Scale, ShieldCheck, ExternalLink, AlertTriangle } from 'lucide-react';
import { CORPUS } from '@/data/corpusStats';

export function Footer() {
  const { t, num } = useApp();

  return (
    <footer className="site-footer no-print border-t transition-colors relative">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-7 md:gap-8">
          {/* Brand & Purpose */}
          <div className="col-span-2 space-y-3 sm:space-y-4">
            <BrandLogo showSubtitle={true} inverted={true} />
            <p className="font-hind text-xs text-secondary-light leading-relaxed max-w-md">
              {t(
                'MyLaws সাধারণ মানুষকে আইন বুঝতে ও প্রস্তুতি নিতে সাহায্য করে। এটি আইনজীবী, আদালত বা সরকারি সংস্থা নয়। এখানকার তথ্য আইনি পরামর্শ নয় এবং মামলার ফল নিশ্চিত করে না।',
                'MyLaws is a legal information and preparation assistance platform for ordinary people in Bangladesh. It is not a law firm, court, or governmental agency. Information provided is not formal legal advice or a guarantee of legal outcome.'
              )}
            </p>
            <div className="hidden sm:inline-flex items-center gap-2 rounded-md bg-accent-light/5 px-3 py-1.5 text-xs text-accent-light border border-accent-light/15">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span className="font-hind">
                {t(
                  CORPUS.actsBn + 'টি আইনের ' + CORPUS.provisionsBn + 'টি ধারা · ডিসেম্বর ২০২৬',
                  CORPUS.provisionsEn + ' sections from ' + CORPUS.actsEn + ' Acts · December 2026'
                )}
              </span>
            </div>
          </div>

          {/* Core Navigation */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-primary-light">
              {t('প্রধান লিংক', 'Main Links')}
            </h3>
            <ul className="mt-3 space-y-2 text-xs font-hind">
              <li className="hidden sm:list-item">
                <Link
                  href="/ask"
                  className="text-secondary-light hover:text-accent-light transition-colors"
                >
                  {t('অনলাইন আইনি সহকারী', 'Online Assistant')}
                </Link>
              </li>
              <li className="hidden sm:list-item">
                <Link
                  href="/drafts"
                  className="text-secondary-light hover:text-accent-light transition-colors"
                >
                  {t('আবেদন তৈরি করুন', 'Draft Generator')}
                </Link>
              </li>
              <li>
                <Link
                  href="/lawyers"
                  className="text-secondary-light hover:text-accent-light transition-colors"
                >
                  {t('আইনি সাহায্য', 'Legal Help')}
                </Link>
              </li>
              <li className="hidden sm:list-item">
                <Link
                  href="/sources"
                  className="text-secondary-light hover:text-accent-light transition-colors"
                >
                  {t('আইন ও বিষয়', 'Laws & Topics')}
                </Link>
              </li>
              <li>
                <Link
                  href="/download"
                  className="text-secondary-light hover:text-accent-light transition-colors"
                >
                  {t('অ্যান্ড্রয়েড অ্যাপ', 'Android App')}
                </Link>
              </li>
              <li>
                <Link
                  href="/roadmap"
                  className="text-secondary-light hover:text-accent-light transition-colors"
                >
                  {t('আমাদের যাত্রা', 'Our Journey')}
                </Link>
              </li>
              {/* Phones: the policies sit here, so both columns stay short */}
              <li className="sm:hidden">
                <Link href="/privacy" className="text-secondary-light hover:text-accent-light transition-colors">
                  {t('গোপনীয়তা নীতি', 'Privacy Policy')}
                </Link>
              </li>
              <li className="sm:hidden">
                <Link href="/terms" className="text-secondary-light hover:text-accent-light transition-colors">
                  {t('ব্যবহারের শর্তাবলী', 'Terms of Use')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal, Privacy & External Portals */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-primary-light dark:text-primary-dark">
              <span className="sm:hidden">{t('সরকারি সাইট', 'Official Sites')}</span>
              <span className="hidden sm:inline">{t('সরকারি সাইট ও নীতি', 'Official Sites & Policies')}</span>
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <a
                  href="https://bdlaws.minlaw.gov.bd"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-secondary-light dark:text-secondary-dark hover:text-accent-light dark:hover:text-accent-dark transition-colors"
                >
                  <span>{t('বাংলাদেশ কোড', 'Bangladesh Laws (bdlaws)')}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://lima.dife.gov.bd/complaint"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-secondary-light dark:text-secondary-dark hover:text-accent-light dark:hover:text-accent-dark transition-colors"
                >
                  <span>{t('শ্রম অভিযোগ (লিমা)', 'DIFE LIMA Complaint')}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://gd.police.gov.bd"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-secondary-light dark:text-secondary-dark hover:text-accent-light dark:hover:text-accent-dark transition-colors"
                >
                  <span>{t('অনলাইন জিডি', 'Online GD (Police)')}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li className="hidden sm:list-item">
                <Link
                  href="/privacy"
                  className="text-secondary-light dark:text-secondary-dark hover:text-accent-light dark:hover:text-accent-dark transition-colors"
                >
                  {t('গোপনীয়তা নীতি', 'Privacy Policy')}
                </Link>
              </li>
              <li className="hidden sm:list-item">
                <Link
                  href="/terms"
                  className="text-secondary-light dark:text-secondary-dark hover:text-accent-light dark:hover:text-accent-dark transition-colors"
                >
                  {t('ব্যবহারের শর্তাবলী', 'Terms of Use')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Banner */}
        <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-border-light/50 dark:border-border-dark/50 flex flex-col sm:flex-row items-center justify-between text-xs text-secondary-light dark:text-secondary-dark gap-3">
          <p>
            © {num(String(new Date().getFullYear()))} MyLaws. {t('সকল অধিকার সংরক্ষিত।', 'All rights reserved.')}
          </p>
          <p className="text-center sm:text-right">
            {t(
              'সরকারি আইনি সহায়তা: ১৬৬৯৯ · জরুরি সেবা: ৯৯৯',
              'Government legal aid: 16699 · Emergency: 999'
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
