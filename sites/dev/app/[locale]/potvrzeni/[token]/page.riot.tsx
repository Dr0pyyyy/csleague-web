import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CheckField, TextField } from '@/components/form/field';
import { FlowForm } from '@/components/form/flow-form';
import { PlayerShell } from '@/components/league/player-shell';
import { PreviewButton } from '@/components/riot-preview/actions';
import { AccountBoxes, BoxesNote, PlayerBoxes } from '@/components/riot-preview/declarations';
import { PreviewScreen, previewMetadata } from '@/components/riot-preview/preview-screen';
import { localePath } from '@/i18n/paths';
import { formatDate } from '@/lib/league/format';
import { pageLocale } from '@/lib/page-props';
import { DEADLINE, invitation, RIOT_TAG } from '@/lib/riot-preview/sample';
import { PLAYER_TOKEN, SCREENS, TOURNAMENT } from '@/lib/riot-preview/screens';

type Props = { params: Promise<{ locale: string; token: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => [{ token: PLAYER_TOKEN }];

export async function generateMetadata(props: Props) {
  const locale = await pageLocale(props);
  const t = await getTranslations('playerPage');
  return previewMetadata(SCREENS.confirm, locale, t('confirmTitle'));
}

/** Potvrzení účasti hráčem. Potvrzuje ho každý sám, nic není předem zaškrtnuté. */
export default async function ConfirmPage(props: Props) {
  const locale = await pageLocale(props);
  if ((await props.params).token !== PLAYER_TOKEN) notFound();
  const t = await getTranslations('playerPage');
  const boxes = await getTranslations('boxes');
  const league = await getTranslations('league');
  const noAction = (await getTranslations('preview'))('noAction');
  const required = (await getTranslations('registrationPage'))('required');
  const { team, playerIndex } = invitation;
  const player = team.players[playerIndex]!;
  const riotId = `${player.gameName}${RIOT_TAG}`;
  const next = localePath(SCREENS.team, locale);
  return (
    <PreviewScreen screen="confirm">
      <PlayerShell
        title={t('confirmTitle')}
        lead={t('confirmLead', { team: team.name, tournament: TOURNAMENT, deadline: formatDate(DEADLINE, locale) })}
        details={[
          [t('team'), team.name],
          [t('captain'), team.players[0]!.gameName],
          [t('role'), league(player.role)],
          [t('riotId'), riotId],
        ]}
      >
        <FlowForm
          next={next}
          done={
            <div data-submitted className="mt-8 max-w-[720px] border border-or bg-bk2 p-5">
              <p className="leading-[26px] text-iv">{t('confirmed')}</p>
              <Link href={next} className="btn btn-ghost mt-4">{t('toTeam')}</Link>
            </div>
          }
        >
          <TextField id="player-name" label={boxes('fullName')} hint={boxes('fullNameHint')} requiredLabel={required} required autoComplete="off" defaultValue={player.name} className="max-w-[420px]" />
          <div className="mt-8 space-y-5">
            <AccountBoxes />
            <CheckField id="agree-participation" label={boxes('participation', { team: team.name, riotId, server: team.server })} required />
            <PlayerBoxes />
            <BoxesNote />
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
            <button type="submit" className="btn btn-primary h-[52px] cursor-pointer text-[17px]">{t('confirm')}</button>
            <PreviewButton message={noAction} className="link min-h-11 text-left text-[15px] text-mu underline underline-offset-4">{t('notMember')}</PreviewButton>
          </div>
        </FlowForm>
      </PlayerShell>
    </PreviewScreen>
  );
}
