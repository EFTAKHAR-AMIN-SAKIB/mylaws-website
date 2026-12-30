/**
 * Everyday answers: what to say when an ordinary person brings one of the problems people ask about most.
 * Used when no AI model answers, and given to the model as the law to rest on (answerRetrieval.ts).
 *
 * Rules for every entry (checked by tests/everyday_answers.test.ts):
 *  - `meaning` is what the citizen reads as the answer. Every legal claim in it is in the text of a `lead` section.
 *  - A step that states law names its section in `src`. A step that is only good sense has no source.
 *  - Write the way a caring, knowledgeable person talks: short sentences, "আপনি", no legal jargon without its meaning.
 *  - Never state a fact the citizen did not give; say "হলে / if" instead.
 *  - Never promise a result ("you will get it back"), and say so plainly when the law is weak.
 */
export type Office = 'police' | 'legalAid' | 'consumer' | 'labour' | 'women';
export type EverydayDraft = 'gd' | 'dncrp' | 'land_crime_complaint' | 'possession_recovery' | 'cheque_dishonour' | 'family_maintenance' | 'land_mutation' | 'dife' | 'bail_petition';
/** [Bangla, English, section ids, office] */
export type Step = [string, string, string[], Office?];
export interface EverydayAnswer {
  /** the issue_type fact other parts of the app read */
  issue: string;
  lead: string[];
  bn: { title: string; understanding: string; meaning: string };
  en: { title: string; understanding: string; meaning: string };
  steps: Step[];
  /** what this answer cannot settle, said honestly */
  limit?: [string, string];
  drafts?: EverydayDraft[];
}

const AID: Step = [
  'উকিলের খরচ নিয়ে চিন্তা থাকলে ১৬৬৯৯ নম্বরে ফোন করুন; সরকারি লিগ্যাল এইড থেকে বিনামূল্যে পরামর্শ ও আইনজীবী পাওয়া যায়।',
  'If the cost of a lawyer worries you, call 16699: government legal aid gives free advice and a lawyer.',
  ['legalaid-16'],
  'legalAid',
];
const FAMILY_AID: Step = [
  'আগে জেলা লিগ্যাল এইড অফিসে যান বা ১৬৬৯৯-এ ফোন করুন। এ ধরনের পারিবারিক বিরোধে মামলার আগে সেখানে বিনামূল্যে মধ্যস্থতার আবেদন করতে হয়; মীমাংসা না হলে তারাই মামলার পথ দেখিয়ে দেয়।',
  'First go to the District Legal Aid Office or call 16699. In this kind of family dispute you have to apply there for free mediation before a case; if it fails, they show you how to file.',
  ['legalaid-21b'],
  'legalAid',
];
const POLICE_REFUSE: Step = [
  'থানা অভিযোগ না নিলে পুলিশ সুপারকে লিখিতভাবে জানান, অথবা সরাসরি ম্যাজিস্ট্রেট আদালতে নালিশ করুন।',
  'If the police station will not take it, write to the Superintendent of Police, or complain directly to the Magistrate’s court.',
  ['crpc-200'],
  'police',
];

export const EVERYDAY: Record<string, EverydayAnswer> = {
  /* ---------- phone, internet, reputation ---------- */
  phone_abuse: {
    issue: 'online_harassment',
    lead: ['telecom-70'],
    bn: {
      title: 'ফোনে বা মেসেজে বারবার বিরক্ত করা',
      understanding: 'কেউ বারবার ফোন বা মেসেজ দিয়ে বিরক্ত করলে মনের শান্তি নষ্ট হয়ে যায়, তবে এটা আপনাকে মেনে নিতে হবে না। প্রমাণ রেখে অপারেটর বা থানায় জিডি করে আইনি ব্যবস্থা নিলে দায়ী ব্যক্তির এক লাখ টাকা পর্যন্ত জরিমানা হতে পারে।',
      meaning: 'যুক্তিসঙ্গত কারণ ছাড়া কাউকে বারবার ফোন করে বিরক্ত করা টেলিযোগাযোগ আইনের ধারা ৭০ অনুযায়ী অপরাধ, এক লাখ টাকা পর্যন্ত জরিমানা হতে পারে। নম্বরটা কার, তা আপনাকে খুঁজে বের করতে হবে না; অভিযোগ পেলে সেটা বের করার পথ আছে।',
    },
    en: {
      title: 'Repeated unwanted calls or messages',
      understanding: 'Being called or messaged again and again wears a person down, and you do not have to put up with it. With call logs and screenshots, reporting the number and filing a GD can lead to a fine of up to 1 lakh taka for the offender.',
      meaning: 'Calling someone repeatedly without a reasonable cause so as to annoy them is an offence under section 70 of the Telecommunication Act, with a fine of up to 1 lakh taka. You do not have to find out whose number it is; once you complain, there is a way to trace it.',
    },
    steps: [
      ['উত্তর দেবেন না, তর্কও করবেন না। কল লিস্ট ও মেসেজের স্ক্রিনশট রাখুন, তারিখ আর সময়সহ।', 'Do not reply or argue. Keep screenshots of the call list and messages, with dates and times.', []],
      ['নম্বরটা ব্লক করুন, তারপর আপনার মোবাইল অপারেটরকে জানান। সমাধান না হলে বিটিআরসির ১০০ নম্বরে ফোন করুন।', 'Block the number, then tell your mobile operator. If that does not solve it, call BTRC on 100.', ['btrc-harassment-helpline-100']],
      ['থানায় জিডি করুন, নম্বর আর স্ক্রিনশট সঙ্গে দিন। অনলাইনেও করা যায়: gd.police.gov.bd।', 'File a GD at the police station with the number and screenshots. You can also do it online: gd.police.gov.bd.', ['police-44-gd'], 'police'],
      ['কথায় বা মেসেজে অশ্লীলতা, হুমকি বা টাকার দাবি থাকলে সেটা জিডিতে আলাদা করে লিখুন; তাতে বেশি শাস্তির ধারা খাটতে পারে।', 'If there is obscenity, a threat or a demand for money, write that separately in the GD; more serious sections may then apply.', ['telecom-69', 'penal-507']],
    ],
    drafts: ['gd'],
  },
  phone_threat: {
    issue: 'police_gd_threat',
    lead: ['penal-507', 'penal-506'],
    bn: {
      title: 'ফোনে বা অচেনা নম্বর থেকে হুমকি',
      understanding: 'ফোনে হুমকি পেলে ভয় লাগাটাই স্বাভাবিক, তবে নম্বর অচেনা হলেও আপনি অসহায় নন। কল ও মেসেজ রেখে থানায় জিডি করলে হুমকিদাতার দুই বছর পর্যন্ত জেল, মেরে ফেলার হুমকি হলে সাত বছর পর্যন্ত, আর পরিচয় লুকালে আরও দুই বছর জেল হতে পারে।',
      meaning: 'ভয় দেখানো বা হুমকি দেওয়া দণ্ডবিধির ধারা ৫০৬ অনুযায়ী অপরাধ, দুই বছর পর্যন্ত জেল হতে পারে; মেরে ফেলার হুমকি হলে সাত বছর পর্যন্ত। আর হুমকিদাতা নিজের পরিচয় লুকিয়ে করলে ধারা ৫০৭ অনুযায়ী এর সঙ্গে আরও দুই বছর পর্যন্ত জেল যোগ হতে পারে।',
    },
    en: {
      title: 'Threats by phone or from an unknown number',
      understanding: 'It is natural to feel frightened by a threat on the phone, even from an unknown number. Keep the call logs and messages and file a GD; the offender faces up to two years in prison, up to seven for a threat to kill, and up to two more if they hide their identity.',
      meaning: 'Threatening someone is an offence under section 506 of the Penal Code, with up to two years in prison, or up to seven if the threat is to kill. If the person hides who they are, section 507 can add up to two more years.',
    },
    steps: [
      ['এখনই বিপদ মনে হলে ৯৯৯-এ ফোন করুন।', 'If you feel in danger right now, call 999.', [], 'police'],
      ['কল রেকর্ড, মেসেজ আর নম্বর রেখে দিন; কিছু মুছবেন না, পাল্টা হুমকিও দেবেন না।', 'Keep the call record, messages and number; delete nothing and do not threaten back.', []],
      ['থানায় জিডি করুন। হুবহু কী কথা বলেছে, কখন, কোন নম্বর থেকে, তা লিখুন এবং জিডির কপি নিন।', 'File a GD. Write the exact words, the time and the number, and take a copy.', ['police-44-gd'], 'police'],
      ['হুমকি চলতে থাকলে নির্বাহী ম্যাজিস্ট্রেটের কাছে ধারা ১০৭-এ আবেদন করা যায়, যাতে শান্তি রক্ষার মুচলেকা নেওয়া হয়।', 'If the threats continue, you can apply to an Executive Magistrate under section 107 to have the person bound to keep the peace.', ['crpc-107']],
    ],
    drafts: ['gd'],
  },
  threat: {
    issue: 'police_gd_threat',
    lead: ['penal-506', 'penal-503'],
    bn: {
      title: 'হুমকি বা প্রাণনাশের ভয় দেখানো',
      understanding: 'হুমকি পেয়ে চুপ করে থাকবেন না; আগে নিজের নিরাপত্তা, তারপর প্রমাণ রেখে থানায় লিখিত অভিযোগ করুন। আইনি ব্যবস্থা নিলে হুমকিদাতার দুই বছর পর্যন্ত, আর মেরে ফেলা বা গুরুতর জখমের হুমকি হলে সাত বছর পর্যন্ত জেল হতে পারে।',
      meaning: 'কারও শরীর, সম্পত্তি বা সুনামের ক্ষতি করার ভয় দেখানো আইনে অপরাধ (দণ্ডবিধির ধারা ৫০৩)। এর শাস্তি দুই বছর পর্যন্ত জেল, আর মেরে ফেলা বা গুরুতর জখমের হুমকি হলে সাত বছর পর্যন্ত (ধারা ৫০৬)।',
    },
    en: {
      title: 'Threats, including threats to kill',
      understanding: 'Please do not stay silent about a threat; put your safety first, keep proof, and file a written complaint. Legal action can bring up to two years in prison for the offender, or up to seven if the threat is to kill or cause grievous hurt.',
      meaning: 'Threatening to harm someone’s body, property or reputation in order to frighten them is an offence (Penal Code section 503). It carries up to two years in prison, and up to seven if the threat is to kill or cause grievous hurt (section 506).',
    },
    steps: [
      ['এখনই হামলার ভয় থাকলে ৯৯৯-এ ফোন করুন এবং একা থাকবেন না।', 'If you fear an attack now, call 999 and do not stay alone.', [], 'police'],
      ['কে, কবে, কোথায়, ঠিক কী বলেছে লিখে রাখুন। মেসেজ, রেকর্ডিং আর সাক্ষীর নাম রাখুন।', 'Write down who said exactly what, when and where. Keep messages, recordings and the names of witnesses.', []],
      ['থানায় জিডি করুন এবং জিডি নম্বরসহ কপি নিন। পরে কিছু ঘটলে এটাই আপনার প্রথম প্রমাণ।', 'File a GD and take a copy with its number. If anything happens later, this is your first proof.', ['police-44-gd'], 'police'],
      ['বারবার হুমকি দিলে নির্বাহী ম্যাজিস্ট্রেটের কাছে ধারা ১০৭-এ আবেদন করে শান্তি রক্ষার মুচলেকা চাইতে পারেন।', 'If it keeps happening, you can ask an Executive Magistrate under section 107 to bind the person to keep the peace.', ['crpc-107']],
    ],
    drafts: ['gd'],
  },
  fake_id: {
    issue: 'fake_social_account',
    lead: ['penal-419'],
    bn: {
      title: 'আপনার নাম বা ছবি দিয়ে ভুয়া আইডি',
      understanding: 'আপনার নাম বা ছবি দিয়ে অন্য কেউ ভুয়া আইডি চালালে আগে প্রমাণ ও লিংক রেখে আইডিটা রিপোর্ট করুন এবং থানায় জিডি করুন। পরিচয় সেজে প্রতারণার জন্য আসামির তিন বছর পর্যন্ত জেল বা জরিমানা বা দুটোই হতে পারে।',
      meaning: 'অন্যের পরিচয় সেজে কাউকে ঠকানো দণ্ডবিধির ধারা ৪১৯ অনুযায়ী অপরাধ, তিন বছর পর্যন্ত জেল বা জরিমানা বা দুটোই হতে পারে। আইডিটা দিয়ে টাকা চাওয়া, বদনাম করা বা অশ্লীল কিছু ছড়ানো হলে সেগুলোর জন্য আলাদা ধারাও খাটে।',
    },
    en: {
      title: 'A fake account with your name or photo',
      understanding: 'If someone is running a fake account in your name or with your photo, save the link and screenshots first, report it, and file a GD. Cheating by pretending to be someone else can bring up to three years in prison, a fine, or both for the offender.',
      meaning: 'Cheating people by pretending to be someone else is an offence under section 419 of the Penal Code, with up to three years in prison, a fine, or both. If the account is used to ask for money, defame you or spread obscene material, other sections apply as well.',
    },
    steps: [
      ['আগে আইডির লিংক, প্রোফাইল আর পোস্টের স্ক্রিনশট নিন। রিপোর্ট করার পর আইডি মুছে গেলে প্রমাণও চলে যায়।', 'First save the account link and screenshots of the profile and posts. Once it is taken down, the proof goes too.', []],
      ['তারপর ফেসবুকে "Report profile" থেকে "Pretending to be someone" বেছে রিপোর্ট করুন; বন্ধুদেরও করতে বলুন।', 'Then report it on Facebook: "Report profile", then "Pretending to be someone". Ask friends to report it too.', []],
      ['থানায় জিডি করুন, লিংক ও স্ক্রিনশট দিন। এতে ভুয়া আইডির কোনো কাজের দায় আপনার ওপর আসা ঠেকানো সহজ হয়।', 'File a GD with the link and screenshots. It also helps protect you from blame for what the fake account does.', ['police-44-gd'], 'police'],
      ['আইডি থেকে ব্যক্তিগত ছবি ছড়ানোর ভয় দেখালে বা টাকা চাইলে কিছু দেবেন না; সেটা সাইবার সুরক্ষা আইনের ধারা ২৫-এর গুরুতর অপরাধ।', 'If it threatens to spread private photos or demands money, give nothing; that is a serious offence under section 25 of the Cyber Protection Act.', ['cyber-prot-25']],
    ],
    drafts: ['gd'],
  },
  fb_hacked: {
    issue: 'account_hacked',
    lead: ['cyber-prot-18'],
    bn: {
      title: 'ফেসবুক বা অন্য অ্যাকাউন্ট হ্যাক',
      understanding: 'অ্যাকাউন্ট হ্যাক হলে সময়টাই আসল। আগে অ্যাকাউন্ট ফেরানোর চেষ্টা করুন, সঙ্গে সঙ্গে পরিচিতদের সতর্ক করুন।',
      meaning: 'অনুমতি ছাড়া কারও অ্যাকাউন্ট, ফোন বা কম্পিউটারে ঢোকা সাইবার সুরক্ষা আইন, ২০২৬-এর ধারা ১৮ অনুযায়ী অপরাধ। তাই এটা শুধু ফেসবুকের বিষয় নয়, আপনি পুলিশের সাহায্যও চাইতে পারেন।',
    },
    en: {
      title: 'Facebook or another account hacked',
      understanding: 'Time matters most when an account is hacked. Try to recover it first, and warn your contacts straight away.',
      meaning: 'Getting into someone’s account, phone or computer without permission is an offence under section 18 of the Cyber Protection Act 2026. So this is not only a matter for Facebook; you can ask the police for help too.',
    },
    steps: [
      ['facebook.com/hacked থেকে অ্যাকাউন্ট ফেরানোর চেষ্টা করুন, আর ওই ইমেইল ও ফোনের পাসওয়ার্ডও বদলে ফেলুন।', 'Try to recover the account at facebook.com/hacked, and change the password of the linked email too.', []],
      ['বন্ধু ও আত্মীয়দের জানিয়ে দিন, আপনার আইডি থেকে টাকা চাইলে যেন কেউ না পাঠায়।', 'Tell friends and relatives not to send money if your account asks for it.', []],
      ['থানায় জিডি করুন: আইডির লিংক, কবে থেকে ঢুকতে পারছেন না, আর হ্যাকার কী করছে তার স্ক্রিনশট দিন।', 'File a GD with the account link, when you lost access, and screenshots of what the hacker is doing.', ['police-44-gd'], 'police'],
      ['হ্যাকার টাকা চাইলে বা ছবি ছড়ানোর ভয় দেখালে দেবেন না; সেটা ধারা ২৫-এর আলাদা অপরাধ, অভিযোগে লিখুন।', 'If the hacker demands money or threatens to spread photos, do not pay; that is a separate offence under section 25, so put it in the complaint.', ['cyber-prot-25']],
    ],
    drafts: ['gd'],
  },
  defamation: {
    issue: 'defamation',
    lead: ['penal-500', 'penal-499'],
    bn: {
      title: 'মিথ্যা রটিয়ে মানহানি',
      understanding: 'আপনার নামে মিথ্যা ছড়ালে কষ্ট পাওয়া স্বাভাবিক। তবে পাল্টা পোস্ট না দিয়ে আইনি পথে গেলে আপনার অবস্থান শক্ত থাকে।',
      meaning: 'সুনাম নষ্ট করার জন্য কারও নামে কথা বলে, লিখে বা ছবি দিয়ে অপবাদ ছড়ানো মানহানি (দণ্ডবিধির ধারা ৪৯৯)। শাস্তি দুই বছর পর্যন্ত বিনাশ্রম কারাদণ্ড, বা জরিমানা, বা দুটোই (ধারা ৫০০)। তবে জনস্বার্থে বলা সত্য কথা বা সৎ উদ্দেশ্যে করা অভিযোগের মতো কিছু ক্ষেত্রে মানহানি হয় না।',
    },
    en: {
      title: 'Defamation: false things said about you',
      understanding: 'It hurts when someone spreads lies about you. Taking the legal route, rather than posting back, keeps your position strong.',
      meaning: 'Spreading an accusation about someone by words, writing or images in order to harm their reputation is defamation (Penal Code section 499). It carries up to two years of simple imprisonment, a fine, or both (section 500). Some statements are exempt, such as a truth told for the public good or a complaint made in good faith.',
    },
    steps: [
      ['পোস্ট, কমেন্ট, লিংক আর তারিখের স্ক্রিনশট নিন। মুখে বললে কারা শুনেছে, তাদের নাম লিখে রাখুন।', 'Take screenshots of the posts, comments, links and dates. If it was spoken, write down who heard it.', []],
      ['থানায় জিডি করে রাখুন। মানহানিতে পুলিশ সাধারণত সরাসরি মামলা নেয় না।', 'File a GD for the record. The police do not usually open a defamation case directly.', ['crpc-155'], 'police'],
      ['বিচার চাইলে ম্যাজিস্ট্রেট আদালতে নিজে নালিশি মামলা করতে হয়; একজন আইনজীবী আবেদনটা লিখে দেবেন।', 'To seek punishment, you file a complaint case yourself in the Magistrate’s court; a lawyer can write the petition.', ['crpc-200']],
      AID,
    ],
    drafts: ['gd'],
  },
  verbal_abuse: {
    issue: 'verbal_abuse',
    lead: ['penal-504'],
    bn: {
      title: 'গালাগালি ও অপমান',
      understanding: 'প্রতিদিন গালি শুনে চুপ করে থাকা কঠিন। পাল্টা না বলে প্রমাণ রাখলে লাভটা আপনারই।',
      meaning: 'ইচ্ছা করে এমনভাবে অপমান করা, যাতে মানুষ রেগে গিয়ে ঝগড়া বা মারামারিতে জড়িয়ে পড়তে পারে, দণ্ডবিধির ধারা ৫০৪ অনুযায়ী অপরাধ। শাস্তি দুই বছর পর্যন্ত জেল, বা জরিমানা, বা দুটোই। তবে সব কটু কথা এই ধারায় পড়ে না।',
    },
    en: {
      title: 'Insults and verbal abuse',
      understanding: 'It is hard to stay quiet when someone abuses you. Keeping proof instead of answering back works in your favour.',
      meaning: 'Deliberately insulting someone in a way likely to provoke a fight or a breach of the peace is an offence under section 504 of the Penal Code, with up to two years in prison, a fine, or both. Not every rude word is covered, though.',
    },
    steps: [
      ['কবে, কোথায়, কী কথা বলেছে আর কে শুনেছে লিখে রাখুন; নিরাপদে পারলে রেকর্ড করুন।', 'Write down when, where, what was said and who heard it; record it if you safely can.', []],
      ['এলাকার মুরব্বি বা ইউপি সদস্য/ওয়ার্ড কাউন্সিলরকে জানিয়ে থামানোর চেষ্টা করুন; অনেক সময় এতেই মেটে।', 'Ask a respected elder, the UP member or the ward councillor to step in; often that settles it.', []],
      ['না থামলে থানায় জিডি করুন। নারীকে অশ্লীল কথা বলা হলে সেটা লিখুন; তখন ধারা ৫০৯-ও খাটে।', 'If it does not stop, file a GD. If obscene words are aimed at a woman, say so; section 509 then applies too.', ['police-44-gd', 'penal-509'], 'police'],
      ['বিচার চাইলে ম্যাজিস্ট্রেট আদালতে নালিশ করা যায়।', 'To seek punishment, you can complain to the Magistrate’s court.', ['crpc-200']],
    ],
    drafts: ['gd'],
  },

  /* ---------- money and cheating ---------- */
  online_shop: {
    issue: 'consumer_fraud',
    lead: ['consumer-45'],
    bn: {
      title: 'অনলাইন কেনাকাটায় প্রতারণা (ভোক্তা অধিকার)',
      understanding: 'টাকা নিয়ে পণ্য না দেওয়া বা কথামতো না দেওয়া শুধু খারাপ ব্যবহার নয়, এটা অপরাধ। প্রমাণ থাকলে অভিযোগ করা বেশ সহজ, খরচও লাগে না।',
      meaning: 'দাম নিয়ে প্রতিশ্রুত পণ্য বা সেবা ঠিকমতো না দিলে ভোক্তা অধিকার সংরক্ষণ আইনের ধারা ৪৫ অনুযায়ী এক বছর পর্যন্ত জেল, বা ৫০ হাজার টাকা পর্যন্ত জরিমানা, বা দুটোই হতে পারে।',
    },
    en: {
      title: 'Paid online but the product never came',
      understanding: 'Taking money and not delivering what was promised is not just bad service; it is an offence. With proof, complaining is easy and free.',
      meaning: 'Failing to properly deliver goods or services after taking the price is an offence under section 45 of the Consumers’ Right Protection Act, with up to one year in prison, a fine of up to 50,000 taka, or both.',
    },
    steps: [
      ['পেজের লিংক, অর্ডারের চ্যাট, পেমেন্টের ট্রানজেকশন আইডি আর বিক্রেতার নম্বরের স্ক্রিনশট রাখুন।', 'Keep screenshots of the page link, the order chat, the payment transaction ID and the seller’s number.', []],
      ['ঘটনার ৩০ দিনের মধ্যে ভোক্তা অধিকার অধিদপ্তরে অভিযোগ করুন (হটলাইন ১৬১২১)। এই সময়টা পেরোতে দেবেন না।', 'Complain to the Directorate of National Consumer Rights Protection within 30 days (hotline 16121). Do not let this time pass.', ['consumer-60'], 'consumer'],
      ['অভিযোগ প্রমাণিত হয়ে জরিমানা আদায় হলে তার ২৫ শতাংশ অভিযোগকারী পান।', 'If the complaint is proved and a fine is collected, the complainant gets 25 percent of it.', ['consumer-76']],
      ['পেজটা ভুয়া হলে বা ব্লক করে দিলে থানাতেও জানান; শুরু থেকেই ঠকানোর উদ্দেশ্য থাকলে সেটা প্রতারণা (দণ্ডবিধি ধারা ৪২০)।', 'If the page is fake or has blocked you, tell the police too; if the aim was to deceive from the start, it is cheating (Penal Code section 420).', ['penal-420'], 'police'],
    ],
    limit: ['ভোক্তা অধিদপ্তর জরিমানা করতে পারে, তবে পুরো টাকা ফেরতের নিশ্চয়তা আইন দেয় না।', 'The Directorate can fine the seller, but the law does not guarantee a full refund.'],
    drafts: ['dncrp'],
  },
  scam: {
    issue: 'cheating_fraud',
    lead: ['penal-420'],
    bn: {
      title: 'মিথ্যা আশ্বাস দিয়ে টাকা নেওয়া',
      understanding: 'কষ্টের টাকা এভাবে গেলে খুব খারাপ লাগে, আর এতে লজ্জার কিছু নেই। যত তাড়াতাড়ি অভিযোগ করবেন, টাকার পথ ধরা তত সহজ।',
      meaning: 'শুরু থেকেই ঠকানোর উদ্দেশ্যে মিথ্যা বলে কারও কাছ থেকে টাকা নেওয়া দণ্ডবিধির ধারা ৪২০ অনুযায়ী প্রতারণা। শাস্তি সাত বছর পর্যন্ত জেল, সঙ্গে জরিমানা। চাকরি, দ্বিগুণ লাভ বা লটারি, যে কথাই বলা হোক, নিয়মটা একই।',
    },
    en: {
      title: 'Money taken by a false promise',
      understanding: 'Losing hard-earned money this way hurts, and there is nothing to be ashamed of. The sooner you complain, the easier it is to follow the money.',
      meaning: 'Taking someone’s money with a lie, meaning to deceive from the start, is cheating under section 420 of the Penal Code, with up to seven years in prison and a fine. It makes no difference whether the promise was a job, double profit or a prize.',
    },
    steps: [
      ['আর এক টাকাও দেবেন না। "আগের টাকা তুলতে ফি লাগবে" বললে সেটাও ফাঁদ।', 'Do not pay another taka. "Pay a fee to get your money back" is part of the trap.', []],
      ['টাকা দেওয়ার প্রমাণ (বিকাশ/ব্যাংকের রসিদ), চ্যাট, কল, লোকটার নাম, নম্বর আর সাক্ষীদের নাম গুছিয়ে রাখুন।', 'Collect the payment proof (bKash or bank slips), chats, calls, the person’s name and number, and witnesses.', []],
      ['বিকাশ, নগদ বা ব্যাংকে টাকা পাঠিয়ে থাকলে এখনই তাদের হেল্পলাইনে জানান; টাকা থাকলে আটকানোর সুযোগ থাকে।', 'If you sent money by bKash, Nagad or bank, tell their helpline now; if the money is still there it may be held.', ['payment-settlement-24']],
      ['থানায় লিখিত অভিযোগ দিন। অনলাইনে ঠকানো হলে সাইবার সুরক্ষা আইনের ধারা ২২-এর কথাও লিখুন।', 'Give the police a written complaint. If the deception was online, mention section 22 of the Cyber Protection Act too.', ['penal-420', 'cyber-prot-22'], 'police'],
      POLICE_REFUSE,
    ],
    limit: ['মামলা হলেই টাকা ফেরত আসবে, এমন নিশ্চয়তা নেই; টাকা আদায়ে আলাদা দেওয়ানি মামলাও লাগতে পারে।', 'A criminal case does not guarantee the money back; a separate civil suit may be needed to recover it.'],
    drafts: ['gd'],
  },
  wrong_number: {
    issue: 'mistaken_transfer',
    lead: ['contract-72', 'payment-settlement-24'],
    bn: {
      title: 'ভুল নম্বরে টাকা চলে যাওয়া',
      understanding: 'ভুল নম্বরে টাকা চলে গেলে এখনই ফোনটা করুন। প্রাপক টাকা তুলে ফেলার আগে জানালে ফেরতের সুযোগ সবচেয়ে বেশি।',
      meaning: 'ভুল করে পাওয়া টাকা রেখে দেওয়ার অধিকার কারও নেই; চুক্তি আইনের ধারা ৭২ অনুযায়ী তা ফেরত দিতেই হবে। আর ভুল লেনদেনের টাকা ব্যাংক বা মোবাইল ব্যাংকিং প্রতিষ্ঠান প্রাপকের হিসাব থেকে কেটে নিতে পারে, হিসাবে টাকা না থাকলে ফেরত দিতে নির্দেশ দিতে পারে (পরিশোধ ও নিষ্পত্তি ব্যবস্থা আইন, ২০২৪, ধারা ২৪)।',
    },
    en: {
      title: 'Money sent to the wrong number',
      understanding: 'Make the call now. The best chance of getting it back is before the other person withdraws the money.',
      meaning: 'Nobody has a right to keep money received by mistake; under section 72 of the Contract Act it must be returned. The bank or mobile money provider can also take a mistaken payment back out of the recipient’s account, or direct them to return it if the balance is not enough (Payment and Settlement Systems Act 2024, section 24).',
    },
    steps: [
      ['এখনই অ্যাপে লেখা অফিশিয়াল হেল্পলাইনে (বিকাশ, নগদ, রকেট বা ব্যাংক) ফোন করে ট্রানজেকশন আইডি দিন এবং ভুল লেনদেন হিসেবে অভিযোগ লেখান।', 'Call the official helpline shown in the app (bKash, Nagad, Rocket or your bank) now, give the transaction ID, and register it as a mistaken transfer.', ['payment-settlement-24']],
      ['প্রাপককে আগে ফোন করে সতর্ক না করাই ভালো; টাকা তুলে ফেলতে পারে। প্রতিষ্ঠানকে আগে জানান।', 'It is better not to alert the recipient first, as they may withdraw it. Tell the provider first.', []],
      ['থানায় একটা জিডি করুন; টাকা আটকে রাখতে প্রতিষ্ঠান জিডির কপি চাইতে পারে।', 'File a GD; the provider may ask for a copy to hold the money.', ['police-44-gd'], 'police'],
      ['মালিক কে জেনেও সে টাকা ফেরত না দিলে দণ্ডবিধির ধারা ৪০৩ অনুযায়ী আত্মসাতের অভিযোগ করা যায়।', 'If the person knows whose money it is and still keeps it, you can complain of misappropriation under section 403 of the Penal Code.', ['penal-403'], 'police'],
    ],
    limit: ['প্রাপক টাকা তুলে ফেললে সময় লাগতে পারে; আইন ফেরতের দায় দেয়, তবে সঙ্গে সঙ্গে পাওয়ার নিশ্চয়তা দেয় না।', 'If the money is already withdrawn it can take time; the law makes them liable to return it but does not guarantee it comes at once.'],
    drafts: ['gd'],
  },
  bank_money: {
    issue: 'unauthorised_bank_transaction',
    lead: ['payment-settlement-24', 'cyber-prot-24'],
    bn: {
      title: 'ব্যাংক হিসাব বা কার্ড থেকে অজান্তে টাকা যাওয়া',
      understanding: 'আপনার অজান্তে টাকা গেলে এক মিনিটও দেরি করবেন না: আগে কার্ড আর হিসাব বন্ধ করান, তারপর বাকি সব।',
      meaning: 'অনুমতি ছাড়া ব্যাংক হিসাব বা কার্ড থেকে টাকা সরানো সাইবার সুরক্ষা আইন, ২০২৬-এর ধারা ২৪ অনুযায়ী অপরাধ। আর অননুমোদিত লেনদেনের টাকা ব্যাংক প্রাপকের হিসাব থেকে কেটে নিতে বা ফেরত দিতে নির্দেশ দিতে পারে (পরিশোধ ও নিষ্পত্তি ব্যবস্থা আইন, ২০২৪, ধারা ২৪)। তাই ব্যাংকে দ্রুত লিখিত অভিযোগ করাটা খুব জরুরি।',
    },
    en: {
      title: 'Money gone from a bank account or card without your knowledge',
      understanding: 'If money left without your knowledge, do not lose a minute: block the card and account first, then do the rest.',
      meaning: 'Moving money from someone’s bank account or card without permission is an offence under section 24 of the Cyber Protection Act 2026. The bank can also take an unauthorised payment back from the recipient’s account or direct its return (Payment and Settlement Systems Act 2024, section 24). That is why a quick written complaint to the bank matters so much.',
    },
    steps: [
      ['কার্ডের পেছনে বা ব্যাংকের অ্যাপে লেখা নম্বরে এখনই ফোন করে কার্ড ও অনলাইন ব্যাংকিং বন্ধ করান, অভিযোগ নম্বর লিখে রাখুন।', 'Call the number on the back of the card or in the bank’s app now, block the card and online banking, and note the complaint number.', []],
      ['একই দিনে শাখায় লিখিত অভিযোগ দিন: কোন লেনদেন আপনি করেননি, তারিখ ও অঙ্কসহ। প্রাপ্তিস্বীকার কপি নিন।', 'The same day, give the branch a written complaint listing the transactions you did not make, with dates and amounts. Get a received copy.', ['payment-settlement-24']],
      ['থানায় জিডি বা লিখিত অভিযোগ করুন; স্টেটমেন্ট আর এসএমএসের স্ক্রিনশট দিন।', 'File a GD or written complaint with the police, with your statement and SMS screenshots.', ['cyber-prot-24'], 'police'],
      ['ব্যাংক সমাধান না দিলে বাংলাদেশ ব্যাংকের গ্রাহক অভিযোগ কেন্দ্রে (১৬২৩৬) জানান। ব্যাংকের কর্মচারী বা এজেন্ট জড়িত থাকলে ব্যাংকও দায়ী থাকে।', 'If the bank does not resolve it, go to Bangladesh Bank’s customer complaint centre (16236). If a bank employee or agent was involved, the bank is liable too.', ['payment-settlement-11']],
    ],
    limit: ['আপনি নিজে ওটিপি বা পিন কাউকে দিয়ে থাকলে টাকা ফেরত পাওয়া কঠিন হতে পারে; তবু অভিযোগ করুন।', 'If you shared an OTP or PIN yourself, recovery can be harder; complain anyway.'],
    drafts: ['gd'],
  },
  friend_loan: {
    issue: 'unpaid_personal_loan',
    lead: ['contract-73'],
    bn: {
      title: 'ধার দেওয়া টাকা ফেরত না পাওয়া',
      understanding: 'কাছের মানুষকে ধার দিয়ে ফেরত না পেলে টাকা আর সম্পর্ক দুটো নিয়েই কষ্ট হয়। লিখিত চুক্তি না থাকলেও পথ বন্ধ নয়।',
      meaning: 'ধারের কথা ঠিক হওয়া মানে একটা চুক্তি; কথা না রাখলে ক্ষতিপূরণ দাবি করা যায় (চুক্তি আইন, ধারা ৭৩)। শুধু টাকা ফেরত না দেওয়া সাধারণত ফৌজদারি অপরাধ নয়, তাই পুলিশ টাকা আদায় করে দেয় না। আসল জায়গা হলো গ্রাম আদালত বা দেওয়ানি আদালত।',
    },
    en: {
      title: 'A loan that is not being paid back',
      understanding: 'When someone close does not repay you, both the money and the relationship hurt. You still have options, even without a written paper.',
      meaning: 'An agreed loan is a contract, and you can claim compensation when it is broken (Contract Act section 73). Not repaying is usually not a crime by itself, so the police do not collect debts. The real place to go is the Village Court or the civil court.',
    },
    steps: [
      ['প্রমাণ গোছান: বিকাশ/ব্যাংকের লেনদেন, মেসেজে "টাকাটা দিয়ে দেব" ধরনের কথা, সাক্ষী। না থাকলে মেসেজে ভদ্রভাবে টাকার কথা তুলে তার উত্তরটা রেখে দিন।', 'Gather proof: bKash or bank records, messages such as "I will pay you back", witnesses. If you have none, politely mention the loan in a message and keep the reply.', []],
      ['একটা তারিখ দিয়ে লিখিতভাবে টাকা ফেরত চান; আইনজীবীর নোটিশ পাঠালে অনেকে তখনই দিয়ে দেয়।', 'Ask for the money in writing with a date; many people pay once a lawyer’s notice arrives.', []],
      ['গ্রামে থাকলে ৩ লাখ টাকা পর্যন্ত পাওনার জন্য ইউনিয়ন পরিষদে গ্রাম আদালতে আবেদন করুন; খরচ খুবই কম।', 'In a union area, for claims up to 3 lakh taka, apply to the Village Court at the Union Parishad; it costs very little.', ['gram-7', 'gram-4']],
      ['বড় অঙ্ক হলে বা শহরে থাকলে দেওয়ানি আদালতে টাকা আদায়ের মামলা করা যায়। দেরি করবেন না, এই মামলার সময়সীমা আছে।', 'For a larger sum, or in a city, you can file a money suit in the civil court. Do not delay; there is a time limit for such suits.', ['limitation-3', 'cpc-20']],
      AID,
    ],
    limit: ['শুরু থেকেই ঠকানোর উদ্দেশ্যে মিথ্যা বলে টাকা নিয়ে থাকলে সেটা প্রতারণা হতে পারে; তখন থানায়ও যাওয়া যায়।', 'If the person lied from the start in order to take the money, it may be cheating, and then you can also go to the police.'],
  },
  cheque: {
    issue: 'cheque_dishonour',
    lead: ['ni-138', 'ni-141'],
    bn: {
      title: 'চেক ডিজঅনার',
      understanding: 'চেক ফেরত এলে আইনে শক্ত প্রতিকার আছে, কিন্তু সময়ের হিসাবটা খুব কড়া। আজই তারিখগুলো দেখে নিন।',
      meaning: 'হিসাবে টাকা না থাকায় চেক ফেরত এলে তা হস্তান্তরযোগ্য দলিল আইনের ধারা ১৩৮ অনুযায়ী অপরাধ: এক বছর পর্যন্ত জেল, বা চেকের তিন গুণ পর্যন্ত জরিমানা, বা দুটোই। তবে চেক ফেরতের খবর পাওয়ার ৩০ দিনের মধ্যে চেকদাতাকে টাকা চেয়ে লিখিত নোটিশ দিতে হয়। নোটিশ পেয়েও ৩০ দিনে টাকা না দিলে পরের এক মাসের মধ্যে আদালতে মামলা করতে হয় (ধারা ১৪১)।',
    },
    en: {
      title: 'A bounced cheque',
      understanding: 'The law gives you a strong remedy for a bounced cheque, but the deadlines are strict. Check your dates today.',
      meaning: 'A cheque returned for lack of funds is an offence under section 138 of the Negotiable Instruments Act: up to one year in prison, a fine of up to three times the cheque amount, or both. But you must send the drawer a written demand within 30 days of hearing that it bounced. If they do not pay within 30 days of getting it, you must file the case within the next month (section 141).',
    },
    steps: [
      ['ব্যাংক থেকে চেক ফেরতের স্লিপ নিন। চেকটা তারিখের ৬ মাসের মধ্যে (বা মেয়াদের মধ্যে) জমা দেওয়া হয়েছিল কি না দেখুন।', 'Get the bank’s return slip. Check that the cheque was presented within 6 months of its date (or within its validity).', ['ni-138']],
      ['ফেরতের খবর পাওয়ার ৩০ দিনের মধ্যে প্রাপ্তিস্বীকারসহ রেজিস্ট্রি ডাকে নোটিশ পাঠান, রসিদ রেখে দিন।', 'Within 30 days of learning it bounced, send the notice by registered post with acknowledgement, and keep the receipt.', ['ni-138']],
      ['নোটিশের পর ৩০ দিনেও টাকা না দিলে পরের এক মাসের মধ্যে আদালতে নালিশি মামলা করুন; থানায় এ মামলা হয় না।', 'If it is not paid within 30 days of the notice, file a complaint case in court within the next month; this case is not filed at a police station.', ['ni-141']],
      AID,
    ],
    limit: ['সময় পেরিয়ে গেলে এই ধারায় মামলা চলে না, তবে টাকা আদায়ের দেওয়ানি মামলা বা অন্য পথ খোলা থাকতে পারে।', 'If the time has passed this section no longer helps, but a civil suit or another route may still be open.'],
    drafts: ['cheque_dishonour'],
  },
  debt_harassment: {
    issue: 'debt_collection_harassment',
    lead: ['penal-506', 'penal-503'],
    bn: {
      title: 'ঋণ বা কিস্তি আদায়ের নামে হয়রানি',
      understanding: 'কিস্তি বাকি পড়া অপরাধ নয়। পাওনা চাওয়ার অধিকার তাদের আছে, কিন্তু ভয় দেখানো বা অপমান করার অধিকার নেই।',
      meaning: 'টাকা আদায়ের জন্যও কাউকে ক্ষতির ভয় দেখানো দণ্ডবিধির ধারা ৫০৩ ও ৫০৬ অনুযায়ী অপরাধ, দুই বছর পর্যন্ত জেল হতে পারে। তবে ঋণটা মাফ হয় না; পাওনা থাকলে তা শোধের ব্যবস্থা করতে হবে।',
    },
    en: {
      title: 'Harassment to collect a loan or instalment',
      understanding: 'Falling behind on an instalment is not a crime. They may ask for their money, but they may not threaten or humiliate you.',
      meaning: 'Threatening someone with harm is an offence under sections 503 and 506 of the Penal Code even when it is done to collect a debt, with up to two years in prison. The debt itself does not go away, though; what is owed still has to be arranged.',
    },
    steps: [
      ['কে, কবে, কী বলেছে লিখে রাখুন; কল, মেসেজ বা ভিডিও থাকলে রেখে দিন। হুমকি থাকলে থানায় জিডি করুন।', 'Write down who said what and when; keep calls, messages or video. If there are threats, file a GD.', ['police-44-gd'], 'police'],
      ['এনজিও হলে তাদের অফিসে লিখিতভাবে সময় বা ছোট কিস্তি চান, কপি রাখুন। কথা না শুনলে মাইক্রোক্রেডিট রেগুলেটরি অথরিটিতে (এমআরএ) অভিযোগ করুন; সনদ ছাড়া কেউ ক্ষুদ্রঋণ চালাতে পারে না।', 'If it is an NGO, ask its office in writing for time or smaller instalments and keep a copy. If they refuse to listen, complain to the Microcredit Regulatory Authority (MRA); nobody may run microcredit without its licence.', ['mra-15']],
      ['ব্যক্তিগত সুদের কারবারি বা মহাজন হলে মহাজনি আইনের ধারা ৪১ আলাদা সুরক্ষা দেয়: ভয় দেখানো, পিছু নেওয়া বা বাসায়-কাজে এসে হয়রানি করা দণ্ডনীয়।', 'If it is a private money-lender, section 41 of the Money-Lenders Act also protects you: intimidating, following or besetting you at home or work is punishable.', ['money-lenders-1940-41']],
      ['লোন অ্যাপ হলে ফোনে দেওয়া কন্টাক্ট, ছবি আর লোকেশনের অনুমতি বন্ধ করুন, স্ক্রিনশট নিন, পরিচিতদের জানিয়ে রাখুন। ছবি বা তথ্য ছড়ানোর ভয় দেখালে সেটা সাইবার সুরক্ষা আইনের ধারা ২৫-এর অপরাধ হতে পারে।', 'If it is a loan app, switch off its access to contacts, photos and location, take screenshots, and warn your contacts. A threat to spread your photos or information may be an offence under section 25 of the Cyber Protection Act.', ['cyber-prot-25']],
      AID,
    ],
    drafts: ['gd'],
  },
  loan_shark: {
    issue: 'private_moneylender_interest',
    lead: ['money-lenders-1940-30'],
    bn: {
      title: 'সুদের কারবারির চড়া সুদ',
      understanding: 'আসলের চেয়ে বেশি দিয়েও ছাড়া না পেলে মনে হয় এ থেকে বের হওয়ার পথ নেই। আইনে কিন্তু একটা সীমা টানা আছে।',
      meaning: 'মহাজনি আইন, ১৯৪০-এর ধারা ৩০ অনুযায়ী, এই আইনের আওতার ঋণে চুক্তিতে যা-ই লেখা থাকুক, আগে দেওয়া টাকা মিলিয়ে মূল ঋণের দ্বিগুণের বেশি আপনার কাছে আদায় করা যায় না। আর সুদ হতে পারে বছরে সরল হারে সর্বোচ্চ ১০ শতাংশ (কিছু বন্ধক রাখা থাকলে ৮ শতাংশ)।',
    },
    en: {
      title: 'A private lender’s very high interest',
      understanding: 'When you have paid back more than you borrowed and still cannot get free, it feels as if there is no way out. The law does draw a line, though.',
      meaning: 'Under section 30 of the Money-Lenders Act 1940, for loans the Act covers, you cannot be made to pay more than twice the original principal in all, counting what you already paid, whatever the agreement says. Interest is capped at 10% a year, simple (8% if something was pledged as security).',
    },
    steps: [
      ['কত টাকা নিয়েছিলেন আর এ পর্যন্ত কত দিয়েছেন, তারিখসহ একটা হিসাব লিখুন; রসিদ, বিকাশের রেকর্ড আর সাক্ষী রাখুন।', 'Write an account of how much you borrowed and everything you have paid, with dates; keep receipts, bKash records and witnesses.', []],
      ['সাদা স্ট্যাম্প বা ফাঁকা চেকে সই দেবেন না। আগে দিয়ে থাকলে কবে, কাকে, কয়টা দিয়েছেন লিখে জিডি করে রাখুন।', 'Do not sign blank stamp paper or cheques. If you already did, file a GD saying when, to whom and how many.', ['police-44-gd'], 'police'],
      ['বাসায় বা কাজে এসে ভয় দেখালে, পিছু নিলে থানায় জানান: ধারা ৪১ অনুযায়ী এর শাস্তি এক বছর পর্যন্ত জেল, বা এক হাজার টাকা পর্যন্ত জরিমানা, বা দুটোই।', 'If they come to your home or work to frighten you, or follow you, tell the police: section 41 punishes this with up to one year in prison, a fine of up to 1,000 taka, or both.', ['money-lenders-1940-41'], 'police'],
      ['আপনার ঋণে এই আইন খাটে কি না আর হিসাবটা ঠিক আছে কি না, ১৬৬৯৯-এ বিনামূল্যে জেনে নিন।', 'Call 16699 for free to check that this Act covers your loan and that the sums are right.', ['legalaid-16'], 'legalAid'],
    ],
    limit: ['ব্যাংক, সমবায় সমিতি, নিবন্ধিত সমিতি আর ব্যবসার জন্য নেওয়া ঋণ এই আইনের বাইরে।', 'Loans from banks, co-operatives and registered societies, and loans for business, are outside this Act.'],
  },
  partner_cheat: {
    issue: 'business_partner_dispute',
    lead: ['penal-406', 'penal-405'],
    bn: {
      title: 'ব্যবসার অংশীদার টাকা আত্মসাৎ করলে',
      understanding: 'বিশ্বাস করে ব্যবসায় নেমে এভাবে ঠকলে ধাক্কাটা বড়। আগে হিসাবের কাগজগুলো নিজের কাছে আনুন।',
      meaning: 'বিশ্বাস করে দেওয়া টাকা বা সম্পদ অসৎভাবে নিজের করে নেওয়া দণ্ডবিধির ধারা ৪০৫ অনুযায়ী অপরাধমূলক বিশ্বাসভঙ্গ; ধারা ৪০৬ অনুযায়ী তিন বছর পর্যন্ত জেল, বা জরিমানা, বা দুটোই হতে পারে। তবে শুধু লোকসান হলে বা হিসাব নিয়ে মতভেদ থাকলে সেটা সাধারণত দেওয়ানি বিষয়।',
    },
    en: {
      title: 'A business partner took the money',
      understanding: 'Being cheated by someone you trusted with your business is a heavy blow. Start by getting the accounts into your own hands.',
      meaning: 'Dishonestly keeping money or property entrusted to you is criminal breach of trust under section 405 of the Penal Code; section 406 allows up to three years in prison, a fine, or both. An ordinary business loss or a disagreement over accounts is usually a civil matter.',
    },
    steps: [
      ['অংশীদারি চুক্তি, ব্যাংক স্টেটমেন্ট, খাতা, মেসেজ আর কে কত দিয়েছে তার প্রমাণ জোগাড় করুন।', 'Collect the partnership deed, bank statements, ledgers, messages and proof of who put in how much.', []],
      ['ব্যাংকে লিখিত দিন, যাতে একজনের সইয়ে আর টাকা তোলা না যায়।', 'Write to the bank so that money cannot be taken out on one signature.', []],
      ['আইনজীবীর মাধ্যমে হিসাব ও টাকা চেয়ে নোটিশ দিন। আত্মসাতের স্পষ্ট প্রমাণ থাকলে থানায় বা ম্যাজিস্ট্রেট আদালতে অভিযোগ করুন।', 'Have a lawyer send a notice demanding the accounts and the money. With clear proof of misappropriation, complain to the police or the Magistrate’s court.', ['penal-406', 'crpc-200'], 'police'],
      ['ব্যবসা আর একসঙ্গে চালানো সম্ভব না হলে আদালতে অংশীদারি ভেঙে দেওয়ার মামলা করা যায়।', 'If the business can no longer be run together, you can sue for the partnership to be dissolved.', ['partner-44']],
    ],
  },
  overseas_broker: {
    issue: 'overseas_job_fraud',
    lead: ['migrants-31'],
    bn: {
      title: 'বিদেশে পাঠানোর কথা বলে টাকা নেওয়া',
      understanding: 'জমি বেচে বা ধার করে দেওয়া টাকা এভাবে আটকে গেলে পুরো পরিবার বিপদে পড়ে। এর জন্য আলাদা কড়া আইন আছে।',
      meaning: 'বিদেশে চাকরির মিথ্যা আশ্বাস দিয়ে টাকা নেওয়া, বা পাসপোর্ট-কাগজ আটকে রাখা বৈদেশিক কর্মসংস্থান ও অভিবাসী আইনের ধারা ৩১ অনুযায়ী অপরাধ: পাঁচ বছর পর্যন্ত জেল এবং অন্তত এক লাখ টাকা জরিমানা।',
    },
    en: {
      title: 'Money taken with a promise of work abroad',
      understanding: 'When money raised by selling land or borrowing is lost like this, a whole family suffers. There is a separate, strict law for it.',
      meaning: 'Taking money with a false promise of a job abroad, or holding someone’s passport or papers, is an offence under section 31 of the Overseas Employment and Migrants Act: up to five years in prison and a fine of at least 1 lakh taka.',
    },
    steps: [
      ['টাকা দেওয়ার রসিদ, ব্যাংক/বিকাশের রেকর্ড, দালাল বা এজেন্সির নাম-ঠিকানা, চ্যাট, পাসপোর্টের কপি আর সাক্ষীর নাম রাখুন।', 'Keep payment receipts, bank or bKash records, the broker’s or agency’s name and address, chats, a copy of the passport and names of witnesses.', []],
      ['আপনার জেলার জনশক্তি অফিসে (ডিইএমও) বা জনশক্তি ব্যুরোতে (বিএমইটি) লিখিত অভিযোগ দিন। দালাল নিবন্ধিত কি না সেখানেই জানা যাবে।', 'Give a written complaint to your District Employment and Manpower Office (DEMO) or to BMET. They can also tell you whether the broker is registered.', ['migrants-14a']],
      ['থানায় মামলা করুন। প্রতারণার জন্য দণ্ডবিধির ধারা ৪২০-ও খাটতে পারে।', 'File a case with the police. Section 420 of the Penal Code (cheating) can apply as well.', ['migrants-31', 'penal-420'], 'police'],
      ['টাকা ফেরত ও ক্ষতিপূরণের জন্য আলাদা দেওয়ানি মামলাও করা যায়।', 'You can also file a separate civil suit for the money and compensation.', ['migrants-28']],
      AID,
    ],
    drafts: ['gd'],
  },
  gambling: {
    issue: 'online_gambling',
    lead: ['gambling-5', 'gambling-6', 'gambling-16', 'gambling-17'],
    bn: {
      title: 'অনলাইন জুয়া ও বেটিং',
      understanding: 'সোজা কথায়: বাংলাদেশে অনলাইন জুয়া ও বেটিং দুটোই বেআইনি, খেলাও অপরাধ।',
      meaning: 'জুয়া প্রতিরোধ আইন, ২০২৬ অনুযায়ী অ্যাপ বা ওয়েবসাইটে জুয়া খেলা বা চালানো নিষিদ্ধ (ধারা ৫); শাস্তি পাঁচ বছর পর্যন্ত জেল, বা এক কোটি টাকা পর্যন্ত জরিমানা, বা দুটোই (ধারা ১৬)। অনলাইন বেটিংয়ে (ধারা ৬) শাস্তি আরও বেশি: সাত বছর পর্যন্ত জেল, বা পাঁচ কোটি টাকা পর্যন্ত জরিমানা, বা দুটোই (ধারা ১৭)।',
    },
    en: {
      title: 'Online gambling and betting',
      understanding: 'In plain words: online gambling and betting are both illegal in Bangladesh, and taking part is an offence too.',
      meaning: 'Under the Prevention of Gambling Act 2026, playing or running gambling through an app or website is banned (section 5), with up to five years in prison, a fine of up to 1 crore taka, or both (section 16). Online betting (section 6) is punished more heavily: up to seven years, a fine of up to 5 crore taka, or both (section 17).',
    },
    steps: [
      ['এখনই টাকা পাঠানো বন্ধ করুন, অ্যাপ মুছে দিন, আর হারানো টাকা তুলতে আবার খেলবেন না; বেশির ভাগ মানুষ এখানেই আরও ডোবে।', 'Stop sending money now, delete the app, and do not play again to win back losses; that is where most people sink deeper.', []],
      ['জুয়ায় হারা টাকা সাধারণত আইনের পথে ফেরত আসে না। তবে কেউ মিথ্যা বলে টাকা নিয়ে থাকলে সেটা আলাদা, প্রতারণার অভিযোগ করা যায়।', 'Money lost in gambling usually cannot be recovered by law. If someone took it with a lie, that is different, and you can complain of cheating.', ['penal-420']],
      ['আপনি নিজে খেলে থাকলে থানায় যাওয়ার আগে ১৬৬৯৯-এ বা একজন আইনজীবীর সঙ্গে কথা বলে নিন।', 'If you played yourself, talk to 16699 or a lawyer before going to the police.', ['legalaid-16'], 'legalAid'],
    ],
  },
  found_item: {
    issue: 'found_property',
    lead: ['penal-403'],
    bn: {
      title: 'কুড়িয়ে পাওয়া টাকা বা জিনিস',
      understanding: 'জিজ্ঞেস করে ভালো করেছেন। কুড়িয়ে নেওয়া দোষের নয়, কিন্তু নিজের করে রেখে দিলে সমস্যা হতে পারে।',
      meaning: 'মালিককে ফেরত দেওয়ার জন্য কিছু তুলে নেওয়া অপরাধ নয়। তবে মালিক কে জানলে বা জানার উপায় থাকলে, কিংবা মালিককে খোঁজার চেষ্টা না করেই জিনিসটা নিজের করে নিলে দণ্ডবিধির ধারা ৪০৩ অনুযায়ী তা অপরাধ: দুই বছর পর্যন্ত জেল, বা জরিমানা, বা দুটোই।',
    },
    en: {
      title: 'Money or an item you found',
      understanding: 'It is good that you asked. Picking something up is no offence, but keeping it as your own can be.',
      meaning: 'Picking up a lost thing to return it to its owner is not a crime. But if you know or can find out who owns it, or keep it without trying to find the owner, it is an offence under section 403 of the Penal Code: up to two years in prison, a fine, or both.',
    },
    steps: [
      ['ভেতরে পরিচয়পত্র বা নম্বর থাকলে মালিককে জানান। ফোন হলে চালু রাখুন, মালিক কল করতে পারে।', 'If there is an ID or number inside, contact the owner. Keep a phone switched on; the owner may call.', []],
      ['মালিককে না পেলে নিকটস্থ থানায় জমা দিন এবং জিডি করে কপি রাখুন; তাতে আপনি নিরাপদ থাকবেন।', 'If you cannot find the owner, hand it in at the nearest police station, file a GD and keep the copy; that protects you.', ['police-44-gd'], 'police'],
      ['ফেরত দেওয়ার সময় একজন সাক্ষী রাখুন বা ছবি তুলে রাখুন।', 'When you return it, have a witness or take a photo.', []],
    ],
  },

  /* ---------- crime and police ---------- */
  lent_thing: {
    issue: 'breach_of_trust',
    lead: ['penal-405', 'penal-406'],
    bn: {
      title: 'ব্যবহার করতে দেওয়া জিনিস ফেরত না দেওয়া',
      understanding: 'বিশ্বাস করে জিনিস দিয়ে ফেরত না পেলে খারাপ লাগারই কথা। আগে লিখে ফেরত চান; তাতে কাজ হতে পারে, আর না হলে সেটাই আপনার প্রমাণ।',
      meaning: 'বিশ্বাস করে কারও কাছে রাখা জিনিস সে অসৎভাবে নিজের করে নিলে বা নিজের কাজে লাগালে তা দণ্ডবিধির ধারা ৪০৫ অনুযায়ী অপরাধমূলক বিশ্বাসভঙ্গ। ধারা ৪০৬ অনুযায়ী এর শাস্তি তিন বছর পর্যন্ত জেল, বা জরিমানা, বা দুটোই।',
    },
    en: {
      title: 'A lent item that is not returned',
      understanding: 'It hurts when you lend something in trust and do not get it back. Ask for it in writing first; that may be enough, and if not it is your proof.',
      meaning: 'If someone dishonestly keeps as their own, or uses for themselves, a thing you entrusted to them, it is criminal breach of trust under section 405 of the Penal Code. Section 406 punishes it with up to three years in prison, a fine, or both.',
    },
    steps: [
      ['মেসেজে একটা তারিখ দিয়ে জিনিসটা ফেরত চান, আর উত্তরের স্ক্রিনশট রাখুন।', 'Ask for it back by message, with a date, and keep a screenshot of the reply.', []],
      ['কেনার রসিদ, ছবি, সিরিয়াল নম্বর আর কে কে জানত তাদের নাম গুছিয়ে রাখুন।', 'Gather the receipt, photos, the serial number and the names of people who knew about it.', []],
      ['তবু না দিলে সব কাগজ নিয়ে থানায় লিখিতভাবে জানান। নিজে জোর করে আনতে যাবেন না।', 'If it still does not come back, tell the police station in writing and bring your papers. Do not go and take it by force.', [], 'police'],
      POLICE_REFUSE,
    ],
    limit: ['শুধু ফেরত দিতে দেরি হলেই অপরাধ হয় না; অসৎ উদ্দেশ্য ছিল কি না তা প্রমাণের ওপর নির্ভর করে।', 'A late return alone is not a crime; whether there was dishonest intent depends on the proof.'],
    drafts: ['gd'],
  },
  home_theft: {
    issue: 'police_gd_property_theft',
    lead: ['penal-380', 'penal-379'],
    bn: {
      title: 'বাসা বা দোকানে চুরি',
      understanding: 'নিজের ঘরে চুরি হলে মনটাই ভেঙে যায়। জিনিসপত্র সরানোর আগে পুলিশকে জানান, তাতে প্রমাণ থাকে।',
      meaning: 'চুরি দণ্ডবিধির ধারা ৩৭৯ অনুযায়ী অপরাধ, তিন বছর পর্যন্ত জেল হতে পারে। বাসা, ঘর বা যেখানে জিনিসপত্র রাখা হয় এমন জায়গা থেকে চুরি হলে ধারা ৩৮০ অনুযায়ী শাস্তি বেশি, সাত বছর পর্যন্ত জেল ও জরিমানা।',
    },
    en: {
      title: 'Theft from a home or shop',
      understanding: 'A theft in your own home is upsetting. Tell the police before you move things, so the evidence stays.',
      meaning: 'Theft is an offence under section 379 of the Penal Code, with up to three years in prison. Theft from a home, or a building where property is kept, is punished more heavily under section 380: up to seven years and a fine.',
    },
    steps: [
      ['ভাঙা তালা, দরজা আর এলোমেলো জিনিসের ছবি তুলুন; পুলিশ আসার আগে ধোয়ামোছা করবেন না। দরকারে ৯৯৯-এ ফোন করুন।', 'Photograph the broken lock, door and disorder; do not clean up before the police come. Call 999 if needed.', [], 'police'],
      ['কী কী গেছে তার তালিকা করুন, দাম, রসিদ, ফোনের IMEI নম্বরসহ। আশপাশের সিসিটিভি ফুটেজ রাখতে বলুন।', 'List what was taken, with prices, receipts and any phone’s IMEI number. Ask neighbours to save CCTV footage.', []],
      ['থানায় গিয়ে এজাহার (মামলা) দিন, শুধু জিডি নয়। চুরি আমলযোগ্য অপরাধ, ধারা ১৫৪ অনুযায়ী থানাকে তা লিখে নিতে হয়।', 'File an FIR (a case), not just a GD. Theft is a cognizable offence, and under section 154 the station must record it.', ['crpc-154'], 'police'],
      POLICE_REFUSE,
    ],
    drafts: ['gd'],
  },
  extortion: {
    issue: 'extortion',
    lead: ['penal-385', 'penal-384'],
    bn: {
      title: 'চাঁদাবাজি',
      understanding: 'নিজের ব্যবসা চালাতে কাউকে চাঁদা দেওয়ার কথা নয়। একবার দিলে সাধারণত দাবি বাড়তেই থাকে।',
      meaning: 'ভয় দেখিয়ে টাকা আদায় করা দণ্ডবিধির ধারা ৩৮৪ অনুযায়ী অপরাধ। আর টাকা না পেলেও শুধু চাঁদার জন্য ভয় দেখানোটাই অপরাধ: ধারা ৩৮৫ অনুযায়ী পাঁচ থেকে চৌদ্দ বছর পর্যন্ত জেল, বা জরিমানা, বা দুটোই। তাই টাকা দেওয়ার আগেই অভিযোগ করা যায়।',
    },
    en: {
      title: 'Extortion',
      understanding: 'You should not have to pay anyone to run your own business. Once you pay, the demands usually grow.',
      meaning: 'Taking money by fear is an offence under section 384 of the Penal Code. Simply putting someone in fear to extort money is also an offence, even if nothing is paid: section 385 allows five to fourteen years in prison, a fine, or both. So you can complain before you pay.',
    },
    steps: [
      ['এখনই হামলার ভয় থাকলে ৯৯৯-এ ফোন করুন।', 'If you fear an attack now, call 999.', [], 'police'],
      ['কে চেয়েছে, কত, কবে, কী বলেছে লিখে রাখুন; কল রেকর্ড আর সিসিটিভি ফুটেজ রেখে দিন।', 'Write down who asked, how much, when and what they said; keep call records and CCTV footage.', []],
      ['থানায় এজাহার দিন। ভয় দেখিয়ে চাঁদা দাবি দ্রুত বিচার আইনেও পড়ে, যেখানে শাস্তি দুই থেকে সাত বছর।', 'File an FIR. Demanding money by threats also falls under the speedy-trial law, with two to seven years in prison.', ['speedy-lo-2', 'speedy-lo-4'], 'police'],
      ['একা যেতে ভয় লাগলে বাজার বা ব্যবসায়ী সমিতিকে সঙ্গে নিন। থানা না নিলে পুলিশ সুপার বা ম্যাজিস্ট্রেট আদালতে যান।', 'If you are afraid to go alone, take the market or traders’ association with you. If the station refuses, go to the Superintendent of Police or the Magistrate’s court.', ['crpc-200']],
    ],
    drafts: ['gd'],
  },
  beating: {
    issue: 'police_fir_assault',
    lead: ['penal-323', 'penal-325'],
    bn: {
      title: 'মারধর বা আঘাত',
      understanding: 'আগে চিকিৎসা নিন। এতে আপনার শরীরও বাঁচে, আর হাসপাতালের কাগজটাই মামলার সবচেয়ে বড় প্রমাণ।',
      meaning: 'কাউকে ইচ্ছা করে আঘাত করা দণ্ডবিধির ধারা ৩২৩ অনুযায়ী অপরাধ, এক বছর পর্যন্ত জেল, বা এক হাজার টাকা পর্যন্ত জরিমানা, বা দুটোই। হাড় ভাঙার মতো গুরুতর জখম হলে ধারা ৩২৫ অনুযায়ী সাত বছর পর্যন্ত জেল ও জরিমানা।',
    },
    en: {
      title: 'Being beaten or injured',
      understanding: 'Get treatment first. It protects you, and the hospital paper is also the strongest proof in a case.',
      meaning: 'Deliberately hurting someone is an offence under section 323 of the Penal Code, with up to one year in prison, a fine of up to 1,000 taka, or both. For a grievous injury such as a broken bone, section 325 allows up to seven years and a fine.',
    },
    steps: [
      ['আবার হামলার ভয় থাকলে ৯৯৯-এ ফোন করুন।', 'If you fear another attack, call 999.', [], 'police'],
      ['সরকারি হাসপাতালে যান, ডাক্তারকে বলুন মারধরে আঘাত পেয়েছেন, আর কাগজপত্র (ইনজুরি সার্টিফিকেট) রাখুন। আঘাতের ছবি তুলুন।', 'Go to a government hospital, tell the doctor the injury is from an assault, and keep the papers (injury certificate). Photograph the injuries.', []],
      ['থানায় লিখিত অভিযোগ দিন: কে মেরেছে, কী দিয়ে, কখন, কে দেখেছে। ধারালো বা বিপজ্জনক অস্ত্র হলে তা স্পষ্ট করে লিখুন, তখন ধারা ৩২৪ খাটে।', 'Give the police a written complaint: who hit you, with what, when, and who saw it. If a sharp or dangerous weapon was used, say so clearly; section 324 then applies.', ['penal-324', 'crpc-154'], 'police'],
      POLICE_REFUSE,
      AID,
    ],
    drafts: ['gd'],
  },
  gd_refused: {
    issue: 'police_refusal',
    lead: ['crpc-154', 'crpc-155'],
    bn: {
      title: 'থানা জিডি বা মামলা নিচ্ছে না',
      understanding: 'থানা থেকে ফিরে আসা খুব হতাশার। তবে থানা না নিলেও আপনার পথ বন্ধ হয় না।',
      meaning: 'চুরি, মারধরে গুরুতর জখম, ধর্ষণ বা চাঁদাবাজির মতো গুরুতর (আমলযোগ্য) অপরাধের খবর দিলে ফৌজদারি কার্যবিধির ধারা ১৫৪ অনুযায়ী থানাকে তা লিখে নিতে হয়। অন্য ঘটনায় ধারা ১৫৫ অনুযায়ী ওসি তা ডায়েরিতে লিখে আপনাকে ম্যাজিস্ট্রেটের কাছে পাঠাবেন। দুই ক্ষেত্রেই লিখে নেওয়ার কথা, ফিরিয়ে দেওয়ার নয়।',
    },
    en: {
      title: 'The police will not take a GD or case',
      understanding: 'Being turned away from a police station is disheartening. But their refusal does not close your way.',
      meaning: 'When you report a serious (cognizable) offence such as theft, grievous injury, rape or extortion, section 154 of the Code of Criminal Procedure requires the station to write it down. For other matters, section 155 has the officer enter it in the diary and refer you to the Magistrate. Either way it should be written down, not refused.',
    },
    steps: [
      ['অভিযোগটা দুই কপি লিখে নিয়ে যান, এক কপিতে গ্রহণের সিল ও সই চান। কে ফিরিয়ে দিয়েছে, নাম ও সময় লিখে রাখুন।', 'Take two written copies and ask for a stamp and signature on one. Note the name of whoever refused, and the time.', []],
      ['জিডি অনলাইনেও করা যায়: gd.police.gov.bd।', 'A GD can also be filed online: gd.police.gov.bd.', ['police-44-gd'], 'police'],
      ['না নিলে সার্কেল এএসপি বা পুলিশ সুপারকে (মহানগরে উপ-পুলিশ কমিশনার) লিখিত দিন, রেজিস্ট্রি ডাকেও পাঠাতে পারেন।', 'If they refuse, write to the circle ASP or the Superintendent of Police (Deputy Commissioner in a metropolitan area); registered post is fine.', []],
      ['অথবা সরাসরি ম্যাজিস্ট্রেট আদালতে নালিশ করুন। ম্যাজিস্ট্রেট থানাকে মামলা নিয়ে তদন্ত করতে আদেশ দিতে পারেন।', 'Or complain directly to the Magistrate’s court. The Magistrate can order the station to register and investigate the case.', ['crpc-200', 'crpc-156']],
      AID,
    ],
    drafts: ['gd'],
  },
  false_case: {
    issue: 'false_case',
    lead: ['crpc-498', 'penal-211', 'crpc-250'],
    bn: {
      title: 'মিথ্যা মামলা হলে',
      understanding: 'মিথ্যা মামলায় ভয় আর রাগ দুটোই হয়। তবে মামলা এড়িয়ে গেলে ক্ষতি বেশি, তাই প্রথম কাজ জামিন।',
      meaning: 'গ্রেপ্তারের ভয় থাকলে হাইকোর্ট বা দায়রা আদালতে জামিন চাওয়া যায় (ফৌজদারি কার্যবিধি ধারা ৪৯৮)। পরে মামলা মিথ্যা প্রমাণ হলে, জেনেশুনে মিথ্যা মামলা দেওয়া দণ্ডবিধির ধারা ২১১ অনুযায়ী অপরাধ: দুই বছর পর্যন্ত, গুরুতর অপরাধের মিথ্যা অভিযোগে সাত বছর পর্যন্ত জেল। ম্যাজিস্ট্রেট মিথ্যা ও হয়রানিমূলক মামলায় বাদীকে ক্ষতিপূরণ দিতেও বলতে পারেন (ধারা ২৫০)।',
    },
    en: {
      title: 'A false case against you',
      understanding: 'A false case brings both fear and anger. Avoiding the court makes it worse, so the first job is bail.',
      meaning: 'If you fear arrest, you can ask the High Court or the Court of Session for bail (Code of Criminal Procedure section 498). If the case turns out false, knowingly bringing it is an offence under section 211 of the Penal Code: up to two years, or up to seven for a false charge of a grave offence. A Magistrate can also order the accuser to pay compensation for a false and vexatious case (section 250).',
    },
    steps: [
      ['মামলার নম্বর, ধারা আর এজাহারের কপি আজই তুলুন, আর একজন ফৌজদারি আইনজীবীর সঙ্গে কথা বলুন। পালিয়ে থাকবেন না, তারিখ মিস করবেন না।', 'Get the case number, sections and a copy of the FIR today, and talk to a criminal lawyer. Do not hide and do not miss a date.', []],
      ['ঘটনার সময় আপনি কোথায় ছিলেন তার প্রমাণ রাখুন: হাজিরা খাতা, টিকিট, সিসিটিভি, ফোনের লোকেশন, সাক্ষী।', 'Keep proof of where you were at the time: attendance records, tickets, CCTV, phone location, witnesses.', []],
      ['মামলাটা নারী ও শিশু নির্যাতন দমন আইনে হলে মিথ্যা মামলার শাস্তি ওই আইনের ধারা ১৭-তে আছে, সাত বছর পর্যন্ত।', 'If the case is under the Women and Children Repression Prevention Act, its own section 17 punishes a false case, with up to seven years.', ['nari-shishu-17']],
      ['উকিল রাখার সামর্থ্য না থাকলে ১৬৬৯৯-এ ফোন করুন; আসামি হলেও সরকারি আইনজীবী পাওয়া যায়।', 'If you cannot afford a lawyer, call 16699; an accused person can also get a government lawyer.', ['legalaid-16'], 'legalAid'],
    ],
    limit: ['খালাস পেলেই মামলাটা মিথ্যা প্রমাণ হয় না; বাদী জেনেশুনে মিথ্যা বলেছেন, তা দেখাতে হয়।', 'An acquittal alone does not prove the case was false; you must show the accuser knew it was untrue.'],
    drafts: ['bail_petition'],
  },
  rape: {
    issue: 'rape_sexual_violence',
    lead: ['nari-shishu-9'],
    bn: {
      title: 'ধর্ষণের পর করণীয়',
      understanding: 'যা হয়েছে তাতে কোনো দোষ ভুক্তভোগীর নয়। এখন নিরাপত্তা আর চিকিৎসা সবার আগে।',
      meaning: 'ধর্ষণ নারী ও শিশু নির্যাতন দমন আইনের ধারা ৯ অনুযায়ী দেশের সবচেয়ে গুরুতর অপরাধগুলোর একটি; শাস্তি মৃত্যুদণ্ড বা যাবজ্জীবন সশ্রম কারাদণ্ড, সঙ্গে অর্থদণ্ড। থানাকে এই অভিযোগ নিতেই হবে, আপসের চাপে রাজি হওয়ার দরকার নেই।',
    },
    en: {
      title: 'After a rape',
      understanding: 'None of this is the survivor’s fault. Safety and medical care come before everything else now.',
      meaning: 'Rape is among the gravest crimes in the country: section 9 of the Women and Children Repression Prevention Act punishes it with death or rigorous imprisonment for life, and a fine. The police must take the complaint, and nobody has to agree to a "settlement".',
    },
    steps: [
      ['এখনই ৯৯৯ বা ১০৯ নম্বরে ফোন করুন; দুটোই বিনামূল্যে, দিনরাত খোলা।', 'Call 999 or 109 now; both are free and open day and night.', [], 'women'],
      ['যত দ্রুত সম্ভব সরকারি হাসপাতালে বা ওয়ান-স্টপ ক্রাইসিস সেন্টারে যান। তার আগে গোসল করবেন না, কাপড় ধোবেন না; কাপড় কাগজের ব্যাগে রাখুন। দেরি হয়ে গেলেও যান।', 'Go to a government hospital or One-Stop Crisis Centre as soon as possible. Do not bathe or wash the clothes before that; keep them in a paper bag. Go even if time has passed.', []],
      ['থানায় মামলা করুন। না নিলে সরাসরি নারী ও শিশু নির্যাতন দমন ট্রাইব্যুনালে অভিযোগ করা যায়।', 'File a case with the police. If they refuse, you can complain directly to the Women and Children Repression Prevention Tribunal.', ['nari-shishu-9', 'crpc-154'], 'police'],
      ['বিশ্বাসের একজন মানুষকে সঙ্গে রাখুন। বিনামূল্যে আইনজীবীর জন্য ১৬৬৯৯।', 'Keep someone you trust with you. For a free lawyer, call 16699.', ['legalaid-16'], 'legalAid'],
    ],
  },
  marriage_promise: {
    issue: 'sexual_relation_by_marriage_promise',
    lead: ['nari-shishu-9b'],
    bn: {
      title: 'বিয়ের কথা বলে সম্পর্ক, এখন বিয়ে করছে না',
      understanding: 'বিশ্বাস ভাঙার কষ্টটা অনেক বড়, আর এতে দোষ আপনার নয়। আইন এখন এই পরিস্থিতিটাকে আলাদা করে দেখে।',
      meaning: 'আস্থার সম্পর্ক থাকা অবস্থায় বিয়ের প্রলোভন দেখিয়ে, জোর না করে, ১৬ বছরের বেশি বয়সী কোনো নারীর সঙ্গে শারীরিক সম্পর্ক করা নারী ও শিশু নির্যাতন দমন আইনের ধারা ৯খ অনুযায়ী অপরাধ: সাত বছর পর্যন্ত সশ্রম কারাদণ্ড ও অর্থদণ্ড। জোর করা হয়ে থাকলে, বা বয়স ১৬ বা তার কম হলে, সেটা আরও গুরুতর অপরাধ।',
    },
    en: {
      title: 'A relationship on a promise of marriage that is now refused',
      understanding: 'A broken trust like this hurts deeply, and it is not your fault. The law now treats this situation separately.',
      meaning: 'Having a sexual relationship with a woman over 16, without force, by luring her with a promise of marriage within a relationship of trust is an offence under section 9B of the Women and Children Repression Prevention Act: up to seven years of rigorous imprisonment and a fine. If force was used, or she was 16 or younger, it is an even graver offence.',
    },
    steps: [
      ['বিয়ের কথা বলা মেসেজ, কল, ছবি, আর যারা সম্পর্কের কথা জানে তাদের নাম রাখুন। কিছু মুছবেন না।', 'Keep the messages and calls in which marriage was promised, photos, and the names of people who knew. Delete nothing.', []],
      ['কথা বলার জন্য ১০৯-এ ফোন করুন; বিনামূল্যে, দিনরাত খোলা। বিপদ মনে হলে ৯৯৯।', 'Call 109 to talk it through; it is free and open day and night. Call 999 if you feel in danger.', [], 'women'],
      ['অভিযোগ করতে চাইলে থানায় বা নারী ও শিশু নির্যাতন দমন ট্রাইব্যুনালে যেতে পারেন। আগে একজন আইনজীবীর সঙ্গে কথা বলে নিলে ভালো।', 'If you want to complain, you can go to the police or the Women and Children Repression Prevention Tribunal. It helps to speak to a lawyer first.', ['nari-shishu-9b'], 'police'],
      AID,
    ],
  },
  road_accident: {
    issue: 'road_accident_compensation',
    lead: ['road-52', 'road-105'],
    bn: {
      title: 'সড়ক দুর্ঘটনায় ক্ষতিপূরণ',
      understanding: 'আগে চিকিৎসা, বাকি সব পরে। ক্ষতিপূরণ চাওয়ার অধিকার আছে, আহত ব্যক্তির যেমন, কেউ মারা গেলে তার পরিবারেরও।',
      meaning: 'সড়ক পরিবহন আইনের ধারা ৫২ অনুযায়ী দুর্ঘটনায় আহত ব্যক্তি, বা নিহতের উত্তরাধিকারীরা আর্থিক সহায়তা তহবিল থেকে ক্ষতিপূরণ বা চিকিৎসার খরচ পেতে পারেন। আর বেপরোয়া গাড়ি চালিয়ে গুরুতর আহত করলে বা মৃত্যু ঘটালে চালকের পাঁচ বছর পর্যন্ত জেল, বা পাঁচ লাখ টাকা পর্যন্ত জরিমানা, বা দুটোই হতে পারে (ধারা ১০৫)।',
    },
    en: {
      title: 'Compensation after a road accident',
      understanding: 'Treatment first, everything else after. An injured person can ask for compensation, and so can the family if someone died.',
      meaning: 'Under section 52 of the Road Transport Act, a person injured in an accident, or the heirs of someone killed, can receive compensation or treatment costs from the Financial Assistance Fund. A driver whose reckless driving causes grievous injury or death faces up to five years in prison, a fine of up to 5 lakh taka, or both (section 105).',
    },
    steps: [
      ['জরুরি হলে ৯৯৯-এ ফোন করুন। চিকিৎসার সব কাগজ আর খরচের রসিদ রাখুন।', 'Call 999 in an emergency. Keep every medical paper and receipt.', [], 'police'],
      ['গাড়ির নম্বর, চালকের নাম, জায়গা, সময়, ছবি আর সাক্ষীর নম্বর লিখে রাখুন।', 'Note the vehicle number, driver’s name, place, time, photos and witnesses’ numbers.', []],
      ['থানায় মামলা করুন এবং কপি নিন; ক্ষতিপূরণের আবেদনে লাগবে।', 'File a case with the police and take a copy; you will need it for the compensation claim.', ['road-105', 'crpc-154'], 'police'],
      ['বিআরটিএ অফিসে আর্থিক সহায়তা তহবিলের আবেদন করুন। আবেদনের নির্দিষ্ট সময়সীমা থাকে, তাই দেরি না করে ফর্ম ও শেষ তারিখ জেনে নিন।', 'Apply to the Financial Assistance Fund through the BRTA office. There is a deadline, so ask for the form and last date without delay.', ['road-52', 'road-53']],
      AID,
    ],
  },
  wrong_treatment: {
    issue: 'medical_negligence',
    lead: ['consumer-53', 'bmdc-23'],
    bn: {
      title: 'ভুল চিকিৎসা বা অবহেলা',
      understanding: 'প্রিয়জনের ক্ষতি হলে উত্তর জানতে চাওয়াটা আপনার অধিকার। সবার আগে চিকিৎসার কাগজগুলো হাতে নিন।',
      meaning: 'সেবাদাতার অবহেলায় সেবাগ্রহীতার স্বাস্থ্য বা জীবনের ক্ষতি হলে ভোক্তা অধিকার আইনের ধারা ৫৩ অনুযায়ী তিন বছর পর্যন্ত জেল, বা দুই লাখ টাকা পর্যন্ত জরিমানা, বা দুটোই হতে পারে। আর চিকিৎসক পেশাগত আচরণ ভাঙলে বিএমডিসি তাঁর নিবন্ধন বাতিল করতে পারে (ধারা ২৩)। তবে খারাপ ফল মানেই অবহেলা নয়; তা প্রমাণ করতে অন্য চিকিৎসকের মতামত লাগে।',
    },
    en: {
      title: 'Wrong treatment or negligence',
      understanding: 'When someone you love has been harmed, you have a right to answers. First, get the medical records into your hands.',
      meaning: 'If a service provider’s negligence harms a person’s health or life, section 53 of the Consumers’ Right Protection Act allows up to three years in prison, a fine of up to 2 lakh taka, or both. BMDC can also cancel the registration of a doctor who breaks professional conduct (section 23). A bad outcome is not always negligence, though; proving it needs another doctor’s opinion.',
    },
    steps: [
      ['প্রেসক্রিপশন, পরীক্ষার রিপোর্ট, ভর্তির ফাইল, ছাড়পত্র আর বিলের কপি নিন। কেউ মারা গেলে মৃত্যুসনদও।', 'Get copies of prescriptions, test reports, the admission file, discharge paper and bills; if someone died, the death certificate too.', []],
      ['অন্য একজন বিশেষজ্ঞকে কাগজগুলো দেখিয়ে লিখিত মতামত নিন।', 'Show the papers to another specialist and get a written opinion.', []],
      ['চিকিৎসকের বিরুদ্ধে বিএমডিসিতে লিখিত অভিযোগ করুন; হাসপাতালের সেবা নিয়ে ভোক্তা অধিদপ্তরেও (১৬১২১), ঘটনার ৩০ দিনের মধ্যে।', 'File a written complaint against the doctor with BMDC; about the hospital’s service, also with the consumer Directorate (16121), within 30 days.', ['bmdc-23', 'consumer-60'], 'consumer'],
      ['অবহেলায় মৃত্যু হয়েছে মনে হলে আইনজীবীর সঙ্গে কথা বলে দণ্ডবিধির ধারা ৩০৪ক-তে মামলার কথা ভাবতে পারেন।', 'If you believe negligence caused a death, talk to a lawyer about a case under section 304A of the Penal Code.', ['penal-304a']],
      AID,
    ],
  },
  missing_person: {
    issue: 'missing_person',
    lead: ['police-44-gd'],
    bn: {
      title: 'কেউ নিখোঁজ হলে',
      understanding: 'এই মুহূর্তটা খুব কঠিন, তবু প্রতিটি মিনিট দামি। ২৪ ঘণ্টা অপেক্ষা করার কোনো নিয়ম নেই, এখনই থানায় যান।',
      meaning: 'কেউ নিখোঁজ হলে নিকটস্থ থানায় বা অনলাইনে (gd.police.gov.bd) বিনামূল্যে জিডি করা যায়। শিশু হলে, বা কেউ নিয়ে গেছে বলে সন্দেহ থাকলে শুধু জিডি নয়, মামলা (এজাহার) নিতে বলুন।',
    },
    en: {
      title: 'Someone is missing',
      understanding: 'This is a very hard moment, and every minute counts. There is no rule that you must wait 24 hours; go to the police now.',
      meaning: 'You can file a GD about a missing person free of charge at the nearest police station or online (gd.police.gov.bd). If it is a child, or you suspect someone took them, ask the police to register a case (FIR), not just a GD.',
    },
    steps: [
      ['শিশু হলে বা বিপদের আশঙ্কা থাকলে এখনই ৯৯৯-এ ফোন করুন।', 'If it is a child, or you fear danger, call 999 now.', [], 'police'],
      ['সাম্প্রতিক ছবি, বয়স, উচ্চতা, শেষ কোথায় কখন দেখা গেছে, পরনের কাপড় আর ফোন নম্বর নিয়ে থানায় যান। জিডি নম্বর লিখে রাখুন।', 'Go to the station with a recent photo, age, height, where and when last seen, clothes, and phone number. Note the GD number.', ['police-44-gd'], 'police'],
      ['বন্ধু, আত্মীয়, স্কুল বা কর্মস্থল আর কাছের হাসপাতালে খোঁজ নিন। পুলিশকে ফোনের শেষ অবস্থান দেখতে বলুন।', 'Check with friends, relatives, the school or workplace, and nearby hospitals. Ask the police to check the phone’s last location.', []],
      ['কেউ টাকা চাইলে বা অপহরণের ইঙ্গিত থাকলে একা কিছু না করে সঙ্গে সঙ্গে পুলিশকে জানান; এটা আমলযোগ্য অপরাধ, থানাকে মামলা নিতে হয়।', 'If someone demands money or there are signs of kidnapping, do not act alone; tell the police at once. It is a cognizable offence and they must register it.', ['crpc-154'], 'police'],
    ],
    drafts: ['gd'],
  },
  lost_item: {
    issue: 'lost_property_gd',
    lead: ['police-44-gd'],
    bn: {
      title: 'ফোন বা কাগজপত্র হারিয়ে গেলে',
      understanding: 'হারানো জিনিস কেউ খারাপ কাজে ব্যবহার করলে যেন দায় আপনার ওপর না আসে, সেজন্য আগে একটা জিডি করে ফেলুন।',
      meaning: 'হারানো ফোন, কাগজপত্র বা মানিব্যাগের জন্য থানায় বা অনলাইনে (gd.police.gov.bd) বিনামূল্যে জিডি করা যায়। নতুন কাগজ তুলতেও অনেক অফিস এই জিডির কপি চায়।',
    },
    en: {
      title: 'A lost phone or lost papers',
      understanding: 'File a GD first, so you are not blamed if someone misuses what you lost.',
      meaning: 'You can file a GD for a lost phone, documents or wallet free of charge at the police station or online (gd.police.gov.bd). Many offices also ask for the GD copy when you apply for a replacement.',
    },
    steps: [
      ['জিডিতে লিখুন কী হারিয়েছে, কোথায়, কবে; ফোন হলে IMEI নম্বর, কার্ড হলে কার্ডের নম্বর। কপি নিন।', 'In the GD, write what was lost, where and when; for a phone the IMEI number, for a card its number. Take a copy.', ['police-44-gd'], 'police'],
      ['ফোন হারালে সঙ্গে সঙ্গে সিম বন্ধ করান, বিকাশ/নগদ ও ব্যাংকের অ্যাপ বন্ধ করতে হেল্পলাইনে জানান, আর ফেসবুক-ইমেইলের পাসওয়ার্ড বদলান।', 'For a phone, block the SIM at once, tell the bKash/Nagad and bank helplines to lock the apps, and change your Facebook and email passwords.', []],
      ['জাতীয় পরিচয়পত্র হারালে নির্বাচন কমিশনের সাইটে (services.nidw.gov.bd) রিইস্যুর আবেদন করুন; অনুমোদন হলে কার্ডের কপি অনলাইনেই নামানো যায়।', 'For a lost NID, apply for a reissue on the Election Commission’s site (services.nidw.gov.bd); once approved you can download the card online.', ['nid-ec-lost-reissue-faq']],
      ['ব্যাংক কার্ড হারালে কার্ডের হেল্পলাইনে ফোন করে তখনই ব্লক করান।', 'For a bank card, call its helpline and block it immediately.', []],
    ],
    drafts: ['gd'],
  },

  /* ---------- land and home ---------- */
  land_grab: {
    issue: 'land_dispossession_recovery',
    lead: ['land-crime-7', 'land-crime-8'],
    bn: {
      title: 'জমি জোর করে দখল',
      understanding: 'নিজের বা পরিবারের জমি কেউ জোর করে দখল করে রাখা সম্পূর্ণ বেআইনি, এটা আপনাকে মেনে নিতে হবে না। মারামারিতে না গিয়ে নির্বাহী ম্যাজিস্ট্রেটের কাছে দখল ফেরতের আবেদন ও আইনি পদক্ষেপ নিলে দখলদারের দুই বছর পর্যন্ত জেল ও জরিমানা হতে পারে।',
      meaning: 'আইনসঙ্গত মালিক বা দখলদারকে জোর করে সরিয়ে জমি দখল করা ভূমি অপরাধ প্রতিরোধ ও প্রতিকার আইন, ২০২৩-এর ধারা ৭ অনুযায়ী অপরাধ, দুই বছর পর্যন্ত জেল ও জরিমানা হতে পারে। আর বেদখল হলে ধারা ৮ অনুযায়ী নির্বাহী ম্যাজিস্ট্রেটের কাছে আবেদন করে দখল ফেরত চাওয়া যায়।',
    },
    en: {
      title: 'Land taken by force',
      understanding: 'Taking over your rightful or family land by force is unlawful, and you do not have to accept it. Without fighting, you can apply to the Executive Magistrate to get possession back, and unlawful occupiers face up to two years in prison and a fine.',
      meaning: 'Forcing the lawful owner or occupier off land is an offence under section 7 of the Land Crime Prevention and Remedy Act 2023, with up to two years in prison and a fine. If you have been put out, section 8 lets you apply to the Executive Magistrate to get possession back.',
    },
    steps: [
      ['দলিল, খতিয়ান, নামজারি, খাজনার রসিদ আর আপনি দখলে ছিলেন তার প্রমাণ (ছবি, সাক্ষী) একসঙ্গে করুন।', 'Gather the deed, khatian, mutation, land tax receipts and proof that you were in possession (photos, witnesses).', []],
      ['উপজেলার নির্বাহী ম্যাজিস্ট্রেটের কাছে ধারা ৮-এ দখল পুনরুদ্ধারের আবেদন করুন।', 'Apply to the Executive Magistrate in your upazila under section 8 to restore possession.', ['land-crime-8']],
      ['মারামারির ভয় থাকলে থানায় জানান; ম্যাজিস্ট্রেট ধারা ১৪৪ বা ১৪৫-এ দুই পক্ষকে আপাতত থামাতে পারেন।', 'If you fear violence, tell the police; a Magistrate can restrain both sides for now under section 144 or 145.', ['crpc-144', 'crpc-145'], 'police'],
      ['বেদখলের ছয় মাসের মধ্যে দেওয়ানি আদালতে সুনির্দিষ্ট প্রতিকার আইনের ধারা ৯-এও মামলা করা যায়, সেখানে মালিকানা প্রমাণ করতে হয় না।', 'Within six months of losing possession, you can also sue in civil court under section 9 of the Specific Relief Act, where you need not prove title.', ['sra-9']],
      AID,
    ],
    drafts: ['land_crime_complaint', 'possession_recovery'],
  },
  boundary: {
    issue: 'land_boundary_dispute',
    lead: ['land-crime-7', 'land-crime-10'],
    bn: {
      title: 'সীমানা নিয়ে বিরোধ',
      understanding: 'সীমানার ঝগড়া অনেক সময় মাপ নিয়েই। তাই প্রথম কাজ সঠিক মাপ, তারপর অভিযোগ।',
      meaning: 'অন্যের জমির ভেতরে জোর করে দখল নেওয়া ভূমি অপরাধ আইনের ধারা ৭ অনুযায়ী, আর আইনসঙ্গত সীমানা-চিহ্ন সরানো বা নষ্ট করা ধারা ১০ অনুযায়ী অপরাধ; দুটোতেই দুই বছর পর্যন্ত জেল হতে পারে।',
    },
    en: {
      title: 'A boundary dispute',
      understanding: 'Boundary quarrels are often about the measurement itself. So get a proper survey first, then complain.',
      meaning: 'Taking over part of another person’s land by force is an offence under section 7 of the Land Crime Act, and removing or destroying a lawful boundary mark is one under section 10; each can bring up to two years in prison.',
    },
    steps: [
      ['দলিল, খতিয়ান আর মৌজা ম্যাপ নিয়ে একজন সার্ভেয়ার (আমিন) দিয়ে মাপান। পারলে প্রতিবেশী আর ইউপি সদস্যকে সামনে রেখে করুন, সবাই সই করুক।', 'Have a surveyor (amin) measure the land with your deed, khatian and mouza map. If possible do it with the neighbour and UP member present, and have everyone sign.', []],
      ['মাপে আপনার জমি বের হলে লিখিতভাবে দেয়াল সরাতে বলুন, কপি রাখুন।', 'If the survey shows it is your land, ask in writing for the wall to be removed and keep a copy.', []],
      ['কাজ চলতে থাকলে দেওয়ানি আদালতে নিষেধাজ্ঞা চাইতে পারেন; মারামারির আশঙ্কা থাকলে নির্বাহী ম্যাজিস্ট্রেটের কাছে ধারা ১৪৪-এ আবেদন করুন।', 'If building is still going on, you can ask the civil court for an injunction; if violence is likely, apply to the Executive Magistrate under section 144.', ['sra-54', 'crpc-144']],
      ['ইচ্ছা করে দখল বা সীমানা নষ্ট করা হলে থানায় অভিযোগ করুন।', 'If they deliberately encroached or destroyed the boundary, complain to the police.', ['land-crime-7', 'land-crime-10'], 'police'],
    ],
    drafts: ['land_crime_complaint'],
  },
  fake_deed: {
    issue: 'forged_deed',
    lead: ['land-crime-5', 'land-crime-4'],
    bn: {
      title: 'জাল দলিল',
      understanding: 'জাল দলিল হলেই আপনার জমি হাতছাড়া হয়ে যায় না, কারণ প্রতারণার দলিল আইনে বাতিলযোগ্য। দেওয়ানি আদালতে দলিল বাতিলের মামলা ও থানায় ফৌজদারি অভিযোগ করলে আসামির সাত বছর পর্যন্ত জেল ও জরিমানা হতে পারে।',
      meaning: 'জমির দলিল জাল করা ভূমি অপরাধ আইনের ধারা ৫ অনুযায়ী, আর অন্যের জমি নিজের বলে হস্তান্তর করা ধারা ৪ অনুযায়ী অপরাধ। দুটোতেই সাত বছর পর্যন্ত জেল ও জরিমানা হতে পারে।',
    },
    en: {
      title: 'A forged deed',
      understanding: 'A forged deed does not by itself take your land away, because a fraudulent deed can be cancelled. Filing a civil suit to cancel it and a criminal complaint can bring up to seven years in prison and a fine for the offender.',
      meaning: 'Forging a land deed is an offence under section 5 of the Land Crime Act, and transferring someone else’s land as your own is one under section 4. Each can bring up to seven years in prison and a fine.',
    },
    steps: [
      ['সাবরেজিস্ট্রি অফিসে দলিল নম্বর দিয়ে তল্লাশি করে জাল দলিলের সার্টিফায়েড কপি তুলুন।', 'Search by deed number at the Sub-Registry office and get a certified copy of the forged deed.', []],
      ['জাল দলিল বাতিল করাতে দেওয়ানি আদালতে মামলা করুন (সুনির্দিষ্ট প্রতিকার আইন, ধারা ৩৯)।', 'File a civil suit to have the forged deed cancelled (Specific Relief Act, section 39).', ['sra-39']],
      ['থানায় বা আদালতে ফৌজদারি অভিযোগ করুন।', 'File a criminal complaint with the police or the court.', ['land-crime-5', 'land-crime-4'], 'police'],
      ['এসিল্যান্ড অফিসে লিখিত আপত্তি দিন, যাতে জাল দলিল দিয়ে নামজারি না হয়; হয়ে থাকলে বাতিলের আবেদন করুন।', 'Give the AC (Land) office a written objection so no mutation is made on the forged deed; if it has been, ask for it to be cancelled.', ['sat-143c']],
      AID,
    ],
    drafts: ['land_crime_complaint'],
  },
  sister_share: {
    issue: 'inheritance_share_denied',
    lead: ['shariat-2', 'sat-143b'],
    bn: {
      title: 'বাবা-মায়ের সম্পত্তিতে বোনের ভাগ',
      understanding: 'বাবা-মায়ের সম্পত্তিতে বোনের ভাগ ভাইদের দয়া নয়, এটি তাঁর আইনগত অধিকার। ভাইয়েরা রাজি না হলেও সরকারি লিগ্যাল এইডে বিনামূল্যে মধ্যস্থতা বা দেওয়ানি আদালতে বণ্টন মামলার মাধ্যমে নিজের অংশ আলাদা করে নেওয়া যায়।',
      meaning: 'মুসলিম পরিবারে উত্তরাধিকার মুসলিম ব্যক্তিগত আইনে ভাগ হয় (শরিয়ত আইনের ধারা ২); সেই নিয়মে মেয়ে পায় ছেলের অর্ধেক। বিয়ে হয়ে গেলে বা অনেক দিন দাবি না করলেও শুধু সে কারণে ভাগ চলে যায় না। জমি আপসে ভাগ করলে রেজিস্ট্রি করা বণ্টননামা করতে হয় (রাষ্ট্রীয় অধিগ্রহণ ও প্রজাস্বত্ব আইনের ধারা ১৪৩খ)।',
    },
    en: {
      title: 'A sister’s share of the parents’ property',
      understanding: 'A sister’s share of her parents’ property is not a favour from her brothers, it is her legal right. Even if they refuse, she can seek free mediation through Legal Aid or file a partition suit in civil court to claim her share.',
      meaning: 'In a Muslim family, inheritance is divided by Muslim personal law (section 2 of the Shariat Act), under which a daughter receives half of a son’s share. She does not lose it just because she married or did not claim for a long time. If the heirs divide the land by agreement, it needs a registered partition deed (section 143B of the State Acquisition and Tenancy Act).',
    },
    steps: [
      ['ওয়ারিশ সনদ তুলুন (ইউনিয়ন পরিষদ, পৌরসভা বা কাউন্সিলর অফিস), সঙ্গে বাবা বা মায়ের নামের দলিল ও খতিয়ানের কপি।', 'Get the heirship certificate (Union Parishad, municipality or councillor’s office), with copies of the deeds and khatians in your parent’s name.', []],
      ['না বুঝে কোনো কাগজে সই দেবেন না; "না-দাবি" বা হেবার কাগজ হতে পারে।', 'Do not sign any paper you do not understand; it may be a waiver or a gift deed.', []],
      ['লিগ্যাল এইড অফিসে (১৬৬৯৯) মধ্যস্থতার আবেদন করুন; ভাইদের ডেকে আপসের চেষ্টা হয়, খরচ লাগে না।', 'Ask the Legal Aid Office (16699) for mediation; they call the brothers and try to settle it, free of charge.', ['legalaid-16'], 'legalAid'],
      ['আপস না হলে দেওয়ানি আদালতে বাটোয়ারা (বণ্টন) মামলা করুন; আদালত আপনার অংশ আলাদা করে দিতে পারে।', 'If that fails, file a partition suit in the civil court; the court can separate out your share.', ['partition-2']],
      ['ভাইয়েরা জোর করে আপনাকে জমি থেকে সরিয়ে দিলে ভূমি অপরাধ আইনেও অভিযোগ করা যায়।', 'If your brothers force you off the land, you can also complain under the Land Crime Act.', ['land-crime-7'], 'police'],
    ],
    limit: ['আপনি হিন্দু, বৌদ্ধ বা খ্রিস্টান হলে নিয়ম আলাদা; জানালে সেই অনুযায়ী বলব।', 'If you are Hindu, Buddhist or Christian the rules differ; tell me and I will answer for that.'],
  },
  hindu_daughter: {
    issue: 'hindu_inheritance',
    lead: ['hindu-property-3', 'hindu-property-2'],
    bn: {
      title: 'হিন্দু পরিবারে মেয়ের উত্তরাধিকার',
      understanding: 'সত্যি কথাটা সোজা বলি: বাংলাদেশে হিন্দু উত্তরাধিকার আইনে মেয়েরা এখনো ছেলেদের সমান অধিকার পান না।',
      meaning: 'হিন্দু উত্তরাধিকার বেশির ভাগটাই প্রথাগত (দায়ভাগ) নিয়মে চলে; সেই নিয়মে ছেলে থাকলে মেয়ে সাধারণত বাবার সম্পত্তিতে ভাগ পান না। ১৯৩৭ সালের আইনে অধিকার দেওয়া হয়েছে বিধবা স্ত্রীকে: তিনি এক ছেলের সমান অংশ পান, তবে জীবনস্বত্বে (ধারা ৩)। মেয়েকে ছেলের সঙ্গে ভাগ দেয়, এমন কোনো আইন আমাদের সংগ্রহে নেই।',
    },
    en: {
      title: 'A daughter’s inheritance in a Hindu family',
      understanding: 'To put it honestly: under Hindu inheritance law in Bangladesh, daughters still do not have equal rights with sons.',
      meaning: 'Hindu inheritance is mostly governed by customary (Dayabhaga) rules, under which a daughter usually takes no share of her father’s property when there is a son. The 1937 Act gave rights to the widow: she takes a share equal to a son’s, but as a life interest (section 3). We hold no statute that gives a daughter a share alongside sons.',
    },
    steps: [
      ['ছেলে না থাকলে অবস্থা বদলায়: কোন মেয়ে, কী শর্তে পাবেন, সেটা পরিবারের অবস্থার ওপর নির্ভর করে। একজন আইনজীবীকে পুরো পরিবারের তালিকা দেখান।', 'It changes if there is no son: which daughter inherits, and on what terms, depends on the family. Show a lawyer the full list of family members.', []],
      ['বাবা বেঁচে থাকলে তিনি নিজের সম্পত্তি থেকে মেয়েকে রেজিস্ট্রি করা দানপত্রে জমি দিতে পারেন; মেয়ের অধিকার নিশ্চিত করার এটাই সবচেয়ে সোজা পথ।', 'If the father is alive, he can give his own property to a daughter by a registered gift deed; that is the simplest way to secure her.', ['property-123']],
      AID,
    ],
    limit: ['প্রথাগত হিন্দু আইনের বিষয়টি কোনো ধারায় লেখা নেই, তাই আপনার ক্ষেত্রে আইনজীবীর মতামত নিন।', 'The customary Hindu rules are not written in a section, so get a lawyer’s opinion on your own case.'],
  },
  orphan_grandchild: {
    issue: 'orphan_grandchild_inheritance',
    lead: ['mflo-4'],
    bn: {
      title: 'দাদার আগে বাবা মারা গেলে নাতি-নাতনির ভাগ',
      understanding: 'হ্যাঁ, মুসলিম পরিবারে নাতি-নাতনিরা ভাগ পান। অনেকে এখনো "পাবে না" বলেন, কথাটা ঠিক নয়।',
      meaning: 'দাদা বা নানা মারা যাওয়ার আগে বাবা বা মা মারা গিয়ে থাকলে, তিনি বেঁচে থাকলে যতটুকু পেতেন, তাঁর সন্তানেরা ঠিক ততটুকুই পান। মুসলিম পারিবারিক আইন অধ্যাদেশ, ১৯৬১-এর ধারা ৪-এ এটা স্পষ্ট বলা আছে।',
    },
    en: {
      title: 'Grandchildren’s share when a parent died first',
      understanding: 'Yes, in a Muslim family the grandchildren do inherit. Many people still say they do not, but that is wrong.',
      meaning: 'If a father or mother died before the grandparent, their children together receive exactly the share that parent would have had if alive. Section 4 of the Muslim Family Laws Ordinance 1961 says this plainly.',
    },
    steps: [
      ['দুটো মৃত্যুসনদ আর ওয়ারিশ সনদ তুলুন; সনদে যেন নাতি-নাতনিদের নাম থাকে।', 'Get both death certificates and the heirship certificate; make sure it names the grandchildren.', []],
      ['দাদা কবে মারা গেছেন দেখুন। এই নিয়ম চালু হয়েছে ১৯৬১ সালের ১৫ জুলাই; তার আগের মৃত্যুতে হিসাব আলাদা।', 'Check when the grandparent died. This rule began on 15 July 1961; earlier deaths are treated differently.', []],
      ['চাচা-ফুফুদের সঙ্গে বসে রেজিস্ট্রি করা বণ্টননামা করুন, তারপর নামজারি।', 'Sit with your uncles and aunts, make a registered partition deed, then do the mutation.', ['sat-143b']],
      ['তাঁরা না মানলে ১৬৬৯৯-এ মধ্যস্থতা চান, না হলে দেওয়ানি আদালতে বাটোয়ারা মামলা।', 'If they refuse, ask 16699 for mediation, or file a partition suit in the civil court.', ['partition-2', 'legalaid-16'], 'legalAid'],
    ],
  },
  hindu_widow: {
    issue: 'hindu_widow_share',
    lead: ['hindu-property-3'],
    bn: {
      title: 'হিন্দু বিধবার সম্পত্তির অধিকার',
      understanding: 'স্বামী মারা গেলে হিন্দু স্ত্রী খালি হাতে থাকবেন, আইন তা বলে না।',
      meaning: '১৯৩৭ সালের হিন্দু নারীর সম্পত্তির অধিকার আইনের ধারা ৩ অনুযায়ী বিধবা স্ত্রী স্বামীর সম্পত্তিতে এক ছেলের সমান অংশ পান। তবে সেটা জীবনস্বত্ব: তিনি সারা জীবন ভোগ করতে পারেন, নিজের অংশ আলাদা করে ভাগও চাইতে পারেন।',
    },
    en: {
      title: 'A Hindu widow’s right to property',
      understanding: 'The law does not leave a Hindu wife with nothing when her husband dies.',
      meaning: 'Under section 3 of the Hindu Women’s Rights to Property Act 1937, a widow takes a share of her husband’s property equal to a son’s. It is a life interest: she can use it for her lifetime, and she can also claim partition of her share.',
    },
    steps: [
      ['স্বামীর মৃত্যুসনদ, ওয়ারিশ সনদ, বিয়ের প্রমাণ আর সম্পত্তির কাগজ জোগাড় করুন।', 'Collect the death certificate, heirship certificate, proof of marriage and the property papers.', []],
      ['না বুঝে কোনো কাগজে সই দেবেন না।', 'Do not sign any paper you do not understand.', []],
      ['ঘর থেকে বের করে দিলে বা মারধর করলে ১০৯ বা ৯৯৯-এ ফোন করুন।', 'If you are put out of the home or hurt, call 109 or 999.', [], 'women'],
      ['পরিবার অংশ না দিলে দেওয়ানি আদালতে বাটোয়ারা মামলা করা যায়; আগে ১৬৬৯৯-এ বিনামূল্যে মধ্যস্থতা চাইতে পারেন।', 'If the family refuses your share, you can file a partition suit in the civil court; you can first ask 16699 for free mediation.', ['hindu-property-3', 'legalaid-16'], 'legalAid'],
    ],
    limit: ['জীবনস্বত্বে পাওয়া সম্পত্তি বিক্রির নিয়ম কঠিন; বিক্রির আগে আইনজীবীর সঙ্গে কথা বলুন।', 'Selling property held for life is restricted; talk to a lawyer before any sale.'],
  },
  widow_out: {
    issue: 'widow_rights',
    lead: ['shariat-2', 'mflo-10'],
    bn: {
      title: 'স্বামীর মৃত্যুর পর স্ত্রীর অধিকার',
      understanding: 'স্বামী হারানোর পর এমন ব্যবহার খুব কষ্টের। তবে শ্বশুরবাড়ির কেউ চাইলেই আপনার অধিকার কেড়ে নিতে পারে না।',
      meaning: 'মুসলিম স্ত্রী স্বামীর সম্পত্তির ওয়ারিশ (শরিয়ত আইনের ধারা ২ অনুযায়ী মুসলিম ব্যক্তিগত আইন খাটে): সন্তান থাকলে আট ভাগের এক ভাগ, না থাকলে চার ভাগের এক ভাগ। বাকি দেনমোহরও আপনার পাওনা, আর তা অন্য ওয়ারিশদের মধ্যে ভাগ হওয়ার আগে শোধ হওয়ার কথা।',
    },
    en: {
      title: 'A wife’s rights after her husband’s death',
      understanding: 'It is cruel to be treated like this after losing your husband. But his family cannot simply take your rights away.',
      meaning: 'A Muslim wife is an heir to her husband’s property (Muslim personal law applies under section 2 of the Shariat Act): one-eighth if there are children, one-quarter if not. Unpaid dower is also owed to you, and is meant to be paid before the estate is divided among the heirs.',
    },
    steps: [
      ['ভয় বা মারধর থাকলে ৯৯৯ বা ১০৯-এ ফোন করুন।', 'If there is fear or violence, call 999 or 109.', [], 'women'],
      ['কাবিননামা, স্বামীর মৃত্যুসনদ, ওয়ারিশ সনদ আর সম্পত্তির কাগজ জোগাড় করুন। কোনো সাদা কাগজে সই দেবেন না।', 'Collect the kabinnama, the death certificate, the heirship certificate and property papers. Do not sign any blank paper.', []],
      ['জোর করে ঘর থেকে বের করলে ম্যাজিস্ট্রেট আদালতে পারিবারিক সহিংসতা আইনে বসবাস আদেশ চাইতে পারেন।', 'If you were forced out of the home, you can ask the Magistrate’s court for a residence order under the Domestic Violence Act.', ['domestic-15']],
      ['নিজের অংশের জন্য ১৬৬৯৯-এ মধ্যস্থতা চান; না হলে দেওয়ানি আদালতে বাটোয়ারা মামলা করুন।', 'For your share, ask 16699 for mediation, or file a partition suit in the civil court.', ['partition-2', 'legalaid-16'], 'legalAid'],
      ['আপনি হিন্দু হলে: স্বামীর সম্পত্তিতে এক ছেলের সমান অংশ পান, জীবনস্বত্বে।', 'If you are Hindu: you take a share equal to a son’s in your husband’s property, as a life interest.', ['hindu-property-3']],
    ],
  },
  heba_one_son: {
    issue: 'gift_to_one_child',
    lead: ['property-123', 'registration-17'],
    bn: {
      title: 'এক সন্তানকে সব জমি লিখে দেওয়া',
      understanding: 'অন্য সন্তানদের জন্য এটা মেনে নেওয়া কঠিন। আসল প্রশ্ন হলো দলিলটা ঠিকভাবে, স্বেচ্ছায় হয়েছে কি না।',
      meaning: 'বাবা বেঁচে থাকতে নিজের সম্পত্তি যাকে খুশি দিতে পারেন; তখনো কেউ ওয়ারিশ হয় না। তবে জমির দান বা হেবার কাগজ অবশ্যই রেজিস্ট্রি করতে হয় (রেজিস্ট্রেশন আইন, ধারা ১৭), দানপত্রে দাতার সই ও অন্তত দুজন সাক্ষী লাগে (সম্পত্তি হস্তান্তর আইন, ধারা ১২৩)। শুধু মুখে দিলে বা কাগজ রেজিস্ট্রি না হলে সেটা টেকে না।',
    },
    en: {
      title: 'All the land given to one child',
      understanding: 'This is hard for the other children to accept. The real question is whether the deed was made properly and freely.',
      meaning: 'While alive, a father can give his own property to whoever he chooses; nobody is an heir yet. But a gift or heba of land must be registered (Registration Act, section 17), and a gift deed needs the giver’s signature and at least two witnesses (Transfer of Property Act, section 123). A gift made only by word, or on an unregistered paper, does not stand.',
    },
    steps: [
      ['সাবরেজিস্ট্রি অফিস থেকে দলিলের সার্টিফায়েড কপি তুলুন: তারিখ, সাক্ষী, আর দলিলটা হেবা, দান নাকি উইল, দেখে নিন।', 'Get a certified copy of the deed from the Sub-Registry office; check the date, the witnesses, and whether it is a heba, a gift or a will.', []],
      ['বাবা তখন গুরুতর অসুস্থ ছিলেন কি না, বুঝে সই করেছেন কি না, জমির দখল দিয়েছিলেন কি না, তার প্রমাণ খুঁজুন।', 'Look for proof of whether your father was gravely ill, understood what he signed, and handed over possession.', []],
      ['জোর করে, ভুল বুঝিয়ে বা জাল করে করা হলে দেওয়ানি আদালতে দলিল বাতিলের মামলা করা যায় (সুনির্দিষ্ট প্রতিকার আইন, ধারা ৩৯)।', 'If it was forced, tricked or forged, you can sue to cancel the deed (Specific Relief Act, section 39).', ['sra-39']],
      ['যে সম্পত্তি লিখে দেওয়া হয়নি, তাতে বাবার মৃত্যুর পর সব ওয়ারিশের ভাগ থাকবে।', 'Property he did not transfer is shared by all the heirs after his death.', ['shariat-2']],
      AID,
    ],
  },
  nominee: {
    issue: 'nominee_and_heirs',
    lead: ['bank-103'],
    bn: {
      title: 'ব্যাংকের টাকা: নমিনি না ওয়ারিশ',
      understanding: 'এটা নিয়ে অনেক পরিবারে ভুল বোঝাবুঝি হয়। টাকা তোলা আর টাকার মালিক হওয়া এক জিনিস নয়।',
      meaning: 'ব্যাংক কোম্পানি আইনের ধারা ১০৩ অনুযায়ী আমানতকারী মারা গেলে ব্যাংক টাকা নমিনিকেই দেয়, আর তাতেই ব্যাংকের দায় শেষ। তবে একই ধারা বলে, এতে নমিনির কাছে অন্য কারও দাবি নষ্ট হয় না। তাই ওয়ারিশরা নমিনির কাছে নিজেদের অংশ চাইতে পারেন।',
    },
    en: {
      title: 'Bank money: the nominee or the heirs?',
      understanding: 'Many families misunderstand this. Collecting the money and owning it are not the same thing.',
      meaning: 'Under section 103 of the Bank Companies Act, when a depositor dies the bank pays the nominee, and that ends the bank’s duty. But the same section says this does not destroy anyone else’s claim against the nominee. So the heirs can ask the nominee for their shares.',
    },
    steps: [
      ['নমিনি মৃত্যুসনদ, নিজের পরিচয়পত্র আর হিসাবের কাগজ নিয়ে শাখায় আবেদন করুন।', 'The nominee applies at the branch with the death certificate, their own ID and the account papers.', ['bank-103']],
      ['ওয়ারিশ সনদ তুলে কে কত পাবেন লিখে নিন, আর টাকা তোলার পর ব্যাংকের মাধ্যমে ভাগ করে রসিদ রাখুন।', 'Get the heirship certificate, write down each share, then pay the heirs through the bank and keep receipts.', []],
      ['নমিনি না থাকলে ব্যাংক সাধারণত আদালতের উত্তরাধিকার (সাকসেশন) সনদ চায়।', 'If there is no nominee, the bank usually asks for a succession certificate from the court.', ['succession-1925-370']],
      ['নমিনি ভাগ দিতে না চাইলে ১৬৬৯৯-এ মধ্যস্থতা চান, না হলে দেওয়ানি আদালতে দাবি করুন।', 'If the nominee refuses to share, ask 16699 for mediation, or claim in the civil court.', ['legalaid-16'], 'legalAid'],
    ],
  },
  khatian_error: {
    issue: 'khatian_error',
    lead: ['sat-145a'],
    bn: {
      title: 'খতিয়ান বা রেকর্ডে ভুল',
      understanding: 'রেকর্ডে ভুল নাম উঠলেই মালিকানা চলে যায় না। তবে দ্রুত ঠিক না করালে পরে বেচাকেনা আর খাজনায় সমস্যা হয়।',
      meaning: 'জরিপের পর চূড়ান্তভাবে প্রকাশিত খতিয়ানে ভুল থাকলে রাষ্ট্রীয় অধিগ্রহণ ও প্রজাস্বত্ব আইনের ধারা ১৪৫ক অনুযায়ী জেলার ল্যান্ড সার্ভে ট্রাইব্যুনালে মামলা করে সংশোধন চাওয়া যায়।',
    },
    en: {
      title: 'A mistake in the khatian or land record',
      understanding: 'A wrong name in the record does not take away your ownership. But if it is not corrected soon, selling and paying land tax become difficult.',
      meaning: 'If the finally published khatian from a survey is wrong, you can sue for correction in the district’s Land Survey Tribunal under section 145A of the State Acquisition and Tenancy Act.',
    },
    steps: [
      ['ভুল খতিয়ানের কপি, আগের খতিয়ান (সিএস/এসএ/আরএস), দলিল আর খাজনার রসিদ একসঙ্গে করুন।', 'Gather the wrong khatian, earlier khatians (CS/SA/RS), your deed and land tax receipts.', []],
      ['নামের বানানের মতো ছোট করণিক ভুল হলে আগে এসিল্যান্ড অফিসে সংশোধনের আবেদন করুন; অনেক সময় মামলা লাগে না।', 'For a small clerical error such as a misspelt name, first apply to the AC (Land) office; often no case is needed.', []],
      ['অন্যের নাম উঠলে বা জমির পরিমাণ ভুল হলে ট্রাইব্যুনালে মামলা করুন। সময়সীমা আছে, তাই গেজেট প্রকাশের তারিখ জেনে নিন।', 'If someone else’s name or a wrong area is recorded, file in the Tribunal. There is a time limit, so find out the gazette date.', ['sat-145a']],
      AID,
    ],
  },
  mutation: {
    issue: 'land_inheritance_mutation',
    lead: ['sat-143'],
    bn: {
      title: 'জমির নামজারি (মিউটেশন)',
      understanding: 'নামজারি মানে সরকারি খাতায় জমিটা আপনার নামে তোলা। এখন ঘরে বসেই আবেদন করা যায়।',
      meaning: 'জমি কেনা, দান বা উত্তরাধিকারে পেলে রাষ্ট্রীয় অধিগ্রহণ ও প্রজাস্বত্ব আইনের ধারা ১৪৩ অনুযায়ী এসিল্যান্ড অফিসে নামজারি করে নিজের নামে খতিয়ান করাতে হয়। নামজারি না থাকলে জমি বেচা, ব্যাংক ঋণ বা খাজনা দেওয়ায় ঝামেলা হয়।',
    },
    en: {
      title: 'Mutation (namjari) of land',
      understanding: 'Mutation means putting the land in your name in the government’s books. You can now apply from home.',
      meaning: 'When you get land by purchase, gift or inheritance, section 143 of the State Acquisition and Tenancy Act has the record updated at the AC (Land) office, giving you a khatian in your own name. Without it, selling, bank loans and land tax become a problem.',
    },
    steps: [
      ['কাগজ গোছান: দলিলের কপি, আগের মালিকের খতিয়ান ও দলিল, হালনাগাদ খাজনার রসিদ, জাতীয় পরিচয়পত্র, ছবি। উত্তরাধিকার হলে ওয়ারিশ সনদ আর বণ্টননামা।', 'Gather papers: copy of the deed, the previous owner’s khatian and deeds, the latest land tax receipt, NID and photo. For inheritance, the heirship certificate and partition deed.', []],
      ['mutation.land.gov.bd-তে অনলাইনে আবেদন করে সেখানে দেখানো সরকারি ফি অনলাইনেই দিন। দালালকে বাড়তি টাকা দেবেন না।', 'Apply online at mutation.land.gov.bd and pay the government fee shown there. Do not pay a broker extra.', []],
      ['নোটিশ এলে মূল কাগজ নিয়ে শুনানিতে যান। কেউ আপত্তি করলে দুই পক্ষকে শুনে আদেশ হয়।', 'When you get the notice, attend the hearing with the original papers. If anyone objects, both sides are heard before the order.', ['sat-143c']],
      ['সাহায্য লাগলে ভূমি সেবা হটলাইন ১৬১২২-এ ফোন করুন।', 'For help, call the land service hotline 16122.', []],
    ],
    drafts: ['land_mutation'],
  },
  seller_possession: {
    issue: 'seller_withholds_possession',
    lead: ['land-crime-9'],
    bn: {
      title: 'জমি কিনে দখল না পাওয়া',
      understanding: 'পুরো টাকা দিয়েও জমি বুঝে না পেলে আপনি শুধু ঠকেননি, বিক্রেতা অপরাধও করছেন।',
      meaning: 'পুরো দাম নেওয়ার পরও যুক্তিসঙ্গত কারণ ছাড়া ক্রেতাকে জমির দখল বুঝিয়ে না দেওয়া ভূমি অপরাধ প্রতিরোধ ও প্রতিকার আইন, ২০২৩-এর ধারা ৯ অনুযায়ী অপরাধ, দুই বছর পর্যন্ত জেল হতে পারে।',
    },
    en: {
      title: 'Bought land but not given possession',
      understanding: 'If you paid in full and still have not been given the land, you have not only been let down; the seller is committing an offence.',
      meaning: 'Failing to hand over possession after taking the full price, without a reasonable cause, is an offence under section 9 of the Land Crime Prevention and Remedy Act 2023, with up to two years in prison.',
    },
    steps: [
      ['দলিল, টাকা দেওয়ার প্রমাণ আর জমির মাপ-নকশা একসঙ্গে রাখুন।', 'Keep the deed, proof of payment and the land measurement together.', []],
      ['তারিখ দিয়ে লিখিত নোটিশে দখল বুঝিয়ে দিতে বলুন, কপি রাখুন।', 'Send a written notice asking for possession by a set date, and keep a copy.', []],
      ['না দিলে থানায় বা আদালতে ধারা ৯-এ অভিযোগ করুন।', 'If they still refuse, complain to the police or the court under section 9.', ['land-crime-9'], 'police'],
      ['দেওয়ানি আদালতে দখল পাওয়ার মামলাও করা যায় (সুনির্দিষ্ট প্রতিকার আইন, ধারা ৮)।', 'You can also sue in civil court for possession (Specific Relief Act, section 8).', ['sra-8']],
      AID,
    ],
    limit: ['দলিল এখনো রেজিস্ট্রি না হয়ে শুধু বায়না হয়ে থাকলে পথ আলাদা; সেটা জানাবেন।', 'If only an advance (baina) was paid and the deed is not registered yet, the route is different; let me know.'],
    drafts: ['land_crime_complaint'],
  },
  baina: {
    issue: 'baina_dispute',
    lead: ['sra-21a', 'property-54a'],
    bn: {
      title: 'বায়না করে জমি না পাওয়া',
      understanding: 'এখানে সবকিছু নির্ভর করছে একটা প্রশ্নের ওপর: বায়নাপত্রটা রেজিস্ট্রি করা ছিল কি না।',
      meaning: 'জমি বিক্রির চুক্তি লিখিত ও রেজিস্ট্রি করা হতে হয় (সম্পত্তি হস্তান্তর আইন, ধারা ৫৪ক)। বায়না রেজিস্ট্রি করা থাকলে আদালতে মামলা করে বিক্রেতাকে দলিল করে দিতে বাধ্য করা যায়। রেজিস্ট্রি না থাকলে আদালত দলিল করাতে বাধ্য করতে পারে না (সুনির্দিষ্ট প্রতিকার আইন, ধারা ২১ক); তখন লক্ষ্য হবে টাকাটা ফেরত আনা।',
    },
    en: {
      title: 'Paid an advance (baina) but not getting the land',
      understanding: 'Everything here turns on one question: was the baina agreement registered?',
      meaning: 'A contract to sell land must be written and registered (Transfer of Property Act, section 54A). If yours was, you can sue to make the seller execute the deed. If it was not, the court cannot force the sale (Specific Relief Act, section 21A), and the aim becomes getting your money back.',
    },
    steps: [
      ['বায়নাপত্র, টাকা দেওয়ার প্রমাণ আর সাক্ষীর নাম রাখুন; চুক্তিতে দলিল করার শেষ তারিখ কবে, দেখুন।', 'Keep the baina paper, proof of payment and witnesses; check the last date for the deed in the agreement.', []],
      ['আইনজীবীর মাধ্যমে নোটিশ দিন: দলিল করে দিন, না হলে টাকা ফেরত দিন।', 'Send a lawyer’s notice: execute the deed, or return the money.', []],
      ['বায়না রেজিস্ট্রি করা থাকলে দেরি না করে দেওয়ানি আদালতে চুক্তি পালনের মামলা করুন; মামলার সময় বাকি টাকা আদালতে জমা দিতে হয়।', 'If the baina is registered, file a suit for specific performance without delay; the balance of the price has to be deposited in court when you file.', ['sra-21a']],
      ['রেজিস্ট্রি না থাকলে চুক্তি ভঙ্গের জন্য টাকা ও ক্ষতিপূরণ দাবি করুন (চুক্তি আইন, ধারা ৭৩)। শুরু থেকেই ঠকানোর উদ্দেশ্য থাকলে প্রতারণার মামলাও হয়।', 'If it is not, claim the money and compensation for breach of contract (Contract Act, section 73). If they meant to deceive you from the start, a cheating case is also possible.', ['contract-73', 'penal-420']],
      AID,
    ],
  },
  flat_delay: {
    issue: 'developer_delay',
    lead: ['real-estate-15'],
    bn: {
      title: 'ডেভেলপার সময়মতো ফ্ল্যাট না দিলে',
      understanding: 'সারা জীবনের সঞ্চয় আটকে থাকলে দুশ্চিন্তা হবেই। দেরির দায় কিন্তু ডেভেলপারের, আইনও তা-ই বলে।',
      meaning: 'চুক্তির সময়ের মধ্যে ফ্ল্যাট বুঝিয়ে দিতে না পারলে, রিয়েল এস্টেট উন্নয়ন ও ব্যবস্থাপনা আইনের ধারা ১৫ অনুযায়ী ডেভেলপারকে আপনার দেওয়া সব টাকা চুক্তিতে লেখা ক্ষতিপূরণসহ ৬ মাসের মধ্যে চেকে ফেরত দিতে হবে। চুক্তিতে হার লেখা না থাকলে ক্ষতিপূরণ ১৫ শতাংশ হারে। দুই পক্ষ মিলে লিখিতভাবে সময় বাড়ালেও আপনি ক্ষতিপূরণ পাবেন।',
    },
    en: {
      title: 'A developer who does not hand over the flat',
      understanding: 'With your life savings stuck, it is natural to worry. The delay is the developer’s responsibility, and the law says so.',
      meaning: 'If the flat is not handed over within the agreed time, section 15 of the Real Estate Development and Management Act makes the developer return all your money by cheque within 6 months, with the compensation written in the contract, or at 15% if no rate is written. If you both agree in writing to extend the time, you still get compensation.',
    },
    steps: [
      ['চুক্তিপত্রে হস্তান্তরের তারিখ আর ক্ষতিপূরণের হার দেখুন; কিস্তির সব রসিদ গুছিয়ে রাখুন।', 'Check the handover date and compensation rate in the contract, and put all instalment receipts together.', []],
      ['লিখিত নোটিশে জানান আপনি ফ্ল্যাট চান, নাকি ক্ষতিপূরণসহ টাকা ফেরত। চাপে পড়ে নতুন তারিখের কাগজে সই করবেন না।', 'Send a written notice saying whether you want the flat or a refund with compensation. Do not sign a new date under pressure.', ['real-estate-15']],
      ['সমাধান না হলে চুক্তির সালিশের নিয়ম অনুযায়ী এগোন; ডেভেলপার রিহ্যাব সদস্য হলে সেখানেও অভিযোগ করা যায়।', 'If that does not work, follow the arbitration clause in your contract; if the developer is a REHAB member, you can complain there too.', []],
      ['কাজ ফেলে রেখে টাকাও ফেরত না দিলে সেটা ধারা ২৭ অনুযায়ী প্রতারণামূলক অপরাধ, দুই বছর পর্যন্ত জেল বা ২০ লাখ টাকা পর্যন্ত জরিমানা।', 'If they abandon the work and give nothing back, section 27 treats it as fraud, with up to two years in prison or a fine of up to 20 lakh taka.', ['real-estate-27']],
    ],
  },
  rent_increase: {
    issue: 'rent_increase',
    lead: ['rent-control-7', 'premises-rent-16'],
    bn: {
      title: 'বাড়িওয়ালা ভাড়া বাড়ালে',
      understanding: 'প্রতি বছর ইচ্ছামতো ভাড়া বাড়ানোর অধিকার আইন বাড়িওয়ালাকে দেয়নি।',
      meaning: 'বাড়িভাড়া নিয়ন্ত্রণ আইনের ধারা ৭ অনুযায়ী মানসম্মত ভাড়ার চেয়ে বেশি ভাড়া চুক্তিতে লেখা থাকলেও আদায়যোগ্য নয়। আর ধারা ১৬ অনুযায়ী ভাড়া নিয়ন্ত্রক সেই মানসম্মত ভাড়া দুই বছর পরপর নতুন করে ঠিক করতে পারেন, প্রতি বছর নয়।',
    },
    en: {
      title: 'When the landlord raises the rent',
      understanding: 'The law does not let a landlord raise the rent every year at will.',
      meaning: 'Under section 7 of the Premises Rent Control Act, rent above the standard rent cannot be recovered even if the agreement says so. Under section 16, the Rent Controller can fix the standard rent again after every two years, not every year.',
    },
    steps: [
      ['ভাড়ার চুক্তি আর আগের রসিদগুলো দেখুন; ভাড়া বাড়ানোর কথা লিখিতভাবে দিতে বলুন।', 'Look at your agreement and past receipts, and ask for the increase in writing.', []],
      ['আগের ভাড়াটা সময়মতো দিতে থাকুন, যাতে ভাড়া বাকির অজুহাতে উচ্ছেদ করতে না পারে। নিতে না চাইলে মানি অর্ডারে পাঠান।', 'Keep paying the old rent on time so you cannot be evicted for arrears. If the landlord refuses it, send it by money order.', ['rent-control-18', 'premises-rent-19']],
      ['বনিবনা না হলে ভাড়া নিয়ন্ত্রকের (সহকারী জজ আদালত) কাছে মানসম্মত ভাড়া ঠিক করার আবেদন করুন।', 'If you cannot agree, apply to the Rent Controller (the Assistant Judge’s court) to fix the standard rent.', ['premises-rent-15']],
      AID,
    ],
  },
  path_blocked: {
    issue: 'access_path_blocked',
    lead: ['easement-15', 'crpc-133'],
    bn: {
      title: 'চলাচলের রাস্তা বন্ধ করা',
      understanding: 'বাড়িতে যাওয়ার পথ বন্ধ হলে তো দৈনন্দিন জীবনই আটকে যায়। কোন আইন খাটবে তা নির্ভর করে রাস্তাটা কার।',
      meaning: 'পথটা অন্যের জমির ওপর দিয়ে হলেও, ২০ বছর ধরে প্রকাশ্যে ও বাধাহীনভাবে ব্যবহার করে থাকলে সুখাধিকার আইনের ধারা ১৫ অনুযায়ী সেটা ব্যবহারের অধিকার তৈরি হয়। আর সরকারি বা সবার চলাচলের রাস্তা হলে নির্বাহী ম্যাজিস্ট্রেট ফৌজদারি কার্যবিধির ধারা ১৩৩ অনুযায়ী বাধা সরানোর আদেশ দিতে পারেন।',
    },
    en: {
      title: 'A blocked path to your home',
      understanding: 'When the way to your home is blocked, daily life stops. Which law helps depends on whose path it is.',
      meaning: 'Even if the path crosses someone else’s land, using it openly and without interruption for 20 years creates a right to use it under section 15 of the Easements Act. If it is a public or common road, an Executive Magistrate can order the obstruction removed under section 133 of the Code of Criminal Procedure.',
    },
    steps: [
      ['রাস্তার ছবি তুলুন, কত বছর ধরে ব্যবহার করছেন তার সাক্ষী ঠিক করুন, আর মৌজা ম্যাপে রাস্তাটা আছে কি না দেখুন।', 'Photograph the path, find witnesses to how long it has been used, and check whether it appears on the mouza map.', []],
      ['ইউপি চেয়ারম্যান বা কাউন্সিলরকে জানিয়ে দ্রুত আপসের চেষ্টা করুন।', 'Ask the UP chairman or councillor to help settle it quickly.', []],
      ['সরকারি বা সবার রাস্তা হলে নির্বাহী ম্যাজিস্ট্রেটের কাছে ধারা ১৩৩-এ আবেদন করুন।', 'If it is a public or common road, apply to the Executive Magistrate under section 133.', ['crpc-133']],
      ['ব্যক্তিগত জমির ওপর পথ হলে দেওয়ানি আদালতে পথের অধিকার ঘোষণা ও নিষেধাজ্ঞা চান।', 'If it crosses private land, ask the civil court to declare your right of way and grant an injunction.', ['easement-15', 'sra-54']],
      AID,
    ],
  },
  noise: {
    issue: 'noise_nuisance',
    lead: ['penal-268', 'penal-290'],
    bn: {
      title: 'উচ্চ শব্দে বিরক্তি',
      understanding: 'রাতে ঘুমাতে না পারা ছোট সমস্যা নয়, বিশেষ করে ঘরে শিশু, রোগী বা পরীক্ষার্থী থাকলে।',
      meaning: 'আশপাশের মানুষের বিরক্তি বা ক্ষতি হয় এমন কাজ দণ্ডবিধির ধারা ২৬৮ অনুযায়ী গণ-উপদ্রব। ধারা ২৯০-এ এর জরিমানা খুব কম, দুইশ টাকা পর্যন্ত। তাই শাস্তির চেয়ে শব্দটা থামানোর দিকে জোর দেওয়াই ভালো।',
    },
    en: {
      title: 'Loud noise',
      understanding: 'Not being able to sleep is no small thing, especially with a child, a patient or a student at home.',
      meaning: 'An act that annoys or harms the people living nearby is a public nuisance under section 268 of the Penal Code. The fine in section 290 is very small, up to 200 taka. So it is better to focus on stopping the noise than on punishment.',
    },
    steps: [
      ['আগে শান্তভাবে কথা বলুন, পারলে বাড়িওয়ালা বা ফ্ল্যাট কমিটিকে সঙ্গে নিয়ে।', 'First talk calmly, if possible with the landlord or building committee.', []],
      ['তখনই থামানো দরকার হলে ৯৯৯-এ ফোন করুন, পুলিশ এসে বন্ধ করাতে পারে।', 'If it has to stop right now, call 999; the police can come and stop it.', [], 'police'],
      ['বারবার হলে তারিখ-সময়সহ ভিডিও রাখুন, আর আশপাশের কয়েকজন মিলে পরিবেশ অধিদপ্তরে লিখিত অভিযোগ দিন।', 'If it keeps happening, keep videos with dates and times, and with a few neighbours give the Department of Environment a written complaint.', ['env-8']],
      ['নির্বাহী ম্যাজিস্ট্রেটের কাছে উপদ্রব বন্ধের আদেশও চাওয়া যায় (ফৌজদারি কার্যবিধি, ধারা ১৩৩)।', 'You can also ask an Executive Magistrate for an order against the nuisance (Code of Criminal Procedure, section 133).', ['crpc-133']],
    ],
  },

  /* ---------- family ---------- */
  dower: {
    issue: 'family_dower_maintenance',
    lead: ['mflo-10', 'family-court-2023-5'],
    bn: {
      title: 'দেনমোহর আদায়',
      understanding: 'দেনমোহর উপহার নয়, এটা আপনার পাওনা। সংসার চলুক বা তালাক হয়ে যাক, দাবি করার অধিকার আপনার থাকে।',
      meaning: 'কাবিননামায় দেনমোহর কীভাবে শোধ হবে তা বিস্তারিত লেখা না থাকলে, মুসলিম পারিবারিক আইন অধ্যাদেশের ধারা ১০ অনুযায়ী পুরো টাকাই চাওয়ামাত্র দিতে হয়। না দিলে পারিবারিক আদালতে মামলা করা যায়; দেনমোহরের বিচার ওই আদালতই করে (পারিবারিক আদালত আইন, ২০২৩, ধারা ৫)।',
    },
    en: {
      title: 'Claiming your dower',
      understanding: 'Dower is not a gift; it is owed to you. You can claim it whether the marriage continues or has ended in divorce.',
      meaning: 'If the kabinnama does not spell out how the dower is to be paid, section 10 of the Muslim Family Laws Ordinance makes the whole amount payable on demand. If he does not pay, you can sue in the Family Court, which hears dower claims (Family Courts Act 2023, section 5).',
    },
    steps: [
      ['কাবিননামার কপি নিন; হারালে কাজি অফিস থেকে তোলা যায়। দেনমোহরের অঙ্ক আর উসুল (আগে শোধ) কত লেখা আছে দেখুন।', 'Get a copy of the kabinnama; if lost, the Kazi office can give one. Check the dower amount and how much is recorded as already paid.', []],
      ['স্বামীকে লিখিতভাবে দেনমোহর চান, কপি রাখুন।', 'Ask your husband for the dower in writing, and keep a copy.', ['mflo-10']],
      FAMILY_AID,
      ['মীমাংসা না হলে আপনি যেখানে থাকেন সেখানকার পারিবারিক আদালতেই মামলা করতে পারেন। দেরি করবেন না, সময়সীমা আছে।', 'If mediation fails, you can sue in the Family Court where you live. Do not delay; there is a time limit.', ['family-court-2023-6', 'limitation-3']],
    ],
    drafts: ['family_maintenance'],
  },
  maintenance: {
    issue: 'family_dower_maintenance',
    lead: ['mflo-9', 'family-court-2023-5'],
    bn: {
      title: 'স্ত্রী ও সন্তানের ভরণপোষণ',
      understanding: 'সংসারের খরচ না দিয়ে দূরে থাকা কোনো স্বামীর অধিকার নয়। আপনার আর সন্তানের খরচ চাওয়ার দুটো পথ আছে।',
      meaning: 'স্বামী ঠিকমতো খরচ না দিলে স্ত্রী ইউনিয়ন পরিষদের চেয়ারম্যান বা কাউন্সিলরের কাছে আবেদন করতে পারেন; সালিশি পরিষদ মাসে কত দিতে হবে ঠিক করে দিতে পারে (মুসলিম পারিবারিক আইন অধ্যাদেশ, ধারা ৯)। অথবা পারিবারিক আদালতে নিজের আর সন্তানের ভরণপোষণ দুটোই চাওয়া যায় (পারিবারিক আদালত আইন, ২০২৩, ধারা ৫)।',
    },
    en: {
      title: 'Maintenance for a wife and children',
      understanding: 'No husband has a right to stay away and stop paying. There are two ways to claim support for yourself and your child.',
      meaning: 'If a husband does not maintain his wife properly, she can apply to the Union Parishad chairman or councillor, and the Arbitration Council can fix the amount (Muslim Family Laws Ordinance, section 9). Or she can claim maintenance for herself and the children in the Family Court (Family Courts Act 2023, section 5).',
    },
    steps: [
      ['মাসে কত খরচ লাগে তার হিসাব লিখুন (খাবার, ভাড়া, স্কুল, চিকিৎসা), আর স্বামীর আয়ের প্রমাণ রাখুন।', 'Write down the monthly costs (food, rent, school, medicine) and keep proof of your husband’s income.', []],
      ['কাবিননামা, সন্তানের জন্মসনদ আর জাতীয় পরিচয়পত্র সঙ্গে নিয়ে চেয়ারম্যানের কাছে লিখিত আবেদন করুন।', 'With the kabinnama, children’s birth certificates and NID, apply in writing to the chairman.', ['mflo-9']],
      FAMILY_AID,
      ['মারধর, ভয় দেখানো বা ঘর থেকে বের করে দেওয়া হলে ১০৯ বা ৯৯৯-এ ফোন করুন।', 'If there is violence, threats, or you are put out of the house, call 109 or 999.', [], 'women'],
    ],
    drafts: ['family_maintenance'],
  },
  second_wife: {
    issue: 'polygamy_without_permission',
    lead: ['mflo-6'],
    bn: {
      title: 'অনুমতি ছাড়া দ্বিতীয় বিয়ে',
      understanding: 'এমন খবর পেয়ে ভেঙে পড়াই স্বাভাবিক। তবে জেনে রাখুন, আইন এখানে আপনার পাশে আছে।',
      meaning: 'এক স্ত্রী থাকতে সালিশি পরিষদের লিখিত অনুমতি ছাড়া আবার বিয়ে করা মুসলিম পারিবারিক আইন অধ্যাদেশের ধারা ৬ অনুযায়ী অপরাধ। এর ফলে আপনার পুরো দেনমোহর তাকে তখনই শোধ করতে হয়, আর অভিযোগে এক বছর পর্যন্ত জেল, বা দশ হাজার টাকা পর্যন্ত জরিমানা, বা দুটোই হতে পারে।',
    },
    en: {
      title: 'A second marriage without permission',
      understanding: 'It is natural to feel broken by such news. But please know the law is on your side here.',
      meaning: 'Marrying again during an existing marriage without the Arbitration Council’s written permission is an offence under section 6 of the Muslim Family Laws Ordinance. He must then pay your whole dower at once, and on complaint can face up to one year in prison, a fine of up to 10,000 taka, or both.',
    },
    steps: [
      ['দ্বিতীয় বিয়ের প্রমাণ জোগাড় করুন: কাবিননামার কপি, ছবি, সাক্ষী, কাজি অফিসের নাম।', 'Gather proof of the second marriage: a copy of the kabinnama, photos, witnesses, the name of the Kazi office.', []],
      ['ইউনিয়ন পরিষদ বা কাউন্সিলর অফিসে লিখিতভাবে জানতে চান, সালিশি পরিষদ অনুমতি দিয়েছিল কি না।', 'Ask the Union Parishad or councillor’s office in writing whether the Arbitration Council gave permission.', ['mflo-6']],
      ['ধারা ৬-এ ম্যাজিস্ট্রেট আদালতে নালিশ করা যায়; আর দেনমোহর ও খরচের জন্য পারিবারিক আদালতে।', 'You can complain to the Magistrate’s court under section 6, and claim dower and maintenance in the Family Court.', ['mflo-6', 'family-court-2023-5']],
      ['এভাবে দ্বিতীয় বিয়ে করলে চাইলে আপনি আদালতে বিবাহবিচ্ছেদও চাইতে পারেন (মুসলিম বিবাহ বিচ্ছেদ আইন, ধারা ২)। সিদ্ধান্ত একান্ত আপনার।', 'Such a second marriage is also a ground for you to seek divorce in court, if you want it (Dissolution of Muslim Marriages Act, section 2). That choice is yours alone.', ['dmma-2']],
      AID,
    ],
    drafts: ['family_maintenance'],
  },
  custody: {
    issue: 'child_custody',
    lead: ['family-court-2023-5', 'guardians-17'],
    bn: {
      title: 'সন্তান কার কাছে থাকবে',
      understanding: 'সন্তানকে নিয়ে টানাটানির মতো কষ্ট কম আছে। আদালত এখানে মা বা বাবার জেদ দেখে না, দেখে সন্তানের ভালো।',
      meaning: 'সন্তানের হেফাজত ও অভিভাবকত্ব ঠিক করে পারিবারিক আদালত (পারিবারিক আদালত আইন, ২০২৩, ধারা ৫)। অভিভাবক ও প্রতিপাল্য আইনের ধারা ১৭ অনুযায়ী আদালতের কাছে সবচেয়ে বড় বিষয় সন্তানের কল্যাণ: বয়স, যত্ন, আর বড় হলে তার নিজের ইচ্ছা। ছোট শিশু সাধারণত মায়ের কাছে থাকে, তবে অন্যজন দেখা করার সুযোগ চাইতে পারেন।',
    },
    en: {
      title: 'Who the child will live with',
      understanding: 'Few things hurt like a fight over a child. The court does not look at which parent insists more, but at what is good for the child.',
      meaning: 'The Family Court decides custody and guardianship (Family Courts Act 2023, section 5). Under section 17 of the Guardians and Wards Act, the child’s welfare matters most: age, care, and an older child’s own wish. Young children usually stay with the mother, but the other parent can ask for visits.',
    },
    steps: [
      ['সন্তান বিপদে থাকলে বা জোর করে আটকে রাখলে ৯৯৯ বা ১০৯-এ ফোন করুন।', 'If the child is in danger or being held by force, call 999 or 109.', [], 'women'],
      ['জন্মসনদ, স্কুলের কাগজ, চিকিৎসার কাগজ আর এত দিন কে দেখাশোনা করেছেন তার প্রমাণ রাখুন।', 'Keep the birth certificate, school and medical papers, and proof of who has been caring for the child.', []],
      FAMILY_AID,
      ['পারিবারিক আদালতে হেফাজতের মামলা করুন; রায়ের আগেই সন্তানকে দেখার বা কাছে রাখার অন্তর্বর্তী আদেশ চাইতে বলুন।', 'File for custody in the Family Court, and have your lawyer ask for an interim order for visits or custody before the final judgment.', ['guardians-25', 'family-court-2023-5']],
    ],
    limit: ['কোন বয়সে কার কাছে, তা কোনো ধারায় বাঁধা নেই; আদালত প্রতিটি শিশুর অবস্থা দেখে ঠিক করে।', 'No section fixes an age for one parent or the other; the court looks at each child’s situation.'],
    drafts: ['family_maintenance'],
  },
  wife_divorce: {
    issue: 'divorce_by_wife',
    lead: ['mflo-8', 'dmma-2'],
    bn: {
      title: 'স্ত্রী কীভাবে তালাক দিতে পারেন',
      understanding: 'হ্যাঁ, স্ত্রীও বিয়ে শেষ করতে পারেন। কোন পথে, তা জানতে কাবিননামার ১৮ নম্বর ঘরটা আগে দেখুন।',
      meaning: 'কাবিননামায় স্ত্রীকে তালাকের ক্ষমতা দেওয়া থাকলে তিনি নিজেই তালাক দিতে পারেন (মুসলিম পারিবারিক আইন অধ্যাদেশ, ধারা ৮)। ক্ষমতা দেওয়া না থাকলে পারিবারিক আদালতে বিচ্ছেদ চাওয়া যায়, যেমন স্বামী চার বছর নিখোঁজ থাকলে, দুই বছর খরচ না দিলে, নিষ্ঠুর আচরণ করলে, বা আইন ভেঙে আবার বিয়ে করলে (মুসলিম বিবাহ বিচ্ছেদ আইন, ১৯৩৯, ধারা ২)। দুজনে রাজি হলে আপসেও (খুলা/মুবারাত) হয়।',
    },
    en: {
      title: 'How a wife can divorce',
      understanding: 'Yes, a wife can end the marriage too. To see which way, first look at column 18 of the kabinnama.',
      meaning: 'If the kabinnama gives the wife the right to divorce, she can do it herself (Muslim Family Laws Ordinance, section 8). If not, she can ask the Family Court for divorce, for example if the husband has been missing four years, has not maintained her for two years, is cruel, or remarried in breach of the law (Dissolution of Muslim Marriages Act 1939, section 2). If both agree, it can also be done by consent (khula or mubarat).',
    },
    steps: [
      ['কাবিননামার ১৮ নম্বর ঘর দেখুন: "হ্যাঁ" লেখা আছে কি না, কোনো শর্ত আছে কি না।', 'Look at column 18 of the kabinnama: does it say "yes", and are there conditions?', []],
      ['ক্ষমতা থাকলে কাজি অফিসে গিয়ে তালাক দিন, আর চেয়ারম্যান/মেয়রকে নোটিশ ও স্বামীকে কপি পাঠান। নোটিশ পাওয়ার ৯০ দিন পর তা কার্যকর হয়।', 'If you have the right, do it through the Kazi office and send notice to the chairman or mayor, with a copy to your husband. It takes effect 90 days after the notice is received.', ['mflo-7', 'mmr-6']],
      ['ক্ষমতা না থাকলে পারিবারিক আদালতে মামলা; তার আগে লিগ্যাল এইডের মধ্যস্থতা লাগে, ১৬৬৯৯-এ ফোন করলেই বলে দেবে।', 'If not, it is a Family Court case; legal-aid mediation comes first, and 16699 will guide you.', ['legalaid-21b'], 'legalAid'],
      ['তালাক দিলেও দেনমোহর আর সন্তানের খরচের দাবি আপনাআপনি শেষ হয় না; খুলায় কী ছাড়ছেন, সই করার আগে দেখে নিন।', 'Divorcing does not by itself end your claim to dower or the children’s maintenance; with khula, check what you are giving up before signing.', ['mflo-10', 'family-court-2023-5']],
    ],
    limit: ['এই নিয়ম মুসলিম বিয়ের জন্য। হিন্দু বা খ্রিস্টান বিয়েতে আইন আলাদা।', 'These rules are for Muslim marriages. The law is different for Hindu and Christian marriages.'],
  },
  talaq_procedure: {
    issue: 'talaq_procedure',
    lead: ['mflo-7'],
    bn: {
      title: 'মুখে তালাক কি কার্যকর হয়',
      understanding: 'না। আইনের চোখে শুধু মুখে, রাগের মাথায় বা মেসেজে তালাক বললেই বিয়ে সঙ্গে সঙ্গে শেষ হয়ে যায় না।',
      meaning: 'মুসলিম পারিবারিক আইন অধ্যাদেশের ধারা ৭ অনুযায়ী যেভাবেই তালাক বলা হোক, স্বামীকে চেয়ারম্যান বা মেয়রকে লিখিত নোটিশ দিতে হয়, স্ত্রীকেও কপি দিতে হয়। নোটিশ পৌঁছানোর ৯০ দিন পার না হলে তালাক কার্যকর হয় না; স্ত্রী গর্ভবতী থাকলে গর্ভকাল শেষ হওয়া পর্যন্তও অপেক্ষা করতে হয়। এই সময়ে সালিশি পরিষদ মিটমাটের চেষ্টা করে, আর তালাক ফিরিয়েও নেওয়া যায়। নোটিশ না দেওয়াটা নিজেই অপরাধ।',
    },
    en: {
      title: 'Is a spoken talaq valid?',
      understanding: 'No. In the eyes of the law, saying talaq aloud, in anger or by message does not end the marriage on the spot.',
      meaning: 'Under section 7 of the Muslim Family Laws Ordinance, however talaq is said, the husband must give written notice to the chairman or mayor and a copy to the wife. It does not take effect until 90 days after the notice is delivered, or until the pregnancy ends if she is pregnant and that is later. During this time the Arbitration Council tries to reconcile them, and the talaq can be revoked. Not giving notice is itself an offence.',
    },
    steps: [
      ['ইউনিয়ন পরিষদ, পৌরসভা বা সিটি করপোরেশনে খোঁজ নিন, কোনো নোটিশ জমা পড়েছে কি না, কবে।', 'Ask the Union Parishad, municipality or city corporation whether a notice was filed, and when.', ['mflo-7']],
      ['সংসার রাখতে চাইলে সালিশি পরিষদের ডাকে যান; ৯০ দিনের মধ্যে তালাক প্রত্যাহার করা যায়।', 'If you want to keep the marriage, attend the Arbitration Council; the talaq can be withdrawn within the 90 days.', ['mflo-7']],
      ['তালাক কার্যকর হলে কাজি অফিসে নিবন্ধন করান; পরে বিয়ে, পাসপোর্ট বা সম্পত্তির কাজে লাগে।', 'Once it takes effect, have it registered at the Kazi office; you will need it later for remarriage, a passport or property.', ['mmr-6']],
      ['দেনমোহর আর সন্তানের খরচের দাবি থাকলে ১৬৬৯৯-এ কথা বলুন।', 'If you have dower or child maintenance to claim, talk to 16699.', ['legalaid-16'], 'legalAid'],
    ],
    limit: ['এটা রাষ্ট্রীয় আইনের উত্তর; ধর্মীয় মাসআলার জন্য একজন আলেমের সঙ্গে কথা বলতে পারেন।', 'This is the answer under state law; for the religious ruling you may wish to ask a scholar.'],
  },
  hindu_wife: {
    issue: 'hindu_wife_maintenance',
    lead: ['hindu-separate-1946-2'],
    bn: {
      title: 'হিন্দু স্ত্রীর আলাদা থাকা ও ভরণপোষণ',
      understanding: 'হিন্দু বিয়েতে বিচ্ছেদের আইন নেই বলে অনেকে ভাবেন কিছুই করার নেই। কথাটা ঠিক নয়।',
      meaning: 'স্বামী আবার বিয়ে করলে, নিষ্ঠুর আচরণ করলে, ছেড়ে চলে গেলে বা ধর্ম বদলালে ১৯৪৬ সালের হিন্দু বিবাহিত নারীর পৃথক বসবাস ও ভরণপোষণ আইনের ধারা ২ অনুযায়ী স্ত্রী আলাদা থেকেও স্বামীর কাছ থেকে খরচ পাওয়ার অধিকারী।',
    },
    en: {
      title: 'A Hindu wife’s separate residence and maintenance',
      understanding: 'Because there is no divorce law for Hindu marriages, many think nothing can be done. That is not true.',
      meaning: 'If the husband marries again, is cruel, deserts her or changes religion, section 2 of the Hindu Married Women’s Right to Separate Residence and Maintenance Act 1946 lets the wife live apart and still be maintained by him.',
    },
    steps: [
      ['বিয়ের প্রমাণ (নিবন্ধন, ছবি, পুরোহিত বা সাক্ষী) আর স্বামীর আয়ের প্রমাণ রাখুন।', 'Keep proof of the marriage (registration, photos, priest or witnesses) and of your husband’s income.', []],
      ['পারিবারিক আদালতে ভরণপোষণের দাবি করুন; আদালত দুজনের অবস্থান আর স্বামীর সামর্থ্য দেখে টাকার অঙ্ক ঠিক করে।', 'Claim maintenance in the Family Court; it sets the amount by looking at your standing and his means.', ['hindu-separate-1946-3', 'family-court-2023-5']],
      FAMILY_AID,
      ['মারধর বা ঘর থেকে বের করে দেওয়া হলে ১০৯ বা ৯৯৯; পারিবারিক সহিংসতা আইন সব ধর্মের নারীর জন্য।', 'If there is violence or you are put out of the home, call 109 or 999; the Domestic Violence Act protects women of every religion.', ['domestic-11'], 'women'],
    ],
    limit: ['এই আইন আলাদা থাকা ও খরচের অধিকার দেয়, বিবাহবিচ্ছেদ নয়।', 'This Act gives separate residence and maintenance, not divorce.'],
    drafts: ['family_maintenance'],
  },
  husband_absent: {
    issue: 'husband_missing_or_deserted',
    lead: ['dmma-2'],
    bn: {
      title: 'স্বামী নিখোঁজ বা খোঁজ নেন না',
      understanding: 'বছরের পর বছর অপেক্ষায় জীবন আটকে রাখতে আইন আপনাকে বলে না। তবে আবার বিয়ের আগে আদালতের ডিক্রি লাগবে।',
      meaning: 'মুসলিম বিবাহ বিচ্ছেদ আইন, ১৯৩৯-এর ধারা ২ অনুযায়ী স্বামীর চার বছর কোনো খোঁজ না থাকলে, বা তিনি দুই বছর ভরণপোষণ না দিলে স্ত্রী আদালতে বিচ্ছেদ চাইতে পারেন। নিখোঁজ থাকার কারণে ডিক্রি হলে তা ছয় মাস পর কার্যকর হয়; এর মধ্যে স্বামী ফিরে সংসার করতে চাইলে আদালত ডিক্রি বাতিল করতে পারে।',
    },
    en: {
      title: 'A husband who is missing or has deserted you',
      understanding: 'The law does not ask you to put your life on hold for years. But you need a court decree before marrying again.',
      meaning: 'Under section 2 of the Dissolution of Muslim Marriages Act 1939, a wife can ask the court for divorce if her husband’s whereabouts have been unknown for four years, or he has not maintained her for two years. A decree because he is missing takes effect after six months; if he returns in that time ready to live as a husband, the court can set it aside.',
    },
    steps: [
      ['ডিক্রি ছাড়া আবার বিয়ে করবেন না; আগের বিয়ে বহাল থাকলে নতুন বিয়ে বাতিল হতে পারে, শাস্তিও হতে পারে।', 'Do not remarry without a decree; if the first marriage still stands, the new one can be void and punishable.', ['penal-494']],
      ['শেষ কবে যোগাযোগ হয়েছে তার প্রমাণ, কাবিননামা, আর নিখোঁজ হলে জিডির কপি রাখুন; জিডি না থাকলে এখনই করুন।', 'Keep proof of the last contact, the kabinnama, and the GD if he is missing; if there is none, file one now.', ['police-44-gd'], 'police'],
      ['স্বামী কোথায় আছেন জানা থাকলে নিজের আর সন্তানের খরচও দাবি করতে পারেন।', 'If you know where he is, you can also claim maintenance for yourself and the children.', ['mflo-9', 'family-court-2023-5']],
      FAMILY_AID,
    ],
    limit: ['এই নিয়ম মুসলিম বিয়ের জন্য; আপনি অন্য ধর্মের হলে জানাবেন।', 'These rules are for Muslim marriages; tell me if you follow another religion.'],
    drafts: ['family_maintenance'],
  },
  runaway_wife: {
    issue: 'wife_left_home',
    lead: ['mflo-7', 'penal-494'],
    bn: {
      title: 'স্ত্রী অন্যের সঙ্গে চলে গেলে',
      understanding: 'এমন আঘাত সামলানো কঠিন। রাগের মাথায় কিছু করবেন না; কারও গায়ে হাত তুললে আপনিই বিপদে পড়বেন।',
      meaning: 'তালাক না হওয়া পর্যন্ত বিয়ে বহাল থাকে। বিয়ে শেষ করতে চাইলে আপনাকে চেয়ারম্যানকে লিখিত নোটিশ দিতে হবে, আর ৯০ দিন পর তা কার্যকর হবে (মুসলিম পারিবারিক আইন অধ্যাদেশ, ধারা ৭)। স্ত্রী আপনাকে তালাক না দিয়েই আবার বিয়ে করলে সেটা দণ্ডবিধির ধারা ৪৯৪ অনুযায়ী অপরাধ, সাত বছর পর্যন্ত জেল ও জরিমানা হতে পারে।',
    },
    en: {
      title: 'When a wife leaves with someone else',
      understanding: 'This is a hard blow to take. Please do nothing in anger; if you hurt anyone, you will be the one in trouble.',
      meaning: 'The marriage continues until there is a divorce. To end it you must give the chairman written notice, and it takes effect after 90 days (Muslim Family Laws Ordinance, section 7). If your wife marries again without divorcing you, that is an offence under section 494 of the Penal Code, with up to seven years in prison and a fine.',
    },
    steps: [
      ['তিনি কোথায় জানা না থাকলে থানায় জিডি করুন; এতে পরে আপনার ওপর দোষ আসা ঠেকে।', 'If you do not know where she is, file a GD; it protects you from blame later.', ['police-44-gd'], 'police'],
      ['আগে খোঁজ নিন, তিনি আপনাকে তালাকের নোটিশ পাঠিয়েছেন কি না (ইউনিয়ন পরিষদ বা কাজি অফিস)।', 'First find out whether she has sent a divorce notice (Union Parishad or Kazi office).', ['mflo-8']],
      ['সংসার করতে চাইলে মধ্যস্থতার জন্য, আর শেষ করতে চাইলে নিয়মটা ঠিকমতো করতে ১৬৬৯৯-এ কথা বলুন।', 'Whether you want to reconcile or to end it properly, talk to 16699.', ['legalaid-16'], 'legalAid'],
      ['সন্তান থাকলে তার হেফাজত আর দেখা করার বিষয় পারিবারিক আদালত ঠিক করে দেয়।', 'If there are children, the Family Court decides custody and visits.', ['family-court-2023-5']],
    ],
    limit: ['তালাক দিলে দেনমোহর বাকি থাকলে তা দিতে হতে পারে।', 'If you divorce, any unpaid dower may still be due.'],
  },
  love_marriage: {
    issue: 'family_threat_after_marriage',
    lead: ['penal-506', 'penal-503'],
    bn: {
      title: 'নিজেরা বিয়ে করায় পরিবারের হুমকি',
      understanding: 'নিজেদের পছন্দে বিয়ে করে ভয়ে থাকার কথা নয়। দুজনেই বিয়ের বয়সী হলে আর বিয়ে ঠিকভাবে নিবন্ধিত হলে আপনাদের অবস্থান শক্ত।',
      meaning: 'পরিবারের লোক হলেও হুমকি দেওয়া দণ্ডবিধির ধারা ৫০৩ ও ৫০৬ অনুযায়ী অপরাধ: দুই বছর পর্যন্ত, মেরে ফেলার হুমকি হলে সাত বছর পর্যন্ত জেল। তাই ভয় দেখানো হলে আপনারা পুলিশের সাহায্য চাইতে পারেন।',
    },
    en: {
      title: 'Threats from family after marrying by choice',
      understanding: 'You should not have to live in fear for marrying by choice. If you are both of legal age and the marriage is registered, you are in a strong position.',
      meaning: 'Threats are an offence under sections 503 and 506 of the Penal Code even when they come from family: up to two years in prison, or up to seven for a threat to kill. So you can ask the police for help.',
    },
    steps: [
      ['এখনই বিপদ মনে হলে ৯৯৯-এ ফোন করুন, নিরাপদ জায়গায় থাকুন।', 'If you feel in danger now, call 999 and stay somewhere safe.', [], 'police'],
      ['কাবিননামা বা বিয়ের নিবন্ধন আর দুজনের জন্মসনদ/এনআইডির কপি হাতে রাখুন। আইনে মেয়ের বয়স ১৮ আর ছেলের ২১ হতে হয়; কম হলে আগে আইনজীবীর সঙ্গে কথা বলুন।', 'Keep the kabinnama or marriage registration and copies of both birth certificates or NIDs. The law requires the bride to be 18 and the groom 21; if either is younger, talk to a lawyer first.', ['child-marriage-2']],
      ['থানায় জিডি করুন: কে কী হুমকি দিয়েছে, আর আপনারা নিজের ইচ্ছায় বিয়ে করেছেন, দুটোই লিখুন।', 'File a GD stating who threatened what, and that you married of your own free will.', ['police-44-gd'], 'police'],
      ['পরিবার অপহরণের মামলা দিলে আদালতে মেয়ের নিজের কথাটাই সবচেয়ে গুরুত্বপূর্ণ। তারিখ এড়াবেন না, ১৬৬৯৯-এ আইনজীবী চান।', 'If the family files a kidnapping case, what the woman herself tells the court matters most. Do not miss dates; ask 16699 for a lawyer.', ['legalaid-16'], 'legalAid'],
    ],
    drafts: ['gd'],
  },
  child_marriage: {
    issue: 'child_marriage',
    lead: ['child-marriage-4', 'child-marriage-8'],
    bn: {
      title: 'বাল্যবিবাহ থামানো',
      understanding: 'আপনি খবরটা দিচ্ছেন মানে একটা মেয়ের জীবন বদলে দিচ্ছেন। এখনো বিয়ে না হয়ে থাকলে থামানো সম্ভব।',
      meaning: 'বাল্যবিবাহ নিরোধ আইনের ধারা ৪ অনুযায়ী লিখিত, মৌখিক বা যে কোনোভাবে খবর পেলে ইউএনও, নির্বাহী ম্যাজিস্ট্রেট, ওসি, মহিলা বিষয়ক কর্মকর্তা বা স্থানীয় জনপ্রতিনিধি বিয়েটা বন্ধ করতে পারেন। আর বাবা-মা বা অভিভাবক এমন বিয়ে দিলে ধারা ৮ অনুযায়ী ছয় মাস থেকে দুই বছর পর্যন্ত জেল, বা ৫০ হাজার টাকা পর্যন্ত জরিমানা, বা দুটোই হতে পারে।',
    },
    en: {
      title: 'Stopping a child marriage',
      understanding: 'By speaking up you may be changing a girl’s life. If the wedding has not happened yet, it can be stopped.',
      meaning: 'Under section 4 of the Child Marriage Restraint Act, once told in writing, by word or any other way, the UNO, an Executive Magistrate, the OC, the women affairs officer or a local representative can stop the marriage. Parents or guardians who arrange it face six months to two years in prison, a fine of up to 50,000 taka, or both (section 8).',
    },
    steps: [
      ['এখনই ১০৯ বা ৯৯৯-এ ফোন করুন: মেয়ের বয়স, ঠিকানা আর বিয়ের তারিখ বলুন। নিজের নাম গোপন রাখতে চাইলে বলুন।', 'Call 109 or 999 now with the girl’s age, the address and the wedding date. Say so if you want your name kept private.', [], 'women'],
      ['উপজেলা নির্বাহী কর্মকর্তা (ইউএনও) বা থানার ওসিকেও জানান; তাঁরা গিয়ে বিয়ে বন্ধ করতে পারেন।', 'Also tell the Upazila Nirbahi Officer (UNO) or the OC; they can go and stop it.', ['child-marriage-4'], 'police'],
      ['সময় থাকলে আদালত থেকেও বিয়েতে নিষেধাজ্ঞা আনা যায়।', 'If there is time, a court can also forbid the marriage.', ['child-marriage-5']],
      ['বয়সের প্রমাণ (জন্মসনদ, স্কুলের রেকর্ড) জোগাড় করতে পারলে কাজ সহজ হয়; স্কুলের শিক্ষককে সঙ্গে নিন।', 'Proof of age (birth certificate, school record) helps; ask her teacher to join you.', []],
    ],
  },
  parents_neglect: {
    issue: 'parents_maintenance',
    lead: ['parents-care-2013-3', 'parents-care-2013-5'],
    bn: {
      title: 'সন্তান বাবা-মাকে না দেখলে',
      understanding: 'সারা জীবন সন্তানকে বড় করে এই বয়সে এমন কষ্ট কারও পাওনা নয়। আইন বাবা-মায়ের পাশে আছে।',
      meaning: 'পিতা-মাতার ভরণপোষণ আইন, ২০১৩-এর ধারা ৩ অনুযায়ী প্রত্যেক সন্তান বাবা-মায়ের ভরণপোষণ দিতে বাধ্য, আর ইচ্ছার বিরুদ্ধে বৃদ্ধাশ্রমে বা আলাদা রাখতে পারে না। না মানলে ধারা ৫ অনুযায়ী এক লাখ টাকা পর্যন্ত জরিমানা, আর তা না দিলে তিন মাস পর্যন্ত জেল। পুত্রবধূ, জামাই বা অন্য আত্মীয় বাধা দিলে তাঁরও একই শাস্তি।',
    },
    en: {
      title: 'When children do not look after their parents',
      understanding: 'After a lifetime of raising children, nobody deserves this. The law stands with parents.',
      meaning: 'Section 3 of the Parents’ Maintenance Act 2013 makes every child responsible for maintaining their parents, and forbids sending them to an old-age home or elsewhere against their will. Breaking this brings a fine of up to 1 lakh taka under section 5, or up to three months in prison if it is not paid. A son- or daughter-in-law or other relative who obstructs faces the same penalty.',
    },
    steps: [
      ['খাবার, ওষুধ বা থাকার জায়গার জরুরি দরকার হলে, বা মারধর হলে ৯৯৯-এ ফোন করুন।', 'If food, medicine or shelter is urgent, or there is violence, call 999.', [], 'police'],
      ['ইউপি চেয়ারম্যান, মেম্বার বা কাউন্সিলরকে জানিয়ে সন্তানদের নিয়ে বসুন; আদালতও আপসের জন্য তাঁদের কাছে পাঠাতে পারে।', 'Tell the UP chairman, member or councillor and sit down with the children; the court can also send it to them for settlement.', ['parents-care-2013-8']],
      ['না মিটলে বাবা বা মা নিজে প্রথম শ্রেণির জুডিসিয়াল ম্যাজিস্ট্রেট আদালতে লিখিত অভিযোগ করবেন।', 'If it is not settled, the father or mother files a written complaint in the first-class Judicial Magistrate’s court.', ['parents-care-2013-7']],
      AID,
    ],
  },

  /* ---------- shop, work ---------- */
  overcharge: {
    issue: 'consumer_overcharging',
    lead: ['consumer-40'],
    bn: {
      title: 'নির্ধারিত দামের বেশি নেওয়া',
      understanding: 'মোড়কে লেখা দামের বেশি দিতে আপনি বাধ্য নন, টাকার অঙ্ক যত ছোটই হোক।',
      meaning: 'আইন বা বিধিতে নির্ধারিত দামের চেয়ে বেশি দামে পণ্য, ওষুধ বা সেবা বিক্রি করা ভোক্তা অধিকার সংরক্ষণ আইনের ধারা ৪০ অনুযায়ী অপরাধ: এক বছর পর্যন্ত জেল, বা ৫০ হাজার টাকা পর্যন্ত জরিমানা, বা দুটোই।',
    },
    en: {
      title: 'Charged more than the fixed price',
      understanding: 'You do not have to pay more than the printed price, however small the amount.',
      meaning: 'Selling goods, medicine or services above the price fixed by law or rules is an offence under section 40 of the Consumers’ Right Protection Act: up to one year in prison, a fine of up to 50,000 taka, or both.',
    },
    steps: [
      ['রসিদ নিন। না দিলে মোড়কের দাম, দোকানের নাম আর টাকা দেওয়ার ছবি বা ভিডিও রাখুন।', 'Get a receipt. If they refuse, keep a photo or video of the printed price, the shop’s name and the payment.', []],
      ['৩০ দিনের মধ্যে ভোক্তা অধিকার অধিদপ্তরে অভিযোগ করুন: হটলাইন ১৬১২১।', 'Complain to the Directorate of National Consumer Rights Protection within 30 days: hotline 16121.', ['consumer-60'], 'consumer'],
      ['অভিযোগ প্রমাণিত হয়ে জরিমানা আদায় হলে তার ২৫ শতাংশ আপনি পাবেন।', 'If the complaint is proved and the fine is collected, you get 25 percent of it.', ['consumer-76']],
    ],
    drafts: ['dncrp'],
  },
  bad_food: {
    issue: 'unsafe_restaurant_food',
    lead: ['consumer-53', 'food-safety-33'],
    bn: {
      title: 'খাবার খেয়ে অসুস্থ হওয়া',
      understanding: 'আগে চিকিৎসা নিন, বিশেষ করে শিশু বা বয়স্ক কেউ হলে। তারপর অভিযোগ করুন, তাতে অন্যরাও বাঁচবে।',
      meaning: 'সেবাদাতার অবহেলায় গ্রাহকের স্বাস্থ্যের ক্ষতি হলে ভোক্তা অধিকার আইনের ধারা ৫৩ অনুযায়ী তিন বছর পর্যন্ত জেল, বা দুই লাখ টাকা পর্যন্ত জরিমানা, বা দুটোই হতে পারে।',
    },
    en: {
      title: 'Made ill by, or served, bad food',
      understanding: 'Get treatment first, especially for a child or an older person. Then complain; it protects others too.',
      meaning: 'If a service provider’s carelessness harms a customer’s health, section 53 of the Consumers’ Right Protection Act allows up to three years in prison, a fine of up to 2 lakh taka, or both.',
    },
    steps: [
      ['ডাক্তারের কাগজ, খাবারের বিল আর খাবারের ছবি রাখুন; সম্ভব হলে একটু খাবার ফ্রিজে রেখে দিন।', 'Keep the doctor’s paper, the bill and photos of the food; if you can, keep a little of the food in a fridge.', []],
      ['৩০ দিনের মধ্যে ভোক্তা অধিদপ্তরে (১৬১২১) অভিযোগ করুন।', 'Complain to the consumer Directorate (16121) within 30 days.', ['consumer-60'], 'consumer'],
      ['নিরাপদ খাদ্য কর্তৃপক্ষকেও (১৬১৫৫) জানাতে পারেন; তারা রেস্টুরেন্ট পরিদর্শন করতে পারে।', 'You can also tell the Food Safety Authority (16155), which can inspect the restaurant.', []],
    ],
    drafts: ['dncrp'],
  },
  expired: {
    issue: 'consumer_expired_medicine',
    lead: ['consumer-51'],
    bn: {
      title: 'মেয়াদ শেষ হওয়া পণ্য বা ওষুধ',
      understanding: 'মেয়াদোত্তীর্ণ জিনিসটা আর খাবেন বা ব্যবহার করবেন না, তবে প্রমাণ হিসেবে রেখে দিন। ৩০ দিনের মধ্যে ভোক্তা অধিকার দপ্তরে অভিযোগ করলে বিক্রেতার এক বছর পর্যন্ত জেল বা ৫০ হাজার টাকা পর্যন্ত জরিমানা হতে পারে, আর আদায় করা জরিমানার ২৫ শতাংশ আপনি পাবেন।',
      meaning: 'মেয়াদ শেষ হওয়া পণ্য বা ওষুধ বিক্রি করা ভোক্তা অধিকার সংরক্ষণ আইনের ধারা ৫১ অনুযায়ী অপরাধ: এক বছর পর্যন্ত জেল, বা ৫০ হাজার টাকা পর্যন্ত জরিমানা, বা দুটোই।',
    },
    en: {
      title: 'Expired goods or medicine',
      understanding: 'Do not eat or use the expired item, but keep it as proof. Filing a complaint with the consumer Directorate within 30 days can bring up to one year in prison or a fine of up to 50,000 taka for the seller, and you get 25 percent of the fine collected.',
      meaning: 'Selling expired goods or medicine is an offence under section 51 of the Consumers’ Right Protection Act: up to one year in prison, a fine of up to 50,000 taka, or both.',
    },
    steps: [
      ['খেয়ে ফেলে থাকলে আর শরীর খারাপ লাগলে দেরি না করে ডাক্তার দেখান।', 'If you already took it and feel unwell, see a doctor without delay.', []],
      ['মোড়কসহ পণ্য, মেয়াদের তারিখের ছবি আর রসিদ রেখে দিন।', 'Keep the product with its packet, a photo of the expiry date, and the receipt.', []],
      ['৩০ দিনের মধ্যে ভোক্তা অধিদপ্তরে অভিযোগ করুন (১৬১২১)। প্রমাণিত হলে আদায় করা জরিমানার ২৫ শতাংশ আপনি পাবেন।', 'Complain to the consumer Directorate (16121) within 30 days. If it is proved, you get 25 percent of the fine collected.', ['consumer-60', 'consumer-76'], 'consumer'],
    ],
    drafts: ['dncrp'],
  },
  maternity: {
    issue: 'maternity_benefit',
    lead: ['labour-46'],
    bn: {
      title: 'মাতৃত্বকালীন ছুটি ও সুবিধা',
      understanding: 'সন্তান আসার সময়টায় চাকরি নিয়ে ভয়ে থাকার কথা নয়। বেসরকারি চাকরিতে আপনার ছুটি ও মজুরি আইনে ঠিক করা আছে।',
      meaning: 'শ্রম আইনের ধারা ৪৬ অনুযায়ী প্রসবের আগে ৬০ দিন আর পরে ৬০ দিন, মোট ১২০ দিনের মজুরিসহ মাতৃত্বকালীন সুবিধা পাওয়া যায়। শর্ত দুটো: প্রসবের আগে ওই মালিকের কাছে অন্তত ছয় মাস কাজ করতে হবে, আর প্রসবের সময় দুই বা তার বেশি সন্তান জীবিত থাকলে এই সুবিধা মেলে না।',
    },
    en: {
      title: 'Maternity leave and benefit',
      understanding: 'You should not have to fear for your job when a baby is coming. In private employment, the law fixes your leave and pay.',
      meaning: 'Section 46 of the Labour Act gives paid maternity benefit for 60 days before and 60 days after delivery, 120 days in all. Two conditions: you must have worked for that employer for at least six months before delivery, and the benefit is not payable if you already have two or more living children.',
    },
    steps: [
      ['ডাক্তারের দেওয়া সম্ভাব্য প্রসবের তারিখসহ মালিককে লিখিত নোটিশ দিন, কপি রাখুন।', 'Give your employer written notice with the expected date from your doctor, and keep a copy.', []],
      ['প্রসবের আগের ছয় মাস বা পরের ৬০ দিনের মধ্যে যথেষ্ট কারণ ছাড়া চাকরি থেকে বাদ দিলেও এই সুবিধা আপনার পাওনা থাকে (ধারা ৫০)।', 'If you are dismissed without sufficient cause within six months before or 60 days after delivery, the benefit is still owed to you (section 50).', ['labour-50']],
      ['ছুটি বা টাকা না দিলে শ্রম হেল্পলাইন ১৬৩৫৭-এ ফোন করুন বা কলকারখানা পরিদর্শন অধিদপ্তরে অভিযোগ দিন।', 'If leave or pay is refused, call the labour helpline 16357 or complain to the Department of Inspection (DIFE).', ['labour-46'], 'labour'],
      AID,
    ],
    limit: ['সরকারি চাকরি আর ইপিজেডে নিয়ম আলাদা।', 'Government jobs and EPZ factories follow different rules.'],
    drafts: ['dife'],
  },
};
