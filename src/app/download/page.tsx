'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useApp } from '@/components/AppContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

import {
  applicationPageContent,
  MilestoneStatus,
} from '@/data/applicationContent';
import {
  Sparkles,
  ArrowRight,
  ArrowDown,
  ChevronDown,
  CheckCircle2,
  Clock,
  Activity,
  FileText,
  ShieldCheck,
  HardDrive,
  MessageSquare,
  HelpCircle,
  Info,
  Download,
  Cpu,
  Layers,
  Copy,
  Check,
  BookOpen,
} from 'lucide-react';
import { CORPUS } from '@/data/corpusStats';

function GooglePlayMark({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="#4285F4"
        d="M3.609 1.814L13.792 12 3.61 22.186a1.99 1.99 0 0 1-.61-1.434V3.248c0-.55.224-1.064.609-1.434z"
      />
      <path
        fill="#34A853"
        d="M17.206 8.586L13.792 12l3.414 3.414 3.854-2.185c.78-.443.78-1.584 0-2.027l-3.854-2.616z"
      />
      <path
        fill="#FBBC04"
        d="M13.792 12L3.609 1.814c.49-.33 1.132-.396 1.71-.069l11.887 6.841L13.792 12z"
      />
      <path
        fill="#EA4335"
        d="M13.792 12l3.414 3.414-11.887 6.841c-.578.327-1.22.261-1.71-.069L13.792 12z"
      />
    </svg>
  );
}

export default function ApplicationPage() {
  const { lang, t } = useApp();
  const content = applicationPageContent;
  const progressPercent = content.progress.estimatedPercentage;
  const apk = content.experimentalRelease.manifest;
  const apkFileName = (apk.apkUrl || '').split('/').pop() || 'MyLaws.apk';
  const apkSizeMb = apk.fileSizeBytes ? (apk.fileSizeBytes / (1024 * 1024)).toFixed(1) : null;
  const bnDigits = (s: string) => s.replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
  const sizeLabel = apkSizeMb ? t(`${bnDigits(apkSizeMb)} এমবি`, `${apkSizeMb} MB`) : '';
  const isDebugSigned = apk.signing === 'debug';
  const isDirectDownload = apk.distribution !== 'play_store';
  const [copiedChecksum, setCopiedChecksum] = React.useState(false);

  // "About this build" is open on wide screens and folded on phones, where it is several screens long.
  // A link to it (the SHA-256 check) always opens it.
  const buildDetailsRef = React.useRef<HTMLDetailsElement>(null);
  React.useEffect(() => {
    const el = buildDetailsRef.current;
    if (el && window.location.hash !== '#about-build' && window.matchMedia('(max-width: 639px)').matches) el.open = false;
  }, []);
  const openBuildDetails = () => {
    if (buildDetailsRef.current) buildDetailsRef.current.open = true;
  };

  const handleCopyChecksum = () => {
    const checksum = content.experimentalRelease.manifest.sha256Checksum || '';
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(checksum).then(() => {
        setCopiedChecksum(true);
        setTimeout(() => setCopiedChecksum(false), 2200);
      }).catch(() => {
        fallbackCopy(checksum);
      });
    } else {
      fallbackCopy(checksum);
    }
  };

  const fallbackCopy = (text: string) => {
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-9999px';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopiedChecksum(true);
      setTimeout(() => setCopiedChecksum(false), 2200);
    } catch {
      // ignore
    }
  };

  const getStatusBadge = (status: MilestoneStatus) => {
    switch (status) {
      case 'ready':
        return {
          label: t('সম্পন্ন', 'Ready'),
          className:
            'bg-emerald-800/10 text-emerald-900 border-emerald-800/25',
          icon: CheckCircle2,
        };
      case 'in_progress':
        return {
          label: t('কাজ চলছে', 'In progress'),
          className:
            'bg-amber-800/15 text-amber-950 border-amber-800/30 font-semibold',
          icon: Activity,
        };
      case 'testing':
        return {
          label: t('পরীক্ষা চলছে', 'Testing'),
          className:
            'bg-blue-800/10 text-blue-950 border-blue-800/25 font-semibold',
          icon: Clock,
        };
      case 'planned':
      default:
        return {
          label: t('পরিকল্পিত', 'Planned'),
          className:
            'bg-secondary-light/10 text-secondary-light border-secondary-light/25',
          icon: Clock,
        };
    }
  };

  const getBenefitIcon = (iconName: string) => {
    switch (iconName) {
      case 'MessageSquare':
        return MessageSquare;
      case 'ShieldCheck':
        return ShieldCheck;
      case 'FileText':
        return FileText;
      case 'Cpu':
        return Cpu;
      case 'HardDrive':
      default:
        return HardDrive;
    }
  };

  const formatFriendlyDate = (dateStr: string | null) => {
    if (!dateStr) return null;
    const [year, month, day] = dateStr.split('-');
    if (lang === 'bn') {
      const bnMonths: Record<string, string> = {
        '01': 'জানুয়ারি',
        '02': 'ফেব্রুয়ারি',
        '03': 'মার্চ',
        '04': 'এপ্রিল',
        '05': 'মে',
        '06': 'জুন',
        '07': 'জুলাই',
        '08': 'আগস্ট',
        '09': 'সেপ্টেম্বর',
        '10': 'অক্টোবর',
        '11': 'নভেম্বর',
        '12': 'ডিসেম্বর',
      };
      return bnDigits(`${parseInt(day, 10)} ${bnMonths[month] || month}, ${year}`);
    }
    const enDate = new Date(`${dateStr}T00:00:00`);
    return enDate.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg-light text-primary-light transition-colors bg-parchment-grid">
      <Header />

      <main className="flex-1 pt-5 pb-10 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full space-y-12 sm:space-y-20">
        
        {/* ========================================================================= */}
        {/* SECTION 1: CENTERPIECE BETA APK DOWNLOAD & PLAY STORE COMING SOON HERO    */}
        {/* ========================================================================= */}
        <section aria-labelledby="hero-heading" className="relative max-w-4xl mx-auto space-y-6 pt-4 sm:pt-6 text-center">

          {/* Main Headline & Intro */}
          <div className="space-y-4 max-w-[680px] mx-auto">
            <h1
              id="hero-heading"
              className={`font-anek font-bold text-4xl sm:text-5xl tracking-tight leading-tight text-balance ${
                lang === 'bn'
                  ? 'text-primary-light'
                  : 'bg-gradient-to-r from-[#000000] to-[#574D42] bg-clip-text text-transparent pb-1'
              }`}
            >
              {lang === 'bn' ? 'মাই লজ অ্যান্ড্রয়েড অ্যাপ' : 'MyLaws for Android'}
            </h1>

            <p className="font-hind text-base sm:text-lg text-secondary-light leading-relaxed text-pretty">
              {lang === 'bn' ? content.meta.descriptionBn : content.meta.descriptionEn}
            </p>
          </div>

          {/* ========================================================================= */}
          {/* CENTERPIECE TWO-TRACK DOWNLOAD CARD                                       */}
          {/* ========================================================================= */}
          <div className="rounded-3xl border border-[#DDD3C1] bg-surface-cardLight p-4 sm:p-8 shadow-[0_14px_40px_-14px_rgba(22,20,18,0.10),0_2px_6px_rgba(22,20,18,0.04)] text-left space-y-5 sm:space-y-6">

            {/* App Identity Header Row */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 sm:pb-6 border-b border-border-light/80">
              <div className="hidden sm:flex items-center gap-4 min-w-0">
                <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl bg-[#FAF7F1] border border-[#D8CBB5] shadow-sm p-2 flex items-center justify-center shrink-0">
                  <Image
                    src="/images/logo-icon.png"
                    alt="MyLaws logo"
                    width={48}
                    height={48}
                    className="h-full w-full object-contain"
                    priority
                  />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <h2 className="font-anek text-xl sm:text-2xl font-bold text-primary-light leading-snug">
                    {t('মাই লজ অ্যান্ড্রয়েড অ্যাপ', 'MyLaws for Android')}
                  </h2>
                  <p className="font-hind text-sm text-secondary-light">
                    {t('বাংলাদেশ আইনি সহকারী · অফলাইন ও অনলাইন', 'Bangladesh legal assistant · Offline and online')}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <span
                  data-testid="apk-channel-badge"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F4EFE4] border border-[#D8C7A6] px-3 py-1 text-xs font-semibold font-mono text-[#5C4319]"
                >
                  <span className="h-2 w-2 rounded-full bg-[#2F7A4B] shrink-0" aria-hidden="true" />
                  <span>
                    {isDebugSigned
                      ? t(`প্রিভিউ v${bnDigits(apk.version)} · ডিবাগ স্বাক্ষরিত`, `Preview v${apk.version} · Debug signed`)
                      : isDirectDownload
                        ? t(`বেটা v${bnDigits(apk.version)} · রিলিজ স্বাক্ষরিত`, `Beta v${apk.version} · Release signed`)
                        : `v${apk.version}`}
                  </span>
                </span>
                <span className="rounded-full bg-[#FBF9F5] border border-border-light px-3 py-1 text-xs font-medium text-secondary-light font-hind">
                  {t('অ্যান্ড্রয়েড ৮.০+ · বিনামূল্যে', 'Android 8.0+ · Free')}
                </span>
              </div>
            </div>

            {/* Two-Track Release Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {/* Left Track: Available Now (Beta Direct APK) */}
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#D4C3A3] bg-[#FAF7F1] p-4 sm:p-6">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#245B38] font-hind">
                    <span className="h-2 w-2 rounded-full bg-[#2F7A4B] shrink-0" aria-hidden="true" />
                    <span>{t('এখনই পাওয়া যাচ্ছে · বেটা এপিকে', 'Available now · Beta APK')}</span>
                  </div>
                  <h3 className="font-anek text-lg font-bold text-primary-light">
                    {t('বেটা সংস্করণ ডাউনলোড করুন', 'Download the beta build')}
                  </h3>
                  <p className="font-hind text-sm text-secondary-light leading-relaxed text-pretty">
                    {t(
                      'সরাসরি এপিকে ডাউনলোড করে এখনই অফলাইন আইন খোঁজা, করণীয় চেকলিস্ট এবং অনলাইন আইনি সহায়তা ব্যবহার করুন।',
                      'Get early access to the offline law library, guided checklists, and online answers through our direct APK build.'
                    )}
                  </p>
                </div>

                <div className="space-y-3 pt-1">
                  <a
                    href={apk.apkUrl || '#'}
                    download={apkFileName}
                    data-testid="apk-download"
                    className="group w-full flex flex-wrap sm:flex-nowrap items-center justify-center sm:justify-between gap-x-2 gap-y-1 rounded-xl bg-[#161412] hover:bg-[#2C2722] active:scale-[0.98] text-[#FBF9F5] px-3.5 sm:px-4 py-3 text-sm font-semibold transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light cursor-pointer"
                    title={isDebugSigned ? t('প্রিভিউ এপিকে ডাউনলোড করুন', 'Download the preview APK') : t('বেটা এপিকে ডাউনলোড করুন', 'Download Beta APK')}
                  >
                    <span className="inline-flex items-center gap-2 whitespace-nowrap">
                      <Download className="h-4 w-4 text-[#E8CF9C] group-hover:translate-y-0.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] shrink-0" />
                      <span>
                        {isDebugSigned
                          ? t('প্রিভিউ এপিকে ডাউনলোড করুন', 'Download the preview APK')
                          : t('বেটা এপিকে ডাউনলোড করুন', 'Download Beta APK')}
                      </span>
                    </span>
                    {sizeLabel && (
                      <span className="rounded-md bg-white/10 px-2 py-0.5 text-xs font-mono text-[#FBF9F5] shrink-0 whitespace-nowrap">
                        {sizeLabel}
                      </span>
                    )}
                  </a>

                  <div className="flex items-center justify-between gap-2 text-xs font-hind text-secondary-light">
                    <span>{t('সরাসরি .apk · বিনামূল্যে', 'Direct .apk · Free')}</span>
                    <a
                      href="#about-build"
                      onClick={openBuildDetails}
                      className="inline-flex items-center gap-1 font-semibold text-accent-light hover:underline whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light rounded"
                    >
                      <span>{t('SHA-256 যাচাই', 'Verify SHA-256')}</span>
                      <ArrowDown className="h-3 w-3 shrink-0" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Right Track: Coming Soon (Google Play Store) */}
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border-light bg-surface-cardLight p-4 sm:p-6">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-accent-light font-hind">
                    <Clock className="h-3.5 w-3.5 shrink-0" />
                    <span>{t('শীঘ্রই আসছে · চূড়ান্ত সংস্করণ', 'Coming soon · Final version')}</span>
                  </div>
                  <h3 className="font-anek text-lg font-bold text-primary-light">
                    {t('গুগল প্লে স্টোর', 'Google Play Store')}
                  </h3>
                  <p className="font-hind text-sm text-secondary-light leading-relaxed text-pretty">
                    {t(
                      'চূড়ান্ত পরিমার্জন ও পরীক্ষা শেষে অটো আপডেটসহ সম্পূর্ণ সংস্করণটি গুগল প্লে স্টোরে প্রকাশ করা হবে।',
                      'We are completing final polish and testing before launching the full version on Google Play with automatic updates.'
                    )}
                  </p>
                </div>

                <div className="space-y-3 pt-1">
                  <div
                    role="status"
                    aria-label={t('গুগল প্লে স্টোরে শীঘ্রই আসছে', 'Coming soon on Google Play')}
                    className="hidden sm:flex items-center justify-between gap-3 w-full px-4 py-2.5 rounded-xl border border-dashed border-[#D3C7B5] bg-[#FAF8F5] select-none"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <GooglePlayMark className="h-6 w-6 shrink-0" />
                      <div className="min-w-0 leading-tight">
                        <span className="block text-xs font-hind text-secondary-light">
                          {t('শীঘ্রই আসছে', 'Coming soon on')}
                        </span>
                        <span className="block text-sm font-semibold text-primary-light font-anek">
                          {t('গুগল প্লে স্টোরে', 'Google Play')}
                        </span>
                      </div>
                    </div>
                    <span className="rounded-full bg-[#F4EFE4] border border-[#D8C7A6] px-2.5 py-0.5 text-xs font-semibold text-[#5C4319] shrink-0">
                      {t('শীঘ্রই', 'Soon')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs font-hind text-secondary-light">
                    <span>{t('ইনস্টল ছাড়া ব্যবহার করতে চান?', 'Prefer no install?')}</span>
                    <Link
                      href="/ask"
                      className="inline-flex items-center gap-1 font-semibold text-accent-light hover:underline whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light rounded"
                    >
                      <span>{t('ওয়েব সহকারী', 'Try Web Assistant')}</span>
                      <ArrowRight className="h-3 w-3 shrink-0" />
                    </Link>
                  </div>
                </div>
              </div>

            </div>

            {/* Calm Editorial Release & Upgrade Notice */}
            {(isDebugSigned || isDirectDownload) && (
              <div
                data-testid="apk-preview-notice"
                className="flex items-start gap-3 rounded-xl bg-[#FBF6EB] border border-[#E5D4B3] px-4 py-3 text-left"
              >
                <Info className="h-4 w-4 text-accent-light shrink-0 mt-0.5" />
                <p className="font-hind text-xs sm:text-sm text-[#4A3B22] leading-relaxed text-pretty">
                  {isDebugSigned
                    ? t(
                        'এটি পরীক্ষার জন্য প্রিভিউ বিল্ড, ডেভেলপমেন্ট (ডিবাগ) কী দিয়ে স্বাক্ষরিত। এটি প্লে স্টোর রিলিজ নয়। ইনস্টলের সময় অ্যান্ড্রয়েড ব্রাউজার থেকে ইনস্টলের অনুমতি চাইবে। শুধু এই পেজ থেকে ডাউনলোড করুন এবং নিচের SHA-256 মিলিয়ে নিন।',
                        'This is a preview build for testing, signed with a development (debug) key. It is not a Play Store release. Android will ask you to allow installs from your browser. Download it only from this page and compare the SHA-256 below.'
                      )
                    : t(
                        'এটি রিলিজ কী দিয়ে স্বাক্ষরিত সরাসরি ডাউনলোড বেটা বিল্ড (প্লে স্টোরে প্রকাশের আগে)। আপনার ফোনে আগে থেকে ১.২.০ বা পুরোনো ডিবাগ প্রিভিউ ইনস্টল করা থাকলে, নতুনটি ইনস্টল করার আগে আগেরটি Uninstall করে নিন। শুধু এই পেজ থেকে ডাউনলোড করুন এবং নিচের SHA-256 মিলিয়ে নিন।',
                        'This is a release-signed direct download beta build ahead of our Play Store release. If you previously installed an older 1.2.0 debug preview, uninstall it first before installing this update. Download only from this page and verify the SHA-256 below.'
                      )}
                </p>
              </div>
            )}

            {/* Included Capabilities Strip */}
            <div className="pt-4 border-t border-border-light/80 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-hind">
              <div className="flex items-center gap-2.5 text-secondary-light">
                <span className="h-8 w-8 rounded-lg bg-[#FAF7F1] border border-border-light flex items-center justify-center shrink-0">
                  <HardDrive className="h-4 w-4 text-accent-light" />
                </span>
                <span className="font-medium text-primary-light">
                  {t('অফলাইনে আইন খোঁজা', 'Offline law search')}
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-secondary-light">
                <span className="h-8 w-8 rounded-lg bg-[#FAF7F1] border border-border-light flex items-center justify-center shrink-0">
                  <BookOpen className="h-4 w-4 text-accent-light" />
                </span>
                <span className="font-medium text-primary-light">
                  {t(CORPUS.actsBn + 'টি আইন ও ' + CORPUS.provisionsBn + ' ধারা', CORPUS.actsEn + ' Acts & ' + CORPUS.provisionsEn + ' sections')}
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-secondary-light">
                <span className="h-8 w-8 rounded-lg bg-[#FAF7F1] border border-border-light flex items-center justify-center shrink-0">
                  <ShieldCheck className="h-4 w-4 text-accent-light" />
                </span>
                <span className="font-medium text-primary-light">
                  {t('উত্তর উৎস আইনের সাথে মেলানো', 'Answers checked against the law')}
                </span>
              </div>
            </div>

          </div>

          {/* Quick Install Helper (Collapsible & Refined) */}
          <details className="group max-w-4xl mx-auto rounded-2xl border border-[#DDD3C1] bg-surface-cardLight p-4 sm:p-5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] text-left shadow-xs">
            <summary className="flex items-center justify-between cursor-pointer list-none text-xs sm:text-sm font-semibold text-primary-light hover:text-accent-light transition-colors select-none">
              <span className="flex items-center gap-2.5">
                <HelpCircle className="h-4 w-4 text-accent-light shrink-0" />
                <span>{t('কীভাবে বেটা এপিকে ইনস্টল করবেন? (সহজ ৩ ধাপ)', 'How to install the beta APK? (3 simple steps)')}</span>
              </span>
              <ChevronDown className="h-4 w-4 text-secondary-light group-open:rotate-180 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] shrink-0" />
            </summary>
            <div className="pt-4 mt-4 border-t border-border-light/70 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm text-secondary-light font-hind">
              <div className="flex items-start gap-3">
                <span className="h-6 w-6 rounded-full bg-[#F4EFE4] border border-[#D8C7A6] text-[#5C4319] font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  {t('১', '1')}
                </span>
                <div className="space-y-1">
                  <span className="font-semibold text-primary-light block">
                    {t('ডাউনলোড', 'Download')}
                  </span>
                  <p className="text-xs leading-relaxed">
                    {t(
                      `উপরের বাটনে চাপলে বেটা এপিকে ফাইলটি${sizeLabel ? ` (${sizeLabel})` : ''} ডাউনলোড হবে।`,
                      `Tap the button above to download the beta APK${sizeLabel ? ` (${sizeLabel})` : ''}.`
                    )}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="h-6 w-6 rounded-full bg-[#F4EFE4] border border-[#D8C7A6] text-[#5C4319] font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  {t('২', '2')}
                </span>
                <div className="space-y-1">
                  <span className="font-semibold text-primary-light block">
                    {t('ফাইল খুলুন', 'Open file')}
                  </span>
                  <p className="text-xs leading-relaxed">
                    {t('নোটিফিকেশন বার বা Downloads ফোল্ডার থেকে ফাইলে চাপুন।', 'Open the APK from your notification bar or Downloads folder.')}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="h-6 w-6 rounded-full bg-[#F4EFE4] border border-[#D8C7A6] text-[#5C4319] font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  {t('৩', '3')}
                </span>
                <div className="space-y-1">
                  <span className="font-semibold text-primary-light block">
                    {t('ইনস্টল ও চালু করুন', 'Install and launch')}
                  </span>
                  <p className="text-xs leading-relaxed">
                    {t('ব্রাউজারের "Allow from this source" চালু করে Install চাপুন।', 'Allow installs from your browser if prompted, then launch MyLaws.')}
                  </p>
                </div>
              </div>
            </div>
          </details>

        </section>

        {/* ========================================================================= */}
        {/* SECTION 2: DEVELOPMENT PROGRESS - CONFIDENT 45% STATUS                   */}
        {/* ========================================================================= */}
        <section
          id="progress"
          aria-labelledby="progress-heading"
          className="scroll-mt-24 sm:p-8 sm:rounded-3xl sm:border border-border-light/90 sm:bg-surface-light sm:shadow-sm space-y-6 sm:space-y-8"
        >
          {/* Section Header */}
          <div className="space-y-2 border-b border-border-light/60 pb-6">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-light uppercase tracking-wider font-cinzel">
              <Layers className="h-3.5 w-3.5" />
              <span>{t('উন্নয়ন অগ্রগতি', 'Development Milestones')}</span>
            </div>
            <h2
              id="progress-heading"
              className="font-anek text-2xl sm:text-3xl font-extrabold text-primary-light"
            >
              {lang === 'bn'
                ? content.progress.headingBn
                : content.progress.headingEn}
            </h2>
            <p className="font-hind text-sm text-secondary-light leading-relaxed max-w-3xl">
              {lang === 'bn'
                ? content.progress.subheadingBn
                : content.progress.subheadingEn}
            </p>
          </div>

          {/* Progress Bar with Accessible Semantics */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4">
              <span className="text-xs sm:text-sm font-semibold text-primary-light font-hind">
                {t('সামগ্রিক উন্নয়ন অগ্রগতি', 'Overall development progress (Already Completed)')}
              </span>
              <span className="text-lg sm:text-2xl font-bold font-anek text-accent-light shrink-0">
                {lang === 'bn'
                  ? `ইতিমধ্যেই ${bnDigits(String(progressPercent))}% সম্পন্ন`
                  : `Already ${progressPercent}% Completed`}
              </span>
            </div>

            <div
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={
                lang === 'bn'
                  ? `অ্যান্ড্রয়েড অ্যাপের সামগ্রিক উন্নয়ন অগ্রগতি ইতিমধ্যেই ${progressPercent} শতাংশ সম্পন্ন`
                  : `Android app overall development progress: already ${progressPercent} percent completed`
              }
              className="h-3.5 w-full bg-border-light/50 rounded-full overflow-hidden p-0.5 border border-border-light/70 shadow-inner"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-accent-light via-accent-gold to-accent-light transition-all duration-700 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-secondary-light font-hind">
              <p className="font-medium text-primary-light/90">
                {lang === 'bn'
                  ? content.progress.estimateNoteBn
                  : content.progress.estimateNoteEn}
              </p>
              {content.progress.lastUpdated && (
                <p className="shrink-0 font-medium text-secondary-light">
                  {t('সর্বশেষ হালনাগাদ: ', 'Last updated: ')}
                  {formatFriendlyDate(content.progress.lastUpdated)}
                </p>
              )}
            </div>
          </div>

          {/* Latest Engineering Note */}
          {content.progress.latestUpdateNote && (
            <div className="hidden sm:block p-4 rounded-2xl bg-bg-light/70 border border-border-light/80 text-xs space-y-1.5 font-hind shadow-xs">
              <div className="flex items-center gap-1.5 font-bold text-accent-light">
                <Info className="h-3.5 w-3.5 shrink-0" />
                <span>{t('সাম্প্রতিক কাজের বিবরণ', 'Latest Engineering Update')}</span>
              </div>
              <p className="text-secondary-light leading-relaxed">
                {lang === 'bn'
                  ? content.progress.latestUpdateNote.bn
                  : content.progress.latestUpdateNote.en}
              </p>
            </div>
          )}

          {/* Milestone Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 sm:gap-4 max-sm:divide-y max-sm:divide-border-light">
            {content.progress.milestones.map((milestone) => {
              const badge = getStatusBadge(milestone.status);
              const BadgeIcon = badge.icon;
              return (
                <div
                  key={milestone.id}
                  className="py-3 sm:p-5 sm:rounded-2xl sm:bg-surface-cardLight sm:border border-border-light/80 sm:hover:border-accent-light/50 sm:hover:-translate-y-0.5 sm:hover:shadow-sm transition-all duration-300 space-y-3 sm:shadow-xs"
                >
                  <div className="flex items-center sm:items-start justify-between gap-2.5">
                    <h3 className="min-w-0 font-anek text-base font-bold text-primary-light">
                      {lang === 'bn' ? milestone.titleBn : milestone.titleEn}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border shrink-0 ${badge.className}`}
                    >
                      <BadgeIcon className="h-3 w-3" />
                      <span>{badge.label}</span>
                    </span>
                  </div>
                  <p className="hidden sm:block font-hind text-xs text-secondary-light leading-relaxed">
                    {lang === 'bn'
                      ? milestone.descriptionBn
                      : milestone.descriptionEn}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 3: WHAT PEOPLE WILL GAIN FROM THE APP                            */}
        {/* ========================================================================= */}
        <section aria-labelledby="benefits-heading" className="space-y-8">
          <div className="space-y-2 text-center max-w-2xl mx-auto">
            <h2
              id="benefits-heading"
              className="font-anek text-2xl sm:text-3xl font-extrabold text-primary-light"
            >
              {lang === 'bn'
                ? content.benefits.headingBn
                : content.benefits.headingEn}
            </h2>
            <p className="font-hind text-sm text-secondary-light leading-relaxed">
              {lang === 'bn'
                ? content.benefits.subheadingBn
                : content.benefits.subheadingEn}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5">
            {content.benefits.items.map((item) => {
              const IconComp = getBenefitIcon(item.iconName);
              return (
                <div
                  key={item.id}
                  className="p-4 sm:p-6 rounded-2xl bg-surface-cardLight sm:bg-surface-light border border-border-light/80 hover:border-accent-light/50 hover:-translate-y-1 hover:shadow-sm transition-all duration-300 space-y-1.5 sm:space-y-3.5 sm:shadow-xs"
                >
                  <div className="hidden sm:flex items-center justify-between">
                    <div className="h-10 w-10 rounded-xl bg-accent-light/10 border border-accent-light/20 flex items-center justify-center text-accent-light">
                      <IconComp className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-accent-light/10 text-accent-light border border-accent-light/20">
                      {lang === 'bn' ? item.badgeBn : item.badgeEn}
                    </span>
                  </div>

                  <h3 className="font-anek text-lg font-bold text-primary-light">
                    {lang === 'bn' ? item.titleBn : item.titleEn}
                  </h3>

                  <p className="font-hind text-xs sm:text-sm text-secondary-light leading-relaxed">
                    {lang === 'bn' ? item.descriptionBn : item.descriptionEn}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 4: FREQUENTLY ASKED QUESTIONS                                    */}
        {/* ========================================================================= */}
        <section aria-labelledby="faq-heading" className="space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-light uppercase tracking-wider font-cinzel">
              <HelpCircle className="h-3.5 w-3.5" />
              <span>{t('প্রশ্নোত্তর', 'FAQ')}</span>
            </div>
            <h2
              id="faq-heading"
              className="font-anek text-2xl sm:text-3xl font-extrabold text-primary-light"
            >
              {lang === 'bn' ? content.faqs.headingBn : content.faqs.headingEn}
            </h2>
          </div>

          <div className="space-y-3">
            {content.faqs.items.map((faq) => (
              <details
                key={faq.id}
                className="group rounded-2xl border border-border-light/80 bg-surface-light p-4 sm:p-5 transition-all open:bg-surface-cardLight"
              >
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-anek text-sm sm:text-base font-bold text-primary-light">
                  <span>
                    {lang === 'bn' ? faq.questionBn : faq.questionEn}
                  </span>
                  <ChevronDown className="h-4 w-4 text-secondary-light group-open:rotate-180 transition-transform shrink-0" />
                </summary>
                <div className="pt-3 border-t border-border-light/40 mt-3 font-hind text-xs sm:text-sm text-secondary-light leading-relaxed">
                  {lang === 'bn' ? faq.answerBn : faq.answerEn}
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 5: FINAL CTA BANNER (USE ONLINE ASSISTANT TODAY)                 */}
        {/* ========================================================================= */}
        <section
          aria-labelledby="cta-heading"
          className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-surface-light via-surface-cardLight to-surface-light border border-accent-light/30 shadow-md text-center space-y-5"
        >
          <div className="inline-flex items-center justify-center h-12 w-12 rounded-2xl bg-accent-light/15 text-accent-light mx-auto">
            <Sparkles className="h-6 w-6" />
          </div>

          <div className="space-y-2 max-w-xl mx-auto">
            <h2
              id="cta-heading"
              className="font-anek text-2xl sm:text-3xl font-extrabold text-primary-light"
            >
              {lang === 'bn'
                ? content.finalCta.headingBn
                : content.finalCta.headingEn}
            </h2>
            <p className="font-hind text-xs sm:text-sm text-secondary-light leading-relaxed">
              {lang === 'bn'
                ? content.finalCta.descriptionBn
                : content.finalCta.descriptionEn}
            </p>
          </div>

          <div className="pt-2">
            <Link
              href="/ask"
              className="bracket-btn inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-xs sm:text-sm font-bold tracking-wider"
            >
              <span>
                {lang === 'bn' ? content.finalCta.ctaBn : content.finalCta.ctaEn}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 6: THIS BUILD — what it is, what was checked, how to verify it    */}
        {/* ========================================================================= */}
        {content.experimentalRelease.enabled && (
          <section id="about-build" aria-labelledby="tech-details-heading" className="scroll-mt-24 pt-4">
            <details
              ref={buildDetailsRef}
              className="group border border-border-light/90 rounded-2xl sm:rounded-3xl bg-surface-light/80 p-5 sm:p-7 transition-all open:bg-surface-light open:shadow-sm"
              open
            >
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none select-none">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <div className="h-8 w-8 rounded-lg bg-[#FAF7F1] border border-[#D8CBB5] flex items-center justify-center shrink-0 p-1">
                    <Image
                      src="/images/logo-icon.png"
                      alt="MyLaws"
                      width={20}
                      height={20}
                      className="h-5 w-5 object-contain"
                    />
                  </div>
                  <span
                    id="tech-details-heading"
                    className="font-cinzel text-xs sm:text-sm font-bold uppercase tracking-wider text-primary-light group-hover:text-accent-light transition-colors"
                  >
                    {t('এই বিল্ড সম্পর্কে', 'About this build')}
                  </span>
                </div>
                <ChevronDown className="h-5 w-5 text-secondary-light group-open:rotate-180 transition-transform duration-200" />
              </summary>

              <div className="pt-6 mt-5 border-t border-border-light/70 space-y-6 text-xs font-hind">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Law pack */}
                  <div className="p-4 rounded-2xl bg-surface-cardLight border border-border-light/80 space-y-2 shadow-xs">
                    <span className="font-bold text-primary-light flex items-center gap-2 text-xs sm:text-sm">
                      <BookOpen className="h-4 w-4 text-accent-light shrink-0" />
                      <span>{t('আইনি তথ্যভাণ্ডার', 'Law pack')}</span>
                    </span>
                    <p className="text-secondary-light leading-relaxed text-xs">
                      {t(
                        'ওয়েবসাইটের একই তথ্যভাণ্ডার: ' + CORPUS.actsBn + 'টি আইনের ' + CORPUS.provisionsBn + 'টি বিধান, প্রতিটির সাথে bdlaws.minlaw.gov.bd-এর লিংক। অ্যাপের Downloads পাতায় সংস্করণ ও হ্যাশ দেখা যায়।',
                        'The same corpus as the website: ' + CORPUS.provisionsEn + ' provisions from ' + CORPUS.actsEn + ' Acts, each linked to bdlaws.minlaw.gov.bd. The Downloads screen in the app shows its version and hash.'
                      )}
                    </p>
                  </div>

                  {/* Offline / online */}
                  <div className="p-4 rounded-2xl bg-surface-cardLight border border-border-light/80 space-y-2 shadow-xs">
                    <span className="font-bold text-primary-light flex items-center gap-2 text-xs sm:text-sm">
                      <HardDrive className="h-4 w-4 text-accent-light shrink-0" />
                      <span>{t('অফলাইন ও অনলাইন', 'Offline and online')}</span>
                    </span>
                    <p className="text-secondary-light leading-relaxed text-xs">
                      {t(
                        'ইন্টারনেট ছাড়া: ফোনের তথ্যভাণ্ডার থেকে আইন খোঁজা, নির্দেশিকা ও চেকলিস্ট। অনলাইনে সাইন-ইন করলে: ওয়েবসাইটের একই সেবা থেকে উত্তর। চাইলে অ্যাপ থেকে একটি এআই মডেল (প্রায় ২.৬ জিবি, পরীক্ষামূলক) নামিয়ে নিতে পারেন; তখন সেটি ইন্টারনেট ছাড়াই ফোনে চলে।',
                        'Without internet: search, guidance and checklists from the law pack on the phone. Online and signed in: answers from the same service as the website. You can also download an optional AI model in the app (about 2.6 GB, a preview); it then runs on the phone without internet.'
                      )}
                    </p>
                  </div>

                  {/* Phones */}
                  <div className="p-4 rounded-2xl bg-surface-cardLight border border-border-light/80 space-y-2 shadow-xs">
                    <span className="font-bold text-primary-light flex items-center gap-2 text-xs sm:text-sm">
                      <Cpu className="h-4 w-4 text-accent-light shrink-0" />
                      <span>{t('ফোন', 'Phones')}</span>
                    </span>
                    <p className="text-secondary-light leading-relaxed text-xs">
                      {t('ন্যূনতম: অ্যান্ড্রয়েড ৮.০ (API ২৬)। কম র‍্যামের ফোনে এখনো মাপা হয়নি।', `Minimum: ${apk.minimumAndroidVersion}. ${apk.recommendedRam}.`)}
                    </p>
                    <p className="text-secondary-light leading-relaxed text-xs" data-testid="apk-tested-devices">
                      {apk.testedDevices.length === 0
                        ? t(
                            'এই বিল্ডটি এখনো কোনো বাস্তব ফোনে পরীক্ষা করা হয়নি; শুধু স্বয়ংক্রিয় পরীক্ষা চালানো হয়েছে।',
                            'This build has not yet been tried on a physical phone; only automated tests were run.'
                          )
                        : apk.testedDevices.join(' · ')}
                    </p>
                  </div>

                  {/* Privacy & checksum */}
                  <div className="p-4 rounded-2xl bg-surface-cardLight border border-border-light/80 space-y-2 shadow-xs">
                    <span className="font-bold text-primary-light flex items-center gap-2 text-xs sm:text-sm">
                      <ShieldCheck className="h-4 w-4 text-accent-light shrink-0" />
                      <span>{t('গোপনীয়তা ও চেকসাম', 'Privacy and checksum')}</span>
                    </span>
                    <p className="text-secondary-light leading-relaxed text-xs">
                      {t(
                        'অফলাইন ব্যবহার ফোনেই থাকে। অনলাইন প্রশ্ন উত্তর দেওয়ার জন্য আমাদের সার্ভারে যায় এবং আপনি বন্ধ না করলে ৯০ দিন অ্যাকাউন্টের ইতিহাসে থাকে।',
                        'Offline use stays on the phone. Online questions go to our server to be answered and stay in your account history for 90 days unless you turn that off.'
                      )}{' '}
                      <Link href="/privacy" className="underline hover:text-primary-light">
                        {t('গোপনীয়তা নীতি', 'Privacy policy')}
                      </Link>
                    </p>
                    {apk.sha256Checksum && (
                      <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-surface-light border border-border-light/70 font-mono text-xs text-primary-light">
                        <span className="break-all" data-testid="apk-sha256">
                          SHA-256: {apk.sha256Checksum}
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyChecksum}
                          aria-label={t('চেকসাম কপি করুন', 'Copy checksum')}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-cardLight hover:bg-border-light/40 border border-border-light text-secondary-light hover:text-primary-light transition-colors text-xs shrink-0 font-hind font-semibold"
                        >
                          {copiedChecksum ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-600" />
                              <span className="text-emerald-700">{t('কপি হয়েছে', 'Copied')}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3 text-accent-light" />
                              <span>{t('কপি', 'Copy')}</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Changes in this build */}
                <div className="p-4 sm:p-5 rounded-2xl bg-surface-cardLight border border-border-light/80 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-primary-light font-cinzel">
                    {t('এই বিল্ডে যা আছে (ইংরেজিতে)', 'In this build')}
                  </h3>
                  <ul className="list-disc pl-5 space-y-1 text-secondary-light">
                    {apk.changeLog.map((line: string, idx: number) => (
                      <li key={idx}>{line}</li>
                    ))}
                  </ul>
                </div>

                {/* Build metadata + download */}
                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-border-light/70">
                  <div className="space-y-0.5">
                    <p className="font-bold text-primary-light text-sm">
                      MyLaws v{apk.version} ({t('বিল্ড', 'build')} {apk.versionCode})
                    </p>
                    <p className="text-xs text-secondary-light">
                      {apk.releaseDate}
                      {sizeLabel ? ` · ${sizeLabel}` : ''} ·{' '}
                      {apk.signing === 'debug'
                        ? t('ডিবাগ-স্বাক্ষরিত প্রিভিউ, প্লে স্টোর রিলিজ নয়', 'debug-signed preview, not a Play Store release')
                        : t('রিলিজ-স্বাক্ষরিত', 'release-signed')}
                    </p>
                  </div>
                  <a
                    href={apk.apkUrl || '#'}
                    download={apkFileName}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-border-light bg-surface-cardLight hover:bg-bg-light hover:border-accent-light/50 text-secondary-light hover:text-primary-light text-xs font-bold transition-all shadow-xs"
                  >
                    <Download className="h-4 w-4 text-accent-light" />
                    <span>{isDebugSigned ? t('প্রিভিউ এপিকে ডাউনলোড করুন', 'Download the preview APK') : t('অ্যান্ড্রয়েড এপিকে ডাউনলোড করুন', 'Download Android APK')}</span>
                  </a>
                </div>
              </div>
            </details>
          </section>
        )}

      </main>

      <Footer />
    </div>
  );
}
