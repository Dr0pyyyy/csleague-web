'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Hlavička, která se po kousku posunu zmenší do plovoucí lišty (styly jsou v globals.css, .site-header).
 * Místo v dokumentu má pořád stejné a mění se jen transform a opacity, takže se stránka nepohne.
 * Bez JavaScriptu zůstane nahoře na stránce.
 */
export function HeaderFrame({ children }: { children: ReactNode }) {
  const sentinel = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'static' | 'top' | 'floating'>('static');

  useEffect(() => {
    if (!sentinel.current) return;
    // Zmenší se, až značka celá odjede (32 px), a vrátí se až skoro nahoře. Mezi tím se nic
    // nemění, aby hlavička kolem hranice neproblikávala.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        const { intersectionRatio, isIntersecting } = entry;
        setState((previous) => {
          if (!isIntersecting) return 'floating';
          return intersectionRatio >= 0.75 || previous === 'static' ? 'top' : previous;
        });
      },
      { threshold: [0, 0.75] },
    );
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={sentinel} aria-hidden="true" className="pointer-events-none absolute h-8 w-px" />
      <header className="site-header" data-state={state}>
        <div className="site-header-bar" />
        {children}
      </header>
    </>
  );
}
