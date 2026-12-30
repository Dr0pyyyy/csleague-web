import { getTranslations } from 'next-intl/server';

/**
 * Jediný ukázkový řádek rozpisu, součást žádosti pro Riot (zadání 4.2). Nikam nevede a nemá
 * termín ani skóre, aby ho nikdo nebral jako skutečný zápas. Zmizí s prvním reálným zápasem.
 */
export async function TestMatch() {
  const t = await getTranslations('testMatch');
  const tag = 'grid size-9 shrink-0 place-items-center bg-field text-[13px] [clip-path:polygon(7px_0,100%_0,calc(100%-7px)_100%,0_100%)]';
  return (
    <ul
      data-test-match
      aria-label={t('label')}
      className="mt-10 max-w-[820px] border-y border-line font-display text-[22px] leading-none font-black text-iv uppercase md:mt-16"
    >
      <li className="grid grid-cols-[1fr_56px_1fr] items-center gap-y-4 py-5 md:grid-cols-[84px_1fr_84px_1fr_150px]">
        <span className="normal-case">Bo1</span>
        <span className="col-span-2 justify-self-end border border-line2 px-2.5 py-1.5 font-sans text-[13px] leading-4 font-normal text-dm normal-case md:order-last md:col-span-1">
          {t('label')}
        </span>
        <span className="flex items-center justify-end gap-2.5">
          {t('teamA')} <span aria-hidden="true" className={tag}>A</span>
        </span>
        <span className="text-center text-dm">vs</span>
        <span className="flex items-center gap-2.5">
          <span aria-hidden="true" className={tag}>B</span> {t('teamB')}
        </span>
      </li>
    </ul>
  );
}
