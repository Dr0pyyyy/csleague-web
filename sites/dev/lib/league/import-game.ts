import { advance } from './bracket';
import type { Game, Match, PlayerStats, Team } from './types';

/** Obsah season.json: všechno, co smí vidět každý návštěvník. Bez kódů a bez celých Riot ID. */
export type Season = { test: boolean; updated: string; teams: Team[]; matches: Match[] };

const ROLES = ['TOP', 'JUNGLE', 'MIDDLE', 'BOTTOM', 'UTILITY'];
type Side = 'A' | 'B';
type FilePlayer = { riotId: string; role: string; sampionNazev: string; k: number; d: number; a: number; zlato: number };
type FileTeam = { bany: string[]; hraci: FilePlayer[] };
/** Jedna hra tak, jak ji ukládá ovládací aplikace. Klíče jsou česky, protože tak je zapisuje. */
type GameFile = {
  id: string;
  verze: number;
  ulozeno: string;
  cisloHry: number;
  demo?: boolean;
  stav?: string;
  zapas: { tymy: Record<Side, { zkratka: string }> };
  modra: Side;
  vitez: Side;
  hra: { zacatek: string; delka: number; modra: FileTeam; cervena: FileTeam };
};

/** Klíč je zároveň klíč textu v messages → adminPage.importErrors. */
export type ImportError = 'file' | 'excluded' | 'team' | 'match' | 'number' | 'player';
export type ImportResult =
  | { season: Season; match: Match; game: Game; number: number; replaced: boolean }
  | { error: ImportError; detail: string };

class Refused extends Error {
  constructor(readonly code: ImportError, readonly detail = '') {
    super(code);
  }
}

const isSide = (value: unknown): value is Side => value === 'A' || value === 'B';
const count = (value: unknown) => typeof value === 'number' && Number.isInteger(value) && value >= 0;

function check(data: unknown): GameFile {
  const file = data as GameFile | null;
  const sides = [file?.hra?.modra, file?.hra?.cervena];
  const valid =
    file?.verze === 1 && typeof file.id === 'string' && isSide(file.modra) && isSide(file.vitez) &&
    count(file.cisloHry) && count(file.hra?.delka) &&
    !Number.isNaN(Date.parse(file.ulozeno)) && !Number.isNaN(Date.parse(file.hra.zacatek)) &&
    (['A', 'B'] as const).every((side) => typeof file.zapas?.tymy?.[side]?.zkratka === 'string') &&
    sides.every((side) =>
      Array.isArray(side?.bany) && Array.isArray(side.hraci) &&
      ROLES.every((role) => side.hraci.filter((player) => player?.role === role).length === 1) && side.hraci.length === 5 &&
      side.hraci.every((p) => typeof p.riotId === 'string' && typeof p.sampionNazev === 'string' && [p.k, p.d, p.a, p.zlato].every(count)),
    );
  if (!valid) throw new Refused('file');
  if (file.demo || file.stav === 'vyrazeno') throw new Refused('excluded');
  return file;
}

function apply(season: Season, rosters: Record<string, string[]>, data: unknown): ImportResult {
  const file = check(data);
  const team = (side: Side) => {
    const tag = file.zapas.tymy[side].zkratka;
    const found = season.teams.find((item) => item.tag.toLowerCase() === tag.toLowerCase());
    if (!found) throw new Refused('team', tag);
    return found;
  };
  const [first, second] = [team('A'), team('B')];
  const pair = `${first.tag} – ${second.tag}`;
  // Zápas bez termínu přijde na řadu až po zápasech s termínem.
  const distance = (match: Match) => match.scheduledAt === null ? Number.MAX_VALUE : Math.abs(Date.parse(match.scheduledAt) - Date.parse(file.hra.zacatek));
  const both = season.matches.filter((m) => first !== second && [m.teamA, m.teamB].includes(first.slug) && [m.teamA, m.teamB].includes(second.slug));
  const known = both.find((m) => m.games?.some((game) => game.appId === file.id));
  const match = known ?? both.filter((m) => m.status !== 'finished').sort((x, y) => distance(x) - distance(y))[0];
  if (!match) throw new Refused('match', pair);

  const games = [...(match.games ?? [])];
  const index = known ? games.findIndex((game) => game.appId === file.id) : games.length;
  if (file.cisloHry !== index + 1) throw new Refused('number', `${file.cisloHry}`);

  // V souboru je A a B podle aplikace, v zápase podle rozpisu.
  const side = (letter: Side) => (match.teamA === (letter === 'A' ? first : second).slug ? 'a' : 'b');
  const stats = (letter: Side): PlayerStats[] => {
    const roster = (rosters[(letter === 'A' ? first : second).slug] ?? []).map((id) => id.toLowerCase());
    const { hraci } = letter === file.modra ? file.hra.modra : file.hra.cervena;
    return ROLES.map((role, position) => {
      const row = hraci.find((player) => player.role === role)!;
      const player = roster.indexOf(row.riotId.toLowerCase());
      if (player < 0) throw new Refused('player', row.riotId);
      return { champion: row.sampionNazev, k: row.k, d: row.d, a: row.a, gold: row.zlato, ...(player !== position && { player }) };
    });
  };
  const bans = (letter: Side) => (letter === file.modra ? file.hra.modra : file.hra.cervena).bany.length;
  const [a, b]: Side[] = side('A') === 'a' ? ['A', 'B'] : ['B', 'A'];
  const { events, adminNote, recording } = games[index] ?? {};
  const game: Game = {
    appId: file.id,
    durationSec: file.hra.delka,
    winner: side(file.vitez),
    bans: { a: bans(a!), b: bans(b!) },
    stats: { a: stats(a!), b: stats(b!) },
    ...(events && { events }),
    ...(adminNote && { adminNote }),
    ...(recording && { recording }),
  };
  games[index] = game;

  const wins = (letter: 'a' | 'b') => games.filter((item) => item.winner === letter).length;
  const score = { a: wins('a'), b: wins('b') };
  const needed = Math.ceil(Number(match.format.slice(2)) / 2);
  const finished = Math.max(score.a, score.b) >= needed;
  const updated: Match = {
    ...match,
    status: finished ? 'finished' : 'live',
    score,
    durationSec: match.format === 'Bo1' ? game.durationSec : undefined,
    liveClock: undefined,
    games,
  };
  return {
    season: { ...season, updated: file.ulozeno, matches: advance(season.matches.map((item) => (item === match ? updated : item)), updated) },
    match: updated,
    game,
    number: file.cisloHry,
    replaced: !!known,
  };
}

/** Zapíše hru z ovládací aplikace do sezóny. Nic neukládá, vrátí nový obsah season.json, nebo důvod odmítnutí. */
export function importGame(season: Season, rosters: Record<string, string[]>, data: unknown): ImportResult {
  try {
    return apply(season, rosters, data);
  } catch (error) {
    if (error instanceof Refused) return { error: error.code, detail: error.detail };
    throw error;
  }
}
