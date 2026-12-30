import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { MatchRow } from '@/components/league/match-row';
import { TeamLogo } from '@/components/league/tag';
import { PreviewScreen, previewMetadata } from '@/components/riot-preview/preview-screen';
import { winner } from '@/lib/league/bracket';
import { formatDate } from '@/lib/league/format';
import { standings } from '@/lib/league/standings';
import { matchRow, publicName } from '@/lib/league/view';
import { pageLocale } from '@/lib/page-props';
import { findTeam, matches, teams } from '@/lib/riot-preview/sample';

type Props = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => teams.map(({ slug }) => ({ slug }));

async function load({ params }: Props) {
  const { slug } = await params;
  return teams.find((team) => team.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const locale = await pageLocale(props);
  const team = await load(props);
  const t = await getTranslations('teamPage');
  return previewMetadata(`/tymy/${team.slug}`, locale, team.name, t('description', { team: team.name }));
}

export default async function TeamPage(props: Props) {
  const locale = await pageLocale(props);
  const team = await load(props);
  const t = await getTranslations('teamPage');
  const league = await getTranslations('league');
  const place = standings(teams, matches).findIndex((row) => row.team === team) + 1;
  const own = matches.filter((match) => [match.teamA, match.teamB].includes(team.slug));
  const wins = own.filter((match) => winner(match) === team.slug).length;
  const losses = own.filter((match) => winner(match)).length - wins;
  const rows = await Promise.all(own.map((match) => matchRow(match, findTeam, locale, team.slug)));

  return (
    <PreviewScreen screen="team">
      <div className="wrap">
        <div className="flex flex-col gap-8 md:flex-row md:items-center">
          <TeamLogo tag={team.tag} hasLogo={team.hasLogo} className="size-[120px] md:size-[162px]" />
          <div className="grow">
            <h1 className="text-[40px] leading-none text-cr md:text-[64px]">{team.name}</h1>
            <p className="mt-4 flex flex-wrap gap-x-7 text-[16px] leading-7 text-iv">
              <span>{team.server}</span>
              <span>{t('captain', { name: publicName(team.players, 0, league('player')) })}</span>
              <span>{t('place', { place })}</span>
            </p>
            <p className="mt-2 text-[15px] leading-6 text-mu">{t('registered', { date: formatDate(team.registeredAt, locale) })}</p>
          </div>
          <p className="shrink-0 md:text-right">
            <span className="block font-display text-[64px] leading-none font-black text-iv md:text-[80px]">{wins} – {losses}</span>
            <span className="mt-2 block text-[15px] text-mu">{t('record')}</span>
          </p>
        </div>

        <div className="mt-16 grid gap-x-20 gap-y-14 md:mt-24 wide:grid-cols-[minmax(0,520fr)_minmax(0,712fr)]">
          <section aria-labelledby="roster">
            <h2 id="roster" className="h2 border-b border-line pb-2.5">{t('roster')}</h2>
            <ul>
              {team.players.map((player, index) => (
                <li key={player.role} className="grid min-h-[58px] grid-cols-[92px_1fr] items-center gap-x-3 border-b border-line py-2.5 md:grid-cols-[128px_1fr_auto]">
                  <span className="text-[15px] text-mu">{league(player.role === 'sub1' && team.players.length === 6 ? 'sub' : player.role)}</span>
                  <span className={`font-display text-[24px] leading-none font-black uppercase ${player.gameName ? 'text-iv' : 'text-dm'}`}>
                    {publicName(team.players, index, league('player'))}
                  </span>
                  <span className="col-start-2 text-[13px] leading-5 text-dm md:col-start-3">{t(player.gameName ? 'verified' : 'noConsent')}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[14px] leading-[21px] text-dm">{t('note')}</p>
          </section>
          <section aria-labelledby="matches" className="min-w-0">
            <h2 id="matches" className="h2 border-b border-line pb-2.5">{t('matches')}</h2>
            <ul>{rows.map((row) => <MatchRow key={row.id} match={row} />)}</ul>
          </section>
        </div>
      </div>
    </PreviewScreen>
  );
}
