import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { localePath } from '@/i18n/paths';
import type { Locale } from '@/i18n/routing';
import { footerHref, RIOT_FOOTER } from '@/lib/riot-preview/screens';
import { COOKIE_SETTINGS, FOOTER_COLUMNS, RIOT_NOTICE_CS, RIOT_NOTICE_EN } from '@/lib/site';
import { isRiot } from '@/lib/variant';
import { ConsentLink } from './consent/ConsentLink';
import { LanguageSwitch } from './language-switch';
import { Mark } from './logo';

export async function Footer({ locale }: { locale: Locale }) {
  const nav = await getTranslations('nav');
  const t = await getTranslations('footer');
  const screens = isRiot ? await getTranslations('screens') : null;
  const columns = screens
    ? RIOT_FOOTER.map(({ key, links }) => ({
        label: screens(key),
        links: [
          ...links.map((link) => ({ label: screens(link), href: footerHref(link) })),
          ...(key === 'legal' ? [{ label: nav('cookies'), href: COOKIE_SETTINGS }] : []),
        ],
      }))
    : FOOTER_COLUMNS.map(({ key, links }) => ({
        label: t(key),
        links: links.map((link) => ({ label: nav(link.key), href: link.href as string })),
      }));
  return (
    <footer className="bg-bk2 text-[15px] leading-[27px]">
      <div className="wrap pt-16 pb-10">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[1.2fr_1fr_1fr_1.2fr] wide:grid-cols-[1.6fr_1fr_1fr_1fr] wide:gap-x-12">
          <div className="col-span-2 md:col-span-1">
            <p className="flex items-center gap-3 text-iv">
              <Mark className="h-[29px] w-10" />
              <span className="font-display text-[26px] leading-none font-black tracking-[.02em]">CSL</span>
            </p>
            <LanguageSwitch locale={locale} label={nav('language')} className="mt-5 gap-3 text-[14px] font-semibold" />
          </div>
          {columns.map((column) => (
            <nav key={column.label} aria-label={column.label}>
              <p className="mb-1 text-[14px] leading-6 font-semibold text-iv">{column.label}</p>
              <ul className="text-mu">
                {column.links.map(({ label, href }) => (
                  <li key={href}>
                    {href === COOKIE_SETTINGS ? (
                      <ConsentLink label={label} />
                    ) : (
                      <Link href={localePath(href, locale)} className="link">
                        {label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-9 flex flex-col-reverse gap-x-12 gap-y-4 border-t border-line pt-5 text-[13px] leading-5 text-dm md:flex-row md:justify-between">
          <div className="max-w-[900px] space-y-[7px]">
            <p lang="cs">{RIOT_NOTICE_CS}</p>
            <p lang="en">{RIOT_NOTICE_EN}</p>
          </div>
          <p className="shrink-0">© 2027 CSL</p>
        </div>
      </div>
    </footer>
  );
}
