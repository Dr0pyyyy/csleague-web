import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { CONSENT_COOKIE, consentValue, createConsent, type Consent } from '../../lib/consent';
import { RIOT_NOTICE_CS } from '../../lib/site';
import { findCzech } from '../source';

/** Uloží volbu cookies předem, aby lišta nepřekážela testům, které se jí netýkají. */
export const decide = (context: BrowserContext, choice: Partial<Consent> = {}) =>
  context.addCookies([
    {
      name: CONSENT_COOKIE,
      value: consentValue({ ...createConsent({ embeds: false, analytics: false }), ...choice }),
      url: test.info().project.use.baseURL!,
    },
  ]);

/** Hlídá konzoli a síť; zavolat před načtením stránky. */
export function watch(page: Page) {
  const problems: string[] = [];
  const requests: string[] = [];
  const { origin } = new URL(test.info().project.use.baseURL!);
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && problems.push(`konzole: ${m.text()}`));
  page.on('pageerror', (e) => problems.push(`chyba: ${e.message}`));
  page.on('request', (r) => {
    requests.push(r.url());
    if (!r.url().startsWith(`${origin}/`) && !/^(data|blob):/.test(r.url())) problems.push(`cizí požadavek: ${r.url()}`);
  });
  page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()}: ${r.url()}`));
  page.on('requestfailed', (r) => {
    // Zrušené přednačtení nebo dočítání videa není chyba.
    const reason = r.failure()?.errorText ?? '';
    if (!/abort|cancel/i.test(reason)) problems.push(`selhalo: ${r.url()} ${reason}`);
  });
  return { problems, requests };
}

/**
 * Anglická stránka nesmí mít nic česky kromě českého upozornění Riotu a odkazů na českou verzi.
 * Kontroluje i skryté texty: titulek, popis, alt a popisky pro čtečky.
 */
export async function expectEnglishOnly(page: Page) {
  const { czechParts, texts } = await page.evaluate(() => {
    const parts = [...document.querySelectorAll('body [lang]:not([lang=en])')];
    const links = parts.filter((node) => node.matches('a[hreflang=cs]'));
    const czechParts = parts.filter((node) => !links.includes(node)).map((node) => node.textContent);
    const skip = (node: Element | null) => !!node?.closest('[lang=cs], script, style');
    const texts = [document.title];
    for (const meta of document.querySelectorAll('meta[name=description], meta[property^="og:"], meta[name^="twitter:"]')) {
      texts.push(meta.getAttribute('content') ?? '');
    }
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) if (!skip(walker.currentNode.parentElement)) texts.push(walker.currentNode.textContent ?? '');
    for (const node of document.querySelectorAll('body *')) {
      for (const name of ['alt', 'aria-label', 'title', 'placeholder']) if (!skip(node)) texts.push(node.getAttribute(name) ?? '');
    }
    return { czechParts, texts };
  });
  // Stejné upozornění je v patičce a na Kontaktu ještě v textu.
  expect(new Set(czechParts)).toEqual(new Set([RIOT_NOTICE_CS]));
  expect(texts.filter((text) => findCzech(text))).toEqual([]);
}
