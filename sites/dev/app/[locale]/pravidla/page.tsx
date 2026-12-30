import { getTranslations } from 'next-intl/server';
import { DocPage } from '@/components/doc-page';
import { localePath } from '@/i18n/paths';
import { getDoc } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { pageLocale, type PageProps } from '@/lib/page-props';

export async function generateMetadata(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('rules');
  const { title } = await getDoc('pravidla', locale);
  return pageMetadata('/pravidla', locale, { title, description: t('lead') });
}

export default async function RulesPage(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations();
  const other = locale === 'cs' ? 'en' : 'cs';
  return (
    <DocPage
      doc={await getDoc('pravidla', locale)}
      lead={t('rules.lead')}
      actions={
        <a href={localePath('/pravidla', other)} hrefLang={other} lang={other} className="btn btn-ghost self-start wide:self-auto">
          {t('doc.otherLanguage')}
        </a>
      }
      info={{ label: t('doc.admins'), name: 'Adam Koutný · Ondřej Martinek', contact: t('doc.adminsContact') }}
    />
  );
}
