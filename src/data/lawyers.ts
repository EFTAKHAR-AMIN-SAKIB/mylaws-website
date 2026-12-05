/**
 * Lawyer directory types and matching helpers. The directory itself (LAWYERS) is empty: see the note there.
 */

export type CourtLevel = 'district' | 'high_court' | 'appellate';

export type LegalDomain = 'work' | 'gd' | 'consumer' | 'property' | 'family' | 'rights';

export interface LawyerProfile {
  id: string;
  nameBn: string;
  nameEn: string;
  titleBn: string;
  titleEn: string;
  barCouncilId: string;
  barAssociationBn: string;
  barAssociationEn: string;
  courtLevel: CourtLevel;
  division: string;
  district: string;
  chamberAddressBn: string;
  chamberAddressEn: string;
  phone: string;
  email?: string;
  experienceYears: number;
  specializations: LegalDomain[];
  isLegalAidPanel: boolean;
  verified: boolean;
  enrollmentYear: number;
  visitingHoursBn?: string;
  visitingHoursEn?: string;
  sourceUrl?: string;
}

export const DIVISIONS = [
  'Dhaka',
  'Chattogram',
  'Sylhet',
  'Rajshahi',
  'Khulna',
  'Barishal',
  'Rangpur',
  'Mymensingh',
] as const;

export type DivisionName = (typeof DIVISIONS)[number];

export const DISTRICTS_BY_DIVISION: Record<DivisionName, string[]> = {
  Dhaka: [
    'Dhaka',
    'Gazipur',
    'Narayanganj',
    'Narsingdi',
    'Tangail',
    'Faridpur',
    'Manikganj',
    'Munshiganj',
    'Madaripur',
    'Gopalganj',
    'Rajbari',
    'Shariatpur',
    'Kishoreganj',
  ],
  Chattogram: [
    'Chattogram',
    'Cox\'s Bazar',
    'Cumilla',
    'Brahmanbaria',
    'Noakhali',
    'Feni',
    'Chandpur',
    'Lakshmipur',
    'Rangamati',
    'Khagrachhari',
    'Bandarban',
  ],
  Sylhet: ['Sylhet', 'Moulvibazar', 'Habiganj', 'Sunamganj'],
  Rajshahi: [
    'Rajshahi',
    'Bogura',
    'Pabna',
    'Sirajganj',
    'Naogaon',
    'Natore',
    'Chapainawabganj',
    'Joypurhat',
  ],
  Khulna: [
    'Khulna',
    'Jashore',
    'Kushtia',
    'Satkhira',
    'Bagerhat',
    'Jhenaidah',
    'Chuadanga',
    'Magura',
    'Meherpur',
    'Narail',
  ],
  Barishal: ['Barishal', 'Bhola', 'Patuakhali', 'Pirojpur', 'Barguna', 'Jhalokathi'],
  Rangpur: [
    'Rangpur',
    'Dinajpur',
    'Gaibandha',
    'Kurigram',
    'Lalmonirhat',
    'Nilphamari',
    'Panchagarh',
    'Thakurgaon',
  ],
  Mymensingh: ['Mymensingh', 'Jamalpur', 'Netrokona', 'Sherpur'],
};

export const ALL_DISTRICTS: string[] = Object.values(DISTRICTS_BY_DIVISION)
  .flat()
  .sort((a, b) => a.localeCompare(b));

export const DOMAIN_META: Record<
  LegalDomain,
  {
    labelBn: string;
    labelEn: string;
    badgeColor: string;
  }
> = {
  work: {
    labelBn: 'শ্রম ও বকেয়া বেতন',
    labelEn: 'Labour & Wages',
    badgeColor: 'bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/20',
  },
  gd: {
    labelBn: 'হুমকি ও ফৌজদারি (GD/জামিন)',
    labelEn: 'Criminal & GD/Bail',
    badgeColor: 'bg-red-500/10 text-red-800 dark:text-red-300 border-red-500/20',
  },
  consumer: {
    labelBn: 'ভোক্তা অধিকার ও প্রতারণা',
    labelEn: 'Consumer Fraud',
    badgeColor: 'bg-blue-500/10 text-blue-800 dark:text-blue-300 border-blue-500/20',
  },
  property: {
    labelBn: 'জমি কেনাবেচা ও খতিয়ান',
    labelEn: 'Land & Property',
    badgeColor: 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border-emerald-500/20',
  },
  family: {
    labelBn: 'পারিবারিক অধিকার ও দেনমোহর',
    labelEn: 'Family & Dower',
    badgeColor: 'bg-purple-500/10 text-purple-800 dark:text-purple-300 border-purple-500/20',
  },
  rights: {
    labelBn: 'মৌলিক অধিকার ও সরকারি লিগ্যাল এইড',
    labelEn: 'Rights & Legal Aid',
    badgeColor: 'bg-stone-500/10 text-stone-800 dark:text-stone-300 border-stone-500/20',
  },
};

export const COURT_LEVEL_META: Record<
  CourtLevel,
  {
    labelBn: string;
    labelEn: string;
    shortBn: string;
    shortEn: string;
  }
> = {
  district: {
    labelBn: 'জেলা ও দায়রা জজ আদালত',
    labelEn: 'District & Sessions Judge Court',
    shortBn: 'জেলা জজ কোর্ট',
    shortEn: 'District Court',
  },
  high_court: {
    labelBn: 'বাংলাদেশ সুপ্রিম কোর্ট (হাইকোর্ট বিভাগ)',
    labelEn: 'Supreme Court of Bangladesh (High Court Division)',
    shortBn: 'হাইকোর্ট বিভাগ',
    shortEn: 'High Court',
  },
  appellate: {
    labelBn: 'বাংলাদেশ সুপ্রিম কোর্ট (আপিল বিভাগ)',
    labelEn: 'Supreme Court of Bangladesh (Appellate Division)',
    shortBn: 'আপিল বিভাগ',
    shortEn: 'Appellate Division',
  },
};

/**
 * Empty on purpose. The earlier list could not be verified: 25 hand-written entries had made-up phone
 * numbers, and 105 entries copied from a public directory carried invented chamber numbers, visiting hours
 * and legal-aid-panel flags, all labelled "verified". A wrong listing sends people with a legal problem to
 * the wrong person, so MyLaws lists no individual lawyers and points to legal aid instead
 * (src/data/legalHelp.ts, /lawyers). Add an entry only with a checked source for every field.
 */
export const LAWYERS: LawyerProfile[] = [];

export function filterLawyers(
  filtersOrLawyers:
    | LawyerProfile[]
    | {
        query?: string;
        division?: string;
        district?: string;
        specialization?: LegalDomain | 'all' | string;
        courtLevel?: CourtLevel | 'all' | string;
        legalAidOnly?: boolean;
      },
  maybeFilters?: {
    query?: string;
    division?: string;
    district?: string;
    specialization?: LegalDomain | 'all' | string;
    courtLevel?: CourtLevel | 'all' | string;
    legalAidOnly?: boolean;
  }
): LawyerProfile[] {
  let list: LawyerProfile[] = LAWYERS;
  let filters: {
    query?: string;
    division?: string;
    district?: string;
    specialization?: LegalDomain | 'all' | string;
    courtLevel?: CourtLevel | 'all' | string;
    legalAidOnly?: boolean;
  } = {};

  if (Array.isArray(filtersOrLawyers)) {
    list = filtersOrLawyers;
    filters = maybeFilters || {};
  } else {
    list = LAWYERS;
    filters = filtersOrLawyers || {};
  }

  return list.filter((lawyer) => {
    // 1. Text Query Search (Name, Bar ID, Chamber, Phone)
    if (filters.query && filters.query.trim()) {
      const q = filters.query.trim().toLowerCase();
      const matchNameEn = lawyer.nameEn.toLowerCase().includes(q);
      const matchNameBn = lawyer.nameBn.includes(q);
      const matchBarId = lawyer.barCouncilId.toLowerCase().includes(q);
      const matchChamberEn = lawyer.chamberAddressEn.toLowerCase().includes(q);
      const matchChamberBn = lawyer.chamberAddressBn.includes(q);
      const matchDistrict = lawyer.district.toLowerCase().includes(q);
      const matchPhone = lawyer.phone.replace(/[^0-9]/g, '').includes(q.replace(/[^0-9]/g, ''));

      if (
        !matchNameEn &&
        !matchNameBn &&
        !matchBarId &&
        !matchChamberEn &&
        !matchChamberBn &&
        !matchDistrict &&
        !matchPhone
      ) {
        return false;
      }
    }

    // 2. Division filter
    if (filters.division && filters.division !== 'all' && lawyer.division !== filters.division) {
      return false;
    }

    // 3. District filter
    if (filters.district && filters.district !== 'all' && lawyer.district !== filters.district) {
      return false;
    }

    // 4. Specialization / Domain filter
    if (
      filters.specialization &&
      filters.specialization !== 'all' &&
      !lawyer.specializations.includes(filters.specialization as LegalDomain)
    ) {
      return false;
    }

    // 5. Court level filter
    if (filters.courtLevel && filters.courtLevel !== 'all' && lawyer.courtLevel !== filters.courtLevel) {
      return false;
    }

    // 6. Free Legal Aid panel filter
    if (filters.legalAidOnly && !lawyer.isLegalAidPanel) {
      return false;
    }

    return true;
  });
}

export interface LawyerMatchOptions {
  domain: LegalDomain;
  district?: string;
  division?: string;
  legalAidOnly?: boolean;
  courtLevel?: CourtLevel;
  limit?: number;
}

/**
 * Intelligent Multi-Dimensional Lawyer Matching & Ranking Engine
 * Ranks advocates by:
 * 1. Exact District Match (+120 pts)
 * 2. Same Division Match (+50 pts)
 * 3. Domain Specialization (+60 pts)
 * 4. Free Legal Aid Panel Priority (+80 pts if requested)
 * 5. Court Tier Preference (+30 pts)
 * 6. Experience & Verification
 */
export function rankLawyersForContext(options: LawyerMatchOptions): LawyerProfile[] {
  const { domain, district, division, legalAidOnly, courtLevel, limit = 2 } = options;

  const scored = LAWYERS.map((lawyer) => {
    let score = 0;

    // 1. District Match
    if (district && lawyer.district.toLowerCase() === district.toLowerCase()) {
      score += 120;
    } else if (division && lawyer.division.toLowerCase() === division.toLowerCase()) {
      score += 50;
    }

    // 2. Domain Specialization Match
    if (lawyer.specializations.includes(domain)) {
      score += 60;
    }

    // 3. Free Legal Aid Need
    if (legalAidOnly) {
      if (lawyer.isLegalAidPanel) score += 80;
      else score -= 40;
    } else if (lawyer.isLegalAidPanel) {
      score += 10;
    }

    // 4. Court Level Preference
    if (courtLevel && lawyer.courtLevel === courtLevel) {
      score += 30;
    }

    // 5. Seniority & Verification
    score += Math.min(lawyer.experienceYears, 25);
    if (lawyer.verified) score += 15;

    return { lawyer, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.lawyer);
}
