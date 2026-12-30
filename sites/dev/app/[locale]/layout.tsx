import type { Metadata, Viewport } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { preload } from 'react-dom';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header';
import { anchorId } from '@/i18n/paths';
import { routing } from '@/i18n/routing';
import { showDevBar } from '@/lib/env';

export const viewport: Viewport = { themeColor: '#0A0504', colorScheme: 'dark' };

export const metadata: Metadata = {
  icons: {
    icon: [
      { url: '/assets/img/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/assets/img/csl-znak.svg', type: 'image/svg+xml' },
    ],
    apple: '/assets/img/apple-touch-icon.png',
  },
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

const FONTS = [
  'CSLDisplay-Black',
  'Barlow-Regular-latin',
  'Barlow-Regular-latin-ext',
  'BarlowCondensed-Bold-latin',
  'BarlowCondensed-Bold-latin-ext',
];

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations('nav');
  for (const font of FONTS) {
    preload(`/assets/fonts/${font}.woff2`, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
  }

  return (
    <html lang={locale}>
      <body>
        <a
          href={`#${anchorId('obsah', locale)}`}
          className="btn sr-only bg-iv text-bk focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:h-12 focus:px-6"
        >
          {t('skip')}
        </a>
        {showDevBar && (
          <p data-dev-bar className="bg-cr py-1.5 text-center font-cond text-[15px] font-bold tracking-[.06em] text-bk uppercase">
            {t('devBar')}
          </p>
        )}
        <Header locale={locale} />
        {children}
        <Footer locale={locale} />
      </body>
    </html>
  );
}
