import { getTranslations } from 'next-intl/server';
import { timeline } from '@/content/timeline';
import { anchorId } from '@/i18n/paths';
import type { Locale } from '@/i18n/routing';

const TITLE = { done: 'text-cr', ongoing: 'text-cr', now: 'text-iv', planned: 'text-mu' };
const TEXT = { done: 'text-mu', ongoing: 'text-mu', now: 'text-mu', planned: 'text-dm' };
const DATE = { done: 'text-mu', ongoing: 'text-mu', now: 'text-iv', planned: 'text-dm' };
const STATUS = { done: 'text-or', ongoing: 'text-mu', now: 'text-or', planned: 'text-dm' };
const MARKER = {
  done: 'size-3 bg-or',
  // Klidná značka: zvýrazněný je jen bod „Právě teď“.
  ongoing: 'size-3 border border-or',
  now: 'size-[19px] border-2 border-or bg-bk outline-[5px] outline-or/20',
  planned: 'size-3 border border-dm',
};

export async function Timeline({ locale }: { locale: Locale }) {
  const t = await getTranslations('timeline');
  return (
    <section id={anchorId('kde-jsme', locale)} aria-labelledby="timeline-heading" className="wrap pt-24 pb-20 md:pt-[137px] md:pb-[118px]">
      <h2 id="timeline-heading" className="h1 text-center">
        {t('title')}
      </h2>
      <p className="mx-auto mt-4 max-w-[380px] text-center leading-[26px] text-mu md:mt-[18px]">{t('lead')}</p>
      <ol className="mx-auto mt-12 max-w-[860px] md:mt-[58px]">
        {timeline.map((item, index) => {
          const { date, title, text } = item[locale];
          const last = index === timeline.length - 1;
          return (
            <li key={item.id} className="grid grid-cols-[24px_1fr] gap-x-5 md:grid-cols-[202px_24px_1fr] md:gap-x-0">
              <p className={`col-start-2 text-[15px] leading-6 md:col-start-1 md:row-start-1 md:pt-2 ${DATE[item.status]}`}>{date}</p>
              <div aria-hidden="true" className="col-start-1 row-span-2 row-start-1 flex flex-col items-center md:col-start-2 md:row-span-1">
                <span className="grid h-6 shrink-0 place-items-center md:h-10">
                  <span className={`rotate-45 ${MARKER[item.status]}`} />
                </span>
                {!last && <span className={`w-px grow ${item.status === 'done' ? 'bg-or' : 'bg-line2'}`} />}
              </div>
              <div className={`col-start-2 md:col-start-3 md:pl-8 ${last ? '' : 'pb-9 md:pb-[55px]'}`}>
                <div className="flex flex-wrap items-baseline gap-x-4">
                  <h3 className={`text-[28px] leading-[1.1] md:text-[34px] ${TITLE[item.status]}`}>{title}</h3>
                  <p className={`text-[14px] ${STATUS[item.status]}`}>{t(item.status)}</p>
                </div>
                <p className={`mt-1 max-w-[520px] text-[16px] leading-[25px] ${TEXT[item.status]}`}>{text}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
