'use client';

import { useMemo, useSyncExternalStore } from 'react';
import type { Role, Server } from '@/lib/league/types';
import { MAIN_ROLES, TEAM_ROLES } from './test-roles';

/**
 * Zkušební účty v náhledu pro Riot. Není to skutečné přihlášení a nic nechrání: stačí napsat TEST, další hráči TEST2 až TEST9.
 * Účty, týmy i rozepsaná přihláška jsou jen v téhle kartě prohlížeče. Odhlášení je nechá, aby šel kód týmu vyzkoušet jiným hráčem.
 */
export type Draft = Record<string, string | boolean>;
export type TestTeam = { code: string; name: string; tag: string; server: Server; captain: string; players: { role: Role; riotId: string }[] };
type Account = {
  email?: string;
  /** Potřebuje ho kapitán. */
  discord?: string;
  /** Bez Riot účtu se nejde registrovat. */
  riot?: string;
  draft: Draft;
  freeAgent?: Role;
};
type Store = { active: number | null; accounts: Account[]; teams: TestTeam[] };
export type Provider = 'riot' | 'discord';
export type SignInMethod = Provider | 'email';
export type TestSession = Account & { id: number; name: string; riotId?: string; team?: TestTeam; captain: boolean };


const KEY = 'csl:test-account';
const EMPTY: Store = { active: null, accounts: [], teams: [] };
const listeners = new Set<() => void>();
let raw: string | null | undefined;

function read(): string | null {
  if (raw === undefined) {
    try {
      raw = sessionStorage.getItem(KEY);
    } catch {
      raw = null;
    }
  }
  return raw;
}

function parse(value: string | null): Store {
  if (!value) return EMPTY;
  try {
    return JSON.parse(value) as Store;
  } catch {
    return EMPTY;
  }
}

function write(store: Store | null) {
  raw = store && JSON.stringify(store);
  try {
    if (raw) sessionStorage.setItem(KEY, raw);
    else sessionStorage.removeItem(KEY);
  } catch {
    // Bez úložiště účet vydrží do obnovení stránky.
  }
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

function sessionOf(store: Store): TestSession | null {
  const id = store.active ?? -1;
  const account = store.accounts[id];
  if (!account) return null;
  const riotId = account.riot && `${account.riot}#TEST`;
  const team = store.teams.find(({ players }) => players.some((player) => player.riotId === riotId));
  return { ...account, id, name: account.riot ?? account.discord ?? account.email ?? '', riotId, team, captain: Boolean(team) && team?.captain === riotId };
}

export const getTestSession = () => sessionOf(parse(read()));

export function useTestSession(): TestSession | null {
  const value = useSyncExternalStore(subscribe, read, () => null);
  return useMemo(() => sessionOf(parse(value)), [value]);
}

function updateAccount(change: Partial<Account>, teams?: TestTeam[]) {
  const store = parse(read());
  write({ ...store, teams: teams ?? store.teams, accounts: store.accounts.map((account, index) => (index === store.active ? { ...account, ...change } : account)) });
}

/** Zkušební jméno, na velikosti písmen nezáleží. Cokoli jiného odmítne. */
const testName = (input: string) => /^TEST[2-9]?$/.exec(input.trim().toUpperCase())?.[0];

/** Přihlásí účet, který má tenhle Riot, Discord nebo e-mail, jinak založí nový. */
export function testSignIn(provider: SignInMethod, input: string): boolean {
  const name = testName(input);
  if (!name) return false;
  const store = parse(read());
  const found = store.accounts.findIndex((account) => account[provider] === name);
  write(found >= 0 ? { ...store, active: found } : { ...store, active: store.accounts.length, accounts: [...store.accounts, { [provider]: name, draft: {} }] });
  return true;
}

/** Připojí k přihlášenému účtu Riot nebo Discord. Každý z nich smí mít jen jeden účet. */
export function connect(provider: Provider, input: string): 'ok' | 'wrong' | 'taken' {
  const name = testName(input);
  if (!name) return 'wrong';
  if (parse(read()).accounts.some((account) => account[provider] === name)) return 'taken';
  updateAccount({ [provider]: name });
  return 'ok';
}

export const testSignOut = () => write({ ...parse(read()), active: null });
export const clearTestData = () => write(null);

export function registerFreeAgent(role: Role) {
  const session = getTestSession();
  if (session?.riotId && !session.team) updateAccount({ freeAgent: role });
}
export const cancelFreeAgent = () => updateAccount({ freeAgent: undefined });

/** Tým, do kterého se s tímhle kódem a rolí dá vstoupit, nebo důvod, proč to nejde. */
export function findInvite(input: string, role: Role): TestTeam | 'code' | 'role' {
  const session = getTestSession();
  const team = parse(read()).teams.find(({ code }) => code === input.trim().toUpperCase());
  if (!session?.riotId || session.team || !team) return 'code';
  return team.players.some((player) => player.role === role) ? 'role' : team;
}

/** Přidá přihlášeného hráče do týmu s tímhle kódem. */
export function joinTeam(input: string, role: Role): 'ok' | 'code' | 'role' {
  const found = findInvite(input, role);
  if (typeof found === 'string') return found;
  const { teams } = parse(read());
  const team = teams.find(({ code }) => code === found.code)!;
  const riotId = getTestSession()!.riotId!;
  updateAccount({ freeAgent: undefined }, teams.map((item) => (item === team ? { ...team, players: [...team.players, { role, riotId }] } : item)));
  return 'ok';
}

export function leaveTeam() {
  const session = getTestSession();
  if (!session?.team || session.captain) return;
  updateAccount({}, parse(read()).teams.map((team) => ({ ...team, players: team.players.filter(({ riotId }) => riotId !== session.riotId) })));
}

/** Doplní volné základní role vymyšlenými hráči, ať jde vidět plný tým. */
export function fillTeam() {
  const session = getTestSession();
  if (!session?.captain) return;
  updateAccount({}, parse(read()).teams.map((team) => {
    if (team.code !== session.team!.code) return team;
    const free = MAIN_ROLES.filter((role) => !team.players.some((player) => player.role === role));
    return { ...team, players: [...team.players, ...free.map((role) => ({ role, riotId: `Test ${role}#TEST` }))] };
  }));
}

/** Uloží políčka přihlášky. */
export function saveDraft(fields: Draft) {
  const session = getTestSession();
  if (session) updateAccount({ draft: { ...session.draft, ...fields } });
}

// Bez znaků, které se pletou: 0 a O, 1 a I.
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newCode(teams: TestTeam[]): string {
  const code = `TEST-${[...crypto.getRandomValues(new Uint8Array(5))].map((byte) => LETTERS[byte % LETTERS.length]).join('')}`;
  return teams.some((team) => team.code === code) ? newCode(teams) : code;
}

export type SubmitResult = 'complete' | 'incomplete' | 'riot' | 'discord' | 'member' | 'role';

/** Založí tým a jeho kód. Kapitánovi, který už tým má, ho jen upraví a kód nechá stejný. */
export function submitDraft(): SubmitResult {
  const session = getTestSession();
  if (!session?.riotId) return 'riot';
  if (!session.discord) return 'discord';
  const { draft, riotId, team } = session;
  const name = String(draft['team-name'] || '').trim();
  const tag = String(draft['team-tag'] || '').trim();
  const role = TEAM_ROLES.find((item) => item === draft['captain-role']);
  if (!name || !tag || !role) return 'incomplete';
  if (team && !session.captain) return 'member';
  const { teams } = parse(read());
  const mates = team?.players.filter((player) => player.riotId !== riotId) ?? [];
  if (mates.some((player) => player.role === role)) return 'role';
  const next: TestTeam = { code: team?.code ?? newCode(teams), name, tag, server: 'EUNE', captain: riotId, players: [{ role, riotId }, ...mates] };
  updateAccount({ freeAgent: undefined }, team ? teams.map((item) => (item.code === team.code ? next : item)) : [...teams, next]);
  return 'complete';
}

/** Vyplní políčko tak, aby o tom věděl i React. */
export function setField(field: HTMLInputElement | HTMLSelectElement, value: string | boolean) {
  if (field instanceof HTMLInputElement && field.type === 'checkbox') {
    field.checked = value === true;
    return;
  }
  const prototype = field instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(prototype, 'value')!.set!.call(field, String(value));
  field.dispatchEvent(new Event('input', { bubbles: true }));
}
