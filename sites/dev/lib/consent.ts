/**
 * Volba v cookie liště. Stejnou cookie i formát používá statický web csleague.cz (sites/main/consent.js),
 * aby volba platila i po výměně za plný web. Při změně uprav obojí.
 */
export const CONSENT_COOKIE = 'csl_consent';
/** Zvyš, když přibude kategorie: stará volba přestane platit a lišta se ukáže znovu. */
export const CONSENT_VERSION = 1;
const MAX_AGE = 365 * 24 * 60 * 60;

export type Choice = { embeds: boolean; analytics: boolean };
export type Consent = Choice & { v: number; necessary: true; ts: string };

export const createConsent = ({ embeds, analytics }: Choice, now = new Date()): Consent => ({
  v: CONSENT_VERSION,
  necessary: true,
  embeds,
  analytics,
  ts: now.toISOString().replace(/\.\d+Z$/, 'Z'),
});

/** Hodnota cookie z document.cookie, nebo null. */
export function findConsentCookie(cookies: string): string | null {
  const prefix = `${CONSENT_COOKIE}=`;
  return cookies.split('; ').find((item) => item.startsWith(prefix))?.slice(prefix.length) ?? null;
}

/** Poškozená hodnota nebo jiná verze se bere, jako by volba nebyla. */
export function parseConsent(value: string | null | undefined): Consent | null {
  if (!value) return null;
  try {
    const data = JSON.parse(decodeURIComponent(value)) as Partial<Consent> | null;
    if (data?.v !== CONSENT_VERSION || typeof data.embeds !== 'boolean' || typeof data.analytics !== 'boolean') return null;
    return data as Consent;
  } catch {
    return null;
  }
}

export const consentValue = (consent: Consent) => encodeURIComponent(JSON.stringify(consent));

/** Zápis do document.cookie. Secure jen na https: Safari by na http://localhost cookie zahodilo. */
export const consentCookie = (value: string, secure: boolean) =>
  `${CONSENT_COOKIE}=${value}; Path=/; Max-Age=${MAX_AGE}; SameSite=Lax${secure ? '; Secure' : ''}`;
