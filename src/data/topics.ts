import type { Category } from '@/data/legal';

/** A line of interface text in both languages. */
export interface Pair {
  bn: string;
  en: string;
}

export interface Topic {
  id: Category;
  title: Pair;
  summary: Pair;
  /** Common questions, written the way people ask them. Each opens /ask with the question filled in. */
  questions: Pair[];
  /**
   * The main laws, as provision ids. Act names, section numbers and titles are always read from the corpus,
   * never typed here, so this page cannot drift from it (checked by tests/topics.test.ts).
   */
  lawIds: string[];
  /** Matching draft templates (ids in src/data/drafts/templates.json). Empty when there is none. */
  draftIds: string[];
}

/** The seven categories of the law library, as everyday topics. Used by the home page and /sources. */
export const TOPICS: readonly Topic[] = [
  {
    id: 'work',
    title: { bn: 'চাকরি ও বেতন', en: 'Work & Wages' },
    summary: {
      bn: 'বকেয়া বেতন, ওভারটাইম, হঠাৎ চাকরি যাওয়া ও ছুটি।',
      en: 'Unpaid wages, overtime, sudden dismissal and leave.',
    },
    questions: [
      { bn: 'আমার মালিক দুই মাসের বেতন দেয়নি। কী কী বিষয় জানা দরকার?', en: 'My employer has not paid my salary for two months. What should I know?' },
      { bn: 'কোনো নোটিশ ছাড়াই আমাকে চাকরি থেকে বাদ দিয়েছে। এখন কী করব?', en: 'I was dismissed without any notice. What can I do?' },
      { bn: 'দিনে ১২ ঘণ্টা কাজ করি, কিন্তু ওভারটাইমের টাকা দেয় না। কী করব?', en: 'I work 12 hours a day but do not get overtime pay. What can I do?' },
      { bn: 'কারখানায় কাজ করতে গিয়ে হাত কেটে গেছে। ক্ষতিপূরণ পাব?', en: 'I was injured at work in a factory. Can I get compensation?' },
    ],
    lawIds: ['labour-123', 'labour-132', 'labour-108', 'labour-26', 'labour-150'],
    draftIds: ['dife'],
  },
  {
    id: 'threats',
    title: { bn: 'হুমকি, চুরি ও জিডি', en: 'Threats, Theft & GD' },
    summary: {
      bn: 'হুমকি, মারধর, চুরি বা ছিনতাই হলে থানায় কী করবেন।',
      en: 'What to do at the police station after a threat, an assault or a theft.',
    },
    questions: [
      { bn: 'আমাকে অপরিচিত নম্বর থেকে হুমকি দেওয়া হচ্ছে। জিডি কীভাবে করব?', en: 'I am receiving threats from an unknown number. How do I file a GD?' },
      { bn: 'আমার মানিব্যাগ চুরি হয়েছে, এখন কী করব?', en: 'My wallet was stolen. What should I do?' },
      { bn: 'প্রতিবেশী আমাকে মেরেছে। কোথায় অভিযোগ করব?', en: 'My neighbour hit me. Where can I complain?' },
      { bn: 'থানা আমার মামলা নিচ্ছে না। কী করব?', en: 'The police will not take my case. What can I do?' },
    ],
    lawIds: ['penal-506', 'penal-379', 'penal-323', 'crpc-154', 'crpc-155'],
    draftIds: ['gd'],
  },
  {
    id: 'digital',
    title: { bn: 'অনলাইন হয়রানি ও প্রতারণা', en: 'Online Harassment & Scams' },
    summary: {
      bn: 'আইডি হ্যাক, ছবি ছড়ানোর হুমকি ও মোবাইল ব্যাংকিং প্রতারণা।',
      en: 'Hacked accounts, threats to share photos and mobile banking scams.',
    },
    questions: [
      { bn: 'আমার ফেসবুক আইডি হ্যাক হয়েছে। কী করব?', en: 'My Facebook account was hacked. What should I do?' },
      { bn: 'একজন আমার ছবি ছড়িয়ে দেওয়ার হুমকি দিচ্ছে। কী করব?', en: 'Someone is threatening to share my photos. What can I do?' },
      { bn: 'বিকাশে প্রতারণা করে টাকা নিয়ে গেছে। কী করব?', en: 'I was cheated out of money through bKash. What can I do?' },
    ],
    lawIds: ['cyber-prot-18', 'cyber-prot-22', 'cyber-prot-25', 'pornography-8-2'],
    draftIds: ['gd'],
  },
  {
    id: 'consumer',
    title: { bn: 'কেনাকাটা ও ভোক্তা অধিকার', en: 'Shopping & Consumer Rights' },
    summary: {
      bn: 'পণ্য না পাওয়া, বেশি দাম, নকল বা মেয়াদ শেষ হওয়া পণ্য।',
      en: 'Goods not delivered, overcharging, fake or expired products.',
    },
    questions: [
      { bn: 'অনলাইন দোকানে টাকা দিয়েছি কিন্তু পণ্য পাইনি। কোন আইন প্রাসঙ্গিক হতে পারে?', en: 'I paid an online shop but never received the product. What laws apply?' },
      { bn: 'দোকানদার মেয়াদ শেষ হওয়া খাবার বিক্রি করেছে। কোথায় অভিযোগ করব?', en: 'A shop sold me expired food. Where can I complain?' },
      { bn: 'গায়ের দামের চেয়ে বেশি দাম নিচ্ছে দোকানদার। কী করব?', en: 'The shop is charging more than the printed price. What can I do?' },
    ],
    lawIds: ['consumer-60', 'consumer-45', 'consumer-40', 'consumer-51', 'consumer-76'],
    draftIds: ['dncrp'],
  },
  {
    id: 'land',
    title: { bn: 'জমি, বাড়ি ও ভাড়া', en: 'Land, Home & Rent' },
    summary: {
      bn: 'জমি কেনা, খতিয়ান, নামজারি, দখল ও বাড়িভাড়া।',
      en: 'Buying land, khatian, mutation, possession and house rent.',
    },
    questions: [
      { bn: 'জমি কেনার আগে খতিয়ান সম্পর্কে কী যাচাই করব?', en: 'What should I verify about the khatian before buying land?' },
      { bn: 'বাবা মারা গেছেন, জমির নামজারি কীভাবে করব?', en: 'My father has died. How do I get the land mutated?' },
      { bn: 'আমাদের জমি জোর করে দখল করেছে। কী করব?', en: 'Our land was taken by force. What can we do?' },
      { bn: 'বাড়িওয়ালা হঠাৎ বাসা ছেড়ে দিতে বলছে। কী করব?', en: 'My landlord suddenly told me to leave. What can I do?' },
    ],
    lawIds: ['property-53c', 'property-54', 'sat-143', 'land-crime-7', 'sra-9'],
    draftIds: ['land_mutation', 'possession_recovery', 'land_crime_complaint'],
  },
  {
    id: 'family',
    title: { bn: 'পরিবার, দেনমোহর ও সুরক্ষা', en: 'Family, Dower & Safety' },
    summary: {
      bn: 'দেনমোহর, ভরণপোষণ, তালাক ও পারিবারিক নির্যাতন।',
      en: 'Dower, maintenance, divorce and domestic violence.',
    },
    questions: [
      { bn: 'স্বামীর নিকট থেকে বকেয়া দেনমোহর ও সন্তানের ভরণপোষণ আদায়ের নিয়ম কী?', en: 'How do I claim overdue dower and child maintenance from my husband?' },
      { bn: 'পারিবারিক নির্যাতনের শিকার হচ্ছি, সুরক্ষা আদেশ কীভাবে পাব?', en: 'I am facing domestic violence. How do I get a protection order?' },
      { bn: 'স্বামী মুখে তিন তালাক বলেছে। এতে কি তালাক হয়ে গেছে?', en: 'My husband said talaq three times. Are we divorced?' },
    ],
    lawIds: ['mflo-10', 'mflo-9', 'mflo-7', 'family-court-2023-5', 'domestic-14'],
    draftIds: ['family_maintenance', 'domestic_violence'],
  },
  {
    id: 'rights',
    title: { bn: 'গ্রেপ্তার, জামিন ও আইনি সহায়তা', en: 'Arrest, Bail & Legal Aid' },
    summary: {
      bn: 'গ্রেপ্তার হলে অধিকার, জামিন ও সরকারি খরচে আইনজীবী।',
      en: 'Your rights on arrest, bail and a government-paid lawyer.',
    },
    questions: [
      { bn: 'সরকারি খরচে আইনজীবী বা আইনি সহায়তা পাওয়ার নিয়ম কী?', en: 'How do I get government-funded legal aid and a lawyer?' },
      { bn: 'পুলিশ ওয়ারেন্ট ছাড়া আমার ভাইকে ধরে নিয়ে গেছে। কী করব?', en: 'The police took my brother without a warrant. What can I do?' },
      { bn: 'জামিন কীভাবে পাওয়া যায়?', en: 'How does someone get bail?' },
    ],
    lawIds: ['constitution-33', 'crpc-61', 'crpc-497', 'legalaid-16'],
    draftIds: ['bail_petition'],
  },
];

/** The topics linked from the home page. */
export const HOME_TOPIC_IDS: readonly Category[] = ['work', 'threats', 'digital', 'consumer', 'land', 'family'];

export function findTopic(id: string | null | undefined): Topic | undefined {
  return TOPICS.find((topic) => topic.id === id);
}
