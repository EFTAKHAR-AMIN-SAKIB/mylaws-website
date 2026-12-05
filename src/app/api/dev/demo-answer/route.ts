import { NextRequest, NextResponse } from 'next/server';
import { createLegalWorkflow } from '@/lib/workflow';

/**
 * Layout preview for /ask?demo=complete: one fixed demo question answered by the deterministic engine
 * on the server, so the browser never loads the corpus. No free text is accepted, nothing is stored,
 * and production answers 404 (development and Vercel preview deployments only).
 */
const DEMO_QUERIES = {
  bn: 'আমার মোবাইল চুরি হয়েছে, এখন আমার কী করা উচিত?',
  en: 'someone stolen my mobile, so what should i do now?',
} as const;

export async function GET(req: NextRequest) {
  const isProductionDeployment =
    process.env.VERCEL_ENV === 'production' || (process.env.NODE_ENV === 'production' && !process.env.VERCEL_ENV);
  if (isProductionDeployment) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }
  const lang = req.nextUrl.searchParams.get('lang') === 'bn' ? 'bn' : 'en';
  const result = createLegalWorkflow({
    requestId: 'demo-complete',
    originalMessage: DEMO_QUERIES[lang],
    language: lang,
    facts: [],
  });
  return NextResponse.json({ query: DEMO_QUERIES[lang], result }, { headers: { 'Cache-Control': 'no-store' } });
}
