import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { TeamLogo } from '@/components/league/tag';
import { PageTitle } from '@/components/page';
import { PreviewScreen, previewMetadata } from '@/components/riot-preview/preview-screen';
import { localePath } from '@/i18n/paths';
import { formatDate } from '@/lib/league/format';
import { standings } from '@/lib/league/standings';
import { pageLocale, type PageProps } from '@/lib/page-props';
import { exclusions, matches, teams } from '@/lib/riot-preview/sample';

export async function generateMetadata(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('teamsPage');
  return previewMetadata('/tymy', locale, t('title'), t('lead'));
}

/** Asymetrická mřížka: tým s logem je přes dvě řady, širší karta drží rytmus dole. */
export default async function TeamsPage(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('teamsPage');
  const rows = standings(teams, matches);
  return (
    <PreviewScreen screen="teams">
      <div className="wrap">
        <PageTitle title={t('title')} lead={t('lead')} />
        <ul className="mt-12 grid gap-4 md:mt-16 md:grid-cols-2 wide:grid-cols-4">
          {teams.map((team, index) => {
            const big = index === 0;
            const place = rows.findIndex((row) => row.team === team);
            const { wins, losses } = rows[place]!;
            return (
              <li key={team.slug} className={big ? 'md:col-span-2 wide:row-span-2' : index === 5 ? 'wide:col-span-2' : index === teams.length - 1 ? 'md:col-span-2 wide:col-span-1' : ''}>
                <Link
                  href={localePath(`/tymy/${team.slug}`, locale)}
                  className={`flex h-full border border-line bg-bk2 transition-colors duration-150 hover:border-iv ${big ? 'flex-col justify-between gap-8 p-6 md:p-8' : 'items-center gap-4 p-5'}`}
                >
                  <TeamLogo tag={team.tag} hasLogo={team.hasLogo} className={big ? 'size-40' : 'size-[72px] [&>span]:text-[26px]'} />
                  <span className="min-w-0">
                    <span className={`block font-display leading-none font-black text-iv uppercase ${big ? 'text-[40px] md:text-[56px]' : 'text-[24px]'}`}>{team.name}</span>
                    <span className="mt-2 block text-[14px] leading-5 text-mu">
                      {team.server} · {t('place', { place: place + 1 })}
                    </span>
                    <span className="block text-[14px] leading-5 text-dm">
                      {t('record')} {wins} – {losses}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <section aria-labelledby="exclusions" className="mt-16 max-w-[720px]">
          <h2 id="exclusions" className="h2 border-b border-line pb-2.5">{t('exclusions')}</h2>
          <ul data-exclusions>
            {exclusions.map(({ gameName, from }) => (
              <li key={gameName} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-line py-3">
                <span className="font-display text-[24px] leading-none font-black text-iv uppercase">{gameName}</span>
                <span className="text-[15px] leading-6 text-mu">{t('exclusion', { from: formatDate(from, locale) })}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[14px] leading-[21px] text-dm">{t('exclusionsNote')}</p>
        </section>
      </div>
    </PreviewScreen>
  );
}
