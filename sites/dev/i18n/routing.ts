import { defineRouting } from 'next-intl/routing';
import { PREVIEW_ROUTES, ROUTES } from './routes';

const pathnames = Object.fromEntries(
  Object.entries({ ...ROUTES, ...PREVIEW_ROUTES }).map(([cs, en]) => [cs, { cs, en }]),
) as Record<`/${string}`, { cs: `/${string}`; en: `/${string}` }>;

export const routing = defineRouting({
  locales: ['cs', 'en'],
  defaultLocale: 'cs',
  localePrefix: 'as-needed',
  pathnames,
  // Jazyk určuje jen adresa: žádné přesměrování podle prohlížeče a žádná cookie.
  localeDetection: false,
  localeCookie: false,
  // hreflang řeší lib/metadata.ts, aby byly v HTML i v sitemapě stejné.
  alternateLinks: false,
});

export type Locale = (typeof routing.locales)[number];
