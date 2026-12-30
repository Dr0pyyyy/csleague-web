import { isRiot } from './variant';

/** Nastavení webu z prostředí. SITE_* se čtou při buildu. */
export const siteUrl = (
  process.env.SITE_URL || (isRiot ? 'https://riot.csleague.cz' : 'https://csleague.cz')
).replace(/\/+$/, '');
/** Vyhledávače pustí jen ostrý veřejný web. Verze pro Riot má noindex vždy. */
export const isIndexed = process.env.SITE_ENV === 'production' && !isRiot;
export const showDevBar = process.env.SITE_DEV_BAR === '1';
