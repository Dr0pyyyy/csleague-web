import { getTranslations } from 'next-intl/server';
import { DocPage } from '@/components/doc-page';
import { LegalTabs } from '@/components/legal-tabs';
import { anchorId } from '@/i18n/paths';
import { getDoc } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { pageLocale, type PageProps } from '@/lib/page-props';
import { EMAIL } from '@/lib/site';

export async function generateMetadata(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('privacy');
  const { title } = await getDoc('ochrana-udaju', locale);
  return pageMetadata('/ochrana-udaju', locale, { title, description: t('lead') });
}

export default async function PrivacyPage(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations();
  return (
    <DocPage
      doc={await getDoc('ochrana-udaju', locale)}
      lead={t('privacy.lead')}
      actions={<LegalTabs current="/ochrana-udaju" locale={locale} />}
      info={{ label: t('doc.controller'), name: 'Adam Koutný, Brno', contact: t('doc.controllerContact') }}
      anchors={{ '12': anchorId('cookies', locale) }}
      after={{
        // „Smazat účet“ přibude s účty ve fázi 2.
        '11': (
          <a href={`mailto:${EMAIL}`} className="btn btn-ghost mt-5">
            {t('doc.writeTo')}
          </a>
        ),
      }}
    />
  );
}
