import { notFound } from 'next/navigation';

// Neznámé adresy se nesmí ukládat do cache jako vygenerované stránky.
export const dynamic = 'force-dynamic';

export default function UnknownPage() {
  notFound();
}
