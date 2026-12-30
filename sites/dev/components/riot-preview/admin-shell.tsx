import { getLocale, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { localePath } from '@/i18n/paths';
import { ADMIN_SECTIONS, type AdminSection } from '@/lib/riot-preview/screens';
import { PreviewScreen } from './preview-screen';

const SECTIONS = Object.keys(ADMIN_SECTIONS) as AdminSection[];

/** Obal všech částí administrace: menu vlevo, nadpis, věta pod ním a tlačítka vpravo. */
export async function AdminShell({ section, lead, actions, children }: { section: AdminSection; lead: string; actions?: ReactNode; children: ReactNode }) {
  const locale = await getLocale();
  const t = await getTranslations('adminPage');
  return (
    <PreviewScreen screen="admin" className="pt-0! pb-0! md:pt-0! md:pb-0!">
      <div className="wide:grid wide:grid-cols-[260px_minmax(0,1fr)]">
        <nav aria-label={t('panel')} className="border-line pt-4 wide:flex wide:flex-col wide:border-r wide:pt-7 wide:pb-6">
          <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 px-5 whitespace-nowrap md:px-8 wide:px-6">
            <span className="font-display text-[24px] leading-none font-black text-iv uppercase">{t('panel')}</span>
            <span className="text-[13px] text-dm">{t('tournament')}</span>
          </p>
          <ul className="mt-4 flex flex-wrap px-2 text-[15px] leading-[34px] whitespace-nowrap md:px-5 wide:mt-7 wide:block wide:px-0 wide:leading-[38px]">
            {SECTIONS.map((item) => (
              <li key={item}>
                <Link
                  href={localePath(ADMIN_SECTIONS[item], locale)}
                  aria-current={item === section ? 'page' : undefined}
                  className={`block ${item === section ? 'border-b-2 border-or px-3 text-iv wide:border-b-0 wide:border-l-2 wide:bg-[#1e1814] wide:px-3.5' : 'link px-3 text-dm wide:px-4'}`}
                >
                  {t(item)}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-auto hidden px-6 pt-10 text-[15px] leading-6 text-iv wide:block">
            Adam Koutný
            <span className="block text-[13px] leading-5 text-dm">{t('role')}</span>
          </p>
        </nav>

        <div className="mx-auto w-full max-w-[1180px] min-w-0 px-5 pt-8 pb-16 md:px-8 wide:px-12 wide:pt-9">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-[40px] leading-none text-cr md:text-[54px]">{t(section)}</h1>
              <p className="mt-2 text-[16px] leading-6 text-mu">{lead}</p>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <p className="text-[14px] text-dm md:whitespace-nowrap">{t('apiStatus')}</p>
              {actions}
            </div>
          </div>

          <div className="mt-9">{children}</div>
        </div>
      </div>
    </PreviewScreen>
  );
}
