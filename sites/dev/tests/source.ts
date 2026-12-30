import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ANCHORS, PREVIEW_ROUTES, ROUTES, SHORTCUTS } from '../i18n/routes';

/**
 * Texty ze zdrojového markdownu po řádcích, záměrně bez parseru z lib/markdown.ts:
 * test tak odhalí i chybu v parseru.
 */
export function sourceLines(file: string): string[] {
  return readFileSync(join(import.meta.dirname, '..', 'content', file), 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !/^\|[-| ]+\|$/.test(line))
    .map((line) =>
      line
        .replace(/^# (.+?)( \(.*\))?$/, '$1')
        .replace(/^## (?:(\d+)\. )?/, (_, number?: string) => (number ? `${number} ` : ''))
        .replace(/^- /, '')
        .replace(/^\| | \|$/g, ''),
    );
}

// Jména a kanál na Discordu, které jsou v obou jazycích stejné.
const NAMES = /Adam Koutný|Ondřej M(?:artinek|\.)|#podpora/g;

/** Najde v anglickém textu zbytek češtiny: písmeno s diakritikou nebo běžné české slovo. */
export function findCzech(text: string): string | null {
  const rest = text.replace(NAMES, '');
  const word = /(?<!\p{L})(?:\p{L}*[áčďéěíňóřšťúůýž]\p{L}*|nebo|jsou|jsme|jako|pro|podle|turnaj\p{L}*|pravid\p{L}*|soupisk\p{L}*)(?!\p{L})/iu;
  return word.exec(rest)?.[0] ?? null;
}

const parts = (value: string) => value.split(/[/#]/).filter((part) => part && !part.startsWith('['));
const TABLE = [...Object.entries({ ...ROUTES, ...PREVIEW_ROUTES, ...SHORTCUTS }), ...Object.entries(ANCHORS)];
const englishSlugs = new Set(TABLE.flatMap(([, en]) => parts(en)));

/** České části adres a kotev z tabulky i18n/routes.ts, které v angličtině nemají co dělat. */
export const czechSlugs = [...new Set(TABLE.flatMap(([cs]) => parts(cs)))].filter((slug) => !englishSlugs.has(slug));

/** Je v adrese, kotvě nebo id české slovo? Chytí i složené id jako kdo-jsme-nadpis. */
export function hasCzechSlug(value: string): boolean {
  const text = `-${value.replace(/[^\p{L}\p{N}]+/gu, '-')}-`;
  return [...czechSlugs, 'nadpis', 'stranka', 'uvod'].some((slug) => text.includes(`-${slug}-`));
}
