import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { CONSENT_COOKIE, consentValue, createConsent, parseConsent } from '../../lib/consent';
import cs from '../../messages/cs.json' with { type: 'json' };

/**
 * Cookie lišta na statické stránce csleague.cz (sites/main). Vlastní testy ta složka nemá.
 * Soubory se čtou z disku pod adresou https://csleague.cz, na skutečný web se nic neposílá.
 */
const SITE = 'https://csleague.cz/';
const ROOT = join(import.meta.dirname, '../../../main');
const TYPES: Record<string, string> = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.webm': 'video/webm', '.woff2': 'font/woff2' };
const t = cs.cookies;
const bar = (page: Page) => page.locator('.consent-bar');
const panel = (page: Page) => page.locator('.consent-settings');
const foreign: string[] = [];

test.beforeEach(async ({ page }) => {
  foreign.length = 0;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/*', async (route) => {
    const { origin, pathname } = new URL(route.request().url());
    if (`${origin}/` !== SITE) {
      foreign.push(route.request().url());
      return route.abort();
    }
    const file = pathname === '/' ? 'index.html' : pathname.slice(1);
    return route.fulfill({ contentType: TYPES[extname(file)], body: await readFile(join(ROOT, file)) });
  });
});

test('coming soon: lišta, volba a formát cookie jako v plném webu', async ({ page, context }) => {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  await page.goto(SITE);
  await expect(bar(page)).toBeVisible();
  await expect(bar(page).locator('p')).toHaveText(t.introNoAnalytics);
  await expect(bar(page).getByRole('button')).toHaveText([t.acceptAll, t.necessaryOnly, t.settings]);
  await expect(page.locator('a, iframe')).toHaveCount(0);
  const axe = async () => {
    const { violations } = await new AxeBuilder({ page }).include('.consent:not([hidden])').analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
  };
  await axe();
  await bar(page).getByRole('button', { name: t.necessaryOnly }).click();
  await expect(bar(page)).toBeHidden();
  const cookie = (await context.cookies()).find(({ name }) => name === CONSENT_COOKIE)!;
  expect(cookie).toMatchObject({ domain: 'csleague.cz', path: '/', secure: true, httpOnly: false, sameSite: 'Lax' });
  const { ts, ...rest } = parseConsent(cookie.value)!;
  expect(rest).toEqual({ v: 1, necessary: true, embeds: false, analytics: false });
  expect(ts).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/);

  await page.reload();
  await expect(bar(page)).toBeHidden();
  const open = page.getByRole('button', { name: 'Cookies', exact: true });
  await open.click();
  await expect(panel(page).getByRole('heading', { level: 2 })).toBeFocused();
  await expect(panel(page).locator('h3')).toHaveText([t.categories.necessary.title, t.categories.embeds.title]);
  for (const text of [t.categories.necessary.desc, t.categories.necessary.meta, t.categories.embeds.desc, t.categories.embeds.meta]) await expect(panel(page)).toContainText(text);
  await axe();
  const embeds = panel(page).getByRole('switch').nth(1);
  await embeds.click();
  await page.keyboard.press('Escape');
  await expect(panel(page)).toBeHidden();
  await expect(open).toBeFocused();
  await open.click();
  await expect(embeds).toHaveAttribute('aria-checked', 'false');
  await embeds.click();
  await panel(page).getByRole('button', { name: t.save }).click();
  await expect(panel(page)).toBeHidden();
  expect(parseConsent((await context.cookies())[0]!.value)).toMatchObject({ embeds: true });
  expect([problems, foreign]).toEqual([[], []]);
});

test('coming soon: volba z plného webu platí, jiná verze ne', async ({ page, context }) => {
  const consent = createConsent({ embeds: true, analytics: false });
  const set = (v: number) => context.addCookies([{ name: CONSENT_COOKIE, value: consentValue({ ...consent, v }), url: SITE }]);
  await set(1);
  await page.goto(SITE);
  await expect(bar(page)).toBeHidden();
  await page.getByRole('button', { name: 'Cookies', exact: true }).click();
  await expect(panel(page).getByRole('switch').nth(1)).toHaveAttribute('aria-checked', 'true');
  await set(0);
  await page.reload();
  await expect(bar(page)).toBeVisible();
});

test('coming soon: rozměry a stejné místo všeho ostatního', async ({ page, context }) => {
  await page.goto(SITE);
  const layout = () => page.locator('.year, .flag, .glow, .fade, .brand, .brand span, .headline, main').evaluateAll((nodes) => nodes.map((n) => [n.className, JSON.stringify(n.getBoundingClientRect())]));
  for (const [width, height] of [[320, 568], [375, 667], [390, 844], [664, 390], [768, 1024], [1024, 420], [1280, 800], [1440, 900], [2560, 1080]] as const) {
    const name = `${width}×${height}`;
    await page.setViewportSize({ width, height });
    for (const [box, size] of [[bar(page), 520], [panel(page), 560]] as const) {
      await expect(box, name).toBeVisible();
      const { x, y, width: w, height: h } = (await box.boundingBox())!;
      const gap = width < 768 ? 0 : 32;
      expect([x, w, Math.round(y + h)], name).toEqual([gap, gap ? size : width, height - gap]);
      expect(y, name).toBeGreaterThanOrEqual(0);
      for (const item of await box.getByRole('button').all()) {
        await item.scrollIntoViewIfNeeded();
        await expect(item, name).toBeInViewport({ ratio: 0.95 }); // posun se zaokrouhluje, chybí zlomek pixelu
      }
      if (size === 520) await box.getByRole('button', { name: t.settings }).click();
      else await page.keyboard.press('Escape');
    }
    // Bez lišty a odkazu je stránka na pixel stejná.
    const withConsent = await layout();
    const link = (await page.locator('.consent-open').boundingBox())!;
    const covered = await page.locator('.year, .brand, .headline').evaluateAll(
      (nodes, a) => nodes.filter((n) => {
        const range = document.createRange();
        range.selectNodeContents(n);
        const b = range.getBoundingClientRect();
        return a.x < b.right && a.x + a.width > b.left && a.y < b.bottom && a.y + a.height > b.top;
      }).map((n) => n.className),
      link,
    );
    expect(covered, `${name}: odkaz nic nepřekrývá`).toEqual([]);
    const style = await page.addStyleTag({ content: '.consent, .consent-open { display: none !important }' });
    expect(await layout(), name).toEqual(withConsent);
    await style.evaluate((node) => (node as Element).remove());
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), name).toBeLessThanOrEqual(0);
  }
  expect(await context.cookies()).toEqual([]);
});
