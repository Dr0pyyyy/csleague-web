import { getTranslations } from 'next-intl/server';
import type { MatchRowView, MatchSide } from '@/components/league/match-row';
import type { LobbyLabels } from '@/components/riot-preview/lobby-status';
import { localePath } from '@/i18n/paths';
import type { Locale } from '@/i18n/routing';
import { formatDate, formatDuration, formatTime, formatWeekday } from './format';
import { feeder } from './bracket';
import type { Match, Team } from './types';

/** „Swiss, 3. kolo“, „Čtvrtfinále 2“ nebo „Finále“. */
export async function stageName({ phase, round, slot }: Pick<Match, 'phase' | 'round' | 'slot'>, locale: Locale): Promise<string> {
  const t = await getTranslations({ locale, namespace: 'league' });
  if (phase === 'swiss') return t('swissRound', { round: round ?? 1 });
  return phase === 'final' ? t('final') : `${t(phase)} ${slot}`;
}

/** „So 13. 2. · 19:00“, s rokem a pásmem „So 13. 2. 2027 · 19:00 CET“, nebo „Zatím neoznámeno“. */
export async function matchWhen({ scheduledAt }: Pick<Match, 'scheduledAt'>, locale: Locale, { year = false, zone = false } = {}): Promise<string> {
  if (!scheduledAt) return (await getTranslations({ locale, namespace: 'league' }))('unannounced');
  return `${formatWeekday(scheduledAt, locale)} ${formatDate(scheduledAt, locale, year)} · ${formatTime(scheduledAt)}${zone ? ' CET' : ''}`;
}

/** Tým v zápase, nebo „Vítěz čtvrtfinále 2“, dokud se neví, kdo postoupí. */
export async function matchSide(match: Match, side: 'a' | 'b', findTeam: (slug: string) => Team, locale: Locale, matches: Match[] = []): Promise<MatchSide> {
  const slug = side === 'a' ? match.teamA : match.teamB;
  if (slug) {
    const { name, tag } = findTeam(slug);
    return { slug, name, tag };
  }
  const t = await getTranslations({ locale, namespace: 'league' });
  const from = feeder(match.phase, match.slot ?? 1, side);
  const lobby = from && matches.find((item) => item.lobby && item.phase === from.phase && item.slot === from.slot);
  const teams = lobby && { a: await matchSide(lobby, 'a', findTeam, locale), b: await matchSide(lobby, 'b', findTeam, locale) };
  return { ...(teams && { from: teams }), name: from ? t(from.phase === 'quarterfinal' ? 'quarterfinalWinner' : 'semifinalWinner', { slot: from.slot }) : t('undecided') };
}

/** Stav lobby v rozpisu, pavouku a na stránce zápasu. Znak # nahradí odpočet nebo číslo hry. */
export async function lobbyLabels(locale: Locale): Promise<LobbyLabels> {
  const t = await getTranslations({ locale, namespace: 'lobbyStatus' });
  return { open: t('open'), ready: t('ready'), failed: t('failed'), start: t('start'), live: t('live'), loading: t('loading'), missing: t('missing'), break: t('break'), over: t('over'), join: t('join'), back: t('back'), again: t('again') };
}

/** Řádek zápasu pro rozpis nebo pro stránku týmu, kde je místo času den. */
export async function matchRow(
  match: Match,
  findTeam: (slug: string) => Team,
  locale: Locale,
  forTeam?: string,
  matches?: Match[],
): Promise<MatchRowView> {
  const t = await getTranslations({ locale, namespace: 'league' });
  const { scheduledAt, status, score, durationSec } = match;
  const [a, b] = await Promise.all((['a', 'b'] as const).map((side) => matchSide(match, side, findTeam, locale, matches)));
  let text = t(scheduledAt ? 'scheduled' : 'unannounced');
  if (status === 'live') text = [t('live'), match.liveClock].filter(Boolean).join(' · ');
  if (status === 'scheduled' && forTeam && scheduledAt) text = `${formatDate(scheduledAt, locale)} · ${formatTime(scheduledAt)}`;
  if (status === 'finished' && score) {
    const won = score.a > score.b === (match.teamA === forTeam);
    text = `${forTeam ? t(won ? 'win' : 'loss') : t('finished')}${match.forfeit ? ` · ${t('forfeit')}` : durationSec ? ` · ${formatDuration(durationSec)}` : ''}`;
  }
  return {
    id: match.id,
    href: match.games || match.lobby ? localePath(`/zapasy/${match.id}`, locale) : undefined,
    main: !scheduledAt ? '–' : forTeam ? `${formatWeekday(scheduledAt, locale)} ${formatDate(scheduledAt, locale, false)}` : formatTime(scheduledAt),
    format: match.format,
    a: a!,
    b: b!,
    score: score && `${score.a} : ${score.b}`,
    status: text,
    tone: status === 'live' ? 'live' : status === 'finished' ? 'muted' : 'plain',
    lobby: match.lobby ? await lobbyLabels(locale) : undefined,
  };
}
