import { describe, expect, test } from 'vitest';
import { formatDate, formatTime, formatWeekday } from '@/lib/league/format';
import { importGame, type ImportResult, type Season } from '@/lib/league/import-game';
import { standings } from '@/lib/league/standings';
import type { Match, Team } from '@/lib/league/types';
import { adminLog, guardianConsents, matches, registration, rosters, seasonData, teams } from '@/lib/riot-preview/sample';
import sampleGame from '@/lib/riot-preview/sample-game.json';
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

describe('zápis hry z ovládací aplikace', () => {
  type File = typeof sampleGame;
  const file = (change: (game: File) => void = () => {}) => {
    const copy = structuredClone(sampleGame);
    change(copy);
    return copy;
  };
  const run = (data: unknown, season: Season = seasonData) => importGame(season, rosters, data);
  const ok = (result: ImportResult) => {
    if ('error' in result) throw new Error(result.error);
    return result;
  };

  test('doplní skóre, statistiky i tabulku a původní data nezmění', () => {
    const before = JSON.stringify(seasonData);
    const { season, match } = ok(run(file()));
    expect(match).toMatchObject({ id: 'fk-ba', status: 'finished', score: { a: 1, b: 0 }, durationSec: 1934 });
    expect(match.games![0]!.stats.a[0]).toEqual({ champion: 'Ornn', k: 2, d: 2, a: 9, gold: 12200 });
    expect(standings('B', season.teams, season.matches)[0]).toMatchObject({ team: { tag: 'FK' }, wins: 1, losses: 0 });
    expect(JSON.stringify(seasonData)).toBe(before);
    // Do veřejného souboru se nedostane žádné Riot ID.
    expect(JSON.stringify(season)).not.toMatch(/#TEST/);
  });

  test('prohozené strany v aplikaci výsledek nezmění', () => {
    const { match } = ok(run(file((game) => {
      const { A, B } = game.zapas.tymy;
      game.zapas.tymy = { A: B, B: A };
      game.modra = game.vitez = 'B';
    })));
    expect(match.score).toEqual({ a: 1, b: 0 });
    expect(match.games![0]!.stats.b[0]!.champion).toBe('Camille');
  });

  test('stejná hra podruhé se jen přepíše', () => {
    const { season } = ok(run(file()));
    const again = ok(run(file((game) => { game.vitez = 'B'; }), season));
    expect(again.replaced).toBe(true);
    expect(again.match.games).toHaveLength(1);
    expect(again.match.score).toEqual({ a: 0, b: 1 });
    expect(run(file((game) => { game.id = 'jina'; }), season)).toEqual({ error: 'match', detail: 'FK – BA' });
  });

  test('Bo3 skončí až druhou výhrou', () => {
    const series: Season = { ...seasonData, matches: seasonData.matches.map((m) => (m.id === 'fk-ba' ? { ...m, format: 'Bo3' } : m)) };
    const first = ok(run(file(), series));
    expect(first.match).toMatchObject({ status: 'live', score: { a: 1, b: 0 } });
    const next = (number: number) => file((game) => { game.id = `h${number}`; game.cisloHry = number; });
    expect(run(next(3), first.season)).toEqual({ error: 'number', detail: '3' });
    expect(ok(run(next(2), first.season)).match).toMatchObject({ status: 'finished', score: { a: 2, b: 0 } });
  });

  test('náhradník se zapíše pod svým číslem, cizí hráč se odmítne', () => {
    const swap = file((game) => { game.hra.modra.hraci[0]!.riotId = 'FK Sub#TEST'; });
    expect(run(swap)).toEqual({ error: 'player', detail: 'FK Sub#TEST' });
    const withSub = { ...rosters, 'flash-do-kamene': [...rosters['flash-do-kamene']!, 'FK Sub#TEST'] };
    expect(ok(importGame(seasonData, withSub, swap)).match.games![0]!.stats.a[0]).toMatchObject({ player: 5 });
  });

  test('cizí, zkušební a neúplný soubor se odmítne', () => {
    for (const data of [null, 1, [], {}, 'x', file((game) => { game.hra.modra.hraci.pop(); }), { ...file(), hra: null }]) {
      expect(run(data)).toEqual({ error: 'file', detail: '' });
    }
    expect(run(file((game) => { game.demo = true; }))).toMatchObject({ error: 'excluded' });
    expect(run(file((game) => { game.zapas.tymy.A.zkratka = 'XX'; }))).toEqual({ error: 'team', detail: 'XX' });
  });
});

describe('testovací data pro Riot', () => {
  const everything = JSON.stringify({ teams, matches, registration, adminLog, rosters, sampleGame, cs, en });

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

  test('soupisky v admin.json sedí se season.json', () => {
    for (const team of teams) {
      expect(rosters[team.slug]).toHaveLength(team.players.length);
      team.players.forEach(({ gameName }, index) => gameName && expect(rosters[team.slug]![index]).toBe(`${gameName}#TEST`));
      for (const index of guardianConsents[team.slug] ?? []) expect(team.players[index]).toBeDefined();
    }
    // Kódy a Riot ID do veřejného souboru nepatří.
    expect(JSON.stringify(seasonData)).not.toMatch(/#TEST|TEST-CODE/);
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
    const { stats } = matches.find((m) => m.games)!.games![0]!;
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
