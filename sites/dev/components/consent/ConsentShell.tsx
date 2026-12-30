'use client';

import { useEffect, useRef, type ComponentProps } from 'react';

/** Společný rám lišty a panelu. Stránka pod ním zůstává ovladatelná a dole dostane místo, aby šla celá přečíst. */
export function ConsentShell({ className = '', ...props }: ComponentProps<'section'>) {
  const shell = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = shell.current!;
    const root = document.documentElement;
    const observer = new ResizeObserver(() => root.style.setProperty('--consent-height', `${Math.ceil(node.getBoundingClientRect().height)}px`));
    observer.observe(node);
    // Prvek, na který člověk dojde klávesnicí, nesmí zůstat schovaný pod lištou.
    const onFocus = ({ target }: FocusEvent) => {
      const element = target as Element;
      if (node.contains(element) || element.closest('.site-header, dialog') || !element.matches(':focus-visible')) return;
      requestAnimationFrame(() => {
        const [box, bar] = [element.getBoundingClientRect(), node.getBoundingClientRect()];
        if (box.bottom + 8 > bar.top && box.left < bar.right && box.right > bar.left) window.scrollBy({ top: box.bottom + 8 - bar.top });
      });
    };
    document.addEventListener('focusin', onFocus);
    return () => {
      observer.disconnect();
      document.removeEventListener('focusin', onFocus);
      root.style.removeProperty('--consent-height');
    };
  }, []);

  return <section ref={shell} {...props} className={`consent ${className}`} />;
}
