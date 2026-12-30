import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { localePath } from '@/i18n/paths';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/metadata';
import { neighbours, SCREENS, type Screen } from '@/lib/riot-preview/screens';
import { Main } from '../page';
import { FocusGuard } from './focus-guard';
import { Toaster } from './toast';

/** Obal každé náhledové obrazovky: lišta s upozorněním a odkazy na sousední obrazovky. */
export async function PreviewScreen({ screen, className, children }: { screen: Screen; className?: string; children: ReactNode }) {
  const locale = await getLocale();
  const t = await getTranslations('preview');
  const names = await getTranslations('screens');
  const { previous, next } = neighbours(screen);
  const link = (target: Screen | undefined, rel: 'prev' | 'next') =>
    target && (
      <Link
        href={localePath(SCREENS[target], locale)}
        rel={rel}
        className="flex min-h-8 items-center font-semibold underline-offset-4 hover:underline focus-visible:outline-bk"
      >
        {rel === 'prev' ? `← ${t('previous')}: ${names(target)}` : `${t('next')}: ${names(target)} →`}
      </Link>
    );
  return (
    <>
      <aside aria-label={t('label')} className="preview-bar fixed inset-x-0 bottom-0 z-20 bg-cr text-[14px] leading-[19px] text-bk">
        <Toaster />
        <FocusGuard />
        <div className="wrap grid h-full grid-cols-2 content-center items-center gap-x-4 gap-y-1 nav:grid-cols-[1fr_auto_1fr]">
          <p className="col-span-2 text-center text-[13px] leading-[17px] nav:order-2 nav:text-[14px] nav:leading-[19px] nav:col-span-1">{t('text')}</p>
          <div className="nav:order-1 nav:whitespace-nowrap">{link(previous, 'prev')}</div>
          <div className="flex justify-end text-right nav:order-3 nav:whitespace-nowrap">{link(next, 'next')}</div>
        </div>
      </aside>
      <Main className={className}>{children}</Main>
    </>
  );
}

/** Slovo „náhled“ je i v titulku, aby bylo vidět v záložce a při sdílení. */
export async function previewMetadata(path: string, locale: Locale, title: string, description?: string): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'preview' });
  return pageMetadata(path, locale, { title: `${title} (${t('titleSuffix')})`, description: description ?? t('text') });
}
