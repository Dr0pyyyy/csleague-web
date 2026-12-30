import { getMessages, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { CheckField } from '@/components/form/field';
import { FlowForm } from '@/components/form/flow-form';
import { RegistrationShell } from '@/components/form/registration-shell';
import { InviteCode } from '@/components/riot-preview/test-registration';
import { previewMetadata } from '@/components/riot-preview/preview-screen';
import { localePath } from '@/i18n/paths';
import { SCREENS } from '@/lib/riot-preview/screens';
import { pageLocale, type PageProps } from '@/lib/page-props';

export async function generateMetadata(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('registrationPage');
  return previewMetadata('/prihlaska/souhlasy', locale, `${t('title')} 3`, t('lead3'));
}

/** Znění a pořadí souhlasů je doslova z kapitoly 4.6 zadání, neměnit. */
export default async function RegistrationConsentsPage(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('registrationPage');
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
        draft={{ 'consent-rules': false, 'consent-data': false, 'consent-age': false }}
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
        <div className="mt-5 space-y-4">
          <CheckField id="consent-rules" label={t('consentRules')} required defaultChecked />
          <CheckField id="consent-data" label={t('consentData')} required defaultChecked />
          <CheckField id="consent-publish" label={t('consentPublish')} hint={t('consentPublishHint')} />
          <CheckField id="consent-age" label={t('consentAge')} required defaultChecked />
        </div>
        <div className="mt-12 flex flex-wrap items-center gap-5">
          <Link href={localePath('/prihlaska/soupiska', locale)} className="btn btn-ghost h-[52px] text-[17px]">{t('back')}</Link>
          <button type="submit" className="btn btn-primary h-[52px] cursor-pointer text-[17px]">{t('submit')}</button>
          <p className="text-[14px] text-dm">{t('submitHint')}</p>
        </div>
      </FlowForm>
    </RegistrationShell>
  );
}
