import { getTranslations } from 'next-intl/server';
import { SelectField, TextField } from '@/components/form/field';
import { LiveDot } from '@/components/league/match-row';
import { Tag } from '@/components/league/tag';
import { PreviewButton } from '@/components/riot-preview/actions';
import { PreviewScreen, previewMetadata } from '@/components/riot-preview/preview-screen';
import { anchorId } from '@/i18n/paths';
import { dayKey, formatDate, formatTime, formatWeekday } from '@/lib/league/format';
import type { Match } from '@/lib/league/types';
import { pageLocale, type PageProps } from '@/lib/page-props';
import { adminLog, findTeam, matches, TODAY } from '@/lib/riot-preview/sample';

const PANEL = ['today', 'allMatches', 'teams', 'codes', 'results', 'consents', 'accessLog', 'api'] as const;

export async function generateMetadata(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('adminPage');
  return previewMetadata('/admin', locale, `${t('panel')}: ${t('today')}`);
}

export default async function AdminPage(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('adminPage');
  const league = await getTranslations('league');
  const noAction = (await getTranslations('preview'))('noAction');
  const required = (await getTranslations('registrationPage'))('required');
  const today = matches.filter((match) => dayKey(match.scheduledAt) === dayKey(TODAY));
  const live = today.find((match) => match.status === 'live')!;
  const [a, b] = [findTeam(live.teamA), findTeam(live.teamB)];
  const formId = anchorId('vysledek', locale);
  const small = 'btn btn-ghost btn-small';

  const status = (match: Match) => {
    if (match.status === 'live') return <span className="flex items-center gap-2 text-red-text"><LiveDot />{league('live')} · {match.liveClock}</span>;
    if (match.code?.generatedAt) return <span className="text-ok">{t('codeGenerated', { time: match.code.generatedAt })}</span>;
    const codeAt = new Date(new Date(match.scheduledAt).getTime() - 15 * 60_000).toISOString();
    return <span className="text-dm">{t('codeAt', { time: formatTime(codeAt) })}</span>;
  };

  return (
    <PreviewScreen screen="admin" className="pt-0! pb-0! md:pt-0! md:pb-0!">
      <div className="wide:grid wide:grid-cols-[260px_minmax(0,1fr)]">
        <nav aria-label={t('panel')} className="border-line pt-4 wide:flex wide:flex-col wide:border-r wide:pt-7 wide:pb-6">
          <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 px-5 whitespace-nowrap md:px-8 wide:px-6">
            <span className="font-display text-[24px] leading-none font-black text-iv uppercase">{t('panel')}</span>
            <span className="text-[13px] text-dm">{t('tournament')}</span>
          </p>
          <ul className="mt-4 flex flex-wrap px-2 text-[15px] leading-[34px] whitespace-nowrap md:px-5 wide:mt-7 wide:block wide:px-0 wide:leading-[38px]">
            {PANEL.map((item) => (
              <li key={item}>
                {item === 'today' ? (
                  <span aria-current="page" className="block border-b-2 border-or px-3 text-iv wide:border-b-0 wide:border-l-2 wide:bg-[#1e1814] wide:px-3.5">{t(item)}</span>
                ) : (
                  // Další části administrace přijdou v dalších fázích, zatím nejsou odkazy.
                  <span className="block px-3 text-dm wide:px-4">{t(item)}</span>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-auto hidden px-6 pt-10 text-[15px] leading-6 text-iv wide:block">
            Adam Koutný
            <span className="block text-[13px] leading-5 text-dm">{t('role')}</span>
          </p>
        </nav>

        <div className="mx-auto w-full max-w-[1180px] min-w-0 px-5 pt-8 pb-16 md:px-8 wide:px-12 wide:pt-9">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-[40px] leading-none text-cr md:text-[54px]">{t('today')}</h1>
              <p className="mt-2 text-[16px] leading-6 text-mu">
                {t('lead', { date: `${formatWeekday(TODAY, locale, 'long')} ${formatDate(TODAY, locale)}`, count: today.length })}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <p className="text-[14px] text-dm">{t('apiStatus')}</p>
              <PreviewButton message={noAction} className="btn btn-ghost">{t('newMatch')}</PreviewButton>
            </div>
          </div>

          <div className="mt-9 grid gap-x-12 gap-y-14 min-[1360px]:grid-cols-[minmax(0,1fr)_360px]">
            <div className="min-w-0">
              <table className="block w-full text-left md:table">
                <thead className="hidden text-[13px] text-dm md:table-header-group">
                  <tr className="border-b border-line">
                    <th scope="col" className="w-[72px] pb-9 font-normal">{t('time')}</th>
                    <th scope="col" className="pb-9 font-normal">{t('match')}</th>
                    <th scope="col" className="pb-9 font-normal">{t('phaseStatus')}</th>
                    <th scope="col" className="pb-9 font-normal"><span className="sr-only">{t('actions')}</span></th>
                  </tr>
                </thead>
                <tbody className="block md:table-row-group">
                  {today.map((match) => {
                    const pair = [findTeam(match.teamA), findTeam(match.teamB)];
                    return (
                      <tr key={match.id} className="grid grid-cols-[72px_1fr] gap-y-3 border-b border-line py-4 md:table-row md:h-[131px] md:py-0">
                        <td className="font-display text-[23px] font-black text-iv">{formatTime(match.scheduledAt)}</td>
                        <td>
                          {pair.map((team) => (
                            <span key={team.slug} className="my-1.5 flex items-center gap-2.5 text-[16px] leading-7 text-iv">
                              <Tag size={28}>{team.tag}</Tag>
                              {team.name}
                            </span>
                          ))}
                        </td>
                        <td className="col-start-2 text-[14px] leading-[23px]">
                          <span className="block text-dm">{league(match.phase)} · {match.format}</span>
                          {status(match)}
                        </td>
                        <td className="col-start-2">
                          <span className="flex flex-wrap gap-1.5 md:flex-col md:items-end">
                            {match.status === 'live' ? (
                              <>
                                <a href={`#${formId}`} className={small}>{t('result')}</a>
                                <PreviewButton message={noAction} className="btn btn-danger btn-small px-[22px]">{t('forfeit')}</PreviewButton>
                              </>
                            ) : (
                              <PreviewButton message={noAction} className={small}>{t(match.code ? 'newCode' : 'generateNow')}</PreviewButton>
                            )}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <section aria-labelledby="log" className="mt-10">
                <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1 border-b border-line pb-2">
                  <h2 id="log" className="text-[32px] leading-none text-iv">{t('log')}</h2>
                  <p className="text-[13px] leading-5 text-dm">{t('logNote')}</p>
                </div>
                <ol>
                  {adminLog.map(({ time, who, text }) => (
                    <li key={time} className="grid grid-cols-[72px_1fr] gap-x-0 border-b border-line py-2 text-[14px] leading-[21px] md:grid-cols-[72px_116px_1fr]">
                      <span className="text-dm">{time}</span>
                      <span className="text-mu">{who === 'system' ? t('system') : who}</span>
                      <span className="col-start-2 text-iv md:col-start-3">{text[locale]}</span>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            <section id={formId} aria-labelledby="manual" className="max-w-[560px] self-start border border-line2 bg-field p-6">
              <h2 id="manual" className="flex flex-wrap items-baseline gap-x-2 text-[24px] leading-none text-iv">
                {t('manual')}
                <span className="font-sans text-[13px] leading-5 font-normal text-dm normal-case">
                  {a.tag} – {b.tag} · {formatDate(live.scheduledAt, locale, false)} {formatTime(live.scheduledAt)}
                </span>
              </h2>
              <p className="mt-3 text-[14px] leading-[21px] text-mu">{t('manualText')}</p>
              <div className="mt-4 space-y-3.5">
                <SelectField
                  id="winner"
                  label={t('winner')}
                  requiredLabel={required}
                  required
                  defaultValue={a.tag}
                  options={[a, b].map((team) => ({ value: team.tag, label: `${team.name} (${team.tag})` }))}
                />
                <TextField id="match-id" label={t('matchId')} hint={t('matchIdHint')} defaultValue="EUN1_TEST" autoComplete="off" />
                <TextField id="reason" label={t('reason')} requiredLabel={required} required defaultValue={t('reasonValue')} autoComplete="off" />
                <div>
                  <p className="mb-1.5 text-[14px] leading-6 font-medium text-iv">{t('screenshot')}</p>
                  <p className="grid h-[122px] place-items-center border border-line2 bg-bk text-[13px] text-dm">{t('file')}</p>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <PreviewButton message={noAction} className="btn btn-primary">{t('save')}</PreviewButton>
                <PreviewButton message={noAction} className="btn btn-ghost h-12">{t('cancel')}</PreviewButton>
              </div>
            </section>
          </div>
        </div>
      </div>
    </PreviewScreen>
  );
}
