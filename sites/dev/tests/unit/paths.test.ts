import { describe, expect, test } from 'vitest';
import { isForeignPath, localeAnchor, localePath, sourcePath } from '@/i18n/paths';
import { ANCHORS, PATHS, PREVIEW_ROUTES, ROUTES, SHORTCUTS } from '@/i18n/routes';
import { alternates } from '@/lib/metadata';
import { czechSlugs, hasCzechSlug } from '../source';

const TABLE = Object.entries({ ...ROUTES, ...PREVIEW_ROUTES, ...SHORTCUTS });

describe('adresy', () => {
  test.each([
    ['/', '/', '/en'],
    ['/#kdo-jsme', '/#kdo-jsme', '/en#who-we-are'],
    ['/kdo-jsme', '/kdo-jsme', '/en/who-we-are'],
    ['/kontakt#kam-psat', '/kontakt#kam-psat', '/en/contact#where-to-write'],
    ['/ochrana-udaju#11', '/ochrana-udaju#11', '/en/privacy#11'],
    ['/zapasy/42/kod', '/zapasy/42/kod', '/en/matches/42/code'],
  ])('%s', (path, cs, en) => {
    expect(localePath(path, 'cs')).toBe(cs);
    expect(localePath(path, 'en')).toBe(en);
  });

  test.each(PATHS)('%s se z obou jazyků vrátí na stejnou stránku', (path) => {
    expect(sourcePath(localePath(path, 'cs'))).toBe(path);
    expect(sourcePath(localePath(path, 'en'))).toBe(path);
    // Vnitřní cesty, které vidí Next.js při buildu.
    expect(sourcePath(`/cs${path}`.replace(/\/$/, ''))).toBe(path);
    expect(sourcePath(`/en${path}`.replace(/\/$/, ''))).toBe(path);
  });

  test('anglické adresy a kotvy neobsahují české slovo', () => {
    expect(czechSlugs).toContain('kam-psat');
    expect(czechSlugs).toContain('kod');
    for (const en of [...TABLE.map(([, en]) => en), ...Object.values(ANCHORS)]) expect(hasCzechSlug(en), en).toBe(false);
    expect(hasCzechSlug('/en/kontakt#kam-psat')).toBe(true);
  });

  test('žádné dvě stránky nemají stejnou adresu', () => {
    for (const side of [0, 1] as const) expect(new Set(TABLE.map((row) => row[side])).size).toBe(TABLE.length);
  });

  test('adresa se slovem z druhého jazyka neexistuje', () => {
    for (const path of ['/en/kontakt', '/en/zapasy/42', '/en/kdo-jsme', '/matches', '/cs/rules']) expect(isForeignPath(path), path).toBe(true);
    for (const path of ['/en', '/en/contact', '/kontakt', '/vip', '/en/vip', '/neco', '/en/kontakty']) expect(isForeignPath(path), path).toBe(false);
  });

  test('kotvy se překládají oběma směry, čísla zůstávají', () => {
    expect(localeAnchor('kam-psat', 'en')).toBe('where-to-write');
    expect(localeAnchor('where-to-write', 'cs')).toBe('kam-psat');
    expect(localeAnchor('3-2', 'en')).toBe('3-2');
  });

  test.each(PATHS)('%s má canonical a hreflang v obou jazycích', (path) => {
    const base = 'https://csleague.cz';
    const languages = {
      cs: base + path,
      en: `${base}/en${ROUTES[path]}`.replace(/\/$/, ''),
      'x-default': base + path,
    };
    expect(alternates(path, 'cs')).toEqual({ canonical: languages.cs, languages });
    expect(alternates(path, 'en')).toEqual({ canonical: languages.en, languages });
  });
});
