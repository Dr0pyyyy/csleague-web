import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { TeamLogo } from '@/components/league/tag';
import { PageTitle } from '@/components/page';
import { PreviewScreen, previewMetadata } from '@/components/riot-preview/preview-screen';
import { localePath } from '@/i18n/paths';
import { standings } from '@/lib/league/standings';
import { pageLocale, type PageProps } from '@/lib/page-props';
import { matches, teams } from '@/lib/riot-preview/sample';

export async function generateMetadata(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('teamsPage');
  return previewMetadata('/tymy', locale, t('title'), t('lead'));
}

/** Asymetrická mřížka: tým s logem je přes dvě řady, širší karta drží rytmus dole. */
export default async function TeamsPage(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('teamsPage');
  const league = await getTranslations('league');
  const records = new Map((['A', 'B'] as const).flatMap((group) => standings(group, teams, matches)).map((row) => [row.team.slug, row]));
  return (
    <PreviewScreen screen="teams">
      <div className="wrap">
        <PageTitle title={t('title')} lead={t('lead')} />
        <ul className="mt-12 grid gap-4 md:mt-16 md:grid-cols-2 wide:grid-cols-4">
          {teams.map((team, index) => {
            const big = index === 0;
            const { wins, losses } = records.get(team.slug)!;
            return (
              <li key={team.slug} className={big ? 'md:col-span-2 wide:row-span-2' : index === 5 ? 'wide:col-span-2' : ''}>
                <Link
                  href={localePath(`/tymy/${team.slug}`, locale)}
                  className={`flex h-full border border-line bg-bk2 transition-colors duration-150 hover:border-iv ${big ? 'flex-col justify-between gap-8 p-6 md:p-8' : 'items-center gap-4 p-5'}`}
                >
                  <TeamLogo tag={team.tag} hasLogo={team.hasLogo} className={big ? 'size-40' : 'size-[72px] [&>span]:text-[26px]'} />
                  <span className="min-w-0">
                    <span className={`block font-display leading-none font-black text-iv uppercase ${big ? 'text-[40px] md:text-[56px]' : 'text-[24px]'}`}>{team.name}</span>
                    <span className="mt-2 block text-[14px] leading-5 text-mu">
                      {team.server} · {league(`group${team.group}`)}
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
      </div>
    </PreviewScreen>
  );
}
