import type { Locale } from '@/i18n/routing';

const zone = { timeZone: 'Europe/Prague' } as const;
const part = (iso: string, locale: Locale, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale === 'cs' ? 'cs-CZ' : 'en-GB', { ...zone, ...options }).format(new Date(iso));
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** „17. 2. 2027“ / „17 Feb 2027“ */
export function formatDate(iso: string, locale: Locale, year = true): string {
  const day = Number(part(iso, 'en', { day: 'numeric' }));
  const yearText = year ? ` ${part(iso, 'en', { year: 'numeric' })}` : '';
  return locale === 'cs'
    ? `${day}. ${part(iso, 'en', { month: 'numeric' })}.${yearText}`
    : `${day} ${part(iso, 'en', { month: 'short' })}${yearText}`;
}
/** Den v týdnu se vždy počítá z data: „St“ / „Wed“, dlouze „Středa“ / „Wednesday“. */
export const formatWeekday = (iso: string, locale: Locale, weekday: 'short' | 'long' = 'short') =>
  capital(part(iso, locale, { weekday }));
export const formatTime = (iso: string) => part(iso, 'en', { hour: '2-digit', minute: '2-digit', hour12: false });
export const dayKey = (iso: string) => iso.slice(0, 10);
export const formatDuration = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
export const formatGold = (gold: number, locale: Locale) =>
  `${(gold / 1000).toFixed(1).replace('.', locale === 'cs' ? ',' : '.')}k`;
