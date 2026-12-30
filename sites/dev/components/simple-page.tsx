import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/metadata';
import type { SimplePath } from '@/lib/site';
import { Main, PageTitle } from './page';

type Key = SimplePath extends `/${infer Name}` ? Name : never;
const keyOf = (path: SimplePath) => path.slice(1) as Key;

/** Stránka, jejíž obsah přijde v další fázi: nadpis a jedna konkrétní věta. */
export async function SimplePage({ path, leadId, children }: { path: SimplePath; leadId?: string; children?: ReactNode }) {
  const t = await getTranslations('simplePages');
  return (
    <Main>
      <div className="wrap">
        <PageTitle title={t(`${keyOf(path)}.title`)} lead={t(`${keyOf(path)}.text`)} leadId={leadId} />
        {children}
      </div>
    </Main>
  );
}

export async function simpleMetadata(path: SimplePath, locale: Locale): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'simplePages' });
  return pageMetadata(path, locale, { title: t(`${keyOf(path)}.title`), description: t(`${keyOf(path)}.text`) });
}
