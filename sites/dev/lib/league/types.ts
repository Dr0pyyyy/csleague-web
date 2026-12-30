import type { Video } from '../video';

/** Datové typy ligy podle kapitoly 6 zadání. Fáze 2 až 4 je naplní z databáze. */
export type Role = 'top' | 'jungle' | 'mid' | 'bot' | 'support' | 'sub1' | 'sub2';
export type Server = 'EUNE' | 'EUW';
export type Phase = 'swiss' | 'quarterfinal' | 'semifinal' | 'final';
export type Localized = { cs: string; en: string };

export type Player = {
  role: Role;
  /** Jen u hráče, který dal souhlas se zveřejněním. Jinak se ukazuje „Hráč N“. */
  gameName?: string;
};

export type Team = {
  slug: string;
  name: string;
  tag: string;
  server: Server;
  registeredAt: string;
  hasLogo?: boolean;
  /** Pořadí je stálé, číslo „Hráč N“ je pozice v tomhle seznamu. První je kapitán. */
  players: Player[];
};

export type PlayerStats = { champion: string; k: number; d: number; a: number; gold: number; /** Pořadí na soupisce, když nehrál základní hráč své role. */ player?: number };
export type MatchEvent = { time: string; text: Localized; key?: boolean };

export type Game = {
  /** Označení hry z ovládací aplikace. Stejná hra nahraná znovu se podle něj jen přepíše. */
  appId?: string;
  durationSec: number;
  winner: 'a' | 'b';
  bans: { a: number; b: number };
  /** Pět hráčů v pořadí Top, Jungle, Mid, Bot, Support. */
  stats: { a: PlayerStats[]; b: PlayerStats[] };
  /** Průběh a poznámku dopisuje admin, z aplikace nepřijdou. */
  events?: MatchEvent[];
  /** Záznam na Twitchi nebo YouTube. Bez něj stránka zápasu ukazuje jen náhled místa pro přehrávač. */
  recording?: Video;
  adminNote?: Localized;
};

export type Match = {
  id: string;
  phase: Phase;
  /** Kolo Swissu, 1 až 5. */
  round?: number;
  /** Pořadí zápasu v kole play-off shora, od 1. Určuje, kam postoupí vítěz (lib/league/bracket.ts). */
  slot?: number;
  format: 'Bo1' | 'Bo3' | 'Bo5';
  scheduledAt: string;
  /** null, dokud se neví, kdo do zápasu play-off postoupí. */
  teamA: string | null;
  teamB: string | null;
  status: 'scheduled' | 'live' | 'finished';
  score?: { a: number; b: number };
  liveClock?: string;
  admin: string;
  durationSec?: number;
  /** Odehrané hry v pořadí. Zápas bez statistik je nemá. */
  games?: Game[];
  /** Tým, který zápas kontumoval. Zapisuje se jako výhra soupeře 1 : 0 bez herních dat (pravidlo 5.1). */
  forfeit?: 'a' | 'b';
  /** Kód pro nejbližší hru. V sérii má každá hra svůj. */
  code?: { value: string; generatedAt?: string };
  /** Lobby zápasu je otevřené. Vstupuje se do něj na stránce zápasu. */
  lobby?: boolean;
};
