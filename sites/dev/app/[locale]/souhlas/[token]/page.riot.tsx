import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ConsentSwitch } from '@/components/form/consent-switch';
import { PlayerShell } from '@/components/league/player-shell';
import { PreviewScreen, previewMetadata } from '@/components/riot-preview/preview-screen';
import { localePath } from '@/i18n/paths';
import { pageLocale } from '@/lib/page-props';
import { invitation, RIOT_TAG } from '@/lib/riot-preview/sample';
import { PLAYER_TOKEN, SCREENS } from '@/lib/riot-preview/screens';

type Props = { params: Promise<{ locale: string; token: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => [{ token: PLAYER_TOKEN }];

export async function generateMetadata(props: Props) {
  const locale = await pageLocale(props);
  const t = await getTranslations('playerPage');
  return previewMetadata(SCREENS.consent, locale, t('consentTitle'));
}

/** Správa souhlasu bez přihlášení, přes odkaz z e-mailu. Náhled začíná uděleným souhlasem. */
export default async function ConsentPage(props: Props) {
  const locale = await pageLocale(props);
  if ((await props.params).token !== PLAYER_TOKEN) notFound();
  const t = await getTranslations('playerPage');
  const registration = await getTranslations('registrationPage');
  const league = await getTranslations('league');
  const nav = await getTranslations('nav');
  const { team, playerIndex } = invitation;
  const player = team.players[playerIndex]!;
  return (
    <PreviewScreen screen="consent">
      <PlayerShell
        title={t('consentTitle')}
        lead={t('consentLead')}
        details={[
          [t('team'), team.name],
          [t('role'), league(player.role)],
          [t('riotId'), `${player.gameName}${RIOT_TAG}`],
        ]}
      >
        <ConsentSwitch
          names={{ given: player.gameName!, notGiven: `${league('player')} ${playerIndex + 1}` }}
          labels={{
            state: t('state'), given: t('given'), notGiven: t('notGiven'), shownAs: t('shownAs'),
            withdraw: t('withdraw'), give: t('give'), previewChange: t('previewChange'),
          }}
        />
        <h2 className="h2 mt-12">{t('scope')}</h2>
        <p className="mt-3 max-w-[720px]">{registration('consentPublish')}</p>
        <h2 className="h2 mt-12">{t('withdrawal')}</h2>
        <p className="mt-3 max-w-[720px]">{t('withdrawalText')}</p>
        <p className="mt-4 text-[15px]">
          <Link href={localePath('/ochrana-udaju#4', locale)} className="text-mu underline underline-offset-4 transition-colors duration-150 hover:text-iv">
            {nav('privacy')}
          </Link>
        </p>
      </PlayerShell>
    </PreviewScreen>
  );
}
