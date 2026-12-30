import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { PageTitle } from '../page';

/** Stránky hráče z odkazu v e-mailu: nadpis, údaje hráče vpravo (na telefonu nahoře), obsah vlevo. */
export async function PlayerShell({
  title,
  lead,
  details,
  children,
}: {
  title: string;
  lead: string;
  details: [string, ReactNode][];
  children: ReactNode;
}) {
  const t = await getTranslations('playerPage');
  return (
    <div className="wrap">
      <PageTitle title={title} lead={lead} />
      <div className="mt-12 grid gap-x-20 gap-y-12 md:mt-16 wide:grid-cols-[minmax(0,852fr)_minmax(0,380fr)]">
        <section aria-labelledby="details" className="max-w-[560px] wide:order-last">
          <h2 id="details" className="h3">{t('details')}</h2>
          <dl className="mt-2.5 border-t border-line text-[16px] leading-6">
            {details.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[1fr_1.4fr] gap-4 border-b border-line py-3.5">
                <dt className="text-[15px] text-dm">{label}</dt>
                <dd className="min-w-0 break-words text-iv">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
