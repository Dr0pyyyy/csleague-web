'use client';

import { useEffect } from 'react';

/**
 * Prvek s fokusem nesmí zůstat pod lištou náhledu. Chrome a Firefox to řeší přes scroll-padding,
 * Safari ale prvek, který je v okně, neposune, i když ho lišta zakrývá.
 */
export function FocusGuard() {
  useEffect(() => {
    const onFocus = (event: FocusEvent) => {
      const bar = document.querySelector('.preview-bar');
      const node = event.target as Element;
      if (!bar || bar.contains(node) || node.closest('.site-header') || !node.matches(':focus-visible')) return;
      requestAnimationFrame(() => {
        const hidden = node.getBoundingClientRect().bottom + 8 - bar.getBoundingClientRect().top;
        if (hidden > 0) window.scrollBy({ top: hidden });
      });
    };
    document.addEventListener('focusin', onFocus);
    return () => document.removeEventListener('focusin', onFocus);
  }, []);
  return null;
}
