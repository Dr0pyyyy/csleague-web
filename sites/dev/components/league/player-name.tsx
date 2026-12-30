import type { Player } from '@/lib/league/types';

/** Hráč na webu: herní jméno, pod ním jméno a příjmení a aktuální rank. Stejně u všech hráčů. */
export function PlayerName({ player, className = '' }: { player: Player; className?: string }) {
  return (
    <span className="block min-w-0">
      <span className={`block break-words text-iv ${className}`}>{player.gameName}</span>
      <span className="block font-sans text-[13px] leading-5 font-normal text-mu normal-case">{player.name} · {player.rank}</span>
    </span>
  );
}
