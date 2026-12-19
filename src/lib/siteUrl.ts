/**
 * The one public address of MyLaws: the website, its API (/api/...) and every link to it.
 *
 * Not the *.vercel.app alias: on a Bangladeshi mobile network (Robi, 2026-12-19) every request from the
 * app to mylaws-bd.vercel.app hung for 40 s while the same deployment answered in 0.5 s here. The
 * alias stays attached in Vercel only for app versions up to 1.2.2, which call its /api; its pages
 * redirect here (next.config.ts). The apex mylaws.app redirects to www, so links use www directly.
 */
export const SITE_URL = 'https://www.mylaws.app';

/** Hosts that serve this deployment but must not be indexed or linked: their pages redirect to SITE_URL. */
export const LEGACY_HOSTS = ['mylaws-bd.vercel.app'] as const;
