'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Games } from '@/components/league/games';
import { Tag } from '@/components/league/tag';
import { confirmReady, finishGame, joinLobby, loseResult, resetLobby, resultArrived, startCheck, startGame, useLobby } from '@/lib/riot-preview/test-lobby';
import { testSignIn } from '@/lib/riot-preview/test-session';
import { toast } from './toast';

type Texts = Record<
  | 'openTitle' | 'openLabel' | 'openText' | 'join' | 'insideTitle' | 'insideText'
  | 'readyTitle' | 'readyLabel' | 'readyText' | 'ready' | 'confirmedText' | 'failedTitle' | 'failedText'
  | 'startTitle' | 'startText' | 'start' | 'codeTitle' | 'codeText' | 'codeNote' | 'codeHidden' | 'show' | 'hide' | 'copy' | 'copied' | 'copyFailed'
  | 'liveTitle' | 'liveText' | 'againTitle' | 'againText' | 'again' | 'overTitle' | 'overText' | 'nextMatch' | 'showBracket'
  | 'loadingTitle' | 'loadingText' | 'missingTitle' | 'missingText' | 'upload' | 'wonGame' | 'breakLabel' | 'breakText'
  | 'outsider' | 'tryIt' | 'you' | 'stateIn' | 'stateOut' | 'stateReady' | 'stateNotReady' | 'stateCode'
  | 'test' | 'testText' | 'testSkip' | 'testDrop' | 'testRepeat' | 'testEnd' | 'testWin' | 'testMissing' | 'testArrived' | 'testReset',
  string
>;
type Result = { label: string; content: ReactNode };
export type LobbySide = { name: string; tag: string; players: { role: string; name: ReactNode }[] };

/** Lobby přímo na stránce zápasu: vstup, ready check, kód každé hry a návrat do rozehraného zápasu. */
export function Lobby({ texts: t, code, sides, results, gamesLabel, next, bracket, noAction }: {
  texts: Texts;
  code: string;
  sides: { a: LobbySide; b: LobbySide };
  /** Výsledek každé hry pro výhru jednoho i druhého týmu. */
  results: { a: Result; b: Result }[];
  gamesLabel: string;
  next?: string;
  bracket: string;
  noAction: string;
}) {
  const lobby = useLobby();
  const { phase, seat, joined, confirmed, game, wins } = lobby;
  // Kód vidí hráč, který hru spustil nebo se vrátil. Po obnovení nebo opuštění stránky se vrací tlačítkem.
  const [inside, setInside] = useState('');
  const back = inside === `${seat}-${game}`;
  const title = useRef<HTMLHeadingElement>(null);
  const moveFocus = useRef(false);
  const view = `${phase}-${game}-${joined}-${confirmed}-${back}-${seat}`;
  useEffect(() => {
    if (moveFocus.current) title.current?.focus();
    moveFocus.current = false;
  }, [view]);

  const number = (text: string) => text.replace('#', `${game}`);
  // Stisknuté tlačítko většinou zmizí, fokus proto přejde na nový nadpis.
  const act = (action: () => void) => () => {
    moveFocus.current = true;
    action();
  };
  const button = (label: string, action: () => void) => (
    <button type="button" className="btn btn-primary mt-6 h-[52px] cursor-pointer px-5 text-[17px] md:px-10 md:text-[19px]" onClick={act(action)}>{label}</button>
  );
  const enter = () => setInside(`${seat}-${game}`);
  const timer = (label: string) => (
    <p className="mt-4">
      <span role="timer" aria-live="off" data-timer className="block font-display text-[84px] leading-none font-black text-or tabular-nums md:text-[120px]">{lobby.time}</span>
      <span className="mt-1 block text-[14px] text-mu">{label}</span>
    </p>
  );

  let heading = '';
  let body = null;
  if (phase === 'open') {
    heading = joined ? t.insideTitle : t.openTitle;
    body = <>{timer(t.openLabel)}<Text>{joined ? t.insideText : t.openText}</Text>{seat && !joined && button(t.join, () => joinLobby(seat))}</>;
  } else if (phase === 'ready') {
    heading = t.readyTitle;
    body = <>{timer(t.readyLabel)}<Text>{confirmed ? t.confirmedText : t.readyText}</Text>{seat && !confirmed && button(joined ? t.ready : t.join, () => (joined ? confirmReady(seat) : joinLobby(seat)))}</>;
  } else if (phase === 'failed') {
    heading = t.failedTitle;
    body = <Text>{t.failedText}</Text>;
  } else if (phase === 'start') {
    heading = number(t.startTitle);
    body = <><Text>{t.startText}</Text>{seat && button(number(t.start), () => { startGame(); enter(); })}</>;
  } else if (phase === 'live' && seat && back) {
    heading = number(t.codeTitle);
    body = <Code key={game} texts={t} value={`${code}-G${game}`} />;
  } else if (phase === 'live') {
    heading = number(seat ? t.againTitle : t.liveTitle);
    body = <><Text>{seat ? t.againText : t.liveText}</Text>{seat && button(t.again, enter)}</>;
  } else if (phase === 'loading') {
    heading = number(t.loadingTitle);
    body = <Text>{t.loadingText}</Text>;
  } else if (phase === 'missing') {
    heading = number(t.missingTitle);
    body = <><Text>{t.missingText}</Text>{seat && button(t.upload, () => toast(noAction))}</>;
  } else if (phase === 'break') {
    heading = t.wonGame.replace('$', sides[wins.at(-1)!].name).replace('#', `${wins.length}`);
    body = <>{timer(number(t.breakLabel))}<Text>{t.breakText}</Text>{seat && !joined && button(t.join, () => joinLobby(seat))}</>;
  } else {
    heading = t.overTitle.replace('#', sides[wins.at(-1)!].name);
    body = (
      <>
        <Text>{t.overText}</Text>
        {next && <p className="mt-4 text-[16px] leading-6 text-iv">{t.nextMatch}: {next}</p>}
        <Link href={bracket} className="btn btn-primary mt-6 h-[52px] px-10 text-[19px]">{t.showBracket}</Link>
      </>
    );
  }

  const stateOf = (slot: string) => {
    if (phase === 'break') return slot !== seat || joined ? [t.stateIn, true] as const : [t.stateOut, false] as const;
    if (phase === 'open') return lobby.present(slot) ? [t.stateIn, true] as const : [t.stateOut, false] as const;
    if (phase === 'ready' || phase === 'failed') return lobby.ready(slot) ? [t.stateReady, true] as const : [t.stateNotReady, false] as const;
    if (phase === 'live') return [t.stateCode, true] as const;
    return phase === 'start' ? [t.stateReady, true] as const : ['', false] as const;
  };
  const small = 'btn btn-ghost btn-small cursor-pointer';

  return (
    <>
    <section aria-labelledby="lobby" data-lobby={phase} data-joining={lobby.joining} className={`border-2 bg-bk2 ${lobby.joining ? 'border-or' : 'border-line2'}`}>
      <div className="px-5 py-9 text-center md:px-10 md:py-12">
        <h2 id="lobby" ref={title} tabIndex={-1} className="h2 outline-none">{heading}</h2>
        <p role="status" className="sr-only">{heading}</p>
        {body}
        {!seat && (phase === 'open' || phase === 'break' || phase === 'ready') && (
          <>
            <p className="mx-auto mt-6 max-w-[520px] text-[14px] leading-[21px] text-dm">{t.outsider}</p>
            <button type="button" className="btn btn-ghost mt-4 cursor-pointer" onClick={act(() => testSignIn('riot', 'TEST'))}>{t.tryIt}</button>
          </>
        )}
      </div>

      {phase !== 'over' && <div className="grid gap-x-12 gap-y-8 border-t border-line px-5 py-7 md:grid-cols-2 md:px-10">
        {(['a', 'b'] as const).map((side) => (
          <div key={side}>
            <h3 className="flex items-center gap-3 text-[22px] leading-none text-iv"><Tag size={36}>{sides[side].tag}</Tag>{sides[side].name}</h3>
            <ul className="mt-3 border-t border-line">
              {sides[side].players.map(({ role, name }, index) => {
                const slot = `${side}${index}`;
                const [label, good] = stateOf(slot);
                return (
                  <li key={slot} data-slot={slot} className="grid grid-cols-[62px_1fr_auto] items-center gap-3 border-b border-line py-2.5 text-[15px] leading-6">
                    <span className="text-[13px] text-dm">{role}</span>
                    <span className="flex min-w-0 items-start gap-2">
                      {name}
                      {slot === seat && <span className="shrink-0 text-[13px] text-or">{t.you}</span>}
                    </span>
                    <span className={`text-right text-[14px] ${good ? 'text-ok' : 'text-dm'}`}>{label}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>}

      {seat && (
        <div role="group" aria-label={t.test} className="border-t border-dashed border-line2 px-5 py-6 md:px-10">
          <p className="text-[14px] leading-[21px] text-dm">{t.testText}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(phase === 'open' || phase === 'break') && joined && <button type="button" className={small} onClick={act(startCheck)}>{t.testSkip}</button>}
            {phase === 'failed' && <button type="button" className={small} onClick={act(() => { joinLobby(seat); startCheck(); })}>{t.testRepeat}</button>}
            {phase === 'live' && back && <button type="button" className={small} onClick={act(() => setInside(''))}>{t.testDrop}</button>}
            {phase === 'live' && game === 1 && <button type="button" className={small} onClick={act(() => finishGame('a'))}>{t.testEnd.replace('$', sides.a.name)}</button>}
            {phase === 'live' && game > 1 && (['a', 'b'] as const).map((side) => (
              <button key={side} type="button" className={small} onClick={act(() => finishGame(side))}>{number(t.testWin).replace('$', sides[side].name)}</button>
            ))}
            {phase === 'loading' && <button type="button" className={small} onClick={act(loseResult)}>{t.testMissing}</button>}
            {phase === 'missing' && <button type="button" className={small} onClick={act(resultArrived)}>{t.testArrived}</button>}
            <button type="button" className={small} onClick={act(() => { setInside(''); resetLobby(); })}>{t.testReset}</button>
          </div>
        </div>
      )}
    </section>
    {wins.length > 0 && (
      <div data-results>
        <Games key={wins.length} label={gamesLabel} first={wins.length - 1} games={wins.map((won, index) => results[index]![won])} />
      </div>
    )}
    </>
  );
}

function Text({ children }: { children: string }) {
  return <p className="mx-auto mt-4 max-w-[560px] text-[16px] leading-6 text-mu">{children}</p>;
}

/** Kód je zakrytý, dokud ho hráč sám neukáže (stream, sdílená obrazovka). Zkopírovat jde i zakrytý. */
function Code({ texts: t, value }: { texts: Texts; value: string }) {
  const [shown, setShown] = useState(false);
  return (
    <>
      <p data-code className="mx-auto mt-6 max-w-[620px] border border-line2 bg-field px-4 py-5 font-[ui-monospace,Menlo,Consolas,monospace] text-[17px] break-all text-iv md:text-[24px]">
        {shown ? value : <><span aria-hidden="true">{value.replace(/[^-]/g, '*')}</span><span className="sr-only">{t.codeHidden}</span></>}
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          className="btn btn-primary cursor-pointer"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(value);
              toast(t.copied);
            } catch {
              setShown(true);
              toast(t.copyFailed);
            }
          }}
        >
          {t.copy}
        </button>
        <button type="button" className="btn btn-ghost cursor-pointer" onClick={() => setShown(!shown)}>{shown ? t.hide : t.show}</button>
      </div>
      <Text>{t.codeText}</Text>
      <p className="mx-auto mt-3 max-w-[560px] text-[14px] leading-[21px] text-dm">{t.codeNote}</p>
    </>
  );
}
