import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { localePath } from '../../i18n/paths';
import { FINISHED_PATHS } from '../../i18n/routes';
import { ADMIN_SECTIONS, CHAIN, footerHref, RIOT_FOOTER, RIOT_MENU, SCREENS, LOBBY_MATCH_ID, TOURNAMENT } from '../../lib/riot-preview/screens';
import { CHANNEL, RIOT_NOTICE_CS, RIOT_NOTICE_EN } from '../../lib/site';
import cs from '../../messages/riot-preview/cs.json' with { type: 'json' };
import en from '../../messages/riot-preview/en.json' with { type: 'json' };
import { hasCzechSlug } from '../source';
import { decide, expectEnglishOnly, expectSocials, watch } from './helpers';

const LOCALES = ['cs', 'en'] as const;
const texts = { cs, en };
const PREVIEWS = new Set([...Object.values(SCREENS), ...Object.values(ADMIN_SECTIONS)]);
/** localePath tady běží bez SITE_VARIANT=riot, česká úvodní stránka je ale v téhle verzi na /cs. */
const url = (path: string, locale: 'cs' | 'en') => (path === '/' && locale === 'cs' ? '/cs' : localePath(path, locale));
const bar = (page: Page) => page.locator('.preview-bar');
/** Text políčka bez značek a s názvem turnaje. */
const box = (text: string) => text.replace(/<\/?\w+>/g, '').replace('{tournament}', TOURNAMENT);
/** Zaškrtne všechna povinná políčka. Do 18 let k nim patří prohlášení o souhlasu zástupce, od 18 let se nesmí ukázat. */
async function agree(area: Locator, locale: 'cs' | 'en', who: 'captain' | 'player', age: '15' | '18') {
  const t = texts[locale].boxes;
  const guardian = area.getByLabel(box(t.guardian));
  await expect(guardian).toHaveCount(0);
  await area.getByLabel(t[`age${age}`]).check();
  await expect(guardian).toHaveCount(age === '15' ? 1 : 0);
  if (age === '15') await guardian.check();
  for (const label of [t.terms, t.rules, t.public, t.display, ...(who === 'captain' ? [t.logo] : [])]) await area.getByLabel(box(label)).check();
  if (who === 'player') await area.locator('[id$=participation]').check();
}
/** Výslovný souhlas se zobrazením je hned za bodem „Beru na vědomí“ a bez něj se formulář neodešle. */
async function needsDisplay(page: Page, locale: 'cs' | 'en', button: string) {
  const t = texts[locale].boxes;
  const main = page.locator('main');
  const field = main.getByLabel(t.display, { exact: true });
  const ids = await main.locator('input[type=checkbox]').evaluateAll((nodes) => nodes.map((n) => n.id));
  expect(ids[ids.indexOf('agree-public') + 1]).toBe('agree-display');
  await expect(main).toContainText(box(t.displayNote));
  await field.uncheck();
  await main.getByRole('button', { name: button }).click();
  await expect(page.locator('[data-submitted]')).toHaveCount(0);
  await expect(field).toBeFocused();
  // Jediné nevyplněné pole je tohle a prohlížeč u něj ukáže svou hlášku.
  expect(await main.locator('form :invalid').evaluateAll((nodes) => nodes.map((n) => [n.id, (n as HTMLInputElement).validationMessage !== '']))).toEqual([['agree-display', true]]);
  await field.check();
}
const phone = (name: string) => name.endsWith('-390');

test.beforeEach(({ context }) => decide(context));

for (const locale of LOCALES) {
  const t = texts[locale];
  for (const [path, preview] of [...[...PREVIEWS].map((p) => [p, true] as const), ...FINISHED_PATHS.map((p) => [p, false] as const)]) {
    test(`${url(path, locale)}`, async ({ page, context }) => {
      await context.clearCookies();
      const { problems } = watch(page);
      const response = await page.goto(url(path, locale), { waitUntil: 'networkidle' });
      expect(response?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.locator('.consent-bar')).toBeVisible();
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
      const addresses = await page.locator('link[rel=canonical], link[rel=alternate][hreflang], meta[property="og:url"], meta[property="og:image"], meta[name="twitter:image"]').evaluateAll((nodes) => nodes.map((n) => n.getAttribute('href') ?? n.getAttribute('content')));
      expect(addresses.length).toBeGreaterThanOrEqual(7);
      expect(addresses.filter((address) => new URL(address!).origin !== 'https://riot.csleague.cz')).toEqual([]);
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `https://riot.csleague.cz${url(path, locale)}`);
      await expect(page.locator('[data-dev-bar]')).toHaveCount(0);
      await expect(page.locator('footer')).toContainText(RIOT_NOTICE_CS);
      await expect(page.locator('footer')).toContainText(RIOT_NOTICE_EN);
      await expect(page.locator('video')).toHaveCount(0);

      // Lišta náhledu je na každém náhledu a na žádné hotové stránce.
      await expect(bar(page)).toHaveCount(preview ? 1 : 0);
      // Právní stránky a Kontakt místo ní vysvětlují, proč náhled ukazuje víc než dnešní podmínky.
      const note = page.locator('[data-riot-note]');
      await expect(note).toHaveCount(preview || path === '/' ? 0 : 1);
      if (!preview && path !== '/') await expect(note).toHaveText(t.preview.legalNote);
      if (preview) {
        await expect(bar(page)).toBeInViewport({ ratio: 1 });
        await expect(bar(page)).toContainText(t.preview.text);
        // Text se do lišty vejde celý, i na telefonu.
        expect(await bar(page).evaluate((node) => [...node.querySelectorAll('p, a')].every((n) => n.getBoundingClientRect().top >= node.getBoundingClientRect().top && n.getBoundingClientRect().bottom <= node.getBoundingClientRect().bottom))).toBe(true);
        await expect(page).toHaveTitle(new RegExp(`\\(${t.preview.titleSuffix}\\) · CSL$`));
      }

      if (locale === 'en') {
        await expectEnglishOnly(page);
        const values = await page.locator('a[href]:not([hreflang=cs]), [id], link[rel=canonical]').evaluateAll((nodes) => nodes.flatMap((n) => [n.getAttribute('href') ?? '', n.id]));
        expect(values.filter(hasCzechSlug)).toEqual([]);
        expect(values.filter((value) => /^\/(?!en(\/|#|$))/.test(value))).toEqual([]);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.impact} ${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
      expect(await context.cookies()).toEqual([]);
      expect(problems).toEqual([]);
    });
  }

  test(`menu a patička ${locale}: pořadí, jeden řádek, žádná 404`, async ({ page, request }, info) => {
    await page.goto(url('/', locale), { waitUntil: 'networkidle' });
    const expected = RIOT_MENU.map(({ key, href }) => [t.screens[key], localePath(href, locale)]);
    const read = (selector: string) => page.locator(selector).evaluateAll((nodes) => nodes.map((n) => [n.textContent, n.getAttribute('href')]));
    if (phone(info.project.name)) {
      await page.getByRole('button', { name: 'Menu', exact: true }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      expect(await read('dialog ul a')).toEqual(expected);
      await page.keyboard.press('Escape');
    } else {
      expect(await read('.site-header-row > nav a')).toEqual(expected);
      for (const y of [0, 900]) {
        await page.evaluate((top) => window.scrollTo(0, top), y);
        await expect(page.locator('.site-header')).toHaveAttribute('data-state', y ? 'floating' : 'top');
        await page.waitForTimeout(300);
        const boxes = await page.locator('.site-header-row > *').evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect()).filter((b) => b.width).map(({ left, right }) => ({ left, right })));
        expect(boxes).toHaveLength(3);
        boxes.slice(1).forEach((box, i) => expect(box.left - boxes[i]!.right, `mezera ${i}, posun ${y}`).toBeGreaterThan(14));
        const rows = await page.locator('.site-header-row > nav a').evaluateAll((nodes) => new Set(nodes.map((n) => Math.round(n.getBoundingClientRect().top))).size);
        expect(rows).toBe(1);
      }
    }
    await expect(page.locator('header, footer')).not.toContainText([/VIP|Discord/, /VIP|Discord/]);
    const footer = RIOT_FOOTER.flatMap(({ links }) => links.map((key) => [t.screens[key], localePath(footerHref(key), locale)]));
    expect(await read('footer ul a')).toEqual(footer);
    for (const [, href] of [...expected, ...footer]) expect((await request.get(href!, { maxRedirects: 0 })).status(), href).toBe(200);
  });

  test(`Předchozí a Další ${locale}: celý řetěz tam i zpět`, async ({ page }) => {
    await page.goto(url(SCREENS.login, locale), { waitUntil: 'networkidle' });
    await expect(bar(page).getByRole('link')).toHaveCount(1);
    for (const screen of CHAIN.slice(1)) {
      const link = bar(page).getByRole('link', { name: new RegExp(`^${t.preview.next}: `) });
      await expect(link).toHaveText(`${t.preview.next}: ${t.screens[screen]} →`);
      await link.click();
      await expect(page).toHaveURL(url(SCREENS[screen], locale));
    }
    await expect(bar(page).getByRole('link')).toHaveCount(1);
    for (const screen of CHAIN.slice(0, -1).reverse()) {
      const link = bar(page).getByRole('link', { name: new RegExp(`${t.preview.previous}: `) });
      await expect(link).toHaveText(`← ${t.preview.previous}: ${t.screens[screen]}`);
      await link.click();
      await expect(page).toHaveURL(url(SCREENS[screen], locale));
    }
  });

  test(`přihláška ${locale}: od přihlášení po potvrzení hráče, nic se neodesílá`, async ({ page }) => {
    const sent: string[] = [];
    page.on('request', (request) => {
      if (request.method() !== 'GET' || /Kamenolom|example\.com|Upraven/.test(decodeURIComponent(request.url()))) sent.push(`${request.method()} ${request.url()}`);
    });
    await page.goto(url(SCREENS.login, locale), { waitUntil: 'networkidle' });
    await page.getByRole('link', { name: t.loginPage.button }).click();
    await expect(page).toHaveURL(url(SCREENS.registration1, locale));
    await page.getByLabel(t.registrationPage.name).fill('Upravený tým');
    await page.getByRole('button', { name: t.registrationPage.toRoster }).click();
    await expect(page).toHaveURL(url(SCREENS.registration2, locale));

    // Upravené Riot ID už není ověřené.
    const top = page.getByLabel(t.registrationPage.riotIdOf.replace('{role}', 'Top'));
    await expect(top).toHaveValue('Kamenolom#TEST');
    await expect(page.locator('#riot-id-top-status')).toHaveText(t.registrationPage.verified);
    await top.fill('Jiny#TEST');
    await expect(page.locator('#riot-id-top-status')).toHaveText(t.registrationPage.pending);
    // Povinné pole nejde nechat prázdné.
    await top.fill('');
    await page.getByRole('button', { name: t.registrationPage.toConsents }).click();
    await expect(page).toHaveURL(url(SCREENS.registration2, locale));
    await top.fill('Jiny#TEST');
    await page.getByRole('button', { name: t.registrationPage.toConsents }).click();
    await expect(page).toHaveURL(url(SCREENS.registration3, locale));

    // Kroky přihlášky se nelámou.
    const heights = await page.locator('main ol li').evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect().height));
    for (const height of heights) expect(height).toBeLessThan(34);

    // Nic není předem zaškrtnuté a bez potvrzení se přihláška neodešle.
    await expect(page.locator('main form :checked')).toHaveCount(0);
    await page.getByRole('button', { name: t.registrationPage.submit }).click();
    await expect(page.locator('[data-submitted]')).toHaveCount(0);
    await agree(page.locator('main'), locale, 'captain', '15');
    await needsDisplay(page, locale, t.registrationPage.submit);
    await page.getByRole('button', { name: t.registrationPage.submit }).click();
    await expect(page.locator('[data-submitted]')).toContainText(t.registrationPage.submitted);
    // Zpráva je celá vidět, ne pod lištou náhledu.
    await expect
      .poll(() => page.evaluate(() => document.querySelector('[data-submitted]')!.getBoundingClientRect().bottom - document.querySelector('.preview-bar')!.getBoundingClientRect().top))
      .toBeLessThanOrEqual(0);
    await page.getByRole('link', { name: t.registrationPage.toPlayer }).click();
    await expect(page).toHaveURL(url(SCREENS.confirm, locale));

    // Hráč potvrzuje všechno sám. Od 18 let se prohlášení o souhlasu zástupce neukáže.
    await expect(page.locator('main form :checked')).toHaveCount(0);
    await agree(page.locator('main'), locale, 'player', '18');
    await needsDisplay(page, locale, t.playerPage.confirm);
    await page.getByRole('button', { name: t.playerPage.confirm }).click();
    await expect(page.locator('[data-submitted]')).toContainText(t.playerPage.confirmed);
    expect(sent).toEqual([]);
    expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
  });

  test(`tlačítka bez funkce ${locale} říkají, že jde o náhled`, async ({ page }) => {
    const buttons: [string, string[]][] = [
      [SCREENS.registration1, [t.registrationPage.save, `${t.registrationPage.logo}: ${t.registrationPage.logoUpload}`]],
      [SCREENS.code, [t.codePage.upload, t.codePage.callAdmin]],
      [SCREENS.confirm, [t.playerPage.notMember]],
      [SCREENS.match, [t.matchPage.play]],
      [SCREENS.admin, [t.adminPage.newMatch, t.adminPage.forfeit, t.adminPage.generateNow, t.adminPage.save, t.adminPage.cancel]],
      [ADMIN_SECTIONS.allMatches, [t.adminPage.newMatch]],
      [ADMIN_SECTIONS.codes, [t.adminPage.newCode]],
      [ADMIN_SECTIONS.results, [t.adminPage.forfeit]],
      [ADMIN_SECTIONS.api, [t.adminPage.checkApi]],
    ];
    for (const [path, names] of buttons) {
      for (const name of names) {
        await page.goto(url(path, locale), { waitUntil: 'networkidle' });
        await page.locator('main').getByRole('button', { name, exact: true }).first().click();
        await expect(page.locator('[data-toast]'), name).toHaveText(t.preview.noAction);
        await expect(page.locator('[data-toast]')).toBeInViewport({ ratio: 1 });
      }
    }
  });
}

for (const locale of LOCALES) {
  const t = texts[locale].adminPage;

  test(`administrace ${locale}: všech osm částí z menu`, async ({ page }) => {
    await page.goto(url(SCREENS.admin, locale), { waitUntil: 'networkidle' });
    const nav = page.getByRole('navigation', { name: t.panel });
    await expect(nav.getByRole('link')).toHaveCount(8);
    for (const [section, path] of Object.entries(ADMIN_SECTIONS)) {
      const name = t[section as keyof typeof ADMIN_SECTIONS];
      await nav.getByRole('link', { name, exact: true }).click();
      await expect(page).toHaveURL(url(path, locale));
      await expect(page.locator('h1')).toHaveText(name);
      await expect(nav.locator('[aria-current=page]')).toHaveText(name);
    }
  });

  test(`zápis hry ${locale}: ze souboru vznikne nový season.json, nic se neodesílá`, async ({ page }) => {
    const sent: string[] = [];
    page.on('request', (request) => request.method() !== 'GET' && sent.push(request.url()));
    await page.goto(url(ADMIN_SECTIONS.results, locale), { waitUntil: 'networkidle' });
    const input = page.locator('input[type=file]');
    await input.setInputFiles({ name: 'jiny.json', mimeType: 'application/json', buffer: Buffer.from('{') });
    await expect(page.locator('[data-import-error]')).toHaveText(t.importErrors.file);
    await input.setInputFiles('lib/riot-preview/sample-game.json');
    await expect(page.locator('[data-import-result]')).toContainText('FK 2 : 0 BA');
    await expect(page.locator('[data-import-result]')).toContainText(t.importNotSaved);
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: t.importDownload }).click()]);
    expect(download.suggestedFilename()).toBe('season.json');
    const season = JSON.parse(await readFile((await download.path())!, 'utf8'));
    expect(season.matches.find(({ id }: { id: string }) => id === 'fk-ba')).toMatchObject({ status: 'finished', score: { a: 2, b: 0 } });
    expect(season.matches.find(({ id }: { id: string }) => id === 'sf-1')).toMatchObject({ teamB: 'flash-do-kamene' });
    await page.getByRole('button', { name: t.importDiscard }).click();
    await expect(page.locator('[data-import-result]')).toHaveCount(0);
    await page.getByRole('button', { name: t.importSample }).click();
    await expect(page.locator('[data-import-result]')).toBeVisible();
    expect(sent).toEqual([]);
  });

  test(`kódy ${locale} jsou zakryté, dokud je admin neukáže`, async ({ page }) => {
    await page.goto(url(ADMIN_SECTIONS.codes, locale), { waitUntil: 'networkidle' });
    const code = page.locator('[data-code]').first();
    await expect(code).not.toContainText('TEST');
    await page.getByRole('button', { name: t.showCode }).first().click();
    await expect(code).toContainText('TEST-CODE');
    await page.getByRole('button', { name: t.hideCode }).first().click();
    await expect(code).not.toContainText('TEST');
  });
}

for (const locale of LOCALES) {
  test(`přihlášení v hlavičce ${locale}: okno, obě možnosti, nic se neodesílá`, async ({ page }, info) => {
    const t = texts[locale].loginDialog;
    const sent: string[] = [];
    page.on('request', (request) => (request.method() !== 'GET' || request.url().includes('example')) && sent.push(request.url()));
    await page.goto(url('/', locale), { waitUntil: 'networkidle' });
    if (phone(info.project.name)) await page.getByRole('button', { name: 'Menu', exact: true }).click();
    const open = page.getByRole('button', { name: t.open, exact: true });
    const [button, language] = [await open.boundingBox(), await page.locator('a[hreflang=cs]:visible').first().boundingBox()];
    expect(button!.x + button!.width, 'vlevo od přepínače jazyka').toBeLessThan(language!.x);
    await open.click();
    const dialog = page.getByRole('dialog', { name: t.login });
    await expect(dialog).toBeVisible();
    // Logo Riotu na webu být nesmí, tlačítko má jen text.
    await expect(dialog.getByRole('button', { name: t.riot }).locator('svg, img')).toHaveCount(0);
    const { violations } = await new AxeBuilder({ page }).include('.login-dialog[open]').analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
    await page.getByRole('button', { name: t.signup }).click();
    const signup = page.getByRole('dialog', { name: t.signup });
    await signup.getByRole('button', { name: t.discord }).click();
    await expect(signup.getByLabel(t.testDiscord)).toBeFocused();
    await signup.getByRole('button', { name: t.login, exact: true }).click();
    await expect(dialog.getByRole('status')).toHaveText('');
    await dialog.getByLabel(t.email).fill('hrac@example.com');
    await dialog.getByRole('button', { name: t.emailButton }).click();
    await expect(dialog.getByRole('status')).toHaveText(t.testWrong);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(open).toBeFocused();
    expect(sent).toEqual([]);
  });
}

for (const locale of LOCALES) {
  test(`zkušební účet ${locale}: kapitán založí tým a druhý hráč se přidá kódem`, async ({ page }, info) => {
    const t = texts[locale].loginDialog;
    const r = texts[locale].registrationPage;
    const roles = texts[locale].league;
    const sent: string[] = [];
    page.on('request', (request) => (request.method() !== 'GET' || /Zku%C5%A1ka|Zkuška|TEST-/.test(request.url())) && sent.push(request.url()));
    const open = async (name: string) => {
      if (phone(info.project.name) && !(await page.locator('dialog.menu[open]').count())) await page.getByRole('button', { name: 'Menu', exact: true }).click();
      await page.getByRole('button', { name, exact: true }).click();
    };
    const dialog = page.getByRole('dialog', { name: t.login });
    const account = page.getByRole('dialog', { name: t.account });
    const axe = async () => {
      const { violations } = await new AxeBuilder({ page }).include('.login-dialog[open]').analyze();
      expect(violations.map((v) => v.id)).toEqual([]);
    };

    // Přihlášení rovnou na stránce přihlášky: ukázkový tým zmizí.
    await page.goto(url(SCREENS.registration1, locale), { waitUntil: 'networkidle' });
    await expect(page.getByLabel(r.name)).not.toHaveValue('');
    await open(t.open);
    await dialog.getByRole('button', { name: t.riot }).click();
    await dialog.getByLabel(t.testRiot).fill('nekdo');
    await dialog.getByRole('button', { name: t.testButton }).click();
    await expect(dialog.getByRole('alert')).toHaveText(t.testWrong);
    await dialog.getByLabel(t.testRiot).fill(' test ');
    await page.keyboard.press('Enter');
    await expect(account).toContainText('TEST#TEST');
    await expect(account).toContainText(t.noTeam);
    await expect(account.getByRole('button', { name: t.registerAgent })).toBeFocused();
    await axe();
    await account.getByRole('link', { name: t.register }).click();
    await expect(page.locator('dialog[open]')).toHaveCount(0);
    await expect(page.getByLabel(r.name)).toHaveValue('');

    await page.getByLabel(r.name).fill('Zkuška');
    await page.locator('#team-tag').fill('ZK');
    await expect(page.getByLabel(r.server)).toHaveAttribute('readonly', '');
    await page.getByRole('button', { name: r.save }).click();
    await expect(page.locator('[data-toast]')).toHaveText(r.testSaved);
    await page.getByRole('button', { name: r.toRoster }).click();
    await expect(page).toHaveURL(url(SCREENS.registration2, locale));
    // Přes Riot přihlášený kapitán připojuje jen Discord a bez něj dál nejde.
    await expect(page.locator('#captain-riot')).toHaveValue('TEST#TEST');
    await expect(page.getByRole('button', { name: t.connectRiot })).toHaveCount(0);
    await page.getByRole('button', { name: r.toConsents }).click();
    await expect(page.locator('main form')).toContainText(r.testMissing);
    await expect(page).toHaveURL(url(SCREENS.registration2, locale));
    await page.getByRole('button', { name: t.connectDiscord }).click();
    await page.getByLabel(t.testDiscord).last().fill('TEST');
    await page.keyboard.press('Enter');
    await expect(page.locator('#captain-discord')).toHaveValue('TEST');
    await expect(page.locator('#riot-id-top')).toHaveCount(0);
    await page.getByLabel(r.testRole).selectOption('mid');
    await page.getByRole('button', { name: r.toConsents }).click();
    await expect(page).toHaveURL(url(SCREENS.registration3, locale));
    await agree(page.locator('main'), locale, 'captain', '18');
    await page.getByRole('button', { name: r.submit }).click();
    await expect(page.locator('[data-submitted]')).toContainText(r.testSubmitted);
    const code = await page.locator('[data-submitted] [data-invite]').innerText();
    expect(code).toMatch(/^TEST-[A-Z2-9]{5}$/);

    // Obnovení stránky tým nesmaže. Kapitán ho může upravit a kód zůstane.
    await page.goto(url(SCREENS.registration1, locale), { waitUntil: 'networkidle' });
    await expect(page.getByLabel(r.name)).toHaveValue('Zkuška');
    await expect(page.getByLabel(r.server)).toHaveValue('EUNE');
    await open(`${t.accountOpen} TEST`);
    await expect(account).toContainText('Zkuška [ZK]');
    await expect(account.locator('[data-invite]')).toHaveText(code);
    await axe();
    await account.getByRole('button', { name: t.signOut }).click();

    // Druhý hráč: špatný kód, obsazená role a pak úspěch.
    await dialog.getByRole('button', { name: t.riot }).click();
    await dialog.getByLabel(t.testRiot).fill('TEST2');
    await page.keyboard.press('Enter');
    await account.getByRole('button', { name: t.join }).click();
    await account.getByLabel(t.joinCode).fill('TEST-XXXXX');
    await account.getByRole('button', { name: t.joinButton }).click();
    await expect(account.getByRole('alert')).toHaveText(t.codeUnknown);
    await account.getByLabel(t.joinCode).fill(code.toLowerCase());
    await account.getByLabel(t.yourRole).selectOption('mid');
    await account.getByRole('button', { name: t.joinButton }).click();
    await expect(account.getByRole('alert')).toHaveText(t.roleTaken);
    await account.getByLabel(t.yourRole).selectOption('support');
    await account.getByRole('button', { name: t.joinButton }).click();
    // Kód nestačí, účast hráč potvrdí sám.
    await expect(account.getByRole('textbox', { name: t.fullName })).toBeFocused();
    await expect(account).toContainText(t.participation.replace('#', 'Zkuška').replace('$', 'TEST2#TEST'));
    await account.getByRole('button', { name: t.joinConfirm }).click();
    await expect(account.getByRole('button', { name: t.joinConfirm })).toBeVisible();
    await account.getByRole('textbox', { name: t.fullName }).fill('Test Osoba');
    await agree(account, locale, 'player', '15');
    await axe();
    await account.getByRole('button', { name: t.joinConfirm }).click();
    await expect(account.getByRole('listitem').filter({ hasText: roles.support })).toContainText('TEST2#TEST');
    await expect(account.getByRole('listitem').filter({ hasText: roles.mid })).toContainText(`TEST#TEST (${t.captain})`);
    await expect(account.locator('[data-invite]')).toHaveCount(0);
    await account.getByRole('button', { name: t.leave }).click();
    await expect(account).toContainText(t.noTeam);

    await account.getByRole('button', { name: t.clear }).click();
    await expect(dialog).toBeVisible();
    expect(await page.evaluate(() => sessionStorage.length + localStorage.length)).toBe(0);
    expect(sent).toEqual([]);
  });

  test(`zkušební Discord ${locale}: registrace až po připojení Riotu, volný hráč s rolí`, async ({ page }, info) => {
    const t = texts[locale].loginDialog;
    const r = texts[locale].registrationPage;
    const roles = texts[locale].league;
    await page.goto(url(SCREENS.registration3, locale), { waitUntil: 'networkidle' });
    const open = async (name: string) => {
      if (phone(info.project.name)) await page.getByRole('button', { name: 'Menu', exact: true }).click();
      await page.getByRole('button', { name, exact: true }).click();
    };
    const account = page.getByRole('dialog', { name: t.account });
    await open(t.open);
    const dialog = page.getByRole('dialog', { name: t.login });
    await dialog.getByRole('button', { name: t.discord }).click();
    await dialog.getByLabel(t.testDiscord).fill('TEST');
    await page.keyboard.press('Enter');
    await expect(account).toContainText(t.notConnected);
    await account.getByRole('button', { name: t.close }).click();
    if (phone(info.project.name)) await page.keyboard.press('Escape');

    // Ani přes menu nejde založit tým bez Riotu.
    await agree(page.locator('main'), locale, 'captain', '18');
    await page.getByRole('button', { name: r.submit }).click();
    await expect(page.locator('[data-problem]')).toContainText(r.testNeedsRiot);
    await expect(page.locator('[data-submitted]')).toHaveCount(0);

    await open(`${t.accountOpen} TEST`);
    // Volný hráč i vstup do týmu si nejdřív řeknou o Riot účet a pak samy pokračují.
    await account.getByRole('button', { name: t.join }).click();
    await expect(account).toContainText(t.connectText);
    await expect(account.getByLabel(t.joinCode)).toHaveCount(0);
    await account.getByRole('button', { name: t.back }).click();
    await account.getByRole('button', { name: t.registerAgent }).click();
    await account.getByRole('button', { name: t.connectRiot }).click();
    await account.getByLabel(t.testRiot).last().fill('TEST');
    await account.getByRole('button', { name: t.testConnect }).click();
    await account.getByLabel(t.yourRole).selectOption('jungle');
    await account.getByLabel(t.looking).check();
    await account.getByRole('button', { name: t.confirm }).click();
    await expect(account).toContainText(`${t.freeAgent}, ${roles.jungle}`);
    await account.getByRole('button', { name: t.cancelAgent }).click();
    await expect(account).not.toContainText(roles.jungle);
    await account.getByRole('button', { name: t.close }).click();
    if (phone(info.project.name)) await page.keyboard.press('Escape');

    // Bez názvu týmu a role kapitána se nic nezaloží.
    await page.getByRole('button', { name: r.submit }).click();
    await expect(page.locator('[data-problem]')).toContainText(r.testIncomplete);
  });
}

for (const locale of LOCALES) {
  for (const method of ['email', 'discord'] as const) {
    test(`kapitán ${locale}: účet přes ${method} si v kroku 2 připojí, co chybí`, async ({ page }, info) => {
      const t = texts[locale].loginDialog;
      const r = texts[locale].registrationPage;
      await page.goto(url(SCREENS.registration2, locale), { waitUntil: 'networkidle' });
      if (phone(info.project.name)) await page.getByRole('button', { name: 'Menu', exact: true }).click();
      await page.getByRole('button', { name: t.open, exact: true }).click();
      const dialog = page.getByRole('dialog', { name: t.login });
      if (method === 'discord') await dialog.getByRole('button', { name: t.discord }).click();
      await dialog.getByLabel(method === 'email' ? t.email : t.testDiscord).last().fill('TEST');
      await page.keyboard.press('Enter');
      await page.getByRole('dialog', { name: t.account }).getByRole('button', { name: t.close }).click();
      if (phone(info.project.name)) await page.keyboard.press('Escape');

      const main = page.locator('main');
      await expect(main.getByRole('button', { name: t.connectRiot })).toBeVisible();
      await expect(main.getByRole('button', { name: t.connectDiscord })).toHaveCount(method === 'email' ? 1 : 0);
      await page.locator('#captain-name').fill('Test Osoba');
      for (const provider of method === 'email' ? (['discord', 'riot'] as const) : (['riot'] as const)) {
        await main.getByRole('button', { name: provider === 'riot' ? t.connectRiot : t.connectDiscord }).click();
        const { violations } = await new AxeBuilder({ page }).include('main').analyze();
        expect(violations.map((v) => v.id)).toEqual([]);
        await main.locator('[data-test-name]').fill('TEST');
        await main.getByRole('button', { name: t.testConnect }).click();
      }
      await expect(page.locator('#captain-discord')).toHaveValue('TEST');
      await expect(page.locator('#captain-riot')).toHaveValue('TEST#TEST');
      // Připojení účtu nesmaže, co už je vyplněné.
      await expect(page.locator('#captain-name')).toHaveValue('Test Osoba');
      await page.getByRole('button', { name: r.toConsents }).click();
      await expect(page).toHaveURL(url(SCREENS.registration3, locale));
    });
  }
}

test('/ vede na angličtinu a čeština je dostupná přepínačem', async ({ page, request }) => {
  const root = await request.get('/', { maxRedirects: 0 });
  expect([root.status(), root.headers().location]).toEqual([307, '/en']);
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page).toHaveURL('/en');
  const footer = page.locator('footer');
  await footer.getByRole('link', { name: /Čeština/ }).click();
  await expect(page).toHaveURL('/cs');
  await expect(page.locator('html')).toHaveAttribute('lang', 'cs');
  await page.waitForLoadState('networkidle');
  await footer.getByRole('link', { name: /English/ }).click();
  await expect(page).toHaveURL('/en');
  await page.goto(url(SCREENS.code, 'en'), { waitUntil: 'networkidle' });
  await footer.getByRole('link', { name: /Čeština/ }).click();
  await expect(page).toHaveURL(SCREENS.code);
});

test('kód jde zkopírovat', async ({ page, context, browserName }) => {
  if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(url(SCREENS.code, 'en'), { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: en.codePage.copy, exact: true }).click();
  await expect(page.locator('[data-toast]')).toHaveText(en.codePage.copied);
  if (browserName === 'chromium') expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('TEST-CODE-FK-BA-G2');
});

for (const locale of LOCALES) {
  const t = texts[locale];

  test(`Swiss a play-off ${locale}: přepínač, dvanáct týmů, osm postupuje, zápasy na stejné stránce`, async ({ page }) => {
    await page.goto(url(SCREENS.matches, locale), { waitUntil: 'networkidle' });
    const stage = (name: string) => page.getByRole('group', { name: t.matchesPage.stage }).getByRole('button', { name, exact: true });
    const table = page.getByRole('table', { name: t.matchesPage.standings });
    await expect(stage(t.league.swiss)).toHaveAttribute('aria-pressed', 'true');
    await expect(table.locator('tbody tr')).toHaveCount(12);
    await expect(table.locator('tbody tr[data-through=true]')).toHaveCount(8);
    await expect(page.locator('main li:visible')).toHaveCount(30);
    await stage(t.league.playoff).click();
    await expect(table).toBeHidden();
    await expect(page.locator('main li:visible')).toHaveCount(7);
    await expect(page.locator('[data-node]')).toHaveCount(7);
    // Barvy přepínače přecházejí 150 ms, axe by změřil barvu uprostřed přechodu.
    await page.waitForTimeout(300);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

    // Po návratu ze zápasu je otevřené zase play-off.
    await page.locator('[data-node=nn-mf]').getByRole('link').click();
    await expect(page).toHaveURL(url(SCREENS.match, locale));
    await page.goBack();
    await expect(stage(t.league.playoff)).toHaveAttribute('aria-pressed', 'true');
  });

  test(`termíny ${locale}: Swiss od 17. 2., semifinále a finále zatím neoznámené`, async ({ page }) => {
    await page.goto(`${url(SCREENS.matches, locale)}#${locale === 'cs' ? 'playoff' : 'play-offs'}`, { waitUntil: 'networkidle' });
    await expect(page.locator('h1 + p')).toContainText(locale === 'cs' ? 'First Blood · od 17. 2. 2027.' : 'First Blood · from 17 Feb 2027.');
    for (const id of ['sf-1', 'sf-2', 'final']) await expect(page.locator(`[data-node=${id}]`)).toContainText(t.league.unannounced);
    const heads = await page.locator('main h3:visible').evaluateAll((nodes) => nodes.map((n) => n.firstChild!.textContent));
    expect(heads).toEqual([locale === 'cs' ? 'So 27. 2. 2027' : 'Sat 27 Feb 2027', t.league.unannounced, t.league.unannounced]);
    // Nikde nezbyl den po čtvrtfinále ani březen.
    for (const path of [SCREENS.matches, SCREENS.team, ADMIN_SECTIONS.allMatches, `/zapasy/${LOBBY_MATCH_ID}`]) {
      await page.goto(url(path, locale));
      expect(await page.locator('main').innerText(), path).not.toMatch(/\b28(?:\. 2\.| Feb)|\. 3\. 2027|\bMar\b|NaN|Invalid/);
    }
  });

  test(`pavouk ${locale}: záložky přibližují, posunutí uvolní ovládání bez oddálení`, async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`${url(SCREENS.matches, locale)}#${locale === 'cs' ? 'playoff' : 'play-offs'}`, { waitUntil: 'networkidle' });
    const view = page.locator('[data-bracket]');
    const zoom = page.locator('output');
    const tabs = page.getByRole('group', { name: t.matchesPage.part }).getByRole('button');
    const pressed = page.getByRole('group', { name: t.matchesPage.part }).locator('[aria-pressed=true]');
    await expect(view).toBeVisible();
    await expect(tabs).toHaveText([t.matchesPage.full, t.matchesPage.tabs.quarterfinal, t.matchesPage.tabs.semifinal, t.matchesPage.tabs.final]);
    await expect(pressed).toHaveText(t.matchesPage.full);
    const whole = await zoom.textContent();
    await tabs.nth(3).click();
    await expect(pressed).toHaveText(t.matchesPage.tabs.final);
    const inside = await view.evaluate((node) => {
      const [box, final] = [node, node.querySelector('[data-node=final]')!].map((item) => item.getBoundingClientRect());
      return final!.left >= box!.left && final!.right <= box!.right && final!.top >= box!.top && final!.bottom <= box!.bottom;
    });
    expect(inside, 'finále je celé v okně pavouka').toBe(true);
    await expect(zoom).not.toHaveText(whole!);
    const close = await zoom.textContent();
    if (phone(info.project.name)) await view.evaluate((node) => node.scrollBy(-60, 0));
    else {
      await view.scrollIntoViewIfNeeded();
      const box = (await view.boundingBox())!;
      await page.mouse.move(box.x + 30, box.y + 150);
      await page.mouse.down();
      await page.mouse.move(box.x + 180, box.y + 150, { steps: 5 });
      await page.mouse.up();
    }
    await expect(pressed).toHaveText(t.matchesPage.full);
    await expect(zoom).toHaveText(close!);
    await page.getByRole('button', { name: t.matchesPage.zoomOut }).click();
    await expect(zoom).not.toHaveText(close!);
    await tabs.first().click();
    await expect(zoom).toHaveText(whole!);
  });

  test(`detail týmu ${locale}: otevře se z tabulky i pavouka, jméno a rank má každý hráč`, async ({ page }) => {
    await page.goto(url(SCREENS.matches, locale), { waitUntil: 'networkidle' });
    const open = page.getByRole('table', { name: t.matchesPage.standings }).getByRole('button', { name: 'Praha Phantoms', exact: true }).first();
    await open.click();
    const panel = page.getByRole('dialog', { name: 'Praha Phantoms' });
    await expect(panel).toBeVisible();
    await panel.getByText('Orlojnik').click();
    await expect(panel.locator('details[open] tbody tr')).toHaveCount(5);
    const { violations } = await new AxeBuilder({ page }).include('.team-panel').analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
    await panel.getByRole('button', { name: 'Vltava Vipers' }).click();
    const other = page.getByRole('dialog', { name: 'Vltava Vipers' });
    await expect(other.locator('details')).toHaveCount(5);
    await expect(other.locator('details').first()).toContainText(/VV Test 1[A-Z][a-z]+ [A-Z][a-z]+ · [A-Z]/);
    await other.getByRole('button', { name: t.matchesPage.back }).click();
    await expect(panel).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.team-panel')).toBeHidden();
    await expect(open).toBeFocused();
  });

  test(`Kontakt ${locale} odkazuje na potvrzené účty ligy a zápas na kanál`, async ({ page }) => {
    await page.goto(url('/kontakt', locale));
    await expectSocials(page, locale);
    await page.goto(url(SCREENS.match, locale));
    const channel = page.getByRole('link', { name: CHANNEL.label });
    await expect(channel).toHaveAttribute('href', CHANNEL.href);
    await expect(channel).toHaveAttribute('rel', 'noopener');
  });

  test(`stránka zápasu ${locale}: hry série jdou přepnout`, async ({ page }) => {
    await page.goto(url(SCREENS.match, locale), { waitUntil: 'networkidle' });
    const games = page.getByRole('group', { name: t.matchPage.games }).getByRole('button');
    await expect(games).toHaveCount(3);
    await expect(page.locator('main table:visible')).toHaveCount(2);
    const first = await page.locator('main table:visible').first().textContent();
    await games.nth(1).click();
    await expect(page.locator('main table:visible')).toHaveCount(2);
    expect(await page.locator('main table:visible').first().textContent()).not.toBe(first);
  });
}

for (const locale of LOCALES) {
  test(`lobby ${locale}: oranžový rámeček s odpočtem, ready check, kód a návrat do zápasu`, async ({ page, context, browserName }) => {
    test.setTimeout(120_000);
    if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const t = texts[locale].lobbyPage;
    const status = texts[locale].lobbyStatus;
    const sent: string[] = [];
    page.on('request', (request) => request.method() !== 'GET' && sent.push(request.url()));
    const list = `${url(SCREENS.matches, locale)}#${locale === 'cs' ? 'playoff' : 'play-offs'}`;
    const node = page.locator('[data-node=pp-vv]');
    const row = page.locator('li[data-joining]');
    const lobby = page.locator('[data-lobby]');
    const press = (text: string, game = 1) => lobby.getByRole('button', { name: text.replace('#', `${game}`), exact: true }).click();
    const axe = async () => {
      const { violations } = await new AxeBuilder({ page }).include('main').analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
    };

    // Bez přihlášení je vidět rámeček a odpočet, ale vstoupit nejde. Nic se neukládá.
    await page.goto(list, { waitUntil: 'networkidle' });
    await expect(node.locator('[data-joining=true]')).toHaveCount(1);
    await expect(row).toHaveAttribute('data-joining', 'true');
    await expect(node).toContainText(/1[45]:\d\d/);
    await expect(row).toContainText(/1[45]:\d\d/);
    await expect(node).not.toContainText(status.join);
    await node.getByRole('link').click();
    await expect(page).toHaveURL(url(`/zapasy/${LOBBY_MATCH_ID}`, locale));
    await expect(lobby).toHaveAttribute('data-joining', 'true');
    await expect(lobby).toHaveCSS('border-top-color', 'rgb(255, 122, 47)');
    await expect(lobby.locator('[data-timer]')).toHaveText(/^14:\d\d$/);
    await expect(lobby.getByRole('button', { name: t.join })).toHaveCount(0);
    expect(await page.evaluate(() => sessionStorage.length)).toBe(0);
    await axe();

    // Hráč týmu vstoupí a na konci odpočtu potvrdí připravenost.
    await press(t.tryIt);
    await press(t.join);
    await expect(lobby.getByRole('heading', { level: 2 })).toHaveText(t.insideTitle);
    await expect(lobby.getByRole('heading', { level: 2 })).toBeFocused();
    await expect(lobby.locator('[data-slot=a2]')).toContainText(t.stateIn);
    await press(t.testSkip);
    await expect(lobby.locator('[data-timer]')).toHaveText(/^(1:00|0:5\d)$/);
    await axe();
    await press(t.ready);
    await expect(lobby).toContainText(t.confirmedText);
    await expect(lobby).toHaveAttribute('data-lobby', 'start', { timeout: 15_000 });
    await expect(lobby).toHaveAttribute('data-joining', 'false');

    // Kód je zakrytý a zkopírovat jde i tak.
    await press(t.start);
    const code = lobby.locator('[data-code]');
    await expect(code).not.toContainText('TEST');
    await press(t.copy);
    await expect(page.locator('[data-toast]')).toHaveText(t.copied);
    if (browserName === 'chromium') expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('TEST-CODE-PP-VV-G1');
    await press(t.show);
    await expect(code).toHaveText('TEST-CODE-PP-VV-G1');
    await axe();

    // Kdo odejde, vrátí se z pavouka. Kód je zase zakrytý.
    await page.reload({ waitUntil: 'networkidle' });
    await expect(code).toHaveCount(0);
    await page.goto(list, { waitUntil: 'networkidle' });
    await expect(node.locator('[data-joining=false]')).toHaveCount(1);
    await node.getByRole('link', { name: status.again }).click();
    await press(t.again);
    await expect(code).not.toContainText('TEST');

    // Bo3: druhá hra má nový kód, po dvou výhrách je konec.
    const name = 'Praha Phantoms';
    await press(t.testEnd.replace('$', name));
    await expect(lobby).toHaveAttribute('data-lobby', 'loading');
    await expect(page.locator('h1')).toContainText('0 : 0');
    await press(t.testMissing);
    await expect(lobby.getByRole('button', { name: t.upload })).toBeVisible();
    await press(t.testArrived);
    await expect(page.locator('h1')).toContainText('1 : 0');
    await expect(lobby.getByRole('heading', { level: 2 })).toHaveText(t.wonGame.replace('$', name).replace('#', '1'));
    await expect(lobby).toHaveAttribute('data-joining', 'true');
    await expect(lobby.locator('[data-timer]')).toHaveText(/^(5:00|4:5\d)$/);
    await expect(page.locator('[data-results] table:visible')).toHaveCount(2);
    await axe();
    await press(t.testSkip);
    await press(t.ready);
    await expect(lobby).toHaveAttribute('data-lobby', 'start', { timeout: 15_000 });
    await press(t.start, 2);
    await press(t.show);
    await expect(code).toHaveText('TEST-CODE-PP-VV-G2');
    await press(t.testWin.replace('$', name), 2);
    await expect(lobby.getByRole('heading', { level: 2 })).toHaveText(t.overTitle.replace('#', name), { timeout: 10_000 });
    await expect(page.locator('h1')).toContainText('2 : 0');
    await expect(page.locator('[data-results] > section')).toHaveCount(2);
    await axe();

    // Vítěz je hned v semifinále pavouka i v rozpisu.
    await lobby.getByRole('link', { name: t.showBracket }).click();
    await expect(page.locator('[data-node=sf-2]')).toContainText(name);
    await page.goBack();
    await press(t.testReset);
    await expect(lobby).toHaveAttribute('data-lobby', 'open');
    expect(sent).toEqual([]);
  });
}

test('bany obou týmů jsou červené', async ({ page }) => {
  await page.goto(url(SCREENS.match, 'en'));
  const colors = await page.locator('section[aria-labelledby=draft] svg path').evaluateAll((nodes) => nodes.map((n) => getComputedStyle(n).stroke));
  expect(colors).toEqual(Array(10).fill('rgb(224, 48, 30)'));
});

test('u každého hráče je jméno, herní jméno a rank, u vyloučení jen herní jméno a délka', async ({ page }) => {
  await page.goto(url(SCREENS.match, 'cs'));
  for (const table of await page.locator('main table:visible').all()) {
    for (const player of await table.locator('tbody th').allInnerTexts()) expect(player).toMatch(/^.+\n+[A-Z][a-z]+ [A-Z][a-z]+ · [A-Z]\w+/);
  }
  await page.goto('/en/teams/tatra-titans');
  await expect(page.locator('section[aria-labelledby=roster] li')).toHaveCount(7);
  for (const player of await page.locator('section[aria-labelledby=roster] li').allInnerTexts()) expect(player).toMatch(/TT Test \d\n+[A-Z][a-z]+ [A-Z][a-z]+ · [A-Z]\w+/i);
  await page.goto(url(SCREENS.teams, 'cs'));
  expect((await page.locator('[data-exclusions] li').allInnerTexts()).map((text) => text.replace(/\s+/g, ' ').toLowerCase())).toEqual(['odpojovac od 20. 2. 2027 do konce následujícího turnaje']);
});

test('fokus nezajede pod lištu náhledu', async ({ page, browserName }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  await page.goto(url(SCREENS.registration2, 'en'), { waitUntil: 'networkidle' });
  await page.locator('main input').first().focus();
  for (let i = 0; i < 22; i++) {
    await page.keyboard.press(tab);
    await page.waitForTimeout(60);
    const covered = await page.evaluate(() => {
      const node = document.activeElement;
      if (!node || node === document.body || node.closest('.preview-bar, .site-header')) return null;
      const box = node.getBoundingClientRect();
      const limit = document.querySelector('.preview-bar')!.getBoundingClientRect().top;
      return box.bottom > limit || box.top < 74 ? `${node.textContent || node.id} ${box.top}–${box.bottom}` : null;
    });
    expect(covered).toBeNull();
  }
});

test('stránky veřejného webu a neznámé adresy tu nejsou', async ({ request }, info) => {
  test.skip(info.project.name !== 'riot-chromium-1440', 'nezávisí na prohlížeči');
  for (const path of ['/vip', '/en/vip', '/first-blood', '/en/first-blood', '/en/matches/xx', '/en/teams/xx', '/en/zapasy', '/en/confirm/x', '/en/consent/test', '/souhlas/test', '/admin/souhlasy', '/en/register/consents', '/en/potvrzeni/test', '/en/admin/xx', '/en/admin/zapasy', '/admin/matches']) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('https://riot.csleague.cz/en/rules');
  expect(sitemap).not.toMatch(/matches|register|admin/);
});
