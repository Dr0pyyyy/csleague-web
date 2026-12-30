import { getTranslations } from 'next-intl/server';
import { PLAYOFF_SPOTS, type StandingsRow } from '@/lib/league/standings';
import type { Team } from '@/lib/league/types';
import { Tag } from './tag';
import { TeamButton } from './team-panel';

const ROUNDS = [1, 2, 3, 4, 5];

/** Tabulka Swissu. Na počítači ukazuje i soupeře v jednotlivých kolech, pod oranžovou čarou týmy nepostupují. */
export async function StandingsTable({ rows, findTeam }: { rows: StandingsRow[]; findTeam: (slug: string) => Team }) {
  const t = await getTranslations('matchesPage');
  const league = await getTranslations('league');
  const head = 'pb-1.5 font-normal';
  const number = 'font-display text-[20px] font-black whitespace-nowrap md:text-[23px]';
  return (
    <table className="w-full text-left">
      <caption className="sr-only">{t('standings')}</caption>
      <thead className="text-[13px] leading-5 text-dm">
        <tr className="border-b border-line">
          <th scope="col" className="w-8 md:w-12"><span className="sr-only">{t('position')}</span></th>
          <th scope="col" className={head}>{t('team')}</th>
          <th scope="col" className={`${head} w-18 md:w-24`}>{t('record')}</th>
          <th scope="col" className={`${head} w-14 text-right md:w-28 wide:text-left`}>{t('opponentWins')}</th>
          {ROUNDS.map((round) => <th key={round} scope="col" className={`${head} hidden w-[104px] wide:table-cell`}>{t('round', { round })}</th>)}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ team, wins, losses, opponentWins, results }, index) => {
          const through = index < PLAYOFF_SPOTS;
          return (
            <tr key={team.slug} data-through={through} className={`h-[59px] border-b ${index === PLAYOFF_SPOTS - 1 ? 'border-or' : 'border-line'}`}>
              <td className={`font-display text-[20px] font-black ${through ? 'text-or' : 'text-dm'}`}>{index + 1}</td>
              <th scope="row" className={`font-display text-[20px] leading-none font-black uppercase md:text-[23px] ${through ? 'text-iv' : 'text-mu'}`}>
                <TeamButton slug={team.slug} className="flex min-h-11 items-center gap-3"><Tag>{team.tag}</Tag>{team.name}</TeamButton>
              </th>
              <td className={`${number} text-iv`}>{wins} – {losses}</td>
              <td className={`${number} text-right text-mu wide:text-left`}>{opponentWins}</td>
              {ROUNDS.map((round) => {
                const result = results.find(({ match }) => match.round === round);
                if (!result) return <td key={round} className="hidden text-dm wide:table-cell">–</td>;
                const opponent = findTeam(result.opponent);
                return (
                  <td key={round} className="hidden wide:table-cell">
                    <span className="flex items-center gap-2 text-[14px]">
                      <span className={`w-4 font-semibold ${result.won ? 'text-ok' : 'text-dm'}`}>
                        <span aria-hidden="true">{t(result.won ? 'wins' : 'losses')}</span>
                        <span className="sr-only">{league(result.won ? 'win' : 'loss')}</span>
                      </span>
                      <TeamButton slug={opponent.slug} label={`${opponent.tag} ${opponent.name}`}><Tag>{opponent.tag}</Tag></TeamButton>
                    </span>
                  </td>
                );
              })}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
