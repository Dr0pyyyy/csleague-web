'use client';

import type { ReactNode } from 'react';
import { toast } from './toast';

/** Tlačítko, které v náhledu nic nedělá a řekne to. Ve skutečné verzi ho nahradí serverová akce. */
export function PreviewButton({
  message,
  className,
  label,
  children,
}: {
  message: string;
  className?: string;
  label?: string;
  children: ReactNode;
}) {
  return (
    <button type="button" aria-label={label} className={`cursor-pointer ${className ?? ''}`} onClick={() => toast(message)}>
      {children}
    </button>
  );
}

export function CopyButton({ value, label, copied, failed }: { value: string; label: string; copied: string; failed: string }) {
  return (
    <button
      type="button"
      className="btn btn-primary h-16 cursor-pointer"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          toast(copied);
        } catch {
          toast(failed);
        }
      }}
    >
      {label}
    </button>
  );
}
