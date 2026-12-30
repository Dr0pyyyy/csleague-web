'use client';

import { useState, useSyncExternalStore, type ReactNode } from 'react';
import { Segmented } from './segmented';

const onHash = (change: () => void) => {
  window.addEventListener('hashchange', change);
  return () => window.removeEventListener('hashchange', change);
};

/** Swiss a play-off na jedné stránce. Vybraná část je i v adrese, takže návrat ze zápasu otevře tu samou. */
export function Stages({ label, stages }: { label: string; stages: { id: string; label: string; content: ReactNode }[] }) {
  const hash = useSyncExternalStore(onHash, () => window.location.hash.slice(1), () => '');
  const [picked, setPicked] = useState<string | null>(null);
  const shown = picked ?? stages.find(({ id }) => id === hash)?.id ?? stages[0]!.id;
  return (
    <>
      <Segmented
        size="large"
        label={label}
        options={stages.map(({ id, label: name }) => ({ key: id, label: name }))}
        value={shown}
        onChange={(id) => {
          setPicked(id);
          window.history.replaceState(window.history.state, '', `#${id}`);
        }}
      />
      {stages.map(({ id, label: name, content }) => (
        <section key={id} id={id} aria-label={name} hidden={id !== shown} className="mt-10">
          {content}
        </section>
      ))}
    </>
  );
}
