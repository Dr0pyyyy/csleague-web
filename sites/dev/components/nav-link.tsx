'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { sourcePath } from '@/i18n/paths';

/** Odkaz v hlavičce; aktuální stránka je oranžová, First Blood zůstává červený. */
export function NavLink({ href, label, red = false, section = false }: { href: string; label: string; red?: boolean; section?: boolean }) {
  const current = sourcePath(usePathname());
  const target = sourcePath(href);
  // section: položka svítí i na podstránkách, třeba na všech krocích přihlášky.
  const active = current === target || (section && current.startsWith(`${target}/`));
  const color = red ? 'text-red-text' : active ? 'text-or' : 'text-iv hover:text-or';
  return (
    <Link href={href} aria-current={current === target ? 'page' : active ? 'true' : undefined} className={`py-2 transition-colors duration-150 ${color}`}>
      {label}
    </Link>
  );
}
