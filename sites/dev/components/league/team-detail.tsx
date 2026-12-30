import { getLocale, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { localePath } from '@/i18n/paths';
import { formatDate, formatWeekday } from '@/lib/league/format';
import type { StandingsRow } from '@/lib/league/standings';
import type { Match, Team } from '@/lib/league/types';
import { matchSide, publicName, stageName } from '@/lib/league/view';
import { Tag } from './tag';
import { TeamButton } from './team-panel';

/** Obsah bočního panelu: umístění, soupiska s hrami hráčů a zápasy týmu. */
export async function TeamDetail({ row, position, matches, findTeam }: { row: StandingsRow; position: number; matches: Match[]; findTeam: (slug: string) => Team }) {
  const locale = await getLocale();
  const t = await getTranslations('matchesPage');
  const league = await getTranslations('league');
  const page = await getTranslations('teamPage');
  const { team } = row;
  const own = matches.filter((match) => match.teamA === team.slug || match.teamB === team.slug);

  // Hry hráče jen ze zápasů ligy a jen u hráče, který souhlasil se zveřejněním.
  const gamesOf = (index: number) =>
    own.flatMap((match) => {
      const [side, other] = match.teamA === team.slug ? (['a', match.teamB] as const) : (['b', match.teamA] as const);
      return (match.games ?? []).flatMap((game) => {
        const stats = game.stats[side].find((line, place) => (line.player ?? place) === index);
        return stats && other ? [{ ...stats, id: match.id, against: findTeam(other).tag, won: game.winner === side }] : [];
      });
    });

  const history = await Promise.all(
    own.map(async (match) => {
      const first = match.teamA === team.slug;
      const { score } = match;
      const [us, them] = score ? (first ? [score.a, score.b] : [score.b, score.a]) : [0, 0];
      return {
        match,
        stage: await stageName(match, locale),
        opponent: await matchSide(match, first ? 'b' : 'a', findTeam, locale),
        score: score && `${us} : ${them}`,
        state: match.status === 'finished' ? league(us > them ? 'win' : 'loss') : match.status === 'live' ? league('live') : `${formatWeekday(match.scheduledAt, locale)} ${formatDate(match.scheduledAt, locale, false)}`,
      };
    }),
  );
  const heading = 'mt-9 border-b border-line pb-2 text-[24px] leading-none text-iv';
  const line = 'border-b border-line py-2.5';

  return (
    <>
      <h2 tabIndex={-1} className="mt-2 flex items-center gap-4 text-[36px] leading-none text-cr outline-none md:text-[46px]">
        <Tag size={64}>{team.tag}</Tag>
        {team.name}
      </h2>
      <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
        {[[t('swissPlace'), locale === 'cs' ? `${position}.` : position], [t('swissRecord'), `${row.wins} – ${row.losses}`], [t('server'), team.server]].map(([label, value]) => (
          <div key={label}>
            <dt className="text-[14px] leading-5 text-dm">{label}</dt>
            <dd className="font-display text-[26px] leading-8 font-black text-iv">{value}</dd>
          </div>
        ))}
      </dl>
      <Link href={localePath(`/tymy/${team.slug}`, locale)} className="mt-4 inline-block py-1 text-[15px] text-or underline underline-offset-4">{t('teamPage')}</Link>

      <h3 className={heading}>{page('roster')}</h3>
      <ul>
        {team.players.map((player, index) => {
          const name = publicName(team.players, index, league('player'));
          const games = player.gameName ? gamesOf(index) : [];
          const role = <span className="w-24 shrink-0 text-[14px] text-dm">{league(player.role === 'sub1' && team.players.length === 6 ? 'sub' : player.role)}</span>;
          const label = <span className={`grow font-display text-[21px] leading-6 font-black uppercase ${player.gameName ? 'text-iv' : 'text-dm'}`}>{name}</span>;
          if (!games.length) {
            return (
              <li key={player.role} className={`flex items-center gap-2 ${line}`}>
                {role}{label}
                {!player.gameName && <span className="text-right text-[13px] leading-4 text-dm">{page('noConsent')}</span>}
              </li>
            );
          }
          return (
            <li key={player.role} className={line}>
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center gap-2 hover:[&>span]:text-or [&::-webkit-details-marker]:hidden">
                  {role}{label}
                  <span className="text-[13px] text-dm">{t('gamesCount', { count: games.length })}</span>
                  <svg viewBox="0 0 12 12" aria-hidden="true" className="size-3 shrink-0 text-dm transition-transform duration-150 group-open:rotate-180"><path d="M1 3.5 6 9l5-5.5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
                </summary>
                <p className="mt-2 text-[13px] leading-5 text-dm">{page('verified')}</p>
                <table className="mt-1 w-full text-left text-[14px] leading-7 text-mu">
                  <thead className="sr-only">
                    <tr>{[t('opponent'), t('champion'), 'K / D / A', t('result')].map((label) => <th key={label} scope="col">{label}</th>)}</tr>
                  </thead>
                  <tbody>
                    {games.map((game, number) => (
                      <tr key={number}>
                        <td className="w-14">{game.against}</td>
                        <td className="text-iv">{game.champion}</td>
                        <td>{game.k} / {game.d} / {game.a}</td>
                        <td className="text-right">{league(game.won ? 'win' : 'loss')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            </li>
          );
        })}
      </ul>

      <h3 className={heading}>{page('matches')}</h3>
      <ul>
        {history.reverse().map(({ match, stage, opponent, score, state }) => (
          <li key={match.id} className={`grid grid-cols-[1fr_auto] items-center gap-x-4 ${line}`}>
            <span className="col-span-2 text-[13px] leading-5 text-dm">{stage}</span>
            <TeamButton slug={opponent.slug} className={opponent.slug ? 'font-display text-[21px] leading-6 font-black text-iv' : 'text-[15px] leading-6 text-mu'}>{opponent.name}</TeamButton>
            <span className="text-right text-[14px] text-mu">
              {score && <b className="mr-2 font-display text-[20px] font-black text-iv">{score}</b>}
              {match.games ? <Link href={localePath(`/zapasy/${match.id}`, locale)} aria-label={`${state}, ${t('detail')}: ${team.name} – ${opponent.name}, ${stage}`} className="underline underline-offset-4 hover:text-iv">{state}</Link> : state}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
