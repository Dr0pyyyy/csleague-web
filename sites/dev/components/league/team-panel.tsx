'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

const OpenTeam = createContext<((slug: string) => void) | null>(null);

/** Název týmu, který otevře jeho detail přes stránku. Mimo TeamPanels je to obyčejný text. */
export function TeamButton({ slug, label, className = '', children }: { slug?: string; label?: string; className?: string; children: ReactNode }) {
  const open = useContext(OpenTeam);
  if (!open || !slug) return <span className={className}>{children}</span>;
  return (
    <button type="button" aria-haspopup="dialog" aria-label={label} title={label} onClick={() => open(slug)} className={`cursor-pointer text-left uppercase transition-colors duration-150 hover:text-or ${className}`}>
      {children}
    </button>
  );
}

/** Boční panel s detailem týmu. Stránka pod ním zůstane, kde byla, takže se neztratí místo v pavouku. */
export function TeamPanels({ panels, texts, children }: { panels: Record<string, { name: string; content: ReactNode }>; texts: { back: string; close: string }; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [trail, setTrail] = useState<string[]>([]);
  const slug = trail.at(-1);
  const panel = slug ? panels[slug] : undefined;
  const open = useCallback((next: string) => setTrail((before) => (before.at(-1) === next ? before : [...before, next])), []);

  useEffect(() => {
    const node = dialog.current;
    if (!slug || !node) return;
    if (!node.open) node.showModal();
    node.scrollTop = 0;
    node.querySelector('h2')?.focus();
  }, [slug]);

  return (
    <OpenTeam value={open}>
      {children}
      <dialog
        ref={dialog}
        aria-label={panel?.name}
        onClose={() => setTrail([])}
        onClick={(event) => event.target === dialog.current && dialog.current.close()}
        className="team-panel mr-0 ml-auto h-dvh max-h-none w-[min(560px,100vw)] max-w-none overflow-y-auto border-l-2 border-or bg-bk2 text-cr"
      >
        <div className="min-h-full px-5 pt-4 pb-10 md:px-9">
          <div className="flex min-h-12 items-center justify-between">
            {trail.length > 1 ? (
              <button type="button" className="link cursor-pointer text-[15px]" onClick={() => setTrail(trail.slice(0, -1))}>← {texts.back}</button>
            ) : <span />}
            <button type="button" aria-label={texts.close} onClick={() => dialog.current?.close()} className="-mr-3 grid size-12 cursor-pointer place-items-center text-iv">
              <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true"><path d="M4 4l16 16M20 4L4 20" stroke="currentColor" strokeWidth="2" /></svg>
            </button>
          </div>
          {panel && <div key={slug}>{panel.content}</div>}
        </div>
      </dialog>
    </OpenTeam>
  );
}
