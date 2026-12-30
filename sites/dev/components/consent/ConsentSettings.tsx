'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { Choice, Consent } from '@/lib/consent';
import { ConsentShell } from './ConsentShell';

type Category = Record<'title' | 'desc' | 'meta', string>;
export type SettingsTexts = Record<'settingsTitle' | 'settingsNote' | 'save' | 'acceptAll', string> & { categories: { necessary: Category; embeds: Category } };

/** Panel nastavení. Měření návštěvnosti web nemá, proto tu jeho kategorie není a ukládá se analytics: false. */
export function ConsentSettings({
  texts: t,
  consent,
  onSave,
  onClose,
}: {
  texts: SettingsTexts;
  consent: Consent | null;
  onSave: (choice: Choice) => void;
  onClose: () => void;
}) {
  // Bez uložené volby je nepovinná kategorie vypnutá: předem zaškrtnutý souhlas není souhlas.
  const [embeds, setEmbeds] = useState(consent?.embeds ?? false);
  const heading = useRef<HTMLHeadingElement>(null);
  const id = useId();
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);

  return (
    <ConsentShell
      role="dialog"
      aria-modal="false"
      aria-labelledby={id}
      tabIndex={-1}
      onKeyDown={(event) => event.key === 'Escape' && onClose()}
      className="consent-settings"
    >
      <h2 ref={heading} id={id} tabIndex={-1} className="text-[26px] leading-none text-iv">
        {t.settingsTitle}
      </h2>
      <p className="mt-3 mb-5 text-[14px] leading-[1.55] text-dm">{t.settingsNote}</p>
      <Row texts={t.categories.necessary} checked locked />
      <Row texts={t.categories.embeds} checked={embeds} onChange={setEmbeds} />
      <div className="flex flex-col gap-3 border-t border-line pt-5 md:flex-row md:justify-between">
        <button type="button" onClick={() => onSave({ embeds, analytics: false })} className="btn btn-primary cursor-pointer">
          {t.save}
        </button>
        <button type="button" onClick={() => onSave({ embeds: true, analytics: false })} className="btn btn-ghost h-12 cursor-pointer">
          {t.acceptAll}
        </button>
      </div>
    </ConsentShell>
  );
}

function Row({ texts, checked, locked = false, onChange }: { texts: Category; checked: boolean; locked?: boolean; onChange?: (checked: boolean) => void }) {
  const id = useId();
  return (
    <div className="grid grid-cols-[1fr_56px] gap-4 border-t border-line py-4">
      <div>
        <h3 id={id} className="font-sans text-[16px] leading-6 font-semibold text-iv normal-case">
          {texts.title}
        </h3>
        <p id={`${id}-desc`} className="mt-1 text-[14px] leading-[1.5] text-mu">
          {texts.desc}
        </p>
        <p id={`${id}-meta`} className="mt-1.5 text-[13px] leading-5 text-dm">
          {texts.meta}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-disabled={locked || undefined}
        aria-labelledby={id}
        aria-describedby={`${id}-desc ${id}-meta`}
        onClick={() => onChange?.(!checked)}
        className="consent-switch"
      />
    </div>
  );
}
