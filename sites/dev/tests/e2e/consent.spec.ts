import AxeBuilder from '@axe-core/playwright';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { localePath } from '../../i18n/paths';
import { CONSENT_COOKIE, parseConsent } from '../../lib/consent';
import baseCs from '../../messages/cs.json' with { type: 'json' };
import baseEn from '../../messages/en.json' with { type: 'json' };
import { decide, watch } from './helpers';

/** Běží proti veřejné verzi i verzi pro Riot. */
const LOCALES = { cs: baseCs.cookies, en: baseEn.cookies };
const isRiot = () => test.info().project.name.startsWith('riot-');
const home = (locale: 'cs' | 'en') => (locale === 'en' ? '/en' : isRiot() ? '/cs' : '/');
const bar = (page: Page) => page.locator('.consent-bar');
const panel = (page: Page) => page.locator('.consent-settings');
const footerLink = (page: Page) => page.locator('footer').getByRole('button', { name: 'Cookies', exact: true });
const button = (page: Page, name: string) => page.locator('.consent').getByRole('button', { name, exact: true });
const saved = async (context: BrowserContext) => (await context.cookies()).filter(({ name }) => name === CONSENT_COOKIE);
const choice = async (context: BrowserContext) => parseConsent((await saved(context))[0]?.value);
const axe = async (page: Page) => {
  // Během 150ms objevení by axe naměřil nižší kontrast.
  await page.locator('.consent').evaluate((node) => Promise.all(node.getAnimations().map(({ finished }) => finished)));
  const { violations } = await new AxeBuilder({ page }).include('.consent').analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
};

for (const locale of ['cs', 'en'] as const) {
  const t = LOCALES[locale];

  test(`lišta ${locale}: první návštěva a „${t.necessaryOnly}“`, async ({ page, context }) => {
    const { problems } = watch(page);
    const response = await page.goto(home(locale), { waitUntil: 'networkidle' });
    // V HTML ze serveru lišta není, vykreslí ji až prohlížeč.
    expect(await response!.text()).not.toContain('consent-bar');
    await expect(bar(page)).toContainText(t.introNoAnalytics);
    await expect(bar(page)).toHaveAttribute('aria-label', t.settingsTitle);
    await expect(bar(page).getByRole('button')).toHaveText([t.acceptAll, t.necessaryOnly, t.settings]);
    expect(await page.evaluate(() => document.activeElement === document.body), 'nekrade fokus').toBe(true);
    expect(await saved(context)).toEqual([]);

    await button(page, t.necessaryOnly).click();
    await expect(bar(page)).toHaveCount(0);
    expect(await choice(context)).toMatchObject({ v: 1, necessary: true, embeds: false, analytics: false });
    const [cookie] = await saved(context);
    expect(cookie).toMatchObject({ path: '/', httpOnly: false, sameSite: 'Lax' });
    const days = (cookie!.expires - Date.now() / 1000) / 86400;
    // WebKit cookies zapsané skriptem zkracuje na 7 dní.
    if (test.info().project.use.browserName === 'chromium') expect(days).toBeGreaterThan(364);

    // Před obnovením: WebKit při něm vždy vypíše upozornění na COEP, které s lištou nesouvisí.
    expect(problems).toEqual([]);

    await page.reload({ waitUntil: 'networkidle' });
    await expect(footerLink(page)).toBeVisible();
    await expect(bar(page)).toHaveCount(0);
  });

  test(`panel ${locale}: z lišty vypnuté, z patičky uložený stav`, async ({ page, context }) => {
    await page.goto(home(locale), { waitUntil: 'networkidle' });
    await button(page, t.settings).click();
    await expect(bar(page)).toHaveCount(0);
    await expect(panel(page).getByRole('heading', { level: 2 })).toBeFocused();
    // Měření návštěvnosti web nemá, proto jen dvě kategorie.
    const switches = panel(page).getByRole('switch');
    await expect(switches).toHaveCount(2);
    const [necessary, embeds] = [switches.nth(0), switches.nth(1)];
    await expect(necessary).toHaveAccessibleName(t.categories.necessary.title);
    await expect(necessary).toHaveAttribute('aria-checked', 'true');
    await expect(necessary).toHaveAttribute('aria-disabled', 'true');
    await expect(embeds).toHaveAccessibleName(t.categories.embeds.title);
    await expect(embeds).toHaveAttribute('aria-checked', 'false');
    await axe(page);

    // Esc bez uložení: volba pořád není, lišta je zpátky i s fokusem.
    await embeds.click();
    await page.keyboard.press('Escape');
    await expect(panel(page)).toHaveCount(0);
    await expect(bar(page)).toBeVisible();
    expect(await saved(context)).toEqual([]);

    await button(page, t.settings).click();
    await expect(embeds).toHaveAttribute('aria-checked', 'false');
    await necessary.click({ force: true });
    await expect(necessary).toHaveAttribute('aria-checked', 'true');
    await embeds.click();
    await button(page, t.save).click();
    await expect(page.locator('.consent')).toHaveCount(0);
    expect(await choice(context)).toMatchObject({ embeds: true, analytics: false });

    await page.reload({ waitUntil: 'networkidle' });
    await footerLink(page).click();
    await expect(panel(page)).toHaveAttribute('aria-modal', 'false');
    await expect(embeds).toHaveAttribute('aria-checked', 'true');
    // Esc změnu zahodí a vrátí fokus na odkaz.
    await embeds.click();
    await page.keyboard.press('Escape');
    await expect(footerLink(page)).toBeFocused();
    expect(await choice(context)).toMatchObject({ embeds: true });
    await footerLink(page).click();
    await expect(embeds).toHaveAttribute('aria-checked', 'true');
    await embeds.click();
    await button(page, t.save).click();
    expect(await choice(context)).toMatchObject({ embeds: false });
    await footerLink(page).click();
    await button(page, t.acceptAll).click();
    await expect(page.locator('.consent')).toHaveCount(0);
    expect(await choice(context)).toMatchObject({ embeds: true, analytics: false });
  });

  test(`odkaz z lišty ${locale} vede na kapitolu Cookies`, async ({ page }) => {
    await page.goto(home(locale), { waitUntil: 'networkidle' });
    await bar(page).getByRole('link', { name: t.privacy }).click();
    await expect(page).toHaveURL(localePath('/ochrana-udaju#cookies', locale));
    await expect(page.locator('[id="cookies"]')).toHaveText(locale === 'cs' ? 'Soubory cookies' : 'Cookies');
    await expect(page.locator('[id="cookies"]')).toBeInViewport();
    await expect(page.locator('[id="12"]')).toContainText('csl_consent');
    await expect(page.locator('.toc-scroll [aria-current]')).toHaveText(/^12/);
  });
}

test('jiná verze nebo poškozená cookie lištu znovu zobrazí', async ({ page, context }) => {
  await decide(context);
  await page.goto('/en', { waitUntil: 'networkidle' });
  await expect(footerLink(page)).toBeVisible();
  await expect(bar(page)).toHaveCount(0);
  await decide(context, { v: 0 });
  await page.reload();
  await expect(bar(page)).toBeVisible();
  await context.addCookies([{ name: CONSENT_COOKIE, value: '%7Bchyba', url: test.info().project.use.baseURL! }]);
  await page.reload();
  await expect(bar(page)).toBeVisible();
});

test('bez cookies volba platí aspoň do obnovení stránky', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(document, 'cookie', { get: () => '', set: () => {} }));
  await page.goto('/en', { waitUntil: 'networkidle' });
  await button(page, LOCALES.en.acceptAll).click();
  await expect(bar(page)).toHaveCount(0);
  await footerLink(page).click();
  await expect(panel(page).getByRole('switch').nth(1)).toHaveAttribute('aria-checked', 'true');
});

test('klávesnice: pořadí, fokus a uložení', async ({ page, context, browserName }) => {
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  const t = LOCALES.en;
  await page.goto('/en', { waitUntil: 'networkidle' });
  await expect(bar(page)).toBeVisible();
  await page.keyboard.press(tab); // přeskočit na obsah
  await page.keyboard.press(tab);
  await expect(bar(page).getByRole('link', { name: t.privacy })).toBeFocused();
  for (const name of [t.acceptAll, t.necessaryOnly, t.settings]) {
    await page.keyboard.press(tab);
    await expect(button(page, name)).toBeFocused();
    expect(await button(page, name).evaluate((node) => [getComputedStyle(node).outlineStyle, getComputedStyle(node).outlineWidth])).toEqual(['solid', '2px']);
  }
  await page.keyboard.press('Enter');
  await expect(panel(page).getByRole('heading', { level: 2 })).toBeFocused();
  await page.keyboard.press(tab);
  await page.keyboard.press(tab);
  await expect(panel(page).getByRole('switch').nth(1)).toBeFocused();
  await page.keyboard.press('Space');
  await page.keyboard.press(tab);
  await expect(button(page, t.save)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('.consent')).toHaveCount(0);
  expect(await choice(context)).toMatchObject({ embeds: true });
});

test('rozměry: lišta i panel se vejdou, stránka jde pod nimi číst až do konce', async ({ page }) => {
  test.setTimeout(60_000);
  // Hotová stránka a ve verzi pro Riot i náhled, který má dole vlastní lištu.
  for (const path of isRiot() ? ['/en', '/en/matches/nn-mf'] : ['/en']) {
    await page.goto(path, { waitUntil: 'networkidle' });
    for (const [width, height] of [[320, 568], [375, 667], [664, 390], [768, 1024], [1024, 420], [1280, 800], [1440, 900]] as const) {
      await page.setViewportSize({ width, height });
      for (const [box, size] of [[bar(page), 520], [panel(page), 560]] as const) {
        const name = `${path} ${width}×${height} ${size}`;
        await expect(box, name).toBeVisible();
        const preview = await page.locator('.preview-bar').evaluateAll((nodes) => nodes[0]?.getBoundingClientRect().height ?? 0);
        const { x, y, width: w, height: h } = (await box.boundingBox())!;
        const gap = width < 768 ? 0 : 32;
        expect(Math.round(x), name).toBe(gap);
        expect(Math.round(w), name).toBe(gap ? size : width);
        expect(Math.round(y + h), name).toBe(height - gap - preview);
        expect(y, name).toBeGreaterThanOrEqual(0);
        expect(await box.evaluate((node) => node.scrollWidth - node.clientWidth), name).toBeLessThanOrEqual(0);
        expect(await box.evaluate((node) => [getComputedStyle(node).borderRadius, getComputedStyle(node).boxShadow])).toEqual(['0px', 'none']);
        // Všechna tlačítka jsou dosažitelná, i když se lišta musí posunout uvnitř.
        for (const item of await box.getByRole('button').all()) {
          await item.scrollIntoViewIfNeeded();
          await expect(item, name).toBeInViewport({ ratio: 0.95 }); // posun se zaokrouhluje, chybí zlomek pixelu
        }
        // Konec patičky není na konci stránky pod lištou.
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        await expect
          .poll(() => page.evaluate(() => document.querySelector('footer')!.getBoundingClientRect().bottom - document.querySelector('.consent')!.getBoundingClientRect().top), name)
          .toBeLessThan(1); // posun stránky se zaokrouhluje na celé pixely
        if (size === 520) await box.getByRole('button').last().click();
        else await page.keyboard.press('Escape');
      }
    }
  }
});

test('reduced motion: bez animace, jinak 150 ms', async ({ page }) => {
  await page.goto('/en');
  await expect(bar(page)).toHaveCSS('animation-duration', '0.15s');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(bar(page)).toHaveCSS('animation-name', 'none');
});

test('stránka zápasu nemá před souhlasem ani po něm iframe, dokud nemá záznam', async ({ page }) => {
  test.skip(!isRiot(), 'zápas je zatím jen ve verzi pro Riot');
  const { problems } = watch(page); // hlídá i požadavky mimo web
  await page.goto('/en/matches/nn-mf', { waitUntil: 'networkidle' });
  await expect(page.locator('iframe')).toHaveCount(0);
  await button(page, LOCALES.en.acceptAll).click();
  await expect(bar(page)).toHaveCount(0);
  await expect(page.locator('iframe')).toHaveCount(0);
  expect(problems).toEqual([]);
});

test('CSP pouští jen dva přehrávače', async ({ request }) => {
  const csp = (await request.get('/en')).headers()['content-security-policy']!;
  expect(csp.split('; ').filter((part) => part.startsWith('frame-src'))).toEqual(['frame-src https://player.twitch.tv https://www.youtube-nocookie.com']);
  expect(csp.replace(/frame-src [^;]+/, '')).not.toMatch(/https:|\*/);
});
