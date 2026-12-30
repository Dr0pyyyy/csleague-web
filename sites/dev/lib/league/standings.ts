import type { Match, Team } from './types';

export type SwissResult = { match: Match; opponent: string; won: boolean };
export type StandingsRow = { team: Team; wins: number; losses: number; opponentWins: number; results: SwissResult[] };

/** Kolik týmů postupuje ze Swissu do play-off. */
export const PLAYOFF_SPOTS = 8;

/** Tabulka Swissu: výhry, pak součet výher soupeřů, pak vzájemný zápas. Neodehrané zápasy se nepočítají. */
export function standings(teams: Team[], matches: Match[]): StandingsRow[] {
  const played = matches.filter((match) => match.phase === 'swiss' && match.status === 'finished' && match.score);
  const rows = teams.map((team): StandingsRow => {
    const results = played.flatMap((match): SwissResult[] => {
      const { teamA, teamB, score } = match;
      if (teamA !== team.slug && teamB !== team.slug) return [];
      const first = teamA === team.slug;
      return [{ match, opponent: (first ? teamB : teamA)!, won: score!.a > score!.b === first }];
    });
    const wins = results.filter(({ won }) => won).length;
    return { team, wins, losses: results.length - wins, opponentWins: 0, results };
  });
  const winsOf = new Map(rows.map(({ team, wins }) => [team.slug, wins]));
  for (const row of rows) row.opponentWins = row.results.reduce((sum, { opponent }) => sum + (winsOf.get(opponent) ?? 0), 0);
  const direct = (x: StandingsRow, y: StandingsRow) => {
    const result = x.results.find(({ opponent }) => opponent === y.team.slug);
    return result ? (result.won ? -1 : 1) : 0;
  };
  const compare = (x: StandingsRow, y: StandingsRow) => y.wins - x.wins || y.opponentWins - x.opponentWins;
  // Vzájemný zápas rozhoduje jen mezi dvěma týmy, ve trojici může být do kruhu.
  const pair = (x: StandingsRow) => rows.filter((row) => compare(row, x) === 0).length === 2;
  return [...rows].sort((x, y) => compare(x, y) || (pair(x) ? direct(x, y) : 0));
}
