import fs from 'node:fs';

const targets = [
  // 1. Muslim Personal Law (Shariat) Application Act, 1937 (act-173) — 2 sections
  { key: 'shariat-2', actId: 'act_shariat_1937', sec: 'Section 2', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-173/section-21540.html' },
  { key: 'shariat-3', actId: 'act_shariat_1937', sec: 'Section 3', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-173/section-1249.html' },

  // 2. Muslim Marriages and Divorces (Registration) Act, 1974 (act-476) — 4 sections
  { key: 'mmr-3', actId: 'act_muslim_marriage_reg_1974', sec: 'Section 3', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-476/section-12185.html' },
  { key: 'mmr-5', actId: 'act_muslim_marriage_reg_1974', sec: 'Section 5', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-476/section-25386.html' },
  { key: 'mmr-6', actId: 'act_muslim_marriage_reg_1974', sec: 'Section 6', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-476/section-12227.html' },
  { key: 'mmr-9', actId: 'act_muslim_marriage_reg_1974', sec: 'Section 9', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-476/section-12230.html' },

  // 3. Transfer of Property Act, 1882 — 2026 Lifetime Usufruct Gift Amendment (act-48) — 2 sections
  { key: 'property-122a', actId: 'act_property_transfer_1882', sec: 'Section 122A', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-48/section-59557.html' },
  { key: 'property-122b', actId: 'act_property_transfer_1882', sec: 'Section 122B', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-48/section-59558.html' },

  // 4. National Identity Registration Act, 2010 (act-1030, Active under Election Commission) — 8 sections
  { key: 'nid-4', actId: 'act_nid_2010', sec: 'Section 4', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1030/section-40109.html' },
  { key: 'nid-5', actId: 'act_nid_2010', sec: 'Section 5', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1030/section-40110.html' },
  { key: 'nid-8', actId: 'act_nid_2010', sec: 'Section 8', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1030/section-40107.html' },
  { key: 'nid-10', actId: 'act_nid_2010', sec: 'Section 10', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1030/section-40103.html' },
  { key: 'nid-11', actId: 'act_nid_2010', sec: 'Section 11', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1030/section-40104.html' },
  { key: 'nid-14', actId: 'act_nid_2010', sec: 'Section 14', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1030/section-40098.html' },
  { key: 'nid-15', actId: 'act_nid_2010', sec: 'Section 15', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1030/section-40099.html' },
  { key: 'nid-18', actId: 'act_nid_2010', sec: 'Section 18', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1030/section-40097.html' },

  // 5. Bangladesh Passport Order, 1973 (act-445) — 6 articles
  { key: 'passport-3', actId: 'act_passport_1973', sec: 'Article 3', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-445/section-7097.html' },
  { key: 'passport-5', actId: 'act_passport_1973', sec: 'Article 5', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-445/section-7099.html' },
  { key: 'passport-6', actId: 'act_passport_1973', sec: 'Article 6', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-445/section-7100.html' },
  { key: 'passport-7', actId: 'act_passport_1973', sec: 'Article 7', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-445/section-7101.html' },
  { key: 'passport-10', actId: 'act_passport_1973', sec: 'Article 10', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-445/section-7104.html' },
  { key: 'passport-11', actId: 'act_passport_1973', sec: 'Article 11', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-445/section-7105.html' },

  // 6. Arbitration Act, 2001 (act-850) — 8 sections
  { key: 'arb-7', actId: 'act_arbitration_2001', sec: 'Section 7', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-850/section-32656.html' },
  { key: 'arb-7a', actId: 'act_arbitration_2001', sec: 'Section 7A', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-850/section-32657.html' },
  { key: 'arb-9', actId: 'act_arbitration_2001', sec: 'Section 9', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-850/section-32683.html' },
  { key: 'arb-12', actId: 'act_arbitration_2001', sec: 'Section 12', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-850/section-32693.html' },
  { key: 'arb-39', actId: 'act_arbitration_2001', sec: 'Section 39', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-850/section-32740.html' },
  { key: 'arb-42', actId: 'act_arbitration_2001', sec: 'Section 42', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-850/section-32749.html' },
  { key: 'arb-43', actId: 'act_arbitration_2001', sec: 'Section 43', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-850/section-32750.html' },
  { key: 'arb-44', actId: 'act_arbitration_2001', sec: 'Section 44', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-850/section-32765.html' },

  // 7. Companies Act, 1994 (act-788) — 9 sections
  { key: 'comp-5', actId: 'act_companies_1994', sec: 'Section 5', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-788/section-32025.html' },
  { key: 'comp-11', actId: 'act_companies_1994', sec: 'Section 11', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-788/section-32031.html' },
  { key: 'comp-24', actId: 'act_companies_1994', sec: 'Section 24', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-788/section-32687.html' },
  { key: 'comp-81', actId: 'act_companies_1994', sec: 'Section 81', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-788/section-32905.html' },
  { key: 'comp-90', actId: 'act_companies_1994', sec: 'Section 90', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-788/section-32914.html' },
  { key: 'comp-106', actId: 'act_companies_1994', sec: 'Section 106', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-788/section-32930.html' },
  { key: 'comp-233', actId: 'act_companies_1994', sec: 'Section 233', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-788/section-33948.html' },
  { key: 'comp-241', actId: 'act_companies_1994', sec: 'Section 241', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-788/section-33986.html' },
  { key: 'comp-392b', actId: 'act_companies_1994', sec: 'Section 392B', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-788/section-50102.html' },

  // 8. Building Construction Act, 1952 (act-254) — 7 sections
  { key: 'bldg-3', actId: 'act_building_construction_1952', sec: 'Section 3', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-254/section-9643.html' },
  { key: 'bldg-3a', actId: 'act_building_construction_1952', sec: 'Section 3A', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-254/section-9644.html' },
  { key: 'bldg-3b', actId: 'act_building_construction_1952', sec: 'Section 3B', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-254/section-9645.html' },
  { key: 'bldg-3c', actId: 'act_building_construction_1952', sec: 'Section 3C', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-254/section-9646.html' },
  { key: 'bldg-12', actId: 'act_building_construction_1952', sec: 'Section 12', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-254/section-9691.html' },
  { key: 'bldg-15', actId: 'act_building_construction_1952', sec: 'Section 15', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-254/section-9695.html' },
  { key: 'bldg-18a', actId: 'act_building_construction_1952', sec: 'Section 18A', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-254/section-9699.html' },

  // 9. Income Tax Act, 2023 (act-1429, consolidated up to Finance Act 2026) — 9 sections
  { key: 'tax-166', actId: 'act_income_tax_2023', sec: 'Section 166', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1429/section-51996.html' },
  { key: 'tax-170', actId: 'act_income_tax_2023', sec: 'Section 170', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1429/section-52000.html' },
  { key: 'tax-170a', actId: 'act_income_tax_2023', sec: 'Section 170A', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1429/section-59188.html' },
  { key: 'tax-180', actId: 'act_income_tax_2023', sec: 'Section 180', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1429/section-52010.html' },
  { key: 'tax-261', actId: 'act_income_tax_2023', sec: 'Section 261', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1429/section-52178.html' },
  { key: 'tax-264', actId: 'act_income_tax_2023', sec: 'Section 264', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1429/section-52181.html' },
  { key: 'tax-266', actId: 'act_income_tax_2023', sec: 'Section 266', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1429/section-52183.html' },
  { key: 'tax-286', actId: 'act_income_tax_2023', sec: 'Section 286', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1429/section-52230.html' },
  { key: 'tax-291', actId: 'act_income_tax_2023', sec: 'Section 291', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1429/section-52235.html' },

  // 10. Rights and Protection of Persons with Disabilities Act, 2013 (act-1126) — 8 sections
  { key: 'disability-16', actId: 'act_disability_rights_2013', sec: 'Section 16', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1126/section-42999.html' },
  { key: 'disability-31', actId: 'act_disability_rights_2013', sec: 'Section 31', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1126/section-43014.html' },
  { key: 'disability-32', actId: 'act_disability_rights_2013', sec: 'Section 32', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1126/section-43015.html' },
  { key: 'disability-33', actId: 'act_disability_rights_2013', sec: 'Section 33', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1126/section-43016.html' },
  { key: 'disability-34', actId: 'act_disability_rights_2013', sec: 'Section 34', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1126/section-43017.html' },
  { key: 'disability-35', actId: 'act_disability_rights_2013', sec: 'Section 35', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1126/section-43018.html' },
  { key: 'disability-36', actId: 'act_disability_rights_2013', sec: 'Section 36', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1126/section-43019.html' },
  { key: 'disability-37', actId: 'act_disability_rights_2013', sec: 'Section 37', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1126/section-43020.html' },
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
  fs.writeFileSync('scripts/tier7_extracted.json', JSON.stringify(out, null, 2), 'utf8');
  console.log(`\nSaved scripts/tier7_extracted.json (${out.length}/${targets.length})`);
}

run().catch((e) => { console.error(e); process.exit(1); });
