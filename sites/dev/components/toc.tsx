'use client';

import { useEffect, useRef, useState } from 'react';

type Item = { number: string; title: string };

/** Obsah kapitol. Aktivní je ta, která právě prochází horní třetinou okna. */
export function Toc({ items, label }: { items: Item[]; label: string }) {
  const [active, setActive] = useState(items[0]?.number);
  const list = useRef<HTMLOListElement>(null);
  // Kapitola, na kterou se kliklo. Platí, dokud člověk sám neposune stránku: krátké kapitoly
  // na konci se nahoru okna nedostanou.
  const pinned = useRef<string | null>(null);

  useEffect(() => {
    const pin = () => {
      // Kotva bodu (#3-2) i slovní kotva (#cookies) patří do své kapitoly.
      const number = document.getElementById(window.location.hash.slice(1))?.closest('section')?.id ?? '';
      if (!items.some((item) => item.number === number)) return;
      pinned.current = number;
      setActive(number);
    };
    const unpin = () => {
      pinned.current = null;
    };
    let inBand: string | undefined;
    let endVisible = false;
    const update = () => {
      const next = pinned.current ?? (endVisible ? items.at(-1)?.number : inBand);
      if (next) setActive(next);
    };
    const chapters = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) inBand = entry.target.id;
        update();
      },
      { rootMargin: '-30% 0px -69% 0px' },
    );
    const end = new IntersectionObserver(([entry]) => {
      endVisible = entry?.isIntersecting ?? false;
      update();
    });
    for (const { number } of items) {
      const section = document.getElementById(number);
      if (section) chapters.observe(section);
    }
    const footer = document.querySelector('footer');
    if (footer) end.observe(footer);
    pin();
    window.addEventListener('hashchange', pin);
    const events = ['wheel', 'touchmove', 'keydown'] as const;
    for (const event of events) window.addEventListener(event, unpin, { passive: true });
    return () => {
      chapters.disconnect();
      end.disconnect();
      window.removeEventListener('hashchange', pin);
      for (const event of events) window.removeEventListener(event, unpin);
    };
  }, [items]);

  // Ve vodorovném seznamu drží aktivní kapitolu v záběru. Když v něm někdo chodí klávesnicí, nehýbe jím.
  useEffect(() => {
    const box = list.current;
    const link = box?.querySelector<HTMLElement>('[aria-current]');
    if (box && link && box.scrollWidth > box.clientWidth && !box.matches(':focus-within')) {
      box.scrollLeft = link.offsetLeft - box.offsetLeft - parseFloat(getComputedStyle(box).paddingLeft);
    }
    // Na počítači se dlouhý obsah v nízkém okně posouvá svisle, sám ve svém sloupci.
    const column = box?.closest('aside');
    if (column && link && column.scrollHeight > column.clientHeight && !column.matches(':focus-within')) {
      const [outer, inner] = [column.getBoundingClientRect(), link.getBoundingClientRect()];
      column.scrollTop += inner.top - outer.top - outer.height / 2;
    }
  }, [active]);

  // Odkaz s fokusem musí být v seznamu vidět celý. Prohlížeče ho samy posunou jen zčásti, Safari někdy vůbec.
  const reveal = (link: HTMLElement) => {
    const box = list.current;
    if (!box || box.scrollWidth <= box.clientWidth) return;
    const gap = parseFloat(getComputedStyle(box).paddingLeft);
    const outer = box.getBoundingClientRect();
    const inner = link.getBoundingClientRect();
    if (inner.left < outer.left + gap) box.scrollLeft += inner.left - outer.left - gap;
    else if (inner.right > outer.right - gap) box.scrollLeft += inner.right - outer.right + gap;
  };

  return (
    <nav aria-label={label} className="sticky top-[74px] z-[5] -mx-5 bg-bk md:-mx-8 wide:static wide:mx-0">
      <p className="mb-[7px] hidden text-[14px] leading-[22px] text-dm wide:block">{label}</p>
      <ol ref={list} onFocus={(event) => reveal(event.target)} className="toc-scroll flex gap-6 overflow-x-auto px-5 text-[15px] leading-6 md:px-8 wide:block wide:overflow-visible wide:px-0">
        {items.map(({ number, title }) => {
          const current = number === active;
          return (
            <li key={number} className="shrink-0">
              {/* Obyčejná kotva: prohlížeč sám posune stránku i fokus. */}
              <a
                href={`#${number}`}
                aria-current={current ? 'true' : undefined}
                onClick={() => {
                  pinned.current = number;
                  setActive(number);
                }}
                className={`link flex gap-2 py-4 -outline-offset-2 wide:gap-0 wide:py-1.5 ${current ? 'text-iv' : 'text-mu'}`}
              >
                <span className={`shrink-0 wide:w-[38px] ${current ? 'text-or' : 'text-dm'}`}>{number}</span>
                {title}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
