export type Video = {
  provider: 'twitch' | 'youtube';
  id: string;
  /** Náhled z našeho serveru (public/assets), nikdy z Twitche ani YouTube. */
  poster?: string;
};

/** Přesné domény přehrávačů. Jen tyhle povoluje frame-src v next.config.ts. */
export const PLAYER_ORIGINS = { twitch: 'https://player.twitch.tv', youtube: 'https://www.youtube-nocookie.com' } as const;

/** Adresa do iframe. Twitch se přehraje jen na doméně z parametru parent, proto je to doména otevřené stránky. */
export function playerUrl({ provider, id }: Video, parent: string): string {
  if (provider === 'youtube') return `${PLAYER_ORIGINS.youtube}/embed/${encodeURIComponent(id)}`;
  return `${PLAYER_ORIGINS.twitch}/?${new URLSearchParams({ video: id, parent, autoplay: 'false' })}`;
}

export const watchUrl = ({ provider, id }: Video) =>
  provider === 'youtube' ? `https://www.youtube.com/watch?v=${encodeURIComponent(id)}` : `https://www.twitch.tv/videos/${encodeURIComponent(id)}`;
