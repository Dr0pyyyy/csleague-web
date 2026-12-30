import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { PlayerName } from '@/components/league/player-name';
import { Tag } from '@/components/league/tag';
import { PageTitle } from '@/components/page';
import { CopyButton, PreviewButton } from '@/components/riot-preview/actions';
import { PreviewScreen, previewMetadata } from '@/components/riot-preview/preview-screen';
import { formatDate, formatTime, formatWeekday } from '@/lib/league/format';
import type { Team } from '@/lib/league/types';
import { pageLocale } from '@/lib/page-props';
import { findTeam, matches } from '@/lib/riot-preview/sample';
import { CODE_MATCH_ID } from '@/lib/riot-preview/screens';

type Props = { params: Promise<{ locale: string; id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => [{ id: CODE_MATCH_ID }];

export async function generateMetadata(props: Props) {
  const locale = await pageLocale(props);
  const t = await getTranslations('codePage');
  return previewMetadata(`/zapasy/${(await props.params).id}/kod`, locale, t('title'));
}

export default async function CodePage(props: Props) {
  const locale = await pageLocale(props);
  const { id } = await props.params;
  const match = matches.find((item) => item.id === id);
  if (!match?.code || !match.teamA || !match.teamB) notFound();
  const t = await getTranslations('codePage');
  const preview = await getTranslations('preview');
  const [a, b] = [findTeam(match.teamA), findTeam(match.teamB)];
  const names = (team: Team) => <ul className="space-y-2.5">{team.players.map((player) => <li key={player.role}><PlayerName player={player} /></li>)}</ul>;
  const button = 'btn btn-ghost w-full justify-start';

  return (
    <PreviewScreen screen="code">
      <div className="wrap">
        <PageTitle title={t('title')} lead={t('lead')} />
        <div className="mt-12 grid gap-x-20 gap-y-14 md:mt-16 wide:grid-cols-[minmax(0,852fr)_minmax(0,380fr)]">
          <div className="min-w-0">
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-x-4 md:gap-x-11 md:py-8">
              <TeamName team={a} side="a" />
              <p className="text-center text-[13px] leading-5 text-dm">
                <span className="block font-display text-[32px] leading-none font-black md:text-[44px]">VS</span>
                {formatWeekday(match.scheduledAt, locale)} {formatDate(match.scheduledAt, locale, false)} · {formatTime(match.scheduledAt)} CET
              </p>
              <TeamName team={b} side="b" />
            </div>

            <section aria-labelledby="code" className="mt-9 border border-or p-5 md:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 id="code" className="h3">{t('codeTitle')}</h2>
                <p className="text-[14px] text-ok">{t('generated', { time: match.code.generatedAt! })}</p>
              </div>
              <div className="mt-4 flex flex-col gap-3 md:flex-row">
                <p className="flex min-h-16 min-w-0 grow items-center border border-line2 bg-field px-5 font-[ui-monospace,Menlo,Consolas,monospace] text-[17px] break-all text-iv md:text-[22px]">
                  {match.code.value}
                </p>
                <CopyButton value={match.code.value} label={t('copy')} copied={t('copied')} failed={t('copyFailed')} />
              </div>
              {match.format !== 'Bo1' && <p className="mt-4 text-[15px] leading-6 text-iv">{t('series', { format: match.format, number: (match.games?.length ?? 0) + 1 })}</p>}
              <p className="mt-2 text-[14px] leading-[21px] text-mu">{t('note')}</p>
            </section>

            <section aria-labelledby="how" className="mt-9">
              <h2 id="how" className="h2 border-b border-line pb-2.5">{t('how')}</h2>
              <ol>
                {([1, 2, 3, 4] as const).map((step) => (
                  <li key={step} className="grid grid-cols-[44px_1fr] border-b border-line py-5 md:grid-cols-[68px_1fr]">
                    <span aria-hidden="true" className="font-display text-[32px] leading-8 font-black text-or">{step}</span>
                    <div>
                      <h3 className="font-sans text-[18px] leading-7 font-semibold text-iv normal-case">{t(`step${step}`)}</h3>
                      <p className="mt-0.5 text-[15px] leading-6 text-mu">{t(`step${step}Text`)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <div>
            <h2 className="h3">{t('rosters')}</h2>
            <dl className="mt-2.5 border-t border-line text-[16px] leading-6">
              {([
                [a.name, names(a)],
                [b.name, names(b)],
                [t('admin'), match.admin],
              ] as [string, ReactNode][]).map(([label, value]) => (
                <div key={label} className="grid grid-cols-[1fr_200px] gap-4 border-b border-line pt-3.5 pb-5">
                  <dt className="text-[15px] text-dm">{label}</dt>
                  <dd className="text-iv">{value}</dd>
                </div>
              ))}
            </dl>
            <h2 className="h3 mt-7">{t('trouble')}</h2>
            <div className="mt-3 space-y-3">
              <PreviewButton message={preview('noAction')} className={button}>{t('upload')}</PreviewButton>
              <PreviewButton message={preview('noAction')} className={button}>{t('callAdmin')}</PreviewButton>
            </div>
            <p className="hint mt-3">{t('callNote')}</p>
          </div>
        </div>
      </div>
    </PreviewScreen>
  );
}

function TeamName({ team, side }: { team: Team; side: 'a' | 'b' }) {
  return (
    <p className={`flex flex-col-reverse items-center gap-3 self-start text-center wide:self-center font-display text-[22px] leading-none font-black text-iv uppercase md:gap-5 md:text-[36px] wide:text-[44px] ${side === 'a' ? 'wide:flex-row wide:justify-end wide:text-right' : 'wide:flex-row-reverse wide:justify-end wide:text-left'}`}>
      <span>{team.name}</span>
      <Tag size={64}>{team.tag}</Tag>
    </p>
  );
}
