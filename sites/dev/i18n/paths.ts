import { isRiot } from '../lib/variant';
import { ANCHORS, PREVIEW_ROUTES, ROUTES, SHORTCUTS, type Anchor } from './routes';
import type { Locale } from './routing';

const TABLE = Object.entries({ ...ROUTES, ...PREVIEW_ROUTES, ...SHORTCUTS }).map(([cs, en]) => ({ cs, en }));
const PARAM = /\[\w+\]/g;

/** Přeloží cestu bez prefixu mezi jazyky. Vrací null, když v jazyce `from` neexistuje. */
function translate(path: string, from: Locale, to: Locale): string | null {
  for (const route of TABLE) {
    const match = new RegExp(`^${route[from].replace(PARAM, '([^/]+)')}$`).exec(path);
    if (!match) continue;
    let index = 1;
    return route[to].replace(PARAM, () => match[index++] ?? '');
  }
  return null;
}

/** Kotva v daném jazyce, ať přijde z kteréhokoli. Číselné a neznámé vrací beze změny. */
export function localeAnchor(anchor: string, locale: Locale): string {
  const pair = Object.entries(ANCHORS).find((entry) => (entry as string[]).includes(anchor));
  return pair ? pair[locale === 'cs' ? 0 : 1] : anchor;
}

/** id prvku pro odkazy uvnitř stránky, v jazyce stránky. */
export const anchorId = (anchor: Anchor, locale: Locale) => localeAnchor(anchor, locale);

/** Z české adresy (i s kotvou) udělá adresu v daném jazyce: čeština bez prefixu, angličtina s /en. */
export function localePath(href: string, locale: Locale): string {
  const [path = '/', anchor] = href.split('#');
  const translated = translate(path, 'cs', locale) ?? path;
  // Ve verzi pro Riot vede / na angličtinu, česká úvodní stránka je proto na /cs.
  const czechHome = isRiot ? '/cs' : '/';
  const prefixed =
    translated === '/' ? (locale === 'cs' ? czechHome : '/en') : locale === 'cs' ? translated : `/en${translated}`;
  return prefixed + (anchor ? `#${localeAnchor(anchor, locale)}` : '');
}

/**
 * Česká adresa stránky z toho, co hlásí prohlížeč (/en/matches), i z vnitřní cesty,
 * kterou vidí Next.js při buildu (/en/zapasy).
 */
export function sourcePath(pathname: string): string {
  const path = stripLocale(pathname);
  return (localeOf(pathname) === 'en' && translate(path, 'en', 'cs')) || path;
}

/** Slovo z druhého jazyka v adrese, třeba /en/kontakt nebo /matches. Taková stránka neexistuje. */
export function isForeignPath(pathname: string): boolean {
  const locale = localeOf(pathname);
  const other = locale === 'cs' ? 'en' : 'cs';
  const path = stripLocale(pathname);
  return translate(path, locale, locale) === null && translate(path, other, other) !== null;
}

export const localeOf = (pathname: string): Locale => (/^\/en(?=\/|$)/.test(pathname) ? 'en' : 'cs');
const stripLocale = (pathname: string) => pathname.replace(/^\/(cs|en)(?=\/|$)/, '') || '/';
