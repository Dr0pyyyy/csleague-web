/**
 * Malý parser pro texty v content/. Umí jen to, co v nich je: nadpis s verzí v závorce,
 * kapitoly „## 1. Název“, body „1.1 text“, písmena „a) text“, odstavce, poznámku celou v *kurzívě*,
 * tabulky a seznamy. Uvnitř textu **tučně** a [odkaz](https://…), viz inline().
 * Na cokoli jiného spadne, aby se text potichu neztratil.
 */
export type Block =
  | { type: 'point'; number: string; text: string }
  | { type: 'letter'; letter: string; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'note'; text: string }
  | { type: 'table'; head: string[]; rows: string[][] }
  | { type: 'list'; items: string[] };

export type Section = { number: string | null; title: string; blocks: Block[] };
export type Doc = { title: string; meta: string | null; intro: Block[]; sections: Section[] };

export type Inline = { text: string; bold?: boolean; href?: string };

/** Rozdělí text na obyčejné, tučné a odkazové části. Jinou značku ani závorku k doplnění nepustí. */
export function inline(text: string): Inline[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\][]+\]\(https:\/\/[^\s()]+\))/).filter(Boolean).map((part) => {
    const bold = /^\*\*([^*]+)\*\*$/.exec(part)?.[1];
    if (bold) return { text: bold, bold: true };
    const link = /^\[(.+)\]\((https:.+)\)$/.exec(part);
    if (link?.[1]) return { text: link[1], href: link[2] };
    if (/[*`[\]]/.test(part)) throw new Error(`Neznámý zápis: ${text}`);
    return { text: part };
  });
}

const cells = (row: string) => row.slice(1, -1).split('|').map((cell) => cell.trim());

function parseBlock(chunk: string): Block {
  const block = readBlock(chunk);
  const texts = block.type === 'table' ? [block.head, ...block.rows].flat() : block.type === 'list' ? block.items : [block.text];
  texts.forEach(inline);
  return block;
}

function readBlock(chunk: string): Block {
  const lines = chunk.split('\n');
  if (lines.every((line) => line.startsWith('|') && line.endsWith('|'))) {
    const [head, divider, ...rows] = lines;
    if (!head || !divider || !/^[|\-: ]+$/.test(divider)) throw new Error(`Neplatná tabulka: ${chunk}`);
    return { type: 'table', head: cells(head), rows: rows.map(cells) };
  }
  if (lines.every((line) => line.startsWith('- '))) {
    return { type: 'list', items: lines.map((line) => line.slice(2)) };
  }
  const note = /^\*([^*]+)\*$/.exec(chunk);
  if (note?.[1]) return { type: 'note', text: note[1] };
  if (lines.length > 1 || /^(?:[#>|`-]|\*(?!\*))/.test(chunk)) throw new Error(`Neznámý zápis: ${chunk}`);
  const point = /^(\d+\.\d+) (.+)$/.exec(chunk);
  if (point?.[1] && point[2]) return { type: 'point', number: point[1], text: point[2] };
  const letter = /^([a-z])\) (.+)$/.exec(chunk);
  if (letter?.[1] && letter[2]) return { type: 'letter', letter: letter[1], text: letter[2] };
  return { type: 'paragraph', text: chunk };
}

export function parseDoc(source: string): Doc {
  const chunks = source.replace(/\r\n/g, '\n').trim().split(/\n{2,}/);
  const heading = /^# (.+?)(?: \(([^()]+)\))?$/.exec(chunks.shift() ?? '');
  if (!heading?.[1]) throw new Error('Text musí začínat nadpisem „# “');
  const doc: Doc = { title: heading[1], meta: heading[2] ?? null, intro: [], sections: [] };
  for (const chunk of chunks) {
    const section = /^## (?:(\d+)\. )?(.+)$/.exec(chunk);
    if (section?.[2]) doc.sections.push({ number: section[1] ?? null, title: section[2], blocks: [] });
    else (doc.sections.at(-1)?.blocks ?? doc.intro).push(parseBlock(chunk));
  }
  return doc;
}

/** „verze 1.0, platí od 15. 1. 2027“ → „Verze 1.0 · platí od 15. 1. 2027“ */
export function formatMeta(meta: string): string {
  const text = meta.replace(', ', ' · ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}
