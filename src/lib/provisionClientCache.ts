/**
 * Browser-side provision store.
 *
 * Client components must never import '@/data/legal': that module embeds the whole ~10 MB corpus, which
 * made /ask, /sources and /terms ship ~1.7 MB (gzipped) of JavaScript to every phone. Instead, provisions
 * reach the browser either inside an /api/answer result (relevantProvisions) or on demand from
 * /api/sources?ids=…, and are kept here.
 */
import type { Provision } from '@/data/legal';

const cache = new Map<string, Provision>();
const inflight = new Map<string, Promise<Provision | undefined>>();

const ALIAS_MAP: Record<string, string> = {
  'family-court-2023-4': 'family-court-2023-5',
  'family-court-5': 'family-court-2023-5',
  'mflo-1961-9': 'mflo-9',
  'land-crime-19-1': 'land-crime-19',
  'cyber-pornography-8-2': 'pornography-8-2',
  'const-33-arrest': 'constitution-33',
};

export function resolveProvisionId(sourceId: string): string {
  const raw = sourceId.trim();
  return ALIAS_MAP[raw.toLowerCase()] || raw;
}

export function registerProvisions(list: ReadonlyArray<Provision> | null | undefined): void {
  if (!list) return;
  for (const p of list) {
    if (p && typeof p.id === 'string') cache.set(p.id.toLowerCase(), p);
  }
}

export function getCachedProvision(sourceId: string | null | undefined): Provision | undefined {
  if (!sourceId) return undefined;
  const id = resolveProvisionId(sourceId).toLowerCase();
  const hit = cache.get(id);
  if (hit) return hit;
  const stripped = id.replace(/[-_]/g, '');
  for (const [k, v] of cache) if (k.replace(/[-_]/g, '') === stripped) return v;
  return undefined;
}

export async function fetchProvision(sourceId: string): Promise<Provision | undefined> {
  const cached = getCachedProvision(sourceId);
  if (cached) return cached;
  const id = resolveProvisionId(sourceId);
  const pending = inflight.get(id);
  if (pending) return pending;
  const p = fetch(`/api/sources?ids=${encodeURIComponent(id)}`)
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      const list: Provision[] = Array.isArray(data?.provisions) ? data.provisions : [];
      registerProvisions(list);
      return getCachedProvision(id);
    })
    .catch(() => undefined)
    .finally(() => inflight.delete(id));
  inflight.set(id, p);
  return p;
}
