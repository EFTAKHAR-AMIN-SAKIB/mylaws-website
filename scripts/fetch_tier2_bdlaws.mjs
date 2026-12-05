import fs from 'node:fs';

const targets = [
  // 1. Contract Act, 1872 (act-26)
  { key: 'contract-10', actId: 'act_contract_1872', sec: '10', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-26/section-172.html' },
  { key: 'contract-11', actId: 'act_contract_1872', sec: '11', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-26/section-173.html' },
  { key: 'contract-17', actId: 'act_contract_1872', sec: '17', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-26/section-179.html' },
  { key: 'contract-23', actId: 'act_contract_1872', sec: '23', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-26/section-186.html' },
  { key: 'contract-55', actId: 'act_contract_1872', sec: '55', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-26/section-236.html' },
  { key: 'contract-65', actId: 'act_contract_1872', sec: '65', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-26/section-251.html' },
  { key: 'contract-73', actId: 'act_contract_1872', sec: '73', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-26/section-259.html' },
  { key: 'contract-74', actId: 'act_contract_1872', sec: '74', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-26/section-5640.html' },

  // 2. Limitation Act, 1908 (act-88)
  { key: 'limitation-3', actId: 'act_limitation_1908', sec: '3', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-88/section-6445.html' },
  { key: 'limitation-5', actId: 'act_limitation_1908', sec: '5', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-88/section-6447.html' },
  { key: 'limitation-14', actId: 'act_limitation_1908', sec: '14', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-88/section-6490.html' },
  { key: 'limitation-18', actId: 'act_limitation_1908', sec: '18', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-88/section-6494.html' },
  { key: 'limitation-19', actId: 'act_limitation_1908', sec: '19', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-88/section-6495.html' },
  { key: 'limitation-28', actId: 'act_limitation_1908', sec: '28', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-88/section-7080.html' },

  // 3. Hindu Marriage Registration Act, 2012 (act-1105) & Hindu Women's Rights to Property Act, 1937 (act-171)
  { key: 'hindu-marriage-3', actId: 'act_hindu_marriage_2012', sec: '3', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1105/section-42211.html' },
  { key: 'hindu-marriage-5', actId: 'act_hindu_marriage_2012', sec: '5', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1105/section-42213.html' },
  { key: 'hindu-marriage-6', actId: 'act_hindu_marriage_2012', sec: '6', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1105/section-42214.html' },
  { key: 'hindu-marriage-12', actId: 'act_hindu_marriage_2012', sec: '12', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1105/section-42220.html' },
  { key: 'hindu-property-2', actId: 'act_hindu_women_property_1937', sec: '2', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-171/section-1196.html' },
  { key: 'hindu-property-3', actId: 'act_hindu_women_property_1937', sec: '3', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-171/section-1197.html' },

  // 4. Christian Marriage Act, 1872 (act-27) & Divorce Act, 1869 (act-20)
  { key: 'christian-marriage-4', actId: 'act_christian_marriage_1872', sec: '4', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-27/section-394.html' },
  { key: 'christian-marriage-60', actId: 'act_christian_marriage_1872', sec: '60', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-27/section-468.html' },
  { key: 'divorce-1869-10', actId: 'act_divorce_1869', sec: '10', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-20/section-4311.html' },
  { key: 'divorce-1869-36', actId: 'act_divorce_1869', sec: '36', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-20/section-4511.html' },

  // 5. Birth and Death Registration Act, 2004 (act-921)
  { key: 'birth-death-5', actId: 'act_birth_death_2004', sec: '5', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-921/section-27683.html' },
  { key: 'birth-death-8', actId: 'act_birth_death_2004', sec: '8', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-921/section-27686.html' },
  { key: 'birth-death-11', actId: 'act_birth_death_2004', sec: '11', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-921/section-27689.html' },
  { key: 'birth-death-13', actId: 'act_birth_death_2004', sec: '13', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-921/section-27691.html' },
  { key: 'birth-death-15', actId: 'act_birth_death_2004', sec: '15', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-921/section-27693.html' },
  { key: 'birth-death-21', actId: 'act_birth_death_2004', sec: '21', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-921/section-27702.html' },

  // 6. Power of Attorney Act, 2012 (act-1104)
  { key: 'poa-4', actId: 'act_power_of_attorney_2012', sec: '4', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1104/section-42193.html' },
  { key: 'poa-6', actId: 'act_power_of_attorney_2012', sec: '6', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1104/section-42195.html' },
  { key: 'poa-11', actId: 'act_power_of_attorney_2012', sec: '11', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1104/section-42200.html' },
  { key: 'poa-13', actId: 'act_power_of_attorney_2012', sec: '13', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1104/section-42202.html' },

  // 7. Expand Thin Citizen Acts (RTI 2009, Child Marriage 2017, SAT 1950, Registration 1908)
  { key: 'rti-7', actId: 'act_rti_2009', sec: '7', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1011/section-39079.html' },
  { key: 'rti-24', actId: 'act_rti_2009', sec: '24', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1011/section-39096.html' },
  { key: 'rti-25', actId: 'act_rti_2009', sec: '25', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1011/section-39097.html' },
  { key: 'rti-27', actId: 'act_rti_2009', sec: '27', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1011/section-39099.html' },

  { key: 'child-marriage-4', actId: 'act_child_marriage_2017', sec: '4', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1207/section-45733.html' },
  { key: 'child-marriage-5', actId: 'act_child_marriage_2017', sec: '5', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1207/section-45734.html' },
  { key: 'child-marriage-8', actId: 'act_child_marriage_2017', sec: '8', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1207/section-45737.html' },
  { key: 'child-marriage-11', actId: 'act_child_marriage_2017', sec: '11', lang: 'bn', url: 'https://bdlaws.minlaw.gov.bd/act-1207/section-45740.html' },

  { key: 'sat-96', actId: 'act_sat_1950', sec: '96', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-241/section-7076.html' },
  { key: 'sat-143b', actId: 'act_sat_1950', sec: '143B', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-241/section-7260.html' },
  { key: 'sat-143c', actId: 'act_sat_1950', sec: '143C', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-241/section-7261.html' },
  { key: 'sat-145a', actId: 'act_sat_1950', sec: '145A', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-241/section-7267.html' },

  { key: 'registration-23', actId: 'act_registration_1908', sec: '23', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-90/section-22926.html' },
  { key: 'registration-77', actId: 'act_registration_1908', sec: '77', lang: 'en', url: 'https://bdlaws.minlaw.gov.bd/act-90/section-23022.html' },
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
      await new Promise((r) => setTimeout(r, 110));
    } catch (err) {
      console.error(`FAIL ${t.key}:`, err.message);
    }
  }
  fs.writeFileSync('scripts/tier2_extracted.json', JSON.stringify(out, null, 2), 'utf8');
  console.log(`\nSaved scripts/tier2_extracted.json (${out.length}/${targets.length})`);
}

run().catch(console.error);
