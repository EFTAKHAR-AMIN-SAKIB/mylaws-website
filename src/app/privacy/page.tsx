'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/components/AppContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import {
  ShieldCheck,
  Lock,
  UserCheck,
  Server,
  Database,
  Smartphone,
  Globe2,
  Trash2,
  EyeOff,
} from 'lucide-react';
import { CORPUS } from '@/data/corpusStats';
import { DeleteAccountPanel } from '@/components/DeleteAccountPanel';

export default function PrivacyPage() {
  const { lang, t, saveHistory, setSaveHistory } = useApp();
  const bn = lang === 'bn';

  return (
    <div className="min-h-screen flex flex-col bg-bg-light text-primary-light transition-colors bg-parchment-grid">
      <Header />

      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full space-y-8">
        {/* Header */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-accent-light/10 border border-accent-light/20 text-accent-light">
            <Lock className="h-3.5 w-3.5" />
            <span>{t('গোপনীয়তা ও তথ্য সংরক্ষণ নীতি', 'Privacy & Data Protection')}</span>
          </div>

          <h1
            className={`${bn ? 'font-anek' : 'font-display'} text-3xl sm:text-4xl font-bold tracking-tight text-primary-light [text-wrap:balance]`}
          >
            {t('গোপনীয়তা নীতি (ওয়েবসাইট ও অ্যান্ড্রয়েড অ্যাপ)', 'Privacy Policy (Website & Android App)')}
          </h1>

          <p className="text-xs sm:text-sm text-secondary-light font-hind leading-relaxed max-w-2xl [text-wrap:pretty]">
            {t(
              'এই নীতিমালায় স্পষ্টভাবে জানানো হয়েছে MyLaws ওয়েবসাইট এবং MyLaws অ্যান্ড্রয়েড অ্যাপ কীভাবে আপনার তথ্য সংরক্ষণ করে, কখন সার্ভার বা এআই ব্যবহৃত হয় এবং আপনার নিয়ন্ত্রণে কী কী সুবিধা রয়েছে।',
              'This policy explains exactly how both the MyLaws website and the MyLaws Android app store your data locally, when online processing or AI providers are used, and how you control or delete your information.'
            )}
          </p>

          <p className="text-xs text-secondary-light/80 font-hind">
            {t('সর্বশেষ হালনাগাদ: ৩১ ডিসেম্বর ২০২৬', 'Last updated: 31 December 2026')}
          </p>
        </div>

        {/* At-a-glance architecture summary: Web vs Android */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl border border-border-light bg-surface-cardLight space-y-1.5">
            <div className="flex items-center gap-2 text-accent-light">
              <Globe2 className="h-4 w-4 shrink-0" />
              <span className="text-xs font-bold uppercase tracking-wider font-cinzel">
                {t('ওয়েবসাইট', 'Website')}
              </span>
            </div>
            <p className="text-xs text-secondary-light font-hind leading-relaxed">
              {t(
                'কথোপকথন ও সেটিংস ব্রাউজারে থাকে; খসড়া ও প্রমাণের ছবি কেবল মেমোরিতে থাকে ও PDF ডিভাইসেই তৈরি হয়। সাইন ইন ছাড়াও দিনে কয়েকটি প্রশ্ন করা যায়।',
                'Chats and settings stay in browser storage; drafts and evidence photos stay in memory and PDFs render locally. You can ask a few questions a day without signing in.'
              )}
            </p>
          </div>

          <div className="p-4 rounded-2xl border border-border-light bg-surface-cardLight space-y-1.5">
            <div className="flex items-center gap-2 text-accent-light">
              <Smartphone className="h-4 w-4 shrink-0" />
              <span className="text-xs font-bold uppercase tracking-wider font-cinzel">
                {t('অ্যান্ড্রয়েড অ্যাপ', 'Android App')}
              </span>
            </div>
            <p className="text-xs text-secondary-light font-hind leading-relaxed">
              {t(
                'অফলাইন ফার্স্ট: ' + CORPUS.provisionsBn + 'টি ধারা ও ১৩টি খসড়া টেমপ্লেট ডিভাইসেই চলে। অ্যান্ড্রয়েড অটো ব্যাকআপ বন্ধ রাখা হয়েছে।',
                'Offline first: ' + CORPUS.provisionsEn + ' provisions and 13 draft templates run on device. Android Auto Backup is disabled.'
              )}
            </p>
          </div>

          <div className="p-4 rounded-2xl border border-border-light bg-surface-cardLight space-y-1.5">
            <div className="flex items-center gap-2 text-accent-light">
              <EyeOff className="h-4 w-4 shrink-0" />
              <span className="text-xs font-bold uppercase tracking-wider font-cinzel">
                {t('শূন্য ট্র্যাকিং', 'Zero Tracking')}
              </span>
            </div>
            <p className="text-xs text-secondary-light font-hind leading-relaxed">
              {t(
                'কোনো বিজ্ঞাপন ট্র্যাকার, Google Analytics, Firebase Analytics বা তৃতীয় পক্ষের ট্র্যাকিং কুকি নেই।',
                'No ad trackers, no Google Analytics, no Firebase Analytics or Crashlytics, and no third party tracking cookies.'
              )}
            </p>
          </div>
        </div>

        {/* Detailed policy sections */}
        <div className="space-y-5 text-xs sm:text-sm text-secondary-light font-hind leading-relaxed">
          {/* Section 1 */}
          <section className="p-5 sm:p-6 rounded-2xl border border-border-light bg-surface-cardLight space-y-2.5">
            <h2 className="text-base font-bold text-primary-light flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-accent-light shrink-0" />
              <span>
                {t(
                  '১. অ্যাকাউন্ট ছাড়া ব্যবহার ও Firebase সাইন ইন',
                  '1. Open Access & Firebase Authentication'
                )}
              </span>
            </h2>
            <p>
              {t(
                'সহকারীকে দিনে কয়েকটি প্রশ্ন (/ask), আইন ও বিষয় (/sources), আবেদন তৈরি (/drafts), আইনি সহায়তার তালিকা (/lawyers) এবং অ্যান্ড্রয়েড অ্যাপের গেস্ট/অফলাইন মোড কোনো অ্যাকাউন্ট ছাড়াই ব্যবহার করা যায়।',
                'You can ask the assistant a few questions a day (/ask), browse the laws (/sources), prepare A4 PDFs in Draft Studio (/drafts), view the legal help directory (/lawyers), and use the Android app in Guest or Offline mode without creating an account.'
              )}
            </p>
            <p>
              {t(
                'ওয়েবসাইটে দিনে আরও বেশি প্রশ্ন ও অনলাইন অনুবাদের জন্য এবং অ্যান্ড্রয়েড অ্যাপে ঐচ্ছিকভাবে অনলাইন মোড ব্যবহার করতে Firebase Authentication (Google Sign In বা ইমেইল/পাসওয়ার্ড) ব্যবহৃত হয়। এটি অপব্যবহার রোধ, দৈনিক সীমা (বাংলাদেশ সময় মধ্যরাতে রিসেট হওয়া ৩০টি প্রশ্ন/দিন) ও ঐচ্ছিক অ্যাকাউন্ট ইতিহাস পরিচালনা করে।',
                'Firebase Authentication (Google Sign In or email and password) is needed on the website to ask more questions each day and to translate answers online, and is optional in the Android app for online mode. It prevents abuse, manages the daily limit (30 queries per day, resetting at midnight Bangladesh time, UTC+6), and supports optional account history.'
              )}
            </p>
            <p>
              {t(
                'সেশন টোকেন ওয়েবসাইটে ব্রাউজারের IndexedDB (বিকল্প হিসেবে localStorage/sessionStorage) এবং অ্যান্ড্রয়েড অ্যাপে Android Keystore এনক্রিপ্টেড স্টোরেজে (flutter_secure_storage) সংরক্ষিত থাকে।',
                'Session tokens are stored in browser IndexedDB on the website (with localStorage/sessionStorage fallback) and in Android Keystore backed encrypted storage (flutter_secure_storage) on Android.'
              )}
            </p>
          </section>

          {/* Section 2 */}
          <section className="p-5 sm:p-6 rounded-2xl border border-border-light bg-surface-cardLight space-y-2.5">
            <h2 className="text-base font-bold text-primary-light flex items-center gap-2">
              <Database className="h-4 w-4 text-accent-light shrink-0" />
              <span>
                {t(
                  '২. আপনার ডিভাইসে স্থানীয় সংরক্ষণ (ওয়েবসাইট)',
                  '2. Local Device Storage on the Website'
                )}
              </span>
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                {t(
                  'কথোপকথন ও পছন্দসমূহ: /ask-এর সর্বশেষ ৩০টি পর্যন্ত আলোচনা, ভাষা, সংখ্যা পদ্ধতি এবং ক্লাউড ইতিহাস টগল আপনার ব্রাউজারের localStorage-এ সংরক্ষিত থাকে।',
                  'Conversations & preferences: up to 30 recent /ask threads, your language, numeral preference, and cloud history setting are stored locally in browser localStorage.'
                )}
              </li>
              <li>
                {t(
                  'খসড়া ও A4 PDF: Draft Studio (/drafts)-এ লেখা আপনার নাম, ফোন নম্বর, ঠিকানা ও ঘটনার বিবরণ কেবল ব্রাউজারের অস্থায়ী মেমোরিতে থাকে (পেজ রিফ্রেশ বা বন্ধ করলে মুছে যায়) এবং A4 PDF সরাসরি আপনার ডিভাইসেই তৈরি হয়। /ask থেকে খসড়ায় তথ্য স্থানান্তরের জন্য সাময়িকভাবে sessionStorage ব্যবহৃত হয়। খসড়া কখনোই ক্লাউডে বা Cloudflare D1-এ সংরক্ষিত হয় না।',
                  'Drafts & A4 PDFs: personal details entered in Draft Studio (/drafts) live only in temporary browser memory (cleared when you refresh or close the tab), and A4 PDFs are rendered locally on your device. Moving a draft handoff from /ask to /drafts briefly uses sessionStorage. Drafts are never stored in Cloudflare D1.'
                )}
              </li>
              <li>
                {t(
                  'প্রমাণের ছবি: /drafts-এ রসিদ, স্ক্রিনশট বা পণ্যের ছবি যোগ করলে তা আপনার ডিভাইসেই ছোট করে নতুন JPEG ছবি বানানো হয়, এতে ছবির ভেতরের লোকেশন ও ক্যামেরার তথ্য বাদ পড়ে। তবে ছবিতে যা দেখা যায় (নাম, ফোন নম্বর, ঠিকানা) তা থেকে যায়। ছবি, ছবির নাম ও লেনদেন নম্বর আমাদের সার্ভারে যায় না, ব্রাউজারের স্টোরেজেও রাখা হয় না। পেজ রিফ্রেশ বা বন্ধ করলে মুছে যায়। ডাউনলোড করা PDF আপনার ডিভাইসে থাকে, সেটি কাকে দেবেন তা আপনিই ঠিক করেন।',
                  'Evidence photos: when you add a receipt, screenshot or product photo in /drafts, your device makes a smaller new JPEG of it, which leaves out the location and camera details stored in the original file. Whatever can be seen in the photo (names, phone numbers, addresses) stays visible. Photos, their labels and transaction IDs are never sent to our servers or kept in browser storage, and are cleared when you refresh or close the page. The PDF you download stays on your device, and you decide who gets it.'
                )}
              </li>
              <li>
                {t(
                  'লগইন ছাড়া প্রশ্ন করলে: দিনে কয়টি প্রশ্ন হলো তা গুনতে আপনার ব্রাউজারে একটি এলোমেলো নম্বর রাখা হয় (mylaws_device_id)। একই নম্বর একটি সুরক্ষিত কুকিতেও (mylaws_did) সর্বোচ্চ ১ বছর থাকে, যা কোনো পাতার কোড পড়তে পারে না। এতে আপনার নাম, ফোনের তথ্য বা অবস্থান থাকে না। ব্রাউজারের কুকি ও সাইট ডেটা মুছলে নম্বরটিও মুছে যায়। লগইনের অপেক্ষায় থাকা প্রশ্ন শুধু ওই ট্যাবেই থাকে।',
                  'Asking without signing in: to count the questions asked each day, a random number is kept in your browser (mylaws_device_id). The same number is kept for up to 1 year in a protected cookie (mylaws_did) that page code cannot read. It holds no name, phone details or location. Clearing cookies and site data in your browser removes it. A question waiting for you to sign in stays in that tab only.'
                )}
              </li>
              <li>
                {t(
                  'সার্ভিস ওয়ার্কার ক্যাশ: অফলাইন শেল ক্যাশ কেবল ন্যূনতম অফলাইন পেজ ও আইকন রাখে; কখনোই কোনো এপিআই উত্তর বা ব্যক্তিগত তথ্য ক্যাশ করে না।',
                  'Service Worker cache: caches only the minimal offline fallback page and app icon; it never caches API responses, legal answers, or personal data.'
                )}
              </li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="p-5 sm:p-6 rounded-2xl border border-border-light bg-surface-cardLight space-y-2.5">
            <h2 className="text-base font-bold text-primary-light flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-accent-light shrink-0" />
              <span>
                {t(
                  '৩. অ্যান্ড্রয়েড অ্যাপের গোপনীয়তা ও অফলাইন আর্কিটেকচার',
                  '3. Android App Privacy & Offline Architecture'
                )}
              </span>
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                {t(
                  'অফলাইনে পূর্ণ সক্ষমতা: অ্যাপের ভেতরেই ' + CORPUS.provisionsBn + 'টি যাচাইকৃত ধারা, অফলাইন আইনি ভাণ্ডার এবং ১৩টি খসড়া টেমপ্লেট (জিডি, শ্রম, ভোক্তা ও সনদ/এনআইডি সংশোধনসহ) যুক্ত আছে। গেস্ট বা অফলাইন মোডে কোনো সার্ভারে ডেটা না পাঠিয়েই সবকিছু ডিভাইসে চলে।',
                  'Full offline capability: the app bundles ' + CORPUS.provisionsEn + ' verified provisions, an offline legal answer bank, and 13 draft templates (including GD, labour, consumer, and certificate or NID corrections). In Guest or Offline mode, browsing, Q&A, and PDF export run entirely on device with zero network calls.'
                )}
              </li>
              <li>
                {t(
                  'স্থানীয় সংরক্ষণ ও ব্যাকআপ সুরক্ষা: সংরক্ষিত কথোপকথন, খসড়া ও সেটিংস ডিভাইসের স্থানীয় স্টোরেজে (SharedPreferences) থাকে। Android Auto Backup (allowBackup="false") বন্ধ রাখা হয়েছে, তাই আপনার আইনি তথ্য স্বয়ংক্রিয়ভাবে Google Drive-এ আপলোড হয় না।',
                  'Local storage & backup protection: saved conversations, saved drafts, and settings are stored locally on your phone (SharedPreferences). Android Auto Backup is disabled (allowBackup="false"), so local conversations and drafts are never auto backed up to Google Drive.'
                )}
              </li>
              <li>
                {t(
                  'ন্যূনতম অনুমতি: অ্যাপটি ইন্টারনেট ব্যবহার করে। যে সংস্করণে মুখে কথা বলা যায়, সেখানে এজেন্টের “কথা বলুন” বা চ্যাটের মাইক চাপলে তবেই মাইকের অনুমতি চায়; না দিলেও লিখে সব করা যায়। লোকেশন, ক্যামেরা, কন্টাক্ট বা বাহ্যিক স্টোরেজের অনুমতি অ্যাপটি চায় না।',
                  'Minimal permissions: the app uses the internet. In versions where you can speak, it asks for the microphone only when you press “Talk now” in Agent Mode or the microphone in Chat; without it you can do everything in writing. It does not ask for location, camera, contacts, or external storage.'
                )}
              </li>
              <li>
                {t(
                  'ঐচ্ছিক অনলাইন মোড ও আগের সংস্করণের অন-ডিভাইস এআই মডেল: আপনি সাইন ইন করে অনলাইন মোড চালু করলে অ্যাপটি mylaws-bd.vercel.app এপিআই (উত্তর, অনুবাদ, অফিস তালিকা ও অ্যাকাউন্ট সিঙ্ক) এবং Firebase Auth-এর সাথে যোগাযোগ করে। সংস্করণ ১.২.৬ থেকে অ্যাপে কোনো অন-ডিভাইস এআই মডেল নেই। ১.২.৫ বা তার আগের যেসব সংস্করণে এই সুবিধা ছিল, সেখানে আপনি নিজে ডাউনলোড বাটনে চাপ দিলে Gemma 4 E2B (~২.৫৯ জিবি) অন-ডিভাইস এআই মডেল সরাসরি Hugging Face (huggingface.co) থেকে HTTPS ও SHA-256 যাচাইসহ আপনার ফোনে ডাউনলোড হয় এবং এরপর সম্পূর্ণ অফলাইনে চলে।',
                  'Optional online mode & on device AI model in earlier versions: if you sign in and enable online mode, the app contacts the MyLaws API (answers, translation, office directory, and account sync) and Firebase Auth. From version 1.2.6 the app has no on-device AI model. In versions up to 1.2.5 that offered local AI, tapping Download fetches the optional Gemma 4 E2B model (~2.59 GB) directly from Hugging Face (huggingface.co) over HTTPS with SHA-256 verification, after which inference runs fully offline on your phone.'
                )}
              </li>
            </ul>
          </section>

          {/* Section 4 */}
          <section className="p-5 sm:p-6 rounded-2xl border border-border-light bg-surface-cardLight space-y-2.5">
            <h2 className="text-base font-bold text-primary-light flex items-center gap-2">
              <Server className="h-4 w-4 text-accent-light shrink-0" />
              <span>
                {t(
                  '৪. অনলাইন এআই প্রসেসিং ও ক্লাউড ডেটা (Cloudflare D1)',
                  '4. Online AI Processing & Cloud Storage (Cloudflare D1)'
                )}
              </span>
            </h2>
            <p>
              {t(
                'অনলাইনে প্রশ্ন করলে আমাদের সার্ভার প্রথমে যাচাইকৃত বাংলাদেশ কোড থেকে প্রাসঙ্গিক ধারাগুলো খুঁজে বের করে। এরপর আপনার প্রশ্ন, প্রয়োজনে সাম্প্রতিক সর্বোচ্চ ৪টি পূর্ববর্তী বার্তা এবং প্রাপ্ত আইনি ধারাগুলো কনফিগারকৃত এআই প্রদানকারীর কাছে পাঠানো হয় (Meta AI, এবং ব্যাকআপ হিসেবে Google Gemini, Groq বা OpenRouter)। উত্তরের যথার্থতা যাচাইয়ের জন্য একই প্রক্রিয়ায় একটি দ্বিতীয় যাচাই ধাপ এবং অনলাইন অনুবাদের ক্ষেত্রে প্রদর্শিত উত্তরের লেখা পাঠানো হতে পারে।',
                'When you ask a question online, our server first retrieves matching provisions from the verified Bangladesh Code. Your question, up to 4 recent conversation turns for context, and the retrieved statutes are sent to our configured AI providers (Meta AI, with Google Gemini, Groq, and OpenRouter failover). A second verification pass may check the generated answer against the cited statutes, and online translation sends the on screen answer text through the same provider chain.'
              )}
            </p>
            <p>
              {t(
                'এআই প্রদানকারীর কাছে কখনোই আপনার ব্যক্তিগত পরিচয় (Firebase UID, ইমেইল, নাম বা আইপি ঠিকানা) পাঠানো হয় না। সার্ভার লগও স্বয়ংক্রিয়ভাবে মুক্ত লেখা ও ব্যক্তিগত তথ্য মুছে ফেলে এবং রেট লিমিটিংয়ে হ্যাশ করা কী ব্যবহৃত হয়।',
                'Your personal identity (Firebase UID, email, display name, and IP address) is never sent to AI providers. Server logs automatically redact free text and never log user IDs, IPs, questions, or answers, and rate limiting uses salted SHA-256 hashes.'
              )}
            </p>
            <p>
              {t(
                'এজেন্টের নিয়মটা একটু আলাদা। শুধু লিখলে আপনার লেখা চ্যাটের মতোই আমাদের সার্ভার হয়ে উপরের এআই প্রদানকারীদের কাছে যায়; আমরা তা জমা রাখি না। মুখে কথা বললে, আর সেই কল চলার সময় লিখলেও, আপনার কণ্ঠ ও লেখা আপনার ব্রাউজার বা অ্যাপ থেকে সরাসরি Google-এ (Gemini) যায়, তাই Google আপনার আইপি ঠিকানাও দেখতে পায় এবং অপব্যবহার ঠেকাতে নিজের নিয়মে কিছুদিন তথ্য রাখতে পারে। আইন খোঁজার জন্য সমস্যার ছোট একটা বর্ণনা আমাদের সার্ভারে আসে; আমরা তা জমা রাখি না, আপনার কণ্ঠ বা কথাও না। কেস ফাইল থাকে শুধু আপনার ওই ব্রাউজার ট্যাবে; অ্যাপে তা অ্যাপ বন্ধ করলেই মুছে যায়। আপনি চাপ দিলে তবেই মাইক চালু হয়।',
                'Agent Mode works a little differently. If you only write, your words go through our server to the AI providers named above, as in Chat, and we do not store them. If you talk, or write during a call, your voice and words go straight from your browser or the app to Google (Gemini), so Google also sees your IP address and may keep data for a time under its own rules to stop misuse. A short description of the problem comes to our server to search the law; we do not store it, or your voice or your talk. The case file stays only in that browser tab; in the app it is gone when you close the app. The microphone turns on only when you press the button.'
              )}
            </p>
            <p>
              {t(
                'চ্যাটে মাইক চেপে মুখে বলে লিখলে নিয়মটা এ রকম। অ্যাপে আপনার কণ্ঠ ফোনের ভেতরেই লেখায় বদলে যায়, কোথাও পাঠানো হয় না; এর জন্য প্রথমবার ভাষার ফাইল Hugging Face (huggingface.co) থেকে নামে। ওয়েবসাইটে বলার সাথে সাথে লেখা দেখাতে আপনার কণ্ঠ ব্রাউজার থেকে সরাসরি Google-এ (Gemini) যায়, শুধু লেখায় বদলানোর জন্য; তাই Google আপনার আইপি ঠিকানাও দেখতে পায়। সেই লাইন কাজ না করলে রেকর্ডিংটা আমাদের সার্ভার হয়ে Google-এ যায়। আমরা কণ্ঠ বা লেখা জমা রাখি না, লগেও লিখি না, আর Google-কে আপনার নাম বা অ্যাকাউন্ট জানাই না; তবে Google নিজের নিয়মে কিছুদিন তথ্য রাখতে পারে এবং সেবার ধরন অনুযায়ী তাদের পণ্য উন্নত করতে ব্যবহার করতে পারে। লেখাটা আপনার চ্যাট বক্সে আসে, আপনি পাঠালে তবেই প্রশ্ন হিসেবে যায়।',
                'Speaking to type in Chat works like this. In the app, your voice is turned into words on the phone itself and is not sent anywhere; the first time, the language files are downloaded from Hugging Face (huggingface.co). On the website, to show the words as you speak, your voice goes straight from your browser to Google (Gemini), only to be turned into words, so Google also sees your IP address. If that line does not work, the recording goes through our server to Google. We do not store or log your voice or the words, and we do not tell Google your name or account; Google may keep data for a time under its own rules and, depending on the type of service, use it to improve its products. The words appear in your chat box and become a question only when you send them.'
              )}
            </p>
            <p>
              {t(
                'এজেন্টকে চিঠি বা নোটিশের ছবি দিলে আপনার ডিভাইস আগে সেটার ছোট একটা নতুন JPEG ছবি বানায়, তাতে লোকেশন ও ক্যামেরার তথ্য থাকে না। আপনি পাঠানোর বোতামে চাপ দিলে তবেই ছবিটা আমাদের সার্ভার হয়ে Meta-র এআই সেবায় যায়, শুধু লেখাটা পড়ার জন্য। কাগজে যা দেখা যায় (নাম, ঠিকানা, ফোন নম্বর), তা ছবির সাথে যায়। আমরা ছবি বা লেখা জমা রাখি না, লগেও লিখি না; Meta নিজের নিয়মে কিছুদিন তথ্য রাখতে পারে। পড়া লেখা থেকে পরিচয়পত্র ও ব্যাংক হিসাবের মতো লম্বা নম্বর বাদ দেওয়ার চেষ্টা করি। তারপর আপনি লেখাটা দেখে ঠিক করেন, আর রাজি হলে তা আপনার অন্য কথার মতোই এজেন্টের এআই সেবায় যায়। ছবিটা ব্রাউজার বা অ্যাপেও জমা থাকে না; পড়া লেখাটা থাকে শুধু ওই ট্যাবে, আর অ্যাপে তা অ্যাপ বন্ধ করলেই মুছে যায়। পরিচয়পত্র, পাসপোর্ট বা ব্যাংক কার্ডের ছবি দেবেন না।',
                'When you give the agent a photo of a letter or notice, your device first makes a smaller new JPEG of it, without the location and camera details. Only when you press the send button does the photo go through our server to Meta’s AI service, just to read the words. Whatever can be seen on the paper (names, addresses, phone numbers) goes with it. We do not store or log the photo or its words; Meta may keep data for a time under its own rules. We try to remove long numbers, such as ID and bank account numbers, from the words that were read. You then check and correct the words, and if you agree they go to the agent’s AI services like the rest of what you say. The photo is not kept in your browser or the app either; the words stay only in that tab, and in the app they are gone when you close it. Please do not send photos of an ID card, passport or bank card.'
              )}
            </p>
            <p>
              {t(
                'লগইন ছাড়া প্রশ্ন করলে সার্ভার দুটি গণনা রাখে: একটি আপনার ডিভাইসের, আরেকটি আপনার ইন্টারনেট ঠিকানার (আইপি)। ডিভাইসের গণনা দিনের প্রশ্নের সীমার জন্য; আইপির গণনার সীমা অনেক বেশি, শুধু অপব্যবহার ঠেকাতে। আসল নম্বর বা আইপি ঠিকানা রাখা হয় না; সেগুলো থেকে তৈরি একটি সংকেত (হ্যাশ) রাখা হয়, সাথে শেষ ব্যবহারের তারিখ ও প্রশ্নের সংখ্যা। প্রতিদিন রাত ১২টায় গণনা নতুন করে শুরু হয়। আপনার প্রশ্ন বা উত্তর এই হিসাবে থাকে না।',
                'When you ask without signing in, the server keeps two counts: one for your device and one for your internet (IP) address. The device count is for the daily question limit; the address count has a much higher limit and only stops abuse. The number itself and the IP address are not stored. A code made from them (a salted hash) is stored with the last date used and the number of questions. Counting starts again every midnight. Your question and answer are not part of this record.'
              )}
            </p>
            <p>
              {t(
                'সাইন ইন করা ব্যবহারকারীর জন্য Cloudflare D1-এ দুটি অংশ থাকে: (ক) প্রোফাইল ও দৈনিক কোটা রেকর্ড (UID, ইমেইল, নাম, দৈনিক/মোট প্রশ্নের সংখ্যা), এবং (খ) অ্যাকাউন্ট ইতিহাস (ওয়েবসাইট ও অ্যান্ড্রয়েড অ্যাপ ১.২.৭+-এ ডিফল্টভাবে বন্ধ, কেবল আপনি চালু করলে: আপনার প্রশ্ন ও উত্তরের সংক্ষিপ্ত অংশ; অ্যাপ ১.২.৬ ও তার আগের সংস্করণে এটি ডিফল্টভাবে চালু ছিল)। সাধারণ সম্ভাষণ বা সক্ষমতা-সংক্রান্ত প্রশ্ন কোটায় গোনা হয় না এবং সংরক্ষিতও হয় না। অনুগ্রহ করে প্রশ্নে সংবেদনশীল এনআইডি নম্বর, পাসওয়ার্ড বা ব্যাংক পিন দেবেন না।',
                'For signed in users, Cloudflare D1 stores: (a) your profile and quota record (Firebase UID, email, display name, provider, and daily or total query counts), and (b) your account history (off by default on the website and Android app 1.2.7+, saved only if you turn it on: your question up to 2,000 characters and a short answer snippet up to 1,000 characters; app versions 1.2.6 and earlier had it on by default). Greetings and capability questions are neither counted nor saved. Please avoid entering sensitive NID numbers, passwords, or banking PINs in prompts.'
              )}
            </p>
          </section>

          {/* Section 5 */}
          <section className="p-5 sm:p-6 rounded-2xl border border-border-light bg-surface-cardLight space-y-3">
            <h2 className="text-base font-bold text-primary-light flex items-center gap-2">
              <Trash2 className="h-4 w-4 text-accent-light shrink-0" />
              <span>
                {t(
                  '৫. তথ্য সংরক্ষণের সময়সীমা, ক্লাউড টগল ও মুছে ফেলার অধিকার',
                  '5. Retention, Cloud History Toggle & Deletion Rights'
                )}
              </span>
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                {t(
                  '৯০ দিনে স্বয়ংক্রিয় মোছা: Cloudflare D1-এ সংরক্ষিত প্রশ্ন ও উত্তরের সংক্ষিপ্ত অংশ ৯০ দিন পূর্ণ হলে প্রতিদিনের স্বয়ংক্রিয় জবের মাধ্যমে স্থায়ীভাবে মুছে যায়।',
                  '90 day automatic purge: saved questions and answer snippets in Cloudflare D1 are permanently deleted by a daily scheduled job once they reach 90 days.'
                )}
              </li>
              <li>
                {t(
                  'ইতিহাস বন্ধ রাখলে: নিচের টগল বন্ধ রাখলে প্রশ্ন কেবল দৈনিক সীমার জন্য গোনা হয়; কোনো প্রশ্ন বা উত্তর Cloudflare D1-এ সংরক্ষিত হয় না।',
                  'Turning history off: with the toggle below switched off, online questions are only counted toward your daily quota; neither the question nor the answer snippet is stored in Cloudflare D1.'
                )}
              </li>
              <li>
                {t(
                  'তাৎক্ষণিক মোছা: ওয়েবসাইটের /ask ইতিহাস প্যানেল থেকে "Purge All" ব্যবহার করলে আপনার স্থানীয় কথোপকথন ও ক্লাউডে সংরক্ষিত সব প্রশ্ন স্থায়ীভাবে মুছে যায়। শেয়ার্ড বা পাবলিক কম্পিউটারে কাজ শেষে সাইন আউট করুন এবং প্রাইভেট ব্রাউজিং ব্যবহার করুন।',
                  'Immediate history deletion: from the /ask History drawer on the website, "Purge All" permanently wipes your local saved conversations and all cloud saved queries. On shared or public computers, also sign out or use private browsing.'
                )}
              </li>
              <li>
                {t(
                  'সম্পূর্ণ অ্যাকাউন্ট মোছা: নিচের বাটন থেকে বা অ্যান্ড্রয়েড অ্যাপের Settings থেকে অ্যাকাউন্ট মুছলে Cloudflare D1-এর সব প্রশ্ন, কোটা/প্রোফাইল রেকর্ড এবং Firebase অ্যাকাউন্ট সঙ্গে সঙ্গে মুছে যায়। নিরাপত্তার কারণে Firebase নতুন করে লগইন চাইলে D1-এর তথ্য সঙ্গে সঙ্গেই মুছে যায় এবং পুনরায় লগইন করে অ্যাকাউন্ট মোছা সম্পন্ন করা যায়।',
                  'Full account deletion: deleting your account below, or from Android app Settings, removes all saved queries, your profile and quota record from Cloudflare D1, and your Firebase login immediately. If Firebase requires a recent sign in for security, your D1 data is still deleted right away and signing in again completes login removal.'
                )}
              </li>
            </ul>

            <label className="flex items-start gap-3 p-3.5 rounded-xl border border-border-light bg-bg-light cursor-pointer">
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
                <span className="block text-xs text-secondary-light mt-0.5">
                  {t(
                    'ডিফল্টভাবে বন্ধ। চালু করলে এই ব্রাউজার থেকে করা নতুন প্রশ্ন আপনার অ্যাকাউন্টে (Cloudflare D1) রাখা হয় এবং ৯০ দিন পর মুছে যায়। অ্যান্ড্রয়েড অ্যাপ (১.২.৭+)-এও ডিফল্টভাবে প্রশ্ন ফোনেই থাকে এবং কেবল আপনি Settings বা Saved Conversations থেকে চালু করলে ক্লাউডে রাখা হয় (১.২.৬ ও তার আগের সংস্করণে এটি ডিফল্টভাবে চালু ছিল)।',
                    'Off by default. When on, new questions asked from this browser are kept in your account (Cloudflare D1) and deleted after 90 days. On the Android app (1.2.7+), questions are also saved on your phone by default and cloud history is kept only if you turn it on in Settings or Saved Conversations (versions 1.2.6 and earlier had it on by default).'
                  )}
                </span>
              </span>
            </label>

            <DeleteAccountPanel />
          </section>

          {/* Section 6: Zero tracking & contact */}
          <section className="p-5 sm:p-6 rounded-2xl border border-border-light bg-surface-cardLight space-y-2">
            <h2 className="text-base font-bold text-primary-light flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-accent-light shrink-0" />
              <span>
                {t(
                  '৬. ট্র্যাকিং, ফন্ট ও নিরাপত্তা সুরক্ষা',
                  '6. Zero Analytics, Self Hosted Fonts & Security'
                )}
              </span>
            </h2>
            <p>
              {t(
                'MyLaws ওয়েবসাইট ও অ্যান্ড্রয়েড অ্যাপে কোনো বিজ্ঞাপন নেটওয়ার্ক, অ্যানালিটিক্স বা ব্যবহারকারীর আচরণ ট্র্যাকিং নেই। ওয়েবসাইটের ফন্টগুলো সার্ভার থেকেই পরিবেশন করা হয় এবং ব্রাউজারে ক্যামেরা ও লোকেশন নীতিগতভাবে বন্ধ রাখা হয়; মাইক্রোফোন চালু হয় শুধু আপনি মাইকের বোতাম চাপলে। আবেদনে বা এজেন্টকে ছবি দিতে আপনার ফোনের নিজের ক্যামেরা অ্যাপ বা গ্যালারি খোলে; ওয়েবসাইট শুধু আপনার বেছে দেওয়া ছবিটিই পায়। আরও জানতে ',
                'Neither the MyLaws website nor the Android app uses ad networks, analytics SDKs, or behavioral tracking. Website fonts are self hosted at build time, and browser camera and geolocation permissions are disabled by security policy; the microphone turns on only when you press its button. Adding a photo to a draft, or giving one to the agent, opens your phone\'s own camera app or gallery, and the website receives only the photos you choose. You can also review our '
              )}
              <Link href="/sources" className="text-accent-light font-semibold underline underline-offset-2">
                {t('আইন ও বিষয়', 'Laws & Topics')}
              </Link>
              {t(' দেখতে পারেন।', '.')}
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
