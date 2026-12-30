'use client';

import { useState } from 'react';
import { TEST_RIOT_ID, useTestSession } from '@/lib/riot-preview/test-session';

/** Riot ID hráče se stavem ověření. Upravené ID už ověřené není, dokud ho neověří server. */
export function RiotIdField({
  id, label, required, defaultValue = '', status, labels,
}: {
  id: string;
  label: string;
  required?: boolean;
  defaultValue?: string;
  status?: 'verified' | 'pending';
  labels: { verified: string; pending: string };
}) {
  const [value, setValue] = useState(defaultValue);
  const session = useTestSession();
  // Účet, kterým se hráč zkušebně přihlásil, už ověřovat nepotřebuje.
  const current = !value ? undefined : session && value === TEST_RIOT_ID ? 'verified' : value === defaultValue ? status : 'pending';
  return (
    <>
      <input
        id={id}
        type="text"
        aria-label={label}
        required={required}
        pattern="[^#]+#[^#]+"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="gameName#tagLine"
        autoComplete="off"
        spellCheck={false}
        aria-describedby={`${id}-status`}
        className="field"
      />
      <span id={`${id}-status`} className={`min-h-5 text-[14px] leading-5 ${current === 'verified' ? 'text-ok' : 'text-dm'}`}>
        {current && labels[current]}
      </span>
    </>
  );
}
