'use client';

import { useConsent } from './ConsentProvider';

/** Odkaz „Cookies“ v patičce. Otevírá panel nastavení, ne stránku, proto tlačítko. */
export function ConsentLink({ label }: { label: string }) {
  const { openSettings } = useConsent();
  return (
    <button type="button" onClick={(event) => openSettings(event.currentTarget)} className="link cursor-pointer text-left">
      {label}
    </button>
  );
}
