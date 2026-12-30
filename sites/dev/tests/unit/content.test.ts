import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { timeline } from '@/content/timeline';
import { formatMeta, parseDoc, type Block, type Doc } from '@/lib/markdown';
import { RIOT_NOTICE_CS, RIOT_NOTICE_EN } from '@/lib/site';
import baseCs from '@/messages/cs.json';
import baseEn from '@/messages/en.json';
import riotCs from '@/messages/riot-preview/cs.json';
import riotEn from '@/messages/riot-preview/en.json';
import { findCzech, findInformal, sourceLines } from '../source';

const cs = { ...baseCs, ...riotCs };
const en = { ...baseEn, ...riotEn };

const read = (file: string) => readFileSync(join(import.meta.dirname, '../../content', file), 'utf8');

// Otisky textů schválených 29. 12. 2026. Měnit jen spolu s textem, který schválil Adam.
// Ochrana údajů: 30. 12. 2026 se podle Adamova zadání cookie lišty změnila kapitola 6, zbytek je beze změny.
const APPROVED = {
  'pravidla.md': 'e65f73de51b4e6e6deb6df19749a0279cf98af6375b22a6e3fd889c02a9b262b',
  'podminky-pouziti.md': '99d0ab4a1322e710095d7a2258f3453a68d84baba0413f81fd21b0511509d7bd',
  'ochrana-udaju.md': '95dfb9a44cc5034ac744dcb849aeba5cf8bfd2f0b6b9f2fc56a6dac3145d4a5c',
  'kdo-jsme.md': 'c0a1ad74a53229b2ef458c42c5b9d936e7d0598fec30231c4498dacff6ebca73',
};
const files = Object.keys(APPROVED) as (keyof typeof APPROVED)[];

const blockLines = (block: Block): string[] => {
  switch (block.type) {
    case 'point':
      return [`${block.number} ${block.text}`];
    case 'paragraph':
      return [block.text];
    case 'table':
      return [block.head, ...block.rows].map((row) => row.join(' | '));
    case 'list':
      return block.items;
  }
};
const docLines = (doc: Doc) => [
  doc.title,
  ...doc.intro.flatMap(blockLines),
  ...doc.sections.flatMap(({ number, title, blocks }) => [
    number ? `${number} ${title}` : title,
    ...blocks.flatMap(blockLines),
  ]),
];

test('Kontakt má schválené znění pro Discord a sociální sítě', () => {
  expect([cs.contact.discordValue, en.contact.discordValue]).toEqual(['Discord otevíráme v lednu 2027.', 'We are opening Discord in January 2027.']);
  expect([cs.contact.socialValue, en.contact.socialValue]).toEqual(['@csleague na X a Instagramu, twitch.tv/csleague', '@csleague on X and Instagram, twitch.tv/csleague']);
  const texts = [cs, en, timeline, ...files.flatMap((file) => [read(file), read(`en/${file}`)])];
  expect(JSON.stringify(texts)).not.toMatch(/discord\.(gg|com)|tiktok/i);
});

describe('texty v content/', () => {
  test.each(files)('%s je beze změny proti schválenému znění', (file) => {
    expect(createHash('sha256').update(read(file)).digest('hex')).toBe(APPROVED[file]);
  });

  test.each(files.flatMap((file) => [file, `en/${file}`]))('parser z %s nic neztratí', (file) => {
    expect(docLines(parseDoc(read(file)))).toEqual(sourceLines(file));
  });

  test.each(files)('en/%s má stejné kapitoly, body a tabulky', (file) => {
    const shape = (doc: Doc) => ({
      intro: doc.intro.length,
      sections: doc.sections.map(({ number, blocks }) => [
        number,
        blocks.map((b) => (b.type === 'point' ? b.number : b.type === 'table' ? b.rows.map((r) => r.length) : b.type)),
      ]),
    });
    expect(shape(parseDoc(read(`en/${file}`)))).toEqual(shape(parseDoc(read(file))));
  });

  test('každý český soubor má překlad a naopak', () => {
    const list = (dir: string) => readdirSync(join(import.meta.dirname, '../../content', dir)).filter((f) => f.endsWith('.md')).sort();
    expect(list('.')).toEqual([...files].sort());
    expect(list('en')).toEqual(list('.'));
  });

  test.each(files)('en/%s nemá česky ani jeden řádek', (file) => {
    const source = new Set(sourceLines(file));
    for (const line of sourceLines(`en/${file}`)) {
      if (line !== '3 Riot Games API' && line !== '6 Cookies') expect(source.has(line), line).toBe(false);
      expect(findCzech(line), line).toBeNull();
    }
  });

  test('verze a platnost jsou z nadpisu', () => {
    expect(formatMeta(parseDoc(read('pravidla.md')).meta!)).toBe('Verze 1.0 · platí od 15. 1. 2027');
    expect(formatMeta(parseDoc(read('ochrana-udaju.md')).meta!)).toBe('Platí od 15. 1. 2027');
  });

  test('parser neznámý zápis odmítne', () => {
    expect(() => parseDoc('# A\n\n### Podnadpis')).toThrow();
    expect(() => parseDoc('# A\n\nText **tučně**')).toThrow();
    expect(() => parseDoc('bez nadpisu')).toThrow();
  });
});

describe('texty rozhraní', () => {
  const flat = (value: object, prefix = ''): [string, string][] =>
    Object.entries(value).flatMap(([key, v]) => (typeof v === 'object' ? flat(v, `${prefix}${key}.`) : [[prefix + key, v]]));
  const czech = new Map(flat(cs));
  const english = new Map(flat(en));
  // Názvy a slova, která jsou v obou jazycích stejná.
  const SAME = /^(nav\.(menu|firstBlood|vip|discord|playIns|cookies)|doc\.adminsContact|contact\.(email|seatValue|foundersValue|controllerValue|discord)|cookies\.title|simplePages\.first-blood\.title|screens\.(code|admin)|league\.(swiss|role|top|jungle|mid|bot|support)|matchPage\.(draft|draftType)|codePage\.title|registrationPage\.(tag|server|email|discord|riotId|riotIdOf|logoUpload)|playerPage\.(role|riotId)|adminPage\.(tournament|log|riotId))$/;

  test('oba jazyky mají stejné klíče a žádný text není prázdný', () => {
    expect([...english.keys()].sort()).toEqual([...czech.keys()].sort());
    for (const [key, text] of [...czech, ...english]) expect(text.trim(), key).not.toBe('');
  });

  test('anglický text není zkopírovaný český', () => {
    for (const [key, text] of english) {
      if (!SAME.test(key)) expect(text, key).not.toBe(czech.get(key));
      // „Česká verze“ je název odkazu na druhý jazyk.
      if (key !== 'doc.otherLanguage') expect(findCzech(text), key).toBeNull();
    }
  });

  test('české texty vykají', () => {
    for (const text of ['Vyber roli', 'Kód ti pošleme', 'Vypadl jsi?', 'Tady vidíš stav', 'Tvoje role', 'Ty']) expect(findInformal(text), text).not.toBeNull();
    for (const text of ['Vyberte roli', 'Prokážete, že je váš', 'Výběr ty týmy nemění']) expect(findInformal(text), text).toBeNull();
    for (const [key, text] of czech) expect(findInformal(text), key).toBeNull();
    for (const { id, cs: entry } of timeline) expect(findInformal(`${entry.title} ${entry.text}`), id).toBeNull();
    // Právní texty tu nejsou, mají vlastní schválené znění.
    for (const line of sourceLines('kdo-jsme.md')) expect(findInformal(line), line).toBeNull();
  });

  test('texty mají stejné značky a proměnné', () => {
    const tags = (text = '') => (text.match(/<\/?\w+>|\{\w+\}/g) ?? []).sort();
    for (const [key, text] of english) expect(tags(text), key).toEqual(tags(czech.get(key)));
  });

  test('časová osa je celá v obou jazycích', () => {
    for (const { id, cs: a, en: b } of timeline) {
      for (const field of ['date', 'title', 'text'] as const) {
        expect(a[field].trim(), `${id}.${field}`).not.toBe('');
        expect(b[field].trim(), `${id}.${field}`).not.toBe('');
        if (b[field] !== 'Split 1') expect(b[field], `${id}.${field}`).not.toBe(a[field]);
        expect(findCzech(b[field]), `${id}.${field}`).toBeNull();
      }
    }
  });

  test('nikde není zakázané slovo ani cizí organizace', () => {
    const all = JSON.stringify([cs, en, timeline]) + files.flatMap((f) => [read(f), read(`en/${f}`)]).join('');
    expect(all).not.toMatch(/czechoslovak|hitpoint|challengermode/i);
  });

  test('povinná upozornění Riotu jsou doslova', () => {
    const hash = createHash('sha256').update(`${RIOT_NOTICE_CS}\n${RIOT_NOTICE_EN}`).digest('hex');
    expect(hash).toBe('2fe86b4f88db6b3d1a3a85b964d87386c4d94e015282acd05a67c8373d7a1234');
  });
});
