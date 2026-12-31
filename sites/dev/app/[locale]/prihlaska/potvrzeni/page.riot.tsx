import { getMessages, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { CheckField } from '@/components/form/field';
import { FlowForm } from '@/components/form/flow-form';
import { RegistrationShell } from '@/components/form/registration-shell';
import { AccountBoxes, BoxesNote, boxTexts, PlayerBoxes } from '@/components/riot-preview/declarations';
import { InviteCode } from '@/components/riot-preview/test-registration';
import { previewMetadata } from '@/components/riot-preview/preview-screen';
import { localePath } from '@/i18n/paths';
import { formatDate } from '@/lib/league/format';
import { DEADLINE } from '@/lib/riot-preview/sample';
import { SCREENS } from '@/lib/riot-preview/screens';
import { pageLocale, type PageProps } from '@/lib/page-props';

export async function generateMetadata(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('registrationPage');
  return previewMetadata('/prihlaska/potvrzeni', locale, `${t('title')} 3`, t('lead3'));
}

/** Potvrzení kapitána. Nic není předem zaškrtnuté a za ostatní hráče kapitán nic nepotvrzuje. */
export default async function RegistrationConfirmationsPage(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('registrationPage');
  const boxes = await boxTexts();
  const player = localePath(SCREENS.confirm, locale);
  const login = (await getMessages()).loginDialog;
  const problem = (key: 'testIncomplete' | 'testNeedsRiot' | 'testNeedsDiscord' | 'testMember' | 'testRoleTaken', step?: 1 | 2) => (
    <div data-problem className="mt-8 max-w-[720px] border border-or bg-bk2 p-5">
      <p className="leading-[26px] text-iv">{t(key)}</p>
      {step && <Link href={localePath(step === 1 ? '/prihlaska' : '/prihlaska/soupiska', locale)} className="btn btn-ghost mt-4">{t(`testToStep${step}`)}</Link>}
    </div>
  );
  return (
    <RegistrationShell step={3}>
      <FlowForm
        next={player}
        draft={{ 'agree-terms': false, 'agree-rules': false, 'agree-public': false, 'agree-display': false, 'agree-logo': false }}
        testDone={{
          complete: (
            <div data-submitted className="mt-8 max-w-[720px] border border-or bg-bk2 p-5">
              <p className="leading-[26px] text-iv">{t('testSubmitted')}</p>
              <InviteCode texts={login} />
            </div>
          ),
          incomplete: problem('testIncomplete', 1),
          riot: problem('testNeedsRiot', 2),
          discord: problem('testNeedsDiscord', 2),
          member: problem('testMember'),
          role: problem('testRoleTaken', 2),
        }}
        done={
          <div data-submitted className="mt-8 max-w-[720px] border border-or bg-bk2 p-5">
            <p className="leading-[26px] text-iv">{t('submitted')}</p>
            <Link href={player} className="btn btn-ghost mt-4">{t('toPlayer')}</Link>
          </div>
        }
      >
        <h2 className="h2">{t('consents')}</h2>
        <div className="mt-5 max-w-[820px] space-y-5">
          <AccountBoxes />
          <PlayerBoxes />
          <CheckField id="agree-logo" label={boxes.rich('logo')} required />
          <BoxesNote />
        </div>
        <p className="mt-10 max-w-[820px] text-[16px] leading-[26px] text-iv">{boxes.t('others', { deadline: formatDate(DEADLINE, locale) })}</p>
        <div className="mt-6 flex flex-wrap items-center gap-5">
          <Link href={localePath('/prihlaska/soupiska', locale)} className="btn btn-ghost h-[52px] text-[17px]">{t('back')}</Link>
          <button type="submit" className="btn btn-primary h-[52px] cursor-pointer text-[17px]">{t('submit')}</button>
          <p className="text-[14px] text-dm">{t('submitHint')}</p>
        </div>
      </FlowForm>
    </RegistrationShell>
  );
}
