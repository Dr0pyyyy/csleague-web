'use client';

import { useState, type ReactNode } from 'react';
import { Segmented } from './segmented';

/** Přepínání her jedné série na stránce zápasu. */
export function Games({ label, games, first = 0 }: { first?: number; label: string; games: { label: string; content: ReactNode }[] }) {
  const [shown, setShown] = useState(first);
  return (
    <>
      <div className="mt-10 flex justify-center">
        <Segmented label={label} options={games.map((game, index) => ({ key: index, label: game.label }))} value={shown} onChange={setShown} />
      </div>
      {games.map((game, index) => (
        <section key={index} aria-label={game.label} hidden={index !== shown}>{game.content}</section>
      ))}
    </>
  );
}
