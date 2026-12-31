import { getLocale, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { LiveDot } from '@/components/league/live-dot';
import { Tag } from '@/components/league/tag';
import { anchorId, localePath } from '@/i18n/paths';
import { dayKey, formatDate, formatDuration, formatTime, formatWeekday } from '@/lib/league/format';
import type { Match } from '@/lib/league/types';
import { matchSide, stageName } from '@/lib/league/view';
import { findTeam, TODAY } from '@/lib/riot-preview/sample';
import { PreviewButton } from './actions';
import { SecretCode } from './secret-code';

/** Tabulka zápasů v administraci. Podle části se liší stav a tlačítka, na telefonu se řádek složí. */
export async function AdminMatches({ view, matches }: { view: 'today' | 'all' | 'codes' | 'results'; matches: Match[] }) {
  const locale = await getLocale();
  const t = await getTranslations('adminPage');
  const league = await getTranslations('league');
  const noAction = (await getTranslations('preview'))('noAction');
  const small = 'btn btn-ghost btn-small';
  const [column, head, row] = view === 'today' ? ['w-[72px]', 'pb-9', 'md:h-[131px]'] : ['w-[112px]', 'pb-3', 'md:h-[104px]'];

  const rows = await Promise.all(
    matches.map(async (match) => ({
      match,
      stage: await stageName(match, locale),
      sides: [await matchSide(match, 'a', findTeam, locale), await matchSide(match, 'b', findTeam, locale)],
    })),
  );
  const pair = ({ teamA, teamB }: Match) => [teamA, teamB].map((slug) => (slug ? findTeam(slug).tag : '?')).join(' – ');

  const status = (match: Match) => {
    if (match.status === 'finished' && match.score) {
      const text = [`${match.score.a} : ${match.score.b}`, match.durationSec && formatDuration(match.durationSec)].filter(Boolean).join(' · ');
      const note = match.forfeit ? t('forfeited', { tag: findTeam((match.forfeit === 'a' ? match.teamA : match.teamB)!).tag }) : t(match.games ? 'withStats' : 'scoreOnly');
      return (
        <>
          <span className="block text-iv">{league('finished')} · {text}</span>
          {view === 'results' && <span className="block text-dm">{note}</span>}
        </>
      );
    }
    if (match.status === 'live' && view !== 'codes') {
      return <span className="flex items-center gap-2 text-red-text"><LiveDot />{[league('live'), match.score && `${match.score.a} : ${match.score.b}`, match.liveClock].filter(Boolean).join(' · ')}</span>;
    }
    if (hasCode(match)) {
      return (
        <>
          <span className="block text-ok">{t('codeGenerated', { time: match.code!.generatedAt! })}</span>
          {view === 'codes' && (
            <SecretCode value={match.code!.value} show={t('showCode')} hide={t('hideCode')} hidden={t('codeHidden')} label={pair(match)} />
          )}
        </>
      );
    }
    if (!match.scheduledAt) return <span className="text-dm">{league('unannounced')}</span>;
    return <span className="text-dm">{t('codeAt', { time: formatTime(match.scheduledAt) })}</span>;
  };

  const actions = (match: Match) => {
    const code = <PreviewButton message={noAction} className={small}>{t(hasCode(match) ? 'newCode' : 'generateNow')}</PreviewButton>;
    if (view === 'codes') return code;
    if (match.status === 'finished') {
      return (
        <>
          {match.games && <Link href={localePath(`/zapasy/${match.id}`, locale)} className={small}>{t('detail')}</Link>}
          <PreviewButton message={noAction} className={small}>{t('correct')}</PreviewButton>
        </>
      );
    }
    if (match.status === 'live') {
      return (
        <>
          <a href={`${view === 'today' ? '' : localePath('/admin', locale)}#${anchorId('vysledek', locale)}`} className={small}>{t('result')}</a>
          <PreviewButton message={noAction} className="btn btn-danger btn-small px-[22px]">{t('forfeit')}</PreviewButton>
        </>
      );
    }
    return view === 'today' ? code : <PreviewButton message={noAction} className={small}>{t('move')}</PreviewButton>;
  };

  return (
    <table className="block w-full text-left md:table">
      <thead className="hidden text-[13px] text-dm md:table-header-group">
        <tr className="border-b border-line">
          <th scope="col" className={`${column} ${head} font-normal`}>{t('time')}</th>
          <th scope="col" className={`${head} font-normal`}>{t('match')}</th>
          <th scope="col" className={`${head} font-normal`}>{t('phaseStatus')}</th>
          <th scope="col" className={`${head} font-normal`}><span className="sr-only">{t('actions')}</span></th>
        </tr>
      </thead>
      <tbody className="block md:table-row-group">
        {rows.map(({ match, stage, sides }) => (
          <tr key={match.id} className={`grid ${view === 'today' ? 'grid-cols-[72px_1fr]' : 'grid-cols-[96px_1fr]'} gap-y-3 border-b border-line py-4 md:table-row md:py-0 ${row}`}>
            <td className="font-display text-[23px] font-black text-iv">
              {match.scheduledAt ? formatTime(match.scheduledAt) : '–'}
              {view !== 'today' && match.scheduledAt && (
                <span className="block font-sans text-[13px] leading-5 font-normal text-dm">
                  {formatWeekday(match.scheduledAt, locale)} {formatDate(match.scheduledAt, locale, false)}
                </span>
              )}
            </td>
            <td>
              {sides.map((team) => (
                <span key={team.name} className={`my-1.5 flex items-center gap-2.5 text-[16px] leading-7 ${team.tag ? 'text-iv' : 'text-dm'}`}>
                  {team.tag && <Tag size={28}>{team.tag}</Tag>}
                  {team.name}
                </span>
              ))}
            </td>
            <td className="col-start-2 text-[14px] leading-[23px]">
              <span className="block text-dm">{stage} · {match.format}</span>
              {status(match)}
            </td>
            <td className="col-start-2">
              <span className="flex flex-wrap gap-1.5 md:flex-col md:items-end">{actions(match)}</span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Kód vzniká až po ready checku, u zápasů v dalších dnech proto ještě není. */
const hasCode = (match: Match) => !!match.code?.generatedAt && !!match.scheduledAt && dayKey(match.scheduledAt) <= dayKey(TODAY);
