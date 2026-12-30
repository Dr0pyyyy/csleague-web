'use client';

import { useEffect, useState } from 'react';

const EVENT = 'csl:toast';

/** Krátká zpráva dole na obrazovce; přečte ji i čtečka. */
export function toast(message: string) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: message }));
}

export function Toaster() {
  const [message, setMessage] = useState<string | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const show = (event: Event) => {
      clearTimeout(timer);
      setMessage((event as CustomEvent<string>).detail);
      timer = setTimeout(() => setMessage(null), 6000);
    };
    window.addEventListener(EVENT, show);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(EVENT, show);
    };
  }, []);
  return (
    <div role="status" className="pointer-events-none absolute inset-x-0 bottom-full flex justify-center px-5 pb-3">
      {message && (
        <p data-toast className="max-w-[560px] border border-or bg-bk2 px-5 py-3 text-center text-[15px] leading-[22px] text-iv">
          {message}
        </p>
      )}
    </div>
  );
}
