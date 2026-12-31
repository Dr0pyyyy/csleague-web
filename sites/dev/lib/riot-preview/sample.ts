import type { Season } from '../league/import-game';
import type { Localized, Match, Team } from '../league/types';
import admin from './admin.json';
import { LOBBY_MATCH_ID } from './screens';
import season from './season.json';

/**
 * TESTOVACÍ DATA pro náhledy obrazovek ve verzi pro Riot. Nic z toho není skutečné a nic nepochází
 * z Riot API. Jména i ranky jsou vymyšlené, Riot ID mají vždy #TEST, žádní komentátoři ani účty na Discordu.
 * „Teď“ je v náhledu sobota 27. 2. 2027 večer, hraje se čtvrtfinále.
 * Přihlášky končí v DEADLINE. Semifinále a finále termín nemají (scheduledAt je null).
 *
 * season.json: týmy, zápasy a výsledky, tedy to, co smí vidět každý. Mění se po každém zápase.
 * admin.json: Riot ID celých soupisek, kódy, věk hráčů do 18 let a log. Se skutečnými daty nesmí do repa ani na web.
 */
export const RIOT_TAG = '#TEST';
export const TODAY = '2027-02-27T18:45:00+01:00';
export const DEADLINE = '2027-02-08T12:00:00+01:00';

export const seasonData = season as Season;
export const teams: Team[] = seasonData.teams;

const codes: Record<string, Match['code']> = admin.codes;
export const matches: Match[] = seasonData.matches.map((match) => ({
  ...match,
  ...(codes[match.id] && { code: codes[match.id] }),
  ...(match.id === LOBBY_MATCH_ID && { lobby: true }),
}));

/** Riot ID celých soupisek ve stejném pořadí jako hráči v season.json. */
export const rosters: Record<string, string[]> = admin.rosters;
/** Hráči ve věku 15 až 17 let: pořadí na soupisce, kdy prohlásili souhlas zástupce a kdy admin ověřil vyžádaný doklad. Vidí jen admin. */
export const minors: Record<string, { player: number; declaredAt: string; proofAt?: string }[]> = admin.minors;
/** Zveřejněné vyloučení: jen herní jméno a délka, žádné jméno, důvod ani tým. */
export const exclusions = [{ gameName: 'Odpojovac', from: '2027-02-20T12:00:00+01:00' }];
export const adminLog: { at: string; who: string; text: Localized }[] = admin.log;

/** Předvyplněná přihláška. Jméno a e-mail jsou zjevně testovací, example.com nikomu nepatří. */
export const registration = {
  team: teams[0]!,
  captain: { name: { cs: 'Testovací kapitán', en: 'Test Captain' }, email: 'captain@example.com' },
  roster: teams[0]!.players.slice(0, 5).map(({ role, gameName }) => ({
    role,
    riotId: `${gameName}${RIOT_TAG}`,
    status: role === 'bot' ? ('pending' as const) : ('verified' as const),
  })),
};

/** Hráč, který si otevřel odkaz z e-mailu: Mid týmu Nexus Ninjas, na soupisce třetí. */
export const invitation = { team: teams[0]!, playerIndex: 2 };

export const findTeam = (slug: string): Team => {
  const team = teams.find((item) => item.slug === slug);
  if (!team) throw new Error(`Neznámý tým: ${slug}`);
  return team;
};
