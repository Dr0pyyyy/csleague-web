export const EMAIL = 'info@csleague.cz';
/** Stránky, jejichž obsah přijde v další fázi: zatím nadpis a jedna věta. */
export const SIMPLE_PATHS = ['/zapasy', '/tymy', '/first-blood', '/prihlaska', '/vip'] as const;
export type SimplePath = (typeof SIMPLE_PATHS)[number];

/** Klíče odpovídají messages/*.json → nav. */
export const HEADER_LINKS = [
  { key: 'matches', href: '/zapasy' },
  { key: 'standings', href: '/zapasy#tabulka' },
  { key: 'teams', href: '/tymy' },
  { key: 'firstBlood', href: '/first-blood' },
  { key: 'rules', href: '/pravidla' },
  { key: 'about', href: '/#kdo-jsme' },
  { key: 'vip', href: '/vip' },
  // Discord otevíráme v lednu 2027, do té doby odkaz vede na Kontakt.
  { key: 'discord', href: '/kontakt#kam-psat' },
] as const;

/** Místo adresy: položka v patičce, která otevře nastavení cookies. */
export const COOKIE_SETTINGS = 'cookie-settings';

export const FOOTER_COLUMNS = [
  {
    key: 'league',
    links: [
      { key: 'matches', href: '/zapasy' },
      { key: 'standings', href: '/zapasy#tabulka' },
      { key: 'teams', href: '/tymy' },
      { key: 'rules', href: '/pravidla' },
      { key: 'about', href: '/#kdo-jsme' },
    ],
  },
  {
    key: 'tournament',
    links: [
      { key: 'firstBlood', href: '/first-blood' },
      { key: 'register', href: '/prihlaska' },
      { key: 'playIns', href: '/first-blood#3-3' },
    ],
  },
  {
    key: 'legal',
    links: [
      { key: 'contact', href: '/kontakt' },
      { key: 'terms', href: '/podminky' },
      { key: 'privacy', href: '/ochrana-udaju' },
      { key: 'cookies', href: COOKIE_SETTINGS },
      { key: 'deletion', href: '/ochrana-udaju#7' },
    ],
  },
] as const;

// Povinné texty z kapitoly 10. Neupravovat a nepřekládat, na každé stránce jsou oba.
export const RIOT_NOTICE_CS =
  'CSL není oficiální akcí Riot Games a Riot Games ji nepodporuje ani neschvaluje. League of Legends a Riot Games jsou ochranné známky společnosti Riot Games, Inc. Zveřejňujeme pouze výsledky zápasů ligy a aktuální herní jména hráčů, kteří k tomu dali souhlas.';
export const RIOT_NOTICE_EN =
  "CSL isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.";
