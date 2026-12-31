import { getLocale, getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { CheckField } from '@/components/form/field';
import { localePath } from '@/i18n/paths';
import { TOURNAMENT } from '@/lib/riot-preview/screens';
import { AgeField } from './age-field';

type Tag = (chunks: ReactNode) => ReactNode;

/** Texty políček přihlášky s odkazy na dokumenty. Znění schvaluje Adam, zatím je prozatímní. Neměnit. */
export async function boxTexts() {
  const locale = await getLocale();
  const t = await getTranslations('boxes');
  // V novém panelu, ať rozepsaná přihláška zůstane.
  const link = (path: string): Tag => function DocumentLink(chunks) {
    return <a href={localePath(path, locale)} target="_blank" rel="noopener" className="underline underline-offset-4 transition-colors duration-150 hover:text-or">{chunks}</a>;
  };
  const tags = {
    terms: link('/podminky'),
    rules: link('/pravidla'),
    privacy: link('/ochrana-udaju'),
    what: link('/ochrana-udaju#2'),
    // List turnaje zatím zveřejněný není, odkaz přibude s ním.
    sheet: ((chunks) => <strong className="font-semibold">{chunks}</strong>) satisfies Tag,
  };
  return {
    t,
    rich: (key: 'terms' | 'guardian' | 'rules' | 'public' | 'displayNote' | 'logo' | 'privacy') => t.rich(key, { ...tags, tournament: TOURNAMENT }),
  };
}

/** Podmínky a věk. U hráče do 18 let se ukáže i prohlášení o souhlasu zákonného zástupce. */
export async function AccountBoxes({ prefix = '' }: { prefix?: string }) {
  const { t, rich } = await boxTexts();
  return (
    <>
      <CheckField id={`${prefix}agree-terms`} label={rich('terms')} required />
      <AgeField
        id={`${prefix}age`}
        texts={{ age: t('age'), age15: t('age15'), age18: t('age18'), hint: t('ageMin') }}
        guardian={<CheckField id={`${prefix}agree-guardian`} label={rich('guardian')} hint={t('guardianNote')} required />}
      />
    </>
  );
}

/** Pravidla a zveřejňování: stejné znění pro kapitána i každého hráče. */
export async function PlayerBoxes({ prefix = '' }: { prefix?: string }) {
  const { t, rich } = await boxTexts();
  return (
    <>
      <CheckField id={`${prefix}agree-rules`} label={rich('rules')} required />
      <CheckField id={`${prefix}agree-public`} label={rich('public')} hint={t('publicNote')} required />
      {/* Výslovný souhlas, který chce Riot. Není to souhlas podle GDPR a nejde vypnout. */}
      <CheckField id={`${prefix}agree-display`} label={t('display')} hint={rich('displayNote')} required />
    </>
  );
}

/** Věta o osobních údajích a v angličtině navíc přednost českého znění. */
export async function BoxesNote() {
  const { t, rich } = await boxTexts();
  const locale = await getLocale();
  return (
    <div className="space-y-2 text-[14px] leading-[21px] text-dm">
      <p>{rich('privacy')}</p>
      {locale === 'en' && <p>{t('prevails')}</p>}
    </div>
  );
}
