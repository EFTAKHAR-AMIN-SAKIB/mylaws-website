import fs from 'node:fs';

const targets = [
  // 1. Prevention of Gambling Act, 2026 (act-1727, replaces repealed 1867 Act & Cyber 2026 s.20)
  { key: 'gambling-4', actId: 'act_gambling_prevention_2026', sec: 'Section 4', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1727/section-58951.html' },
  { key: 'gambling-5', actId: 'act_gambling_prevention_2026', sec: 'Section 5', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1727/section-58952.html' },
  { key: 'gambling-6', actId: 'act_gambling_prevention_2026', sec: 'Section 6', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1727/section-58953.html' },
  { key: 'gambling-11', actId: 'act_gambling_prevention_2026', sec: 'Section 11', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1727/section-58958.html' },
  { key: 'gambling-16', actId: 'act_gambling_prevention_2026', sec: 'Section 16', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1727/section-58963.html' },
  { key: 'gambling-17', actId: 'act_gambling_prevention_2026', sec: 'Section 17', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1727/section-58964.html' },
  { key: 'gambling-38', actId: 'act_gambling_prevention_2026', sec: 'Section 38', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1727/section-58986.html' },
  { key: 'gambling-39', actId: 'act_gambling_prevention_2026', sec: 'Section 39', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1727/section-58987.html' },

  // 2. Personal Data Protection Act, 2026 (act-1692)
  { key: 'dpdp-5', actId: 'act_personal_data_protection_2026', sec: 'Section 5', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1692/section-57271.html' },
  { key: 'dpdp-7', actId: 'act_personal_data_protection_2026', sec: 'Section 7', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1692/section-57273.html' },
  { key: 'dpdp-11', actId: 'act_personal_data_protection_2026', sec: 'Section 11', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1692/section-57277.html' },
  { key: 'dpdp-13', actId: 'act_personal_data_protection_2026', sec: 'Section 13', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1692/section-57279.html' },
  { key: 'dpdp-20', actId: 'act_personal_data_protection_2026', sec: 'Section 20', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1692/section-57286.html' },
  { key: 'dpdp-31', actId: 'act_personal_data_protection_2026', sec: 'Section 31', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1692/section-57297.html' },
  { key: 'dpdp-32', actId: 'act_personal_data_protection_2026', sec: 'Section 32', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1692/section-57298.html' },
  { key: 'dpdp-35', actId: 'act_personal_data_protection_2026', sec: 'Section 35', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1692/section-57301.html' },

  // 3. Customs Act, 2023 (act-1476, replaced 1969 Act)
  { key: 'customs-154', actId: 'act_customs_2023', sec: 'Section 154', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1476/section-53586.html' },
  { key: 'customs-156', actId: 'act_customs_2023', sec: 'Section 156', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1476/section-53588.html' },
  { key: 'customs-157', actId: 'act_customs_2023', sec: 'Section 157', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1476/section-53589.html' },
  { key: 'customs-203', actId: 'act_customs_2023', sec: 'Section 203', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1476/section-53635.html' },
  { key: 'customs-220', actId: 'act_customs_2023', sec: 'Section 220', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1476/section-53653.html' },
  { key: 'customs-226', actId: 'act_customs_2023', sec: 'Section 226', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1476/section-53659.html' },

  // 4. Money Laundering Prevention Act, 2012 (act-1088)
  { key: 'aml-4', actId: 'act_money_laundering_2012', sec: 'Section 4', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1088/section-41800.html' },
  { key: 'aml-11', actId: 'act_money_laundering_2012', sec: 'Section 11', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1088/section-41807.html' },
  { key: 'aml-14', actId: 'act_money_laundering_2012', sec: 'Section 14', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1088/section-41810.html' },
  { key: 'aml-16', actId: 'act_money_laundering_2012', sec: 'Section 16', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1088/section-41812.html' },
  { key: 'aml-23', actId: 'act_money_laundering_2012', sec: 'Section 23', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1088/section-41819.html' },

  // 5. Foreign Exchange Regulation Act, 1947 (act-218)
  { key: 'fera-4', actId: 'act_fera_1947', sec: 'Section 4', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-218/section-3337.html' },
  { key: 'fera-5', actId: 'act_fera_1947', sec: 'Section 5', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-218/section-3338.html' },
  { key: 'fera-8', actId: 'act_fera_1947', sec: 'Section 8', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-218/section-3341.html' },
  { key: 'fera-23', actId: 'act_fera_1947', sec: 'Section 23', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-218/section-3378.html' },

  // 6. Cooperative Societies Act, 2001 (act-876)
  { key: 'coop-10', actId: 'act_cooperative_2001', sec: 'Section 10', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-876/section-26854.html' },
  { key: 'coop-23a', actId: 'act_cooperative_2001', sec: 'Section 23A', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-876/section-42529.html' },
  { key: 'coop-23b', actId: 'act_cooperative_2001', sec: 'Section 23B', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-876/section-42530.html' },
  { key: 'coop-49', actId: 'act_cooperative_2001', sec: 'Section 49', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-876/section-27028.html' },
  { key: 'coop-52', actId: 'act_cooperative_2001', sec: 'Section 52', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-876/section-27076.html' },
  { key: 'coop-86', actId: 'act_cooperative_2001', sec: 'Section 86', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-876/section-27163.html' },

  // 7. Dhaka Metropolitan Police Ordinance, 1976 (act-511)
  { key: 'dmp-16', actId: 'act_dmp_1976', sec: 'Section 16', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-511/section-13515.html' },
  { key: 'dmp-54', actId: 'act_dmp_1976', sec: 'Section 54', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-511/section-13646.html' },
  { key: 'dmp-68', actId: 'act_dmp_1976', sec: 'Section 68', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-511/section-13746.html' },
  { key: 'dmp-76', actId: 'act_dmp_1976', sec: 'Section 76', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-511/section-13755.html' },
  { key: 'dmp-86', actId: 'act_dmp_1976', sec: 'Section 86', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-511/section-13765.html' },
  { key: 'dmp-100', actId: 'act_dmp_1976', sec: 'Section 100', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-511/section-13780.html' },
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
  fs.writeFileSync('scripts/tier11_extracted.json', JSON.stringify(results, null, 2), 'utf8');
  console.log(`Saved scripts/tier11_extracted.json (${results.length}/${targets.length})`);
  for (const r of results) {
    console.log(`- ${r.key} (${r.sec}): ${r.heading.slice(0, 55)} | len=${r.text.length}`);
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
