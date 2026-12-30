import { getTranslations } from 'next-intl/server';
import { MatchesView } from '@/components/league/matches-view';
import { StandingsTable } from '@/components/league/standings-table';
import { PageTitle } from '@/components/page';
import { PreviewScreen, previewMetadata } from '@/components/riot-preview/preview-screen';
import { anchorId } from '@/i18n/paths';
import { dayKey, formatDate, formatWeekday } from '@/lib/league/format';
import { standings } from '@/lib/league/standings';
import type { Phase } from '@/lib/league/types';
import { matchRow } from '@/lib/league/view';
import { pageLocale, type PageProps } from '@/lib/page-props';
import { findTeam, matches, teams } from '@/lib/riot-preview/sample';

const PHASES: Phase[] = ['playins', 'groupA', 'groupB', 'playoff'];

export async function generateMetadata(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('matchesPage');
  return previewMetadata('/zapasy', locale, t('title'));
}

export default async function MatchesPage(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('matchesPage');
  const league = await getTranslations('league');
  const days = await Promise.all(
    [...new Set(matches.map((match) => dayKey(match.scheduledAt)))].map(async (key) => {
      const inDay = matches.filter((match) => dayKey(match.scheduledAt) === key);
      const date = inDay[0]!.scheduledAt;
      return {
        key,
        title: `${formatWeekday(date, locale)} ${formatDate(date, locale)}`,
        note: league('groupStage'),
        matches: await Promise.all(inDay.map(async (match) => ({ ...(await matchRow(match, findTeam, locale)), phase: match.phase }))),
      };
    }),
  );
  const from = matches[0]!.scheduledAt;
  const to = matches.at(-1)!.scheduledAt;

  return (
    <PreviewScreen screen="matches">
      <div className="wrap">
        <MatchesView
          title={
            <PageTitle
              title={t('title')}
              lead={t('lead', { from: locale === 'cs' ? `${new Date(from).getUTCDate()}.` : formatDate(from, locale, false), to: formatDate(to, locale) })}
            />
          }
          days={days}
          phases={PHASES.map((key) => ({ key, label: league(key) }))}
          labels={{
            view: t('view'), schedule: t('schedule'), standings: t('standings'),
            phase: t('phase'), timezone: t('timezone'), empty: t('empty'),
          }}
          standingsId={anchorId('tabulka', locale)}
          standings={
            <>
              {(['A', 'B'] as const).map((group) => (
                <StandingsTable key={group} group={group} rows={standings(group, teams, matches)} />
              ))}
              <p className="text-[14px] leading-[21px] text-dm">{t('note')}</p>
            </>
          }
        />
      </div>
    </PreviewScreen>
  );
}
