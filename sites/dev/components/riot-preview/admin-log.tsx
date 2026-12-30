import { getLocale, getTranslations } from 'next-intl/server';
import { formatTime } from '@/lib/league/format';
import type { adminLog } from '@/lib/riot-preview/sample';

export async function AdminLog({ entries }: { entries: typeof adminLog }) {
  const locale = await getLocale();
  const t = await getTranslations('adminPage');
  return (
    <ol>
      {entries.map(({ at, who, text }) => (
        <li key={at} className="grid grid-cols-[72px_1fr] gap-x-0 border-b border-line py-2 text-[14px] leading-[21px] md:grid-cols-[72px_116px_1fr]">
          <span className="text-dm">{formatTime(at)}</span>
          <span className="text-mu">{who === 'system' ? t('system') : who}</span>
          <span className="col-start-2 text-iv md:col-start-3">{text[locale]}</span>
        </li>
      ))}
    </ol>
  );
}
