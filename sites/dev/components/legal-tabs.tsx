import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { localePath } from '@/i18n/paths';
import type { Locale } from '@/i18n/routing';

const TABS = [
  { key: 'tabTerms', href: '/podminky' },
  { key: 'tabPrivacy', href: '/ochrana-udaju' },
  { key: 'tabDeletion', href: '/ochrana-udaju#11' },
] as const;

export async function LegalTabs({ current, locale }: { current: string; locale: Locale }) {
  const t = await getTranslations('doc');
  return (
    <nav aria-label={t('documents')} className="w-full max-w-full md:w-auto">
      <ul className="flex border border-line2">
        {TABS.map(({ key, href }) => (
          <li key={key} className="grow not-first:border-l border-line2">
            <Link
              href={localePath(href, locale)}
              aria-current={href === current ? 'page' : undefined}
              className={`btn h-[42px] w-full px-1 text-[13px] tracking-[.02em] md:px-5 md:text-[15px] md:tracking-[.06em] ${href === current ? 'bg-cr text-bk' : 'text-mu hover:text-iv'}`}
            >
              {t(key)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
