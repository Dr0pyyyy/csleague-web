import { getLocale, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { localePath } from '@/i18n/paths';
import type { StandingsRow } from '@/lib/league/standings';
import type { GroupId } from '@/lib/league/types';
import { Tag } from './tag';

export async function StandingsTable({ group, rows }: { group: GroupId; rows: StandingsRow[] }) {
  const locale = await getLocale();
  const t = await getTranslations('matchesPage');
  const league = await getTranslations('league');
  const heading = `standings-${group.toLowerCase()}`;
  const number = 'w-9 text-right font-display text-[20px] font-black';
  return (
    <section aria-labelledby={heading}>
      <h2 id={heading} className="text-[30px] leading-none text-cr">
        {league(`group${group}`)}
      </h2>
      <table className="mt-3 w-full text-left">
        <thead className="text-[13px] leading-5 text-dm">
          <tr className="border-b border-line">
            <th scope="col" className="w-8"><span className="sr-only">{t('position')}</span></th>
            <th scope="col" className="w-13"><span className="sr-only">{t('tag')}</span></th>
            <th scope="col" className="pb-1.5 font-normal">{t('team')}</th>
            <th scope="col" className="w-9 pb-1.5 text-right font-normal"><abbr title={t('winsLong')} className="no-underline">{t('wins')}</abbr></th>
            <th scope="col" className="w-9 pb-1.5 text-right font-normal"><abbr title={t('lossesLong')} className="no-underline">{t('losses')}</abbr></th>
            <th scope="col" className="w-14 pb-1.5 text-right font-normal">{t('score')}</th>
            <th scope="col" className="w-9 pb-1.5 text-right font-normal"><abbr title={t('diffLong')} className="no-underline">{t('diff')}</abbr></th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ team, wins, losses, scoreFor, scoreAgainst }, index) => {
            const diff = scoreFor - scoreAgainst;
            const through = index < 2;
            return (
              <tr key={team.slug} className="h-[59px] border-b border-line">
                <td className={`font-display text-[20px] font-black ${through ? 'text-or' : 'text-dm'}`}>{index + 1}</td>
                <td><Tag>{team.tag}</Tag></td>
                <th scope="row" className={`font-display text-[20px] leading-none font-black uppercase md:text-[23px] ${through ? 'text-iv' : 'text-mu'}`}>
                  <Link href={localePath(`/tymy/${team.slug}`, locale)} className="transition-colors duration-150 hover:text-or">{team.name}</Link>
                </th>
                <td className={`${number} text-iv`}>{wins}</td>
                <td className={`${number} text-dm`}>{losses}</td>
                <td className={`${number} text-mu`}>{scoreFor}:{scoreAgainst}</td>
                <td className={`${number} text-iv`}>{diff > 0 ? `+${diff}` : diff < 0 ? `−${-diff}` : 0}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
