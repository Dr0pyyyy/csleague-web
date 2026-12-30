'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { LiveDot } from './live-dot';
import type { MatchSide } from './match-row';
import { Advancing, LobbyStatus, lobbyAction, type LobbyLabels } from '@/components/riot-preview/lobby-status';
import { useLobby } from '@/lib/riot-preview/test-lobby';
import { Segmented } from './segmented';
import { Tag } from './tag';
import { TeamButton } from './team-panel';

type Row = MatchSide & { score: string; lost: boolean };
export type BracketNode = { id: string; label: string; rows: [Row, Row]; status: string; live: boolean; detail?: { href: string; label: string; text: string }; lobby?: LobbyLabels };
export type BracketRound = { key: string; name: string; format: string; tab: string; nodes: BracketNode[] };
type Texts = Record<'full' | 'part' | 'region' | 'hint' | 'zoomIn' | 'zoomOut', string>;

/* Plátno má pevné rozměry, zoom mění jen měřítko. */
const BOX = { width: 360, height: 88, gap: 90, top: 66, pad: 20 };
const SLOT = 134;
const MAX = 2;
const columnX = (round: number) => BOX.pad + round * (BOX.width + BOX.gap);
const centerY = (round: number, index: number) => BOX.top + SLOT * 2 ** round * (index + 0.5) - 8;
const BOARD = { width: columnX(2) + BOX.width + BOX.pad, height: BOX.top + 4 * SLOT };

/**
 * Pavouk play-off. Záložky jen přiblíží svou část. Jakmile člověk pavoukem pohne nebo změní zoom, má volné
 * ovládání celého pavouka ve stejném přiblížení. Posouvá se běžným rolováním, takže funguje dotyk, myš i klávesnice.
 */
export function Bracket({ rounds, texts: t }: { rounds: BracketRound[]; texts: Texts }) {
  const view = useRef<HTMLDivElement>(null);
  const sizer = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const camera = useRef({ scale: 0, frame: 0, expected: [0, 0], mode: 'full' as 'full' | 'free' | number });
  const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(null);
  const [part, setPart] = useState<'full' | number>('full');
  const [zoomed, setZoomed] = useState({ percent: 100, min: true, max: false });

  const fit = () => Math.min(MAX, view.current!.clientWidth / BOARD.width, view.current!.clientHeight / BOARD.height);

  // Nastaví měřítko a bod pavouka, který má být uprostřed okna.
  const look = useCallback((x: number, y: number, wanted: number) => {
    const node = view.current!;
    const scale = Math.min(MAX, Math.max(fit(), wanted));
    camera.current.scale = scale;
    board.current!.style.transform = `scale(${scale})`;
    sizer.current!.style.width = `${BOARD.width * scale}px`;
    sizer.current!.style.height = `${BOARD.height * scale}px`;
    node.scrollTo({ left: x * scale - node.clientWidth / 2, top: y * scale - node.clientHeight / 2, behavior: 'instant' });
    camera.current.expected = [node.scrollLeft, node.scrollTop];
    setZoomed({ percent: Math.round(scale * 100), min: scale <= fit() + 0.001, max: scale >= MAX });
  }, []);

  // Bod pavouka pod místem (x, y) v okně. Pavouk menší než okno je v něm uprostřed.
  const pointAt = useCallback((x: number, y: number) => {
    const node = view.current!;
    const { scale } = camera.current;
    return [
      (node.scrollLeft + x - Math.max(0, (node.clientWidth - BOARD.width * scale) / 2)) / scale,
      (node.scrollTop + y - Math.max(0, (node.clientHeight - BOARD.height * scale) / 2)) / scale,
    ] as const;
  }, []);

  const release = useCallback(() => {
    cancelAnimationFrame(camera.current.frame);
    camera.current.mode = 'free';
    setPart('full');
  }, []);

  const show = useCallback((next: 'full' | number, animate = true) => {
    const node = view.current!;
    cancelAnimationFrame(camera.current.frame);
    camera.current.mode = next;
    setPart(next);
    if (!node.clientWidth) return;
    let target: [number, number, number];
    if (next === 'full') {
      // Na telefonu by se celý pavouk nedal přečíst, tam začíná větší a zmenší ho tlačítko −.
      target = fit() < 0.5 ? [0, 0, 0.5] : [BOARD.width / 2, BOARD.height / 2, fit()];
    } else {
      const top = next ? centerY(next, 0) - BOX.height / 2 - 56 : 0;
      const bottom = next ? centerY(next, 4 / 2 ** next - 1) + BOX.height / 2 + 56 : BOARD.height;
      target = [columnX(next) + BOX.width / 2, (top + bottom) / 2, Math.min(node.clientWidth / (BOX.width + 2 * BOX.pad), node.clientHeight / (bottom - top))];
    }
    const [x, y, wanted] = target;
    const from = camera.current.scale;
    const goal = Math.min(MAX, Math.max(fit(), wanted));
    if (!animate || !from || matchMedia('(prefers-reduced-motion: reduce)').matches) return look(x, y, goal);
    const [fromX, fromY] = pointAt(node.clientWidth / 2, node.clientHeight / 2);
    const start = performance.now();
    const step = (now: number) => {
      const time = Math.min(1, Math.max(0, now - start) / 450);
      const ease = 1 - (1 - time) ** 3;
      look(fromX + (x - fromX) * ease, fromY + (y - fromY) * ease, from * (goal / from) ** ease);
      if (time < 1) camera.current.frame = requestAnimationFrame(step);
    };
    camera.current.frame = requestAnimationFrame(step);
  }, [look, pointAt]);

  // Zoom člověka: bod pod kurzorem nebo prsty zůstane na místě.
  const zoom = useCallback((next: number, x = view.current!.clientWidth / 2, y = view.current!.clientHeight / 2) => {
    const node = view.current!;
    release();
    const value = Math.min(MAX, Math.max(fit(), next));
    const [pointX, pointY] = pointAt(x, y);
    look(pointX + (node.clientWidth / 2 - x) / value, pointY + (node.clientHeight / 2 - y) / value, value);
  }, [look, pointAt, release]);

  useEffect(() => {
    const node = view.current!;
    const state = camera.current;
    const at = (x: number, y: number) => {
      const box = node.getBoundingClientRect();
      return [x - box.left, y - box.top] as const;
    };
    // Samotné kolečko roluje stránku, zoomuje až s Ctrl (tak se hlásí i gesto na touchpadu).
    const wheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      zoom(state.scale * Math.exp(-Math.max(-60, Math.min(60, event.deltaY)) / 200), ...at(event.clientX, event.clientY));
    };
    let pinch: { spread: number; scale: number } | null = null;
    const spread = ({ touches: [a, b] }: TouchEvent) => Math.hypot(a!.clientX - b!.clientX, a!.clientY - b!.clientY);
    const touch = (event: TouchEvent) => {
      if (event.touches.length !== 2) {
        pinch = null;
        return;
      }
      event.preventDefault();
      if (event.type === 'touchstart' || !pinch) {
        pinch = { spread: spread(event), scale: state.scale };
        return;
      }
      const [a, b] = event.touches;
      zoom((pinch.scale * spread(event)) / pinch.spread, ...at((a!.clientX + b!.clientX) / 2, (a!.clientY + b!.clientY) / 2));
    };
    const scroll = () => {
      if (Math.abs(node.scrollLeft - state.expected[0]!) > 2 || Math.abs(node.scrollTop - state.expected[1]!) > 2) release();
    };
    node.addEventListener('scroll', scroll);
    node.addEventListener('wheel', wheel, { passive: false });
    for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const) node.addEventListener(type, touch, { passive: false });
    // Ohlásí i první zobrazení pavouka, do té doby nemá okno rozměry.
    const resize = new ResizeObserver(() => {
      if (!node.clientWidth) return;
      if (state.mode === 'free') look(...pointAt(node.clientWidth / 2, node.clientHeight / 2), state.scale);
      else show(state.mode, false);
    });
    resize.observe(node);
    return () => {
      cancelAnimationFrame(state.frame);
      resize.disconnect();
      node.removeEventListener('scroll', scroll);
      node.removeEventListener('wheel', wheel);
      for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const) node.removeEventListener(type, touch);
    };
  }, [look, pointAt, release, show, zoom]);

  const keys = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === '+' || event.key === '=') zoom(camera.current.scale * 1.25);
    else if (event.key === '-') zoom(camera.current.scale / 1.25);
    else if (event.key === '0') show('full');
    else return;
    event.preventDefault();
  };
  // Tažení myší. Krátký pohyb zůstane kliknutím na tým nebo zápas.
  const down = (event: PointerEvent<HTMLDivElement>) => {
    const { scrollLeft: left, scrollTop: top } = event.currentTarget;
    drag.current = event.pointerType === 'mouse' && event.button === 0 ? { x: event.clientX, y: event.clientY, left, top, moved: false } : null;
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const from = drag.current;
    if (!from || !event.buttons) return;
    const [dx, dy] = [event.clientX - from.x, event.clientY - from.y];
    if (!from.moved && Math.hypot(dx, dy) < 6) return;
    if (!from.moved) event.currentTarget.setPointerCapture(event.pointerId);
    from.moved = true;
    event.currentTarget.scrollTo({ left: from.left - dx, top: from.top - dy, behavior: 'instant' });
  };

  let lines = '';
  rounds.forEach((round, index) => {
    if (!index) return;
    round.nodes.forEach((_, place) => {
      for (const child of [0, 1]) lines += `M${columnX(index) - BOX.gap} ${centerY(index - 1, place * 2 + child)}h${BOX.gap / 2}V${centerY(index, place)}h${BOX.gap / 2}`;
    });
  });
  const round = 'grid size-11 cursor-pointer place-items-center border border-line2 text-[22px] leading-none text-iv hover:border-iv disabled:cursor-default disabled:border-line disabled:text-dm';

  return (
    <div>
      <div className="flex flex-col gap-4 wide:flex-row wide:items-center wide:justify-between">
        <Segmented
          label={t.part}
          options={[{ key: 'full' as 'full' | number, label: t.full }, ...rounds.map(({ tab }, index) => ({ key: index, label: tab }))]}
          value={part}
          onChange={(key) => show(key)}
        />
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <button type="button" aria-label={t.zoomOut} disabled={zoomed.min} onClick={() => zoom(camera.current.scale / 1.25)} className={round}>−</button>
          <output className="w-14 text-center text-[15px] text-mu">{zoomed.percent} %</output>
          <button type="button" aria-label={t.zoomIn} disabled={zoomed.max} onClick={() => zoom(camera.current.scale * 1.25)} className={round}>+</button>
        </div>
      </div>
      <p className="mt-3 text-[14px] leading-5 text-dm">{t.hint}</p>
      <div
        ref={view}
        role="region"
        aria-label={t.region}
        tabIndex={0}
        data-bracket
        onKeyDown={keys}
        onPointerDown={down}
        onPointerMove={move}
        onClickCapture={(event) => {
          if (!drag.current?.moved) return;
          event.preventDefault();
          event.stopPropagation();
          drag.current = null;
        }}
        onDragStart={(event) => event.preventDefault()}
        className="mt-4 grid h-[clamp(320px,60svh,460px)] cursor-grab touch-pan-x touch-pan-y overflow-auto border border-line select-none active:cursor-grabbing md:h-[clamp(420px,72svh,640px)]"
      >
        <div ref={sizer} className="m-auto overflow-hidden">
          <div ref={board} className="relative origin-top-left" style={{ width: BOARD.width, height: BOARD.height }}>
            <svg aria-hidden="true" width={BOARD.width} height={BOARD.height} className="absolute">
              <path d={lines} fill="none" stroke="var(--color-dm)" strokeWidth="2" />
            </svg>
            {rounds.map((item, index) => (
              <section key={item.key} aria-labelledby={`bracket-${item.key}`}>
                <h2 id={`bracket-${item.key}`} className="absolute top-4 flex items-baseline gap-3 text-[24px] leading-none text-cr" style={{ left: columnX(index) }}>
                  {item.name}
                  <span className="font-sans text-[14px] font-normal text-dm normal-case">{item.format}</span>
                </h2>
                {item.nodes.map((node, place) => (
                  <Node key={node.id} node={node} left={columnX(index)} top={centerY(index, place) - BOX.height / 2} />
                ))}
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Node({ node, left, top }: { node: BracketNode; left: number; top: number }) {
  const lobby = useLobby(!!node.lobby);
  const joining = !!node.lobby && lobby.joining;
  const action = node.lobby && lobbyAction(lobby, node.lobby);
  const lost = (index: number, row: Row) => (node.lobby ? !!lobby.winner && lobby.winner !== (index ? 'b' : 'a') : row.lost);
  return (
    <div role="group" aria-label={node.label} data-node={node.id} className="absolute" style={{ left, top, width: BOX.width }}>
      <div data-joining={joining} className={`bg-bk2 ${joining ? 'border-2 border-or' : `border ${node.live ? 'border-red' : 'border-line2'}`}`} style={{ height: BOX.height }}>
        {node.rows.map((row, index) => (
          <div key={index} className={`flex h-[43px] items-center justify-between gap-3 pr-4 pl-3 ${index ? 'border-t border-line' : ''}`}>
            <Name row={{ ...row, lost: lost(index, row) }} />
            <span className={`font-display text-[24px] leading-none font-black ${lost(index, row) ? 'text-dm' : 'text-iv'}`}>{node.lobby ? lobby.score[index ? 'b' : 'a'] : row.score}</span>
          </div>
        ))}
      </div>
      <p className={`mt-1 flex h-6 items-center justify-between gap-3 text-[14px] whitespace-nowrap ${node.live ? 'text-red-text' : 'text-dm'}`}>
        <span className="flex items-center gap-2">{node.live && <LiveDot />}{node.lobby ? <LobbyStatus texts={node.lobby} /> : node.status}</span>
        {node.detail && <Link href={node.detail.href} aria-label={action ? node.detail.label.replace(node.detail.text, action) : node.detail.label} className="flex h-6 items-center text-iv underline underline-offset-4 hover:text-or">{action || node.detail.text}</Link>}
      </p>
    </div>
  );
}

function Name({ row: { slug, name, tag, from, lost } }: { row: Omit<Row, 'score'> }): ReactNode {
  if (from) return <Advancing a={<Name row={{ ...from.a, lost }} />} b={<Name row={{ ...from.b, lost }} />}><Name row={{ name, lost }} /></Advancing>;
  if (!tag) return <span className="text-[15px] text-dm">{name}</span>;
  return (
    <TeamButton slug={slug} className={`flex h-[42px] items-center gap-2.5 font-display text-[21px] leading-none font-black uppercase ${lost ? 'text-dm' : 'text-iv'}`}>
      <Tag size={28}>{tag}</Tag>
      {name}
    </TeamButton>
  );
}
