import { getLocale, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { localePath } from '@/i18n/paths';

const STEPS = [
  { key: 'step1', href: '/prihlaska' },
  { key: 'step2', href: '/prihlaska/soupiska' },
  { key: 'step3', href: '/prihlaska/potvrzeni' },
] as const;

export async function Stepper({ current }: { current: 1 | 2 | 3 }) {
  const locale = await getLocale();
  const t = await getTranslations('registrationPage');
  return (
    <ol aria-label={t('steps')} className="flex shrink-0 flex-col gap-x-4 gap-y-3 whitespace-nowrap text-[15px] leading-[30px] md:flex-row md:items-center">
      {STEPS.map(({ key, href }, index) => {
        const number = index + 1;
        const state = number < current ? 'done' : number === current ? 'current' : 'next';
        const content = (
          <>
            <span
              className={`grid size-[30px] shrink-0 place-items-center font-display text-[17px] leading-none font-black ${
                { done: 'bg-or text-bk', current: 'border border-or text-or', next: 'border border-line2 text-mu' }[state]
              }`}
            >
              {number}
            </span>
            <span className={state === 'next' ? 'text-mu' : 'text-iv'}>{t(key)}</span>
            {state === 'done' && <span className="sr-only">({t('stepDone')})</span>}
          </>
        );
        return (
          <li key={key} aria-current={state === 'current' ? 'step' : undefined} className="flex items-center gap-4">
            {index > 0 && <span aria-hidden="true" className="hidden h-px w-6 bg-line2 md:block min-[1360px]:w-14" />}
            {state === 'done' ? (
              <Link href={localePath(href, locale)} className="flex items-center gap-3">{content}</Link>
            ) : (
              <span className="flex items-center gap-3">{content}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
