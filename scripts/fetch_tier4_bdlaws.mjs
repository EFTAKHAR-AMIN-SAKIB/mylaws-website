import fs from 'node:fs';

const targets = [
  // 1. Evidence Act, 1872 (act-24) — Police Confessions & Digital Evidence (2022 Amendment)
  { key: 'evidence-24', actId: 'act_evidence_1872', sec: '24', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-24/section-4778.html' },
  { key: 'evidence-25', actId: 'act_evidence_1872', sec: '25', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-24/section-4779.html' },
  { key: 'evidence-26', actId: 'act_evidence_1872', sec: '26', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-24/section-4780.html' },
  { key: 'evidence-45a', actId: 'act_evidence_1872', sec: '45A', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-24/section-51386.html' },
  { key: 'evidence-65a', actId: 'act_evidence_1872', sec: '65A', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-24/section-51388.html' },
  { key: 'evidence-65b', actId: 'act_evidence_1872', sec: '65B', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-24/section-51389.html' },
  { key: 'evidence-85a', actId: 'act_evidence_1872', sec: '85A', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-24/section-51394.html' },
  { key: 'evidence-101', actId: 'act_evidence_1872', sec: '101', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-24/section-5120.html' },

  // 2. Code of Civil Procedure, 1908 (act-86)
  { key: 'cpc-9', actId: 'act_cpc_1908', sec: '9', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-86/section-13604.html' },
  { key: 'cpc-11', actId: 'act_cpc_1908', sec: '11', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-86/section-13606.html' },
  { key: 'cpc-80', actId: 'act_cpc_1908', sec: '80', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-86/section-15124.html' },
  { key: 'cpc-89a', actId: 'act_cpc_1908', sec: '89A', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-86/section-15219.html' },
  { key: 'cpc-115', actId: 'act_cpc_1908', sec: '115', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-86/section-15356.html' },
  { key: 'cpc-151', actId: 'act_cpc_1908', sec: '151', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-86/section-15447.html' },

  // 3. Environment Conservation Act, 1995 (act-791)
  { key: 'env-6a', actId: 'act_environment_1995', sec: '6A', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-791/section-28760.html' },
  { key: 'env-6b', actId: 'act_environment_1995', sec: '6B', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-791/section-41083.html' },
  { key: 'env-6e', actId: 'act_environment_1995', sec: '6E', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-791/section-41086.html' },
  { key: 'env-8', actId: 'act_environment_1995', sec: '8', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-791/section-28762.html' },
  { key: 'env-12', actId: 'act_environment_1995', sec: '12', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-791/section-28766.html' },
  { key: 'env-15', actId: 'act_environment_1995', sec: '15', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-791/section-28769.html' },
  { key: 'env-17', actId: 'act_environment_1995', sec: '17', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-791/section-28772.html' },

  // 4. Anti-Corruption Commission Act, 2004 (act-914)
  { key: 'acc-17', actId: 'act_acc_2004', sec: '17', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-914/section-26985.html' },
  { key: 'acc-27', actId: 'act_acc_2004', sec: '27', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-914/section-27000.html' },
  { key: 'acc-28a', actId: 'act_acc_2004', sec: '28A', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-914/section-43707.html' },
  { key: 'acc-28b', actId: 'act_acc_2004', sec: '28B', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-914/section-43708.html' },
  { key: 'acc-28c', actId: 'act_acc_2004', sec: '28C', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-914/section-43709.html' },
];

function decodeHtml(buf) {
  const b = Buffer.from(buf);
  if (b[0] === 0xff && b[1] === 0xfe) return b.toString('utf16le');
  if (b[0] === 0xfe && b[1] === 0xff) { b.swap16(); return b.toString('utf16le'); }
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
  return html.slice(i, i + 12000);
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
    console.log(`Fetched ${item.key.padEnd(16)} | len=${String(item.text.length).padStart(4)} | ${item.head.slice(0, 60)}`);
    out.push(item);
    await new Promise((r) => setTimeout(r, 110));
  }
  fs.writeFileSync('scripts/tier4_extracted.json', JSON.stringify(out, null, 2), 'utf8');
  console.log(`\nSaved scripts/tier4_extracted.json (${out.length}/${targets.length})`);
}

run().catch(console.error);
