import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { PageTitle } from '@/components/page';
import { PreviewScreen, previewMetadata } from '@/components/riot-preview/preview-screen';
import { localePath } from '@/i18n/paths';
import { pageLocale, type PageProps } from '@/lib/page-props';

export async function generateMetadata(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('loginPage');
  return previewMetadata('/prihlaseni', locale, t('title'), t('text'));
}

export default async function LoginPage(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('loginPage');
  return (
    <PreviewScreen screen="login">
      <div className="wrap">
        <PageTitle title={t('title')} lead={t('text')} />
        {/* V náhledu se nikdo nepřihlašuje, tlačítko vede rovnou na první krok přihlášky. */}
        <Link href={localePath('/prihlaska', locale)} className="btn btn-primary mt-10 h-[52px]">
          {t('button')}
        </Link>
      </div>
    </PreviewScreen>
  );
}
