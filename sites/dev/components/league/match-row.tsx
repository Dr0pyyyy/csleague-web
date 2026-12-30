import Link from 'next/link';
import type { ReactNode } from 'react';
import { Advancing, LobbyRow, LobbyScore, LobbyStatus, type LobbyLabels } from '@/components/riot-preview/lobby-status';
import { LiveDot } from './live-dot';
import { Tag } from './tag';
import { TeamButton } from './team-panel';

/** Tým v zápase. Bez slug a tagu je to budoucí vítěz jiného zápasu. */
export type MatchSide = { slug?: string; name: string; tag?: string; /** Týmy zápasu s otevřeným lobby, ze kterého sem jeden postoupí. */ from?: { a: MatchSide; b: MatchSide } };

export type MatchRowView = {
  id: string;
  href?: string;
  main: string;
  format: string;
  a: MatchSide;
  b: MatchSide;
  score?: string;
  status: string;
  tone: 'muted' | 'plain' | 'live';
  /** Zápas s otevřeným lobby: stav se mění v prohlížeči. */
  lobby?: LobbyLabels;
};

const TONES = { muted: 'text-dm', plain: 'text-iv', live: 'text-red-text' };

/** Řádek zápasu: čas, tým A, skóre, tým B, stav. Na telefonu se složí do dvou řádků. */
export function MatchRow({ match }: { match: MatchRowView }) {
  const { href, main, format, a, b, score, status, tone, lobby } = match;
  const teams = `${a.name} – ${b.name}`;
  const className = 'relative grid grid-cols-[1fr_56px_1fr] items-center gap-y-3 border-b border-line py-4 md:h-[76px] md:grid-cols-[84px_1fr_84px_1fr_150px] md:py-0';
  const content = (
    <>
      <div>
        <p className="font-display text-[22px] leading-none font-black text-iv uppercase">{main}</p>
        <p className="mt-1.5 text-[12px] leading-3 text-dm">{format}</p>
      </div>
      <p className={`col-span-2 flex items-center justify-end gap-2 text-right text-[14px] md:order-last md:col-span-1 ${TONES[tone]}`}>
        {tone === 'live' && <LiveDot />}
        {lobby ? <LobbyStatus texts={lobby} /> : status}
      </p>
      <TeamName {...a} side="a" />
      <p className={`text-center font-display leading-none font-black ${score || lobby ? 'text-[24px] text-iv md:text-[28px]' : 'text-[22px] text-dm md:text-[24px]'}`}>
        {lobby ? <LobbyScore /> : score ?? 'VS'}
      </p>
      <TeamName {...b} side="b" />
      {href && (
        <Link href={href} className="absolute inset-0 transition-colors duration-150 hover:bg-iv/[.03]">
          <span className="sr-only">{teams}</span>
        </Link>
      )}
    </>
  );
  return lobby ? <LobbyRow className={className}>{content}</LobbyRow> : <li className={className}>{content}</li>;
}

function TeamName({ slug, name, tag, from, side }: MatchSide & { side: 'a' | 'b' }): ReactNode {
  if (from) return <Advancing a={<TeamName {...from.a} side={side} />} b={<TeamName {...from.b} side={side} />}><TeamName name={name} side={side} /></Advancing>;
  return (
    <p className={`flex ${side === 'a' ? 'justify-end text-right' : ''}`}>
      <TeamButton
        slug={slug}
        className={`relative z-1 flex min-h-11 items-center gap-2.5 ${tag ? 'font-display text-[18px] leading-none font-black text-iv uppercase md:text-[22px]' : 'text-[15px] leading-5 text-mu'} ${side === 'a' ? '' : 'flex-row-reverse'}`}
      >
        {name}
        {tag && <Tag>{tag}</Tag>}
      </TeamButton>
    </p>
  );
}
