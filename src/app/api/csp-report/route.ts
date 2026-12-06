import { NextResponse } from 'next/server';
import { logEvent } from '@/lib/log';

/**
 * Receives Content-Security-Policy-Report-Only violation reports (src/lib/csp.ts), in both the legacy
 * report-uri format and the Reporting API format. Logs only the directive, the blocked host and the page
 * path: never query strings or fragments, since /ask URLs can carry a user's question.
 */
const MAX_BODY = 16 * 1024;

function hostOnly(value: unknown): string {
  if (typeof value !== 'string' || !value) return '-';
  if (!value.includes('://')) return value.slice(0, 40); // 'inline', 'eval', 'data' …
  try {
    return new URL(value).host || value.split(':')[0];
  } catch {
    return 'unparsable';
  }
}

function pathOnly(value: unknown): string {
  if (typeof value !== 'string') return '-';
  try {
    return new URL(value).pathname.slice(0, 80);
  } catch {
    return '-';
  }
}

export async function POST(req: Request) {
  const text = await req.text().catch(() => '');
  if (!text || text.length > MAX_BODY) return new NextResponse(null, { status: 204 });
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return new NextResponse(null, { status: 204 });
  }

  const items: Record<string, unknown>[] = [];
  if (Array.isArray(parsed)) {
    for (const r of parsed.slice(0, 10)) {
      if (r && typeof r === 'object' && (r as { type?: string }).type === 'csp-violation') {
        items.push(((r as { body?: Record<string, unknown> }).body ?? {}) as Record<string, unknown>);
      }
    }
  } else if (parsed && typeof parsed === 'object' && 'csp-report' in parsed) {
    items.push((parsed as { 'csp-report': Record<string, unknown> })['csp-report'] ?? {});
  }

  for (const b of items) {
    const directive = b.effectiveDirective ?? b['effective-directive'] ?? b['violated-directive'];
    const blocked = b.blockedURL ?? b['blocked-uri'];
    const page = b.documentURL ?? b['document-uri'];
    logEvent('warn', 'csp_report_only', {
      directive: String(directive).slice(0, 40),
      blocked: hostOnly(blocked),
      page: pathOnly(page),
    });
  }
  return new NextResponse(null, { status: 204 });
}
