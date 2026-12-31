import { readdir, readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { localePath } from '../../i18n/paths';
import { PATHS, PREVIEW_ROUTES, ROUTES } from '../../i18n/routes';
import { RIOT_NOTICE_CS, RIOT_NOTICE_EN, SOCIALS } from '../../lib/site';
import { hasCzechSlug, sourceLines } from '../source';
import { decide, expectEnglishOnly, expectSocials, watch } from './helpers';

const en = (path: string) => localePath(path, 'en');
const pages = [...PATHS, ...PATHS.map(en)];
const DOCS = { '/pravidla': 'pravidla', '/podminky': 'podminky-pouziti', '/ochrana-udaju': 'ochrana-udaju', '/': 'kdo-jsme' };

test.beforeEach(({ context }) => decide(context));

for (const path of pages) {
  test(`stránka ${path}`, async ({ page, context }) => {
    // První návštěva: axe, jazyk i přetečení se kontrolují i s cookie lištou.
    await context.clearCookies();
    const { problems } = watch(page);
    const response = await page.goto(path, { waitUntil: 'networkidle' });
    expect(response?.status()).toBe(200);

    const english = path.startsWith('/en');
    await expect(page.locator('.consent-bar')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', english ? 'en' : 'cs');
    if (english) await expectEnglishOnly(page);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page).toHaveTitle(/CSL/);
    await expect(page.locator('footer')).toContainText(RIOT_NOTICE_CS);
    await expect(page.locator('footer')).toContainText(RIOT_NOTICE_EN);
    await expect(page.locator('video')).toHaveCount(0);
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
    const canonical = 'https://csleague.cz' + path;
    expect((await page.locator('link[rel=canonical]').getAttribute('href'))?.replace(/\/$/, '')).toBe(canonical.replace(/\/$/, ''));
    await expect(page.locator('link[rel=alternate][hreflang]')).toHaveCount(3);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, 'vodorovný posuvník').toBeLessThanOrEqual(0);

    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations.map((v) => `${v.impact} ${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
    expect(await context.cookies()).toEqual([]);
    expect(problems).toEqual([]);
  });
}

for (const [path, file] of Object.entries(DOCS)) {
  for (const [url, source] of [[path, `${file}.md`], [en(path), `en/${file}.md`]] as const) {
    test(`text ${url} je doslova ${source}`, async ({ page }) => {
      await page.goto(url);
      const rendered = await page
        .locator('[data-doc] :is(h1, h2, tr, article p, article li, .space-y-5 p, li[data-founder])')
        .evaluateAll((nodes) =>
          nodes.map((node) => {
            const parts = node.matches('tr') ? [...node.children].map((c) => c.textContent).join(' | ') : node.textContent;
            return (parts ?? '').replace(/\s+/g, ' ').trim();
          }),
        );
      // Na úvodní stránce je místo nadpisu „Zakladatelé“ popisek seznamu a místo pomlčky nový řádek.
      const expected = sourceLines(source).filter((line) => path !== '/' || !/^(Zakladatelé|Founders)$/.test(line));
      expect(rendered).toEqual(path === '/' ? expected.map((line) => line.replace(/^(\S+ \S+) – /, '$1 ')) : expected);
    });
  }
}

for (const [path, now, dates] of [
  ['/', 'Právě teď', ['Listopad 2026', '31. 12. 2026', 'Leden 2027', 'Začátek února 2027', 'Zatím neoznámeno', 'Jaro 2027']],
  ['/en', 'Right now', ['November 2026', '31 Dec 2026', 'January 2027', 'Early February 2027', 'To be announced', 'Spring 2027']],
] as const) {
  test(`časová osa ${path}: pořadí a jediný zvýrazněný bod`, async ({ page }) => {
    await page.goto(path);
    const items = page.locator('section[aria-labelledby=timeline-heading] ol > li');
    expect(await items.evaluateAll((nodes) => nodes.map((n) => n.querySelector('p')!.textContent))).toEqual(dates);
    const marked = items.filter({ has: page.locator('[class*="outline-[5px]"]') });
    await expect(marked).toHaveCount(1);
    await expect(marked).toContainText(now);
  });
}

for (const [path, lead, label, a, b] of [
  ['/zapasy', 'Rozpis zveřejníme s rozlosováním po uzávěrce přihlášek 8. 2. 2027.', 'Testovací zápas', 'Tým A', 'Tým B'],
  ['/en/matches', 'We will publish the schedule with the draw after the registration deadline on 8 February 2027.', 'Test match', 'Team A', 'Team B'],
] as const) {
  test(`${path} má jediný řádek označený jako testovací`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('main')).toContainText(lead);
    const list = page.locator('[data-test-match]');
    await expect(list.locator('li')).toHaveCount(1);
    await expect(list.getByText(label, { exact: true })).toBeVisible();
    // Přesný obsah: žádné skóre, termín ani jiná jména.
    expect((await list.innerText()).replace(/\s+/g, ' ').trim().toLowerCase()).toBe(`bo1 ${label} ${a} a vs b ${b}`.toLowerCase());
    await expect(page.locator('main a')).toHaveCount(0);
  });
}

for (const [path, sentence] of [
  ['/first-blood', 'List turnaje zveřejní Pořadatel před otevřením přihlášek.'],
  ['/pravidla', 'List turnaje First Blood zveřejní Pořadatel před otevřením přihlášek.'],
  ['/en/first-blood', 'The Organiser will publish the tournament sheet before registration opens.'],
  ['/en/rules', 'The Organiser will publish the First Blood tournament sheet before registration opens.'],
] as const) {
  test(`${path} říká, že list turnaje First Blood teprve vyjde`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('main')).toContainText(sentence);
  });
}

test('právní tabulky se nikde neposouvají do strany a poznámka pro Riot na veřejném webu není', async ({ page }) => {
  for (const path of ['/ochrana-udaju', '/en/privacy']) {
    await page.goto(path);
    await expect(page.locator('main table')).toHaveCount(4);
    const wide = await page.locator('main table, main tbody th, main td').evaluateAll((nodes) => nodes.filter((n) => n.scrollWidth > n.clientWidth + 1 || n.getBoundingClientRect().right > innerWidth).map((n) => n.textContent));
    expect(wide).toEqual([]);
    await expect(page.locator('[data-riot-note]')).toHaveCount(0);
  }
});

for (const locale of ['cs', 'en'] as const) {
  test(`Kontakt ${locale} odkazuje na potvrzené účty ligy`, async ({ page }) => {
    await page.goto(localePath('/kontakt', locale));
    await expectSocials(page, locale);
  });
}

test('všechny vnitřní odkazy a kotvy fungují', async ({ page, request }, info) => {
  test.skip(info.project.name !== 'chromium-1440', 'odkazy jsou všude stejné');
  const links = new Set<string>();
  const ids = new Map<string, Set<string>>();
  for (const path of pages) {
    await page.goto(path);
    ids.set(path, new Set(await page.locator('[id]').evaluateAll((nodes) => nodes.map((n) => n.id))));
    for (const href of await page.locator('a[href]').evaluateAll((nodes) => nodes.map((n) => (n as HTMLAnchorElement).href))) {
      if (href.startsWith('mailto:')) expect(href).toBe('mailto:info@csleague.cz');
      else links.add(href);
    }
  }
  expect(links.size).toBeGreaterThan(40);
  // Odkazy ven: účty ligy na Kontaktu a jeden ze schválené Ochrany údajů.
  for (const { href } of SOCIALS) expect(links.delete(href), href).toBe(true);
  expect(links.delete('https://www.challengermode.com/privacy-policy')).toBe(true);
  for (const href of links) {
    const url = new URL(href);
    expect(url.origin, href).toBe(test.info().project.use.baseURL);
    if (!ids.has(url.pathname)) expect((await request.get(href)).status(), href).toBe(200);
    if (url.hash) expect(ids.get(url.pathname)?.has(url.hash.slice(1)), href).toBe(true);
  }
  for (const id of ['1', '3-2', '5-4-b', '8-3']) expect(ids.get('/pravidla')?.has(id)).toBe(true);
});

test('navigace klávesnicí', async ({ page, browserName }, info) => {
  const mobile = info.project.name.endsWith('390');
  // Safari přeskakuje odkazy Tabem, dokud si to člověk nezapne; Option+Tab je projde vždy.
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  await page.goto('/pravidla', { waitUntil: 'networkidle' });
  await page.keyboard.press(tab);
  const skip = page.getByRole('link', { name: 'Přeskočit na obsah' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press(tab);
  await expect(page.getByRole('link', { name: 'CSL – úvodní stránka' })).toBeFocused();
  await page.keyboard.press(tab);

  if (mobile) {
    const open = page.getByRole('button', { name: 'Menu', exact: true });
    await expect(open).toBeFocused();
    await page.keyboard.press('Enter');
    const menu = page.getByRole('dialog');
    await expect(menu).toBeVisible();
    // Fokus zůstává v menu, i když se projde dokola (mezitím smí jen na lištu prohlížeče).
    for (let i = 0; i < 16; i++) {
      await page.keyboard.press(tab);
      expect(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement?.closest('dialog'))).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(open).toBeFocused();
    await page.keyboard.press('Enter');
    await menu.getByRole('link', { name: 'Týmy' }).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/tymy$/);
    await expect(menu).toBeHidden();
  } else {
    const nav = page.getByRole('navigation', { name: 'Hlavní navigace' });
    for (const name of ['Zápasy', 'Tabulka', 'Týmy', 'First Blood', 'Pravidla', 'Kdo jsme', 'VIP', 'Discord']) {
      const link = nav.getByRole('link', { name, exact: true });
      await expect(link).toBeFocused();
      expect(await link.evaluate((node) => getComputedStyle(node).outlineStyle)).toBe('solid');
      await page.keyboard.press(tab);
    }
    await nav.getByRole('link', { name: 'Týmy' }).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/tymy$/);
  }
});

test('přepínač jazyka zůstane na stejné stránce i kotvě', async ({ page }) => {
  await page.goto('/pravidla#3-2', { waitUntil: 'networkidle' });
  const footer = page.locator('footer');
  await footer.getByRole('link', { name: /English/ }).click();
  await expect(page).toHaveURL('/en/rules#3-2');
  await expect(page.locator('h1')).toHaveText('CSL Tournament Rules');
  await page.waitForLoadState('networkidle');
  await footer.getByRole('link', { name: /Čeština/ }).click();
  await expect(page).toHaveURL('/pravidla#3-2');
});

test('přepínač jazyka přeloží adresu i kotvu', async ({ page }) => {
  await page.goto('/kontakt#kam-psat', { waitUntil: 'networkidle' });
  const footer = page.locator('footer');
  await footer.getByRole('link', { name: /English/ }).click();
  await expect(page).toHaveURL('/en/contact#where-to-write');
  await expect(page.locator('[id="where-to-write"] h2')).toBeInViewport();
  await page.waitForLoadState('networkidle');
  await footer.getByRole('link', { name: /Čeština/ }).click();
  await expect(page).toHaveURL('/kontakt#kam-psat');
});

test('anglické stránky nemají v adresách, odkazech ani id české slovo', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium-1440', 'HTML je všude stejné');
  for (const path of PATHS.map(en)) {
    await page.goto(path);
    const values = await page.evaluate(() => {
      const found = [location.pathname];
      for (const node of document.querySelectorAll('a[href]:not([hreflang=cs]), link[hreflang=en], link[rel=canonical], [id], meta[property="og:url"]')) {
        for (const name of ['href', 'id', 'aria-labelledby', 'content']) found.push(node.getAttribute(name) ?? '');
      }
      return found.filter(Boolean);
    });
    expect(values.length).toBeGreaterThan(20);
    expect(values.filter(hasCzechSlug), path).toEqual([]);
    // Odkazy na jiné stránky zůstávají v angličtině.
    expect(values.filter((value) => /^\/(?!en(\/|#|$))/.test(value)), path).toEqual([]);
  }
  expect(Object.values(ROUTES).filter(hasCzechSlug)).toEqual([]);
});

test('obsah kapitol sleduje posun a kliknutí', async ({ page }) => {
  await page.goto('/pravidla', { waitUntil: 'networkidle' });
  const toc = page.getByRole('navigation', { name: 'Obsah' });
  const active = toc.locator('[aria-current]');
  await expect(active).toHaveText(/^1/);
  await page.locator('[id="4"]').evaluate((node) => window.scrollTo(0, node.getBoundingClientRect().top + window.scrollY - 100));
  await expect(active).toHaveText(/^4/);
  await expect(toc).toBeInViewport();
  await toc.getByRole('link', { name: 'Startovné a výhry' }).click();
  await expect(active).toHaveText(/^7/);
  await expect(page.locator('[id="7"] h2')).toBeInViewport();
  await page.waitForTimeout(300);
  await expect(active).toHaveText(/^7/);
});

test('vlajka: animace na počítači, na telefonu jen obrázek', async ({ page, browserName }, info) => {
  const { requests } = watch(page);
  await page.goto('/');
  const flag = page.locator('[data-flag]');
  if (info.project.name.endsWith('390')) {
    await page.waitForLoadState('networkidle');
    await expect(flag).toHaveAttribute('data-flag', 'still');
    expect(requests.filter((url) => url.includes('/video/'))).toEqual([]);
    return;
  }
  const mode = browserName === 'webkit' ? 'webp' : 'canvas';
  await expect(flag).toHaveAttribute('data-flag', mode, { timeout: 20_000 });
  if (mode === 'canvas') {
    // Roh je průhledný a obraz se hýbe; mimo obrazovku se zastaví.
    const frame = () =>
      page.locator('canvas').evaluate((node: HTMLCanvasElement) => {
        const { data } = node.getContext('2d')!.getImageData(0, 0, node.width, node.height);
        let sum = 0;
        for (let i = 0; i < data.length; i += 401) sum = (sum * 31 + data[i]!) % 1e9;
        return { corner: data[3], sum };
      });
    const first = await frame();
    expect(first.corner).toBe(0);
    await expect.poll(async () => (await frame()).sum).not.toBe(first.sum);
    await page.evaluate(() => window.scrollTo(0, 2000));
    await page.waitForTimeout(500);
    const paused = await frame();
    await page.waitForTimeout(500);
    expect((await frame()).sum).toBe(paused.sum);
  } else {
    await page.evaluate(() => window.scrollTo(0, 2000));
    await expect(flag).toHaveAttribute('data-flag', 'still');
  }
});

test('vlajka: reduced motion animaci nestahuje', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const { requests } = watch(page);
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.locator('[data-flag]')).toHaveAttribute('data-flag', 'still');
  expect(requests.filter((url) => url.includes('/video/'))).toEqual([]);
});

test('náhledy pro Riot na veřejném webu nejsou', async ({ request }, info) => {
  test.skip(info.project.name !== 'chromium-1440', 'nezávisí na prohlížeči');
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const path of Object.keys(PREVIEW_ROUTES)) {
    for (const locale of ['cs', 'en'] as const) {
      const url = localePath(path.replace('/[id]', '/nn-mf').replace('[slug]', 'nexus-ninjas').replace('[token]', 'test'), locale);
      expect((await request.get(url)).status(), url).toBe(404);
      expect(sitemap).not.toContain(`${url}<`);
    }
  }
  // Testovací data ani texty náhledů se nedostanou ani do sestaveného kódu.
  const files = (await readdir('.next', { recursive: true })).filter((file) => /^(static|server)\/.*\.(js|html|rsc|json)$/.test(file));
  expect(files.length).toBeGreaterThan(50);
  for (const file of files) expect(await readFile(`.next/${file}`, 'utf8'), file).not.toMatch(/TEST-CODE|Kamenolom|FK Test 1|login-dialog m-auto|csl:toast|csl:test-account|Náhled s testovacími daty/);
});

test('v žádném sestaveném webu není cizí účet a „Czechoslovak“ je jen v adresách účtů ligy', async ({}, info) => {
  test.skip(info.project.name !== 'chromium-1440', 'nezávisí na prohlížeči');
  for (const build of ['.next', '.next-riot']) {
    const files = (await readdir(build, { recursive: true })).filter((file) => /^(static|server)\/.*\.(js|html|rsc|json|body|meta)$/.test(file));
    expect(files.length).toBeGreaterThan(50);
    for (const file of files) {
      const text = SOCIALS.reduce((rest, { href }) => rest.replaceAll(href, ''), await readFile(`${build}/${file}`, 'utf8'));
      expect(text, `${build}/${file}`).not.toMatch(/(?<!\w)@csleague|twitch\.tv\/csleague|czechoslovak/i);
    }
  }
});

test('adresy mimo stránky', async ({ page, request }, info) => {
  test.skip(info.project.name !== 'chromium-1440', 'nezávisí na prohlížeči');
  for (const [path, text] of [['/neexistuje', 'Tahle stránka neexistuje.'], ['/en/nothing/here', 'This page does not exist.'], ['/en/kontakt', 'This page does not exist.'], ['/en/zapasy', 'This page does not exist.'], ['/matches', 'Tahle stránka neexistuje.'], ['/assets/chybi.png', 'Tahle stránka neexistuje.']] as const) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
    await expect(page.getByText(text)).toBeVisible();
    if (path.startsWith('/en')) await expectEnglishOnly(page);
  }
  const about = await request.get('/kdo-jsme', { maxRedirects: 0 });
  expect([about.status(), about.headers().location]).toEqual([307, '/#kdo-jsme']);
  const who = await request.get('/en/who-we-are', { maxRedirects: 0 });
  expect([who.status(), who.headers().location]).toEqual([307, '/en#who-we-are']);
  expect((await request.get('/en/kdo-jsme')).status()).toBe(404);
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap.match(/https:[^<"]*\/en[^<"]*/g)?.filter(hasCzechSlug)).toEqual([]);
  expect((await request.get('/riot.txt')).status()).toBe(404);
  const riot = await request.get(`http://127.0.0.1:${Number(process.env.E2E_PORT || 4341) + 1}/riot.txt`);
  expect([riot.status(), riot.headers()['content-type'], await riot.text()]).toEqual([200, 'text/plain; charset=utf-8', 'csl-test']);

  expect((await request.get('/version.txt')).status()).toBe(404);
  const version = await request.get(`http://127.0.0.1:${Number(process.env.E2E_PORT || 4341) + 1}/version.txt`);
  expect([version.status(), (await version.text()).split('\n')[0]]).toEqual([200, 'abc1234']);

  const czech = await request.get('/', { headers: { 'Accept-Language': 'en' }, maxRedirects: 0 });
  expect(czech.status()).toBe(200);
  expect(czech.headers()).toMatchObject({ 'x-robots-tag': 'noindex', 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY' });
  expect(czech.headers()['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(czech.headers()['set-cookie']).toBeUndefined();
  expect(czech.headers()['x-powered-by']).toBeUndefined();
  expect(await (await request.get('/sitemap.xml')).text()).toContain('https://csleague.cz/en/rules');
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: https://csleague.cz/sitemap.xml');
});
