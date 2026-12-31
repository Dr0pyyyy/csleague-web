import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { timeline } from '@/content/timeline';
import { formatMeta, inline, parseDoc, type Block, type Doc } from '@/lib/markdown';
import { CHANNEL, RIOT_NOTICE_CS, RIOT_NOTICE_EN, SOCIALS } from '@/lib/site';
import baseCs from '@/messages/cs.json';
import baseEn from '@/messages/en.json';
import riotCs from '@/messages/riot-preview/cs.json';
import riotEn from '@/messages/riot-preview/en.json';
import { findCzech, findInformal, findMarker, sourceLines } from '../source';

const cs = { ...baseCs, ...riotCs };
const en = { ...baseEn, ...riotEn };

const read = (file: string) => readFileSync(join(import.meta.dirname, '../../content', file), 'utf8');

// Otisky textů, které Adam schválil 30. 12. 2026 (verze 1.0). Měnit jen spolu s textem, který schválil Adam.
// V Ochraně údajů chybí jen místa, která v podkladech čekají na doplnění nebo ověření.
const APPROVED = {
  'pravidla.md': 'b02cffd61595caeedcc922440d4ca1c587d80a7a5e6b8ae1c1fcca7e497775bf',
  'podminky-pouziti.md': '0d1a1d7264ecab73ad7c92c0a44d3b0a2bdb50bdf4b7e61c7a92b55998485922',
  'ochrana-udaju.md': '4ab33171a8f43d25597605a48c87d64a47ad27778e65db6a8e8df6074d57565e',
  'kdo-jsme.md': 'c0a1ad74a53229b2ef458c42c5b9d936e7d0598fec30231c4498dacff6ebca73',
};
/** Překlady právních textů, schválené spolu s českými. */
const APPROVED_EN = {
  'pravidla.md': '2b29ca19fb2e51f79a5ed89b74bf3ca24deae9b0538a60ec4e0a9a15475f1f54',
  'podminky-pouziti.md': '857eeca007364a98048d0175ffe75308e8282dd1ae500b4248da6447ac3877bc',
  'ochrana-udaju.md': 'f6220c7ebc810b3761c185e716797dad6fdbcc0e973e6f8423baad1da3570661',
};
const files = Object.keys(APPROVED) as (keyof typeof APPROVED)[];

const plain = (text: string) => inline(text).map((part) => part.text).join('');
const blockLines = (block: Block): string[] => rawLines(block).map(plain);
const rawLines = (block: Block): string[] => {
  switch (block.type) {
    case 'point':
      return [`${block.number} ${block.text}`];
    case 'letter':
      return [`${block.letter}) ${block.text}`];
    case 'note':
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

test('Kontakt má schválené znění pro Discord a účty na sociálních sítích nejsou v textech, jen v lib/site.ts', () => {
  expect([cs.contact.discordValue, en.contact.discordValue]).toEqual(['Discord otevíráme v lednu 2027.', 'We are opening Discord in January 2027.']);
  const texts = [cs, en, timeline, ...files.flatMap((file) => [read(file), read(`en/${file}`)])];
  expect(SOCIALS.map(({ name, href }) => `${name} ${href}`)).toEqual([
    'Instagram https://www.instagram.com/czechoslovak_league/',
    'Threads https://www.threads.com/@czechoslovak_league',
    'TikTok https://www.tiktok.com/@czechoslovak_league',
    'YouTube https://www.youtube.com/@CSL_lol',
    'Twitch https://www.twitch.tv/csl_lol',
    'Kick https://kick.com/csl-lol',
    'X https://x.com/CSL_lol',
  ]);
  expect(CHANNEL).toEqual({ label: 'twitch.tv/csl_lol', href: 'https://www.twitch.tv/csl_lol' });
  expect(JSON.stringify(texts)).not.toMatch(/discord\.(gg|com)|tiktok|instagram|(?<!\w)@csleague|twitch\.tv/i);
});

describe('texty v content/', () => {
  test.each(files)('%s je beze změny proti schválenému znění', (file) => {
    expect(createHash('sha256').update(read(file)).digest('hex')).toBe(APPROVED[file]);
  });

  test.each(Object.entries(APPROVED_EN))('en/%s je beze změny proti schválenému překladu', (file, hash) => {
    expect(createHash('sha256').update(read(`en/${file}`)).digest('hex')).toBe(hash);
  });

  test('nikde nezbylo místo k doplnění ani ověření', () => {
    for (const text of ['a [DOPLNIT: databáze]', '[OVĚŘIT]', '[TO FILL IN: name]', '[TO VERIFY', 'viz [přehled]']) expect(findMarker(text), text).not.toBeNull();
    expect(findMarker('[zásady](https://www.challengermode.com/privacy-policy)')).toBeNull();
    for (const file of files.flatMap((name) => [name, `en/${name}`])) expect(findMarker(read(file)), file).toBeNull();
    expect(findMarker(JSON.stringify([cs, en, timeline]).replace(/\[(?=[{"])|(?<=[}"])\]/g, ''))).toBeNull();
  });

  test.each(files.flatMap((file) => [file, `en/${file}`]))('parser z %s nic neztratí', (file) => {
    expect(docLines(parseDoc(read(file)))).toEqual(sourceLines(file));
  });

  test.each(files)('en/%s má stejné kapitoly, body a tabulky', (file) => {
    const shape = (doc: Doc) => ({
      // Překlad má navíc poznámku, že rozhoduje české znění.
      intro: doc.intro.filter((b) => b.type !== 'note').length,
      sections: doc.sections.map(({ number, blocks }) => [
        number,
        blocks.map((b) => (b.type === 'point' ? b.number : b.type === 'letter' ? b.letter : b.type === 'list' ? b.items.length : b.type === 'table' ? b.rows.map((r) => r.length) : b.type)),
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
      expect(source.has(line), line).toBe(false);
      expect(findCzech(line), line).toBeNull();
    }
  });

  test('verze a platnost jsou z nadpisu', () => {
    expect(formatMeta(parseDoc(read('pravidla.md')).meta!)).toBe('Verze 1.0 · účinné od 15. 1. 2027');
    expect(formatMeta(parseDoc(read('ochrana-udaju.md')).meta!)).toBe('Verze 1.0 · účinné od 15. 1. 2027');
  });

  test('parser neznámý zápis odmítne', () => {
    expect(() => parseDoc('# A\n\n### Podnadpis')).toThrow();
    expect(() => parseDoc('# A\n\nText **tučně')).toThrow();
    expect(() => parseDoc('# A\n\nText [DOPLNIT: údaj]')).toThrow();
    expect(() => parseDoc('# A\n\n[odkaz](javascript:alert)')).toThrow();
    expect(() => parseDoc('bez nadpisu')).toThrow();
  });
});

describe('texty rozhraní', () => {
  const flat = (value: object, prefix = ''): [string, string][] =>
    Object.entries(value).flatMap(([key, v]) => (typeof v === 'object' ? flat(v, `${prefix}${key}.`) : [[prefix + key, v]]));
  const czech = new Map(flat(cs));
  const english = new Map(flat(en));
  // Názvy a slova, která jsou v obou jazycích stejná.
  const SAME = /^(nav\.(menu|firstBlood|vip|discord|cookies)|doc\.adminsContact|contact\.(email|companyIdValue|foundersValue|controllerValue|discord)|cookies\.title|simplePages\.first-blood\.title|screens\.(code|admin)|league\.(swiss|role|top|jungle|mid|bot|support)|matchPage\.(draft|draftType)|codePage\.title|registrationPage\.(tag|server|email|discord|riotId|riotIdOf|logoUpload)|playerPage\.(role|riotId)|adminPage\.(tournament|log|riotId))$/;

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

  test('oznámení a přihlášky First Blood jsou začátkem února, ne 15. 1.', () => {
    expect(JSON.stringify([cs, en, timeline])).not.toMatch(/15\. 1\.|15 Jan/);
  });

  test('časová osa je celá v obou jazycích', () => {
    expect(timeline.map(({ id, status }) => `${id} ${status}`)).toEqual(['brand ongoing', 'riot now', 'discord planned', 'first-blood planned', 'finale planned', 'split-1 planned']);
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
    expect(all).not.toMatch(/czechoslovak|hitpoint/i);
  });

  test('nikde nezbyla zrušená pravidla: server EUW, 16 let, souhlas se zveřejněním, „Hráč 1“', () => {
    const all = JSON.stringify([cs, en, timeline, RIOT_NOTICE_CS]) + files.flatMap((f) => [read(f), read(`en/${f}`)]).join('');
    expect(all.match(/EUW|\b16(?: let|–17| years| or older)|souhlas\p{L}* se zveřejněním(?! v seznamu volných)|consent to publication|bez souhlasu(?! zobrazíme jen odkaz)|(?:Hráč|Player) (?:\d|N\b)|kteří k tomu dali|kteří nedali/giu)).toBeNull();
  });

  test('povinná upozornění Riotu jsou doslova', () => {
    const hash = createHash('sha256').update(`${RIOT_NOTICE_CS}\n${RIOT_NOTICE_EN}`).digest('hex');
    expect(hash).toBe('621e952f3effc421ccf746fb674def1ad5bf43fdd9e9d6881f71f231288d77b9');
  });
});
