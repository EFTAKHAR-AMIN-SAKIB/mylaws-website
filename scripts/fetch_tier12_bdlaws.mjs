import fs from 'node:fs';

const targets = [
  // 1. Land Reforms Act, 2023 (act-1455)
  { key: 'landref-4', actId: 'act_land_reforms_2023', sec: 'Section 4', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1455/section-52795.html' },
  { key: 'landref-5', actId: 'act_land_reforms_2023', sec: 'Section 5', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1455/section-52796.html' },
  { key: 'landref-6', actId: 'act_land_reforms_2023', sec: 'Section 6', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1455/section-52797.html' },
  { key: 'landref-8', actId: 'act_land_reforms_2023', sec: 'Section 8', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1455/section-52798.html' },
  { key: 'landref-12', actId: 'act_land_reforms_2023', sec: 'Section 12', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1455/section-52802.html' },
  { key: 'landref-13', actId: 'act_land_reforms_2023', sec: 'Section 13', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1455/section-52803.html' },
  { key: 'landref-16', actId: 'act_land_reforms_2023', sec: 'Section 16', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1455/section-52806.html' },

  // 2. Agricultural Land Protection Act, 2026 (act-1679)
  { key: 'agriland-7', actId: 'act_agricultural_land_protection_2026', sec: 'Section 7', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1679/section-57122.html' },
  { key: 'agriland-10', actId: 'act_agricultural_land_protection_2026', sec: 'Section 10', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1679/section-57125.html' },
  { key: 'agriland-11', actId: 'act_agricultural_land_protection_2026', sec: 'Section 11', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1679/section-57126.html' },
  { key: 'agriland-14', actId: 'act_agricultural_land_protection_2026', sec: 'Section 14', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1679/section-57129.html' },

  // 3. Enforced Disappearance Prevention & Redress Act, 2026 (act-1737)
  { key: 'disapp-4', actId: 'act_enforced_disappearance_2026', sec: 'Section 4', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1737/section-59575.html' },
  { key: 'disapp-5', actId: 'act_enforced_disappearance_2026', sec: 'Section 5', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1737/section-59577.html' },
  { key: 'disapp-6', actId: 'act_enforced_disappearance_2026', sec: 'Section 6', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1737/section-59579.html' },
  { key: 'disapp-8', actId: 'act_enforced_disappearance_2026', sec: 'Section 8', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1737/section-59583.html' },
  { key: 'disapp-16', actId: 'act_enforced_disappearance_2026', sec: 'Section 16', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1737/section-59597.html' },

  // 4. Human Trafficking & Migrant Smuggling Prevention Act, 2026 (act-1684)
  { key: 'traffick-6', actId: 'act_human_trafficking_2026', sec: 'Section 6', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1684/section-57188.html' },
  { key: 'traffick-9', actId: 'act_human_trafficking_2026', sec: 'Section 9', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1684/section-57191.html' },
  { key: 'traffick-15', actId: 'act_human_trafficking_2026', sec: 'Section 15', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1684/section-57197.html' },
  { key: 'traffick-24', actId: 'act_human_trafficking_2026', sec: 'Section 24', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1684/section-57206.html' },

  // 5. BMDC Act, 2010 (act-1065) & Medical Practice & Private Clinics Ordinance, 1982 (act-620)
  { key: 'bmdc-22', actId: 'act_bmdc_2010', sec: 'Section 22', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1065/section-41037.html' },
  { key: 'bmdc-23', actId: 'act_bmdc_2010', sec: 'Section 23', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1065/section-41038.html' },
  { key: 'bmdc-29', actId: 'act_bmdc_2010', sec: 'Section 29', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1065/section-41044.html' },
  { key: 'clinic-3', actId: 'act_private_clinics_1982', sec: 'Section 3', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-620/section-11783.html' },
  { key: 'clinic-7', actId: 'act_private_clinics_1982', sec: 'Section 7', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-620/section-11787.html' },
  { key: 'clinic-8', actId: 'act_private_clinics_1982', sec: 'Section 8', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-620/section-11788.html' },

  // 6. Smoking & Tobacco Control Act, 2005 (2026 Consolidated, act-927)
  { key: 'tobacco-4', actId: 'act_tobacco_control_2005', sec: 'Section 4', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-927/section-27987.html' },
  { key: 'tobacco-6a', actId: 'act_tobacco_control_2005', sec: 'Section 6A', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-927/section-42684.html' },
  { key: 'tobacco-6b', actId: 'act_tobacco_control_2005', sec: 'Section 6B', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-927/section-56216.html' },

  // 7. Bangladesh Labour Act, 2006 (2026 Consolidated, act-952) WPPF & Trade Union
  { key: 'labour-176', actId: 'act_labour_2006', sec: 'Section 176', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-952/section-26243.html' },
  { key: 'labour-196a', actId: 'act_labour_2006', sec: 'Section 196A', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-952/section-48607.html' },
  { key: 'labour-232', actId: 'act_labour_2006', sec: 'Section 232', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-952/section-26285.html' },
  { key: 'labour-234', actId: 'act_labour_2006', sec: 'Section 234', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-952/section-26287.html' },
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
  fs.writeFileSync('scripts/tier12_extracted.json', JSON.stringify(results, null, 2), 'utf8');
  console.log(`Saved scripts/tier12_extracted.json (${results.length}/${targets.length})`);
  for (const r of results) {
    console.log(`- ${r.key} (${r.sec}): ${r.heading.slice(0, 55)} | len=${r.text.length}`);
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
