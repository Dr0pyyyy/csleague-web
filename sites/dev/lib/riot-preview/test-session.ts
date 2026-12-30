'use client';

import { useMemo, useSyncExternalStore } from 'react';

/**
 * Zkušební účet v náhledu pro Riot. Není to skutečné přihlášení a nic nechrání: stačí napsat TEST.
 * Účet i rozepsaná přihláška jsou jen v téhle kartě prohlížeče a zmizí odhlášením nebo zavřením karty.
 */
export const TEST_NAME = 'TEST';
export const TEST_RIOT_ID = 'TEST#TEST';

export type Draft = Record<string, string | boolean>;
export type TestSession = { draft: Draft; submitted: boolean };

const KEY = 'csl:test-session';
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

function parse(value: string | null): TestSession | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as TestSession;
  } catch {
    return null;
  }
}

function write(session: TestSession | null) {
  raw = session && JSON.stringify(session);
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

export const getTestSession = () => parse(read());

export function useTestSession(): TestSession | null {
  const value = useSyncExternalStore(subscribe, read, () => null);
  return useMemo(() => parse(value), [value]);
}

/** Přihlásí jen slovo TEST, na velikosti písmen nezáleží. */
export function testSignIn(name: string): boolean {
  if (name.trim().toUpperCase() !== TEST_NAME) return false;
  write({ draft: {}, submitted: false });
  return true;
}

export const testSignOut = () => write(null);

/** Uloží políčka přihlášky. Změna po odeslání z ní udělá znovu rozepsanou. */
export function saveDraft(fields: Draft) {
  const session = getTestSession();
  if (session) write({ draft: { ...session.draft, ...fields }, submitted: false });
}

export const REQUIRED_FIELDS = ['team-name', 'team-tag', 'team-server', ...['top', 'jungle', 'mid', 'bot', 'support'].map((role) => `riot-id-${role}`)];

/** Vrátí false, když v přihlášce chybí tým nebo některý z pěti hráčů. */
export function submitDraft(): boolean {
  const session = getTestSession();
  if (!session || REQUIRED_FIELDS.some((id) => !session.draft[id])) return false;
  write({ ...session, submitted: true });
  return true;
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
