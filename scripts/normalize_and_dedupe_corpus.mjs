import fs from 'fs';
import path from 'path';

const workspaceDir = process.cwd();
const actsPath = path.join(workspaceDir, 'src/data/corpus/acts.json');
const provisionsPath = path.join(workspaceDir, 'src/data/corpus/provisions.json');

const acts = JSON.parse(fs.readFileSync(actsPath, 'utf8'));
const provisions = JSON.parse(fs.readFileSync(provisionsPath, 'utf8'));

// 1. Fix verified broken officialUrls in acts.json
const urlFixes = {
  act_ict_2006: 'https://bdlaws.minlaw.gov.bd/act-950.html',
  act_epz_labour_2019: 'https://bdlaws.minlaw.gov.bd/act-1285.html',
  act_torture_prevention_2013: 'https://bdlaws.minlaw.gov.bd/act-1133.html',
  act_cyber_security_2023: 'https://bdlaws.minlaw.gov.bd/act-1457.html',
  act_cyber_protection_2026: 'https://bdlaws.minlaw.gov.bd/act-1538.html',
};

let fixedUrls = 0;
for (const act of acts) {
  if (urlFixes[act.id] && act.officialUrl !== urlFixes[act.id]) {
    act.officialUrl = urlFixes[act.id];
    fixedUrls++;
  }
  if (act.id === 'act_cyber_protection_2026') {
    act.name.en = 'Cyber Protection Ordinance, 2025 (Active Cyber Protection Framework)';
    act.name.bn = 'সাইবার সুরক্ষা অধ্যাদেশ, ২০২৫ (সক্রিয় সাইবার সুরক্ষা আইন)';
    act.actNumber = 'Ordinance XXI of 2025';
    act.year = 2025;
  }
  // Normalize any legacy 'crime' category in acts.json to 'threats'
  if (Array.isArray(act.categories)) {
    act.categories = [...new Set(act.categories.map((c) => (c === 'crime' ? 'threats' : c)))];
  }
}

// Register Tier 1 new Acts if missing
const newActs = [
  {
    id: 'act_ni_1881',
    name: {
      en: 'The Negotiable Instruments Act, 1881',
      bn: 'হস্তান্তরযোগ্য দলিল আইন, ১৮৮১ (চেক ডিজঅনার)',
    },
    actNumber: 'Act XXVI of 1881',
    year: 1881,
    categories: ['consumer', 'threats'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-46.html',
    legalStatus: 'active',
    notes: {
      en: 'Governs promissory notes, bills of exchange, and cheques; Section 138 criminalizes cheque dishonour for insufficient funds after statutory notice.',
      bn: 'ব্যাংক চেক, প্রমিসরি নোট ও বিল অব এক্সচেঞ্জ সংক্রান্ত আইন; ধারা ১৩৮ অনুযায়ী অ্যাকাউন্টে পর্যাপ্ত টাকা না থাকায় চেক ডিজঅনার হলে আইনি নোটিশ ও ফৌজদারি মামলার বিধান রয়েছে।',
    },
  },
  {
    id: 'act_road_transport_2018',
    name: {
      en: 'Road Transport Act, 2018',
      bn: 'সড়ক পরিবহণ আইন, ২০১৮',
    },
    actNumber: 'Act XLVII of 2018',
    year: 2018,
    categories: ['threats', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1262.html',
    legalStatus: 'active',
    notes: {
      en: 'Regulates road safety, driving licenses, traffic offenses, accident liability, and victim financial assistance fund.',
      bn: 'সড়ক নিরাপত্তা, ড্রাইভিং লাইসেন্স, ট্রাফিক অপরাধ, সড়ক দুর্ঘটনার দায় ও ক্ষতিপূরণ তহবিল সংক্রান্ত আইন।',
    },
  },
];

for (const na of newActs) {
  if (!acts.some((a) => a.id === na.id)) {
    acts.push(na);
    console.log(`Registered new Act: ${na.id}`);
  }
}

fs.writeFileSync(actsPath, JSON.stringify(acts, null, 2), 'utf8');
console.log(`Fixed ${fixedUrls} Act URLs. Total Acts: ${acts.length}`);

// 2. Replace bare collision-prone section keywords ("ধারা ৮", "section 8") with act-qualified ones
const BARE_SECTION_KW = /^(?:ধারা|section|sec\.?|article|অনুচ্ছেদ)\s*([০-৯\d]+(?:\([০-৯\d]+\))?)$/i;

const actShortNames = {
  act_acquisition_2017: { en: 'acquisition act', bn: 'অধিগ্রহণ আইন' },
  act_arms_1878: { en: 'arms act', bn: 'অস্ত্র আইন' },
  act_blast_guidelines_2016: { en: 'blast guidelines', bn: 'ব্লাস্ট নির্দেশনা' },
  act_bsti_2018: { en: 'bsti act', bn: 'বিএসটিআই আইন' },
  act_btrc_directives: { en: 'btrc directive', bn: 'বিটিআরসি নির্দেশনা' },
  act_child_marriage_2017: { en: 'child marriage act', bn: 'বাল্যবিবাহ আইন' },
  act_children_2013: { en: 'children act', bn: 'শিশু আইন' },
  act_constitution_1972: { en: 'constitution article', bn: 'সংবিধান অনুচ্ছেদ' },
  act_consumer_2009: { en: 'consumer act', bn: 'ভোক্তা অধিকার আইন' },
  act_copyright_2023: { en: 'copyright act', bn: 'কপিরাইট আইন' },
  act_crpc_1898: { en: 'crpc', bn: 'ফৌজদারি কার্যবিধি' },
  act_cyber_protection_2026: { en: 'cyber protection', bn: 'সাইবার সুরক্ষা' },
  act_cyber_security_2023: { en: 'cyber security 2023', bn: 'সাইবার নিরাপত্তা ২০২৩' },
  act_digital_commerce_2021: { en: 'digital commerce', bn: 'ডিজিটাল কমার্স' },
  act_dmma_1939: { en: 'muslim marriage dissolution', bn: 'মুসলিম বিবাহ বিচ্ছেদ আইন' },
  act_domestic_violence_2010: { en: 'domestic violence act', bn: 'পারিবারিক সহিংসতা আইন' },
  act_dowry_2018: { en: 'dowry act', bn: 'যৌতুক নিরোধ আইন' },
  act_drugs_control_1982: { en: 'drugs control', bn: 'ঔষধ নিয়ন্ত্রণ' },
  act_epz_labour_2019: { en: 'epz labour act', bn: 'ইপিজেড শ্রম আইন' },
  act_essential_commodities_1957: { en: 'essential commodities', bn: 'অত্যাবশ্যকীয় পণ্য' },
  act_family_courts_2023: { en: 'family court act', bn: 'পারিবারিক আদালত আইন' },
  act_food_safety_2013: { en: 'food safety act', bn: 'নিরাপদ খাদ্য আইন' },
  act_guardians_1890: { en: 'guardians act', bn: 'অভিভাবক আইন' },
  act_ict_2006: { en: 'ict act', bn: 'তথ্য প্রযুক্তি আইন' },
  act_labour_2006: { en: 'labour act', bn: 'শ্রম আইন' },
  act_labour_rules_2015: { en: 'labour rules', bn: 'শ্রম বিধিমালা' },
  act_land_crime_2023: { en: 'land crime act', bn: 'ভূমি অপরাধ আইন' },
  act_legal_aid_2000: { en: 'legal aid act', bn: 'আইনগত সহায়তা আইন' },
  act_mflo_1961: { en: 'mflo', bn: 'মুসলিম পারিবারিক আইন' },
  act_minimum_wage_rmg_2023: { en: 'rmg minimum wage', bn: 'পোশাক খাত মজুরি' },
  act_narcotics_2018: { en: 'narcotics act', bn: 'মাদকদ্রব্য নিয়ন্ত্রণ আইন' },
  act_nari_o_shishu_2000: { en: 'nari o shishu', bn: 'নারী ও শিশু নির্যাতন আইন' },
  act_parents_care_2013: { en: 'parents care act', bn: 'পিতা-মাতার ভরণপোষণ আইন' },
  act_partition_1893: { en: 'partition act', bn: 'বাটোয়ারা আইন' },
  act_penal_code_1860: { en: 'penal code', bn: 'দণ্ডবিধি' },
  act_police_1861: { en: 'police act', bn: 'পুলিশ আইন' },
  act_pornography_2012: { en: 'pornography act', bn: 'পর্নোগ্রাফি আইন' },
  act_premises_rent_1991: { en: 'premises rent act', bn: 'বাড়িভাড়া নিয়ন্ত্রণ আইন' },
  act_property_transfer_1882: { en: 'transfer of property', bn: 'সম্পত্তি হস্তান্তর আইন' },
  act_real_estate_2010: { en: 'real estate act', bn: 'রিয়েল এস্টেট আইন' },
  act_registration_1908: { en: 'registration act', bn: 'রেজিস্ট্রেশন আইন' },
  act_rti_2009: { en: 'rti act', bn: 'তথ্য অধিকার আইন' },
  act_sat_1950: { en: 'sat act', bn: 'রাষ্ট্রীয় অধিগ্রহণ আইন' },
  act_special_marriage_1872: { en: 'special marriage', bn: 'বিশেষ বিবাহ আইন' },
  act_specific_relief_1877: { en: 'specific relief act', bn: 'নির্দিষ্ট প্রতিকার আইন' },
  act_succession_1925: { en: 'succession act', bn: 'উত্তরাধিকার আইন' },
  act_telecom_2001: { en: 'telecom act', bn: 'টেলিযোগাযোগ আইন' },
  act_torture_prevention_2013: { en: 'torture prevention', bn: 'হেফাজতে নির্যাতন আইন' },
  act_whistleblower_2011: { en: 'whistleblower act', bn: 'তথ্য প্রকাশ সুরক্ষা আইন' },
};

let replacedKws = 0;
for (const p of provisions) {
  const short = actShortNames[p.actId] || { en: p.actId, bn: p.actId };
  const newKws = [];
  for (const kw of p.keywords || []) {
    const trimmed = String(kw).trim();
    const m = trimmed.match(BARE_SECTION_KW);
    if (m) {
      const secNum = m[1];
      const isBn = /[\u0980-\u09ff]/.test(trimmed);
      newKws.push(isBn ? `${short.bn} ধারা ${secNum}` : `${short.en} ${secNum}`);
      replacedKws++;
    } else {
      newKws.push(trimmed);
    }
  }
  p.keywords = [...new Set(newKws)];

  // Disambiguation group annotations for well-known collision families
  if (p.actId === 'act_cyber_security_2023' || p.actId === 'act_cyber_protection_2026') {
    p.disambiguationGroup = 'cyber_speech_transition';
  } else if (p.id === 'land-crime-8' || p.id === 'sra-8' || p.id === 'sra-9' || p.id === 'land-crime-13') {
    p.disambiguationGroup = 'land_possession_vs_topsoil';
  } else if (p.actId === 'act_labour_2006' || p.actId === 'act_epz_labour_2019') {
    p.disambiguationGroup = 'labour_private_vs_epz';
  } else if (p.id === 'constitution-33' || p.id === 'crpc-54' || p.id === 'crpc-61' || p.id === 'blast-guidelines-arrest-54') {
    p.disambiguationGroup = 'arrest_constitutional_vs_crpc';
  }
}

fs.writeFileSync(provisionsPath, JSON.stringify(provisions, null, 2), 'utf8');
console.log(`Replaced ${replacedKws} bare generic section keywords with act-qualified tags.`);
