import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing, type Locale } from '@/i18n/routing';

export type PageProps = { params: Promise<{ locale: string }> };

/** Ověří jazyk z adresy a zapne statické vykreslení. */
export async function pageLocale({ params }: PageProps): Promise<Locale> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return locale;
}
