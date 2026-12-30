import type { GroupId, Match, Team } from './types';

export type StandingsRow = { team: Team; wins: number; losses: number; scoreFor: number; scoreAgainst: number };

/** Tabulka skupiny podle pravidla 3.5: výhry, vzájemný zápas, rozdíl skóre. Dodatečný zápas řeší admin. */
export function standings(group: GroupId, teams: Team[], matches: Match[]): StandingsRow[] {
  const played = matches.filter((m) => m.phase === `group${group}` && m.status === 'finished' && m.score);
  const rows = teams
    .filter((team) => team.group === group)
    .map((team): StandingsRow => {
      const row = { team, wins: 0, losses: 0, scoreFor: 0, scoreAgainst: 0 };
      for (const { teamA, teamB, score } of played) {
        if (!score || (teamA !== team.slug && teamB !== team.slug)) continue;
        const [own, other] = teamA === team.slug ? [score.a, score.b] : [score.b, score.a];
        row.scoreFor += own;
        row.scoreAgainst += other;
        if (own > other) row.wins++;
        else row.losses++;
      }
      return row;
    });
  const headToHead = (x: Team, y: Team) => {
    const match = played.find((m) => [m.teamA, m.teamB].includes(x.slug) && [m.teamA, m.teamB].includes(y.slug));
    if (!match?.score) return 0;
    const diff = match.score.a - match.score.b;
    return match.teamA === x.slug ? -diff : diff;
  };
  return rows.sort((x, y) => {
    const byWins = y.wins - x.wins;
    if (byWins) return byWins;
    // Vzájemný zápas rozhoduje jen mezi dvěma týmy, ve trojici může být do kruhu.
    const tied = rows.filter((row) => row.wins === x.wins);
    const direct = tied.length === 2 ? headToHead(x.team, y.team) : 0;
    return direct || y.scoreFor - y.scoreAgainst - (x.scoreFor - x.scoreAgainst);
  });
}
