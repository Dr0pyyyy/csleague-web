/**
 * Jediný zdroj adres. Klíč je česká adresa a zároveň složka v app/[locale], hodnota anglická.
 * Řídí se jím menu, patička, přepínač jazyka, přesměrování, canonical, hreflang i sitemapa.
 * V kódu se všude píše česká adresa a přes localePath() se přeloží.
 */
export const ROUTES = {
  '/': '/',
  '/zapasy': '/matches',
  '/tymy': '/teams',
  '/first-blood': '/first-blood',
  '/pravidla': '/rules',
  '/prihlaska': '/register',
  '/vip': '/vip',
  '/podminky': '/terms',
  '/ochrana-udaju': '/privacy',
  '/kontakt': '/contact',
} as const;

/**
 * Obrazovky, které zatím existují jen ve verzi pro Riot jako náhled (page.riot.tsx).
 * Na veřejném webu vracejí 404. Hotovou stránku bez parametru přesuň do ROUTES.
 */
export const PREVIEW_ROUTES = {
  '/zapasy/[id]': '/matches/[id]',
  '/zapasy/[id]/kod': '/matches/[id]/code',
  '/tymy/[slug]': '/teams/[slug]',
  '/prihlaska/soupiska': '/register/roster',
  '/prihlaska/souhlasy': '/register/consents',
  '/potvrzeni/[token]': '/confirm/[token]',
  '/souhlas/[token]': '/consent/[token]',
  '/prihlaseni': '/login',
  '/admin': '/admin',
  '/admin/zapasy': '/admin/matches',
  '/admin/tymy': '/admin/teams',
  '/admin/kody': '/admin/codes',
  '/admin/vysledky': '/admin/results',
  '/admin/souhlasy': '/admin/consents',
  '/admin/log': '/admin/log',
  '/admin/api': '/admin/api',
} as const;

/** Zkratky, které jen přesměrují na kotvu úvodní stránky. */
export const SHORTCUTS = { '/kdo-jsme': '/who-we-are' } as const;

/** Kotvy a id. Číselné (#3-2) jsou v obou jazycích stejné a tady nejsou. */
export const ANCHORS = {
  obsah: 'content',
  'kdo-jsme': 'who-we-are',
  'kde-jsme': 'where-we-are',
  tabulka: 'standings',
  playoff: 'play-offs',
  poradatel: 'organiser',
  'kam-psat': 'where-to-write',
  'riot-games': 'riot-games',
  vysledek: 'result',
  cookies: 'cookies',
} as const;

export type SitePath = keyof typeof ROUTES;
export type Anchor = keyof typeof ANCHORS;
/** Stránky veřejného webu. */
export const PATHS = Object.keys(ROUTES) as SitePath[];
/** Hotové stránky, které jsou stejné i ve verzi pro Riot. */
export const FINISHED_PATHS = ['/', '/pravidla', '/podminky', '/ochrana-udaju', '/kontakt'] as const satisfies readonly SitePath[];
