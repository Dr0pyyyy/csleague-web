'use client';

import { useState, type ReactNode } from 'react';
import { useTestSession } from '@/lib/riot-preview/test-session';
import { toast } from './toast';

/** Část stránky, která se zkušebnímu účtu ukazuje jinak než ukázka pro nepřihlášené. */
export function TestSwitch({ signedIn, children }: { signedIn: ReactNode; children: ReactNode }) {
  return useTestSession() ? signedIn : children;
}

/** Uložit rozepsané: zkušebnímu účtu zůstane v téhle kartě prohlížeče, bez přihlášení jen řekne, že jde o náhled. */
export function SaveDraftButton({ saved, noAction, children }: { saved: string; noAction: string; children: string }) {
  const session = useTestSession();
  return (
    <button type="button" className="btn btn-ghost h-[52px] cursor-pointer text-[17px]" onClick={() => toast(session ? saved : noAction)}>
      {children}
    </button>
  );
}

/** Riot ID přihlášeného kapitána. Pole jen ukazuje, čím se přihlásil. */
export function CaptainRiotId({ label, missing }: { label: string; missing: string }) {
  const session = useTestSession();
  return (
    <div>
      <label htmlFor="captain-riot-id" className="mb-1.5 block text-[14px] leading-6 font-medium text-iv">{label}</label>
      <input id="captain-riot-id" type="text" readOnly value={session?.riotId ?? missing} className="field" />
    </div>
  );
}

export type InviteTexts = Record<'code' | 'codeHint' | 'copyCode' | 'codeCopied' | 'copyFailed', string>;

/** Kód týmu, který kapitán pošle hráčům. */
export function InviteCode({ texts: t }: { texts: InviteTexts }) {
  const team = useTestSession()?.team;
  const [message, setMessage] = useState('');
  if (!team) return null;
  return (
    <div className="mt-5 border border-line2 p-4">
      <p className="text-[14px] leading-6 text-dm">{t.code}</p>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
        <p data-invite className="font-display text-[26px] leading-8 font-black text-iv">{team.code}</p>
        <button
          type="button"
          className="btn btn-ghost h-10 cursor-pointer"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(team.code);
              setMessage(t.codeCopied);
            } catch {
              setMessage(t.copyFailed);
            }
          }}
        >
          {t.copyCode}
        </button>
      </div>
      <p className="hint mt-3">{t.codeHint}</p>
      <p role="status" className={message ? 'mt-2 text-[14px] leading-5 text-iv' : ''}>{message}</p>
    </div>
  );
}
