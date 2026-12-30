import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { localePath } from '@/i18n/paths';
import type { Locale } from '@/i18n/routing';
import { isIndexed, siteUrl } from './env';
import { isRiot } from './variant';

const absolute = (path: string, locale: Locale) => {
  const local = localePath(path, locale);
  return siteUrl + (local === '/' ? '/' : local);
};

export function alternates(path: string, locale: Locale): NonNullable<Metadata['alternates']> {
  return {
    canonical: absolute(path, locale),
    languages: {
      cs: absolute(path, 'cs'),
      en: absolute(path, 'en'),
      'x-default': absolute(path, isRiot ? 'en' : 'cs'),
    },
  };
}

export async function pageMetadata(
  path: string,
  locale: Locale,
  { title, description }: { title: string; description: string },
): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'meta' });
  const links = alternates(path, locale);
  const fullTitle = path === '/' ? title : `${title} · CSL`;
  return {
    metadataBase: new URL(siteUrl),
    title: fullTitle,
    description,
    alternates: links,
    robots: isIndexed ? undefined : { index: false },
    openGraph: {
      type: 'website',
      siteName: 'CSL',
      title: fullTitle,
      description,
      url: links.canonical as string,
      locale: locale === 'en' ? 'en_GB' : 'cs_CZ',
      images: [{ url: '/assets/img/og.png', width: 1200, height: 630, alt: t('ogImageAlt') }],
    },
    twitter: { card: 'summary_large_image' },
  };
}
