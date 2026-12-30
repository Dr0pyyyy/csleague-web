import { describe, expect, test } from 'vitest';
import { formatDate, formatTime, formatWeekday } from '@/lib/league/format';
import { standings } from '@/lib/league/standings';
import type { Match, Team } from '@/lib/league/types';
import { adminLog, matches, registration, teams } from '@/lib/riot-preview/sample';
import { CHAIN, neighbours, RIOT_MENU, SCREENS } from '@/lib/riot-preview/screens';
import cs from '@/messages/riot-preview/cs.json';
import en from '@/messages/riot-preview/en.json';
import { sourceLines } from '../source';

describe('datum a čas', () => {
  test.each([
    ['2027-02-17T18:00:00+01:00', 'St', 'Wed'],
    ['2027-02-19T18:00:00+01:00', 'Pá', 'Fri'],
    ['2027-02-21T18:00:00+01:00', 'Ne', 'Sun'],
  ])('%s je %s / %s', (iso, dayCs, dayEn) => {
    expect(formatWeekday(iso, 'cs')).toBe(dayCs);
    expect(formatWeekday(iso, 'en')).toBe(dayEn);
  });
  test('zápis data v obou jazycích', () => {
    expect(formatDate('2027-02-17T18:00:00+01:00', 'cs')).toBe('17. 2. 2027');
    expect(formatDate('2027-02-17T18:00:00+01:00', 'en')).toBe('17 Feb 2027');
    expect(formatTime('2027-02-17T17:00:00Z')).toBe('18:00');
  });
});

describe('tabulka skupiny', () => {
  const team = (slug: string): Team => ({ slug, name: slug, tag: slug, server: 'EUNE', group: 'A', registeredAt: '', players: [] });
  const game = (teamA: string, teamB: string, a: number, b: number): Match => ({
    id: `${teamA}-${teamB}`, phase: 'groupA', format: 'Bo1', scheduledAt: '', teamA, teamB, status: 'finished', score: { a, b }, admin: '',
  });
  const order = (names: string[], list: Match[]) => standings('A', names.map(team), list).map((row) => row.team.slug);

  test('rozhodují výhry, pak vzájemný zápas', () => {
    expect(order(['d', 'b', 'a', 'c'], [game('a', 'b', 0, 1), game('a', 'c', 1, 0), game('d', 'c', 1, 0), game('d', 'a', 0, 1), game('b', 'd', 0, 1), game('b', 'c', 0, 1)])).toEqual(['a', 'd', 'c', 'b']);
  });
  test('při shodě tří týmů rozhoduje rozdíl skóre', () => {
    expect(order(['a', 'b', 'c'], [game('a', 'b', 2, 1), game('b', 'c', 2, 0), game('c', 'a', 2, 1)])).toEqual(['b', 'a', 'c']);
  });
  test('neodehrané zápasy se nepočítají', () => {
    const row = standings('A', teams, matches).find(({ team: { tag } }) => tag === 'NN')!;
    expect(row).toMatchObject({ wins: 1, losses: 0, scoreFor: 1, scoreAgainst: 0 });
  });
});

describe('testovací data pro Riot', () => {
  const everything = JSON.stringify({ teams, matches, registration, adminLog, cs, en });

  test('Riot ID a kódy jsou zjevně testovací', () => {
    expect(registration.roster).toHaveLength(5);
    for (const { riotId } of registration.roster) expect(riotId).toMatch(/^[^#]+#TEST$/);
    for (const { code } of matches) if (code) expect(code.value).toContain('TEST');
    // Žádné jiné Riot ID ani e-mail na skutečnou doménu.
    expect(everything.match(/\w#(?!TEST|tagLine)\w+/g)).toBeNull();
    expect(everything.match(/[\w.]+@[\w.]+/g)).toEqual(['captain@example.com']);
  });

  test('nikde není hodnocení, komentátor ani účet na Discordu', () => {
    expect(everything).not.toMatch(/\b(MMR|LP|iron|bronze|silver|platinum|emerald|diamond|grandmaster|challenger)\b/i);
    expect(everything).not.toMatch(/komentuj|commentator|@ondra|novotny_jan|production key,|produkční klíč,/i);
  });

  test('tým bez souhlasu nemá v datech jména', () => {
    const anonymous = teams.filter((team) => team.players.every((player) => !player.gameName));
    expect(anonymous.length).toBeGreaterThanOrEqual(1);
  });

  test('každý tým hraje v den jen jednou a skupina je každý s každým', () => {
    const perDay = matches.flatMap((m) => [m.teamA, m.teamB].map((slug) => `${m.scheduledAt.slice(0, 10)} ${slug}`));
    const pairs = matches.map((m) => [m.teamA, m.teamB].sort().join());
    expect(new Set(perDay).size).toBe(perDay.length);
    expect(new Set(pairs).size).toBe(12);
  });

  test('statistiky zápasu sedí: zabití jedné strany jsou smrti druhé', () => {
    const { stats } = matches.find((m) => m.game)!.game!;
    const sum = (side: 'a' | 'b', key: 'k' | 'd') => stats[side].reduce((total, row) => total + row[key], 0);
    expect(sum('a', 'k')).toBe(sum('b', 'd'));
    expect(sum('b', 'k')).toBe(sum('a', 'd'));
  });
});

test('věta o odvolání souhlasu je doslova z Ochrany údajů', () => {
  for (const [text, file] of [[cs.playerPage.withdrawalText, 'ochrana-udaju.md'], [en.playerPage.withdrawalText, 'en/ochrana-udaju.md']] as const) {
    expect(sourceLines(file).some((line) => line.includes(text)), file).toBe(true);
  }
});

test('menu a pořadí obrazovek podle zadání', () => {
  expect(RIOT_MENU.map(({ key }) => en.screens[key])).toEqual(['Matches', 'Match', 'Tournament code', 'Team', 'Registration', 'Admin', 'Rules', 'Terms', 'Privacy', 'Contact']);
  expect(CHAIN).toEqual(['login', 'registration1', 'registration2', 'registration3', 'confirm', 'consent', 'admin', 'matches', 'code', 'match', 'team']);
  expect(Object.keys(SCREENS).sort()).toEqual([...CHAIN, 'teams'].sort());
  expect(neighbours('login')).toEqual({ previous: undefined, next: 'registration1' });
  expect(neighbours('team')).toEqual({ previous: 'match', next: undefined });
});
