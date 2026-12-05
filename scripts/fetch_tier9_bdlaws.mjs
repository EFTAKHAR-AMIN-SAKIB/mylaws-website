import fs from 'node:fs';

try { fs.unlinkSync('scripts/_t9_filter.txt'); } catch {}

const targets = [
  // 1. Cyber Protection Act, 2026 (act-1710, replacing repealed 2025 Ordinance act-1538) — 12 sections (10 refreshed + 2 new)
  { key: 'cyber-protection-core', actId: 'act_cyber_protection_2026', sec: 'Section 50', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57990.html' },
  { key: 'cyber-prot-17', actId: 'act_cyber_protection_2026', sec: 'Section 17', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57958.html' },
  { key: 'cyber-prot-18', actId: 'act_cyber_protection_2026', sec: 'Section 18', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57959.html' },
  { key: 'cyber-prot-20', actId: 'act_cyber_protection_2026', sec: 'Section 20', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57961.html' },
  { key: 'cyber-prot-21', actId: 'act_cyber_protection_2026', sec: 'Section 21', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57962.html' },
  { key: 'cyber-prot-22', actId: 'act_cyber_protection_2026', sec: 'Section 22', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57963.html' },
  { key: 'cyber-prot-24', actId: 'act_cyber_protection_2026', sec: 'Section 24', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57965.html' },
  { key: 'cyber-prot-25', actId: 'act_cyber_protection_2026', sec: 'Section 25', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57966.html' },
  { key: 'cyber-prot-28', actId: 'act_cyber_protection_2026', sec: 'Section 28', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57969.html' },
  { key: 'cyber-prot-30', actId: 'act_cyber_protection_2026', sec: 'Section 30', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57971.html' },
  { key: 'cyber-prot-46', actId: 'act_cyber_protection_2026', sec: 'Section 46', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57986.html' },
  { key: 'cyber-prot-51', actId: 'act_cyber_protection_2026', sec: 'Section 51', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1710/section-57991.html' },

  // 2. Local Government (Pourashava) Act, 2009 (act-1024) — 6 sections
  { key: 'pouro-53', actId: 'act_pourashava_2009', sec: 'Section 53', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1024/section-39487.html' },
  { key: 'pouro-79', actId: 'act_pourashava_2009', sec: 'Section 79', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1024/section-39459.html' },
  { key: 'pouro-98', actId: 'act_pourashava_2009', sec: 'Section 98', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1024/section-39439.html' },
  { key: 'pouro-104', actId: 'act_pourashava_2009', sec: 'Section 104', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1024/section-39437.html' },
  { key: 'pouro-118', actId: 'act_pourashava_2009', sec: 'Section 118', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1024/section-39419.html' },
  { key: 'pouro-124', actId: 'act_pourashava_2009', sec: 'Section 124', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1024/section-39416.html' },

  // 3. Public Service Act, 2018 (act-1271, with 2026 amendments) — 8 sections
  { key: 'psa-25', actId: 'act_public_service_2018', sec: 'Section 25', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1271/section-48153.html' },
  { key: 'psa-31', actId: 'act_public_service_2018', sec: 'Section 31', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1271/section-48159.html' },
  { key: 'psa-32', actId: 'act_public_service_2018', sec: 'Section 32', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1271/section-48160.html' },
  { key: 'psa-34', actId: 'act_public_service_2018', sec: 'Section 34', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1271/section-48162.html' },
  { key: 'psa-39', actId: 'act_public_service_2018', sec: 'Section 39', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1271/section-48167.html' },
  { key: 'psa-41', actId: 'act_public_service_2018', sec: 'Section 41', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1271/section-48169.html' },
  { key: 'psa-43', actId: 'act_public_service_2018', sec: 'Section 43', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1271/section-48171.html' },
  { key: 'psa-50', actId: 'act_public_service_2018', sec: 'Section 50', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1271/section-48178.html' },

  // 4. The Partnership Act, 1932 (act-157) — 7 sections
  { key: 'partner-4', actId: 'act_partnership_1932', sec: 'Section 4', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-157/section-5507.html' },
  { key: 'partner-14', actId: 'act_partnership_1932', sec: 'Section 14', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-157/section-5527.html' },
  { key: 'partner-18', actId: 'act_partnership_1932', sec: 'Section 18', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-157/section-5532.html' },
  { key: 'partner-25', actId: 'act_partnership_1932', sec: 'Section 25', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-157/section-5539.html' },
  { key: 'partner-42', actId: 'act_partnership_1932', sec: 'Section 42', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-157/section-5572.html' },
  { key: 'partner-44', actId: 'act_partnership_1932', sec: 'Section 44', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-157/section-5574.html' },
  { key: 'partner-69', actId: 'act_partnership_1932', sec: 'Section 69', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-157/section-25278.html' },

  // 5. National Human Rights Commission Act, 2026 (act-1736) — 7 sections
  { key: 'nhrc-13', actId: 'act_nhrc_2026', sec: 'Section 13', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1736/section-59582.html' },
  { key: 'nhrc-14', actId: 'act_nhrc_2026', sec: 'Section 14', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1736/section-59584.html' },
  { key: 'nhrc-15', actId: 'act_nhrc_2026', sec: 'Section 15', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1736/section-59586.html' },
  { key: 'nhrc-16', actId: 'act_nhrc_2026', sec: 'Section 16', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1736/section-59589.html' },
  { key: 'nhrc-17', actId: 'act_nhrc_2026', sec: 'Section 17', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1736/section-59591.html' },
  { key: 'nhrc-18', actId: 'act_nhrc_2026', sec: 'Section 18', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1736/section-59592.html' },
  { key: 'nhrc-24', actId: 'act_nhrc_2026', sec: 'Section 24', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1736/section-59609.html' },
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
    console.log(`Fetched ${item.key.padEnd(22)} | len=${String(item.text.length).padStart(5)} | ${item.head.slice(0, 50)}`);
    out.push(item);
    await new Promise((r) => setTimeout(r, 80));
  }
  fs.writeFileSync('scripts/tier9_extracted.json', JSON.stringify(out, null, 2), 'utf8');
  console.log(`\nSaved scripts/tier9_extracted.json (${out.length}/${targets.length})`);
}

run().catch((e) => { console.error(e); process.exit(1); });
