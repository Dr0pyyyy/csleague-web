'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { getTestSession, saveDraft, setField, submitDraft, useTestSession, type Draft } from '@/lib/riot-preview/test-session';

/**
 * Formulář náhledu: zkontroluje povinná pole a jde na další krok. Nic neodesílá ani neukládá.
 * Zkušebnímu účtu si s `draft` drží rozepsaná pole v kartě prohlížeče.
 * Políčka nemají `name`, takže ani bez JavaScriptu se jejich obsah nedostane do adresy.
 */
const fieldsOf = (form: HTMLFormElement) =>
  [...form.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input[id]:not([readonly]), select[id]')];

const valuesOf = (form: HTMLFormElement): Draft =>
  Object.fromEntries(fieldsOf(form).map((field) => [field.id, field instanceof HTMLInputElement && field.type === 'checkbox' ? field.checked : field.value]));

export function FlowForm({
  next,
  draft,
  testDone,
  done,
  className,
  children,
}: {
  next: string;
  /** Výchozí hodnoty pro zkušební účet místo ukázkového týmu. */
  draft?: Draft;
  /** Odeslání zkušební přihlášky: zpráva, když je hotová, a když v ní něco chybí. */
  testDone?: { complete: ReactNode; incomplete: ReactNode };
  /** Zpráva místo přechodu dál; u `checkbox` záleží na tom, jestli je políčko s tímhle id zaškrtnuté. */
  done?: ReactNode | { checkbox: string; checked: ReactNode; unchecked: ReactNode };
  className?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const [message, setMessage] = useState<ReactNode>(null);
  const result = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const filling = useRef(false);
  const initial = useRef(draft);
  const signedIn = Boolean(useTestSession()) && Boolean(draft);
  useEffect(() => {
    const session = getTestSession();
    if (!session || !initial.current || !form.current) return;
    const values: Draft = { ...initial.current, ...session.draft };
    filling.current = true;
    for (const field of fieldsOf(form.current)) if (field.id in values) setField(field, values[field.id]!);
    filling.current = false;
  }, [signedIn]);
  // Zpráva po odeslání je pod tlačítky, bez posunu by zůstala pod okrajem okna.
  useEffect(() => {
    if (message) result.current?.scrollIntoView({ block: 'end' });
  }, [message]);
  return (
    <form
      // Přihlášení i odhlášení začne s čistým formulářem.
      key={String(signedIn)}
      ref={form}
      action={next}
      className={className}
      onInput={(event) => {
        if (draft && !filling.current) saveDraft(valuesOf(event.currentTarget));
      }}
      onSubmit={(event) => {
        event.preventDefault();
        const session = draft && getTestSession();
        // Odeslaná přihláška zůstane odeslaná, když se kroky jen projdou beze změny.
        if (session && Object.entries(valuesOf(event.currentTarget)).some(([id, value]) => session.draft[id] !== value)) saveDraft(valuesOf(event.currentTarget));
        if (session && testDone) return setMessage(submitDraft() ? testDone.complete : testDone.incomplete);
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
