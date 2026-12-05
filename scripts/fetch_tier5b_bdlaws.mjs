import fs from 'node:fs';

const targets = [
  // 1. Drugs and Cosmetics Act, 2023 (act-1447) — 12 sections
  { key: 'drugs-2023-14', actId: 'act_drugs_cosmetics_2023', sec: 'Section 14', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1447/section-52471.html' },
  { key: 'drugs-2023-37', actId: 'act_drugs_cosmetics_2023', sec: 'Section 37', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1447/section-52494.html' },
  { key: 'drugs-2023-38', actId: 'act_drugs_cosmetics_2023', sec: 'Section 38', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1447/section-52495.html' },
  { key: 'drugs-2023-39', actId: 'act_drugs_cosmetics_2023', sec: 'Section 39', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1447/section-52496.html' },
  { key: 'drugs-2023-40', actId: 'act_drugs_cosmetics_2023', sec: 'Section 40', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1447/section-52497.html' },
  { key: 'drugs-2023-45', actId: 'act_drugs_cosmetics_2023', sec: 'Section 45', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1447/section-52502.html' },
  { key: 'drugs-2023-54', actId: 'act_drugs_cosmetics_2023', sec: 'Section 54', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1447/section-52511.html' },
  { key: 'drugs-2023-59', actId: 'act_drugs_cosmetics_2023', sec: 'Section 59', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1447/section-52516.html' },
  { key: 'drugs-2023-63', actId: 'act_drugs_cosmetics_2023', sec: 'Section 63', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1447/section-52520.html' },
  { key: 'drugs-2023-70', actId: 'act_drugs_cosmetics_2023', sec: 'Section 70', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1447/section-52527.html' },
  { key: 'drugs-2023-72', actId: 'act_drugs_cosmetics_2023', sec: 'Section 72', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1447/section-52529.html' },
  { key: 'drugs-2023-82', actId: 'act_drugs_cosmetics_2023', sec: 'Section 82', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1447/section-52539.html' },

  // 2. Overseas Employment and Migrants Act, 2013 (act-1131) — 9 sections
  { key: 'migrants-14a', actId: 'act_overseas_employment_2013', sec: 'Section 14A', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1131/section-52936.html' },
  { key: 'migrants-15', actId: 'act_overseas_employment_2013', sec: 'Section 15', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1131/section-43315.html' },
  { key: 'migrants-21', actId: 'act_overseas_employment_2013', sec: 'Section 21', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1131/section-43288.html' },
  { key: 'migrants-22', actId: 'act_overseas_employment_2013', sec: 'Section 22', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1131/section-43291.html' },
  { key: 'migrants-27', actId: 'act_overseas_employment_2013', sec: 'Section 27', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1131/section-43299.html' },
  { key: 'migrants-28', actId: 'act_overseas_employment_2013', sec: 'Section 28', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1131/section-43301.html' },
  { key: 'migrants-31', actId: 'act_overseas_employment_2013', sec: 'Section 31', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1131/section-43321.html' },
  { key: 'migrants-33', actId: 'act_overseas_employment_2013', sec: 'Section 33', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1131/section-43327.html' },
  { key: 'migrants-43', actId: 'act_overseas_employment_2013', sec: 'Section 43', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1131/section-43307.html' },

  // 3. Artha Rin Adalat Ain, 2003 (act-901) — 8 sections
  { key: 'artharin-5', actId: 'act_artha_rin_2003', sec: 'Section 5', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-901/section-28556.html' },
  { key: 'artharin-12', actId: 'act_artha_rin_2003', sec: 'Section 12', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-901/section-28563.html' },
  { key: 'artharin-22', actId: 'act_artha_rin_2003', sec: 'Section 22', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-901/section-28573.html' },
  { key: 'artharin-32', actId: 'act_artha_rin_2003', sec: 'Section 32', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-901/section-28583.html' },
  { key: 'artharin-33', actId: 'act_artha_rin_2003', sec: 'Section 33', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-901/section-28584.html' },
  { key: 'artharin-34', actId: 'act_artha_rin_2003', sec: 'Section 34', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-901/section-28585.html' },
  { key: 'artharin-41', actId: 'act_artha_rin_2003', sec: 'Section 41', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-901/section-28592.html' },
  { key: 'artharin-47', actId: 'act_artha_rin_2003', sec: 'Section 47', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-901/section-28598.html' },

  // 4. Microcredit Regulatory Authority Act, 2006 (act-947) — 4 sections
  { key: 'mra-15', actId: 'act_microcredit_2006', sec: 'Section 15', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-947/section-28665.html' },
  { key: 'mra-17', actId: 'act_microcredit_2006', sec: 'Section 17', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-947/section-28667.html' },
  { key: 'mra-24', actId: 'act_microcredit_2006', sec: 'Section 24', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-947/section-28674.html' },
  { key: 'mra-35', actId: 'act_microcredit_2006', sec: 'Section 35', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-947/section-28685.html' },

  // 5. Village Courts Act, 2006 (act-938) — 8 sections
  { key: 'gram-3', actId: 'act_village_courts_2006', sec: 'Section 3', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-938/section-27435.html' },
  { key: 'gram-4', actId: 'act_village_courts_2006', sec: 'Section 4', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-938/section-27436.html' },
  { key: 'gram-6', actId: 'act_village_courts_2006', sec: 'Section 6', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-938/section-27438.html' },
  { key: 'gram-6a', actId: 'act_village_courts_2006', sec: 'Section 6A', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-938/section-43504.html' },
  { key: 'gram-7', actId: 'act_village_courts_2006', sec: 'Section 7', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-938/section-27439.html' },
  { key: 'gram-8', actId: 'act_village_courts_2006', sec: 'Section 8', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-938/section-27440.html' },
  { key: 'gram-9a', actId: 'act_village_courts_2006', sec: 'Section 9A', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-938/section-43507.html' },
  { key: 'gram-14', actId: 'act_village_courts_2006', sec: 'Section 14', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-938/section-27446.html' },

  // 6. Administrative Tribunals Act, 1980 (act-613) — 5 sections
  { key: 'admin-trib-4', actId: 'act_admin_tribunal_1980', sec: 'Section 4', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-613/section-11392.html' },
  { key: 'admin-trib-5', actId: 'act_admin_tribunal_1980', sec: 'Section 5', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-613/section-11393.html' },
  { key: 'admin-trib-6', actId: 'act_admin_tribunal_1980', sec: 'Section 6', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-613/section-11394.html' },
  { key: 'admin-trib-6a', actId: 'act_admin_tribunal_1980', sec: 'Section 6A', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-613/section-11395.html' },
  { key: 'admin-trib-10', actId: 'act_admin_tribunal_1980', sec: 'Section 10', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-613/section-11401.html' },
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
    .replace(/&zwj;/g, '');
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
    await new Promise((r) => setTimeout(r, 100));
  }
  fs.writeFileSync('scripts/tier5b_extracted.json', JSON.stringify(out, null, 2), 'utf8');
  console.log(`\nSaved scripts/tier5b_extracted.json (${out.length}/${targets.length})`);
}

run().catch((e) => { console.error(e); process.exit(1); });
