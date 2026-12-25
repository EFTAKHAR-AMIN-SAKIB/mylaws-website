import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/siteUrl';

/** The public pages. Sign-in and the API are left out. */
const PAGES = ['/', '/ask', '/drafts', '/sources', '/roadmap', '/download', '/privacy', '/terms'];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({
    url: `${SITE_URL}${path === '/' ? '' : path}`,
    changeFrequency: path === '/' || path === '/download' ? 'weekly' : 'monthly',
    priority: path === '/' ? 1 : 0.7,
  }));
}
