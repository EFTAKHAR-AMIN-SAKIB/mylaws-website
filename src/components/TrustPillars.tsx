'use client';

/**
 * "Answers grounded in law. Data that stays with you."
 * Two claims, each shown instead of described:
 *   - the section of the Act as it is written, and the MyLaws answer drawn from the same words
 *   - what stays on the device and what an account keeps, with a copy of the real "account history" switch
 * What this section says about privacy must match src/app/privacy/page.tsx. Account history is off by default on
 * the website and Android app 1.2.7+ (versions 1.2.6 and earlier had it on by default).
 */
import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Check, FileText, FolderOpen, MessageSquare, Smartphone, UserRound } from 'lucide-react';
import { useApp } from '@/components/AppContext';
import { CORPUS } from '@/data/corpusStats';

type T = (bn: string, en: string) => string;

function useInView<E extends Element>(threshold: number) {
  const ref = useRef<E | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setInView(true);
        io.disconnect();
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, inView };
}

/** Penal Code s.379 word for word (corpus id penal-379; the Act is in English), then the plain answer. */
function LawExhibit({ t }: { t: T }) {
  const { ref, inView } = useInView<HTMLDivElement>(0.6);
  return (
    <div ref={ref} className={`tr-panel tr-law ${inView ? 'is-read' : ''}`}>
      <figure className="tr-statute">
        <figcaption>
          <span>{t('দণ্ডবিধি, ১৮৬০', 'The Penal Code, 1860')}</span>
          <span>{t('মূল আইন', 'Original text')}</span>
        </figcaption>
        <blockquote lang="en">
          <b>379.</b> Whoever commits theft shall be punished with imprisonment of either description for a term which may extend to{' '}
          <mark>three years, or with fine, or with both.</mark>
        </blockquote>
      </figure>
      <div className="tr-answer">
        <p className="tr-answer-by">{t('MyLaws-এর উত্তর', 'MyLaws answers')}</p>
        <p className="tr-answer-text">
          {t('চুরির শাস্তি ', 'Theft can mean up to ')}
          <u>{t('সর্বোচ্চ ৩ বছরের জেল, জরিমানা, অথবা দুটোই।', '3 years in prison, a fine, or both.')}</u>
        </p>
        <p className="tr-answer-source">{t('উৎস: দণ্ডবিধি, ধারা ৩৭৯', 'Source: Penal Code, section 379')}</p>
      </div>
    </div>
  );
}

/** What is kept where. The switch only changes this drawing; the real one is on /privacy. */
function PrivacyExhibit({ t }: { t: T }) {
  const [kept, setKept] = useState(false);
  const local = [
    { icon: MessageSquare, label: t('আপনার কথোপকথন', 'Your conversations') },
    { icon: FolderOpen, label: t('কেস ফাইল', 'Your case file') },
    { icon: FileText, label: t('দরখাস্ত ও প্রমাণের ছবি', 'Drafts and evidence photos') },
  ];
  return (
    <div className="tr-panel tr-privacy">
      <div className="tr-places">
        <div className="tr-place tr-place-device">
          <p className="tr-place-name">
            <Smartphone className="h-5 w-5" aria-hidden="true" />
            {t('আপনার ডিভাইস', 'Your device')}
          </p>
          <ul>
            {local.map(({ icon: Icon, label }) => (
              <li key={label}>
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>
        <div className="tr-place tr-place-account" data-kept={kept} aria-live="polite">
          <p className="tr-place-name">
            <UserRound className="h-5 w-5" aria-hidden="true" />
            {t('আপনার অ্যাকাউন্ট', 'Your account')}
          </p>
          <p className="tr-place-note">
            {kept
              ? t('নতুন প্রশ্ন ও উত্তরের ছোট অংশ। ৯০ দিন পর মুছে যায়।', 'New questions and a short part of each answer. Deleted after 90 days.')
              : t('কোনো প্রশ্ন বা উত্তর রাখা হয় না।', 'No questions or answers are kept.')}
          </p>
        </div>
      </div>
      <button type="button" role="switch" aria-checked={kept} onClick={() => setKept((v) => !v)} className="tr-switch-row">
        <span>
          <b>{t('অ্যাকাউন্টে ইতিহাস রাখুন', 'Keep history in my account')}</b>
          <small>{kept ? t('চালু। যেকোনো সময় বন্ধ করা যায়।', 'On. Turn it off any time.') : t('ডিফল্টভাবে ফোনে বা ব্রাউজারেই থাকে; আপনি চালু করলেই ক্লাউডে যায় (অ্যাপ ১.২.৬ ও আগে চালু ছিল)।', 'Saved on your phone or browser by default. Cloud history only if you turn it on (app 1.2.6 and earlier had it on).')}</small>
        </span>
        <span className="tr-switch" aria-hidden="true" />
      </button>
    </div>
  );
}

export function TrustPillars() {
  const { t } = useApp();

  const claims = [
    {
      id: 'law',
      exhibit: <LawExhibit t={t} />,
      title: t('আগে আইন খোঁজে, তারপর উত্তর দেয়', 'It reads the law before it answers'),
      body: t(
        'MyLaws আগে বাংলাদেশ কোড থেকে আপনার সমস্যার সাথে মেলে এমন ধারা খুঁজে বের করে, তারপর সেই লেখা ধরে সহজ ভাষায় উত্তর দেয়।',
        'MyLaws first finds the sections of the Bangladesh Code that match your problem, then answers from that text in plain words.'
      ),
      facts: [
        t(`${CORPUS.actsBn}টি আইনের ${CORPUS.provisionsBn}টি ধারা থেকে খোঁজে`, `Searches ${CORPUS.provisionsEn} sections from ${CORPUS.actsEn} Acts`),
        t('উৎসে নেই এমন ধারা নম্বর বা সংখ্যা থাকলে সেই উত্তর বাতিল হয়', 'Rejects an answer if a section number or figure is not in its sources'),
        t('মূল ধারাটা খুলে নিজেই মিলিয়ে দেখতে পারেন', 'Lets you open the section and check it yourself'),
      ],
      link: { href: '/sources', label: t('আইনগুলো দেখুন', 'Browse the laws') },
    },
    {
      id: 'privacy',
      exhibit: <PrivacyExhibit t={t} />,
      title: t('আপনার ইতিহাস থাকে আপনার ডিভাইসেই', 'Your history stays on your device'),
      body: t(
        'ওয়েবসাইট ও অ্যান্ড্রয়েড অ্যাপ (১.২.৭+)-এ কথোপকথন ডিফল্টভাবে আপনার ডিভাইসেই থাকে। আপনি নিজে চালু করলেই কেবল ক্লাউড ইতিহাসে রাখা হয় (১.২.৬ ও আগের অ্যাপে এটি ডিফল্টভাবে চালু ছিল)।',
        'On the website and Android app (1.2.7+), conversations are saved on your device by default. Cloud history is kept only if you turn it on (app versions 1.2.6 and earlier had it on by default).'
      ),
      facts: [
        t('দরখাস্ত ও প্রমাণের ছবি আমাদের সার্ভারে রাখা হয় না', 'Drafts and evidence photos are never stored on our servers'),
        t(
          'উত্তর তৈরির জন্য প্রশ্নটা আমাদের সার্ভার ও এআই সেবায় যায়, আপনার নাম বা ইমেইল ছাড়া',
          'To answer, your question goes to our server and an AI service, without your name or email'
        ),
        t('যখন খুশি পুরো ইতিহাস মুছে ফেলতে পারেন', 'You can delete your whole history whenever you want'),
      ],
      link: { href: '/privacy', label: t('প্রাইভেসি নীতি পড়ুন', 'Read the privacy policy') },
    },
  ];

  return (
    <section id="trust" aria-labelledby="trust-title" className="border-b border-border-light/80 bg-white py-10 sm:py-16 lg:py-20 scroll-mt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="tr-head">
          <h2 id="trust-title" className="home-title">
            <span className="block">{t('উত্তর আসে আইন থেকে।', 'Answers grounded in law.')}</span>{' '}
            <span className="block">{t('তথ্য থাকে আপনার কাছে।', 'Data that stays with you.')}</span>
          </h2>
          <p className="home-lead hidden sm:block">
            {t(
              'এআই নিয়ে মানুষের বড় দুই চিন্তা: বানানো উত্তর, আর ব্যক্তিগত তথ্য। MyLaws দুটোর কথা ভেবেই তৈরি।',
              'People worry about two things with AI: made-up answers and lost privacy. MyLaws is built around both.'
            )}
          </p>
        </div>

        <div className="tr-claims">
          {claims.map((claim) => (
            <article key={claim.id} className="tr-claim" aria-labelledby={`trust-${claim.id}`}>
              {claim.exhibit}
              <div className="tr-say">
                <h3 id={`trust-${claim.id}`}>{claim.title}</h3>
                <p className="hidden sm:block">{claim.body}</p>
              </div>
              <ul className="tr-facts">
                {claim.facts.map((fact) => (
                  <li key={fact}>
                    <Check className="h-[18px] w-[18px]" aria-hidden="true" />
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>
              <p>
                <Link href={claim.link.href} className="home-link tap-target">
                  {claim.link.label}
                </Link>
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
