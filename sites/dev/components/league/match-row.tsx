import Link from 'next/link';
import { Tag } from './tag';

export type MatchRowView = {
  id: string;
  href?: string;
  main: string;
  format: string;
  a: { name: string; tag: string };
  b: { name: string; tag: string };
  score?: string;
  status: string;
  tone: 'muted' | 'plain' | 'live';
};

const TONES = { muted: 'text-dm', plain: 'text-iv', live: 'text-red-text' };

/** Řádek zápasu: čas, tým A, skóre, tým B, stav. Na telefonu se složí do dvou řádků. */
export function MatchRow({ match }: { match: MatchRowView }) {
  const { href, main, format, a, b, score, status, tone } = match;
  const teams = `${a.name} – ${b.name}`;
  return (
    <li className="relative grid grid-cols-[1fr_56px_1fr] items-center gap-y-3 border-b border-line py-4 md:h-[76px] md:grid-cols-[84px_1fr_84px_1fr_150px] md:py-0">
      <div>
        <p className="font-display text-[22px] leading-none font-black text-iv uppercase">{main}</p>
        <p className="mt-1.5 text-[12px] leading-3 text-dm">{format}</p>
      </div>
      <p className={`col-span-2 flex items-center justify-end gap-2 text-right text-[14px] md:order-last md:col-span-1 ${TONES[tone]}`}>
        {tone === 'live' && <LiveDot />}
        {status}
      </p>
      <TeamName {...a} side="a" />
      <p className={`text-center font-display leading-none font-black ${score ? 'text-[24px] text-iv md:text-[28px]' : 'text-[22px] text-dm md:text-[24px]'}`}>
        {score ?? 'VS'}
      </p>
      <TeamName {...b} side="b" />
      {href && (
        <Link href={href} className="absolute inset-0 transition-colors duration-150 hover:bg-iv/[.03]">
          <span className="sr-only">{teams}</span>
        </Link>
      )}
    </li>
  );
}

function TeamName({ name, tag, side }: { name: string; tag: string; side: 'a' | 'b' }) {
  return (
    <p className={`flex items-center gap-2.5 font-display text-[18px] leading-none font-black text-iv uppercase md:text-[22px] ${side === 'a' ? 'justify-end text-right' : 'flex-row-reverse justify-end'}`}>
      {name}
      <Tag>{tag}</Tag>
    </p>
  );
}

export function LiveDot() {
  return <span aria-hidden="true" className="size-2 shrink-0 animate-pulse rounded-full bg-red" />;
}
