import { getMessages, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { localePath } from '@/i18n/paths';
import type { Locale } from '@/i18n/routing';
import { RIOT_MENU } from '@/lib/riot-preview/screens';
import { HEADER_LINKS } from '@/lib/site';
import { isRiot } from '@/lib/variant';
import { HeaderFrame } from './header-frame';
import { LanguageSwitch } from './language-switch';
import { Mark } from './logo';
import { MobileMenu } from './mobile-menu';
import { NavLink } from './nav-link';

export async function Header({ locale }: { locale: Locale }) {
  const t = await getTranslations('nav');
  // Podmínka přímo s proměnnou prostředí: na veřejném webu se okno ani nedostane do sestaveného kódu.
  const Login = process.env.SITE_VARIANT === 'riot' ? (await import('./riot-preview/login-dialog')).LoginDialog : null;
  const login = isRiot ? ((await getMessages()).loginDialog) : null;
  const Boxes = process.env.SITE_VARIANT === 'riot' ? await import('./riot-preview/declarations') : null;
  // Okno je na stránce dvakrát (hlavička a menu), políčka proto mají různá id.
  const boxes = (prefix: string) => Boxes && <><Boxes.AccountBoxes prefix={prefix} /><Boxes.PlayerBoxes prefix={prefix} /><Boxes.BoxesNote /></>;
  const roles = isRiot ? (await getMessages()).league : null;
  const register = localePath('/prihlaska', locale);
  const screens = isRiot ? await getTranslations('screens') : null;
  const links = screens
    ? RIOT_MENU.map((item) => (
        <li key={item.key}>
          <NavLink href={localePath(item.href, locale)} label={screens(item.key)} section={'section' in item} />
        </li>
      ))
    : HEADER_LINKS.map(({ key, href }) => (
        <li key={key}>
          <NavLink href={localePath(href, locale)} label={t(key)} red={key === 'firstBlood'} />
        </li>
      ));

  return (
    <HeaderFrame>
      <div className="site-header-row wrap flex h-24 items-center justify-between">
        <Link href={localePath('/', locale)} aria-label={t('home')} className="site-header-start flex items-center gap-3.5 text-iv">
          <Mark className="h-8 w-11" />
          <span className="font-display text-[29px] leading-none font-black tracking-[.02em]">CSL</span>
        </Link>
        <nav aria-label={t('label')} className="hidden nav:block">
          <ul className={`flex font-cond text-[14px] leading-6 font-semibold tracking-[.06em] uppercase ${isRiot ? 'gap-4.5 xl:gap-7' : 'gap-5 wide:gap-8'}`}>{links}</ul>
        </nav>
        <div className={`site-header-end hidden items-center nav:flex ${isRiot ? 'gap-3 wide:gap-6' : 'gap-5 wide:gap-7'}`}>
          {Login && login && roles && <Login texts={login} roles={roles} locale={locale} boxes={boxes('head-')} compact />}
          <LanguageSwitch locale={locale} label={t('language')} divider className="font-cond text-[14px] font-bold tracking-[.06em]" />
          {!isRiot && (
            <Link href={register} className="btn btn-primary">
              {t('register')}
            </Link>
          )}
        </div>
        <MobileMenu label={t('label')} openLabel={t('menu')} closeLabel={t('close')}>
          <ul className="grid gap-1 font-display text-[32px] leading-tight font-black uppercase [&_a]:block">{links}</ul>
          {!isRiot && (
            <Link href={register} className="btn btn-primary mt-8 h-[52px]">
              {t('register')}
            </Link>
          )}
          <div className="mt-6 flex items-center gap-6">
            {Login && login && roles && <Login texts={login} roles={roles} locale={locale} boxes={boxes('menu-')} />}
            <LanguageSwitch locale={locale} label={t('language')} divider className="font-cond text-[17px] font-bold tracking-[.06em]" />
          </div>
        </MobileMenu>
      </div>
    </HeaderFrame>
  );
}
