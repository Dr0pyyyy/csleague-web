import { getTranslations } from 'next-intl/server';
import { SelectField, TextField } from '@/components/form/field';
import { FlowForm } from '@/components/form/flow-form';
import { RegistrationShell } from '@/components/form/registration-shell';
import { PreviewButton } from '@/components/riot-preview/actions';
import { SaveDraftButton } from '@/components/riot-preview/test-registration';
import { previewMetadata } from '@/components/riot-preview/preview-screen';
import { localePath } from '@/i18n/paths';
import { pageLocale, type PageProps } from '@/lib/page-props';
import { registration } from '@/lib/riot-preview/sample';

export async function generateMetadata(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('registrationPage');
  return previewMetadata('/prihlaska', locale, `${t('title')} 1`, t('lead1'));
}

export default async function RegistrationTeamPage(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('registrationPage');
  const preview = await getTranslations('preview');
  const { team } = registration;
  return (
    <RegistrationShell step={1}>
      <FlowForm next={localePath('/prihlaska/soupiska', locale)} draft={{ 'team-name': '', 'team-tag': '' }}>
        <h2 className="h2">{t('team')}</h2>
        <div className="mt-4 grid gap-5 md:grid-cols-[1fr_140px_180px]">
          <TextField id="team-name" label={t('name')} requiredLabel={t('required')} required minLength={3} maxLength={32} defaultValue={team.name} />
          <TextField id="team-tag" label={t('tag')} requiredLabel={t('required')} required minLength={2} maxLength={4} hint={t('tagHint')} defaultValue={team.tag} />
          <SelectField
            id="team-server"
            label={t('server')}
            requiredLabel={t('required')}
            required
            defaultValue={team.server}
            options={['EUNE', 'EUW'].map((value) => ({ value, label: value }))}
          />
        </div>
        <p id="team-logo" className="mt-5 text-[14px] leading-6 font-medium text-iv">{t('logo')}</p>
        <div className="mt-1 flex flex-wrap items-end gap-x-5 gap-y-3">
          <PreviewButton
            message={preview('noAction')}
            label={`${t('logo')}: ${t('logoUpload')}`}
            className="grid size-[98px] place-items-center border border-dashed border-line2 bg-field p-2 text-center text-[13px] leading-4 text-dm hover:border-iv"
          >
            {t('logoUpload')}
          </PreviewButton>
          <p className="max-w-[430px] pb-2 text-[14px] leading-[17px] text-dm">{t('logoHint')}</p>
        </div>
        <div className="mt-12 flex flex-wrap items-center gap-5">
          <button type="submit" className="btn btn-primary h-[52px] cursor-pointer text-[17px]">{t('toRoster')}</button>
          <SaveDraftButton saved={t('testSaved')} noAction={preview('noAction')}>{t('save')}</SaveDraftButton>
          <p className="text-[14px] text-dm">{t('saveHint')}</p>
        </div>
      </FlowForm>
    </RegistrationShell>
  );
}
