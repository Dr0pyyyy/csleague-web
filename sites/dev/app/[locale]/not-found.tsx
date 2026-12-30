import { getLocale, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Main, PageTitle } from '@/components/page';
import { localePath } from '@/i18n/paths';

export default async function NotFound() {
  const locale = await getLocale();
  const t = await getTranslations('notFound');
  return (
    <Main>
      <title>{`${t('title')} · CSL`}</title>
      <div className="wrap">
        <PageTitle title={t('title')} lead={t('text')} />
        <Link href={localePath('/', locale)} className="btn btn-ghost mt-8">
          {t('back')}
        </Link>
      </div>
    </Main>
  );
}
