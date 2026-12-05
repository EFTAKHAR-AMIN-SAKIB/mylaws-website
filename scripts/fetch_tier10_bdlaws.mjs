import fs from 'node:fs';

const targets = [
  // 1. Legal Aid Services Act, 2000 (act-834, 2026 consolidated) — fix broken URLs & add 21B/21C
  { key: 'legalaid-9', actId: 'act_legal_aid_2000', sec: 'Section 9', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-834/section-32497.html' },
  { key: 'legalaid-11', actId: 'act_legal_aid_2000', sec: 'Section 11', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-834/section-32499.html' },
  { key: 'legalaid-16', actId: 'act_legal_aid_2000', sec: 'Section 16', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-834/section-32504.html' },
  { key: 'legalaid-20', actId: 'act_legal_aid_2000', sec: 'Section 20', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-834/section-32508.html' },
  { key: 'legalaid-21b', actId: 'act_legal_aid_2000', sec: 'Section 21B', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-834/section-54928.html' },
  { key: 'legalaid-21c', actId: 'act_legal_aid_2000', sec: 'Section 21C', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-834/section-54930.html' },
  { key: 'legalaid-24', actId: 'act_legal_aid_2000', sec: 'Section 24', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-834/section-32512.html' },

  // 2. 2026 Consolidations on Existing Acts (NI Act 141 + Nari o Shishu 9B, 18, 20)
  { key: 'ni-141', actId: 'act_ni_1881', sec: 'Section 141', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-46/section-1523.html' },
  { key: 'nari-9b', actId: 'act_nari_o_shishu_2000', sec: 'Section 9B', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-835/section-54456.html' },
  { key: 'nari-18', actId: 'act_nari_o_shishu_2000', sec: 'Section 18', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-835/section-32533.html' },
  { key: 'nari-20', actId: 'act_nari_o_shishu_2000', sec: 'Section 20', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-835/section-32535.html' },

  // 3. CrPC 1898 (act-75) Everyday Magistrate/FIR/Revision
  { key: 'crpc-144', actId: 'act_crpc_1898', sec: 'Section 144', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-20789.html' },
  { key: 'crpc-145', actId: 'act_crpc_1898', sec: 'Section 145', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-20792.html' },
  { key: 'crpc-154', actId: 'act_crpc_1898', sec: 'Section 154', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-20845.html' },
  { key: 'crpc-156', actId: 'act_crpc_1898', sec: 'Section 156', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-20848.html' },
  { key: 'crpc-173', actId: 'act_crpc_1898', sec: 'Section 173', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-20869.html' },
  { key: 'crpc-435', actId: 'act_crpc_1898', sec: 'Section 435', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-21830.html' },
  { key: 'crpc-439a', actId: 'act_crpc_1898', sec: 'Section 439A', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-21835.html' },

  // 4. CPC 1908 (act-86) Core Jurisdiction, Execution, Appeal & Deficit Fee
  { key: 'cpc-9', actId: 'act_cpc_1908', sec: 'Section 9', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-86/section-13604.html' },
  { key: 'cpc-20', actId: 'act_cpc_1908', sec: 'Section 20', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-86/section-13622.html' },
  { key: 'cpc-24', actId: 'act_cpc_1908', sec: 'Section 24', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-86/section-13626.html' },
  { key: 'cpc-51', actId: 'act_cpc_1908', sec: 'Section 51', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-86/section-14952.html' },
  { key: 'cpc-96', actId: 'act_cpc_1908', sec: 'Section 96', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-86/section-15275.html' },
  { key: 'cpc-149', actId: 'act_cpc_1908', sec: 'Section 149', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-86/section-15445.html' },

  // 5. Penal Code 1860 (act-11) Everyday Hurt, Breach of Trust & Modesty Offenses
  { key: 'penal-323', actId: 'act_penal_code_1860', sec: 'Section 323', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-11/section-3174.html' },
  { key: 'penal-324', actId: 'act_penal_code_1860', sec: 'Section 324', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-11/section-3175.html' },
  { key: 'penal-325', actId: 'act_penal_code_1860', sec: 'Section 325', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-11/section-3176.html' },
  { key: 'penal-326', actId: 'act_penal_code_1860', sec: 'Section 326', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-11/section-3177.html' },
  { key: 'penal-406', actId: 'act_penal_code_1860', sec: 'Section 406', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-11/section-3271.html' },
  { key: 'penal-498', actId: 'act_penal_code_1860', sec: 'Section 498', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-11/section-3535.html' },
  { key: 'penal-509', actId: 'act_penal_code_1860', sec: 'Section 509', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-11/section-3572.html' },

  // 6. State Acquisition and Tenancy Act, 1950 (act-241) Diluvion, Alluvion, Khaikhalashi & Khatian
  { key: 'sat-86', actId: 'act_sat_1950', sec: 'Section 86', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-241/section-7064.html' },
  { key: 'sat-87', actId: 'act_sat_1950', sec: 'Section 87', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-241/section-7066.html' },
  { key: 'sat-95', actId: 'act_sat_1950', sec: 'Section 95', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-241/section-7074.html' },
  { key: 'sat-143', actId: 'act_sat_1950', sec: 'Section 143', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-241/section-7248.html' },

  // 7. The Stamp Act, 1899 (act-77)
  { key: 'stamp-3', actId: 'act_stamp_1899', sec: 'Section 3', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-77/section-22673.html' },
  { key: 'stamp-17', actId: 'act_stamp_1899', sec: 'Section 17', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-77/section-22716.html' },
  { key: 'stamp-33', actId: 'act_stamp_1899', sec: 'Section 33', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-77/section-22773.html' },
  { key: 'stamp-35', actId: 'act_stamp_1899', sec: 'Section 35', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-77/section-22775.html' },
  { key: 'stamp-62', actId: 'act_stamp_1899', sec: 'Section 62', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-77/section-22818.html' },

  // 8. The Court-fees Act, 1870 (act-21)
  { key: 'courtfees-6', actId: 'act_court_fees_1870', sec: 'Section 6', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-21/section-8527.html' },
  { key: 'courtfees-7-iv', actId: 'act_court_fees_1870', sec: 'Section 7(iv)', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-21/section-8561.html' },
  { key: 'courtfees-7-v', actId: 'act_court_fees_1870', sec: 'Section 7(v)', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-21/section-8562.html' },
  { key: 'courtfees-12', actId: 'act_court_fees_1870', sec: 'Section 12', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-21/section-8582.html' },
  { key: 'courtfees-13', actId: 'act_court_fees_1870', sec: 'Section 13', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-21/section-8583.html' },
  { key: 'courtfees-19', actId: 'act_court_fees_1870', sec: 'Section 19', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-21/section-8589.html' },

  // 9. The Easements Act, 1882 (act-49)
  { key: 'easement-4', actId: 'act_easements_1882', sec: 'Section 4', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-49/section-15636.html' },
  { key: 'easement-13', actId: 'act_easements_1882', sec: 'Section 13', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-49/section-15646.html' },
  { key: 'easement-15', actId: 'act_easements_1882', sec: 'Section 15', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-49/section-15648.html' },
  { key: 'easement-33', actId: 'act_easements_1882', sec: 'Section 33', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-49/section-15670.html' },
  { key: 'easement-35', actId: 'act_easements_1882', sec: 'Section 35', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-49/section-15672.html' },
  { key: 'easement-47', actId: 'act_easements_1882', sec: 'Section 47', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-49/section-25645.html' },
];

function decodeHtml(buf) {
  const b = Buffer.from(buf);
  if (b[0] === 0xff && b[1] === 0xfe) return b.slice(2).toString('utf16le');
  if (b[0] === 0xfe && b[1] === 0xff) { b.swap16(); return b.slice(2).toString('utf16le'); }
  return b.toString('utf8');
}

function decodeEntities(raw) {
  return raw
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&rsquo;/g, "'")
    .replace(/&lsquo;/g, "'")
    .replace(/&rdquo;/g, '”')
    .replace(/&ldquo;/g, '“')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&zwnj;/g, '')
    .replace(/&zwj;/g, '')
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)));
}

function cleanText(raw) {
  return decodeEntities(
    raw
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<span[^>]*class=["'][^"']*footnote[^"']*["'][^>]*>[\s\S]*?<\/sup><\/span><\/span>/gi, '')
      .replace(/<\/(?:td|th)>/gi, ' | ')
      .replace(/<\/(?:tr|p|div|li)>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\u200c|\u200d|\ufeff/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchOne(t) {
  const res = await fetch(t.url, { headers: { 'User-Agent': 'MyLaws-BD/1.0 (+corpus-verification)' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${t.url}`);
  const html = decodeHtml(await res.arrayBuffer());
  const headM = html.match(/<div class="col-sm-3 txt-head"[^>]*>([\s\S]*?)<\/div>/i);
  const bodyM = html.match(/<div class="col-sm-9 txt-details"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/i)
    || html.match(/<div class="col-sm-9 txt-details"[^>]*>([\s\S]*?)<\/div>/i);
  const heading = headM ? cleanText(headM[1]) : '';
  const body = bodyM ? cleanText(bodyM[1]) : '';
  if (!body || body.length < 15) {
    throw new Error(`Empty/short body extracted for ${t.key} (${t.url}): "${body}"`);
  }
  return { ...t, heading, text: body };
}

async function main() {
  const results = [];
  const batchSize = 8;
  for (let i = 0; i < targets.length; i += batchSize) {
    const batch = targets.slice(i, i + batchSize);
    const out = await Promise.all(batch.map(fetchOne));
    results.push(...out);
    console.log(`Fetched ${results.length}/${targets.length}...`);
  }
  fs.writeFileSync('scripts/tier10_extracted.json', JSON.stringify(results, null, 2), 'utf8');
  console.log(`Saved scripts/tier10_extracted.json (${results.length}/${targets.length})`);
  for (const r of results) {
    console.log(`- ${r.key} (${r.sec}): ${r.heading.slice(0, 55)} | len=${r.text.length}`);
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
