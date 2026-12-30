import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { PlayerName } from '@/components/league/player-name';
import { Tag } from '@/components/league/tag';
import { PreviewButton } from '@/components/riot-preview/actions';
import { AdminLog } from '@/components/riot-preview/admin-log';
import { AdminMatches } from '@/components/riot-preview/admin-matches';
import { AdminShell } from '@/components/riot-preview/admin-shell';
import { ImportGame } from '@/components/riot-preview/import-game';
import { previewMetadata } from '@/components/riot-preview/preview-screen';
import { dayKey, formatDate, formatWeekday } from '@/lib/league/format';
import { standings } from '@/lib/league/standings';
import type { Role, Team } from '@/lib/league/types';
import { pageLocale } from '@/lib/page-props';
import sampleGame from '@/lib/riot-preview/sample-game.json';
import { adminLog, matches, minors, rosters, seasonData, teams } from '@/lib/riot-preview/sample';
import { ADMIN_SECTIONS, type AdminSection } from '@/lib/riot-preview/screens';

type Props = { params: Promise<{ locale: string; cast: string }> };
type Section = Exclude<AdminSection, 'today'>;

const SECTIONS = (Object.keys(ADMIN_SECTIONS) as AdminSection[]).filter((key): key is Section => key !== 'today');
const slug = (section: Section) => ADMIN_SECTIONS[section].split('/')[2]!;

export const dynamicParams = false;
export const generateStaticParams = () => SECTIONS.map((section) => ({ cast: slug(section) }));

async function load({ params }: Props) {
  const { cast } = await params;
  return SECTIONS.find((section) => slug(section) === cast) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const locale = await pageLocale(props);
  const section = await load(props);
  const t = await getTranslations('adminPage');
  return previewMetadata(ADMIN_SECTIONS[section], locale, `${t('panel')}: ${t(section)}`);
}

export default async function AdminSectionPage(props: Props) {
  const locale = await pageLocale(props);
  const section = await load(props);
  const t = await getTranslations('adminPage');
  const noAction = (await getTranslations('preview'))('noAction');
  const button = (key: 'newMatch' | 'forfeit' | 'checkApi') => (
    <PreviewButton message={noAction} className="btn btn-ghost">{t(key)}</PreviewButton>
  );
  const messages = await getMessages();
  const finished = matches.filter((match) => match.status === 'finished').reverse();
  const places = standings(teams, matches).map(({ team }) => team);

  switch (section) {
    case 'allMatches':
      return (
        <AdminShell section={section} lead={t('allMatchesLead', { count: matches.length })} actions={button('newMatch')}>
          <AdminMatches view="all" matches={matches} />
        </AdminShell>
      );
    case 'teams':
      return (
        <AdminShell section={section} lead={t('teamsLead')}>
          <TeamGrid>
            {teams.map((team) => (
              <TeamCard key={team.slug} team={team} note={t('teamNote', { place: places.indexOf(team) + 1, server: team.server, date: formatDate(team.registeredAt, locale) })}>
                <PlayerRows team={team} by="role" head={[t('riotId'), t('onWeb')]} cells={(index) => [rosters[team.slug]![index], <PlayerName key="name" player={team.players[index]!} />]} />
              </TeamCard>
            ))}
          </TeamGrid>
        </AdminShell>
      );
    case 'codes':
      return (
        <AdminShell section={section} lead={t('codesLead')}>
          <AdminMatches view="codes" matches={matches.filter((match) => match.status !== 'finished' && match.teamA && match.teamB)} />
        </AdminShell>
      );
    case 'results':
      return (
        <AdminShell section={section} lead={t('resultsLead')} actions={button('forfeit')}>
          <NextIntlClientProvider messages={{ adminPage: messages.adminPage }}>
            <ImportGame season={seasonData} rosters={rosters} sample={sampleGame} />
          </NextIntlClientProvider>
          <h2 className="mt-12 mb-5 text-[32px] leading-none text-iv">{t('finishedMatches')}</h2>
          <AdminMatches view="results" matches={finished} />
        </AdminShell>
      );
    case 'declarations':
      return (
        <AdminShell section={section} lead={t('declarationsLead')}>
          <TeamGrid>
            {teams.map((team) => {
              const young = minors[team.slug] ?? [];
              return (
                <TeamCard key={team.slug} team={team} note={t('declarationsCount', { count: young.length })}>
                  <PlayerRows
                    team={team}
                    by="player"
                    head={[t('age'), t('guardian')]}
                    cells={(index) => {
                      const minor = young.find(({ player }) => player === index);
                      if (!minor) return [t('age18'), t('guardianNotNeeded')];
                      const date = formatDate(minor.declaredAt, locale);
                      return [<span key="age" className="text-iv">{t('age15')}</span>, minor.proofAt ? t('proven', { date, proof: formatDate(minor.proofAt, locale) }) : t('declared', { date })];
                    }}
                  />
                </TeamCard>
              );
            })}
          </TeamGrid>
        </AdminShell>
      );
    case 'accessLog': {
      const days = [...new Set(adminLog.map(({ at }) => dayKey(at)))];
      return (
        <AdminShell section={section} lead={t('accessLogLead')}>
          {days.map((day) => {
            const entries = adminLog.filter(({ at }) => dayKey(at) === day);
            return (
              <section key={day} aria-labelledby={`log-${day}`} className="mb-10">
                <h2 id={`log-${day}`} className="border-b border-line pb-2 text-[24px] leading-none text-iv">
                  {formatWeekday(entries[0]!.at, locale, 'long')} {formatDate(entries[0]!.at, locale)}
                </h2>
                <AdminLog entries={entries} />
              </section>
            );
          })}
        </AdminShell>
      );
    }
    case 'api':
      return (
        <AdminShell section={section} lead={t('apiLead')} actions={button('checkApi')}>
          <dl className="border-t border-line">
            {[
              [t('apiKey'), t('apiKeyValue')],
              [t('apiCallback'), t('apiCallbackValue')],
              ['tournament-v5', t('apiTournament')],
              ['match-v5', t('apiMatch')],
              ['account-v1, summoner-v4, league-v4', t('apiAccount')],
              [t('apiCode'), t('apiCodeValue')],
              [t('apiResult'), t('apiResultValue')],
            ].map(([label, value]) => (
              <div key={label} className="grid gap-x-8 gap-y-1 border-b border-line py-4 md:grid-cols-[280px_1fr]">
                <dt className="text-[15px] leading-6 text-mu">{label}</dt>
                <dd className="text-[16px] leading-6 text-iv">{value}</dd>
              </div>
            ))}
          </dl>
        </AdminShell>
      );
  }
}

function TeamGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-x-12 gap-y-12 min-[1360px]:grid-cols-2">{children}</div>;
}

function TeamCard({ team, note, children }: { team: Team; note: string; children: ReactNode }) {
  return (
    <section aria-label={team.name} className="min-w-0">
      <h2 className="flex items-center gap-3 text-[24px] leading-none text-iv">
        <Tag>{team.tag}</Tag>
        {team.name}
      </h2>
      <p className="mt-2 text-[14px] leading-[21px] text-dm">{note}</p>
      {children}
    </section>
  );
}

async function PlayerRows({ team, by, head, cells }: { team: Team; by: 'role' | 'player'; head: string[]; cells: (index: number) => ReactNode[] }) {
  const league = await getTranslations('league');
  const role = (key: Role) => league(key === 'sub1' && team.players.length === 6 ? 'sub' : key);
  return (
    <table className="mt-3 w-full table-fixed text-left text-[14px] leading-5">
      <thead className="text-[13px] text-dm">
        <tr className="border-b border-line">
          {[league(by), ...head].map((label, index) => <th key={label} scope="col" className={`py-1.5 pr-3 font-normal ${index ? '' : 'w-[27%]'}`}>{label}</th>)}
        </tr>
      </thead>
      <tbody>
        {team.players.map((player, index) => (
          <tr key={player.role} className="border-b border-line text-mu">
            <th scope="row" className="py-2 pr-3 font-normal text-iv">{by === 'role' ? role(player.role) : player.gameName}</th>
            {cells(index).map((cell, position) => <td key={position} className="py-2 pr-3 break-words">{cell}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
