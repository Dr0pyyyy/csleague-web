import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { isRiot } from '@/lib/variant';
import { formatMeta, inline, type Block, type Doc } from '@/lib/markdown';
import { Main, PageTitle } from './page';
import { Toc } from './toc';

/** Verze pro Riot ukazuje budoucí stav, schválené texty dnešní. Tahle poznámka to vysvětlí. Na veřejném webu není. */
export async function RiotNote({ className }: { className?: string }) {
  if (!isRiot) return null;
  const t = await getTranslations('preview');
  return (
    <p role="note" data-riot-note className={`max-w-[820px] border border-or bg-bk2 px-5 py-4 text-[15px] leading-6 text-iv ${className ?? ''}`}>
      {t('legalNote')}
    </p>
  );
}

/** Pravidla, Podmínky a Ochrana údajů: obsah vlevo, číslované kapitoly vpravo. */
export async function DocPage({
  doc,
  lead,
  actions,
  info,
  after,
  anchors,
}: {
  doc: Doc;
  lead: string;
  actions: ReactNode;
  info: { label: string; name: string; contact: string };
  /** Doplněk pod kapitolou, klíč je číslo kapitoly. */
  after?: Record<string, ReactNode>;
  /** Slovní kotva kapitoly vedle číselné, klíč je číslo kapitoly. */
  anchors?: Record<string, string>;
}) {
  const t = await getTranslations('doc');
  const items = doc.sections.map(({ number, title }) => {
    if (!number) throw new Error(`Kapitola bez čísla: ${title}`);
    return { number, title };
  });
  return (
    <Main className="has-toc">
      <div data-doc className="wrap">
        <div className="flex flex-col gap-x-12 gap-y-7 wide:flex-row wide:items-end wide:justify-between">
          <PageTitle title={doc.title} lead={lead} />
          <div className="flex flex-col gap-[7px] wide:items-end">
            {doc.meta && <p className="text-[14px] leading-[22px] text-dm">{formatMeta(doc.meta)}</p>}
            {actions}
          </div>
        </div>
        <RiotNote className="mt-8" />
        <div className="mt-8 flex flex-col wide:mt-16 wide:grid wide:grid-cols-[300px_820px] wide:gap-x-24">
          <aside className="contents wide:sticky wide:top-[54px] wide:block wide:max-h-[calc(100vh-54px)] wide:self-start wide:overflow-y-auto wide:pt-10 wide:pb-4">
            <Toc items={items} label={t('contents')} />
            <div className="order-1 mt-14 border-t border-line pt-[18px] text-[14px] leading-6 wide:mt-8">
              <p className="text-dm">{info.label}</p>
              <p className="text-[15px] text-iv">{info.name}</p>
              <p className="text-mu">{info.contact}</p>
            </div>
          </aside>
          <article className="min-w-0 pt-4 wide:pt-0">
            {doc.intro.length > 0 && (
              <div className="space-y-4 pt-6 wide:pt-10">
                {doc.intro.map((block, index) => <BlockView key={index} block={block} label={doc.title} />)}
              </div>
            )}
            {doc.sections.map(({ number, title, blocks }) => (
              <DocSection key={number} number={number!} title={title} blocks={blocks} anchor={anchors?.[number!]}>
                {after?.[number!]}
              </DocSection>
            ))}
          </article>
        </div>
      </div>
    </Main>
  );
}

function DocSection({
  number,
  title,
  blocks,
  anchor,
  children,
}: {
  number: string;
  title: string;
  blocks: Block[];
  anchor?: string;
  children?: ReactNode;
}) {
  // Písmena a seznamy patří k bodu nad sebou: jsou odsazené pod jeho text a kotva písmena je třeba #3-2-b.
  const view = blocks.map((block, index) => {
    const point = blocks.slice(0, index + 1).findLast((item) => item.type === 'point');
    return { block, point: point?.type === 'point' ? point.number.replace('.', '-') : undefined };
  });
  return (
    <section id={number} aria-labelledby={`heading-${number}`} className="pt-6 pb-8 wide:-scroll-mt-4 wide:pt-10 wide:pb-9">
      <h2 id={`heading-${number}`} className="flex items-baseline gap-4 text-[28px] leading-[1.05] text-iv md:text-[34px]">
        <span className="text-[22px] text-or">{number}</span> <span id={anchor}>{title}</span>
      </h2>
      <div className="mt-7 space-y-6">
        {view.map(({ block, point }, index) => (
          <BlockView key={index} block={block} point={point} label={title} />
        ))}
      </div>
      {children}
    </section>
  );
}

/** Text s tučnými částmi a odkazy ven. */
function Text({ children }: { children: string }) {
  return inline(children).map(({ text, bold, href }, index) => {
    if (href) return <a key={index} href={href} rel="noreferrer" className="text-iv underline underline-offset-4 transition-colors duration-150 hover:text-or">{text}</a>;
    return bold ? <strong key={index} className="font-semibold text-iv">{text}</strong> : text;
  });
}

/** Šířky sloupců podle počtu sloupců v tabulce. */
const COLUMNS: Record<number, string[]> = {
  2: ['w-[34%]', ''],
  3: ['w-[36%]', 'w-[40%]', ''],
  4: ['w-[29%]', 'w-[23%]', 'w-[24%]', ''],
};
const INDENT = 'pl-11 md:pl-[68px]';

function BlockView({ block, point, label }: { block: Block; point?: string; label: string }) {
  switch (block.type) {
    case 'point':
      return (
        <p id={point} className="flex">
          <span className="w-11 shrink-0 text-[15px] text-dm md:w-[68px]">{block.number}</span>{' '}
          <span className="min-w-0"><Text>{block.text}</Text></span>
        </p>
      );
    case 'letter':
      return (
        <p id={point && `${point}-${block.letter}`} className={`-mt-2 flex ${INDENT}`}>
          <span className="w-7 shrink-0 text-dm">{block.letter})</span>{' '}
          <span className="min-w-0"><Text>{block.text}</Text></span>
        </p>
      );
    case 'paragraph':
      return <p><Text>{block.text}</Text></p>;
    case 'note':
      return <p className="text-[15px] leading-6 text-dm italic"><Text>{block.text}</Text></p>;
    case 'table':
      // Na telefonu je každý řádek karta s popiskem u každého údaje, do strany se neposouvá nic. Role drží význam
      // tabulky i s display: block.
      return (
        <table role="table" aria-label={label} className="block w-full table-fixed text-left text-[15px] leading-[21px] md:table">
          <colgroup className="hidden md:table-column-group">
            {block.head.map((cell, index) => <col key={cell} className={COLUMNS[block.head.length]?.[index]} />)}
          </colgroup>
          <thead role="rowgroup" className="sr-only text-[13px] text-dm md:not-sr-only md:table-header-group">
            <tr role="row">
              {block.head.map((cell) => (
                <th key={cell} role="columnheader" scope="col" className="pr-4 pb-2 font-normal">{cell}</th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup" className="block border-t border-line md:table-row-group">
            {block.rows.map(([name = '', ...rest]) => (
              <tr key={name} role="row" className="block border-b border-line py-5 md:table-row">
                <th role="rowheader" scope="row" className="block text-[16px] leading-6 font-normal text-iv md:table-cell md:py-3.5 md:pr-4 md:align-top md:text-[15px] md:leading-[21px]">
                  <Text>{name}</Text>
                </th>
                {rest.map((cell, index) => (
                  <td
                    key={index}
                    role="cell"
                    data-label={block.head[index + 1]}
                    className="mt-3 block break-words text-mu before:block before:text-[13px] before:leading-5 before:text-dm before:content-[attr(data-label)] md:table-cell md:py-3.5 md:pr-4 md:align-top md:before:hidden"
                  >
                    <Text>{cell}</Text>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      );
    case 'list':
      return (
        <ul className={`-mt-2 list-disc space-y-2 ${point ? 'ml-[62px] md:ml-[86px]' : 'pl-5'}`}>
          {block.items.map((item) => <li key={item}><Text>{item}</Text></li>)}
        </ul>
      );
  }
}
