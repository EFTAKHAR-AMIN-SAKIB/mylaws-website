import fs from 'node:fs';

const targets = [
  // 1. Bangladesh Telecommunication Regulation Act, 2001 (act-857, consolidated with 2026 Amendment Act-1680)
  { key: 'telecom-52a', actId: 'act_telecom_2001', sec: 'Section 52A', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-857/section-58542.html' },
  { key: 'telecom-59', actId: 'act_telecom_2001', sec: 'Section 59', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-857/section-33625.html' },
  { key: 'telecom-59a', actId: 'act_telecom_2001', sec: 'Section 59A', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-857/section-58543.html' },
  { key: 'telecom-63', actId: 'act_telecom_2001', sec: 'Section 63', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-857/section-33629.html' },
  { key: 'telecom-65', actId: 'act_telecom_2001', sec: 'Section 65', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-857/section-33631.html' },
  { key: 'telecom-66', actId: 'act_telecom_2001', sec: 'Section 66', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-857/section-33644.html' },
  { key: 'telecom-66a', actId: 'act_telecom_2001', sec: 'Section 66A', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-857/section-58544.html' },
  { key: 'telecom-67', actId: 'act_telecom_2001', sec: 'Section 67', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-857/section-33645.html' },
  { key: 'telecom-69', actId: 'act_telecom_2001', sec: 'Section 69', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-857/section-33647.html' },
  { key: 'telecom-70', actId: 'act_telecom_2001', sec: 'Section 70', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-857/section-33648.html' },
  { key: 'telecom-71', actId: 'act_telecom_2001', sec: 'Section 71', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-857/section-33649.html' },
  { key: 'telecom-72a', actId: 'act_telecom_2001', sec: 'Section 72A', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-857/section-58592.html' },
  { key: 'telecom-77', actId: 'act_telecom_2001', sec: 'Section 77', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-857/section-33655.html' },
  { key: 'telecom-78', actId: 'act_telecom_2001', sec: 'Section 78', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-857/section-33656.html' },
  { key: 'telecom-79', actId: 'act_telecom_2001', sec: 'Section 79', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-857/section-33657.html' },
  { key: 'telecom-82b', actId: 'act_telecom_2001', sec: 'Section 82B', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-857/section-58603.html' },
  { key: 'telecom-83', actId: 'act_telecom_2001', sec: 'Section 83', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-857/section-33661.html' },
  { key: 'telecom-97a', actId: 'act_telecom_2001', sec: 'Section 97A', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-857/section-33698.html' },
  { key: 'telecom-97b', actId: 'act_telecom_2001', sec: 'Section 97B', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-857/section-33699.html' },

  // 2. Information and Communication Technology Act, 2006 (act-950)
  { key: 'ict-5', actId: 'act_ict_2006', sec: 'Section 5', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-950/section-28816.html' },
  { key: 'ict-6', actId: 'act_ict_2006', sec: 'Section 6', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-950/section-28817.html' },
  { key: 'ict-7', actId: 'act_ict_2006', sec: 'Section 7', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-950/section-28818.html' },
  { key: 'ict-8', actId: 'act_ict_2006', sec: 'Section 8', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-950/section-28819.html' },
  { key: 'ict-9', actId: 'act_ict_2006', sec: 'Section 9', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-950/section-28820.html' },
  { key: 'ict-13', actId: 'act_ict_2006', sec: 'Section 13', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-950/section-28824.html' },
  { key: 'ict-14', actId: 'act_ict_2006', sec: 'Section 14', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-950/section-28825.html' },
  { key: 'ict-15', actId: 'act_ict_2006', sec: 'Section 15', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-950/section-28826.html' },
  { key: 'ict-16', actId: 'act_ict_2006', sec: 'Section 16', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-950/section-28827.html' },
  { key: 'ict-17', actId: 'act_ict_2006', sec: 'Section 17', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-950/section-28828.html' },
  { key: 'ict-54', actId: 'act_ict_2006', sec: 'Section 54', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-950/section-28865.html', allowOmitted: true },
  { key: 'ict-56', actId: 'act_ict_2006', sec: 'Section 56', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-950/section-28867.html', allowOmitted: true },
  { key: 'ict-57', actId: 'act_ict_2006', sec: 'Section 57', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-950/section-28868.html', allowOmitted: true },
  { key: 'ict-64', actId: 'act_ict_2006', sec: 'Section 64', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-950/section-28875.html' },
  { key: 'ict-65', actId: 'act_ict_2006', sec: 'Section 65', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-950/section-28876.html' },
  { key: 'ict-68', actId: 'act_ict_2006', sec: 'Section 68', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-950/section-28879.html' },
  { key: 'ict-79', actId: 'act_ict_2006', sec: 'Section 79', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-950/section-28890.html' },

  // 3. Cyber Protection Act, 2026 (act-1710) — Procedure, Search, Arrest, Blocking, Preservation & Offences
  { key: 'cyber-prot-8', actId: 'act_cyber_protection_2026', sec: 'Section 8', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57949.html' },
  { key: 'cyber-prot-19', actId: 'act_cyber_protection_2026', sec: 'Section 19', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57960.html' },
  { key: 'cyber-prot-23', actId: 'act_cyber_protection_2026', sec: 'Section 23', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57964.html' },
  { key: 'cyber-prot-26', actId: 'act_cyber_protection_2026', sec: 'Section 26', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57967.html' },
  { key: 'cyber-prot-31', actId: 'act_cyber_protection_2026', sec: 'Section 31', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57972.html' },
  { key: 'cyber-prot-32', actId: 'act_cyber_protection_2026', sec: 'Section 32', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57973.html' },
  { key: 'cyber-prot-34', actId: 'act_cyber_protection_2026', sec: 'Section 34', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57975.html' },
  { key: 'cyber-prot-35', actId: 'act_cyber_protection_2026', sec: 'Section 35', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57976.html' },
  { key: 'cyber-prot-36', actId: 'act_cyber_protection_2026', sec: 'Section 36', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-58239.html' },
  { key: 'cyber-prot-37', actId: 'act_cyber_protection_2026', sec: 'Section 37', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57977.html' },
  { key: 'cyber-prot-40', actId: 'act_cyber_protection_2026', sec: 'Section 40', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57980.html' },
  { key: 'cyber-prot-41', actId: 'act_cyber_protection_2026', sec: 'Section 41', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57981.html' },
  { key: 'cyber-prot-43', actId: 'act_cyber_protection_2026', sec: 'Section 43', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57983.html' },
  { key: 'cyber-prot-45', actId: 'act_cyber_protection_2026', sec: 'Section 45', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57985.html' },
  { key: 'cyber-prot-46', actId: 'act_cyber_protection_2026', sec: 'Section 46', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57986.html' },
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
  if (!t.allowOmitted && (!body || body.length < 15)) {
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
  fs.writeFileSync('scripts/tier13_extracted.json', JSON.stringify(results, null, 2), 'utf8');
  console.log(`Saved scripts/tier13_extracted.json (${results.length}/${targets.length})`);
  for (const r of results) {
    console.log(`- ${r.key} (${r.sec}): ${r.heading.slice(0, 55)} | len=${r.text.length}`);
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
