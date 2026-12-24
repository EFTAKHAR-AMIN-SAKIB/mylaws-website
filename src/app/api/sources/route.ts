import { NextRequest, NextResponse } from 'next/server';
import { provisions, CORPUS_VERSION, CORPUS_PUBLISHED_AT, type Category } from '@/data/legal';
import { searchLibrary } from '@/lib/retrieval';

/**
 * Statutory source library API.
 *
 * Serves the compiled, hash-pinned corpus bundled with the deployment (the same corpus retrieval uses),
 * instead of pulling ~1,700 full rows from D1 over the Cloudflare REST API on every request. That old
 * path cost one slow cross-cloud round-trip, an O(n²) merge, and a ~10 MB uncacheable response per call.
 *
 *   GET /api/sources?id=labour-123            → one provision
 *   GET /api/sources?ids=labour-123,penal-379 → several provisions
 *   GET /api/sources?q=wage&category=work     → search (ranked)
 *   GET /api/sources?category=work&page=2     → paginated listing (pageSize ≤ 100, default 50)
 */
const VALID_CATEGORIES = new Set(['work', 'threats', 'digital', 'consumer', 'land', 'family', 'rights']);

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q');
  const rawCategory = searchParams.get('category');
  const category = rawCategory && VALID_CATEGORIES.has(rawCategory) ? (rawCategory as Category) : null;
  const id = searchParams.get('id');
  const ids = searchParams.get('ids');
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get('pageSize') || '50', 10) || 50));

  const etag = `"${CORPUS_VERSION}:${req.nextUrl.search}"`;
  if (req.headers.get('if-none-match') === etag) {
    return new NextResponse(null, { status: 304, headers: { ETag: etag } });
  }

  let results = provisions;
  if (id || ids) {
    const wanted = new Set((ids || id || '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 50));
    results = provisions.filter((p) => wanted.has(p.id));
  } else if (q && q.trim().length > 0) {
    results = searchLibrary(q.slice(0, 300), category);
  } else if (category) {
    results = provisions.filter((p) =>
      p.categories && p.categories.length > 0 ? p.categories.includes(category) : p.category === category
    );
  }
  // A plain listing (no search) puts the "short title and commencement" sections last: they tell a reader nothing.
  if (!id && !ids && !q?.trim()) {
    const isShortTitle = (title: string) => title.startsWith('সংক্ষিপ্ত শির');
    results = [...results.filter((p) => !isShortTitle(p.title.bn)), ...results.filter((p) => isShortTitle(p.title.bn))];
  }

  const total = results.length;
  const paged = id || ids ? results : results.slice((page - 1) * pageSize, page * pageSize);

  return NextResponse.json(
    {
      count: paged.length,
      total,
      page,
      pageSize,
      corpusVersion: CORPUS_VERSION,
      publishedAt: CORPUS_PUBLISHED_AT,
      source: 'compiled_verified_corpus',
      provisions: paged,
    },
    {
      headers: {
        // Corpus content only changes with a deployment; let browsers and the CDN cache it.
        'Cache-Control': 'public, max-age=300, s-maxage=86400, stale-while-revalidate=604800',
        ETag: etag,
      },
    }
  );
}
