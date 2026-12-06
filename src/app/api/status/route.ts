import { NextResponse } from 'next/server';
import {
  isMetaConfigured,
  getMetaModelName,
  getActiveProviderInfo,
  getConfiguredProviders,
} from '@/lib/meta';
import { legalPackManifest } from '@/data/manifest';
import { canonicalProvisions } from '@/data/legal.generated';
import { hasBearerSecret, statusSecret } from '@/lib/secretCompare';
import { runRegionProbe } from '@/lib/regionProbe';

/**
 * Public: whether the service is up and which corpus it answers from.
 * Protected (audit L2): provider ids, model names and circuit state, only with
 * "Authorization: Bearer <STATUS_SECRET>" (or CRON_SECRET when STATUS_SECRET is unset).
 */
export async function GET(req: Request) {
  const body: Record<string, unknown> = {
    status: 'operational',
    legalPackVersion: legalPackManifest.id,
    corpusVersion: legalPackManifest.legalVersion,
    provisionsCount: canonicalProvisions.length,
    verifiedDate: '2026-12-04',
  };

  if (hasBearerSecret(req.headers.get('authorization'), statusSecret())) {
    const configured = isMetaConfigured();
    const active = getActiveProviderInfo();
    Object.assign(body, {
      mode: configured ? 'meta_assisted' : 'deterministic_guided',
      keyConfigured: configured,
      model: configured ? getMetaModelName() : null,
      activeProvider: active?.provider ?? null,
      providers: getConfiguredProviders(),
    });
    // ?probe=1: D1 and provider round trips from this function's region (src/lib/regionProbe.ts).
    if (new URL(req.url).searchParams.get('probe') === '1') body.probe = await runRegionProbe();
  }

  return NextResponse.json(body, { headers: { 'Cache-Control': 'no-store, max-age=0' } });
}
