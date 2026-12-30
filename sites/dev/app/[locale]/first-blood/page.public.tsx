import { DocSection } from '@/components/doc-page';
import { SimplePage, simpleMetadata } from '@/components/simple-page';
import { getDoc } from '@/lib/content';
import { pageLocale, type PageProps } from '@/lib/page-props';

export async function generateMetadata(props: PageProps) {
  return simpleMetadata('/first-blood', await pageLocale(props));
}

/** Formát turnaje je doslova kapitola 3 z pravidel, včetně číslování a kotev. */
export default async function FirstBloodPage(props: PageProps) {
  const locale = await pageLocale(props);
  const section = (await getDoc('pravidla', locale)).sections.find(({ number }) => number === '3');
  if (!section) throw new Error('V pravidlech chybí kapitola 3');
  return (
    <SimplePage path="/first-blood">
      <div className="mt-6 max-w-[820px]">
        <DocSection number="3" title={section.title} blocks={section.blocks} />
      </div>
    </SimplePage>
  );
}
