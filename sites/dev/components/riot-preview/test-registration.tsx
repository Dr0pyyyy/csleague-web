'use client';

import { saveDraft, setField, useTestSession, type Draft } from '@/lib/riot-preview/test-session';
import { toast } from './toast';

/** Uložit rozepsané: zkušebnímu účtu zůstane v téhle kartě prohlížeče, bez přihlášení jen řekne, že jde o náhled. */
export function SaveDraftButton({ saved, noAction, children }: { saved: string; noAction: string; children: string }) {
  const session = useTestSession();
  return (
    <button type="button" className="btn btn-ghost h-[52px] cursor-pointer text-[17px]" onClick={() => toast(session ? saved : noAction)}>
      {children}
    </button>
  );
}

/** Doplní zbytek soupisky testovacími hráči, ať se při zkoušce nemusí psát ručně. Vyplněná políčka nechá být. */
export function FillTestPlayers({ players, children }: { players: Draft; children: string }) {
  const session = useTestSession();
  if (!session) return null;
  return (
    <button
      type="button"
      className="btn btn-ghost mt-5 cursor-pointer"
      onClick={() => {
        const added: Draft = {};
        for (const [id, value] of Object.entries(players)) {
          const field = document.getElementById(id) as HTMLInputElement | null;
          if (field && !field.value) {
            setField(field, value);
            added[id] = value;
          }
        }
        saveDraft(added);
      }}
    >
      {children}
    </button>
  );
}
