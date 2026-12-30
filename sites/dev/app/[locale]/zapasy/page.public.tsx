import { SimplePage, simpleMetadata } from '@/components/simple-page';
import { TestMatch } from '@/components/test-match';
import { anchorId } from '@/i18n/paths';
import { pageLocale, type PageProps } from '@/lib/page-props';

export async function generateMetadata(props: PageProps) {
  return simpleMetadata('/zapasy', await pageLocale(props));
}

export default async function ZapasyPage(props: PageProps) {
  const locale = await pageLocale(props);
  return (
    <SimplePage path="/zapasy" leadId={anchorId('tabulka', locale)}>
      <TestMatch />
    </SimplePage>
  );
}
