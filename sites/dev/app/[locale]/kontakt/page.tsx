import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { RiotNote } from '@/components/doc-page';
import { Main, PageTitle } from '@/components/page';
import { anchorId } from '@/i18n/paths';
import { pageMetadata } from '@/lib/metadata';
import { pageLocale, type PageProps } from '@/lib/page-props';
import { EMAIL, RIOT_NOTICE_CS, RIOT_NOTICE_EN, SOCIALS } from '@/lib/site';

export async function generateMetadata(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('contact');
  return pageMetadata('/kontakt', locale, { title: t('title'), description: t('lead') });
}

export default async function ContactPage(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('contact');
  const email = () => (
    <a href={`mailto:${EMAIL}`} className="transition-colors duration-150 hover:text-or">
      {EMAIL}
    </a>
  );
  // Odsazení zvětšuje plochu pro prst na 43 px, záporné okraje drží řádek stejně vysoký jako ostatní.
  const socials = (
    <ul className="-mx-2.5 -my-2.5 flex flex-wrap">
      {SOCIALS.map(({ name, href }) => (
        <li key={name}>
          <a href={href} target="_blank" rel="noopener" className="block min-w-11 px-2.5 py-2.5 transition-colors duration-150 hover:text-or">{name}</a>
        </li>
      ))}
    </ul>
  );
  return (
    <Main>
      <div className="wrap">
        <PageTitle title={t('title')} lead={t('lead')} />
        <Section id={anchorId('poradatel', locale)} title={t('organiser')} lead={t('organiserLead')}>
          <Rows
            rows={[
              [t('name'), t('nameValue')],
              [t('companyId'), t('companyIdValue')],
              [t('seat'), t('seatValue')],
              [t('founders'), t('foundersValue')],
              [t('controller'), t.rich('controllerValue', { email })],
              [t('disputes'), t('disputesValue')],
            ]}
          />
        </Section>
        <Section id={anchorId('kam-psat', locale)} title={t('write')} lead={t('writeLead')}>
          <Rows
            rows={[
              [t('email'), t.rich('emailValue', { email })],
              [t('discord'), t('discordValue')],
              [t('social'), socials],
              [t('partners'), t.rich('partnersValue', { email })],
            ]}
          />
        </Section>
        <Section id={anchorId('riot-games', locale)} title={t('riot')} lead={t('riotLead')}>
          <div className="max-w-[720px] space-y-4 leading-[26px] text-iv">
            <p lang="cs">{RIOT_NOTICE_CS}</p>
            <p lang="en">{RIOT_NOTICE_EN}</p>
            <p className="text-[16px] leading-[25px] text-mu">{t('riotApi')}</p>
            <RiotNote />
          </div>
        </Section>
      </div>
    </Main>
  );
}

function Section({ id, title, lead, children }: { id: string; title: string; lead: string; children: ReactNode }) {
  return (
    <section id={id} className="mt-16 grid gap-x-20 gap-y-6 md:mt-[104px] wide:grid-cols-[360px_1fr]">
      <div>
        <h2 className="text-[28px] leading-none text-iv md:text-[40px]">{title}</h2>
        <p className="mt-3 max-w-[330px] leading-[26px] text-mu md:mt-[14px]">{lead}</p>
      </div>
      {children}
    </section>
  );
}

function Rows({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="border-b border-line">
      {rows.map(([label, value]) => (
        <div key={label} className="gap-x-4 border-t border-line py-3.5 md:grid md:grid-cols-[208px_1fr]">
          <dt className="text-[15px] leading-6 text-dm">{label}</dt>
          <dd className="text-[16px] leading-[23px] break-words text-iv">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
