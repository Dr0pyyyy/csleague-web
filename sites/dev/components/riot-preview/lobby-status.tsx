'use client';

import type { ReactNode } from 'react';
import { LiveDot } from '@/components/league/live-dot';
import { useLobby } from '@/lib/riot-preview/test-lobby';

export type LobbyLabels = Record<'open' | 'ready' | 'failed' | 'start' | 'live' | 'loading' | 'missing' | 'break' | 'over' | 'join' | 'back' | 'again', string>;
type State = ReturnType<typeof useLobby>;

/** „Lobby · 14:32“, „Ready check · 0:41“ nebo „Živě · hra 1“. */
export function lobbyLabel({ phase, time, game }: State, t: LobbyLabels): string {
  return t[phase].replace('#', phase === 'open' || phase === 'ready' || phase === 'break' ? time : `${game}`);
}

/** Tlačítko pro hráče jednoho z obou týmů. Ostatní ho nevidí. */
export function lobbyAction({ phase, seat, joined }: State, t: LobbyLabels): string | null {
  if (!seat || phase === 'failed' || phase === 'over') return null;
  if (phase === 'live') return t.again;
  return joined || phase !== 'open' ? t.back : t.join;
}

export function LobbyStatus({ texts }: { texts: LobbyLabels }) {
  const lobby = useLobby();
  return (
    <span data-lobby-status className={`flex items-center gap-2 tabular-nums ${lobby.joining ? 'font-semibold text-or' : lobby.phase === 'live' ? 'text-red-text' : ''}`}>
      {lobby.phase === 'live' && <LiveDot />}
      {lobbyLabel(lobby, texts)}
    </span>
  );
}

export function LobbyScore() {
  const { score } = useLobby();
  return <>{score.a} : {score.b}</>;
}

/** Místo „Vítěz čtvrtfinále 3“ ukáže tým, který postoupil z lobby. */
export function Advancing({ a, b, children }: { a: ReactNode; b: ReactNode; children: ReactNode }) {
  const { winner } = useLobby();
  return winner ? (winner === 'a' ? a : b) : children;
}

/** Řádek zápasu, který má oranžový rámeček, dokud se do lobby vstupuje. */
export function LobbyRow({ className, children }: { className: string; children: ReactNode }) {
  const { joining } = useLobby();
  return <li data-joining={joining} className={`${className} -mx-3 px-3 ${joining ? 'outline-2 -outline-offset-2 outline-or outline-solid' : ''}`}>{children}</li>;
}
