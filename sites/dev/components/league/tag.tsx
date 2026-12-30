const SIZES = {
  28: 'h-7 w-7 text-[11px]',
  36: 'h-9 w-9 text-[13px]',
  40: 'h-10 w-10 text-[15px]',
  64: 'h-14 w-14 text-[22px] md:h-16 md:w-16 md:text-[26px]',
  72: 'h-14 w-14 text-[22px] md:h-[72px] md:w-[72px] md:text-[28px]',
} as const;

/** Zkosený čtverec se zkratkou týmu. Název stojí vždy vedle, proto je pro čtečky skrytý. */
export function Tag({ children, size = 36 }: { children: string; size?: keyof typeof SIZES }) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center bg-[#1e1814] font-display leading-none font-black text-iv [clip-path:polygon(14%_0,100%_0,86%_100%,0_100%)] ${SIZES[size]}`}
    >
      {children}
    </span>
  );
}

/** Testovací logo Nexus Ninjas podle návrhu. Ostatní týmy mají tag na jednobarevném podkladu. */
export function TeamLogo({ tag, hasLogo, className }: { tag: string; hasLogo?: boolean; className: string }) {
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center border border-line bg-field ${className}`}>
      {hasLogo ? (
        <svg viewBox="-81 -81 162 162" className="size-full">
          {[0, 90, 180, 270].map((angle) => (
            <path key={angle} transform={`rotate(${angle})`} d="M-17-40 3-56 10-4-6 4Z" fill="var(--color-cr)" />
          ))}
          <path d="M0-7 7 0 0 7-7 0Z" fill="var(--color-or)" />
        </svg>
      ) : (
        <span className="font-display text-[40px] font-black text-cr">{tag}</span>
      )}
    </span>
  );
}
