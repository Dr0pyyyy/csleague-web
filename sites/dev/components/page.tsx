import { useLocale } from 'next-intl';
import type { ReactNode } from 'react';
import { anchorId } from '@/i18n/paths';

export function Main({ children, className = '' }: { children: ReactNode; className?: string }) {
  const locale = useLocale();
  return (
    <main id={anchorId('obsah', locale)} tabIndex={-1} className={`pt-8 pb-20 outline-none md:pt-12 md:pb-[90px] ${className}`}>
      {children}
    </main>
  );
}

export function PageTitle({ title, lead, leadId }: { title: string; lead: ReactNode; leadId?: string }) {
  return (
    <div>
      <h1 className="h1">{title}</h1>
      <p id={leadId} className="mt-4 max-w-[680px] text-[17px] leading-[1.55] text-mu md:mt-[22px] md:text-[19px]">
        {lead}
      </p>
    </div>
  );
}
