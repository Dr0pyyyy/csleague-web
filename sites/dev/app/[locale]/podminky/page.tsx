import { getTranslations } from 'next-intl/server';
import { DocPage } from '@/components/doc-page';
import { LegalTabs } from '@/components/legal-tabs';
import { getDoc } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { pageLocale, type PageProps } from '@/lib/page-props';
import { EMAIL } from '@/lib/site';

export async function generateMetadata(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('terms');
  const { title } = await getDoc('podminky-pouziti', locale);
  return pageMetadata('/podminky', locale, { title, description: t('lead') });
}

export default async function TermsPage(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations();
  return (
    <DocPage
      doc={await getDoc('podminky-pouziti', locale)}
      lead={t('terms.lead')}
      actions={<LegalTabs current="/podminky" locale={locale} />}
      info={{ label: t('doc.operator'), name: 'Adam Koutný, Brno', contact: EMAIL }}
    />
  );
}
