'use client';

const SIZES = {
  normal: 'h-[42px] px-2.5 text-[13px] md:px-5 md:text-[15px]',
  large: 'h-14 grow px-5 text-[20px] md:grow-0 md:px-10 md:text-[24px]',
} as const;

/** Přepínač z tlačítek vedle sebe, vybrané je světlé. */
export function Segmented<Key extends string | number>({ label, options, value, onChange, size = 'normal' }: {
  label: string;
  options: { key: Key; label: string }[];
  value: Key | null;
  onChange: (key: Key) => void;
  size?: keyof typeof SIZES;
}) {
  return (
    <div role="group" aria-label={label} className={`flex max-w-full flex-wrap border border-line2 ${size === 'large' ? 'w-full md:w-fit' : 'w-fit'}`}>
      {options.map((option) => (
        <button
          key={option.key}
          type="button"
          aria-pressed={option.key === value}
          onClick={() => onChange(option.key)}
          className={`btn cursor-pointer border-line2 not-first:border-l ${SIZES[size]} ${option.key === value ? 'bg-cr text-bk' : 'text-mu hover:text-iv'}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
