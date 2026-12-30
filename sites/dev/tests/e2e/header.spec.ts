import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { decide } from './helpers';

const header = (page: Page) => page.locator('.site-header');
const floating = (page: Page) => expect(header(page)).toHaveAttribute('data-state', 'floating');
const scrollTo = (page: Page, y: number) => page.evaluate((top) => window.scrollTo(0, top), y);
/** Počká na konec přechodů hlavičky. */
const settled = (page: Page) =>
  page.waitForFunction(() => document.querySelector('.site-header')!.getAnimations({ subtree: true }).length === 0);

test.beforeEach(({ context }) => decide(context));

for (const path of ['/pravidla', '/en/rules']) {
  test(`hlavička ${path}: po posunu plovoucí lišta, nahoře beze změny`, async ({ page }, info) => {
    await page.goto(path, { waitUntil: 'networkidle' });
    await expect(header(page)).toHaveAttribute('data-state', 'top');
    await expect(page.locator('.site-header-bar')).toBeHidden();
    const items = () =>
      page.locator('.site-header-row > *').evaluateAll((nodes) =>
        nodes.map((node) => node.getBoundingClientRect()).filter((box) => box.width).map(({ left, right, top, bottom }) => ({ left, right, top, bottom })),
      );
    const before = await items();
    const height = await page.evaluate(() => document.documentElement.scrollHeight);

    await page.evaluate(() => {
      const state = window as unknown as { shift: number };
      state.shift = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) state.shift += (entry as PerformanceEntry & { value: number }).value;
      }).observe({ type: 'layout-shift' });
    }).catch(() => {}); // WebKit layout-shift neumí

    await scrollTo(page, 900);
    await floating(page);
    await settled(page);
    const bar = await page.locator('.site-header-bar').evaluate((node) => {
      const { left, right, top, bottom } = node.getBoundingClientRect();
      return { left, right, top, bottom, color: getComputedStyle(node).backgroundColor, width: document.documentElement.clientWidth };
    });
    expect(bar.top).toBeCloseTo(12, 0);
    expect(bar.bottom).toBeCloseTo(74, 0);
    expect(Math.abs(bar.left + bar.right - bar.width), 'uprostřed').toBeLessThanOrEqual(1);
    expect(bar.left).toBeGreaterThan(5);
    expect(bar.color, 'neprůhledná').toBe('rgb(17, 10, 8)');

    // Všechno na jednom řádku, uvnitř lišty a s mezerami.
    const boxes = await items();
    expect(boxes).toHaveLength(info.project.name.endsWith('390') ? 2 : 3);
    boxes.forEach((box, index) => {
      expect(box.top).toBeGreaterThanOrEqual(bar.top);
      expect(box.bottom).toBeLessThanOrEqual(bar.bottom);
      expect(box.left).toBeGreaterThan(bar.left + 13);
      expect(box.right).toBeLessThan(bar.right - 7);
      const previous = boxes[index - 1];
      if (previous) expect(box.left - previous.right).toBeGreaterThan(14);
    });
    const lines = await page.locator('.site-header-row > nav a').evaluateAll((nodes) => new Set(nodes.map((n) => Math.round(n.getBoundingClientRect().top))).size);
    expect(lines).toBeLessThanOrEqual(1);

    // Zůstává i při posunu nahoru a kolem hranice se nepřepíná.
    await scrollTo(page, 300);
    await page.waitForTimeout(100);
    await floating(page);
    await scrollTo(page, 20);
    await page.waitForTimeout(150);
    await floating(page);
    await scrollTo(page, 0);
    await expect(header(page)).toHaveAttribute('data-state', 'top');
    await settled(page);
    expect(await items()).toEqual(before);
    await scrollTo(page, 20);
    await page.waitForTimeout(150);
    await expect(header(page)).toHaveAttribute('data-state', 'top');

    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(height);
    expect(await page.evaluate(() => (window as unknown as { shift: number }).shift)).toBe(0);
  });
}

for (const path of ['/', '/pravidla', '/en', '/en/privacy']) {
  test(`axe s plovoucí lištou ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path, { waitUntil: 'networkidle' });
    await scrollTo(page, 1200);
    await floating(page);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
  });
}

test('cíl kotvy není pod lištou ani pod obsahem kapitol', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const covered = (id: string) =>
    page.evaluate((target) => {
      const node = document.getElementById(target)!;
      const text = node.matches('section') ? node.querySelector('h2')! : node;
      const { left, top } = text.getBoundingClientRect();
      const hit = document.elementFromPoint(left + 4, top + 4);
      return { top, ok: !!hit && (text.contains(hit) || hit.contains(text)) && !hit.closest('.site-header, aside') };
    }, id);
  for (const url of ['/pravidla#3-2', '/en/rules#5', '/en/privacy#4', '/kontakt#kam-psat', '/en/contact#where-to-write', '/#kdo-jsme']) {
    await page.goto('about:blank');
    await page.goto(url, { waitUntil: 'networkidle' });
    await floating(page);
    const { top, ok } = await covered(url.split('#')[1]!);
    expect(ok, url).toBe(true);
    expect(top, url).toBeGreaterThan(74);
    expect(top, url).toBeLessThan(260);
  }
  // Totéž po kliknutí v obsahu kapitol.
  await page.goto('/pravidla', { waitUntil: 'networkidle' });
  await page.getByRole('navigation', { name: 'Obsah' }).getByRole('link', { name: 'Průběh zápasu' }).click();
  await floating(page);
  expect((await covered('4')).ok).toBe(true);
});

test('odkaz s fokusem je v obsahu kapitol vidět celý', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/privacy', { waitUntil: 'networkidle' });
  const links = page.locator('.toc-scroll a');
  for (let i = (await links.count()) - 1; i >= 0; i--) {
    await links.nth(i).focus();
    await expect
      .poll(() => links.nth(i).evaluate((node) => {
        const box = node.getBoundingClientRect();
        return box.left >= 0 && box.right <= innerWidth;
      }))
      .toBe(true);
  }
});

test('fokus při procházení zpět nezajede pod lištu', async ({ page, browserName }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const back = browserName === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab';
  for (const path of ['/en/privacy', '/en/contact']) {
    await page.goto(path, { waitUntil: 'networkidle' });
    await page.locator('footer a').last().focus();
    for (let i = 0; i < 45; i++) {
      await page.keyboard.press(back);
      const result = await page.evaluate(() => {
        const node = document.activeElement;
        if (!node || node === document.body || node.closest('.site-header')) return 'header';
        const box = node.getBoundingClientRect();
        // Vysoká tabulka se do okna celá nevejde, stačí že je vidět.
        const y = Math.min(Math.max(box.top + 3, 0), innerHeight - 1);
        const x = Math.min(Math.max(box.left + box.width / 2, 1), innerWidth - 1);
        const hit = document.elementFromPoint(x, y);
        return hit && node.contains(hit) ? 'ok' : `${node.textContent?.slice(0, 40)} top ${box.top}`;
      });
      if (result === 'header') break;
      expect(result, path).toBe('ok');
    }
  }
});

test('fokus v plovoucí liště neposune stránku', async ({ page, browserName }) => {
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  await page.goto('/en/rules', { waitUntil: 'networkidle' });
  await scrollTo(page, 1500);
  await floating(page);
  await settled(page);
  await page.locator('.site-header-start').focus();
  for (let i = 0; i < 12; i++) {
    if (!(await page.evaluate(() => !!document.activeElement?.closest('.site-header')))) break;
    expect(await page.evaluate(() => window.scrollY)).toBe(1500);
    await page.keyboard.press(tab);
  }
});

test('menu na telefonu se otevře i z plovoucí lišty', async ({ page }, info) => {
  test.skip(!info.project.name.endsWith('390'), 'menu je jen na telefonu');
  await page.goto('/en/rules', { waitUntil: 'networkidle' });
  await scrollTo(page, 1500);
  await floating(page);
  await settled(page);
  const y = await page.evaluate(() => window.scrollY);
  // Skutečné kliknutí myší: click() z Playwrightu si stránku sám posouvá.
  const button = (await page.getByRole('button', { name: 'Menu', exact: true }).boundingBox())!;
  await page.mouse.click(button.x + button.width / 2, button.y + button.height / 2);
  const menu = page.getByRole('dialog');
  await expect(menu).toBeVisible();
  const box = await menu.boundingBox();
  expect(box).toMatchObject({ x: 0, y: 0, width: 390, height: 844 });
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  expect(await page.evaluate(() => window.scrollY)).toBe(y);
  await floating(page);
});

test('reduced motion: lišta bez přechodu', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/kontakt');
  const durations = await page.locator('.site-header, .site-header *').evaluateAll((nodes) => nodes.map((n) => getComputedStyle(n).transitionProperty));
  expect(new Set(durations)).toEqual(new Set(['none']));
});

test('bez JavaScriptu hlavička zůstane nahoře na stránce', async ({ browser }, info) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: info.project.use.viewport, baseURL: info.project.use.baseURL });
  const page = await context.newPage();
  await page.goto('/pravidla');
  await expect(page.locator('.site-header')).toHaveCSS('position', 'relative');
  await expect(page.locator('.site-header-bar')).toBeHidden();
  await context.close();
});
