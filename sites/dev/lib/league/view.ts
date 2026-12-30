import { getTranslations } from 'next-intl/server';
import type { MatchRowView } from '@/components/league/match-row';
import { localePath } from '@/i18n/paths';
import type { Locale } from '@/i18n/routing';
import { formatDate, formatDuration, formatTime, formatWeekday } from './format';
import type { Match, Player, Team } from './types';

/**
 * Jméno hráče pro web. Bez souhlasu se zveřejněním vždy „Hráč N“ podle stálého pořadí v týmu;
 * nikde jinde se jméno hráče skládat nesmí (kapitola 9 zadání).
 */
export function publicName(players: Player[], index: number, playerLabel: string): string {
  return players[index]?.gameName ?? `${playerLabel} ${index + 1}`;
}

/** Řádek zápasu pro rozpis nebo pro stránku týmu, kde je místo času den. */
export async function matchRow(
  match: Match,
  findTeam: (slug: string) => Team,
  locale: Locale,
  forTeam?: string,
): Promise<MatchRowView> {
  const t = await getTranslations({ locale, namespace: 'league' });
  const { scheduledAt, status, score, durationSec } = match;
  const [a, b] = [findTeam(match.teamA), findTeam(match.teamB)];
  let text = t('scheduled');
  if (status === 'live') text = [t('live'), match.liveClock].filter(Boolean).join(' · ');
  if (status === 'scheduled' && forTeam) text = `${formatDate(scheduledAt, locale)} · ${formatTime(scheduledAt)}`;
  if (status === 'finished' && score) {
    const won = score.a > score.b === (match.teamA === forTeam);
    text = `${forTeam ? t(won ? 'win' : 'loss') : t('finished')}${durationSec ? ` · ${formatDuration(durationSec)}` : ''}`;
  }
  return {
    id: match.id,
    href: match.games && localePath(`/zapasy/${match.id}`, locale),
    main: forTeam ? `${formatWeekday(scheduledAt, locale)} ${formatDate(scheduledAt, locale, false)}` : formatTime(scheduledAt),
    format: match.format,
    a: { name: a.name, tag: a.tag },
    b: { name: b.name, tag: b.tag },
    score: score && `${score.a} : ${score.b}`,
    status: text,
    tone: status === 'live' ? 'live' : status === 'finished' ? 'muted' : 'plain',
  };
}
