/**
 * MyLaws Application Page Configuration & Content Source
 *
 * This file is the single source of truth for the Application page (/download).
 * The team can update:
 *   - `estimatedPercentage`: Current development progress estimate (e.g. 45).
 * Say only what is true of the build offered for download: no device, RAM, speed or signing claim
 * that has not been measured or done.
 *   - `lastUpdated`: ISO date string of last verified content update (e.g. '2026-11-01').
 *   - `latestUpdateNote`: Short bilingual summary of recent engineering work.
 *   - `milestones`: Individual milestone statuses ('planned' | 'in_progress' | 'testing' | 'ready').
 *   - `experimentalPreviewEnabled`: Whether to offer the technical developer preview in a disclosure.
 */

import { androidReleaseManifest } from './manifest';
import type { AndroidReleaseManifest } from '@/types/contracts';
import { CORPUS } from './corpusStats';

export type MilestoneStatus = 'planned' | 'in_progress' | 'testing' | 'ready';

export interface MilestoneItem {
  id: string;
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  status: MilestoneStatus;
}

export interface BenefitItem {
  id: string;
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  badgeBn: string;
  badgeEn: string;
  iconName: 'MessageSquare' | 'ShieldCheck' | 'FileText' | 'HardDrive' | 'Cpu';
}

export interface FaqItem {
  id: string;
  questionBn: string;
  questionEn: string;
  answerBn: string;
  answerEn: string;
}

export interface ApplicationPageContent {
  meta: {
    statusPillBn: string;
    statusPillEn: string;
    headlineBn: string;
    headlineEn: string;
    descriptionBn: string;
    descriptionEn: string;
    availabilityNoteBn: string;
    availabilityNoteEn: string;
    primaryCtaBn: string;
    primaryCtaEn: string;
    secondaryCtaBn: string;
    secondaryCtaEn: string;
  };
  progress: {
    headingBn: string;
    headingEn: string;
    subheadingBn: string;
    subheadingEn: string;
    estimatedPercentage: number;
    estimateNoteBn: string;
    estimateNoteEn: string;
    lastUpdated: string | null;
    latestUpdateNote: {
      bn: string;
      en: string;
    } | null;
    milestones: MilestoneItem[];
  };
  preview: {
    badgeBn: string;
    badgeEn: string;
    captionBn: string;
    captionEn: string;
    sampleQueryBn: string;
    sampleQueryEn: string;
    sampleJurisdictionBn: string;
    sampleJurisdictionEn: string;
    sampleStatusPillBn: string;
    sampleStatusPillEn: string;
    sampleVerifiedBasisBn: string;
    sampleVerifiedBasisEn: string;
    sampleHeadingBn: string;
    sampleHeadingEn: string;
    sampleSummaryBn: string;
    sampleSummaryEn: string;
    sampleSteps: Array<{
      stepNumber: string;
      titleBn: string;
      titleEn: string;
      descBn: string;
      descEn: string;
      tagBn: string;
      tagEn: string;
    }>;
    sampleLimitationBn: string;
    sampleLimitationEn: string;
    sampleDraftCtaBn: string;
    sampleDraftCtaEn: string;
  };
  benefits: {
    headingBn: string;
    headingEn: string;
    subheadingBn: string;
    subheadingEn: string;
    items: BenefitItem[];
  };
  faqs: {
    headingBn: string;
    headingEn: string;
    items: FaqItem[];
  };
  finalCta: {
    headingBn: string;
    headingEn: string;
    descriptionBn: string;
    descriptionEn: string;
    ctaBn: string;
    ctaEn: string;
  };
  experimentalRelease: {
    enabled: boolean;
    manifest: AndroidReleaseManifest;
  };
}

export const applicationPageContent: ApplicationPageContent = {
  meta: {
    statusPillBn: 'অ্যান্ড্রয়েড অ্যাপ · বেটা সংস্করণ (প্লে স্টোরে আসছে)',
    statusPillEn: 'Android app · Beta build (Google Play coming soon)',
    headlineBn: 'আপনার আইনি অধিকার, এবার আপনার ফোনে।',
    headlineEn: 'Your legal rights, on your phone.',
    descriptionBn:
      'অ্যান্ড্রয়েডে অফলাইনেই ' + CORPUS.actsBn + 'টি আইন ও ' + CORPUS.provisionsBn + 'টি বিধান। গুগল প্লেতে চূড়ান্ত সংস্করণ আসার আগে আজই বেটা ব্যবহার করুন।',
    descriptionEn:
      CORPUS.actsEn + ' Acts and ' + CORPUS.provisionsEn + ' provisions offline on Android. Try the beta now while the final release prepares for Google Play.',
    availabilityNoteBn: 'ওয়েবসাইট চালু আছে। অ্যান্ড্রয়েড বেটা এখনই সরাসরি ডাউনলোড করা যায়, আর চূড়ান্ত সংস্করণ গুগল প্লে স্টোরে আসছে।',
    availabilityNoteEn: 'The website is live. The Android beta is available for direct download now, with the final version coming soon on Google Play.',
    primaryCtaBn: 'অনলাইন সহকারী ব্যবহার করুন',
    primaryCtaEn: 'Use Online Assistant',
    secondaryCtaBn: 'উন্নয়ন অগ্রগতি ও ফিচারসমূহ',
    secondaryCtaEn: 'Progress and features',
  },
  progress: {
    headingBn: 'অ্যাপটি এখন প্রিভিউ পর্যায়ে',
    headingEn: 'The app is in preview',
    subheadingBn:
      'লক্ষ্য: কম দামের ফোনে, দুর্বল নেটওয়ার্কেও যেন যে কেউ যাচাই করা আইনি তথ্য পান। কী তৈরি হয়েছে আর কী বাকি, নিচে সৎভাবে দেওয়া হলো।',
    subheadingEn:
      'The goal: anyone can get checked legal information on an everyday phone, even with a weak connection. Below is what is built and what is still left.',
    estimatedPercentage: 80,
    estimateNoteBn:
      'অফলাইন আইন খোঁজা ও নির্দেশিকা, অনলাইন উত্তর এবং খসড়া তৈরি কাজ করে। প্লে স্টোর রিলিজ, বাস্তব ফোনে পরীক্ষা এবং ফোনের ভেতরে এআই এখনো বাকি।',
    estimateNoteEn:
      'Offline search and guidance, online answers and drafts work. A Play Store release, testing on real phones, and AI that runs on the phone are still to do.',
    lastUpdated: '2026-12-21',
    latestUpdateNote: {
      bn: 'অ্যাপ এখন ওয়েবসাইটের একই সেবা ও একই আইনি তথ্যভাণ্ডার ব্যবহার করে (' + CORPUS.actsBn + 'টি আইন, ' + CORPUS.provisionsBn + 'টি বিধান)। সাইন-ইন নিরাপদ করা হয়েছে, এবং অ্যাকাউন্ট মুছলে সার্ভারের তথ্যও মুছে যায়।',
      en: 'The app now uses the same service and the same law corpus as the website (' + CORPUS.actsEn + ' Acts, ' + CORPUS.provisionsEn + ' provisions). Sign-in was made secure, and deleting your account also deletes your data on the server.',
    },
    milestones: [
      {
        id: 'offline_answers',
        titleBn: 'ইন্টারনেট ছাড়া আইন খোঁজা ও নির্দেশিকা',
        titleEn: 'Offline law search and guidance',
        descriptionBn: 'ফোনে থাকা ' + CORPUS.provisionsBn + 'টি বিধান থেকে উত্তর ও করণীয় চেকলিস্ট। স্বয়ংক্রিয় পরীক্ষায় যাচাই করা।',
        descriptionEn: 'Answers and checklists from the ' + CORPUS.provisionsEn + ' provisions on the phone. Checked by automated tests.',
        status: 'ready',
      },
      {
        id: 'online_answers',
        titleBn: 'সাইন-ইন করে অনলাইন উত্তর',
        titleEn: 'Online answers when signed in',
        descriptionBn: 'ওয়েবসাইটের একই সেবা থেকে উত্তর, প্রতিটি সংখ্যা উৎস আইনের সাথে মিলিয়ে দেখা হয়। বাস্তব ফোনে পরীক্ষা চলছে।',
        descriptionEn: 'Answers from the same service as the website, with every number checked against the cited law. Testing on real phones is still to do.',
        status: 'testing',
      },
      {
        id: 'checklists_drafts',
        titleBn: 'করণীয় চেকলিস্ট ও খসড়া',
        titleEn: 'Checklists and drafts',
        descriptionBn: 'আপনার দেওয়া তথ্য দিয়ে জিডি ও অভিযোগের খসড়া, ফোনেই সংরক্ষিত।',
        descriptionEn: 'GD and complaint drafts built from the facts you give, saved on the phone.',
        status: 'ready',
      },
      {
        id: 'low_ram_testing',
        titleBn: 'কম র‍্যামের ফোনে পরীক্ষা',
        titleEn: 'Testing on low-RAM phones',
        descriptionBn: 'আইনি তথ্য লোড করার কাজ মূল থ্রেডের বাইরে সরানো হয়েছে। ১–২ জিবি র‍্যামের ফোনে এখনো মাপা হয়নি।',
        descriptionEn: 'Loading the law pack was moved off the main thread. Not yet measured on 1–2 GB RAM phones.',
        status: 'in_progress',
      },
      {
        id: 'play_store',
        titleBn: 'প্লে স্টোর রিলিজ',
        titleEn: 'Play Store release',
        descriptionBn: 'চূড়ান্ত পরিমার্জন ও পরীক্ষা শেষে গুগল প্লে স্টোরে প্রকাশ করা হবে। শীঘ্রই আসছে।',
        descriptionEn: 'Final polish and testing before publishing on Google Play. Coming soon.',
        status: 'planned',
      },
    ],
  },
  preview: {
    badgeBn: 'অ্যান্ড্রয়েড অ্যাপ প্রিভিউ',
    badgeEn: 'Android app preview',
    captionBn: 'অ্যাপের একটি নমুনা উত্তর।',
    captionEn: 'A sample answer from the app.',
    sampleQueryBn: 'দুই মাস ধরে মালিক বেতন দিচ্ছে না। কী করতে পারি?',
    sampleQueryEn: 'My employer has not paid my wages for two months. What can I do?',
    sampleJurisdictionBn: 'নমুনা প্রশ্ন',
    sampleJurisdictionEn: 'Sample question',
    sampleStatusPillBn: 'উৎস আইনের সাথে মিলিয়ে দেখা হয়েছে',
    sampleStatusPillEn: 'Checked against the cited law',
    sampleVerifiedBasisBn: 'আইনি ভিত্তি: বাংলাদেশ শ্রম আইন, ২০০৬',
    sampleVerifiedBasisEn: 'Legal basis: Bangladesh Labour Act, 2006',
    sampleHeadingBn: 'বকেয়া মজুরির জন্য শ্রম পরিদর্শকের কাছে আপস বা শ্রম আদালতে আবেদন করা যায়।',
    sampleHeadingEn: 'For unpaid wages you can seek conciliation through the labour inspector or apply to the Labour Court.',
    sampleSummaryBn: 'ধারা ১২৩ অনুযায়ী মজুরিকাল শেষ হওয়ার ৭ কার্যদিবসের মধ্যে মজুরি দিতে হয়।',
    sampleSummaryEn: 'Under Section 123, wages must be paid within 7 working days after the wage period ends.',
    sampleSteps: [
      {
        stepNumber: '১',
        titleBn: 'প্রমাণ রাখুন:',
        titleEn: 'Keep proof:',
        descBn: 'নিয়োগপত্র, পরিচয়পত্র, হাজিরা ও বেতনের প্রমাণ।',
        descEn: 'Appointment letter, ID card, attendance and wage records.',
        tagBn: 'ধারা ৫',
        tagEn: 'BLA s.5',
      },
      {
        stepNumber: '২',
        titleBn: 'সময়সীমা দেখুন:',
        titleEn: 'Check the deadline:',
        descBn: 'মজুরিকাল শেষের ৭ কার্যদিবস পার হয়েছে কি না।',
        descEn: 'Whether 7 working days after the wage period have passed.',
        tagBn: 'ধারা ১২৩',
        tagEn: 'BLA s.123',
      },
      {
        stepNumber: '৩',
        titleBn: 'আপসের আবেদন:',
        titleEn: 'Ask for conciliation:',
        descBn: 'শ্রম পরিদর্শকের কাছে আপসের আবেদন।',
        descEn: 'Apply to the labour inspector for conciliation.',
        tagBn: 'ধারা ১২৪ক',
        tagEn: 'BLA s.124A',
      },
      {
        stepNumber: '৪',
        titleBn: 'শ্রম আদালত:',
        titleEn: 'Labour Court:',
        descBn: '১২ মাসের মধ্যে শ্রম আদালতে আবেদন।',
        descEn: 'Apply to the Labour Court within 12 months.',
        tagBn: 'ধারা ১৩২',
        tagEn: 'BLA s.132',
      },
    ],
    sampleLimitationBn: 'বিনামূল্যে সরকারি আইনি সহায়তা: ১৬৬৯৯',
    sampleLimitationEn: 'Free government legal aid: 16699',
    sampleDraftCtaBn: 'শ্রম পরিদর্শক বরাবর অভিযোগের খসড়া তৈরি করুন',
    sampleDraftCtaEn: 'Prepare a complaint draft for the labour inspector',
  },
  benefits: {
    headingBn: 'অ্যাপে যা পাবেন',
    headingEn: 'What the app does',
    subheadingBn: 'সাধারণ মানুষের ভাষায় আইনি তথ্য, উৎসসহ।',
    subheadingEn: 'Legal information in everyday words, with its sources.',
    items: [
      {
        id: 'offline_law',
        titleBn: 'ইন্টারনেট ছাড়াও আইন খোঁজা',
        titleEn: 'Search the law without internet',
        descriptionBn:
          CORPUS.actsBn + 'টি আইনের ' + CORPUS.provisionsBn + 'টি বিধান ফোনেই থাকে। নেটওয়ার্ক না থাকলে অ্যাপ এখান থেকেই নির্দেশিকা ও চেকলিস্ট দেখায়।',
        descriptionEn:
          CORPUS.provisionsEn + ' provisions from ' + CORPUS.actsEn + ' Acts are stored on the phone. Without a connection, the app shows guidance and checklists from them.',
        badgeBn: 'অফলাইন',
        badgeEn: 'Offline',
        iconName: 'HardDrive',
      },
      {
        id: 'checked_answers',
        titleBn: 'উৎস আইনের সাথে মেলানো উত্তর',
        titleEn: 'Answers checked against the law',
        descriptionBn:
          'অনলাইন উত্তরে প্রতিটি ধারা, সময়সীমা বা টাকার অঙ্ক উদ্ধৃত আইনে আছে কি না দেখা হয়। না মিললে উত্তরটি দেখানো হয় না।',
        descriptionEn:
          'In online answers every section, time limit or amount is checked against the cited law. If it does not match, the answer is not shown.',
        badgeBn: 'যাচাই',
        badgeEn: 'Checked',
        iconName: 'ShieldCheck',
      },
      {
        id: 'plain_language',
        titleBn: 'সহজ বাংলা বা ইংরেজিতে প্রশ্ন',
        titleEn: 'Ask in plain Bangla or English',
        descriptionBn: 'ধারা জানতে হবে না। নিজের ভাষায় সমস্যাটি লিখুন।',
        descriptionEn: 'You do not need to know the section. Describe the problem in your own words.',
        badgeBn: 'সহজ',
        badgeEn: 'Simple',
        iconName: 'MessageSquare',
      },
      {
        id: 'prepare_draft',
        titleBn: 'জিডি ও অভিযোগের খসড়া',
        titleEn: 'GD and complaint drafts',
        descriptionBn: 'আপনার দেওয়া তথ্য দিয়ে খসড়া তৈরি করে ফোনে রাখুন, পরে দেখে নিয়ে জমা দিন।',
        descriptionEn: 'Build a draft from the facts you give, keep it on the phone, and review it before you submit it.',
        badgeBn: 'খসড়া',
        badgeEn: 'Drafts',
        iconName: 'FileText',
      },
    ],
  },
  faqs: {
    headingBn: 'সাধারণ জিজ্ঞাসা',
    headingEn: 'Frequently asked questions',
    items: [
      {
        id: 'work_without_internet',
        questionBn: 'ইন্টারনেট ছাড়া কি অ্যাপ কাজ করবে?',
        questionEn: 'Does the app work without internet?',
        answerBn:
          'হ্যাঁ, আংশিকভাবে। আইনের বিধান খোঁজা, নির্দেশিকা, চেকলিস্ট ও খসড়া ইন্টারনেট ছাড়াই চলে। আরও বিস্তারিত অনলাইন উত্তরের জন্য ইন্টারনেট ও সাইন-ইন লাগে। আইনি তথ্যভাণ্ডারের নতুন সংস্করণ নতুন অ্যাপ বিল্ডের সাথে আসে।',
        answerEn:
          'Partly. Searching the law, guidance, checklists and drafts work without internet. Fuller online answers need internet and sign-in. New versions of the law pack come with new app builds.',
      },
      {
        id: 'preview_signing',
        questionBn: 'এটি কি প্লে স্টোরের অ্যাপ? নিরাপদ কি?',
        questionEn: 'Is this the Play Store app? Is it safe to install?',
        answerBn:
          'এটি গুগল প্লে স্টোরে চূড়ান্ত প্রকাশের আগে সরাসরি ডাউনলোডের জন্য একটি রিলিজ-স্বাক্ষরিত বেটা সংস্করণ। শুধু এই পেজ থেকে ডাউনলোড করুন এবং নিচের SHA-256 চেকসাম মিলিয়ে নিন। সম্পূর্ণ সংস্করণ শীঘ্রই গুগল প্লে স্টোরে আসছে।',
        answerEn:
          'This is a release-signed beta build offered for direct download ahead of our Google Play Store launch. Download it only from this page and compare the SHA-256 checksum below. The final version is coming soon on Google Play.',
      },
      {
        id: 'supported_phones',
        questionBn: 'কেমন ফোন লাগবে?',
        questionEn: 'Which phones are supported?',
        answerBn:
          'অ্যান্ড্রয়েড ৮.০ বা তার নতুন সংস্করণ। কম র‍্যামের ফোনে এখনো মাপা হয়নি; সমস্যা হলে আমাদের জানান।',
        answerEn:
          'Android 8.0 or newer. It has not yet been measured on low-RAM phones; please tell us if you have problems.',
      },
      {
        id: 'privacy',
        questionBn: 'আমার প্রশ্ন কোথায় যায়?',
        questionEn: 'Where do my questions go?',
        answerBn:
          'অফলাইন ব্যবহার ফোনেই থাকে। অনলাইনে প্রশ্ন করলে উত্তর দেওয়ার জন্য তা আমাদের সার্ভারে যায়; ডিফল্টভাবে প্রশ্ন আপনার ফোনেই থাকে, এবং আপনি নিজে চালু করলেই কেবল অ্যাকাউন্টের ক্লাউড ইতিহাসে ৯০ দিন রাখা হয় (১.২.৬ ও তার আগের সংস্করণে এটি ডিফল্টভাবে চালু ছিল)। বিস্তারিত গোপনীয়তা নীতিতে।',
        answerEn:
          'Offline use stays on the phone. Questions you ask online go to our server to be answered; they are saved on your phone by default, and kept in your account cloud history for 90 days only if you turn it on (versions 1.2.6 and earlier had it on by default). Details are in the privacy policy.',
      },
      {
        id: 'what_can_i_use_today',
        questionBn: 'ওয়েবসাইটে কী পাওয়া যায়?',
        questionEn: 'What can I use on the website?',
        answerBn:
          'ওয়েবসাইটের /ask পেজে একই আইনি তথ্যভাণ্ডার থেকে প্রশ্নের উত্তর এবং /drafts পেজে খসড়া তৈরি করে A4 PDF ডাউনলোড, বিনামূল্যে।',
        answerEn:
          'On the website, /ask answers questions from the same law corpus and /drafts builds drafts you can download as A4 PDFs, free of charge.',
      },
    ],
  },
  finalCta: {
    headingBn: 'অ্যাপের প্রিভিউ ডাউনলোড করুন, অথবা এখনই অনলাইনে ব্যবহার করুন',
    headingEn: 'Try the app preview, or use MyLaws online now',
    descriptionBn: 'যে কোনো ব্রাউজার থেকে ওয়েবসাইটের সব সুবিধা ব্যবহার করা যায়।',
    descriptionEn: 'Every feature of the website works from any browser.',
    ctaBn: 'অনলাইন সহকারীর সাহায্য নিন',
    ctaEn: 'Use MyLaws Online',
  },
  experimentalRelease: {
    enabled: true,
    manifest: androidReleaseManifest,
  },
};
