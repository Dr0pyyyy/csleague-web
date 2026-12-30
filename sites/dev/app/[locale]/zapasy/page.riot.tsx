import { getTranslations } from 'next-intl/server';
import { Bracket, type BracketRound } from '@/components/league/bracket';
import { MatchRow } from '@/components/league/match-row';
import { Stages } from '@/components/league/stages';
import { StandingsTable } from '@/components/league/standings-table';
import { TeamDetail } from '@/components/league/team-detail';
import { TeamPanels } from '@/components/league/team-panel';
import { PageTitle } from '@/components/page';
import { PreviewScreen, previewMetadata } from '@/components/riot-preview/preview-screen';
import { anchorId, localePath } from '@/i18n/paths';
import type { Locale } from '@/i18n/routing';
import { PLAYOFF, winner } from '@/lib/league/bracket';
import { dayKey, formatDate, formatTime, formatWeekday } from '@/lib/league/format';
import { standings } from '@/lib/league/standings';
import type { Match } from '@/lib/league/types';
import { lobbyLabels, matchRow, matchSide, stageName } from '@/lib/league/view';
import { pageLocale, type PageProps } from '@/lib/page-props';
import { findTeam, matches, teams } from '@/lib/riot-preview/sample';

export async function generateMetadata(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('matchesPage');
  return previewMetadata('/zapasy', locale, t('title'));
}

export default async function MatchesPage(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('matchesPage');
  const league = await getTranslations('league');
  const rows = standings(teams, matches);
  const swiss = matches.filter(({ phase }) => phase === 'swiss');
  const playoff = matches.filter(({ phase }) => phase !== 'swiss');
  const dates = (list: Match[]) => ({ from: formatDate(list[0]!.scheduledAt, locale, false), to: formatDate(list.at(-1)!.scheduledAt, locale) });
  const note = 'max-w-[760px] text-[15px] leading-6 text-mu';

  return (
    <PreviewScreen screen="matches">
      <div className="wrap">
        <TeamPanels
          texts={{ back: t('back'), close: t('close') }}
          panels={Object.fromEntries(rows.map((row, index) => [
            row.team.slug,
            { name: row.team.name, content: <TeamDetail row={row} position={index + 1} matches={matches} findTeam={findTeam} /> },
          ]))}
        >
          <PageTitle title={t('title')} lead={t('lead', { from: formatDate(matches[0]!.scheduledAt, locale, false), to: formatDate(matches.at(-1)!.scheduledAt, locale) })} />
          <div className="mt-10 md:mt-14">
            <Stages
              label={t('stage')}
              stages={[
                {
                  id: anchorId('tabulka', locale),
                  label: league('swiss'),
                  content: (
                    <>
                      <p className={`mb-7 ${note}`}>{t('swissNote', dates(swiss))}</p>
                      <StandingsTable rows={rows} findTeam={findTeam} />
                      <Schedule title={t('swissMatches')} timezone={t('timezone')} matches={swiss} locale={locale} />
                    </>
                  ),
                },
                {
                  id: anchorId('playoff', locale),
                  label: league('playoff'),
                  content: (
                    <>
                      <p className={`mb-7 ${note}`}>{t('playoffNote', dates(playoff))}</p>
                      <Bracket
                        rounds={await bracketRounds(locale)}
                        texts={{ full: t('full'), part: t('part'), region: t('bracket'), hint: t('bracketHint'), zoomIn: t('zoomIn'), zoomOut: t('zoomOut') }}
                      />
                      <Schedule title={t('playoffMatches')} timezone={t('timezone')} matches={playoff} locale={locale} />
                    </>
                  ),
                },
              ]}
            />
          </div>
        </TeamPanels>
      </div>
    </PreviewScreen>
  );
}

async function bracketRounds(locale: Locale): Promise<BracketRound[]> {
  const t = await getTranslations('matchesPage');
  const league = await getTranslations('league');
  return Promise.all(
    PLAYOFF.map(async ({ phase }) => {
      const round = matches.filter((match) => match.phase === phase).sort((x, y) => x.slot! - y.slot!);
      return {
        key: phase,
        name: league(phase),
        format: round[0]!.format,
        tab: t(`tabs.${phase}`),
        nodes: await Promise.all(
          round.map(async (match) => {
            const label = await stageName(match, locale);
            const won = winner(match);
            const side = async (key: 'a' | 'b') => {
              const team = await matchSide(match, key, findTeam, locale, matches);
              return { ...team, score: match.score ? `${match.score[key]}` : '–', lost: !!won && won !== team.slug };
            };
            const when = `${formatWeekday(match.scheduledAt, locale)} ${formatDate(match.scheduledAt, locale, false)} · ${formatTime(match.scheduledAt)}`;
            const [a, b] = [await side('a'), await side('b')];
            return {
              id: match.id,
              label,
              rows: [a, b] as [typeof a, typeof b],
              live: match.status === 'live',
              status: match.status === 'live' ? [league('live'), match.liveClock].filter(Boolean).join(' · ') : match.status === 'finished' ? league('finished') : when,
              lobby: match.lobby ? await lobbyLabels(locale) : undefined,
              detail: match.games || match.lobby ? { href: localePath(`/zapasy/${match.id}`, locale), text: t('detail'), label: `${t('detail')}: ${label}, ${a.name} – ${b.name}` } : undefined,
            };
          }),
        ),
      };
    }),
  );
}

/** Rozpis části turnaje po dnech. U Swissu je den zároveň kolo. */
async function Schedule({ title, timezone, matches: list, locale }: { title: string; timezone: string; matches: Match[]; locale: Locale }) {
  const league = await getTranslations('league');
  const days = await Promise.all(
    [...new Set(list.map((match) => dayKey(match.scheduledAt)))].map(async (key) => {
      const inDay = list.filter((match) => dayKey(match.scheduledAt) === key);
      const { scheduledAt: date, phase } = inDay[0]!;
      return {
        key,
        title: `${formatWeekday(date, locale)} ${formatDate(date, locale)}`,
        note: phase === 'swiss' ? await stageName(inDay[0]!, locale) : league(phase),
        rows: await Promise.all(inDay.map((match) => matchRow(match, findTeam, locale, undefined, matches))),
      };
    }),
  );
  return (
    <div className="mt-16 max-w-[980px]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="h2">{title}</h2>
        <p className="text-[14px] text-dm">{timezone}</p>
      </div>
      {days.map((day) => (
        <section key={day.key} aria-label={day.title} className="mt-8 first:mt-6">
          <h3 className="flex flex-wrap items-baseline gap-x-3.5 border-b border-line pb-2 text-[26px] leading-none text-cr">
            {day.title}
            <span className="font-sans text-[14px] leading-5 font-normal text-dm normal-case">{day.note}</span>
          </h3>
          <ul>{day.rows.map((match) => <MatchRow key={match.id} match={match} />)}</ul>
        </section>
      ))}
    </div>
  );
}
