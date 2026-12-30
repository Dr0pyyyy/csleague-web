import { SimplePage, simpleMetadata } from '@/components/simple-page';
import { pageLocale, type PageProps } from '@/lib/page-props';

export async function generateMetadata(props: PageProps) {
  return simpleMetadata('/vip', await pageLocale(props));
}

export default async function VipPage(props: PageProps) {
  await pageLocale(props);
  return <SimplePage path="/vip" />;
}
