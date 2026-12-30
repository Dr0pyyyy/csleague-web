import { getMessages, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { SelectField, TextField } from '@/components/form/field';
import { FlowForm } from '@/components/form/flow-form';
import { RegistrationShell } from '@/components/form/registration-shell';
import { RiotIdField } from '@/components/form/riot-id-field';
import { CaptainAccount } from '@/components/riot-preview/test-account';
import { TestSwitch } from '@/components/riot-preview/test-registration';
import { previewMetadata } from '@/components/riot-preview/preview-screen';
import { localePath } from '@/i18n/paths';
import { pageLocale, type PageProps } from '@/lib/page-props';
import { TEAM_ROLES } from '@/lib/riot-preview/test-roles';
import { registration } from '@/lib/riot-preview/sample';

export async function generateMetadata(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('registrationPage');
  return previewMetadata('/prihlaska/soupiska', locale, `${t('title')} 2`, t('lead2'));
}

const GRID = 'grid items-center gap-x-5 md:grid-cols-[140px_1fr_180px]';

export default async function RegistrationRosterPage(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('registrationPage');
  const boxes = await getTranslations('boxes');
  const league = await getTranslations('league');
  const { captain, roster } = registration;
  const players = [
    ...roster.map((player) => ({ ...player, required: true })),
    { role: 'sub1' as const, riotId: '', status: undefined, required: false },
    { role: 'sub2' as const, riotId: '', status: undefined, required: false },
  ];
  const required = t('required');
  const accounts = (await getMessages()).loginDialog;
  return (
    <RegistrationShell step={2}>
      <FlowForm next={localePath('/prihlaska/potvrzeni', locale)} draft={{}} testMissing={<p className="mt-8 max-w-[720px] border border-or bg-bk2 p-5 leading-[26px] text-iv">{t('testMissing')}</p>}>
        <h2 className="h2">{t('captain')}</h2>
        <div className="mt-4 grid gap-5 md:grid-cols-3">
          <TextField id="captain-name" label={boxes('fullName')} hint={boxes('fullNameHint')} requiredLabel={required} required autoComplete="off" defaultValue={captain.name[locale]} />
          <TextField id="captain-email" type="email" label={t('email')} requiredLabel={required} required autoComplete="off" defaultValue={captain.email} />
          <TestSwitch signedIn={<CaptainAccount provider="discord" label={t('discord')} requiredLabel={required} texts={accounts} />}>
            <TextField id="captain-discord" label={t('discord')} requiredLabel={required} required readOnly defaultValue={t('discordValue')} />
          </TestSwitch>
        </div>
        <p className="mt-4 text-[14px] leading-5 text-dm">{t('captainHint')}</p>

        <TestSwitch
          signedIn={
            <>
              <div className="mt-5 grid gap-5 md:grid-cols-3">
                <CaptainAccount provider="riot" label={t('riotId')} requiredLabel={required} texts={accounts} />
                <SelectField id="captain-role" label={t('testRole')} options={TEAM_ROLES.map((role) => ({ value: role, label: league(role) }))} />
              </div>
              <h2 className="h2 mt-10">{t('roster')}</h2>
              <p className="mt-4 max-w-[700px] text-[16px] leading-[25px] text-mu">{t('testRoster')}</p>
            </>
          }
        >
        <div className="mt-10 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
          <h2 className="h2">{t('roster')}</h2>
          <p className="text-[14px] leading-6 text-dm">{t('rosterHint')}</p>
        </div>
        <div aria-hidden="true" className={`${GRID} hidden border-b border-line pt-2 pb-4 text-[13px] leading-5 text-dm md:grid`}>
          <span>{league('role')}</span>
          <span>{t('riotId')}</span>
          <span>{t('status')}</span>
        </div>
        <ul>
          {players.map(({ role, riotId, status, required: needed }) => (
            <li key={role} className={`${GRID} gap-y-1.5 border-b border-line pt-2.5 pb-4 md:pb-6`}>
              <span className="text-[15px] text-mu">{league(role)}</span>
              <RiotIdField
                id={`riot-id-${role}`}
                label={t('riotIdOf', { role: league(role) })}
                required={needed}
                defaultValue={riotId}
                status={status}
                labels={{ verified: t('verified'), pending: t('pending') }}
              />
            </li>
          ))}
        </ul>
        <p className="mt-4 max-w-[700px] text-[14px] leading-[21px] text-dm">{t('rosterKnown')} {t('rosterNote')}</p>
        </TestSwitch>
        <div className="mt-12 flex flex-wrap items-center gap-5">
          <Link href={localePath('/prihlaska', locale)} className="btn btn-ghost h-[52px] text-[17px]">{t('back')}</Link>
          <button type="submit" className="btn btn-primary h-[52px] cursor-pointer text-[17px]">{t('toConsents')}</button>
          <p className="text-[14px] text-dm">{t('toConsentsHint')}</p>
        </div>
      </FlowForm>
    </RegistrationShell>
  );
}
