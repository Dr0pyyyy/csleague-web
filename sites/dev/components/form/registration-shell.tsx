import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { PageTitle } from '../page';
import { TestSwitch } from '../riot-preview/test-registration';
import { PreviewScreen } from '../riot-preview/preview-screen';
import { Stepper } from './stepper';

/** Společná hlavička kroků přihlášky: nadpis, věta ke kroku a ukazatel kroků. Formulář má nejvýš 1008 px. */
export async function RegistrationShell({ step, children }: { step: 1 | 2 | 3; children: ReactNode }) {
  const t = await getTranslations('registrationPage');
  return (
    <PreviewScreen screen={`registration${step}`}>
      <div className="wrap">
        <div className="flex flex-col gap-x-10 gap-y-7 wide:flex-row wide:items-end wide:justify-between">
          <PageTitle title={t('title')} lead={step === 1 ? t('lead1') : <TestSwitch signedIn={t(`testLead${step}`)}>{t(`lead${step}`)}</TestSwitch>} />
          <Stepper current={step} />
        </div>
        <div className="mt-14 max-w-[1008px] md:mt-20">{children}</div>
      </div>
    </PreviewScreen>
  );
}
