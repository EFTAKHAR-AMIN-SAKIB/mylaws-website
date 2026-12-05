'use client';

import React from 'react';
import { useApp } from '@/components/AppContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ShieldCheck, Lock, UserCheck, Server, Database } from 'lucide-react';

export default function PrivacyPage() {
  const { t } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-bg-light text-primary-light transition-colors bg-parchment-grid">
      <Header />

      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full space-y-8">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-accent-light/10 text-accent-light">
            <Lock className="h-4 w-4" />
            <span>{t('গোপনীয়তা ও তথ্য সংরক্ষণ নীতি', 'Privacy & Data Protection')}</span>
          </div>

          <h1 className="font-cinzel text-3xl font-bold tracking-wide text-primary-light">
            {t('গোপনীয়তা নীতি (Privacy Policy)', 'Privacy Policy')}
          </h1>

          <p className="text-xs text-secondary-light dark:text-secondary-dark">
            {t('সর্বশেষ হালনাগাদ: ৪ ডিসেম্বর ২০২৬', 'Last updated: 4 December 2026')}
          </p>
        </div>

        <div className="space-y-6 text-xs sm:text-sm text-secondary-light dark:text-secondary-dark leading-relaxed">
          <div className="p-5 rounded-2xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark space-y-2">
            <h2 className="text-base font-bold text-primary-light dark:text-primary-dark flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-accent-light dark:text-accent-dark" />
              <span>{t('১. উন্মুক্ত ব্রাউজিং ও অনলাইন সহকারীর জন্য ঐচ্ছিক লগইন', '1. Open Browsing & Optional Account Sign-In')}</span>
            </h2>
            <p>
              {t(
                'আইনি উৎস (/sources), খসড়া স্টুডিও (/drafts), আইনজীবী ডিরেক্টরি (/lawyers) ও অফলাইন অ্যান্ড্রয়েড অ্যাপ (/download) কোনো সাইন-ইন ছাড়াই সম্পূর্ণ বিনামূল্যে ব্যবহার করা যায়। অনলাইন এআই সহকারী (/ask) ব্যবহারে অপব্যবহার রোধ, দৈনিক কোটা (৩০টি প্রশ্ন/দিন) ও কথোপকথন সিঙ্ক সুবিধার জন্য ফায়ারবেস (Firebase Authentication) ব্যবহার করা হয়।',
                'Statutory sources (/sources), Draft Studio (/drafts), the Lawyers Directory (/lawyers), and the offline Android app (/download) can be used freely without creating an account. To prevent abuse and manage daily query quotas (30 queries/day) and optional history sync on the online AI assistant (/ask), Firebase Authentication is used.'
              )}
            </p>
          </div>

          <div className="p-5 rounded-2xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark space-y-2">
            <h2 className="text-base font-bold text-primary-light dark:text-primary-dark flex items-center gap-2">
              <Database className="h-4 w-4 text-accent-light dark:text-accent-dark" />
              <span>{t('২. ব্যক্তিগত খসড়া ও কথোপকথনের স্থানীয় সংরক্ষণ ও মুছে ফেলার অধিকার', '2. Local Browser Storage & Full Deletion Controls')}</span>
            </h2>
            <p>
              {t(
                'খসড়া তৈরির সময় আপনার নাম, মোবাইল নম্বর, ঠিকানা ও ঘটনার বিবরণ আপনার ব্রাউজারের অস্থায়ী মেমোরিতে (Session/Local Storage) থাকে এবং A4 PDF সরাসরি ব্রাউজারেই তৈরি হয়। আপনি যে কোনো সময় /ask এর ইতিহাস প্যানেল থেকে একক আলোচনা কিংবা "Purge All" বাটনের মাধ্যমে ডিভাইস ও ক্লাউড থেকে সকল তথ্য স্থায়ীভাবে মুছে ফেলতে পারেন।',
                'Draft details (names, phone numbers, addresses, facts) remain within your browser storage and A4 PDFs are rendered locally on your device. From the /ask History drawer, you can permanently delete individual threads or wipe all local and cloud-synced history at any time.'
              )}
            </p>
          </div>

          <div className="p-5 rounded-2xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark space-y-2">
            <h2 className="text-base font-bold text-primary-light flex items-center gap-2">
              <Server className="h-4 w-4 text-accent-light" />
              <span>{t('৩. অনলাইন ডাটা-ফ্লো, এআই প্রসেসিং ও ক্লাউড সিঙ্ক', '3. Online Data Flow, AI Grounding & Cloud Sync')}</span>
            </h2>
            <p>
              {t(
                'অনলাইন সহকারীতে প্রশ্ন পাঠালে আমাদের সার্ভার প্রাসঙ্গিক আইনি ধারা খুঁজে বের করে এবং কনফিগারকৃত সুরক্ষিত এআই মডেল (Meta AI, এবং ব্যাকআপ হিসেবে Gemini বা Groq) দিয়ে উদ্ধৃতি-যাচাইকৃত উত্তর তৈরি করে। সাইন-ইন করা ব্যবহারকারীর কোটা ও সংক্ষিপ্ত প্রশ্ন-ইতিহাস Cloudflare D1-এ সংরক্ষিত থাকে, যা ব্যবহারকারী নিজ নিয়ন্ত্রণে ডিলেট করতে পারেন। অনুরোধ: সংবেদনশীল এনআইডি নম্বর, ব্যাংক পিন বা পাসওয়ার্ড অনুসন্ধানে দেবেন না।',
                'When submitting questions online, our server retrieves matching statutory provisions and generates citation-validated explanations using configured AI providers (Meta AI, with Gemini or Groq failover). For signed-in users, quota status and query history summaries are stored in Cloudflare D1 and can be deleted by the user via in-app controls. Please avoid submitting sensitive NID numbers, passwords, or banking PINs in prompts.'
              )}
            </p>
          </div>

          <div className="p-5 rounded-2xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark space-y-2">
            <h2 className="text-base font-bold text-primary-light dark:text-primary-dark flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-accent-light dark:text-accent-dark" />
              <span>{t('৪. অফলাইন অ্যান্ড্রয়েড অ্যাপ ও শেয়ার্ড ডিভাইস সতর্কতা', '4. Offline Android App & Shared Device Caution')}</span>
            </h2>
            <p>
              {t(
                'অফলাইন অ্যান্ড্রয়েড অ্যাপে ১,৭৩৬টি আইনি ধারা ও ১০টি ড্রাফট ফরম্যাট সরাসরি ডিভাইসে কাজ করে এবং সংবেদনশীল তথ্য রিমোট সার্ভারে পাঠায় না। শেয়ার্ড বা পাবলিক কম্পিউটার ব্যবহার করলে কাজ শেষে "Purge All" ব্যবহার করে ব্রাউজার হিস্ট্রি ও ক্যাশ পরিষ্কার করুন।',
                'The offline Android app runs 1,736 verified provisions and 10 draft templates directly on your device without telemetry. When using shared or public devices, use private browsing mode and trigger "Purge All" after exporting your documents.'
              )}
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
