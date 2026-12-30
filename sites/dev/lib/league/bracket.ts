import type { Match, Phase } from './types';

export type PlayoffPhase = Exclude<Phase, 'swiss'>;
/** Kola play-off a počet zápasů v nich. Vítěz zápasu 1 a 2 hraje v dalším kole zápas 1, vítěz 3 a 4 zápas 2. */
export const PLAYOFF: { phase: PlayoffPhase; size: number }[] = [
  { phase: 'quarterfinal', size: 4 },
  { phase: 'semifinal', size: 2 },
  { phase: 'final', size: 1 },
];

export const winner = ({ status, score, teamA, teamB }: Match): string | null =>
  status === 'finished' && score ? (score.a > score.b ? teamA : teamB) : null;

/** Zápas, jehož vítěz do tohohle místa přijde. */
export function feeder(phase: Phase, slot: number, side: 'a' | 'b'): { phase: PlayoffPhase; slot: number } | null {
  const round = PLAYOFF.findIndex((item) => item.phase === phase);
  return round > 0 ? { phase: PLAYOFF[round - 1]!.phase, slot: slot * 2 - (side === 'a' ? 1 : 0) } : null;
}

/** Zapíše vítěze play-off do zápasu dalšího kola. Po opravě výsledku se soupeř jen vymění. */
export function advance(matches: Match[], played: Match): Match[] {
  return matches.map((match) => {
    const side = (['a', 'b'] as const).find((key) => {
      const from = feeder(match.phase, match.slot ?? 0, key);
      return from && from.phase === played.phase && from.slot === played.slot;
    });
    return side ? { ...match, [side === 'a' ? 'teamA' : 'teamB']: winner(played) } : match;
  });
}
