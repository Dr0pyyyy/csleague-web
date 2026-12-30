'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { TextField } from '@/components/form/field';
import { localePath } from '@/i18n/paths';
import type { Locale } from '@/i18n/routing';
import { TEST_NAME, TEST_RIOT_ID, testSignIn, testSignOut, useTestSession } from '@/lib/riot-preview/test-session';

type Mode = 'login' | 'signup';
type Texts = Record<
  'open' | 'login' | 'signup' | 'loginText' | 'signupText' | 'mode' | 'email' | 'emailHint' | 'emailButton' | 'or' | 'discord' | 'riot' | 'riotNote' | 'preview' | 'noAction' | 'close'
  | 'testLabel' | 'testHint' | 'testButton' | 'testWrong' | 'account' | 'accountOpen' | 'accountText' | 'riotAccount' | 'team' | 'noTeam' | 'state' | 'draft' | 'submitted' | 'register' | 'resume' | 'review' | 'signOut',
  string
>;

/** Přihlášení a založení účtu v okně nad stránkou. V náhledu funguje jen zkušební účet (lib/riot-preview/test-session.ts) a nic se neodesílá. */
export function LoginDialog({ texts: t, locale, compact = false }: { texts: Texts; locale: Locale; compact?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<Mode>('login');
  const [message, setMessage] = useState('');
  const [testing, setTesting] = useState(false);
  const session = useTestSession();
  const main = useRef<HTMLAnchorElement>(null);
  const signedIn = Boolean(session);
  // Po přihlášení formulář zmizí, fokus proto přejde na další krok. Druhé okno (v menu na mobilu) je zavřené.
  useEffect(() => {
    if (signedIn && dialog.current?.open) main.current?.focus();
  }, [signedIn]);
  const id = useId();
  const provider = 'flex h-[52px] w-full cursor-pointer items-center justify-center gap-3 text-[16px] font-semibold text-white transition-opacity duration-150 hover:opacity-90';

  const answer = () => setMessage(t.noAction);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    answer();
  };

  const signIn = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = event.currentTarget.querySelector('input')!.value;
    setMessage(testSignIn(name) ? '' : t.testWrong);
  };
  const teamName = String(session?.draft['team-name'] || '');
  const teamTag = String(session?.draft['team-tag'] || '');
  const label = session ? t.accountOpen : t.open;

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={label}
        onClick={() => {
          setMessage('');
          setTesting(false);
          dialog.current?.showModal();
        }}
        className={`btn btn-ghost cursor-pointer ${compact ? 'h-10 px-2.5 xl:px-4' : ''}`}
      >
        {compact && (
          <svg viewBox="0 0 20 20" aria-hidden="true" className="size-4.5 xl:hidden">
            <path d="M10 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8c.6-4 3.6-6 7.5-6s6.9 2 7.5 6" fill="none" stroke="currentColor" strokeWidth="1.8" />
          </svg>
        )}
        <span className={compact ? 'hidden xl:inline' : ''}>{session ? TEST_NAME : t.open}</span>
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={`${id}-title`}
        onClick={(event) => event.target === dialog.current && dialog.current.close()}
        className="login-dialog m-auto max-h-[calc(100dvh-32px)] w-[min(440px,calc(100vw-32px))] overflow-y-auto border border-line2 bg-bk2 text-cr"
      >
        <div className="p-6 md:p-8">
          <div className="flex items-start justify-between gap-4">
            <h2 id={`${id}-title`} className="text-[32px] leading-none text-cr">{session ? t.account : t[mode]}</h2>
            <button type="button" aria-label={t.close} onClick={() => dialog.current?.close()} className="-mt-3 -mr-3 grid size-12 shrink-0 cursor-pointer place-items-center text-iv">
              <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true"><path d="M4 4l16 16M20 4L4 20" stroke="currentColor" strokeWidth="2" /></svg>
            </button>
          </div>

          {session ? (
            <>
              <p className="mt-4 text-[15px] leading-[22px] text-mu">{t.accountText}</p>
              <dl className="mt-5 border-t border-line">
                {[
                  [t.riotAccount, TEST_RIOT_ID],
                  [t.team, teamName ? `${teamName}${teamTag && ` [${teamTag}]`}` : t.noTeam],
                  ...(teamName ? [[t.state, session.submitted ? t.submitted : t.draft]] : []),
                ].map(([term, value]) => (
                  <div key={term} className="flex justify-between gap-5 border-b border-line py-3 text-[15px] leading-6">
                    <dt className="shrink-0 text-dm">{term}</dt>
                    <dd className="min-w-0 text-right font-semibold break-words text-iv">{value}</dd>
                  </div>
                ))}
              </dl>
              <Link ref={main} href={localePath('/prihlaska', locale)} onClick={() => dialog.current?.close()} className="btn btn-primary mt-6 h-[52px] w-full">
                {session.submitted ? t.review : teamName ? t.resume : t.register}
              </Link>
              <button type="button" onClick={testSignOut} className="btn btn-ghost mt-3 h-12 w-full cursor-pointer">{t.signOut}</button>
            </>
          ) : (
          <>
          <div role="group" aria-label={t.mode} className="mt-5 grid grid-cols-2 border-b border-line">
            {(['login', 'signup'] as const).map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={mode === item}
                onClick={() => {
                  setMode(item);
                  setMessage('');
                }}
                className={`-mb-px min-h-11 cursor-pointer border-b-2 text-[15px] font-semibold ${mode === item ? 'border-or text-iv' : 'link border-transparent text-mu'}`}
              >
                {t[item]}
              </button>
            ))}
          </div>
          <p className="mt-4 text-[15px] leading-[22px] text-mu">{t[`${mode}Text`]}</p>

          <div className="mt-5 grid gap-3">
            <button type="button" className={`${provider} bg-riot`} aria-expanded={testing} onClick={() => {
              setMessage('');
              setTesting(!testing);
            }}>
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5.5"><path fill="currentColor" d="M13.458.86 0 7.093l3.353 12.761 2.552-.313-.701-8.024.838-.373 1.447 8.202 4.361-.535-.775-8.857.83-.37 1.591 9.025 4.412-.542-.849-9.708.84-.374 1.74 9.87L24 17.318V3.5Zm.316 19.356.222 1.256L24 23.14v-4.18l-10.22 1.256Z" /></svg>
              {t.riot}
            </button>
            {testing && (
              <form onSubmit={signIn} className="border border-line2 p-4">
                <TextField id={`${id}-test`} label={t.testLabel} hint={t.testHint} autoComplete="off" autoCapitalize="characters" spellCheck={false} autoFocus required />
                <button type="submit" className="btn btn-primary mt-4 h-12 w-full cursor-pointer">{t.testButton}</button>
                {message === t.testWrong && <p role="alert" className="mt-3 text-[15px] leading-[22px] text-iv">{message}</p>}
              </form>
            )}
            <button type="button" className={`${provider} bg-discord`} onClick={answer}>
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5.5"><path fill="currentColor" d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z" /></svg>
              {t.discord}
            </button>
          </div>
          <p className="hint mt-3">{t.riotNote}</p>

          <p className="my-5 flex items-center gap-3 text-[14px] text-dm before:h-px before:grow before:bg-line2 after:h-px after:grow after:bg-line2">{t.or}</p>
          <form onSubmit={submit}>
            <TextField id={`${id}-email`} label={t.email} hint={t.emailHint} type="email" autoComplete="email" required />
            <button type="submit" className="btn btn-ghost mt-4 h-12 w-full cursor-pointer">{t.emailButton}</button>
          </form>

          <p role="status" className={message && message !== t.testWrong ? 'mt-5 border border-or px-4 py-3 text-[15px] leading-[22px] text-iv' : ''}>{message !== t.testWrong && message}</p>
          <p className="hint mt-5">{t.preview}</p>
          </>
          )}
        </div>
      </dialog>
    </>
  );
}
