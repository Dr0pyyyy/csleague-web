import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CheckField } from '@/components/form/field';
import { FlowForm } from '@/components/form/flow-form';
import { PlayerShell } from '@/components/league/player-shell';
import { PreviewScreen, previewMetadata } from '@/components/riot-preview/preview-screen';
import { localePath } from '@/i18n/paths';
import { publicName } from '@/lib/league/view';
import { pageLocale } from '@/lib/page-props';
import { invitation, RIOT_TAG } from '@/lib/riot-preview/sample';
import { PLAYER_TOKEN, SCREENS } from '@/lib/riot-preview/screens';

type Props = { params: Promise<{ locale: string; token: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => [{ token: PLAYER_TOKEN }];

export async function generateMetadata(props: Props) {
  const locale = await pageLocale(props);
  const t = await getTranslations('playerPage');
  return previewMetadata(SCREENS.confirm, locale, t('confirmTitle'));
}

/** Potvrzení účasti hráčem. Účast potvrzuje tlačítko, souhlas se zveřejněním je zvlášť a dobrovolný. */
export default async function ConfirmPage(props: Props) {
  const locale = await pageLocale(props);
  if ((await props.params).token !== PLAYER_TOKEN) notFound();
  const t = await getTranslations('playerPage');
  const registration = await getTranslations('registrationPage');
  const league = await getTranslations('league');
  const nav = await getTranslations('nav');
  const { team, playerIndex } = invitation;
  const player = team.players[playerIndex]!;
  const consent = localePath(SCREENS.consent, locale);
  const alias = `${league('player')} ${playerIndex + 1}`;
  const result = (message: string) => (
    <div data-submitted className="mt-8 max-w-[720px] border border-or bg-bk2 p-5">
      <p className="leading-[26px] text-iv">{message}</p>
      <Link href={consent} className="btn btn-ghost mt-4">{t('toConsent')}</Link>
    </div>
  );
  return (
    <PreviewScreen screen="confirm">
      <PlayerShell
        title={t('confirmTitle')}
        lead={t('confirmLead', { team: team.name })}
        details={[
          [t('team'), team.name],
          [t('captain'), publicName(team.players, 0, league('player'))],
          [t('role'), league(player.role)],
          [t('riotId'), `${player.gameName}${RIOT_TAG}`],
        ]}
      >
        <FlowForm
          next={consent}
          done={{ checkbox: 'publish', checked: result(t('confirmedWith')), unchecked: result(t('confirmedWithout', { alias })) }}
        >
          <h2 className="h2">{t('participation')}</h2>
          <p className="mt-3 max-w-[680px]">{t('participationText', { team: team.name })}</p>
          <h2 className="h2 mt-12">{t('publication')}</h2>
          <p className="mt-3 max-w-[680px]">{t('publicationText')}</p>
          <div className="mt-5">
            <CheckField id="publish" label={registration('consentPublish')} hint={registration('consentPublishHint')} />
          </div>
          <p className="mt-4 pl-9 text-[15px]">
            <Link href={localePath('/ochrana-udaju#4', locale)} className="text-mu underline underline-offset-4 transition-colors duration-150 hover:text-iv">
              {nav('privacy')}
            </Link>
          </p>
          <button type="submit" className="btn btn-primary mt-12 h-[52px] cursor-pointer text-[17px]">{t('confirm')}</button>
        </FlowForm>
      </PlayerShell>
    </PreviewScreen>
  );
}
