import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { CONSENT_COOKIE, parseConsent } from '../../lib/consent';
import cs from '../../messages/cs.json' with { type: 'json' };
import en from '../../messages/en.json' with { type: 'json' };

/** Testovací stránka s vymyšlenými ID běží zvlášť v next dev, viz playwright.config.ts. */
const base = `http://localhost:${Number(process.env.E2E_PORT || 4341) + 3}`;
const PLAYERS = /^https:\/\/([^/]+\.)?(twitch\.tv|ttvnw\.net|youtube\.com|youtube-nocookie\.com|ytimg\.com|googlevideo\.com)\//;

for (const [path, t, texts] of [
  ['/e2e-video', cs.cookies, ['Záznam je na Twitchi. Načtením přehrávače povolíte cookies Twitche.', 'Záznam je na YouTube. Načtením přehrávače povolíte cookies YouTube.']],
  ['/en/e2e-video', en.cookies, ['The recording is on Twitch. Loading the player allows Twitch cookies.', 'The recording is on YouTube. Loading the player allows YouTube cookies.']],
] as const) {
  test(`přehrávač ${path}: před souhlasem nic, po kliknutí iframe`, async ({ page, context }) => {
    test.setTimeout(60_000); // první otevření stránky v next dev čeká na překlad
    const requests: string[] = [];
    const violations: string[] = [];
    page.on('console', (message) => /Content Security Policy/i.test(message.text()) && violations.push(message.text()));
    // Nic neodejde ven: odpověď Twitche a YouTube nahrazuje prázdná stránka.
    await context.route(PLAYERS, (route) => {
      requests.push(route.request().url());
      return route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>player</title>' });
    });
    const response = await page.goto(base + path, { waitUntil: 'load' });
    expect(await response!.text()).not.toMatch(/<iframe/);
    const blocks = page.locator('[data-video-blocked]');
    await expect(blocks).toHaveCount(2);
    await expect(blocks.locator('p')).toHaveText([...texts]);
    await expect(blocks.getByRole('link', { name: 'Twitch' })).toHaveAttribute('href', 'https://www.twitch.tv/videos/1');
    await expect(blocks.getByRole('link', { name: 'YouTube' })).toHaveAttribute('href', 'https://www.youtube.com/watch?v=test');

    // „Jen nezbytné“ přehrávač nepovolí.
    await page.locator('.consent-bar').getByRole('button', { name: t.necessaryOnly }).click();
    await expect(page.locator('.consent')).toHaveCount(0);
    await expect(page.locator('iframe')).toHaveCount(0);
    expect(requests).toEqual([]);
    const { violations: problems } = await new AxeBuilder({ page }).include('main').analyze();
    expect(problems.map((v) => v.id)).toEqual([]);

    await blocks.first().getByRole('button', { name: t.embed.load }).click();
    const twitch = page.locator('iframe[title=Twitch]');
    await expect(twitch).toHaveAttribute('src', 'https://player.twitch.tv/?video=1&parent=localhost&autoplay=false');
    await expect(twitch).toBeFocused();
    await expect(page.locator('iframe[title=YouTube]')).toHaveAttribute('src', 'https://www.youtube-nocookie.com/embed/test');
    const read = async () => parseConsent((await context.cookies()).find(({ name }) => name === CONSENT_COOKIE)?.value);
    expect(await read()).toMatchObject({ embeds: true, analytics: false });
    await expect.poll(() => requests.length).toBeGreaterThanOrEqual(2);
    expect(violations).toEqual([]);

    // Souhlas platí i po obnovení a po odvolání v patičce přehrávače zase zmizí.
    await page.reload();
    await expect(page.locator('iframe')).toHaveCount(2);
    await page.locator('footer').getByRole('button', { name: 'Cookies' }).click();
    await page.locator('.consent-settings').getByRole('switch').nth(1).click();
    await page.locator('.consent-settings').getByRole('button', { name: t.save }).click();
    await expect(page.locator('iframe')).toHaveCount(0);
    await expect(blocks).toHaveCount(2);
    expect(await read()).toMatchObject({ embeds: false });
  });
}

test('testovací stránka v sestaveném webu není', async ({ request }) => {
  for (const path of ['/e2e-video', '/en/e2e-video']) expect((await request.get(path)).status()).toBe(404);
});
