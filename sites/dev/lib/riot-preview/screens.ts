// Bez importu testovacích dat: tenhle soubor používá i menu, data se nesmí dostat do veřejného webu.
export const MATCH_ID = 'nn-mf';
export const CODE_MATCH_ID = 'fk-ba';
/** Zápas, do kterého se v náhledu dá vstoupit zkušebním účtem (test-lobby.ts). */
export const LOBBY_MATCH_ID = 'pp-vv';
export const TEAM_SLUG = 'nexus-ninjas';
/** Zjevně testovací token místo podepsaného odkazu z e-mailu. */
export const PLAYER_TOKEN = 'test';

/** Náhledy obrazovek ve verzi pro Riot. Popisky jsou v messages/riot-preview → screens. */
export const SCREENS = {
  login: '/prihlaseni',
  registration1: '/prihlaska',
  registration2: '/prihlaska/soupiska',
  registration3: '/prihlaska/souhlasy',
  confirm: `/potvrzeni/${PLAYER_TOKEN}`,
  consent: `/souhlas/${PLAYER_TOKEN}`,
  admin: '/admin',
  matches: '/zapasy',
  code: `/zapasy/${CODE_MATCH_ID}/kod`,
  match: `/zapasy/${MATCH_ID}`,
  teams: '/tymy',
  team: `/tymy/${TEAM_SLUG}`,
} as const;
export type Screen = keyof typeof SCREENS;

/** Části administrace. Popisky jsou v messages/riot-preview → adminPage. V řetězu Předchozí a Další stojí všechny na místě Adminu. */
export const ADMIN_SECTIONS = {
  today: SCREENS.admin,
  allMatches: '/admin/zapasy',
  teams: '/admin/tymy',
  codes: '/admin/kody',
  results: '/admin/vysledky',
  consents: '/admin/souhlasy',
  accessLog: '/admin/log',
  api: '/admin/api',
} as const;
export type AdminSection = keyof typeof ADMIN_SECTIONS;

/** Pořadí pro Předchozí a Další. Seznam týmů stojí mimo a leží mezi zápasem a týmem. */
export const CHAIN: Screen[] = ['login', 'registration1', 'registration2', 'registration3', 'confirm', 'consent', 'admin', 'matches', 'code', 'match', 'team'];

export function neighbours(screen: Screen): { previous?: Screen; next?: Screen } {
  if (screen === 'teams') return { previous: 'match', next: 'team' };
  const index = CHAIN.indexOf(screen);
  return { previous: CHAIN[index - 1], next: CHAIN[index + 1] };
}

/** Menu verze pro Riot. Klíče jsou v messages/riot-preview → screens. */
export const RIOT_MENU = [
  { key: 'matches', href: SCREENS.matches },
  { key: 'match', href: SCREENS.match },
  { key: 'code', href: SCREENS.code },
  { key: 'team', href: SCREENS.team },
  { key: 'registration', href: SCREENS.registration1, section: true },
  { key: 'admin', href: SCREENS.admin },
  { key: 'rules', href: '/pravidla' },
  { key: 'terms', href: '/podminky' },
  { key: 'privacy', href: '/ochrana-udaju' },
  { key: 'contact', href: '/kontakt' },
] as const;

/** Patička má stejné obrazovky a navíc ty, které v menu nejsou: přihlášení, stránky hráče a seznam týmů. */
export const RIOT_FOOTER = [
  { key: 'league', links: ['matches', 'match', 'code', 'teams', 'team'] },
  { key: 'registration', links: ['login', 'registration', 'confirm', 'consent', 'admin'] },
  { key: 'legal', links: ['rules', 'terms', 'privacy', 'contact'] },
] as const;

export const footerHref = (key: (typeof RIOT_FOOTER)[number]['links'][number]): string =>
  RIOT_MENU.find((item) => item.key === key)?.href ?? SCREENS[key as Screen];
