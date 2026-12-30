'use client';

import { usePathname } from 'next/navigation';
import { localeAnchor, localePath, sourcePath } from '@/i18n/paths';
import { routing, type Locale } from '@/i18n/routing';

const NAMES = { cs: ['CZ', 'Čeština'], en: ['EN', 'English'] } as const;

/** Přepne jazyk stejné stránky i s kotvou. Obyčejný odkaz: mění se celé <html lang>. */
export function LanguageSwitch({
  locale,
  label,
  className = '',
  divider = false,
}: {
  locale: Locale;
  label: string;
  className?: string;
  divider?: boolean;
}) {
  const path = sourcePath(usePathname());
  return (
    <div role="group" aria-label={label} className={`flex items-center ${className}`}>
      {routing.locales.map((target, index) => (
        <span key={target} className="contents">
          {divider && index > 0 && (
            <span aria-hidden="true" className="px-2.5 text-dm">
              |
            </span>
          )}
          <a
            href={localePath(path, target)}
            hrefLang={target}
            lang={target}
            aria-label={`${NAMES[target][0]} – ${NAMES[target][1]}`}
            aria-current={target === locale ? 'true' : undefined}
            onClick={(event) => {
              event.currentTarget.hash = localeAnchor(window.location.hash.slice(1), target);
            }}
            className={`link py-1.5 ${target === locale ? 'text-iv' : 'text-dm'}`}
          >
            {NAMES[target][0]}
          </a>
        </span>
      ))}
    </div>
  );
}
