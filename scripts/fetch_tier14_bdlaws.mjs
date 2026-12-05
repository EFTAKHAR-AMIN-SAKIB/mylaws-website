import fs from 'node:fs';

const targets = [
  // 1. CrPC 1898 (act-75, consolidated with 2026 Amendment Act-1640)
  { key: 'crpc-46a', actId: 'act_crpc_1898', sec: 'Section 46A', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-55082.html' },
  { key: 'crpc-46b', actId: 'act_crpc_1898', sec: 'Section 46B', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-55083.html' },
  { key: 'crpc-46c', actId: 'act_crpc_1898', sec: 'Section 46C', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-55084.html' },
  { key: 'crpc-46e', actId: 'act_crpc_1898', sec: 'Section 46E', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-55086.html' },
  { key: 'crpc-54', actId: 'act_crpc_1898', sec: 'Section 54', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-14518.html' },
  { key: 'crpc-54a', actId: 'act_crpc_1898', sec: 'Section 54A', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-55087.html' },
  { key: 'crpc-167', actId: 'act_crpc_1898', sec: 'Section 167', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-20861.html' },
  { key: 'crpc-167a', actId: 'act_crpc_1898', sec: 'Section 167A', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-55089.html' },
  { key: 'crpc-173a', actId: 'act_crpc_1898', sec: 'Section 173A', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-55013.html' },
  { key: 'crpc-173b', actId: 'act_crpc_1898', sec: 'Section 173B', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-55090.html' },
  { key: 'crpc-498', actId: 'act_crpc_1898', sec: 'Section 498', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-75/section-22018.html' },

  // 2. Nari o Shishu 2000 (act-835, consolidated 2026) & Narcotics 2018 (act-1276, consolidated 2026)
  { key: 'nari-shishu-24a', actId: 'act_nari_o_shishu_2000', sec: 'Section 24A', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-835/section-54457.html' },
  { key: 'nari-shishu-26a', actId: 'act_nari_o_shishu_2000', sec: 'Section 26A', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-835/section-54459.html' },
  { key: 'nari-shishu-32b', actId: 'act_nari_o_shishu_2000', sec: 'Section 32B', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-835/section-54461.html' },
  { key: 'narcotics-2018-36a', actId: 'act_narcotics_2018', sec: 'Section 36A', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1276/section-59352.html' },
  { key: 'narcotics-2018-39', actId: 'act_narcotics_2018', sec: 'Section 39', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1276/section-48378.html' },

  // 3. Acid Crime Prevention Act, 2002 (act-883)
  { key: 'acid-4', actId: 'act_acid_crime_2002', sec: 'Section 4', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-883/section-27421.html' },
  { key: 'acid-5', actId: 'act_acid_crime_2002', sec: 'Section 5', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-883/section-27422.html' },
  { key: 'acid-6', actId: 'act_acid_crime_2002', sec: 'Section 6', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-883/section-27423.html' },
  { key: 'acid-8', actId: 'act_acid_crime_2002', sec: 'Section 8', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-883/section-27425.html' },
  { key: 'acid-9', actId: 'act_acid_crime_2002', sec: 'Section 9', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-883/section-27426.html' },
  { key: 'acid-14', actId: 'act_acid_crime_2002', sec: 'Section 14', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-883/section-27431.html' },
  { key: 'acid-23', actId: 'act_acid_crime_2002', sec: 'Section 23', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-883/section-27461.html' },

  // 4. Law & Order Disruption Offences (Speedy Trial) Act, 2002 (act-888)
  { key: 'speedy-lo-2', actId: 'act_speedy_trial_law_order_2002', sec: 'Section 2', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-888/section-27668.html' },
  { key: 'speedy-lo-4', actId: 'act_speedy_trial_law_order_2002', sec: 'Section 4', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-888/section-27670.html' },
  { key: 'speedy-lo-6', actId: 'act_speedy_trial_law_order_2002', sec: 'Section 6', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-888/section-27672.html' },
  { key: 'speedy-lo-10', actId: 'act_speedy_trial_law_order_2002', sec: 'Section 10', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-888/section-27676.html' },
  { key: 'speedy-lo-13', actId: 'act_speedy_trial_law_order_2002', sec: 'Section 13', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-888/section-27679.html' },
  { key: 'speedy-lo-14', actId: 'act_speedy_trial_law_order_2002', sec: 'Section 14', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-888/section-27680.html' },

  // 5. Speedy Trial Tribunal Act, 2002 (act-896)
  { key: 'speedy-trib-5', actId: 'act_speedy_trial_tribunal_2002', sec: 'Section 5', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-896/section-28089.html' },
  { key: 'speedy-trib-6', actId: 'act_speedy_trial_tribunal_2002', sec: 'Section 6', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-896/section-28090.html' },
  { key: 'speedy-trib-10', actId: 'act_speedy_trial_tribunal_2002', sec: 'Section 10', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-896/section-28110.html' },
  { key: 'speedy-trib-14', actId: 'act_speedy_trial_tribunal_2002', sec: 'Section 14', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-896/section-28114.html' },
  { key: 'speedy-trib-16', actId: 'act_speedy_trial_tribunal_2002', sec: 'Section 16', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-896/section-28116.html' },

  // 6. Anti-Terrorism Act, 2009 (act-1009, consolidated with 2026 Amendment Act-1657)
  { key: 'ata-6', actId: 'act_anti_terrorism_2009', sec: 'Section 6', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1009/section-39307.html' },
  { key: 'ata-7', actId: 'act_anti_terrorism_2009', sec: 'Section 7', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1009/section-39299.html' },
  { key: 'ata-18', actId: 'act_anti_terrorism_2009', sec: 'Section 18', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1009/section-39266.html' },
  { key: 'ata-20', actId: 'act_anti_terrorism_2009', sec: 'Section 20', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1009/section-39292.html' },
  { key: 'ata-23a', actId: 'act_anti_terrorism_2009', sec: 'Section 23A', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1009/section-42688.html' },
  { key: 'ata-28', actId: 'act_anti_terrorism_2009', sec: 'Section 28', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1009/section-39285.html' },
  { key: 'ata-32', actId: 'act_anti_terrorism_2009', sec: 'Section 32', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1009/section-39283.html' },
  { key: 'ata-39', actId: 'act_anti_terrorism_2009', sec: 'Section 39', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1009/section-39273.html' },

  // 7. Mobile Court Act, 2009 (act-1025)
  { key: 'mobile-court-6', actId: 'act_mobile_court_2009', sec: 'Section 6', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1025/section-40351.html' },
  { key: 'mobile-court-7', actId: 'act_mobile_court_2009', sec: 'Section 7', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1025/section-40352.html' },
  { key: 'mobile-court-8', actId: 'act_mobile_court_2009', sec: 'Section 8', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1025/section-39549.html' },
  { key: 'mobile-court-10', actId: 'act_mobile_court_2009', sec: 'Section 10', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1025/section-40354.html' },
  { key: 'mobile-court-13', actId: 'act_mobile_court_2009', sec: 'Section 13', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1025/section-39552.html' },

  // 8. Special Powers Act, 1974 (act-462)
  { key: 'spa-15', actId: 'act_special_powers_1974', sec: 'Section 15', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-462/section-11085.html' },
  { key: 'spa-25', actId: 'act_special_powers_1974', sec: 'Section 25', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-462/section-11095.html' },
  { key: 'spa-25a', actId: 'act_special_powers_1974', sec: 'Section 25A', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-462/section-11096.html' },
  { key: 'spa-25b', actId: 'act_special_powers_1974', sec: 'Section 25B', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-462/section-11097.html' },
  { key: 'spa-26', actId: 'act_special_powers_1974', sec: 'Section 26', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-462/section-11101.html' },
  { key: 'spa-32', actId: 'act_special_powers_1974', sec: 'Section 32', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-462/section-11108.html' },

  // 9. Explosive Substances Act, 1908 (act-87)
  { key: 'explosive-3', actId: 'act_explosive_substances_1908', sec: 'Section 3', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-87/section-25831.html' },
  { key: 'explosive-4', actId: 'act_explosive_substances_1908', sec: 'Section 4', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-87/section-6361.html' },
  { key: 'explosive-5', actId: 'act_explosive_substances_1908', sec: 'Section 5', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-87/section-6362.html' },
  { key: 'explosive-6a', actId: 'act_explosive_substances_1908', sec: 'Section 6A', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-87/section-6365.html' },

  // 10. Fire Prevention and Extinction Act, 2003 (act-900)
  { key: 'fire-4', actId: 'act_fire_prevention_2003', sec: 'Section 4', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-900/section-28224.html' },
  { key: 'fire-7', actId: 'act_fire_prevention_2003', sec: 'Section 7', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-900/section-28227.html' },
  { key: 'fire-17', actId: 'act_fire_prevention_2003', sec: 'Section 17', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-900/section-28272.html' },
  { key: 'fire-18', actId: 'act_fire_prevention_2003', sec: 'Section 18', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-900/section-28273.html' },
  { key: 'fire-19', actId: 'act_fire_prevention_2003', sec: 'Section 19', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-900/section-28274.html' },
  { key: 'fire-21', actId: 'act_fire_prevention_2003', sec: 'Section 21', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-900/section-28276.html' },

  // 11. Food Hoarding & Prejudicial Activities Prevention Act, 2023 (act-1438)
  { key: 'food-hoard-3', actId: 'act_food_hoarding_2023', sec: 'Section 3', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1438/section-52075.html' },
  { key: 'food-hoard-4', actId: 'act_food_hoarding_2023', sec: 'Section 4', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1438/section-52076.html' },
  { key: 'food-hoard-7', actId: 'act_food_hoarding_2023', sec: 'Section 7', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1438/section-52079.html' },
  { key: 'food-hoard-14', actId: 'act_food_hoarding_2023', sec: 'Section 14', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1438/section-52086.html' },
  { key: 'food-hoard-17', actId: 'act_food_hoarding_2023', sec: 'Section 17', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1438/section-52089.html' },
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
  fs.writeFileSync('scripts/tier14_extracted.json', JSON.stringify(results, null, 2), 'utf8');
  console.log(`Saved scripts/tier14_extracted.json (${results.length}/${targets.length})`);
  for (const r of results) {
    console.log(`- ${r.key} (${r.sec}): ${r.heading.slice(0, 55)} | len=${r.text.length}`);
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
