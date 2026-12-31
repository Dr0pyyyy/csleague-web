import { getTranslations } from 'next-intl/server';
import { SelectField, TextField } from '@/components/form/field';
import { PreviewButton } from '@/components/riot-preview/actions';
import { AdminLog } from '@/components/riot-preview/admin-log';
import { AdminMatches } from '@/components/riot-preview/admin-matches';
import { AdminShell } from '@/components/riot-preview/admin-shell';
import { previewMetadata } from '@/components/riot-preview/preview-screen';
import { anchorId } from '@/i18n/paths';
import { dayKey, formatDate, formatTime, formatWeekday } from '@/lib/league/format';
import { pageLocale, type PageProps } from '@/lib/page-props';
import { adminLog, findTeam, matches, TODAY } from '@/lib/riot-preview/sample';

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
  const today = matches.filter(({ scheduledAt }) => scheduledAt && dayKey(scheduledAt) === dayKey(TODAY));
  // Ručně se zapisuje rozehraný zápas, jinak nejbližší další. Když je dnes všechno odehrané, formulář není.
  const open = today.find((match) => match.status === 'live') ?? today.find((match) => match.status === 'scheduled');
  const pair = open?.teamA && open.teamB && [findTeam(open.teamA), findTeam(open.teamB)];
  const formId = anchorId('vysledek', locale);

  return (
    <AdminShell
      section="today"
      lead={t('lead', { date: `${formatWeekday(TODAY, locale, 'long')} ${formatDate(TODAY, locale)}`, stage: league(today[0]!.phase).toLowerCase(), count: today.length })}
      actions={<PreviewButton message={noAction} className="btn btn-ghost">{t('newMatch')}</PreviewButton>}
    >
      <div className="grid gap-x-12 gap-y-14 min-[1360px]:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          <AdminMatches view="today" matches={today} />

          <section aria-labelledby="log" className="mt-10">
            <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1 border-b border-line pb-2">
              <h2 id="log" className="text-[32px] leading-none text-iv">{t('log')}</h2>
              <p className="text-[13px] leading-5 text-dm">{t('logNote')}</p>
            </div>
            <AdminLog entries={adminLog.filter(({ at }) => dayKey(at) === dayKey(TODAY))} />
          </section>
        </div>

        {open && pair && <section id={formId} aria-labelledby="manual" className="max-w-[560px] self-start border border-line2 bg-field p-6">
          <h2 id="manual" className="flex flex-wrap items-baseline gap-x-2 text-[24px] leading-none text-iv">
            {t('manual')}
            <span className="font-sans text-[13px] leading-5 font-normal text-dm normal-case">
              {pair.map((team) => team.tag).join(' – ')} · {formatDate(open.scheduledAt!, locale, false)} {formatTime(open.scheduledAt!)}
            </span>
          </h2>
          <p className="mt-3 text-[14px] leading-[21px] text-mu">{t('manualText')}</p>
          <div className="mt-4 space-y-3.5">
            <SelectField
              id="winner"
              label={t('winner')}
              requiredLabel={required}
              required
              defaultValue={pair[0]!.tag}
              options={pair.map((team) => ({ value: team.tag, label: `${team.name} (${team.tag})` }))}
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
        </section>}
      </div>
    </AdminShell>
  );
}
