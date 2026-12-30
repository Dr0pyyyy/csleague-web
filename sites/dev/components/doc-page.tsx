import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { formatMeta, type Block, type Doc } from '@/lib/markdown';
import { Main, PageTitle } from './page';
import { Toc } from './toc';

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
        <div className="mt-8 flex flex-col wide:mt-16 wide:grid wide:grid-cols-[300px_820px] wide:gap-x-24">
          <aside className="contents wide:sticky wide:top-[54px] wide:block wide:self-start wide:pt-10">
            <Toc items={items} label={t('contents')} />
            <div className="order-1 mt-14 border-t border-line pt-[18px] text-[14px] leading-6 wide:mt-8">
              <p className="text-dm">{info.label}</p>
              <p className="text-[15px] text-iv">{info.name}</p>
              <p className="text-mu">{info.contact}</p>
            </div>
          </aside>
          <article className="min-w-0 pt-4 wide:pt-0">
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

export function DocSection({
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
  const isPoints = blocks[0]?.type === 'point';
  return (
    <section id={number} aria-labelledby={`heading-${number}`} className="pt-6 pb-8 wide:-scroll-mt-4 wide:pt-10 wide:pb-9">
      <h2 id={`heading-${number}`} className="flex items-baseline gap-4 text-[28px] leading-[1.05] text-iv md:text-[34px]">
        <span className="text-[22px] text-or">{number}</span> <span id={anchor}>{title}</span>
      </h2>
      <div className={isPoints ? 'mt-7 space-y-6' : 'mt-[18px] space-y-4'}>
        {blocks.map((block, index) => (
          <BlockView key={index} block={block} afterTable={blocks[index - 1]?.type === 'table'} label={title} />
        ))}
      </div>
      {children}
    </section>
  );
}

function BlockView({ block, afterTable, label }: { block: Block; afterTable: boolean; label: string }) {
  switch (block.type) {
    case 'point':
      return (
        <p id={block.number.replace('.', '-')} className="flex">
          <span className="w-11 shrink-0 text-[15px] text-dm md:w-[68px]">{block.number}</span>{' '}
          <span className="min-w-0">{block.text}</span>
        </p>
      );
    case 'paragraph':
      return <p className={afterTable ? 'text-[14px] leading-[21px] text-dm' : undefined}>{block.text}</p>;
    case 'table':
      return (
        <div role="region" aria-label={label} tabIndex={0} className="overflow-x-auto">
          <table className="w-full min-w-[720px] table-fixed text-left text-[15px] leading-[21px]">
            <colgroup>
              <col className="w-[29%]" />
              <col className="w-[27%]" />
              <col className="w-[23%]" />
              <col />
            </colgroup>
            <thead className="text-[13px] text-dm">
              <tr>
                {block.head.map((cell) => (
                  <th key={cell} scope="col" className="pr-4 pb-2 font-normal">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map(([name, ...rest]) => (
                <tr key={name} className="border-y border-line">
                  <th scope="row" className="py-3.5 pr-4 font-normal text-iv">
                    {name}
                  </th>
                  {rest.map((cell, index) => (
                    <td key={index} className="py-3.5 pr-4 text-mu">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'list':
      return (
        <ul className="list-disc pl-5">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
  }
}
