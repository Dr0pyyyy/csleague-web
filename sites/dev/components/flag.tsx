'use client';

import { useEffect, useRef, useState } from 'react';

type Mode = 'still' | 'canvas' | 'webp';
const STILL_ONLY = '(prefers-reduced-motion: reduce), (max-width: 767px), (max-height: 500px)';

/**
 * Vlajka v hero. Nejdřív statický obrázek, animace až když se dá přehrát.
 * Telefon, reduced motion a šetření dat zůstávají u obrázku a animaci nestahují.
 *
 * Video se NIKDY nevkládá do stránky: hraje v paměti a kreslí se do canvasu, protože Opera
 * a Firefox kreslí přes <video> vlastní tlačítka. Safari hlásí VP9, ale nevykreslí jeho
 * průhlednost, proto dostává animovaný flag.webp.
 */
export function Flag() {
  const box = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<Mode>('still');

  useEffect(() => {
    const media = matchMedia(STILL_ONLY);
    let stop: (() => void) | undefined;
    const update = () => {
      stop?.();
      stop = undefined;
      setMode('still');
      const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
      if (!media.matches && !connection?.saveData && box.current && canvasRef.current) {
        stop = animate(box.current, canvasRef.current, setMode);
      }
    };
    // Animace má přes 6 MB, nesmí brzdit načtení stránky.
    if (document.readyState === 'complete') update();
    else window.addEventListener('load', update, { once: true });
    media.addEventListener('change', update);
    return () => {
      window.removeEventListener('load', update);
      media.removeEventListener('change', update);
      stop?.();
    };
  }, []);

  return (
    <div ref={box} className="hero-flag" data-flag={mode}>
      {/* eslint-disable-next-line @next/next/no-img-element -- optimalizace obrázků je vypnutá, varianty jsou připravené */}
      <img
        src="/assets/img/flag-still.webp"
        srcSet="/assets/img/flag-still-1143.webp 1143w, /assets/img/flag-still.webp 2286w"
        sizes="(max-width: 767px) 185vw, (max-width: 1200px) 95vw, 1143px"
        width={1143}
        height={816}
        alt=""
        fetchPriority="high"
        className="absolute inset-0 size-full max-w-none"
        style={{ visibility: mode === 'still' ? 'visible' : 'hidden' }}
      />
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" hidden={mode !== 'canvas'} />
      {mode === 'webp' && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/assets/video/flag.webp" width={1143} height={816} alt="" className="absolute inset-0 size-full max-w-none" />
      )}
    </div>
  );
}

/** Spustí animaci, dokud je vlajka vidět a karta aktivní. Vrací funkci, která všechno uklidí. */
function animate(box: HTMLElement, canvas: HTMLCanvasElement, setMode: (mode: Mode) => void) {
  const video = document.createElement('video');
  const ctx = canvas.getContext('2d');
  let kind: 'video' | 'webp' =
    /Apple/.test(navigator.vendor) || !ctx || !video.canPlayType('video/webm; codecs="vp9"') ? 'webp' : 'video';
  let webpReady = false;
  let visible = false;
  let stopped = false;
  let pending = false;

  const sync = () => {
    if (stopped) return;
    const active = visible && !document.hidden;
    if (kind === 'webp') setMode(active && webpReady ? 'webp' : 'still');
    else if (active) video.play().catch(() => {});
    else video.pause();
  };

  const switchToWebp = () => {
    if (stopped) return;
    kind = 'webp';
    setMode('still');
    const image = new Image();
    image.onload = () => {
      webpReady = true;
      sync();
    };
    image.src = '/assets/video/flag.webp';
  };

  const draw = () => {
    pending = false;
    if (stopped || kind !== 'video') return;
    if (ctx && video.readyState >= 2) {
      // Kreslí se jen tolik pixelů, kolik je na obrazovce vidět.
      const width = Math.min(video.videoWidth, Math.round(box.clientWidth * devicePixelRatio));
      if (canvas.width !== width) {
        canvas.width = width;
        canvas.height = Math.round((width * video.videoHeight) / video.videoWidth);
      }
      ctx.globalCompositeOperation = 'copy'; // snímek nahradí předchozí i s průhledností
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      setMode('canvas');
    }
    schedule();
  };
  const schedule = () => {
    if (pending || stopped || video.paused) return;
    pending = true;
    if ('requestVideoFrameCallback' in video) video.requestVideoFrameCallback(draw);
    else setTimeout(draw, 50); // animace má 20 snímků za sekundu
  };

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    sync();
  });
  observer.observe(box);
  document.addEventListener('visibilitychange', sync);

  if (kind === 'webp') switchToWebp();
  else {
    video.muted = video.loop = video.playsInline = video.disablePictureInPicture = true;
    video.preload = 'auto';
    video.addEventListener('error', switchToWebp);
    video.addEventListener('playing', schedule);
    video.src = '/assets/video/flag.webm';
  }

  return () => {
    stopped = true;
    observer.disconnect();
    document.removeEventListener('visibilitychange', sync);
    video.pause();
    video.removeEventListener('error', switchToWebp);
    video.removeAttribute('src');
    video.load();
  };
}
