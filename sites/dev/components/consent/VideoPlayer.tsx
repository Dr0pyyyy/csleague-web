'use client';

import { useRef } from 'react';
import { playerUrl, watchUrl, type Video } from '@/lib/video';
import { useConsent } from './ConsentProvider';

/** <iframe> vznikne jen v prohlížeči a jen se souhlasem. V HTML ze serveru nikdy není, ani s loading="lazy". */
export function VideoPlayer({ video, title, texts: t }: { video: Video; title: string; texts: Record<'blockedText' | 'load' | 'open', string> }) {
  const { consent, setConsent } = useConsent();
  const loaded = useRef(false);

  if (consent?.embeds) {
    return (
      <iframe
        // Po kliknutí na „Načíst přehrávač“ tlačítko zmizí, fokus proto přejde na přehrávač.
        ref={(node) => {
          if (node && loaded.current) node.focus();
          loaded.current = false;
        }}
        src={playerUrl(video, window.location.hostname)}
        title={title}
        allow="fullscreen; picture-in-picture; encrypted-media"
        className="aspect-video w-full border border-line2 bg-field"
      />
    );
  }
  return (
    <div data-video-blocked className="relative isolate grid min-h-[236px] content-center gap-4 border border-line2 bg-field p-5 md:aspect-video">
      {video.poster && (
        // Ztmavení drží kontrast textu nad jakýmkoli obrázkem.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={video.poster} alt="" className="absolute inset-0 -z-10 size-full object-cover opacity-20" />
      )}
      <p className="text-[15px] leading-[1.55] text-iv">{t.blockedText}</p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          type="button"
          onClick={() => {
            loaded.current = true;
            setConsent({ embeds: true, analytics: consent?.analytics ?? false });
          }}
          className="btn btn-primary cursor-pointer"
        >
          {t.load}
        </button>
        <a href={watchUrl(video)} target="_blank" rel="noopener noreferrer" className="link text-[15px] text-mu underline underline-offset-4">
          {t.open}
        </a>
      </div>
    </div>
  );
}
