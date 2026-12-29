import type { DocumentType } from '@/types/contracts';

/**
 * What to photograph for each application. Screen text only, so it is kept out of templates.json, which the Android
 * app shares. The examples follow each template's own attachment list; they are suggestions, not a list of what an
 * office requires.
 */
export interface EvidenceHint {
  examples: { bn: string; en: string }[];
  /** An example photo name. In Bangla for everyone, because the name is printed in a Bangla application. */
  label: string;
}

export const EVIDENCE_HINTS: Record<DocumentType, EvidenceHint> = {
  gd: {
    examples: [
      { bn: 'মোবাইল বা কিছু হারালে: কেনার রসিদ, মোবাইলের বক্সে লেখা IMEI নম্বর বা জিনিসটির আগের ছবি', en: 'Lost phone or item: receipt, the IMEI number on the phone box, or an earlier photo of it' },
      { bn: 'কাগজপত্র হারালে: এনআইডি, পাসপোর্ট বা সনদের আগের ফটোকপি / ছবি (যদি থাকে)', en: 'Lost document: an earlier photocopy or photo of the NID, passport or certificate (if any)' },
      { bn: 'নিখোঁজ ব্যক্তি হলে: সাম্প্রতিক স্পষ্ট ছবি এবং জন্ম সনদ / এনআইডির কপি', en: 'Missing person: a recent clear photo and copy of birth certificate or NID' },
      { bn: 'হুমকি পেলে: মেসেজ, চ্যাট বা কল লিস্টের স্ক্রিনশট (নম্বর ও তারিখসহ)', en: 'A threat: screenshots of the messages, chat or call list, showing the number and date' },
      { bn: 'কিছু পেলে বা অন্য ঘটনায়: প্রাপ্ত জিনিস, ঘটনাস্থল বা ক্ষতির ছবি', en: 'Found item or another matter: photos of the item, place or damage' },
      { bn: 'জাতীয় পরিচয়পত্র', en: 'National ID card' },
    ],
    label: 'হুমকির মেসেজ',
  },
  dife: {
    examples: [
      { bn: 'কারখানা বা অফিসের পরিচয়পত্র, নিয়োগপত্র', en: 'Work ID card or appointment letter' },
      { bn: 'আগের বেতনের রসিদ, ব্যাংক বা মোবাইল ব্যাংকিংয়ের হিসাব', en: 'Earlier pay slips, or bank or mobile banking statements' },
      { bn: 'হাজিরা কার্ড বা ওভারটাইমের হিসাব', en: 'Attendance card or overtime record' },
      { bn: 'বেতন নিয়ে মালিক বা সুপারভাইজারের সঙ্গে মেসেজের স্ক্রিনশট', en: 'Screenshots of messages with the employer or supervisor about the wages' },
    ],
    label: 'বেতনের রসিদ',
  },
  dncrp: {
    examples: [
      { bn: 'কেনার রসিদ, ক্যাশ মেমো বা বিকাশ/নগদে টাকা দেওয়ার স্ক্রিনশট', en: 'Receipt, cash memo, or a screenshot of the bKash/Nagad payment' },
      { bn: 'নষ্ট, ভেজাল বা ভুল পণ্যের ছবি', en: 'The damaged, adulterated or wrong product' },
      { bn: 'মোড়ক বা লেবেল: দাম (MRP) ও মেয়াদের তারিখ যেন পড়া যায়', en: 'The packet or label, with the price (MRP) and expiry date readable' },
      { bn: 'বিক্রেতার সঙ্গে চ্যাট বা অনলাইন অর্ডারের স্ক্রিনশট', en: 'Screenshots of the chat with the seller or the online order' },
    ],
    label: 'ক্রয়ের রসিদ',
  },
  domestic_violence: {
    examples: [
      { bn: 'চিকিৎসার কাগজ, আঘাতের ছবি', en: 'Medical papers, photos of injuries' },
      { bn: 'হুমকি বা নির্যাতনের মেসেজের স্ক্রিনশট', en: 'Screenshots of threatening or abusive messages' },
      { bn: 'ভাঙা বা নষ্ট করা জিনিসের ছবি', en: 'Photos of things that were broken or damaged' },
      { bn: 'আগের জিডি বা অভিযোগের কপি (যদি থাকে)', en: 'Copy of an earlier GD or complaint (if any)' },
    ],
    label: 'চিকিৎসার কাগজ',
  },
  family_maintenance: {
    examples: [
      { bn: 'কাবিননামা', en: 'Marriage deed (kabinnama)' },
      { bn: 'তালাকনামা বা তালাকের নোটিশ (তালাক হয়ে থাকলে)', en: 'Divorce deed or notice (if divorced)' },
      { bn: 'সংসার বা চিকিৎসার খরচের রসিদ', en: 'Receipts for household or medical expenses' },
      { bn: 'জাতীয় পরিচয়পত্র', en: 'National ID card' },
    ],
    label: 'কাবিননামা',
  },
  land_mutation: {
    examples: [
      { bn: 'ওয়ারিশান সনদ ও মৃত্যু সনদ', en: 'Heirship (warishan) certificate and death certificate' },
      { bn: 'খতিয়ান ও দলিলের কপি', en: 'Copies of the khatian and the deed' },
      { bn: 'সর্বশেষ খাজনার রসিদ (দাখিলা)', en: 'Latest land tax receipt (dakhila)' },
      { bn: 'জাতীয় পরিচয়পত্র', en: 'National ID card' },
    ],
    label: 'ওয়ারিশান সনদ',
  },
  land_crime_complaint: {
    examples: [
      { bn: 'মাটি কাটা বা ভরাটের জায়গার ছবি, নিরাপদে তোলা গেলে (তারিখ লিখে রাখুন)', en: 'The place being cut or filled, if it is safe to take a photo (note the date)' },
      { bn: 'ব্যবহার করা ট্রাক বা খননযন্ত্রের ছবি', en: 'The trucks or diggers being used' },
      { bn: 'জমির খতিয়ান বা খাজনার রসিদ', en: 'Khatian or land tax receipt' },
      { bn: 'জাতীয় পরিচয়পত্র', en: 'National ID card' },
    ],
    label: 'মাটি কাটার ছবি',
  },
  possession_recovery: {
    examples: [
      { bn: 'জমি আগে আপনার দখলে থাকার প্রমাণ: খাজনার রসিদ, খতিয়ান, দলিল বা বিদ্যুৎ বিল', en: 'Proof that you held the land before: tax receipt, khatian, deed or electricity bill' },
      { bn: 'বেদখলের আগের ও পরের জমির ছবি', en: 'Photos of the land before and after it was taken' },
      { bn: 'বেদখলের পর করা জিডি বা অভিযোগের কপি (যদি থাকে)', en: 'Copy of a GD or complaint made afterwards (if any)' },
    ],
    label: 'খাজনার রসিদ',
  },
  cheque_dishonour: {
    examples: [
      { bn: 'ফেরত আসা চেকের দুই পাশের ছবি', en: 'Both sides of the returned cheque' },
      { bn: 'ব্যাংকের ডিজঅনার স্লিপ বা রিটার্ন মেমো', en: "The bank's dishonour slip or return memo" },
      { bn: 'কেন টাকা পাওনা তার কাগজ: চুক্তি, বিল বা রসিদ', en: 'Papers showing why the money is owed: agreement, bill or receipt' },
    ],
    label: 'ডিজঅনার স্লিপ',
  },
  bail_petition: {
    examples: [
      { bn: 'এজাহার বা নালিশি দরখাস্ত এবং আদালতের আদেশের কপি', en: 'Copies of the FIR or complaint petition and the court order' },
      { bn: 'চিকিৎসার সনদ বা শিক্ষার্থী পরিচয়পত্র (প্রযোজ্য হলে)', en: 'Medical certificate or student ID (if it applies)' },
      { bn: 'স্থায়ী ঠিকানার প্রমাণ ও জাতীয় পরিচয়পত্র', en: 'Proof of permanent address and National ID card' },
    ],
    label: 'এজাহারের কপি',
  },
  board_certificate_correction: {
    examples: [
      { bn: 'যে সনদ বা রেজিস্ট্রেশন কার্ডে ভুল আছে', en: 'The certificate or registration card with the mistake' },
      { bn: 'সঠিক তথ্যের প্রমাণ, যেমন জন্ম সনদ বা জাতীয় পরিচয়পত্র', en: 'Proof of the correct information, such as a birth certificate or National ID card' },
      { bn: 'প্রতিষ্ঠান প্রধানের সুপারিশ', en: 'Recommendation from the head of the institution' },
      { bn: 'বোর্ডের ফি জমার রসিদ', en: "Receipt for the board's fee" },
    ],
    label: 'এসএসসি সনদ',
  },
  birth_registration_correction: {
    examples: [
      { bn: 'এখনকার জন্ম সনদ, যেটিতে ভুল আছে', en: 'The current birth certificate with the mistake' },
      { bn: 'সঠিক তথ্যের প্রমাণ, যেমন শিক্ষা সনদ বা মা-বাবার জাতীয় পরিচয়পত্র', en: "Proof of the correct information, such as a school certificate or the parents' National ID cards" },
      { bn: 'অনলাইন আবেদনের প্রিন্ট কপি ও ফি জমার রসিদ', en: 'Printed online application and fee receipt' },
    ],
    label: 'বর্তমান জন্ম সনদ',
  },
  nid_correction_statement: {
    examples: [
      { bn: 'এখনকার জাতীয় পরিচয়পত্রের দুই পাশ', en: 'Both sides of the current National ID card' },
      { bn: 'সঠিক তথ্যের প্রমাণ, যেমন এসএসসি সনদ, পাসপোর্ট বা জন্ম সনদ', en: 'Proof of the correct information, such as an SSC certificate, passport or birth certificate' },
      { bn: 'মা-বাবার নাম ভুল হলে: মা, বাবা বা ভাই-বোনের জাতীয় পরিচয়পত্র', en: "If a parent's name is wrong: a parent's or sibling's National ID card" },
      { bn: 'অনলাইন আবেদন ও ফি জমার রসিদ', en: 'Online application and fee receipt' },
    ],
    label: 'বর্তমান এনআইডি',
  },
  affidavit_name_correction: {
    examples: [
      { bn: 'যে কাগজ বা সনদে নাম বা তথ্য ভুল আছে', en: 'The document or certificate with the wrong name or information' },
      { bn: 'সঠিক নাম বা তথ্যের সরকারি প্রমাণ, যেমন জাতীয় পরিচয়পত্র বা জন্ম সনদ', en: 'Official proof of the correct one, such as a National ID card or birth certificate' },
    ],
    label: 'জন্ম সনদ',
  },
  succession_certificate_petition: {
    examples: [
      { bn: 'মৃত্যু সনদ ও ওয়ারিশ সনদ', en: 'Death certificate and heirship (warish) certificate' },
      { bn: 'মৃত ব্যক্তির ব্যাংক হিসাব, সঞ্চয়পত্র বা শেয়ারের কাগজ', en: "The deceased person's bank statement, savings certificates or share papers" },
      { bn: 'আবেদনকারীর জাতীয় পরিচয়পত্র', en: "Applicant's National ID card" },
    ],
    label: 'মৃত্যু সনদ',
  },
};
