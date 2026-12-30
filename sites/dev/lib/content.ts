import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Locale } from '@/i18n/routing';
import { parseDoc, type Doc } from './markdown';

export type DocName = 'pravidla' | 'podminky-pouziti' | 'ochrana-udaju' | 'kdo-jsme';

/** České texty jsou v content/, anglické překlady v content/en/. */
export async function getDoc(name: DocName, locale: Locale): Promise<Doc> {
  const dir = locale === 'cs' ? 'content' : `content/${locale}`;
  return parseDoc(await readFile(join(process.cwd(), dir, `${name}.md`), 'utf8'));
}
