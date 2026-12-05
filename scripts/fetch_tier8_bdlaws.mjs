import fs from 'node:fs';

const targets = [
  // 1. Local Government (Union Parishad) Act, 2009 (act-1027) — 6 sections
  { key: 'up-47', actId: 'act_union_parishad_2009', sec: 'Section 47', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1027/section-39985.html' },
  { key: 'up-49', actId: 'act_union_parishad_2009', sec: 'Section 49', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1027/section-39987.html' },
  { key: 'up-65', actId: 'act_union_parishad_2009', sec: 'Section 65', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1027/section-40004.html' },
  { key: 'up-69', actId: 'act_union_parishad_2009', sec: 'Section 69', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1027/section-40008.html' },
  { key: 'up-89', actId: 'act_union_parishad_2009', sec: 'Section 89', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1027/section-40028.html' },
  { key: 'up-103', actId: 'act_union_parishad_2009', sec: 'Section 103', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1027/section-40042.html' },

  // 2. Local Government (City Corporation) Act, 2009 (act-1026) — 7 sections
  { key: 'cc-41', actId: 'act_city_corporation_2009', sec: 'Section 41', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1026/section-39901.html' },
  { key: 'cc-44', actId: 'act_city_corporation_2009', sec: 'Section 44', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1026/section-39896.html' },
  { key: 'cc-82', actId: 'act_city_corporation_2009', sec: 'Section 82', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1026/section-39853.html' },
  { key: 'cc-88', actId: 'act_city_corporation_2009', sec: 'Section 88', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1026/section-39841.html' },
  { key: 'cc-93', actId: 'act_city_corporation_2009', sec: 'Section 93', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1026/section-39846.html' },
  { key: 'cc-112', actId: 'act_city_corporation_2009', sec: 'Section 112', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1026/section-39824.html' },
  { key: 'cc-116', actId: 'act_city_corporation_2009', sec: 'Section 116', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1026/section-39822.html' },

  // 3. VAT and Supplementary Duty Act, 2012 (act-1106) — 10 sections
  { key: 'vat-4', actId: 'act_vat_2012', sec: 'Section 4', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1106/section-42297.html' },
  { key: 'vat-13', actId: 'act_vat_2012', sec: 'Section 13', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1106/section-42306.html' },
  { key: 'vat-16', actId: 'act_vat_2012', sec: 'Section 16', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1106/section-42309.html' },
  { key: 'vat-51', actId: 'act_vat_2012', sec: 'Section 51', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1106/section-42347.html' },
  { key: 'vat-54', actId: 'act_vat_2012', sec: 'Section 54', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1106/section-42350.html' },
  { key: 'vat-68', actId: 'act_vat_2012', sec: 'Section 68', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1106/section-42364.html' },
  { key: 'vat-72', actId: 'act_vat_2012', sec: 'Section 72', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1106/section-42368.html' },
  { key: 'vat-85', actId: 'act_vat_2012', sec: 'Section 85', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1106/section-44530.html' },
  { key: 'vat-111', actId: 'act_vat_2012', sec: 'Section 111', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1106/section-42406.html' },
  { key: 'vat-122', actId: 'act_vat_2012', sec: 'Section 122', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1106/section-42417.html' },

  // 4. Bank Company Act, 1991 (act-751) — 7 sections
  { key: 'bank-27', actId: 'act_bank_company_1991', sec: 'Section 27', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-751/section-30806.html' },
  { key: 'bank-27aa', actId: 'act_bank_company_1991', sec: 'Section 27AA', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-751/section-30808.html' },
  { key: 'bank-27b', actId: 'act_bank_company_1991', sec: 'Section 27B', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-751/section-51837.html' },
  { key: 'bank-35', actId: 'act_bank_company_1991', sec: 'Section 35', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-751/section-30858.html' },
  { key: 'bank-74', actId: 'act_bank_company_1991', sec: 'Section 74', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-751/section-30948.html' },
  { key: 'bank-103', actId: 'act_bank_company_1991', sec: 'Section 103', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-751/section-31045.html' },
  { key: 'bank-107', actId: 'act_bank_company_1991', sec: 'Section 107', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-751/section-31049.html' },

  // 5. Deposit Protection Act, 2026 (act-1703) — 5 sections
  { key: 'dep-protect-4', actId: 'act_deposit_protection_2026', sec: 'Section 4', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1703/section-57799.html' },
  { key: 'dep-protect-21', actId: 'act_deposit_protection_2026', sec: 'Section 21', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1703/section-57816.html' },
  { key: 'dep-protect-23', actId: 'act_deposit_protection_2026', sec: 'Section 23', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1703/section-57818.html' },
  { key: 'dep-protect-24', actId: 'act_deposit_protection_2026', sec: 'Section 24', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1703/section-57819.html' },
  { key: 'dep-protect-25', actId: 'act_deposit_protection_2026', sec: 'Section 25', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1703/section-57820.html' },

  // 6. Insurance Act, 2010 (act-1037) — 7 sections
  { key: 'ins-57', actId: 'act_insurance_2010', sec: 'Section 57', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1037/section-38268.html' },
  { key: 'ins-68', actId: 'act_insurance_2010', sec: 'Section 68', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1037/section-38279.html' },
  { key: 'ins-71', actId: 'act_insurance_2010', sec: 'Section 71', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1037/section-38282.html' },
  { key: 'ins-72', actId: 'act_insurance_2010', sec: 'Section 72', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1037/section-38283.html' },
  { key: 'ins-73', actId: 'act_insurance_2010', sec: 'Section 73', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1037/section-38284.html' },
  { key: 'ins-85', actId: 'act_insurance_2010', sec: 'Section 85', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1037/section-38296.html' },
  { key: 'ins-89', actId: 'act_insurance_2010', sec: 'Section 89', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1037/section-38300.html' },

  // 7. Bangladesh Labour Act, 2006 (act-952, consolidated up to 2026 Amendment) — 11 sections (1 new + 10 2026 verbatim sync)
  { key: 'labour-151a', actId: 'act_labour_2006', sec: 'Section 151A', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-952/section-55844.html' },
  { key: 'labour-23', actId: 'act_labour_2006', sec: 'Section 23', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-952/section-30093.html' },
  { key: 'labour-27', actId: 'act_labour_2006', sec: 'Section 27', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-952/section-29914.html' },
  { key: 'labour-32', actId: 'act_labour_2006', sec: 'Section 32', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-952/section-29919.html' },
  { key: 'labour-45', actId: 'act_labour_2006', sec: 'Section 45', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-952/section-26451.html' },
  { key: 'labour-46', actId: 'act_labour_2006', sec: 'Section 46', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-952/section-26452.html' },
  { key: 'labour-47', actId: 'act_labour_2006', sec: 'Section 47', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-952/section-26453.html' },
  { key: 'labour-117', actId: 'act_labour_2006', sec: 'Section 117', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-952/section-29444.html' },
  { key: 'labour-118', actId: 'act_labour_2006', sec: 'Section 118', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-952/section-29445.html' },
  { key: 'labour-132', actId: 'act_labour_2006', sec: 'Section 132', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-952/section-29459.html' },
  { key: 'labour-213', actId: 'act_labour_2006', sec: 'Section 213', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-952/section-26273.html' },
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
    .replace(/\s+/g, ' ')
    .trim();
}

function extractBalancedDiv(html, markerRegex) {
  const m = markerRegex.exec(html);
  if (!m) return '';
  let i = m.index + m[0].length;
  let depth = 1;
  const tagRe = /<\/?div\b[^>]*>/gi;
  tagRe.lastIndex = i;
  let tm;
  while ((tm = tagRe.exec(html)) !== null) {
    if (tm[0].startsWith('</')) depth--;
    else depth++;
    if (depth === 0) return html.slice(i, tm.index);
  }
  return html.slice(i, i + 25000);
}

async function fetchWithRetry(url, tries = 4) {
  for (let i = 1; i <= tries; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.arrayBuffer();
    } catch (e) {
      if (i === tries) throw e;
      await new Promise((r) => setTimeout(r, 600 * i));
    }
  }
}

async function fetchOne(target) {
  const html = decodeHtml(await fetchWithRetry(target.url));
  const head = cleanText(extractBalancedDiv(html, /<div[^>]*class=["'][^"']*txt-head[^"']*["'][^>]*>/i));
  let text = cleanText(extractBalancedDiv(html, /<div[^>]*class=["'][^"']*txt-details[^"']*["'][^>]*>/i));
  if (!text) {
    text = cleanText(extractBalancedDiv(html, /<div[^>]*class=["'][^"']*boxed-layout[^"']*["'][^>]*>/i));
  }
  return { ...target, head, text };
}

async function run() {
  const out = [];
  for (const t of targets) {
    const item = await fetchOne(t);
    console.log(`Fetched ${item.key.padEnd(16)} | len=${String(item.text.length).padStart(5)} | ${item.head.slice(0, 55)}`);
    out.push(item);
    await new Promise((r) => setTimeout(r, 80));
  }
  fs.writeFileSync('scripts/tier8_extracted.json', JSON.stringify(out, null, 2), 'utf8');
  console.log(`\nSaved scripts/tier8_extracted.json (${out.length}/${targets.length})`);
}

run().catch((e) => { console.error(e); process.exit(1); });
