import { getTranslations } from 'next-intl/server';
import { Flag } from '@/components/flag';
import { Mark } from '@/components/logo';
import { Timeline } from '@/components/timeline';
import { anchorId } from '@/i18n/paths';
import { getDoc } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { pageLocale, type PageProps } from '@/lib/page-props';

export async function generateMetadata(props: PageProps) {
  const locale = await pageLocale(props);
  const t = await getTranslations('meta');
  return pageMetadata('/', locale, { title: t('homeTitle'), description: t('homeDescription') });
}

export default async function HomePage(props: PageProps) {
  const locale = await pageLocale(props);
  const about = await getDoc('kdo-jsme', locale);
  const founders = about.sections[0]?.blocks.flatMap((block) => (block.type === 'list' ? block.items : [])) ?? [];

  return (
    <main id={anchorId('obsah', locale)} tabIndex={-1} className="outline-none">
      <div className="hero">
        <div className="hero-glow" />
        <h1 className="hero-title">CSL</h1>
        <Flag />
        <div className="hero-fade" />
      </div>
      <section id={anchorId('kdo-jsme', locale)} aria-labelledby="about-heading" className="pt-16 md:pt-24">
        <div data-doc className="wrap grid gap-y-7 wide:grid-cols-[432px_720px] wide:gap-x-16">
          <h2 id="about-heading" className="h1">
            {about.title}
          </h2>
          <div>
            <div className="space-y-5 text-[17px] leading-[1.6] md:text-[19px]">
              {about.intro.map((block, index) => block.type === 'paragraph' && <p key={index}>{block.text}</p>)}
            </div>
            <ul aria-label={about.sections[0]?.title} className="mt-10 grid gap-x-10 gap-y-6 border-t border-line pt-8 md:grid-cols-2">
              {founders.map((founder) => {
                const [name, role] = founder.split(' – ');
                return (
                  <li key={founder} data-founder className="flex items-center gap-4">
                    <span className="grid size-[74px] shrink-0 place-items-center border border-line bg-field text-dm">
                      <Mark className="h-[22px] w-[30px]" />
                    </span>
                    <span>
                      <span className="block font-display text-[24px] leading-[1.1] font-black text-iv uppercase">{name}</span>{' '}
                      <span className="mt-0.5 block text-[15px] leading-6 text-or">{role}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>
      <Timeline locale={locale} />
    </main>
  );
}
