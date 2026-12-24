import type { AndroidReleaseManifest, PackState } from '@/types/contracts';
import corpusVersion from './corpus/version.json';
import { CORPUS } from './corpusStats';

export const legalPackManifest: PackState = {
  id: `bd-release-${corpusVersion.corpusVersion}`,
  modelVersion: 'deterministic-statutory-v2',
  // Always the compiled corpus version (src/data/corpus/version.json), never a hand-typed copy.
  legalVersion: corpusVersion.corpusVersion,
  indexVersion: 'fts-bm25-v3',
  templateVersion: 'templates-v2',
  status: 'ready',
  compatible: true,
  coverage: [
    CORPUS.provisionsEn + ' statutory & Supreme Court provisions across 7 core categories from ' + CORPUS.actsEn + ' Bangladesh statutes',
    'Threats & Criminal Reforms (Tier 14): CrPC 2026 Amendment (act-1640: arrest memo, 24h family/12h lawyer access s.46A, digital arrest boards ss.46B–C, medical exam s.46E, necessity-based s.54/54A, 15d remand medical exam s.167(2A), shown-arrest hearing s.167A, interim discharge s.173A, 60-wd investigation s.173B), Nari o Shishu 2026 (s.24A/26A/32B), Narcotics 2026 (s.36A/39), Acid Crime 2002, Speedy Trial Acts 2002 (act-888 & act-896), Anti-Terrorism 2009/2026, Mobile Court 2009 (2-yr cap), Special Powers 1974, Explosive Substances 1908, Fire Prevention 2003 & Food Hoarding 2023',
    'Digital Expansion (Tier 13): Consolidated Telecom Regulation Act 2001/2026 (act-1680: Online Complaint s.59A, AI voice cloning s.70(3), SIM/device surveillance s.71(2), CDR protection s.72A, s.66A, bail s.77, lawful interception safeguards ss.97A–97B), ICT Act 2006 e-contracts & digital signatures (ss.5–9, 13–17, 64–65, Cyber Tribunal s.68, safe harbor s.79; repealed ss.54/56/57 flagged), Cyber Protection Act 2026 procedure/blocking/search/bail (ss.8, 19, 23, 26, 31–46), & BTRC 10-SIM limit + NEIR (*16161#/16002)',
    'Land Reforms 2023 (60 bigha, benami ban, tebhaga/borga), Agricultural Land Protection 2026, Enforced Disappearance 2026, Human Trafficking 2026, BMDC 2010 & Clinics 1982, Tobacco 2026 (100m buffer), Labour WPPF 5% (80:10:10) & Trade Union 196A, and 2009 Supreme Court Sexual Harassment Guidelines',
    'Prevention of Gambling Act 2026 (online betting/ads/wallet freeze), Personal Data Protection Act 2026 (consent, erasure, breach, fines), Customs Act 2023 (baggage/DM detention/appeals), Money Laundering Act 2012 & FERA 1947 (BFIU freeze, hundi), Cooperative Societies Act 2001 & DMP Ordinance 1976',
    'Legal Aid Services Act 2000 (mandatory pre-case mediation s.21B & enforceable decree settlement s.21C), NI Act 2026 (s.141 Joint Sessions trial), Nari o Shishu s.9B, Stamp Act 1899, Court-Fees Act 1870, Easements Act 1882 (landlocked right of way & 20-yr prescription), SAT 1950 (7-yr khaikhalashi & diluvion) & CPC/CrPC revision/execution',
    'Cyber Protection Act 2026 (replacing repealed 2025 Ordinance), Pourashava Act 2009, Public Service Act 2018 (retirement 59/60, arrest s.41, pensions), Partnership Act 1932 (s.69 unregistered suit bar) & NHRC Act 2026 (interim orders, 3m magistrate recovery)',
    'Union Parishad & City Corporation Acts 2009 (Citizen Charters, holding tax & clinic reg), VAT & SD Act 2012 (BIN, Mushak-6.3, 3-month refunds), Bank Company Act 1991 (Nominees, 10-yr unclaimed deposits, Willful Defaulters), Deposit Protection Act 2026 (2 lakh BDT, 7-day payout), Insurance Act 2010 (+5% penalty interest >90d, 2-yr incontestability) & Labour (Amendment) Act 2026 (120d maternity, 13d festival holidays, 12m wage/PF claims)',
    'Income Tax Act 2023 (Finance Act 2026 consolidated), Companies Act 1994 (incl. OPC s.392B), Arbitration Act 2001, Building Construction Act 1952 (BNBC), NID Act 2010 (EC), Passport Order 1973, Shariat Act 1937, Muslim Marriage Reg 1974, Transfer of Property Act usufruct gifts (s.122A–B) & Disability Rights Act 2013',
    'Complete Constitution of Bangladesh 1972 (All 153 active Articles across Parts I–XI: Fundamental Rights, State Principles, Judiciary, Parliament, Elections, Emergency)',
    'Drugs & Cosmetics Act 2023, Overseas Employment & Migrants Act 2013, Artha Rin Adalat Ain 2003, Microcredit Regulatory Authority Act 2006, Village Courts Act 2006 (3 lakh BDT) & Administrative Tribunals Act 1980',
    'Evidence Act 1872 (Police confession bars s.24–26, 2022 Digital Evidence s.45A/65A/65B/85A), CPC 1908 (Jurisdiction, Res Judicata, Govt Notice s.80, Mediation s.89A, Revision s.115), Environment Conservation Act 1995 & ACC Act 2004',
    'Labour Act 2006, EPZ Labour Act 2019, Labour Rules 2015 & RMG Minimum Wages (Wages, retrenchment, maternity, working hours)',
    'The Penal Code 1860, CrPC 1898, Nari o Shishu Act 2000, Torture Prevention 2013, Road Transport 2018 & Police Act 1861',
    'Cyber Protection Act 2026, Pornography Control Act 2012, Copyright Act 2023, ICT Act 2006 (e-contracts/digital signatures) & BTRC Directives (10-SIM cap, NEIR, *16001#, DND)',
    'Consumers’ Right Protection Act 2009, NI Act 1881 (Cheque Dishonour), Contract Act 1872, Food Safety 2013, BSTI 2018 & E-commerce 2021',
    'Land Crime Act 2023, SAT Act 1950 (Mutation & Pre-emption), Power of Attorney 2012, Registration 1908, SRA 1877, Rent Control 1991 & Real Estate 2010',
    'Family Courts 2023, MFLO 1961, Hindu Marriage 2012 & Property 1937, Christian Marriage 1872, Divorce 1869, Birth & Death 2004, RTI 2009 & Limitation 1908'
  ],
  // Size of public/packs/mylaws_corpus_latest.json (checked within 10% by tests/api.test.ts).
  sizeBytes: 11373361,
  freeBytesRequired: 25000000,
  completedBytes: 11373361,
  error: null,
};

/**
 * The APK offered on /download. Built with the release upload keystore and distributed as a direct
 * download from GitHub Releases (tag release-1.2.4) ahead of the Play Store release.
 * The file is a GitHub Release asset, not part of the Vercel build, so a Git-triggered deployment
 * serves the same download as a CLI one. fileSizeBytes and sha256Checksum are checked against the
 * local build in release/<file> by tests/audit_regression.test.ts when it is present, and against
 * the downloaded asset by scripts/smoke_deployment.mjs.
 */
export const androidReleaseManifest: AndroidReleaseManifest = {
  version: '1.2.4',
  versionCode: 8,
  releaseDate: '2026-12-24',
  status: 'available',
  signing: 'release',
  distribution: 'direct_download_preview',
  apkUrl: 'https://github.com/EFTAKHAR-AMIN-SAKIB/mylaws-website/releases/download/release-1.2.4/MyLaws-1.2.4-release.apk',
  fileSizeBytes: 72720588,
  sha256Checksum: 'a075dc6db9f0dd7d7ed9f38f90d431278de769b32503a620b275b4c0050efde9',
  minimumAndroidVersion: 'Android 8.0 (API level 26)',
  recommendedRam: 'Not yet measured on low-RAM phones',
  // Only devices this exact build was actually run on.
  testedDevices: ['Xiaomi 24116RACCG, Android 16 (arm64), Wi-Fi: installed as an update over 1.2.3 (conversations and sign-in kept); an online answer and an offline answer by the on-phone AI checked, the offline one with helpline 16357'],
  changeLog: [
    'Labour helpline corrected to 16357, the number the Department of Inspection (DIFE) lists on its own site. The app gave 16104 before.',
    'The law texts were checked again against the official bdlaws text, and new sections were added: birth and death registration rules, succession certificates, pensions and provident funds, primary education, exam offences and private universities (1,831 sections from 129 laws).',
    'Offline answers use the corrected texts. A number at the end of an English sentence is now checked against the law like any other number.',
    'Drafts: 15 templates, with a new petition for a succession certificate.',
    'While an answer is prepared, the app shows the same steps as the website and ticks them off one by one; the gavel animation is gone.',
    'Installs as an update over 1.2.3 and keeps your conversations, sign-in and downloaded AI model.',
  ],
};
