/**
 * Legal help routes shown on /lawyers and in answers. MyLaws lists no individual lawyers (it cannot check
 * an advocate's enrolment, chamber or phone number); it points to the national legal aid helpline and the
 * district legal aid offices set up by the Legal Aid Services Act, 2000.
 */

// url: the provision's official bdlaws page, as in src/data/corpus/provisions.json (checked by tests/legal_help.test.ts).
export const LAW_LINKS: { id: string; url: string; bn: string; en: string }[] = [
  { id: 'legalaid-9', url: 'https://bdlaws.minlaw.gov.bd/act-834/section-32497.html', bn: 'জেলা লিগ্যাল এইড কমিটির কাজ (ধারা ৯)', en: 'What the District Legal Aid Committee does (s. 9)' },
  { id: 'legalaid-16', url: 'https://bdlaws.minlaw.gov.bd/act-834/section-32504.html', bn: 'কীভাবে আবেদন করবেন (ধারা ১৬)', en: 'How to apply (s. 16)' },
  { id: 'legalaid-20', url: 'https://bdlaws.minlaw.gov.bd/act-834/section-32508.html', bn: 'কারা সরকারি আইনি সহায়তা পান (ধারা ২০)', en: 'Who can get legal aid (s. 20)' },
  { id: 'legalaid-21b', url: 'https://bdlaws.minlaw.gov.bd/act-834/section-54928.html', bn: 'মামলার আগে মধ্যস্থতা (ধারা ২১খ)', en: 'Mediation before a case (s. 21B)' },
];
