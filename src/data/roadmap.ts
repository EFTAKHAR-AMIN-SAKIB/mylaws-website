import { CORPUS } from '@/data/corpusStats';
import type { Pair } from '@/data/topics';
import { toBanglaNum } from '@/lib/text';

/**
 * The only place for the content and status of the MyLaws roadmap. /roadmap and the strip on the home page
 * read everything from here: change one `status` and the counts, marks and line all follow.
 *
 * The Bangla is written the way people talk: short, everyday words, no office language.
 *
 * Rules for this text: no launch dates, no percentages, and nothing in a phase that is not complete may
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
  complete: { bn: 'হয়ে গেছে', en: 'Complete' },
  next: { bn: 'এরপর', en: 'Next' },
  planned: { bn: 'পরে আসবে', en: 'Planned' },
};

export const PHASES: readonly Phase[] = [
  {
    id: 1,
    status: 'complete',
    title: { bn: 'আইন বুঝুন', en: 'Understand the Law' },
    caption: { bn: 'প্রশ্ন করলেই সহজ উত্তর', en: 'Ask, get a plain answer' },
    summary: {
      bn: 'নিজের মতো করে প্রশ্ন করুন। আইনে কী আছে, সহজ করে বুঝিয়ে দেবে।',
      en: 'Ask in your own words and get a plain answer with the law behind it.',
    },
    tasks: [
      {
        done: true,
        text: { bn: 'বাংলা, ইংরেজি বা বাংলিশ, যেভাবে খুশি লিখুন', en: 'Questions in Bangla, English and Banglish' },
      },
      {
        done: true,
        text: {
          bn: `${CORPUS.actsBn}টি আইনের ${CORPUS.provisionsBn}টি ধারা আছে`,
          en: `${CORPUS.provisionsEn} sections from ${CORPUS.actsEn} Acts`,
        },
      },
      {
        done: true,
        text: { bn: 'উত্তর থেকেই আসল ধারাটা খুলে পড়া যায়', en: 'Open the original section from the answer' },
      },
      {
        done: true,
        text: {
          bn: 'যে ধারা আমাদের কাছে নেই, সেটা দেখালে উত্তর বাদ',
          en: 'Answers citing a section not in our sources are rejected',
        },
      },
    ],
    link: { href: '/ask', label: { bn: 'প্রশ্ন করে দেখুন', en: 'Try asking' } },
  },
  {
    id: 2,
    status: 'complete',
    title: { bn: 'অ্যাপ আর আবেদন', en: 'App and Applications' },
    caption: { bn: 'আবেদন বানান, প্রিন্ট করুন', en: 'Prepare it, print it' },
    summary: {
      bn: 'দরকারি আবেদন নিজেই বানিয়ে ফেলুন, তারপর সোজা প্রিন্ট।',
      en: 'Prepare the application you need, ready to print.',
    },
    tasks: [
      { done: true, text: { bn: 'অ্যান্ড্রয়েড অ্যাপ নেট ছাড়াও চলে', en: 'Android app that also works offline' } },
      {
        done: true,
        text: {
          bn: 'জিডি, চাকরি, ভোক্তা অভিযোগসহ নানা আবেদন, A4 PDF-এ',
          en: 'GD, labour, consumer and other applications as A4 PDF',
        },
      },
      {
        done: true,
        text: { bn: 'ওয়েবসাইটে প্রমাণের ছবিও একই PDF-এ দেওয়া যায়', en: 'Evidence photos in the same PDF, on the website' },
      },
      {
        done: true,
        text: {
          bn: `জন্ম নিবন্ধন, এনআইডি, পাসপোর্টসহ ${CORPUS.proceduresBn}টি কাজের গাইড`,
          en: `Guides for ${CORPUS.proceduresEn} services, including birth registration, NID and passport`,
        },
      },
    ],
    link: { href: '/drafts', label: { bn: 'আবেদন বানান', en: 'Prepare an application' } },
  },
  {
    id: 3,
    status: 'next',
    title: { bn: 'এজেন্ট মোড', en: 'Agent Mode' },
    caption: { bn: 'আপনি বলবেন, এজেন্ট গুছিয়ে দেবে', en: 'You talk, the agent prepares everything' },
    summary: {
      bn: 'এখন আপনি লিখে প্রশ্ন করেন। এরপর এজেন্ট আপনার সাথে কথা বলবে, সমস্যাটা বুঝে সব কাগজ গুছিয়ে দেবে।',
      en: 'Today MyLaws has chat. Next, an agent will talk with you in real time, understand the problem and prepare everything.',
    },
    tasks: [
      {
        done: false,
        text: { bn: 'কী কী জানা দরকার, নিজেই জিজ্ঞেস করবে', en: 'Asks questions to collect the facts and papers' },
      },
      {
        done: false,
        text: {
          bn: 'আবেদন, কাগজের লিস্ট আর শেষ তারিখ, সব এক ফাইলে',
          en: 'One case file: application, document list, deadlines',
        },
      },
      { done: false, text: { bn: 'বাংলায় মুখে কথা বলা যাবে', en: 'Live voice conversation in Bangla' } },
      {
        done: false,
        text: { bn: 'আইনের লেখাগুলো আইনজীবীরা দেখে দেবেন', en: 'Legal content reviewed by practising lawyers' },
      },
      { done: false, text: { bn: 'অ্যাপ পাওয়া যাবে গুগল প্লেতে', en: 'App published on Google Play' } },
    ],
  },
  {
    id: 4,
    status: 'planned',
    title: { bn: 'আইনজীবী খুঁজুন', en: 'Verified Lawyers' },
    caption: { bn: 'নিজের এলাকাতেই', en: 'Find the right lawyer' },
    summary: {
      bn: 'আইনজীবী লাগবে? আপনার এলাকার যাচাই করা আইনজীবীর খোঁজ পাবেন এখানেই।',
      en: 'When you need a lawyer, MyLaws will suggest verified lawyers in your area.',
    },
    tasks: [
      {
        done: false,
        text: { bn: 'সনদ আর বার কাউন্সিলের তালিকা মিলিয়ে দেখা হবে', en: 'Certificate and Bar Council enrolment checked' },
      },
      {
        done: false,
        text: {
          bn: 'খরচ দিতে না পারলে আগে সরকারি সাহায্য (১৬৬৯৯)',
          en: 'Government legal aid (16699) first if you cannot pay',
        },
      },
      {
        done: false,
        text: { bn: 'শুরু হবে ১-২টা জেলায়, পরে সারা দেশে', en: 'Start in 1 or 2 districts, then nationwide' },
      },
    ],
  },
  {
    id: 5,
    status: 'planned',
    title: { bn: 'পরামর্শ নিন', en: 'Talk to a Lawyer' },
    caption: { bn: 'আইনজীবীর সাথে কলে', en: 'Advice from home' },
    summary: {
      bn: 'ঘরে বসেই অডিও বা ভিডিও কলে আইনজীবীর সাথে কথা বলবেন। ফি আগে থেকেই ঠিক করা।',
      en: 'Speak with a lawyer by audio or video call, for a fixed fee.',
    },
    tasks: [
      { done: false, text: { bn: 'বুক করার আগেই ফি দেখে নেবেন', en: 'Fee shown before booking' } },
      { done: false, text: { bn: 'আপনি রাজি হলে তবেই কেস ফাইল দেখানো হবে', en: 'Case file shared only if you allow it' } },
      { done: false, text: { bn: 'টাকা ফেরত আর অভিযোগের নিয়ম পরিষ্কার থাকবে', en: 'Clear refund and complaint rules' } },
    ],
  },
  {
    id: 6,
    status: 'planned',
    title: { bn: 'কেস পোস্ট করুন', en: 'Post Your Case' },
    caption: { bn: 'আইনজীবী বেছে নিন', en: 'Hire a lawyer for the case' },
    summary: {
      bn: 'সমস্যা আর বাজেট লিখে দেবেন। আইনজীবীরা সাড়া দিলে নিজের পছন্দমতো একজন বেছে নেবেন।',
      en: 'Post your situation and budget. Interested lawyers respond, and you choose one.',
    },
    tasks: [
      { done: false, text: { bn: 'পোস্টে আপনার নাম-পরিচয় থাকবে না', en: 'Posted without your name or identity' } },
      { done: false, text: { bn: 'দেখবেন শুধু যাচাই করা আইনজীবীরা', en: 'Seen only by verified lawyers' } },
      { done: false, text: { bn: 'ফি আর শর্ত নিজেরাই কথা বলে ঠিক করবেন', en: 'Fee and terms agreed directly' } },
    ],
  },
];

/** Shown under the planned phases. It names three phases, so it changes when their number does. */
export const PLANNED_NOTE: Pair = {
  bn: 'এই তিনটা ধাপ চালু করার আগে বার কাউন্সিলের নিয়ম নিয়ে আমরা আইনি পরামর্শ নেব।',
  en: 'We will take legal advice on Bar Council rules before launching these three phases.',
};

/**
 * Small pictures of what already works. The answer is the same example TrustPillars shows on the home page
 * (Penal Code, section 379).
 */
export const READY_EXAMPLE = {
  question: { bn: 'চুরি করলে কী শাস্তি হয়?', en: 'What is the punishment for theft?' },
  answer: {
    bn: 'সর্বোচ্চ ৩ বছর জেল, জরিমানা, অথবা দুটোই।',
    en: 'Up to 3 years in prison, a fine, or both.',
  },
  section: { bn: 'দণ্ডবিধি, ধারা ৩৭৯', en: 'Penal Code, s. 379' },
  paper: { bn: 'সাধারণ ডায়েরি (জিডি)', en: 'General Diary (GD)' },
  photo: { bn: 'প্রমাণের ছবি', en: 'Evidence photo' },
  print: { bn: 'প্রিন্টের জন্য রেডি', en: 'Ready to print' },
} as const;

/** The Agent Mode illustration: a concept, never a working feature. */
export const AGENT_CONCEPT = {
  label: { bn: 'এটা শুধু ধারণা, এখনো চালু হয়নি', en: 'Concept, not available yet' },
  promise: {
    bn: 'এজেন্ট সব গুছিয়ে দেবে। তবে কী জমা দেবেন বা পাঠাবেন, সেটা ঠিক করবেন আপনি।',
    en: 'The agent prepares. You decide what is submitted or sent.',
  },
  agent: { bn: 'এজেন্ট', en: 'Agent' },
  citizen: { bn: 'আপনি', en: 'You' },
  messages: [
    { from: 'agent', text: { bn: 'কয় মাসের বেতন বাকি?', en: 'How many months of salary are unpaid?' } },
    { from: 'citizen', text: { bn: 'দুই মাসের।', en: 'Two months.' } },
    {
      from: 'agent',
      text: { bn: 'নিয়োগপত্র বা আইডি কার্ড আছে?', en: 'Do you have an appointment letter or an ID card?' },
    },
    { from: 'citizen', text: { bn: 'আইডি কার্ড আছে।', en: 'I have an ID card.' } },
  ],
  file: { bn: 'কেস ফাইল', en: 'Case file' },
  rows: [
    { bn: 'আবেদনের খসড়া', en: 'Draft application' },
    { bn: 'কাগজের লিস্ট', en: 'Document list' },
    { bn: 'শেষ তারিখ', en: 'Deadlines' },
  ],
} as const;

/** How many phases there are, and how many are complete. */
export function roadmapProgress(phases: readonly Phase[] = PHASES): { total: number; done: number } {
  return { total: phases.length, done: phases.filter((p) => p.status === 'complete').length };
}

export const nextPhase = (phases: readonly Phase[] = PHASES): Phase | undefined =>
  phases.find((p) => p.status === 'next');

/** "2 of 6 phases complete. Agent Mode is next." The one sentence a visitor must leave with. */
export function journeySentence(phases: readonly Phase[] = PHASES): Pair {
  const { total, done } = roadmapProgress(phases);
  const next = nextPhase(phases);
  return {
    bn: `${toBanglaNum(total)}টা ধাপের ${toBanglaNum(done)}টা শেষ।${next ? ` এরপর আসছে ${next.title.bn}।` : ''}`,
    en: `${done} of ${total} phases complete.${next ? ` ${next.title.en} is next.` : ''}`,
  };
}

/** "4 of 4 done" for one phase. */
export function tasksDone(phase: Phase): Pair {
  const total = phase.tasks.length;
  const done = phase.tasks.filter((task) => task.done).length;
  return {
    bn: `${toBanglaNum(total)}টা কাজের ${toBanglaNum(done)}টাই শেষ`,
    en: `${done} of ${total} done`,
  };
}
