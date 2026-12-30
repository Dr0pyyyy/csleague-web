'use client';

import { useState } from 'react';

/** Tournament code je zakrytý, dokud ho admin neukáže, aby se nedostal do sdílené obrazovky. */
export function SecretCode({ value, label, show, hide, hidden }: { value: string; label: string; show: string; hide: string; hidden: string }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="flex flex-wrap items-center gap-x-3">
      <span data-code className="font-[ui-monospace,Menlo,Consolas,monospace] text-[13px] break-all text-iv">
        {open ? value : <><span aria-hidden="true">••••••••••••</span><span className="sr-only">{hidden}</span></>}
      </span>
      <button type="button" aria-label={`${open ? hide : show}, ${label}`} className="link min-h-6 cursor-pointer text-[13px] text-mu underline underline-offset-4" onClick={() => setOpen(!open)}>
        {open ? hide : show}
      </button>
    </span>
  );
}
