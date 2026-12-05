'use client';

import React from 'react';
import { useApp } from '@/components/AppContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ShieldCheck, Lock, UserCheck, Server, Database } from 'lucide-react';

export default function PrivacyPage() {
  const { t, saveHistory, setSaveHistory } = useApp();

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
            {t('সর্বশেষ হালনাগাদ: ৫ ডিসেম্বর ২০২৬', 'Last updated: 5 December 2026')}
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
                'আইনি উৎস (/sources), খসড়া স্টুডিও (/drafts), আইনি সাহায্যের নির্দেশিকা (/lawyers) ও অফলাইন অ্যান্ড্রয়েড অ্যাপ (/download) কোনো সাইন-ইন ছাড়াই সম্পূর্ণ বিনামূল্যে ব্যবহার করা যায়। অনলাইন এআই সহকারী (/ask) ব্যবহারে অপব্যবহার রোধ, দৈনিক কোটা (৩০টি প্রশ্ন/দিন) ও কথোপকথন সিঙ্ক সুবিধার জন্য ফায়ারবেস (Firebase Authentication) ব্যবহার করা হয়।',
                'Statutory sources (/sources), Draft Studio (/drafts), the legal help guide (/lawyers), and the offline Android app (/download) can be used freely without creating an account. To prevent abuse and manage daily query quotas (30 queries/day) and optional history sync on the online AI assistant (/ask), Firebase Authentication is used.'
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
                'অনলাইন সহকারীতে প্রশ্ন পাঠালে আমাদের সার্ভার প্রাসঙ্গিক আইনি ধারা খুঁজে বের করে এবং কনফিগারকৃত সুরক্ষিত এআই মডেল (Meta AI, এবং ব্যাকআপ হিসেবে Gemini বা Groq) দিয়ে উদ্ধৃতি-যাচাইকৃত উত্তর তৈরি করে। সাইন-ইন করা ব্যবহারকারীর দৈনিক কোটা এবং (আপনি বন্ধ না করলে) প্রশ্ন ও উত্তরের সংক্ষিপ্ত অংশ Cloudflare D1-এ সংরক্ষিত থাকে; ৯০ দিন পর তা স্বয়ংক্রিয়ভাবে মুছে যায় এবং আপনি যে কোনো সময় নিজেই মুছতে পারেন (নিচে ৫ নম্বর দেখুন)। অনুরোধ: সংবেদনশীল এনআইডি নম্বর, ব্যাংক পিন বা পাসওয়ার্ড অনুসন্ধানে দেবেন না।',
                'When submitting questions online, our server retrieves matching statutory provisions and generates citation-validated explanations using configured AI providers (Meta AI, with Gemini or Groq failover). For signed-in users, the daily quota count and (unless you turn it off) your questions with a short answer excerpt are stored in Cloudflare D1. Saved questions are deleted automatically after 90 days, and you can delete them yourself at any time (see section 5). Please avoid submitting sensitive NID numbers, passwords, or banking PINs in prompts.'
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

          <div className="p-5 rounded-2xl border border-border-light bg-surface-light space-y-3">
            <h2 className="text-base font-bold text-primary-light flex items-center gap-2">
              <Database className="h-4 w-4 text-accent-light" />
              <span>{t('৫. কত দিন রাখা হয় ও কীভাবে বন্ধ করবেন', '5. How long we keep your questions, and how to turn it off')}</span>
            </h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                {t(
                  'সংরক্ষিত প্রশ্ন ও উত্তরের অংশ ৯০ দিন পর প্রতিদিনের স্বয়ংক্রিয় মোছার মাধ্যমে স্থায়ীভাবে মুছে যায়।',
                  'Saved questions and answer excerpts are deleted permanently by a daily purge once they are 90 days old.'
                )}
              </li>
              <li>
                {t(
                  'অ্যাকাউন্ট মুছলে সব প্রশ্ন ও কোটার তথ্য সঙ্গে সঙ্গে মুছে যায়।',
                  'Deleting your account deletes all saved questions and the quota record at once.'
                )}
              </li>
              <li>
                {t(
                  'ইতিহাস বন্ধ রাখলে প্রশ্ন শুধু দৈনিক সীমার জন্য গোনা হয়; প্রশ্ন বা উত্তর সংরক্ষণ করা হয় না।',
                  'With history off, a question is only counted toward the daily limit; neither the question nor the answer is stored.'
                )}
              </li>
            </ul>
            <label className="flex items-start gap-3 p-3 rounded-xl border border-border-light bg-bg-light cursor-pointer">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 accent-accent-light"
                checked={saveHistory}
                onChange={(e) => setSaveHistory(e.target.checked)}
                data-testid="save-history-toggle"
              />
              <span>
                <span className="block font-semibold text-primary-light">
                  {t('আমার প্রশ্ন অ্যাকাউন্টের ইতিহাসে রাখুন', 'Keep my questions in my account history')}
                </span>
                <span className="block text-[11px]">
                  {t(
                    'এই ব্রাউজারের জন্য প্রযোজ্য। মোবাইল অ্যাপে সেটিংস থেকে আলাদাভাবে বেছে নিন।',
                    'Applies to this browser. In the mobile app, choose it in Settings.'
                  )}
                </span>
              </span>
            </label>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
