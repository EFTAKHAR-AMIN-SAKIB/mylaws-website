import fs from 'node:fs';

const targets = [
  // 1. Penal Code, 1860 (act-11) — 14 sections
  { key: 'penal-279', actId: 'act_penal_code_1860', sec: 'Section 279', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-11/section-3097.html' },
  { key: 'penal-302', actId: 'act_penal_code_1860', sec: 'Section 302', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-11/section-3131.html' },
  { key: 'penal-304', actId: 'act_penal_code_1860', sec: 'Section 304', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-11/section-3133.html' },
  { key: 'penal-304a', actId: 'act_penal_code_1860', sec: 'Section 304A', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-11/section-3134.html' },
  { key: 'penal-307', actId: 'act_penal_code_1860', sec: 'Section 307', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-11/section-3138.html' },
  { key: 'penal-351', actId: 'act_penal_code_1860', sec: 'Section 351', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-11/section-3204.html' },
  { key: 'penal-363', actId: 'act_penal_code_1860', sec: 'Section 363', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-11/section-3216.html' },
  { key: 'penal-365', actId: 'act_penal_code_1860', sec: 'Section 365', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-11/section-3219.html' },
  { key: 'penal-390', actId: 'act_penal_code_1860', sec: 'Section 390', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-11/section-3246.html' },
  { key: 'penal-392', actId: 'act_penal_code_1860', sec: 'Section 392', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-11/section-3250.html' },
  { key: 'penal-395', actId: 'act_penal_code_1860', sec: 'Section 395', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-11/section-3253.html' },
  { key: 'penal-409', actId: 'act_penal_code_1860', sec: 'Section 409', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-11/section-3274.html' },
  { key: 'penal-457', actId: 'act_penal_code_1860', sec: 'Section 457', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-11/section-3436.html' },
  { key: 'penal-498', actId: 'act_penal_code_1860', sec: 'Section 498', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-11/section-3535.html' },

  // 2. CrPC, 1898 (act-75) — 11 sections
  { key: 'crpc-98', actId: 'act_crpc_1898', sec: 'Section 98', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-14873.html' },
  { key: 'crpc-100', actId: 'act_crpc_1898', sec: 'Section 100', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-14884.html' },
  { key: 'crpc-133', actId: 'act_crpc_1898', sec: 'Section 133', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-20765.html' },
  { key: 'crpc-164', actId: 'act_crpc_1898', sec: 'Section 164', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-20858.html' },
  { key: 'crpc-174', actId: 'act_crpc_1898', sec: 'Section 174', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-20870.html' },
  { key: 'crpc-190', actId: 'act_crpc_1898', sec: 'Section 190', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-21014.html' },
  { key: 'crpc-241a', actId: 'act_crpc_1898', sec: 'Section 241A', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-21263.html' },
  { key: 'crpc-250', actId: 'act_crpc_1898', sec: 'Section 250', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-21277.html' },
  { key: 'crpc-265c', actId: 'act_crpc_1898', sec: 'Section 265C', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-21330.html' },
  { key: 'crpc-403', actId: 'act_crpc_1898', sec: 'Section 403', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-21632.html' },
  { key: 'crpc-491', actId: 'act_crpc_1898', sec: 'Section 491', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-21977.html' },

  // 3. CPC, 1908 (act-86) — 12 active sections
  { key: 'cpc-10', actId: 'act_cpc_1908', sec: 'Section 10', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-86/section-13605.html' },
  { key: 'cpc-20', actId: 'act_cpc_1908', sec: 'Section 20', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-86/section-13622.html' },
  { key: 'cpc-35a', actId: 'act_cpc_1908', sec: 'Section 35A', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-86/section-13710.html' },
  { key: 'cpc-60', actId: 'act_cpc_1908', sec: 'Section 60', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-86/section-24418.html' },
  { key: 'cpc-94', actId: 'act_cpc_1908', sec: 'Section 94', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-86/section-15266.html' },
  { key: 'cpc-95', actId: 'act_cpc_1908', sec: 'Section 95', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-86/section-15267.html' },
  { key: 'cpc-96', actId: 'act_cpc_1908', sec: 'Section 96', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-86/section-15275.html' },
  { key: 'cpc-104', actId: 'act_cpc_1908', sec: 'Section 104', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-86/section-15306.html' },
  { key: 'cpc-114', actId: 'act_cpc_1908', sec: 'Section 114', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-86/section-15355.html' },
  { key: 'cpc-121', actId: 'act_cpc_1908', sec: 'Section 121', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-86/section-15392.html' },
  { key: 'cpc-144', actId: 'act_cpc_1908', sec: 'Section 144', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-86/section-15440.html' },
  { key: 'cpc-152', actId: 'act_cpc_1908', sec: 'Section 152', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-86/section-15448.html' },

  // 4. Evidence Act, 1872 (act-24) — 7 sections
  { key: 'evidence-27', actId: 'act_evidence_1872', sec: 'Section 27', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-24/section-4781.html' },
  { key: 'evidence-32', actId: 'act_evidence_1872', sec: 'Section 32', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-24/section-8407.html' },
  { key: 'evidence-91', actId: 'act_evidence_1872', sec: 'Section 91', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-24/section-5107.html' },
  { key: 'evidence-92', actId: 'act_evidence_1872', sec: 'Section 92', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-24/section-5108.html' },
  { key: 'evidence-115', actId: 'act_evidence_1872', sec: 'Section 115', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-24/section-5147.html' },
  { key: 'evidence-132', actId: 'act_evidence_1872', sec: 'Section 132', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-24/section-5206.html' },
  { key: 'evidence-145', actId: 'act_evidence_1872', sec: 'Section 145', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-24/section-5261.html' },

  // 5. Contract Act, 1872 (act-26) — 7 sections
  { key: 'contract-56', actId: 'act_contract_1872', sec: 'Section 56', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-26/section-239.html' },
  { key: 'contract-124', actId: 'act_contract_1872', sec: 'Section 124', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-26/section-264.html' },
  { key: 'contract-126', actId: 'act_contract_1872', sec: 'Section 126', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-26/section-266.html' },
  { key: 'contract-128', actId: 'act_contract_1872', sec: 'Section 128', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-26/section-268.html' },
  { key: 'contract-148', actId: 'act_contract_1872', sec: 'Section 148', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-26/section-288.html' },
  { key: 'contract-151', actId: 'act_contract_1872', sec: 'Section 151', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-26/section-291.html' },
  { key: 'contract-182', actId: 'act_contract_1872', sec: 'Section 182', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-26/section-325.html' },

  // 6. Nari o Shishu Nirjatan Daman Ain, 2000 (act-835) — 3 sections
  { key: 'nari-shishu-11', actId: 'act_nari_o_shishu_2000', sec: 'Section 11', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-835/section-32526.html' },
  { key: 'nari-shishu-18', actId: 'act_nari_o_shishu_2000', sec: 'Section 18', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-835/section-32533.html' },
  { key: 'nari-shishu-20', actId: 'act_nari_o_shishu_2000', sec: 'Section 20', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-835/section-32535.html' },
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
    await new Promise((r) => setTimeout(r, 90));
  }
  fs.writeFileSync('scripts/tier6_extracted.json', JSON.stringify(out, null, 2), 'utf8');
  console.log(`\nSaved scripts/tier6_extracted.json (${out.length}/${targets.length})`);
}

run().catch((e) => { console.error(e); process.exit(1); });
