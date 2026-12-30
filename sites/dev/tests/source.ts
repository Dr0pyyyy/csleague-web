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
        .replace(/^\| | \|$/g, '')
        .replace(/^\*([^*]+)\*$/, '$1')
        .replace(/\*\*/g, '')
        .replace(/\[([^\]]+)\]\(https:[^)]+\)/g, '$1'),
    );
}

// Jména, adresa, úřad a kanál na Discordu, které jsou v obou jazycích stejné.
const NAMES = /Adam Koutný|Polní 341\/27, Štýřice|IČO|Magistrát města Brna|Česká obchodní inspekce|Úřad pro ochranu osobních údajů|Ondřej M(?:artinek|\.)|#podpora/g;

/** Najde v anglickém textu zbytek češtiny: písmeno s diakritikou nebo běžné české slovo. */
export function findCzech(text: string): string | null {
  const rest = text.replace(NAMES, '');
  const word = /(?<!\p{L})(?:\p{L}*[áčďéěíňóřšťúůýž]\p{L}*|nebo|jsou|jsme|jako|pro|podle|turnaj\p{L}*|pravid\p{L}*|soupisk\p{L}*)(?!\p{L})/iu;
  return word.exec(rest)?.[0] ?? null;
}

/**
 * Najde v českém textu častý tvar tykání: zájmeno, „jsi“, sloveso na -eš, -íš, -áš nebo rozkaz v jednotném čísle.
 * Seznam rozkazů není úplný. „Ty“ chytí jen samostatně, jinak bývá ukazovací („ty zápasy“).
 */
export function findInformal(text: string): string | null {
  const word = /^ty$|(?<!\p{L})(?:jsi|nejsi|ses|sis|bys|abys|kdybys|tě|ti|tebe|tobě|tebou|tvůj|tvoj\p{L}+|tvá|tvé|tvou|tvého|tvému|tvém|tvým|tvých|tvými|(?!(?:náš|váš|spíš|blíš)(?!\p{L}))\p{L}+[eíá]š|(?:na|ne|o|vy|za|pod)?piš|vyber|zadej|pošli|připoj|potvrď|otevři|vlož|zkopíruj|zkontroluj|doplň|vyplň|klikni|použij|nahraj|počkej|zůstaň|vrať|dej|zkus|pozvi|ohlas|označ|opusť|přihlas|odhlas|podívej|přečti|stáhni|nastav|uprav|ulož|smaž|změň|najdi|pokračuj|sleduj|povol)(?!\p{L})/iu;
  return word.exec(text.trim())?.[0] ?? null;
}

/** Najde v textu místo, které v právních podkladech čeká na doplnění nebo ověření. Na web se nesmí dostat. */
export function findMarker(text: string): string | null {
  return /\[(?![^\][]+\]\(https:)[^\]]*\]?|DOPLNIT|OVĚŘIT|TO FILL IN|TO VERIFY|TODO|TBD/.exec(text)?.[0] ?? null;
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
