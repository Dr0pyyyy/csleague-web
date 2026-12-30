'use client';

import { useRef, type ReactNode } from 'react';

/** Celoobrazovkové menu. Nativní <dialog> sám hlídá fokus, Esc i zbytek stránky. */
export function MobileMenu({
  label,
  openLabel,
  closeLabel,
  children,
}: {
  label: string;
  openLabel: string;
  closeLabel: string;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <div className="site-header-end nav:hidden">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={openLabel}
        onClick={() => dialog.current?.showModal()}
        className="-mr-3 grid size-12 cursor-pointer place-items-center text-iv"
      >
        <svg viewBox="0 0 24 24" className="size-7" aria-hidden="true">
          <path d="M2 6h20M2 12h20M2 18h20" stroke="currentColor" strokeWidth="2" />
        </svg>
      </button>
      <dialog
        ref={dialog}
        aria-label={label}
        onClick={(event) => {
          if ((event.target as Element).closest('a')) dialog.current?.close();
        }}
        className="menu m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-bk text-iv"
      >
        <div className="wrap flex h-24 items-center justify-end">
          <button
            type="button"
            aria-label={closeLabel}
            onClick={() => dialog.current?.close()}
            className="-mr-3 grid size-12 cursor-pointer place-items-center"
          >
            <svg viewBox="0 0 24 24" className="size-7" aria-hidden="true">
              <path d="M4 4l16 16M20 4L4 20" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
        </div>
        <div className="wrap pb-10">{children}</div>
      </dialog>
    </div>
  );
}
