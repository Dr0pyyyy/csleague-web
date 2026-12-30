import type { MetadataRoute } from 'next';
import { localePath } from '@/i18n/paths';
import { routing } from '@/i18n/routing';
import { siteUrl } from '@/lib/env';

// Vývojovou verzi drží mimo vyhledávače noindex. Tady ji zakázat nejde: robot by noindex nepřečetl.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: routing.locales.flatMap((locale) => ['/admin', '/zapasy/*/kod'].map((path) => localePath(path, locale))) },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
