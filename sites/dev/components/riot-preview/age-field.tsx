'use client';

import { useState, type ReactNode } from 'react';

/** Věková skupina. Rozhoduje jen o tom, jestli se ukáže prohlášení o souhlasu zákonného zástupce. */
export function AgeField({ id, texts, guardian }: { id: string; texts: Record<'age' | 'age15' | 'age18' | 'hint', string>; guardian: ReactNode }) {
  const [age, setAge] = useState<'15' | '18' | null>(null);
  return (
    <>
      <fieldset aria-describedby={`${id}-hint`}>
        <legend className="text-[14px] leading-6 font-medium text-iv">{texts.age} <span aria-hidden="true" className="text-or">*</span></legend>
        <div className="mt-1.5 flex flex-wrap gap-x-8 gap-y-2">
          {(['15', '18'] as const).map((value) => (
            <label key={value} className="flex cursor-pointer items-center gap-3 text-[16px] leading-[26px] text-iv">
              {/* Bez `name`, aby se věk ani bez JavaScriptu nedostal do adresy. */}
              <input
                type="radio"
                id={`${id}-${value}`}
                checked={age === value}
                required={!age}
                onChange={() => setAge(value)}
                className="size-[22px] shrink-0 cursor-pointer appearance-none rounded-full border border-line2 bg-bk checked:border-[7px] checked:border-or"
              />
              {texts[`age${value}`]}
            </label>
          ))}
        </div>
        <p id={`${id}-hint`} className="hint mt-2">{texts.hint}</p>
      </fieldset>
      {age === '15' && guardian}
    </>
  );
}
