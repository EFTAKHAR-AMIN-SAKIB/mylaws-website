import { NextResponse } from 'next/server';
import {
  isMetaConfigured,
  getMetaModelName,
  getActiveProviderInfo,
  getConfiguredProviders,
} from '@/lib/meta';
import { legalPackManifest } from '@/data/manifest';
import { canonicalProvisions } from '@/data/legal.generated';

export async function GET() {
  const configured = isMetaConfigured();
  const active = getActiveProviderInfo();
  const providers = getConfiguredProviders();
  return NextResponse.json(
    {
      status: 'operational',
      mode: configured ? 'meta_assisted' : 'deterministic_guided',
      keyConfigured: configured,
      model: configured ? getMetaModelName() : null,
      activeProvider: active?.provider ?? null,
      providers,
      legalPackVersion: legalPackManifest.id,
      corpusVersion: legalPackManifest.legalVersion,
      provisionsCount: canonicalProvisions.length,
      verifiedDate: '2026-12-04',
    },
    {
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    }
  );
}
