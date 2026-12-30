import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { isRiot } from '@/lib/variant';
import { routing } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const messages = (await import(`../messages/${locale}.json`)).default;
  // Texty náhledů jsou jen ve verzi pro Riot.
  const preview = isRiot ? (await import(`../messages/riot-preview/${locale}.json`)).default : {};
  return {
    locale,
    messages: { ...messages, ...preview },
    timeZone: 'Europe/Prague',
  };
});
