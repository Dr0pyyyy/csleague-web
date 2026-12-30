import type { MetadataRoute } from 'next';
import { FINISHED_PATHS, PATHS } from '@/i18n/routes';
import { routing } from '@/i18n/routing';
import { alternates } from '@/lib/metadata';
import { isRiot } from '@/lib/variant';

export default function sitemap(): MetadataRoute.Sitemap {
  // Náhledy s testovacími daty do sitemapy nepatří.
  return (isRiot ? FINISHED_PATHS : PATHS).flatMap((path) =>
    routing.locales.map((locale) => {
      const { canonical, languages } = alternates(path, locale);
      return { url: canonical as string, alternates: { languages: languages as Record<string, string> } };
    }),
  );
}
