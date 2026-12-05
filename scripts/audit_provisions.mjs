import fs from 'fs';
import path from 'path';

const workspaceDir = 'E:/vibe coding/POIDH/MyLaws Website';
const provisions = JSON.parse(fs.readFileSync(path.join(workspaceDir, 'src/data/corpus/provisions.json'), 'utf-8'));
const acts = JSON.parse(fs.readFileSync(path.join(workspaceDir, 'src/data/corpus/acts.json'), 'utf-8'));
const actMap = new Map(acts.map(a => [a.id, a]));

console.log(`Auditing ${provisions.length} canonical provisions against ${acts.length} acts...\n`);

const VALID_CATEGORIES = new Set(['work', 'threats', 'digital', 'consumer', 'land', 'family', 'rights']);
const VALID_SCOPES = new Set(['private_dispute', 'criminal_offense', 'against_state_writ', 'administrative_complaint', 'repealed_reference']);
const BARE_SECTION_KW = /^(?:ধারা|section|sec\.?|article|অনুচ্ছেদ)\s*[০-৯\d]+(?:\([০-৯\d]+\))?$/i;

const auditResults = [];
const seenIds = new Set();

for (const p of provisions) {
  const act = actMap.get(p.actId);
  const issues = [];

  if (seenIds.has(p.id)) {
    issues.push(`Duplicate provision ID "${p.id}"`);
  }
  seenIds.add(p.id);

  if (!act) {
    issues.push(`Act ID ${p.actId} not found in acts.json`);
  }

  if (!p.sectionNumber || !p.sectionNumber.trim()) {
    issues.push(`Missing sectionNumber`);
  }

  if (!p.sourceUrl || !p.sourceUrl.startsWith('http')) {
    issues.push(`Invalid or missing sourceUrl`);
  }

  if (!p.originalText || p.originalText.trim().length < 20) {
    issues.push(`Suspiciously short originalText (${p.originalText?.length || 0} chars)`);
  }

  if (!p.primaryCategory || !VALID_CATEGORIES.has(p.primaryCategory)) {
    issues.push(`Missing or invalid primaryCategory "${p.primaryCategory}"`);
  }

  if (!p.applicableScope || !VALID_SCOPES.has(p.applicableScope)) {
    issues.push(`Missing or invalid applicableScope "${p.applicableScope}"`);
  }

  if (!p.modelDigest || !p.modelDigest.coreRuleBn || !p.modelDigest.coreRuleEn || !p.modelDigest.forum || !p.modelDigest.doesNotApplyWhen) {
    issues.push(`Missing compact modelDigest fields (including doesNotApplyWhen) for Qwen 2.5 / Llama 3.2`);
  } else if (p.modelDigest.coreRuleBn.length > 400 || p.modelDigest.coreRuleEn.length > 400) {
    issues.push(`modelDigest exceeds 400-char mobile token budget`);
  }

  const bareKws = (p.keywords || []).filter((k) => BARE_SECTION_KW.test(String(k).trim()));
  if (bareKws.length > 0) {
    issues.push(`Generic collision-prone bare section keywords found: ${bareKws.join(', ')}`);
  }

  // Check specific sections flagged by user
  if (p.actId === 'act_consumer_2009') {
    if (p.id === 'consumer-49' && /expired|মেয়াদোত্তীর্ণ/i.test(p.title.en + p.title.bn)) {
      issues.push(`CRITICAL: Expired goods mapped to Section 49 instead of Section 51`);
    }
    if (p.id === 'consumer-45' && /adulterat|ভেজাল/i.test(p.title.en + p.title.bn)) {
      issues.push(`CRITICAL: Adulteration mapped to Section 45 instead of Section 41`);
    }
    if (p.id === 'consumer-76' && /30\s*days|৩০\s*দিন/i.test(p.plainExplanation?.en + p.plainExplanation?.bn)) {
      issues.push(`CRITICAL: 30-day limitation attributed to Section 76 instead of Section 60`);
    }
  }

  if (p.actId === 'act_land_crime_2023') {
    if (p.id === 'land-crime-8' && (/soil|মাটি|boundary/i.test(p.title.en + p.title.bn))) {
      issues.push(`CRITICAL: Land Crime Section 8 mapped to soil/boundary instead of summary recovery of possession`);
    }
  }

  if (p.actId === 'act_cyber_security_2023') {
    if (p.legalStatus !== 'repealed') {
      issues.push(`Cyber Security Act 2023 provision marked as '${p.legalStatus}', should be 'repealed' with savings note`);
    }
    if (p.id === 'cyber-25' && p.legalStatus !== 'repealed') {
      issues.push(`CRITICAL: Defamation/speech section 25 of CSA 2023 is abolished/repealed; cannot be active guidance`);
    }
  }

  if (p.actId === 'act_ict_2006') {
    if (/act-957|act-963/.test(p.sourceUrl || '')) {
      issues.push(`CRITICAL: ICT Act provision points to wrong bdlaws slug (${p.sourceUrl}); expected act-950`);
    }
    if (['ict-54', 'ict-56', 'ict-57'].includes(p.id) && p.legalStatus !== 'repealed') {
      issues.push(`CRITICAL: Omitted ICT Act section ${p.id} must be marked repealed`);
    }
    if (p.id === 'ict-65' && /Establishment.*Cyber Tribunal|সাইবার ট্রাইব্যুনাল প্রতিষ্ঠা/i.test((p.title?.en || '') + (p.title?.bn || ''))) {
      issues.push(`CRITICAL: ICT s.65 is fraudulent certificate offence; Cyber Tribunal is s.68`);
    }
  }

  if (p.id === 'btrc-sim-limit' && /maximum of 15|সর্বোচ্চ ১৫/i.test((p.plainExplanation?.en || '') + (p.plainExplanation?.bn || ''))) {
    issues.push(`CRITICAL: btrc-sim-limit still reports obsolete 15-SIM cap instead of 10 SIMs per NID`);
  }

  if (p.id === 'telecom-66' && /3 lakh|৩ লাখ/i.test((p.plainExplanation?.en || '') + (p.plainExplanation?.bn || ''))) {
    issues.push(`CRITICAL: telecom-66 still reports pre-2026 3 lakh penalty instead of 5 yrs / 49 crore BDT`);
  }

  if (p.id === 'crpc-54' && !/section-14518\.html/.test(p.sourceUrl || '')) {
    issues.push(`CRITICAL: crpc-54 must point to 2026 substituted section-14518.html`);
  }

  auditResults.push({
    id: p.id,
    actId: p.actId,
    section: p.sectionNumber,
    titleEn: p.title?.en || '',
    titleBn: p.title?.bn || '',
    legalStatus: p.legalStatus,
    reviewStatus: p.reviewStatus,
    issues,
    sourceUrl: p.sourceUrl
  });
}

const criticalIssues = auditResults.filter(r => r.issues.length > 0);
console.log(`Audit Complete: ${criticalIssues.length} provisions have flagged issues:`);
for (const ci of criticalIssues) {
  console.log(`- [${ci.id}] (${ci.section}): ${ci.issues.join('; ')}`);
}
