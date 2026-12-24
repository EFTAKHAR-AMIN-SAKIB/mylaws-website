'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/components/AppContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { LAW_LINKS } from '@/data/legalHelp';
import { Phone, Scale, Building, ShieldCheck, Handshake, AlertTriangle, ArrowRight, BookOpen } from 'lucide-react';

/**
 * Legal help page. MyLaws does not list individual lawyers: it cannot check an advocate's enrolment,
 * chamber or phone number, and a wrong listing sends people to the wrong person. This page only gives
 * routes that are checked: the national legal aid helpline, the legal aid office in every district judge
 * court (Legal Aid Services Act, 2000, ss. 9, 16, 20, 21B in the corpus), and how to check a private
 * lawyer yourself.
 */

export default function LawyersPage() {
  const { t } = useApp();

  const card =
    'rounded-2xl border border-[#DDD3C1] dark:border-[#38312B] bg-white dark:bg-[#201C19] p-5 sm:p-6 max-sm:shadow-none shadow-2xs space-y-3 [&_h2_svg]:shrink-0';
  const h2 = 'font-display text-lg sm:text-xl font-bold text-[#231F1C] dark:text-[#F1EDE1] flex items-center gap-2';
  const body = 'font-hind text-base text-[#5A534A] dark:text-[#B5ADA3] leading-relaxed';

  return (
    <div className="min-h-screen bg-[#FAF7F0] dark:bg-[#181513] text-[#231F1C] dark:text-[#E8E2D5] flex flex-col">
      <Header />

      <main className="flex-1 pb-20 sm:pb-24">
        <section className="border-b border-[#DDD3C1] dark:border-[#38312B] bg-[#F4EFE3]/90 dark:bg-[#201C19]/90 py-6 sm:py-10 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl space-y-2">
            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#231F1C] dark:text-[#F1EDE1]">
              {t('আইনজীবী বা আইনি সাহায্য দরকার?', 'Need a lawyer or legal help?')}
            </h1>
            <p className={body}>
              {t(
                'টাকা না থাকলেও সরকারিভাবে ফ্রি আইনজীবী পেতে পারেন। নিচে সহজ ধাপে বলা আছে কোথায় যাবেন। আমরা কোনো আইনজীবীর নাম বা নম্বর দিই না, কারণ সেগুলো আমরা নিজে যাচাই করতে পারি না।',
                "You can get a free government lawyer even if you can't pay. Here is where to go, step by step. We don't list individual lawyers, because we can't check their details ourselves."
              )}
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-4">
          <div className="rounded-2xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/30 p-4 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
            <p className="font-hind text-sm text-red-800 dark:text-red-200">
              {t('বিপদে থাকলে এখনই ৯৯৯ নম্বরে কল করুন।', 'If you are in danger right now, call 999.')}
            </p>
          </div>

          <ol className="relative space-y-4 sm:space-y-5 sm:pl-16" aria-label={t('ধাপসমূহ', 'Steps')}>
            <span aria-hidden="true" className="hidden sm:block absolute left-[27px] top-6 bottom-6 w-[3px] rounded-full bg-gradient-to-b from-[#825A23] via-[#B8860B] to-[#D3C7B5]" />
          <li className="relative">
            <span aria-hidden="true" className="hidden sm:flex absolute -left-16 top-4 h-14 w-14 items-center justify-center rounded-full bg-[#825A23] text-white font-display text-2xl font-bold shadow-md ring-4 ring-[#FBF9F5]">{t('১', '1')}</span>
          <section className={`${card} sm:border-l-4 sm:border-l-[#825A23]`}>
            <p className="font-cinzel text-[11px] font-bold uppercase tracking-widest text-[#825A23]">{t('ধাপ ১ · সবচেয়ে দ্রুত', 'Step 1 · Fastest')}</p>
            <h2 className={h2}>
              <Phone className="h-5 w-5 text-[#825A23]" />
              {t('আগে ১৬৬৯৯ নম্বরে ফোন করুন', 'Call 16699 first')}
            </h2>
            <p className={body}>
              {t(
                'এটা সরকারি জাতীয় আইনগত সহায়তার হেল্পলাইন, টোল-ফ্রি। আপনার সমস্যা বলুন; তারা পরামর্শ দেবে এবং আপনার জেলার লিগ্যাল এইড অফিসে পাঠিয়ে দেবে।',
                "It's the government's national legal aid helpline, and it's toll-free. Tell them your problem; they'll advise you and point you to your district's legal aid office."
              )}
            </p>
            <a
              href="tel:16699"
              className="inline-flex max-sm:flex max-sm:min-h-[48px] items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#825A23] text-white text-sm font-anek font-bold hover:bg-[#6E4B1C] transition-colors"
            >
              <Phone className="h-4 w-4" />
              {t('১৬৬৯৯ নম্বরে কল করুন', 'Call 16699')}
            </a>
          </section>
          </li>

          <li className="relative">
            <span aria-hidden="true" className="hidden sm:flex absolute -left-16 top-4 h-14 w-14 items-center justify-center rounded-full bg-[#9A6F32] text-white font-display text-2xl font-bold shadow-md ring-4 ring-[#FBF9F5]">{t('২', '2')}</span>
          <section className={`${card} sm:border-l-4 sm:border-l-[#9A6F32]`}>
            <p className="font-cinzel text-[11px] font-bold uppercase tracking-widest text-[#7A5524]">{t('ধাপ ২ · সরাসরি সাহায্য', 'Step 2 · In person')}</p>
            <h2 className={h2}>
              <Building className="h-5 w-5 text-[#825A23]" />
              {t('জেলা জজ আদালতের লিগ্যাল এইড অফিস', 'The legal aid office at your district judge court')}
            </h2>
            <p className={body}>
              {t(
                'প্রত্যেক জেলায় জেলা জজ আদালতে একটি লিগ্যাল এইড অফিস আছে। সেখানে সরাসরি গিয়ে বা অনলাইনে আবেদন করা যায়। অসচ্ছল হলে তারা সরকারি খরচে প্যানেল আইনজীবী দেয়। দরিদ্র মানুষ, দুস্থ নারী, প্রতিবন্ধী ব্যক্তি, বিনা বিচারে আটক ব্যক্তিসহ অনেকে এই সুবিধা পান।',
                'Every district has a legal aid office at the district judge court. You can apply there in person or online. If you can\'t afford a lawyer, they assign a panel lawyer at government cost. Poor people, destitute women, people with disabilities and people held without trial are among those who qualify.'
              )}
            </p>
            <p className={body}>
              {t(
                'পারিবারিক বিরোধ, ভরণপোষণ, দেনমোহর, বাড়িভাড়ার মতো কিছু ক্ষেত্রে মামলা করার আগে এই অফিসে মধ্যস্থতার আবেদন করতে হয়।',
                'For some disputes, such as family matters, maintenance, dower and house rent, you first apply for mediation at this office before going to court.'
              )}
            </p>
          </section>
          </li>

          <li className="relative">
            <span aria-hidden="true" className="hidden sm:flex absolute -left-16 top-4 h-14 w-14 items-center justify-center rounded-full bg-[#5C3F17] text-white font-display text-2xl font-bold shadow-md ring-4 ring-[#FBF9F5]">{t('৩', '3')}</span>
          <section className={`${card} sm:border-l-4 sm:border-l-[#5C3F17]`}>
            <p className="font-cinzel text-[11px] font-bold uppercase tracking-widest text-[#5C3F17]">{t('ধাপ ৩ · নিজে আইনজীবী নিলে', 'Step 3 · If you hire privately')}</p>
            <h2 className={h2}>
              <ShieldCheck className="h-5 w-5 text-[#825A23]" />
              {t('নিজে আইনজীবী ঠিক করলে যাচাই করে নিন', 'Hiring a private lawyer? Check first')}
            </h2>
            <ul className={`${body} list-disc pl-5 space-y-1.5`}>
              <li>
                {t(
                  'আপনার জেলার আইনজীবী সমিতিতে (জেলা জজ আদালতের বার) গিয়ে আইনজীবীর খোঁজ নিন।',
                  'Ask at your district bar association, at the district judge court.'
                )}
              </li>
              <li>
                {t(
                  'আইনজীবীর বার কাউন্সিলের সনদ বা সদস্য নম্বর দেখতে চান। আসল আইনজীবী দেখাতে আপত্তি করবেন না।',
                  'Ask to see their Bar Council enrolment certificate or membership number. A real advocate will not mind.'
                )}
              </li>
              <li>
                {t(
                  'ফি কত, কী কী কাজ তার মধ্যে পড়ে, লিখিত রসিদ নিন। দালালের মাধ্যমে যাবেন না।',
                  'Agree the fee and what it covers, and get a written receipt. Avoid middlemen (dalals).'
                )}
              </li>
            </ul>
          </section>
          </li>
          </ol>

          <section className={card}>
            <h2 className={h2}>
              <BookOpen className="h-5 w-5 text-[#825A23]" />
              {t('আইনে কী আছে', 'What the law says')}
            </h2>
            <p className={body}>
              {t('আইনগত সহায়তা প্রদান আইন, ২০০০ — সরকারি পাঠসহ:', 'Legal Aid Services Act, 2000, with the official text:')}
            </p>
            <ul className="space-y-1.5">
              {LAW_LINKS.map((l) => (
                <li key={l.id}>
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-hind text-sm text-[#825A23] font-semibold hover:underline"
                  >
                    <Scale className="h-3.5 w-3.5" />
                    {t(l.bn, l.en)}
                    <ArrowRight className="h-3 w-3" />
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section className={card}>
            <h2 className={h2}>
              <Handshake className="h-5 w-5 text-[#825A23]" />
              {t('আগে নিজের অবস্থাটা বুঝে নিন', 'Understand your situation first')}
            </h2>
            <p className={body}>
              {t(
                'আইনজীবীর কাছে যাওয়ার আগে আপনার সমস্যাটা আমাদের জিজ্ঞেস করে দেখুন। কোন আইন প্রযোজ্য আর কী কাগজ লাগবে জানা থাকলে সময় ও খরচ দুটোই বাঁচে।',
                'Before you see a lawyer, ask us about your problem. Knowing which law applies and which papers you need saves time and money.'
              )}
            </p>
            <Link
              href="/ask"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#9A6F32]/40 text-sm font-anek font-bold text-[#825A23] hover:bg-[#825A23] hover:text-white transition-colors"
            >
              {t('প্রশ্ন করুন', 'Ask a question')}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
