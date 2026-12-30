'use client';

import { Fragment, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { TextField } from '@/components/form/field';
import type { Locale } from '@/i18n/routing';
import { testSignIn, useTestSession, type Provider } from '@/lib/riot-preview/test-session';
import { ProviderButton, TestAccount, TestNameForm, type AccountTexts, type RoleNames } from './test-account';

type Mode = 'login' | 'signup';
type Texts = AccountTexts & Record<
  'open' | 'login' | 'signup' | 'loginText' | 'signupText' | 'mode' | 'emailHint' | 'emailButton' | 'or' | 'riotNote' | 'preview' | 'close' | 'account' | 'accountOpen',
  string
>;

/** Přihlášení a založení účtu v okně nad stránkou. V náhledu funguje jen zkušební účet (lib/riot-preview/test-session.ts) a nic se neodesílá. */
export function LoginDialog({ texts: t, roles, locale, boxes, compact = false }: { texts: Texts; roles: RoleNames; locale: Locale; boxes: ReactNode; compact?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<Mode>('login');
  const [message, setMessage] = useState('');
  const [testing, setTesting] = useState<Provider | null>(null);
  const [opened, setOpened] = useState(0);
  const session = useTestSession();
  const id = useId();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(testSignIn('email', event.currentTarget.querySelector('input')!.value) ? '' : t.testWrong);
  };

  const label = session ? `${t.accountOpen} ${session.name}` : t.open;

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={label}
        onClick={() => {
          setMessage('');
          setTesting(null);
          setOpened(opened + 1);
          dialog.current?.showModal();
        }}
        className={`btn btn-ghost cursor-pointer ${compact ? 'h-10 px-2.5 xl:px-4' : ''}`}
      >
        {compact && (
          <svg viewBox="0 0 20 20" aria-hidden="true" className="size-4.5 xl:hidden">
            <path d="M10 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8c.6-4 3.6-6 7.5-6s6.9 2 7.5 6" fill="none" stroke="currentColor" strokeWidth="1.8" />
          </svg>
        )}
        <span className={compact ? 'hidden xl:inline' : ''}>{session ? session.name : t.open}</span>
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
            <TestAccount key={`${opened}-${session.id}`} texts={t} roles={roles} session={session} locale={locale} boxes={boxes} close={() => dialog.current?.close()} />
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
            {(['riot', 'discord'] as const).map((provider) => (
              <Fragment key={provider}>
                <ProviderButton
                  provider={provider}
                  expanded={testing === provider}
                  onClick={() => {
                    setMessage('');
                    setTesting(testing === provider ? null : provider);
                  }}
                >
                  {t[provider]}
                </ProviderButton>
                {testing === provider && (
                  <TestNameForm
                    label={provider === 'riot' ? t.testRiot : t.testDiscord}
                    hint={t.testHint}
                    button={t.testButton}
                    onName={(name) => {
                      if (!testSignIn(provider, name)) return t.testWrong;
                      setTesting(null);
                    }}
                  />
                )}
              </Fragment>
            ))}
          </div>
          <p className="hint mt-3">{t.riotNote}</p>

          <p className="my-5 flex items-center gap-3 text-[14px] text-dm before:h-px before:grow before:bg-line2 after:h-px after:grow after:bg-line2">{t.or}</p>
          <form onSubmit={submit}>
            <TextField id={`${id}-email`} label={t.email} hint={t.emailHint} inputMode="email" autoComplete="email" required />
            <button type="submit" className="btn btn-ghost mt-4 h-12 w-full cursor-pointer">{t.emailButton}</button>
          </form>

          <p role="status" className={message ? 'mt-5 border border-or px-4 py-3 text-[15px] leading-[22px] text-iv' : ''}>{message}</p>
          <p className="hint mt-5">{t.preview}</p>
          </>
          )}
        </div>
      </dialog>
    </>
  );
}
