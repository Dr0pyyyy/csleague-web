import { describe, expect, test } from 'vitest';
import { formatDate, formatTime, formatWeekday } from '@/lib/league/format';
import { feeder, PLAYOFF, winner } from '@/lib/league/bracket';
import { importGame, type ImportResult, type Season } from '@/lib/league/import-game';
import { standings } from '@/lib/league/standings';
import type { Match, Team } from '@/lib/league/types';
import { adminLog, DEADLINE, exclusions, matches, minors, registration, rosters, seasonData, teams, TODAY } from '@/lib/riot-preview/sample';
import sampleGame from '@/lib/riot-preview/sample-game.json';
import { CHAIN, neighbours, RIOT_MENU, SCREENS } from '@/lib/riot-preview/screens';
import cs from '@/messages/riot-preview/cs.json';
import en from '@/messages/riot-preview/en.json';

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

describe('tabulka Swissu', () => {
  const team = (slug: string): Team => ({ slug, name: slug, tag: slug, server: 'EUNE', registeredAt: '', players: [] });
  const game = (teamA: string, teamB: string, a: number, b: number): Match => ({
    id: `${teamA}-${teamB}`, phase: 'swiss', round: 1, format: 'Bo1', scheduledAt: '', teamA, teamB, status: 'finished', score: { a, b }, admin: '',
  });
  const order = (names: string[], list: Match[]) => standings(names.map(team), list).map((row) => row.team.slug);

  test('rozhodují výhry, pak výhry soupeřů', () => {
    // a i b mají jednu výhru, b ale porazil silnějšího c.
    expect(order(['a', 'b', 'c', 'd'], [game('a', 'd', 1, 0), game('c', 'd', 1, 0), game('b', 'c', 1, 0)])).toEqual(['b', 'c', 'a', 'd']);
  });
  test('při stejných výhrách soupeřů rozhoduje vzájemný zápas', () => {
    expect(order(['a', 'b', 'c', 'd', 'e'], [game('a', 'b', 0, 1), game('a', 'c', 1, 0), game('b', 'd', 0, 1), game('c', 'e', 1, 0)])).toEqual(['b', 'a', 'c', 'd', 'e']);
  });
  test('neodehrané zápasy a play-off se nepočítají', () => {
    const row = standings(teams, matches)[0]!;
    expect(row).toMatchObject({ team: { tag: 'NN' }, wins: 4, losses: 1 });
    expect(order(['a', 'b'], [{ ...game('b', 'a', 1, 0), status: 'live' }, { ...game('b', 'a', 1, 0), phase: 'final' }])).toEqual(['a', 'b']);
  });
});

describe('pavouk play-off', () => {
  test('do prvního kola jde osm nejlepších: 1. s 8., 4. s 5., 2. se 7. a 3. se 6.', () => {
    const seeds = standings(teams, matches).map(({ team }) => team.slug);
    const first = matches.filter(({ phase }) => phase === 'quarterfinal').map(({ teamA, teamB }) => [seeds.indexOf(teamA!) + 1, seeds.indexOf(teamB!) + 1]);
    expect(first).toEqual([[1, 8], [4, 5], [2, 7], [3, 6]]);
  });
  test('v dalším kole je vítěz, nebo se zatím neví, kdo tam bude', () => {
    expect(PLAYOFF.map(({ phase, size }) => [phase, matches.filter((match) => match.phase === phase).length === size])).toEqual([['quarterfinal', true], ['semifinal', true], ['final', true]]);
    for (const match of matches) {
      for (const side of ['a', 'b'] as const) {
        const from = feeder(match.phase, match.slot ?? 0, side);
        const before = from && matches.find(({ phase, slot }) => phase === from.phase && slot === from.slot);
        if (before) expect(side === 'a' ? match.teamA : match.teamB, match.id).toBe(winner(before));
      }
    }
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

  /** Stejná dvojice ve Swissu: jen Bo1 a zatím bez hry. */
  const single: Season = { ...seasonData, matches: seasonData.matches.map((m): Match => (m.id === 'fk-ba' ? { ...m, phase: 'swiss', format: 'Bo1', games: undefined, score: undefined } : m)) };
  const firstGame = (change: (game: File) => void = () => {}) => file((game) => { game.cisloHry = 1; change(game); });

  test('druhá výhra ukončí čtvrtfinále, vítěz postoupí a původní data se nezmění', () => {
    const before = JSON.stringify(seasonData);
    const { season, match } = ok(run(file()));
    expect(match).toMatchObject({ id: 'fk-ba', status: 'finished', score: { a: 2, b: 0 } });
    expect(match.games).toHaveLength(2);
    expect(match.games![1]!.stats.a[0]).toEqual({ champion: 'Ornn', k: 2, d: 2, a: 9, gold: 12200 });
    expect(season.matches.find(({ id }) => id === 'sf-1')).toMatchObject({ teamA: 'nexus-ninjas', teamB: 'flash-do-kamene' });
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
    expect(match.score).toEqual({ a: 2, b: 0 });
    expect(match.games![1]!.stats.b[0]!.champion).toBe('Camille');
  });

  test('výsledek Swissu se započítá do tabulky', () => {
    const wins = (season: Season) => standings(season.teams, season.matches).find(({ team }) => team.tag === 'FK')!.wins;
    const { season, match } = ok(run(firstGame(), single));
    expect(match).toMatchObject({ status: 'finished', score: { a: 1, b: 0 }, durationSec: 1934 });
    expect(wins(season)).toBe(wins(single) + 1);
  });

  test('stejná hra podruhé se jen přepíše a vrátí i postup v pavouku', () => {
    const { season } = ok(run(file()));
    const again = ok(run(file((game) => { game.vitez = 'B'; }), season));
    expect(again.replaced).toBe(true);
    expect(again.match).toMatchObject({ status: 'live', score: { a: 1, b: 1 } });
    expect(again.match.games).toHaveLength(2);
    expect(again.season.matches.find(({ id }) => id === 'sf-1')!.teamB).toBeNull();
    expect(run(file((game) => { game.id = 'jina'; game.cisloHry = 3; }), season)).toEqual({ error: 'match', detail: 'FK – BA' });
  });

  test('hra se špatným číslem se odmítne', () => {
    expect(run(file((game) => { game.cisloHry = 3; }))).toEqual({ error: 'number', detail: '3' });
  });

  test('náhradník se zapíše pod svým číslem, cizí hráč se odmítne', () => {
    const swap = file((game) => { game.hra.modra.hraci[0]!.riotId = 'FK Sub#TEST'; });
    expect(run(swap)).toEqual({ error: 'player', detail: 'FK Sub#TEST' });
    const withSub = { ...rosters, 'flash-do-kamene': [...rosters['flash-do-kamene']!, 'FK Sub#TEST'] };
    expect(ok(importGame(seasonData, withSub, swap)).match.games![1]!.stats.a[0]).toMatchObject({ player: 5 });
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
  test('termíny: přihlášky od 1. 2., Swiss 17. až 26. 2., čtvrtfinále 27. 2., dál zatím neoznámeno', () => {
    const days = (phase: Match['phase']) => [...new Set(matches.filter((m) => m.phase === phase).map((m) => m.scheduledAt?.slice(0, 10)))];
    expect(days('swiss')).toEqual(['2027-02-17', '2027-02-19', '2027-02-21', '2027-02-24', '2027-02-26']);
    expect(days('quarterfinal')).toEqual(['2027-02-27']);
    expect([...days('semifinal'), ...days('final')]).toEqual([undefined, undefined]);
    expect(TODAY.slice(0, 10)).toBe('2027-02-27');
    expect(DEADLINE.slice(0, 10)).toBe('2027-02-08');
    for (const { registeredAt } of teams) expect(registeredAt >= '2027-02-01' && registeredAt <= DEADLINE, registeredAt).toBe(true);
    for (const { declaredAt } of Object.values(minors).flat()) expect(declaredAt >= '2027-02-01').toBe(true);
    for (const { at } of adminLog) expect(at <= TODAY).toBe(true);
  });

  const everything = JSON.stringify({ exclusions, minors, teams, matches, registration, adminLog, rosters, sampleGame, cs, en });

  test('Riot ID a kódy jsou zjevně testovací', () => {
    expect(registration.roster).toHaveLength(5);
    for (const { riotId } of registration.roster) expect(riotId).toMatch(/^[^#]+#TEST$/);
    for (const { code } of matches) if (code) expect(code.value).toContain('TEST');
    // Žádné jiné Riot ID ani e-mail na skutečnou doménu.
    expect(everything.match(/\w#(?!TEST|tagLine)\w+/g)).toBeNull();
    expect(new Set(everything.match(/[\w.]+@[\w]+\.\w+/g))).toEqual(new Set(['captain@example.com', 'info@csleague.cz']));
  });

  test('každý hráč má jméno, herní jméno a rank bez LP, nikde není MMR ani průměr týmu', () => {
    const players = teams.flatMap((team) => team.players);
    for (const { name, gameName, rank } of players) {
      expect(name).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+$/);
      expect(gameName.trim()).not.toBe('');
      expect(rank).toMatch(/^(?:(?:Iron|Bronze|Silver|Gold|Platinum|Emerald|Diamond) (?:IV|I{1,3})|Master|Grandmaster|Challenger)$/);
    }
    expect(new Set(players.map(({ name }) => name)).size).toBe(players.length);
    for (const team of teams) expect(Object.keys(team).filter((key) => /rank|average|mmr/i.test(key))).toEqual([]);
    expect(everything).not.toMatch(/\b(MMR|ELO|LP)\b|průměr|average/i);
  });

  test('u vyloučení je jen herní jméno a délka a hráč není na žádné soupisce', () => {
    const names = teams.flatMap((team) => team.players.map(({ gameName }) => gameName));
    for (const exclusion of exclusions) {
      expect(Object.keys(exclusion).sort()).toEqual(['from', 'gameName']);
      expect(names).not.toContain(exclusion.gameName);
    }
  });

  test('nikde není komentátor ani účet na Discordu', () => {
    expect(everything).not.toMatch(/komentuj|commentator|@ondra|novotny_jan|production key,|produkční klíč,/i);
  });

  test('soupisky v admin.json sedí se season.json', () => {
    for (const team of teams) {
      expect(rosters[team.slug]).toHaveLength(team.players.length);
      team.players.forEach(({ gameName }, index) => expect(rosters[team.slug]![index]).toBe(`${gameName}#TEST`));
      for (const { player } of minors[team.slug] ?? []) expect(team.players[player]).toBeDefined();
    }
    // Kódy a Riot ID do veřejného souboru nepatří.
    expect(JSON.stringify(seasonData)).not.toMatch(/#TEST|TEST-CODE/);
  });

  test('každý tým hraje v den jen jednou, ve Swissu v každém kole a nikdy dvakrát se stejným soupeřem', () => {
    const perDay = matches.flatMap((m) => [m.teamA, m.teamB].flatMap((slug) => (slug && m.scheduledAt ? `${m.scheduledAt.slice(0, 10)} ${slug}` : [])));
    expect(new Set(perDay).size).toBe(perDay.length);
    const swiss = matches.filter((m) => m.phase === 'swiss');
    const pairs = swiss.map((m) => [m.teamA, m.teamB].sort().join());
    expect(new Set(pairs).size).toBe(30);
    for (const round of [1, 2, 3, 4, 5]) expect(new Set(swiss.filter((m) => m.round === round).flatMap((m) => [m.teamA, m.teamB])).size).toBe(12);
    expect(new Set(matches.map(({ id }) => id)).size).toBe(matches.length);
  });

  test('statistiky her sedí: skóre, vítěz a zabití jedné strany jsou smrti druhé', () => {
    for (const { id, games = [], score, status, forfeit } of matches) {
      if (status === 'finished') expect(!!games.length, id).toBe(!forfeit);
      if (games.length) expect(score, id).toEqual({ a: games.filter((g) => g.winner === 'a').length, b: games.filter((g) => g.winner === 'b').length });
      for (const { stats } of games) {
        const sum = (side: 'a' | 'b', key: 'k' | 'd') => stats[side].reduce((total, row) => total + row[key], 0);
        expect(sum('a', 'k'), id).toBe(sum('b', 'd'));
        expect(sum('b', 'k'), id).toBe(sum('a', 'd'));
        expect(new Set([...stats.a, ...stats.b].map(({ champion }) => champion)).size, id).toBe(10);
      }
    }
  });
});

test('menu a pořadí obrazovek podle zadání', () => {
  expect(RIOT_MENU.map(({ key }) => en.screens[key])).toEqual(['Matches', 'Match', 'Tournament code', 'Team', 'Registration', 'Admin', 'Rules', 'Terms', 'Privacy', 'Contact']);
  expect(CHAIN).toEqual(['login', 'registration1', 'registration2', 'registration3', 'confirm', 'admin', 'matches', 'code', 'match', 'team']);
  expect(Object.keys(SCREENS).sort()).toEqual([...CHAIN, 'teams'].sort());
  expect(neighbours('login')).toEqual({ previous: undefined, next: 'registration1' });
  expect(neighbours('team')).toEqual({ previous: 'match', next: undefined });
});
