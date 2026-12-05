import fs from 'node:fs';

const index = JSON.parse(fs.readFileSync('scripts/const_367_index.json', 'utf8'));
const provisions = JSON.parse(fs.readFileSync('src/data/corpus/provisions.json', 'utf8'));
const existingUrls = new Set(
  provisions.filter((p) => p.actId === 'act_constitution_1972').map((p) => p.sourceUrl)
);

// Include 24654 & 24659 check plus all non-omitted missing articles
const targets = index.filter((item) => {
  if (/\[OMITTED\]/i.test(item.label)) return false;
  if (item.secId === '24659' || item.secId === '24654') return true;
  return !existingUrls.has(item.url);
});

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
  const headMatch = html.match(/<div[^>]*class=["'][^"']*txt-head[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);
  const head = headMatch ? cleanText(headMatch[1]) : target.label;

  const detMatch = html.match(/<div[^>]*class=["'][^"']*txt-details[^"']*["'][^>]*>([\s\S]*?)<\/div>\s*<\/div>/i);
  let text = detMatch ? cleanText(detMatch[1]) : '';
  if (!text) {
    const bodyMatch = html.match(/<div class="col-md-11 boxed-layout[^"]*"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/i);
    text = bodyMatch ? cleanText(bodyMatch[1]) : '';
  }

  // Extract Article number token from label (e.g. "2A", "7B", "102")
  const artMatch = target.label.match(/^(\d+[A-Z]?)\./i);
  const artNum = artMatch ? artMatch[1].toUpperCase() : target.secId;

  return {
    artNum,
    secId: target.secId,
    url: target.url,
    label: target.label,
    head,
    text,
  };
}

async function run() {
  const out = [];
  // Fetch in small polite concurrency of 4
  for (let i = 0; i < targets.length; i += 4) {
    const batch = targets.slice(i, i + 4);
    const results = await Promise.all(batch.map((t) => fetchOne(t)));
    for (const r of results) {
      out.push(r);
    }
    process.stdout.write(`Fetched ${out.length}/${targets.length} articles\r`);
    await new Promise((r) => setTimeout(r, 150));
  }
  console.log(`\nSaved scripts/constitution_full_extracted.json (${out.length} articles)`);
  fs.writeFileSync('scripts/constitution_full_extracted.json', JSON.stringify(out, null, 2), 'utf8');
}

run().catch(console.error);
