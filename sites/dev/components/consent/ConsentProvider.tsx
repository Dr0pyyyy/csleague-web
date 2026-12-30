'use client';

import { createContext, useContext, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { consentCookie, consentValue, createConsent, findConsentCookie, parseConsent, type Choice, type Consent } from '@/lib/consent';
import { ConsentBar, type BarTexts } from './ConsentBar';
import { ConsentSettings, type SettingsTexts } from './ConsentSettings';

type Value = {
  /** null, dokud návštěvník nic nevybral, a taky na serveru a před hydratací. */
  consent: Consent | null;
  setConsent: (choice: Choice) => void;
  /** Otevře panel. Prvek, který ho otevřel, dostane po zavření zpátky fokus. */
  openSettings: (opener: HTMLElement) => void;
};

const Context = createContext<Value | null>(null);

export function useConsent(): Value {
  const value = useContext(Context);
  if (!value) throw new Error('useConsent patří dovnitř ConsentProvider');
  return value;
}

const listeners = new Set<() => void>();
/** Když prohlížeč cookies zakazuje, volba platí aspoň do obnovení stránky. */
let memory: string | null = null;

const read = () => findConsentCookie(document.cookie) ?? memory;
function write(value: string) {
  memory = value;
  document.cookie = consentCookie(value, window.location.protocol === 'https:');
  listeners.forEach((listener) => listener());
}
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export function ConsentProvider({ texts, privacyHref, children }: { texts: BarTexts & SettingsTexts; privacyHref: string; children: ReactNode }) {
  // Na serveru undefined: cookie se čte až v prohlížeči a do té doby se nevykreslí nic.
  const raw = useSyncExternalStore<string | null | undefined>(subscribe, read, () => undefined);
  const consent = useMemo(() => parseConsent(raw), [raw]);
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLElement | null>(null);

  const close = () => {
    setOpen(false);
    opener.current?.focus({ preventScroll: true });
  };
  const setConsent = (choice: Choice) => write(consentValue(createConsent(choice)));
  const openSettings = (element: HTMLElement) => {
    opener.current = element;
    setOpen(true);
  };
  const decide = (choice: Choice) => {
    setConsent(choice);
    if (open) close();
  };

  return (
    <Context value={{ consent, setConsent, openSettings }}>
      {open ? (
        <ConsentSettings texts={texts} consent={consent} onSave={decide} onClose={close} />
      ) : (
        raw !== undefined && !consent && <ConsentBar texts={texts} privacyHref={privacyHref} onDecide={decide} onSettings={openSettings} />
      )}
      {children}
    </Context>
  );
}
