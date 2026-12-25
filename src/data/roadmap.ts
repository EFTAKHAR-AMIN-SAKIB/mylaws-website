import { CORPUS } from '@/data/corpusStats';
import type { Pair } from '@/data/topics';
import { toBanglaNum } from '@/lib/text';

/**
 * The only place for the content and status of the MyLaws roadmap. /roadmap and the strip on the home page
 * read everything from here: change one `status` and the counts, percentage, marks and line all follow.
 *
 * Rules for this text: no launch dates, no typed percentages, and nothing in a phase that is not complete may
 * read as if it can be used today. Checked by tests/roadmap.test.ts.
 */
export type PhaseStatus = 'complete' | 'next' | 'planned';

export interface PhaseTask {
  text: Pair;
  done: boolean;
}

export interface Phase {
  id: number;
  status: PhaseStatus;
  title: Pair;
  /** A few words under the stop on the line; read in order they tell how the phases connect. */
  caption: Pair;
  summary: Pair;
  tasks: readonly PhaseTask[];
  /** Where to try it. Only complete phases have one. */
  link?: { href: string; label: Pair };
}

export const STATUS_LABEL: Record<PhaseStatus, Pair> = {
  complete: { bn: 'সম্পূর্ণ', en: 'Complete' },
  next: { bn: 'এরপর', en: 'Next' },
  planned: { bn: 'পরিকল্পনায়', en: 'Planned' },
};

export const PHASES: readonly Phase[] = [
  {
    id: 1,
    status: 'complete',
    title: { bn: 'আইন বোঝা', en: 'Understand the Law' },
    caption: { bn: 'আইন বুঝুন', en: 'Understand the law' },
    summary: {
      bn: 'নিজের ভাষায় প্রশ্ন করুন, আইনের ধারাসহ সহজ উত্তর পান।',
      en: 'Ask in your own words and get a plain answer with the law behind it.',
    },
    tasks: [
      { done: true, text: { bn: 'বাংলা, ইংরেজি আর বাংলিশে প্রশ্ন', en: 'Questions in Bangla, English and Banglish' } },
      {
        done: true,
        text: {
          bn: `${CORPUS.actsBn}টি আইনের ${CORPUS.provisionsBn}টি ধারা`,
          en: `${CORPUS.provisionsEn} sections from ${CORPUS.actsEn} Acts`,
        },
      },
      { done: true, text: { bn: 'উত্তর থেকেই মূল ধারা পড়া যায়', en: 'Open the original section from the answer' } },
      {
        done: true,
        text: {
          bn: 'উৎসে নেই এমন ধারা থাকলে উত্তর বাতিল',
          en: 'Answers citing a section not in our sources are rejected',
        },
      },
    ],
    link: { href: '/ask', label: { bn: 'প্রশ্ন করে দেখুন', en: 'Try asking' } },
  },
  {
    id: 2,
    status: 'complete',
    title: { bn: 'অ্যাপ ও আবেদন', en: 'App and Applications' },
    caption: { bn: 'কাগজ তৈরি করুন', en: 'Prepare the papers' },
    summary: {
      bn: 'ইন্টারনেট ছাড়াও সহায়তা, আর প্রিন্ট করার মতো তৈরি আবেদন।',
      en: 'Help that works without internet, and applications ready to print.',
    },
    tasks: [
      { done: true, text: { bn: 'অফলাইনেও চলে এমন অ্যান্ড্রয়েড অ্যাপ', en: 'Android app that also works offline' } },
      {
        done: true,
        text: {
          bn: 'জিডি, শ্রম, ভোক্তাসহ নানা আবেদন A4 PDF-এ',
          en: 'GD, labour, consumer and other applications as A4 PDF',
        },
      },
      {
        done: true,
        text: { bn: 'ওয়েবসাইটে একই PDF-এ প্রমাণের ছবি', en: 'Evidence photos in the same PDF, on the website' },
      },
      {
        done: true,
        text: {
          bn: `জন্ম নিবন্ধন, এনআইডি, পাসপোর্টসহ ${CORPUS.proceduresBn}টি সেবার নির্দেশনা`,
          en: `Step-by-step guides for ${CORPUS.proceduresEn} services, including birth registration, NID and passport`,
        },
      },
    ],
    link: { href: '/drafts', label: { bn: 'আবেদন তৈরি করুন', en: 'Prepare an application' } },
  },
  {
    id: 3,
    status: 'next',
    title: { bn: 'এজেন্ট মোড', en: 'Agent Mode' },
    caption: { bn: 'এজেন্ট সব গুছিয়ে দেয়', en: 'The agent prepares everything' },
    summary: {
      bn: 'এখন MyLaws-এ চ্যাট আছে। এরপর একটি এজেন্ট সরাসরি কথা বলে সমস্যা বুঝবে আর সব কাগজ গুছিয়ে দেবে।',
      en: 'Today MyLaws has chat. Next, an agent will talk with you in real time, understand the problem and prepare everything.',
    },
    tasks: [
      {
        done: false,
        text: { bn: 'প্রশ্ন করে তথ্য ও কাগজপত্র জোগাড়', en: 'Asks questions to collect the facts and papers' },
      },
      {
        done: false,
        text: {
          bn: 'এক কেস ফাইলে আবেদন, কাগজের তালিকা ও সময়সীমা',
          en: 'One case file: application, document list, deadlines',
        },
      },
      { done: false, text: { bn: 'বাংলায় সরাসরি কথা বলা', en: 'Live voice conversation in Bangla' } },
      {
        done: false,
        text: { bn: 'পেশাদার আইনজীবী দিয়ে আইনি লেখা যাচাই', en: 'Legal content reviewed by practising lawyers' },
      },
      { done: false, text: { bn: 'গুগল প্লেতে অ্যাপ প্রকাশ', en: 'App published on Google Play' } },
    ],
  },
  {
    id: 4,
    status: 'planned',
    title: { bn: 'ভেরিফাইড আইনজীবী', en: 'Verified Lawyers' },
    caption: { bn: 'সঠিক আইনজীবী খুঁজুন', en: 'Find the right lawyer' },
    summary: {
      bn: 'আইনজীবী দরকার হলে MyLaws আপনার এলাকার যাচাই করা আইনজীবীর খোঁজ দেবে।',
      en: 'When you need a lawyer, MyLaws will suggest verified lawyers in your area.',
    },
    tasks: [
      {
        done: false,
        text: { bn: 'সনদ ও বার কাউন্সিলে তালিকাভুক্তি যাচাই', en: 'Certificate and Bar Council enrolment checked' },
      },
      { done: false, text: { bn: 'জেলা ও সমস্যার ধরন দিয়ে খোঁজা', en: 'Search by district and type of problem' } },
      {
        done: false,
        text: {
          bn: 'খরচ চালাতে না পারলে আগে সরকারি সহায়তা (১৬৬৯৯)',
          en: 'Government legal aid (16699) first if you cannot pay',
        },
      },
      {
        done: false,
        text: { bn: 'শুরু ১ বা ২ জেলায়, তারপর সারা দেশে', en: 'Start in 1 or 2 districts, then nationwide' },
      },
    ],
  },
  {
    id: 5,
    status: 'planned',
    title: { bn: 'আইনজীবীর পরামর্শ', en: 'Talk to a Lawyer' },
    caption: { bn: 'আইনজীবীর সাথে কথা বলুন', en: 'Talk to the lawyer' },
    summary: {
      bn: 'নির্দিষ্ট ফিতে অনলাইনে আইনজীবীর সাথে কথা বলা।',
      en: 'Speak with a lawyer online for a fixed fee.',
    },
    tasks: [
      { done: false, text: { bn: 'বুকিংয়ের আগেই ফি দেখা যাবে', en: 'Fee shown before booking' } },
      { done: false, text: { bn: 'অডিও ও ভিডিও কল', en: 'Audio and video calls' } },
      { done: false, text: { bn: 'অনুমতি দিলে তবেই কেস ফাইল শেয়ার', en: 'Case file shared only if you allow it' } },
      { done: false, text: { bn: 'টাকা ফেরত ও অভিযোগের স্পষ্ট নিয়ম', en: 'Clear refund and complaint rules' } },
    ],
  },
  {
    id: 6,
    status: 'planned',
    title: { bn: 'কেস পোস্ট', en: 'Post Your Case' },
    caption: { bn: 'কেসের জন্য আইনজীবী নিন', en: 'Hire a lawyer for the case' },
    summary: {
      bn: 'পরিস্থিতি ও বাজেট জানান। আগ্রহী আইনজীবীরা সাড়া দেবেন, বেছে নেবেন আপনি।',
      en: 'Post your situation and budget. Interested lawyers respond, and you choose one.',
    },
    tasks: [
      { done: false, text: { bn: 'নাম-পরিচয় ছাড়াই পোস্ট', en: 'Posted without your name or identity' } },
      { done: false, text: { bn: 'দেখবেন শুধু যাচাই করা আইনজীবী', en: 'Seen only by verified lawyers' } },
      {
        done: false,
        text: { bn: 'সাড়া দেওয়া আইনজীবীদের থেকে আপনার পছন্দ', en: 'Choose from the lawyers who respond' },
      },
      { done: false, text: { bn: 'ফি ও শর্ত সরাসরি দুজনে ঠিক করবেন', en: 'Fee and terms agreed directly' } },
    ],
  },
];

/** Shown under the planned phases. It names three phases, so it changes when their number does. */
export const PLANNED_NOTE: Pair = {
  bn: 'এই তিনটি ফেজ চালুর আগে বার কাউন্সিলের নিয়ম নিয়ে আইনি মতামত নেওয়া হবে।',
  en: 'We will take legal advice on Bar Council rules before launching these three phases.',
};

/** The Agent Mode illustration: a concept, never a working feature. */
export const AGENT_CONCEPT = {
  label: { bn: 'ধারণাচিত্র, এখনো চালু হয়নি', en: 'Concept, not available yet' },
  promise: {
    bn: 'এজেন্ট গুছিয়ে দেয়। কী জমা বা পাঠানো হবে, সেই সিদ্ধান্ত আপনার।',
    en: 'The agent prepares. You decide what is submitted or sent.',
  },
  agent: { bn: 'এজেন্ট', en: 'Agent' },
  citizen: { bn: 'নাগরিক', en: 'Citizen' },
  messages: [
    { from: 'agent', text: { bn: 'কত মাসের বেতন বাকি?', en: 'How many months of salary are unpaid?' } },
    { from: 'citizen', text: { bn: 'দুই মাসের।', en: 'Two months.' } },
    {
      from: 'agent',
      text: { bn: 'নিয়োগপত্র বা পরিচয়পত্র আছে?', en: 'Do you have an appointment letter or an ID card?' },
    },
    { from: 'citizen', text: { bn: 'পরিচয়পত্র আছে।', en: 'I have an ID card.' } },
  ],
  file: { bn: 'কেস ফাইল', en: 'Case file' },
  rows: [
    { bn: 'আবেদনের খসড়া', en: 'Draft application' },
    { bn: 'কাগজের তালিকা', en: 'Document list' },
    { bn: 'সময়সীমা', en: 'Deadlines' },
  ],
} as const;

export interface RoadmapProgress {
  total: number;
  done: number;
  /** Whole percent, counted by completed phases. */
  percent: number;
  remaining: number;
}

export function roadmapProgress(phases: readonly Phase[] = PHASES): RoadmapProgress {
  const total = phases.length;
  const done = phases.filter((p) => p.status === 'complete').length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  return { total, done, percent, remaining: 100 - percent };
}

export const nextPhase = (phases: readonly Phase[] = PHASES): Phase | undefined =>
  phases.find((p) => p.status === 'next');

/** "2 of 6 phases complete. Agent Mode is next." The one sentence a visitor must leave with. */
export function journeySentence(phases: readonly Phase[] = PHASES): Pair {
  const { total, done } = roadmapProgress(phases);
  const next = nextPhase(phases);
  return {
    bn: `${toBanglaNum(total)}টি ফেজের ${toBanglaNum(done)}টি সম্পূর্ণ।${next ? ` এরপর ${next.title.bn}।` : ''}`,
    en: `${done} of ${total} phases complete.${next ? ` ${next.title.en} is next.` : ''}`,
  };
}

/** "4 of 4 done" for one phase. */
export function tasksDone(phase: Phase): Pair {
  const total = phase.tasks.length;
  const done = phase.tasks.filter((task) => task.done).length;
  return {
    bn: `${toBanglaNum(total)}টির ${toBanglaNum(done)}টি কাজ শেষ`,
    en: `${done} of ${total} done`,
  };
}
