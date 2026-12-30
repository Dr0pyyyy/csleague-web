/**
 * Varianta webu se volí při buildu (SITE_VARIANT=riot). Výchozí je veřejný web.
 * Verze pro Riot má vlastní menu a navíc náhledy obrazovek s testovacími daty (soubory *.riot.tsx).
 */
export const isRiot = process.env.SITE_VARIANT === 'riot';
