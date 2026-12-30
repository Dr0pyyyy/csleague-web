import type { Match, Player, Role, Team } from '../league/types';

/**
 * TESTOVACÍ DATA pro náhledy obrazovek ve verzi pro Riot. Nic z toho není skutečné a nic nepochází
 * z Riot API. Riot ID mají vždy #TEST, žádné hodnocení, žádní komentátoři ani účty na Discordu.
 * „Teď“ je v náhledu pátek 19. 2. 2027 večer.
 */
export const RIOT_TAG = '#TEST';
export const TODAY = '2027-02-19T18:45:00+01:00';

const ROLES: Role[] = ['top', 'jungle', 'mid', 'bot', 'support'];
/** Tým bez souhlasu se zveřejněním: bez jmen, ukáže se jako „Hráč 1–5“. */
const anonymous: Player[] = ROLES.map((role) => ({ role }));

export const teams: Team[] = [
  {
    slug: 'nexus-ninjas', name: 'Nexus Ninjas', tag: 'NN', server: 'EUNE', group: 'A', registeredAt: '2027-02-03T12:00:00+01:00', hasLogo: true,
    players: [
      { role: 'top', gameName: 'Kamenolom' },
      { role: 'jungle', gameName: 'Jungle Diff' },
      { role: 'mid', gameName: 'Vltavin' },
      { role: 'bot', gameName: 'Rybar z Brna' },
      { role: 'support', gameName: 'Wardovac' },
      { role: 'sub1' },
    ],
  },
  { slug: 'brno-blitz', name: 'Brno Blitz', tag: 'BB', server: 'EUNE', group: 'A', registeredAt: '2027-02-04T12:00:00+01:00', players: anonymous },
  { slug: 'tatra-titans', name: 'Tatra Titans', tag: 'TT', server: 'EUNE', group: 'A', registeredAt: '2027-02-02T12:00:00+01:00', players: anonymous },
  { slug: 'mid-or-feed', name: 'Mid or Feed', tag: 'MF', server: 'EUNE', group: 'A', registeredAt: '2027-02-05T12:00:00+01:00', players: anonymous },
  { slug: 'flash-do-kamene', name: 'Flash do kamene', tag: 'FK', server: 'EUNE', group: 'B', registeredAt: '2027-02-01T12:00:00+01:00', players: anonymous },
  { slug: 'vltava-vipers', name: 'Vltava Vipers', tag: 'VV', server: 'EUNE', group: 'B', registeredAt: '2027-02-06T12:00:00+01:00', players: anonymous },
  { slug: 'dunaj-drakes', name: 'Dunaj Drakes', tag: 'DD', server: 'EUNE', group: 'B', registeredAt: '2027-02-03T12:00:00+01:00', players: anonymous },
  { slug: 'baron-bandits', name: 'Baron Bandits', tag: 'BA', server: 'EUNE', group: 'B', registeredAt: '2027-02-07T12:00:00+01:00', players: anonymous },
];

const slugs = Object.fromEntries(teams.map((team) => [team.tag, team.slug]));
const ADMIN = 'Ondřej Martinek';

function match(a: string, b: string, phase: Match['phase'], scheduledAt: string, rest: Partial<Match> = {}): Match {
  return {
    id: `${a}-${b}`.toLowerCase(),
    phase, scheduledAt: `${scheduledAt}:00+01:00`,
    teamA: slugs[a]!, teamB: slugs[b]!,
    format: 'Bo1', status: 'scheduled', admin: ADMIN, ...rest,
  };
}

export const matches: Match[] = [
  match('NN', 'MF', 'groupA', '2027-02-17T18:00', {
    status: 'finished', score: { a: 1, b: 0 }, durationSec: 31 * 60 + 12,
    game: {
      durationSec: 31 * 60 + 12,
      winner: 'a',
      bans: { a: 5, b: 5 },
      stats: {
        a: [
          { champion: "K'Sante", k: 3, d: 1, a: 7, gold: 12400 },
          { champion: 'Vi', k: 4, d: 2, a: 9, gold: 11800 },
          { champion: 'Azir', k: 6, d: 1, a: 5, gold: 14100 },
          { champion: 'Jinx', k: 7, d: 0, a: 6, gold: 15200 },
          { champion: 'Nautilus', k: 1, d: 2, a: 15, gold: 8900 },
        ],
        b: [
          { champion: 'Gnar', k: 1, d: 5, a: 3, gold: 10100 },
          { champion: 'Lee Sin', k: 2, d: 4, a: 2, gold: 9700 },
          { champion: 'Syndra', k: 2, d: 4, a: 1, gold: 11000 },
          { champion: "Kai'Sa", k: 1, d: 5, a: 3, gold: 11600 },
          { champion: 'Rakan', k: 0, d: 3, a: 5, gold: 7200 },
        ],
      },
      events: [
        { time: '31:12', key: true, text: { cs: 'Nexus padá. Nexus Ninjas vítězí 1 : 0.', en: 'The Nexus falls. Nexus Ninjas win 1 : 0.' } },
        { time: '29:40', text: { cs: 'NN zakládají Baron Nashor, MF to nestíhá kontrovat.', en: 'NN start Baron Nashor, MF cannot contest it in time.' } },
        { time: '24:05', key: true, text: { cs: 'Teamfight u draka: 4 : 1 pro NN, Vltavin na Aziru triple kill.', en: 'Teamfight at the dragon: 4 : 1 for NN, triple kill for Vltavin on Azir.' } },
        { time: '21:30', text: { cs: 'MF berou Heralda a boří první věž na topu.', en: 'MF take the Herald and destroy the first tower in the top lane.' } },
        { time: '14:02', text: { cs: 'Pauza 2:40 na straně MF, výpadek připojení. Povoleno adminem.', en: 'Pause of 2:40 on the MF side, connection loss. Approved by an admin.' } },
        { time: '8:40', text: { cs: 'První drak (Infernal) pro NN.', en: 'First dragon (Infernal) for NN.' } },
        { time: '3:12', key: true, text: { cs: 'First Blood: Jungle Diff gankuje mid, Vltavin zabíjí Syndru.', en: 'First Blood: Jungle Diff ganks mid, Vltavin kills Syndra.' } },
        { time: '0:00', text: { cs: 'Hra začíná. Draft: NN na modré straně.', en: 'The game starts. Draft: NN on the blue side.' } },
      ],
      adminNote: { cs: 'pauza 2:40 (MF, výpadek připojení) povolena', en: 'pause of 2:40 (MF, connection loss) approved' },
    },
  }),
  match('TT', 'BB', 'groupA', '2027-02-17T19:00', { status: 'finished', score: { a: 0, b: 1 }, durationSec: 28 * 60 + 47 }),
  match('FK', 'BA', 'groupB', '2027-02-19T18:00', { status: 'live', liveClock: '23:41' }),
  match('VV', 'DD', 'groupB', '2027-02-19T19:00', { code: { value: 'TEST-CODE-VV-DD-G1', generatedAt: '18:45' } }),
  match('MF', 'TT', 'groupA', '2027-02-19T20:00'),
  match('FK', 'VV', 'groupB', '2027-02-21T17:00'),
  match('BB', 'MF', 'groupA', '2027-02-21T18:00'),
  match('NN', 'TT', 'groupA', '2027-02-21T19:00', { code: { value: 'TEST-CODE-NN-TT-G1', generatedAt: '18:45' } }),
  match('BA', 'DD', 'groupB', '2027-02-24T18:00'),
  match('DD', 'FK', 'groupB', '2027-02-26T18:00'),
  match('BA', 'VV', 'groupB', '2027-02-26T19:00'),
  match('BB', 'NN', 'groupA', '2027-02-26T20:00'),
];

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

export const adminLog = [
  { time: '18:45', who: 'Ondřej M.', text: { cs: 'Vygeneroval tournament code pro VV – DD', en: 'Generated the tournament code for VV – DD' } },
  { time: '18:31', who: 'Adam K.', text: { cs: 'Změna soupisky TT: náhradník 2 přidán, schváleno', en: 'TT roster change: substitute 2 added, approved' } },
  { time: '17:58', who: 'system', text: { cs: 'Rate limit 80 % (method tournament-v5), zpomaleno', en: 'Rate limit 80 % (method tournament-v5), slowed down' } },
  { time: '17:45', who: 'system', text: { cs: 'Vygeneroval tournament code pro FK – BA', en: 'Generated the tournament code for FK – BA' } },
] as const;

export const findTeam = (slug: string): Team => {
  const team = teams.find((item) => item.slug === slug);
  if (!team) throw new Error(`Neznámý tým: ${slug}`);
  return team;
};
