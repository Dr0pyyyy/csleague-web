import type { ComponentProps, ReactNode } from 'react';

type Shell = { id: string; label: string; required?: boolean; requiredLabel?: string; hint?: string; className?: string };

/** Popisek nad políčkem, oranžová hvězdička u povinných, nápověda pod ním. */
function Shell({ id, label, required, requiredLabel, hint, className, children }: Shell & { children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[14px] leading-6 font-medium text-iv">
        {label}
        {required && (
          <>
            {' '}
            <span aria-hidden="true" className="text-or">*</span>
            <span className="sr-only">({requiredLabel})</span>
          </>
        )}
      </label>
      {children}
      {hint && <p id={`${id}-hint`} className="hint mt-2">{hint}</p>}
    </div>
  );
}

export function TextField({ id, label, requiredLabel, hint, className, ...input }: Shell & Omit<ComponentProps<'input'>, 'id' | 'className'>) {
  return (
    <Shell {...{ id, label, requiredLabel, hint, className }} required={input.required}>
      <input id={id} type="text" {...input} aria-describedby={hint ? `${id}-hint` : undefined} className="field" />
    </Shell>
  );
}

export function SelectField({
  id, label, requiredLabel, hint, className, options, ...select
}: Shell & { options: { value: string; label: string }[] } & Omit<ComponentProps<'select'>, 'id' | 'className'>) {
  return (
    <Shell {...{ id, label, requiredLabel, hint, className }} required={select.required}>
      <div className="relative">
        <select id={id} {...select} aria-describedby={hint ? `${id}-hint` : undefined} className="field cursor-pointer appearance-none pr-10">
          {options.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
        <svg viewBox="0 0 12 8" aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3.5 h-2 w-3 -translate-y-1/2 text-mu">
          <path d="m1 1 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </div>
    </Shell>
  );
}

export function CheckField({ id, label, hint, ...input }: { id: string; label: ReactNode; hint?: ReactNode } & Omit<ComponentProps<'input'>, 'id' | 'className'>) {
  return (
    <div className="flex gap-3.5">
      <span className="relative mt-0.5 size-[22px] shrink-0">
        <input
          id={id}
          type="checkbox"
          {...input}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className="peer size-full cursor-pointer appearance-none border border-line2 bg-bk checked:border-or checked:bg-or"
        />
        <svg viewBox="0 0 22 22" aria-hidden="true" className="pointer-events-none absolute inset-0 hidden text-bk peer-checked:block">
          <path d="m6 11 4 4 6-7" fill="none" stroke="currentColor" strokeWidth="2.5" />
        </svg>
      </span>
      <div>
        <label htmlFor={id} className="block cursor-pointer text-[16px] leading-[26px] text-iv">{label}</label>
        {hint && <p id={`${id}-hint`} className="hint text-[14px] leading-5">{hint}</p>}
      </div>
    </div>
  );
}
