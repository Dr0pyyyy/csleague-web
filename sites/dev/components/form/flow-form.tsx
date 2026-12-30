'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Formulář náhledu: zkontroluje povinná pole a jde na další krok. Nic neodesílá ani neukládá.
 * Políčka nemají `name`, takže ani bez JavaScriptu se jejich obsah nedostane do adresy.
 */
export function FlowForm({
  next,
  done,
  className,
  children,
}: {
  next: string;
  /** Zpráva místo přechodu dál; u `checkbox` záleží na tom, jestli je políčko s tímhle id zaškrtnuté. */
  done?: ReactNode | { checkbox: string; checked: ReactNode; unchecked: ReactNode };
  className?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const [message, setMessage] = useState<ReactNode>(null);
  const result = useRef<HTMLDivElement>(null);
  // Zpráva po odeslání je pod tlačítky, bez posunu by zůstala pod okrajem okna.
  useEffect(() => {
    if (message) result.current?.scrollIntoView({ block: 'end' });
  }, [message]);
  return (
    <form
      action={next}
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        if (!done) return router.push(next);
        if (typeof done === 'object' && 'checkbox' in done) {
          const box = event.currentTarget.querySelector<HTMLInputElement>(`#${done.checkbox}`);
          setMessage(box?.checked ? done.checked : done.unchecked);
        } else setMessage(done);
      }}
    >
      {children}
      <div ref={result} role="status">{message}</div>
    </form>
  );
}
