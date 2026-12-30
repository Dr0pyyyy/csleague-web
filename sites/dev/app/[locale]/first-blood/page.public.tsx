import { SimplePage, simpleMetadata } from '@/components/simple-page';
import { pageLocale, type PageProps } from '@/lib/page-props';

export async function generateMetadata(props: PageProps) {
  return simpleMetadata('/first-blood', await pageLocale(props));
}

/** List turnaje ještě není schválený. Až ho Adam schválí, přijde sem. */
export default async function FirstBloodPage(props: PageProps) {
  await pageLocale(props);
  return <SimplePage path="/first-blood" />;
}
