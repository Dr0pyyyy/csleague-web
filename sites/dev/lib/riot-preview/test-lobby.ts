'use client';

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { useTestSession } from './test-session';

/**
 * Zkušební lobby zápasu PP – VV. Nic se neposílá na server: čas, ostatní hráči i kód jsou vymyšlení a stav je jen v téhle
 * kartě prohlížeče. Ve skutečné verzi drží stav, odpočet i kód server.
 */
export type LobbyPhase = 'open' | 'ready' | 'failed' | 'start' | 'live' | 'loading' | 'missing' | 'break' | 'over';
type Lobby = {
  phase: LobbyPhase;
  /** Konec odpočtu: zavření lobby, ready check, pauza mezi hrami nebo načítání výsledku. */
  deadline: number;
  /** Místa zkušebních hráčů, kteří do lobby vstoupili a kteří potvrdili připravenost. */
  joined: string[];
  confirmed: string[];
  wins: ('a' | 'b')[];
  /** Vítěz dohrané hry, dokud výsledek nedorazí. */
  pending?: 'a' | 'b';
};

/** „Teď“ je v náhledu 18:45 a zápas začíná v 19:00. */
export const OPEN_SECONDS = 15 * 60;
export const READY_SECONDS = 60;
/** Pauza mezi hrami série. Délku zatím nikdo neschválil, je to návrh. */
export const BREAK_SECONDS = 5 * 60;
const LOADING_SECONDS = 3;
const WINS_NEEDED = 2;
const KEY = 'csl:test-lobby';

/** Zkušební účty hrají za základní Midy obou týmů. Ostatní účty v zápase nejsou. */
const SEATS: Record<string, string> = { TEST: 'a2', TEST2: 'b2' };
export const SLOTS = (['a', 'b'] as const).flatMap((side) => [0, 1, 2, 3, 4].map((index) => `${side}${index}`));
/** Za kolik sekund po otevření stránky ostatní hráči dorazí a za kolik potvrdí připravenost. */
const ARRIVES = [0, 0, 0, 0, 25, 0, 0, 0, 10, 45];
const CONFIRMS = [2, 4, 1, 3, 6, 1, 5, 2, 7, 9];

const fresh = (): Lobby => ({ phase: 'open', deadline: Date.now() + OPEN_SECONDS * 1000, joined: [], confirmed: [], wins: [] });
const listeners = new Set<() => void>();
let state: Lobby | undefined;

function read(): Lobby {
  if (!state) {
    try {
      const saved = sessionStorage.getItem(KEY);
      state = saved ? (JSON.parse(saved) as Lobby) : fresh();
    } catch {
      state = fresh();
    }
  }
  return state;
}

// Ukládá se, až když člověk něco udělá. Pouhé prohlížení v prohlížeči nic nenechá.
function write(next: Lobby, save = true) {
  state = next;
  try {
    if (save) sessionStorage.setItem(KEY, JSON.stringify(next));
    else sessionStorage.removeItem(KEY);
  } catch {
    // Bez úložiště lobby vydrží do obnovení stránky.
  }
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const left = ({ deadline }: Lobby, now: number) => Math.max(0, Math.ceil((deadline - now) / 1000));
const isReady = (lobby: Lobby, slot: string, seconds: number) =>
  lobby.joined.includes(slot) ? lobby.confirmed.includes(slot) : READY_SECONDS - seconds >= CONFIRMS[SLOTS.indexOf(slot)]!;

/** Posune lobby, když doběhl odpočet nebo jsou všichni připravení. */
function tick() {
  const lobby = read();
  const seconds = left(lobby, Date.now());
  if (lobby.phase === 'loading' && !seconds) resultArrived();
  else if (lobby.phase === 'break' && !seconds) startCheck();
  else if (lobby.phase === 'open' && !seconds) {
    if (lobby.joined.length) startCheck();
    else write({ ...lobby, phase: 'failed' }, false);
  } else if (lobby.phase === 'ready') {
    if (SLOTS.every((slot) => isReady(lobby, slot, seconds))) write({ ...lobby, phase: 'start' });
    else if (!seconds) write({ ...lobby, phase: 'failed' });
  }
}

export const joinLobby = (slot: string) => write({ ...read(), joined: [...new Set([...read().joined, slot])] });
export const startCheck = () => write({ ...read(), phase: 'ready', deadline: Date.now() + READY_SECONDS * 1000, confirmed: [] });
export const confirmReady = (slot: string) => {
  write({ ...read(), confirmed: [...new Set([...read().confirmed, slot])] });
  tick();
};
export const startGame = () => write({ ...read(), phase: 'live' });
/** Konec hry: výsledek se chvíli načítá, stejně jako bude z Riot API. */
export const finishGame = (winner: 'a' | 'b') => write({ ...read(), phase: 'loading', pending: winner, deadline: Date.now() + LOADING_SECONDS * 1000 });
export const loseResult = () => write({ ...read(), phase: 'missing' });
export function resultArrived() {
  const { pending, ...lobby } = read();
  if (!pending) return;
  const wins = [...lobby.wins, pending];
  const over = wins.filter((side) => side === pending).length >= WINS_NEEDED;
  write({ ...lobby, wins, phase: over ? 'over' : 'break', deadline: Date.now() + BREAK_SECONDS * 1000, confirmed: [] });
}
export const resetLobby = () => write(fresh(), false);

/** Stav lobby pro stránku zápasu, pavouka i rozpis. Na serveru a při prvním vykreslení je lobby právě otevřené. */
export function useLobby(enabled = true) {
  const lobby = useSyncExternalStore(subscribe, read, () => null);
  const session = useTestSession();
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    const update = () => {
      tick();
      setNow(Date.now());
    };
    const first = setTimeout(update);
    const timer = setInterval(update, 250);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [enabled]);
  return useMemo(() => {
    const phase = lobby?.phase ?? 'open';
    const seconds = lobby && now ? Math.min(left(lobby, now), phase === 'ready' ? READY_SECONDS : phase === 'break' ? BREAK_SECONDS : OPEN_SECONDS) : OPEN_SECONDS;
    const wins = lobby?.wins ?? [];
    const seat = session?.riot ? SEATS[session.riot] : undefined;
    return {
      phase,
      seat,
      joined: !!seat && !!lobby?.joined.includes(seat),
      confirmed: !!seat && !!lobby?.confirmed.includes(seat),
      time: `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`,
      /** Do zápasu se právě vstupuje, proto má oranžový rámeček. */
      joining: phase === 'open' || phase === 'break' || phase === 'ready',
      game: Math.min(wins.length + 1, 3),
      wins,
      /** Vítěz celého zápasu, zapíše se do dalšího kola pavouka. */
      winner: phase === 'over' ? wins.at(-1) : undefined,
      score: { a: wins.filter((side) => side === 'a').length, b: wins.filter((side) => side === 'b').length },
      present: (slot: string) => (slot === seat || lobby?.joined.includes(slot) ? !!lobby?.joined.includes(slot) : OPEN_SECONDS - seconds >= ARRIVES[SLOTS.indexOf(slot)]!),
      ready: (slot: string) => !!lobby && isReady(lobby, slot, seconds),
    };
  }, [lobby, now, session]);
}
