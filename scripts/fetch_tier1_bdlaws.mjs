import fs from 'node:fs';

const targets = [
  // 1. Negotiable Instruments Act, 1881 (act-46)
  { key: 'ni-138', actId: 'act_ni_1881', sec: '138', url: 'https://bdlaws.minlaw.gov.bd/act-46/section-1519.html' },
  { key: 'ni-138a', actId: 'act_ni_1881', sec: '138A', url: 'https://bdlaws.minlaw.gov.bd/act-46/section-1520.html' },
  { key: 'ni-140', actId: 'act_ni_1881', sec: '140', url: 'https://bdlaws.minlaw.gov.bd/act-46/section-1522.html' },
  { key: 'ni-141', actId: 'act_ni_1881', sec: '141', url: 'https://bdlaws.minlaw.gov.bd/act-46/section-1523.html' },

  // 2. Cyber Protection Ordinance, 2025 (act-1538 -> act_cyber_protection_2026)
  { key: 'cyber-protection-core', actId: 'act_cyber_protection_2026', sec: '50', url: 'https://bdlaws.minlaw.gov.bd/act-1538/section-54748.html' },
  { key: 'cyber-prot-17', actId: 'act_cyber_protection_2026', sec: '17', url: 'https://bdlaws.minlaw.gov.bd/act-1538/section-54715.html' },
  { key: 'cyber-prot-18', actId: 'act_cyber_protection_2026', sec: '18', url: 'https://bdlaws.minlaw.gov.bd/act-1538/section-54716.html' },
  { key: 'cyber-prot-20', actId: 'act_cyber_protection_2026', sec: '20', url: 'https://bdlaws.minlaw.gov.bd/act-1538/section-54718.html' },
  { key: 'cyber-prot-21', actId: 'act_cyber_protection_2026', sec: '21', url: 'https://bdlaws.minlaw.gov.bd/act-1538/section-54719.html' },
  { key: 'cyber-prot-22', actId: 'act_cyber_protection_2026', sec: '22', url: 'https://bdlaws.minlaw.gov.bd/act-1538/section-54720.html' },
  { key: 'cyber-prot-24', actId: 'act_cyber_protection_2026', sec: '24', url: 'https://bdlaws.minlaw.gov.bd/act-1538/section-54722.html' },
  { key: 'cyber-prot-25', actId: 'act_cyber_protection_2026', sec: '25', url: 'https://bdlaws.minlaw.gov.bd/act-1538/section-54723.html' },
  { key: 'cyber-prot-28', actId: 'act_cyber_protection_2026', sec: '28', url: 'https://bdlaws.minlaw.gov.bd/act-1538/section-54726.html' },
  { key: 'cyber-prot-30', actId: 'act_cyber_protection_2026', sec: '30', url: 'https://bdlaws.minlaw.gov.bd/act-1538/section-54728.html' },

  // 3. Bangladesh EPZ Labour Act, 2019 (act-1285)
  { key: 'epz-labour-6', actId: 'act_epz_labour_2019', sec: '6', url: 'https://bdlaws.minlaw.gov.bd/act-1285/section-48643.html' },
  { key: 'epz-labour-22', actId: 'act_epz_labour_2019', sec: '22', url: 'https://bdlaws.minlaw.gov.bd/act-1285/section-48660.html' },
  { key: 'epz-labour-26', actId: 'act_epz_labour_2019', sec: '26', url: 'https://bdlaws.minlaw.gov.bd/act-1285/section-48664.html' },
  { key: 'epz-labour-28', actId: 'act_epz_labour_2019', sec: '28', url: 'https://bdlaws.minlaw.gov.bd/act-1285/section-48666.html' },
  { key: 'epz-labour-30', actId: 'act_epz_labour_2019', sec: '30', url: 'https://bdlaws.minlaw.gov.bd/act-1285/section-48668.html' },
  { key: 'epz-labour-38', actId: 'act_epz_labour_2019', sec: '38', url: 'https://bdlaws.minlaw.gov.bd/act-1285/section-48676.html' },
  { key: 'epz-labour-45', actId: 'act_epz_labour_2019', sec: '45', url: 'https://bdlaws.minlaw.gov.bd/act-1285/section-48683.html' },
  { key: 'epz-labour-137', actId: 'act_epz_labour_2019', sec: '137', url: 'https://bdlaws.minlaw.gov.bd/act-1285/section-48780.html' },

  // 4. Torture and Custodial Death (Prevention) Act, 2013 (act-1133)
  { key: 'torture-prevention-3', actId: 'act_torture_prevention_2013', sec: '3', url: 'https://bdlaws.minlaw.gov.bd/act-1133/section-43343.html' },
  { key: 'torture-prevention-4', actId: 'act_torture_prevention_2013', sec: '4', url: 'https://bdlaws.minlaw.gov.bd/act-1133/section-43344.html' },
  { key: 'torture-prevention-5', actId: 'act_torture_prevention_2013', sec: '5', url: 'https://bdlaws.minlaw.gov.bd/act-1133/section-43345.html' },
  { key: 'torture-prevention-6', actId: 'act_torture_prevention_2013', sec: '6', url: 'https://bdlaws.minlaw.gov.bd/act-1133/section-43346.html' },
  { key: 'torture-prevention-8', actId: 'act_torture_prevention_2013', sec: '8', url: 'https://bdlaws.minlaw.gov.bd/act-1133/section-43348.html' },
  { key: 'torture-prevention-12', actId: 'act_torture_prevention_2013', sec: '12', url: 'https://bdlaws.minlaw.gov.bd/act-1133/section-43352.html' },
  { key: 'torture-prevention-15', actId: 'act_torture_prevention_2013', sec: '15', url: 'https://bdlaws.minlaw.gov.bd/act-1133/section-43355.html' },

  // 5. Prevention of Oppression Against Women and Children Act, 2000 (act-835)
  { key: 'nari-shishu-4', actId: 'act_nari_o_shishu_2000', sec: '4', url: 'https://bdlaws.minlaw.gov.bd/act-835/section-32518.html' },
  { key: 'nari-shishu-7', actId: 'act_nari_o_shishu_2000', sec: '7', url: 'https://bdlaws.minlaw.gov.bd/act-835/section-32521.html' },
  { key: 'nari-shishu-8', actId: 'act_nari_o_shishu_2000', sec: '8', url: 'https://bdlaws.minlaw.gov.bd/act-835/section-32522.html' },
  { key: 'nari-shishu-9', actId: 'act_nari_o_shishu_2000', sec: '9', url: 'https://bdlaws.minlaw.gov.bd/act-835/section-32523.html' },
  { key: 'nari-shishu-9a', actId: 'act_nari_o_shishu_2000', sec: '9A', url: 'https://bdlaws.minlaw.gov.bd/act-835/section-32524.html' },
  { key: 'nari-shishu-10', actId: 'act_nari_o_shishu_2000', sec: '10', url: 'https://bdlaws.minlaw.gov.bd/act-835/section-32525.html' },
  { key: 'nari-shishu-14', actId: 'act_nari_o_shishu_2000', sec: '14', url: 'https://bdlaws.minlaw.gov.bd/act-835/section-32529.html' },
  { key: 'nari-shishu-17', actId: 'act_nari_o_shishu_2000', sec: '17', url: 'https://bdlaws.minlaw.gov.bd/act-835/section-32532.html' },
  { key: 'nari-shishu-25a', actId: 'act_nari_o_shishu_2000', sec: '25A', url: 'https://bdlaws.minlaw.gov.bd/act-835/section-54458.html' },
  { key: 'nari-shishu-26', actId: 'act_nari_o_shishu_2000', sec: '26', url: 'https://bdlaws.minlaw.gov.bd/act-835/section-32541.html' },

  // 6. Road Transport Act, 2018 (act-1262)
  { key: 'road-52', actId: 'act_road_transport_2018', sec: '52', url: 'https://bdlaws.minlaw.gov.bd/act-1262/section-47904.html' },
  { key: 'road-53', actId: 'act_road_transport_2018', sec: '53', url: 'https://bdlaws.minlaw.gov.bd/act-1262/section-47905.html' },
  { key: 'road-62', actId: 'act_road_transport_2018', sec: '62', url: 'https://bdlaws.minlaw.gov.bd/act-1262/section-47914.html' },
  { key: 'road-66', actId: 'act_road_transport_2018', sec: '66', url: 'https://bdlaws.minlaw.gov.bd/act-1262/section-47918.html' },
  { key: 'road-80', actId: 'act_road_transport_2018', sec: '80', url: 'https://bdlaws.minlaw.gov.bd/act-1262/section-47932.html' },
  { key: 'road-98', actId: 'act_road_transport_2018', sec: '98', url: 'https://bdlaws.minlaw.gov.bd/act-1262/section-47950.html' },
  { key: 'road-105', actId: 'act_road_transport_2018', sec: '105', url: 'https://bdlaws.minlaw.gov.bd/act-1262/section-47957.html' },
];

function decodeHtml(buf) {
  const b = Buffer.from(buf);
  if (b[0] === 0xff && b[1] === 0xfe) return b.toString('utf16le');
  if (b[0] === 0xfe && b[1] === 0xff) {
    b.swap16();
    return b.toString('utf16le');
  }
  return b.toString('utf8');
}

function cleanText(raw) {
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&ldquo;/g, '“')
    .replace(/&rdquo;/g, '”')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchOne(target) {
  const res = await fetch(target.url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const html = decodeHtml(await res.arrayBuffer());

  const headMatch = html.match(/<div[^>]*class=["'][^"']*txt-head[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);
  const head = headMatch ? cleanText(headMatch[1]) : '';

  const detMatch = html.match(/<div[^>]*class=["'][^"']*txt-details[^"']*["'][^>]*>([\s\S]*?)<\/div>\s*<\/div>/i);
  let text = detMatch ? cleanText(detMatch[1]) : '';
  if (!text) {
    const bodyMatch = html.match(/<div class="col-md-11 boxed-layout[^"]*"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/i);
    text = bodyMatch ? cleanText(bodyMatch[1]) : '';
  }

  return { ...target, head, text };
}

async function run() {
  const out = [];
  for (const t of targets) {
    try {
      const item = await fetchOne(t);
      console.log(`Fetched ${item.key.padEnd(22)} | len=${String(item.text.length).padStart(4)} | ${item.head.slice(0, 60)}`);
      out.push(item);
      await new Promise((r) => setTimeout(r, 120));
    } catch (err) {
      console.error(`FAIL ${t.key}:`, err.message);
    }
  }
  fs.writeFileSync('scripts/tier1_extracted.json', JSON.stringify(out, null, 2), 'utf8');
  console.log(`\nSaved scripts/tier1_extracted.json (${out.length}/${targets.length})`);
}

run().catch(console.error);
