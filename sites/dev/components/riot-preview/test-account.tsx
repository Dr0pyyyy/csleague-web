'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { CheckField, SelectField, TextField } from '@/components/form/field';
import { localePath } from '@/i18n/paths';
import type { Locale } from '@/i18n/routing';
import type { Role } from '@/lib/league/types';
import {
  cancelFreeAgent, clearTestData, connect, fillTeam, findInvite, joinTeam, leaveTeam, registerFreeAgent, testSignOut, useTestSession, type Provider, type TestSession, type TestTeam,
} from '@/lib/riot-preview/test-session';
import { resetLobby } from '@/lib/riot-preview/test-lobby';
import { MAIN_ROLES, TEAM_ROLES } from '@/lib/riot-preview/test-roles';
import { InviteCode, type InviteTexts } from './test-registration';

export type AccountTexts = InviteTexts & Record<
  | 'accountText' | 'riotAccount' | 'riot' | 'discord' | 'notConnected' | 'connectText' | 'connectRiot' | 'connectDiscord' | 'riotTaken' | 'discordTaken' | 'email' | 'testRiot' | 'testDiscord' | 'testHint' | 'testButton' | 'testConnect' | 'testWrong'
  | 'team' | 'noTeam' | 'status' | 'freeAgent' | 'registerAgent' | 'registerAgentText' | 'register' | 'resume' | 'join' | 'joinText' | 'joinCode' | 'joinCodeHint' | 'joinButton' | 'joinConfirm' | 'participation' | 'fullName' | 'fullNameHint' | 'looking'
  | 'codeUnknown' | 'roleTaken' | 'yourRole' | 'confirm' | 'back' | 'changeRole' | 'cancelAgent' | 'editTeam' | 'leave' | 'players' | 'free' | 'captain' | 'fill' | 'signOut' | 'clear',
  string
>;
export type RoleNames = Record<Role, string>;

const secondary = 'btn btn-ghost mt-3 h-12 w-full cursor-pointer';
const primary = 'btn btn-primary h-[52px] w-full cursor-pointer';

const DISCORD_ICON = <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5.5"><path fill="currentColor" d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z" /></svg>;

export function ProviderButton({ provider, expanded, onClick, children }: { provider: Provider; expanded: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-expanded={expanded}
      onClick={onClick}
      className={`flex h-[52px] w-full cursor-pointer items-center justify-center gap-3 text-[16px] font-semibold text-white transition-colors duration-150 ${provider === 'riot' ? 'bg-riot hover:bg-[#b92e31]' : 'bg-discord hover:bg-[#4752c4]'}`}
    >
      {provider === 'discord' && DISCORD_ICON}
      {children}
    </button>
  );
}

/**
 * Políčko, do kterého se napíše TEST. `onName` vrátí chybu, nebo nic.
 * Není to <form>, protože je i uvnitř přihlášky týmu. Ta políčko s `data-test-name` neukládá.
 */
export function TestNameForm({ label, hint, button, onName }: { label: string; hint: string; button: string; onName: (name: string) => string | undefined }) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const [error, setError] = useState('');
  const submit = () => setError(onName(box.current!.querySelector('input')!.value) ?? '');
  return (
    <div ref={box} className="border border-line2 p-4">
      <TextField
        id={`${id}-test`}
        data-test-name
        label={label}
        hint={hint}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        autoFocus
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return;
          event.preventDefault();
          submit();
        }}
      />
      <button type="button" onClick={submit} className="btn btn-primary mt-4 h-12 w-full cursor-pointer">{button}</button>
      {error && <p role="alert" className="mt-3 text-[15px] leading-[22px] text-iv">{error}</p>}
    </div>
  );
}

type ConnectTexts = Pick<AccountTexts, 'connectRiot' | 'connectDiscord' | 'testRiot' | 'testDiscord' | 'testHint' | 'testConnect' | 'testWrong' | 'riotTaken' | 'discordTaken'>;

/** Tlačítko, které k přihlášenému účtu připojí Riot nebo Discord. */
export function ConnectButton({ provider, texts: t }: { provider: Provider; texts: ConnectTexts }) {
  const [open, setOpen] = useState(false);
  const riot = provider === 'riot';
  return (
    <div className="grid grid-cols-1 gap-3">
      <ProviderButton provider={provider} expanded={open} onClick={() => setOpen(!open)}>{riot ? t.connectRiot : t.connectDiscord}</ProviderButton>
      {open && (
        <TestNameForm
          label={riot ? t.testRiot : t.testDiscord}
          hint={t.testHint}
          button={t.testConnect}
          onName={(name) => ({ ok: undefined, wrong: t.testWrong, taken: riot ? t.riotTaken : t.discordTaken })[connect(provider, name)]}
        />
      )}
    </div>
  );
}

/** Účet kapitána v přihlášce: připojený se jen ukáže, chybějící jde rovnou připojit. */
export function CaptainAccount({ provider, label, requiredLabel, texts }: { provider: Provider; label: string; requiredLabel: string; texts: ConnectTexts }) {
  const session = useTestSession();
  const value = provider === 'riot' ? session?.riotId : session?.discord;
  const id = `captain-${provider}`;
  if (value) return <TextField id={id} label={label} readOnly value={value} />;
  return (
    <div role="group" aria-labelledby={`${id}-label`} data-connect className="[&_button[aria-expanded]]:h-12">
      <p id={`${id}-label`} className="mb-1.5 text-[14px] leading-6 font-medium text-iv">
        {label} <span aria-hidden="true" className="text-or">*</span>
        <span className="sr-only">({requiredLabel})</span>
      </p>
      <ConnectButton provider={provider} texts={texts} />
    </div>
  );
}

/** Zkušební účet: připojení Riotu, volný hráč, založení týmu a vstup do týmu kódem. */
export function TestAccount({ texts: t, roles, session, locale, boxes, close }: { texts: AccountTexts; roles: RoleNames; session: TestSession; locale: Locale; /** Potvrzení hráče před vstupem do týmu. */ boxes: ReactNode; close: () => void }) {
  const [view, setView] = useState<'home' | 'agent' | 'join'>('home');
  const [error, setError] = useState('');
  /** Tým a role, do kterých hráč vstupuje, dokud účast nepotvrdí. */
  const [invite, setInvite] = useState<{ team: TestTeam; role: Role } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const id = useId();
  const { team, captain, freeAgent, riotId } = session;
  // Obsah okna se po každém kroku vymění, fokus proto přejde na další krok.
  const step = [view, riotId, team?.code, freeAgent, invite?.team.code].join();
  useEffect(() => {
    if (box.current?.closest('dialog')?.open) box.current.querySelector<HTMLElement>('[data-focus]')?.focus();
  }, [step]);

  const go = (next: typeof view) => {
    setError('');
    setInvite(null);
    setView(next);
  };
  const roleOf = (form: HTMLFormElement) => form.querySelector('select')!.value as Role;
  const options = (list: readonly Role[]) => list.map((role) => ({ value: role, label: roles[role] }));
  const row = (term: string, value: ReactNode) => (
    <div className="flex justify-between gap-5 border-b border-line py-3 text-[15px] leading-6">
      <dt className="shrink-0 text-dm">{term}</dt>
      <dd className="min-w-0 text-right font-semibold break-words text-iv">{value}</dd>
    </div>
  );
  const back = <button type="button" onClick={() => go('home')} className={secondary}>{t.back}</button>;

  // Volný hráč ani vstup do týmu nejdou bez Riot účtu. Po jeho připojení okno samo pokračuje.
  if (view !== 'home' && !riotId) {
    return (
      <div ref={box}>
        <p className="mt-4 mb-5 text-[15px] leading-[22px] text-iv">{t.connectText}</p>
        <ConnectButton provider="riot" texts={t} />
        {back}
      </div>
    );
  }

  if (view === 'agent') {
    return (
      <div ref={box}>
        <p className="mt-4 text-[15px] leading-[22px] text-mu">{t.registerAgentText}</p>
        <form
          className="mt-5"
          onSubmit={(event) => {
            event.preventDefault();
            registerFreeAgent(roleOf(event.currentTarget));
            go('home');
          }}
        >
          <SelectField id={`${id}-role`} data-focus label={t.yourRole} defaultValue={freeAgent} options={options(MAIN_ROLES)} />
          <div className="mt-5"><CheckField id={`${id}-looking`} label={t.looking} required /></div>
          <button type="submit" className={`${primary} mt-6`}>{t.confirm}</button>
          {back}
        </form>
      </div>
    );
  }

  if (view === 'join' && invite) {
    return (
      <div ref={box}>
        <form
          className="mt-5 grid gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            joinTeam(invite.team.code, invite.role);
            go('home');
          }}
        >
          <TextField id={`${id}-name`} data-focus label={t.fullName} hint={t.fullNameHint} autoComplete="off" required />
          <CheckField id={`${id}-participation`} label={t.participation.replace('#', () => invite.team.name).replace('$', () => riotId ?? '')} required />
          {boxes}
          <div>
            <button type="submit" className={primary}>{t.joinConfirm}</button>
            {back}
          </div>
        </form>
      </div>
    );
  }

  if (view === 'join') {
    return (
      <div ref={box}>
        <p className="mt-4 text-[15px] leading-[22px] text-mu">{t.joinText}</p>
        <form
          className="mt-5 grid gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            const role = roleOf(event.currentTarget);
            const found = findInvite(event.currentTarget.querySelector('input')!.value, role);
            setError(found === 'code' ? t.codeUnknown : found === 'role' ? t.roleTaken : '');
            if (typeof found !== 'string') setInvite({ team: found, role });
          }}
        >
          <TextField id={`${id}-code`} data-focus label={t.joinCode} hint={t.joinCodeHint} autoComplete="off" autoCapitalize="characters" spellCheck={false} required />
          <SelectField id={`${id}-role`} label={t.yourRole} defaultValue={freeAgent} options={options(TEAM_ROLES)} />
          <div>
            {error && <p role="alert" className="mb-4 border border-or px-4 py-3 text-[15px] leading-[22px] text-iv">{error}</p>}
            <button type="submit" className={primary}>{t.joinButton}</button>
            {back}
          </div>
        </form>
      </div>
    );
  }

  const register = localePath('/prihlaska', locale);
  return (
    <div ref={box}>
      <p className="mt-4 text-[15px] leading-[22px] text-mu">{t.accountText}</p>
      <dl className="mt-5 border-t border-line">
        {session.email && row(t.email, session.email)}
        {row(t.riotAccount, riotId ?? t.notConnected)}
        {row('Discord', session.discord ?? t.notConnected)}
        {row(t.team, team ? `${team.name} [${team.tag}]` : t.noTeam)}
        {freeAgent && row(t.status, `${t.freeAgent}, ${roles[freeAgent]}`)}
      </dl>

      {!team && (
        <div className="mt-6 grid grid-cols-1 gap-3">
          <button type="button" data-focus onClick={() => go('agent')} className={primary}>{freeAgent ? t.changeRole : t.registerAgent}</button>
          <Link href={register} onClick={close} className={primary}>{session.draft['team-name'] ? t.resume : t.register}</Link>
          <button type="button" onClick={() => go('join')} className={primary}>{t.join}</button>
          {freeAgent && <button type="button" onClick={cancelFreeAgent} className="btn btn-ghost h-12 w-full cursor-pointer">{t.cancelAgent}</button>}
        </div>
      )}

      {team && (
        <>
          <h3 className="mt-6 text-[20px] leading-6 text-cr">{t.players}</h3>
          <ul className="mt-2 border-t border-line">
            {TEAM_ROLES.map((role) => {
              const player = team.players.find((item) => item.role === role);
              if (!player && !MAIN_ROLES.some((item) => item === role)) return null;
              return (
                <li key={role} className="flex justify-between gap-5 border-b border-line py-2 text-[15px] leading-6">
                  <span className="shrink-0 text-dm">{roles[role]}</span>
                  <span className={`min-w-0 text-right break-words ${player ? 'text-iv' : 'text-dm'}`}>
                    {player ? player.riotId : t.free}
                    {player?.riotId === team.captain && ` (${t.captain})`}
                  </span>
                </li>
              );
            })}
          </ul>
          {captain && <InviteCode texts={t} />}
          <div className="mt-6">
            {captain ? (
              <>
                <Link href={register} data-focus onClick={close} className={primary}>{t.editTeam}</Link>
                {MAIN_ROLES.some((role) => !team.players.some((player) => player.role === role)) && (
                  <button type="button" onClick={fillTeam} className={secondary}>{t.fill}</button>
                )}
              </>
            ) : (
              <button type="button" data-focus onClick={leaveTeam} className="btn btn-ghost h-12 w-full cursor-pointer">{t.leave}</button>
            )}
          </div>
        </>
      )}

      <button type="button" onClick={testSignOut} className={secondary}>{t.signOut}</button>
      <button type="button" onClick={() => { clearTestData(); resetLobby(); }} className="link mx-auto mt-3 block min-h-11 cursor-pointer text-[14px] text-mu underline underline-offset-4">{t.clear}</button>
    </div>
  );
}
