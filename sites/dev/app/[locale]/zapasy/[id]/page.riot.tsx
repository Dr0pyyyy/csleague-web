import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { VideoEmbed } from '@/components/consent/VideoEmbed';
import { Games } from '@/components/league/games';
import { LiveDot } from '@/components/league/match-row';
import { Tag } from '@/components/league/tag';
import { PreviewButton } from '@/components/riot-preview/actions';
import { PreviewScreen, previewMetadata } from '@/components/riot-preview/preview-screen';
import { formatDate, formatDuration, formatGold, formatTime, formatWeekday } from '@/lib/league/format';
import type { Game, PlayerStats, Team } from '@/lib/league/types';
import { publicName, stageName } from '@/lib/league/view';
import { pageLocale } from '@/lib/page-props';
import { findTeam, matches } from '@/lib/riot-preview/sample';

const ROLES = ['top', 'jungle', 'mid', 'bot', 'support'] as const;

type Props = { params: Promise<{ locale: string; id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => matches.filter((match) => match.games).map(({ id }) => ({ id }));

async function load({ params }: Props) {
  const { id } = await params;
  const match = matches.find((item) => item.id === id);
  if (!match?.score || !match.games || !match.teamA || !match.teamB) notFound();
  return { match, games: match.games, score: match.score, a: findTeam(match.teamA), b: findTeam(match.teamB) };
}

export async function generateMetadata(props: Props) {
  const locale = await pageLocale(props);
  const { match, a, b } = await load(props);
  return previewMetadata(`/zapasy/${match.id}`, locale, `${a.name} – ${b.name}`);
}

export default async function MatchPage(props: Props) {
  const locale = await pageLocale(props);
  const { match, games, score, a, b } = await load(props);
  const t = await getTranslations('matchPage');
  const league = await getTranslations('league');
  const preview = await getTranslations('preview');
  const when = `${formatWeekday(match.scheduledAt, locale)} ${formatDate(match.scheduledAt, locale)} · ${formatTime(match.scheduledAt)} CET`;

  /** Draft, statistiky a záznam jedné hry. V sérii je na stránce víc her, id se proto liší číslem. */
  const content = (game: Game, index: number) => {
    const id = (name: string) => (index ? `${name}-${index + 1}` : name);
    return (
      <div className="mt-14 grid gap-x-18 gap-y-16 md:mt-[84px] wide:grid-cols-[minmax(0,820fr)_minmax(0,420fr)]">
        <div className="min-w-0">
          <section aria-labelledby={id('draft')}>
            <Heading id={id('draft')} title={t('draft')} note={t('draftType')} />
            <div className="mt-4 grid gap-x-12 gap-y-10 md:grid-cols-2">
              {(['a', 'b'] as const).map((side) => {
                const team = side === 'a' ? a : b;
                return (
                  <div key={side}>
                    <p className="flex flex-wrap items-center gap-1.5 text-[14px] text-mu">
                      <span className="mr-1">{t('bans', { tag: team.tag })}</span>
                      <span className="sr-only">{t('bansCount', { count: game.bans[side] })}</span>
                      {Array.from({ length: game.bans[side] }, (_, index) => (
                        <svg key={index} viewBox="0 0 38 38" aria-hidden="true" className="size-[38px] border border-line bg-field">
                          <path d="M6 32 32 6" stroke="var(--color-red)" />
                        </svg>
                      ))}
                    </p>
                    <ul aria-label={t('picks', { tag: team.tag })} className="mt-4 space-y-4">
                      {game.stats[side].map(({ champion }) => (
                        <li key={champion} className="flex items-center gap-3 text-iv">
                          <span aria-hidden="true" className="size-[46px] border border-line bg-field" />
                          {champion}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
            <p className="mt-6 text-[13px] leading-5 text-dm">{t('iconsNote')}</p>
          </section>

          <section aria-labelledby={id('stats')} className="mt-14">
            <Heading id={id('stats')} title={t('stats')} note={t('source')} />
            <Stats team={a} stats={game.stats.a} locale={locale} win={game.winner === 'a'} />
            <Stats team={b} stats={game.stats.b} locale={locale} win={game.winner === 'b'} />
            <p className="mt-6 text-[14px] leading-[21px] text-dm">{t('consentNote')}</p>
          </section>
        </div>

        <aside className="wide:sticky wide:top-[98px] wide:self-start" aria-label={t('recording')}>
          <h2 className="text-[26px] leading-none text-iv">{t('recording')}</h2>
          {game.recording ? (
            <div className="mt-3">
              <VideoEmbed video={game.recording} title={`${t('recording')}: ${a.name} – ${b.name}`} />
            </div>
          ) : (
            <>
              <div className="relative mt-3 grid h-[204px] place-items-center border-2 border-or bg-field">
                <PreviewButton
                  message={preview('noAction')}
                  label={t('play')}
                  className="grid size-16 place-items-center bg-or text-bk transition-colors duration-150 [clip-path:polygon(10px_0,100%_0,calc(100%-10px)_100%,0_100%)] hover:bg-or-hover"
                >
                  <svg viewBox="0 0 20 20" aria-hidden="true" className="size-5"><path d="M2 0v20l17-10Z" fill="currentColor" /></svg>
                </PreviewButton>
                <p className="absolute bottom-2.5 left-3.5 text-[13px] font-semibold text-or">{formatDuration(game.durationSec)} · {t(match.format === 'Bo1' ? 'wholeMatch' : 'wholeGame')}</p>
              </div>
              <p className="mt-2.5 text-[14px] text-mu">twitch.tv/csleague</p>
            </>
          )}

          {game.events && (
            <>
              <div className="mt-6 flex items-baseline justify-between gap-4 border-b border-line pb-3">
                <h2 className="text-[26px] leading-none text-iv">{t('timeline')}</h2>
                <p className="text-right text-[13px] leading-4 text-dm">{t('timelineNote')}</p>
              </div>
              <ol>
                {game.events.map(({ time, text, key }) => (
                  <li key={time} className="grid grid-cols-[70px_1fr] border-b border-line py-[11px] text-[14px] leading-5">
                    <span className={`font-display text-[19px] font-black ${key ? 'text-or' : 'text-dm'}`}>{time}</span>
                    <span className={key ? 'text-iv' : 'text-mu'}>{text[locale]}</span>
                  </li>
                ))}
              </ol>
            </>
          )}
          <p className="mt-3 text-[13px] leading-4 text-dm">
            {t('admin')}: {match.admin}
            {game.adminNote && ` · ${game.adminNote[locale]}`}
          </p>
        </aside>
      </div>
    );
  };

  return (
    <PreviewScreen screen="match" className="md:pt-9!">
      <div className="wrap">
        <p className="text-[14px] leading-[22px] text-dm md:text-right">
          {when} · {match.format} · {await stageName(match, locale)}
        </p>
        <h1 className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-x-4 gap-y-5 md:mt-4 md:gap-x-10 wide:gap-x-[72px]">
          <TeamTitle team={a} side="a" />
          <span className="relative text-center text-[64px] leading-none text-cr md:text-[96px]">
            {score.a} : {score.b}
          </span>
          <TeamTitle team={b} side="b" />
        </h1>
        <p className="mt-2 text-center text-[14px] text-dm">
          {match.status === 'live' ? (
            <span className="flex items-center justify-center gap-2 text-red-text"><LiveDot />{[league('live'), match.liveClock].filter(Boolean).join(' · ')}</span>
          ) : [league('finished'), match.durationSec && formatDuration(match.durationSec)].filter(Boolean).join(' · ')}
        </p>

        {games.length === 1 && match.format === 'Bo1' ? content(games[0]!, 0) : (
          <Games
            label={t('games')}
            games={games.map((game, index) => ({
              label: t('game', { number: index + 1, tag: (game.winner === 'a' ? a : b).tag, time: formatDuration(game.durationSec) }),
              content: content(game, index),
            }))}
          />
        )}
      </div>
    </PreviewScreen>
  );
}

function TeamTitle({ team, side }: { team: Team; side: 'a' | 'b' }) {
  return (
    <span className={`flex flex-col-reverse items-center gap-3 self-start text-center wide:self-center text-[24px] leading-none text-iv md:gap-5 md:text-[40px] wide:text-[56px] ${side === 'a' ? 'wide:flex-row wide:justify-end wide:text-right' : 'wide:flex-row-reverse wide:justify-end wide:text-left'}`}>
      <span>{team.name}</span>
      <Tag size={72}>{team.tag}</Tag>
    </span>
  );
}

function Heading({ id, title, note }: { id: string; title: string; note: string }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <h2 id={id} className="h2">{title}</h2>
      <p className="text-right text-[14px] leading-5 text-dm">{note}</p>
    </div>
  );
}

async function Stats({ team, stats, locale, win }: { team: Team; stats: PlayerStats[]; locale: 'cs' | 'en'; win: boolean }) {
  const t = await getTranslations('matchPage');
  const league = await getTranslations('league');
  const cell = 'py-2 pr-3 text-[15px]';
  return (
    <section aria-label={team.name} className="mt-7">
      <h3 className="flex items-center gap-3 text-[26px] leading-none text-iv">
        <Tag size={40}>{team.tag}</Tag>
        {team.name}
        {win && <span className="font-sans text-[14px] font-normal text-ok normal-case">{league('win')}</span>}
      </h3>
      <div role="region" aria-label={`${t('stats')}, ${team.name}`} tabIndex={0} className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[540px] table-fixed text-left">
          <colgroup>
            <col className="w-[33%]" /><col className="w-[17%]" /><col className="w-[21%]" /><col className="w-[17%]" /><col />
          </colgroup>
          <thead className="text-[13px] text-dm">
            <tr className="border-b border-line">
              {[league('player'), league('role'), t('champion'), 'K / D / A', t('gold')].map((label) => (
                <th key={label} scope="col" className="py-1.5 pr-3 font-normal">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stats.map((row, position) => {
              const index = row.player ?? position;
              const player = team.players[index]!;
              return (
                <tr key={position} className="border-b border-line text-mu">
                  <th scope="row" className={`${cell} text-[16px] font-normal ${player.gameName ? 'text-iv' : 'text-dm'}`}>
                    {publicName(team.players, index, league('player'))}
                  </th>
                  <td className={cell}>{league(ROLES[position]!)}</td>
                  <td className={`${cell} text-iv`}>{row.champion}</td>
                  <td className={cell}>{row.k} / {row.d} / {row.a}</td>
                  <td className={cell}>{formatGold(row.gold, locale)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
