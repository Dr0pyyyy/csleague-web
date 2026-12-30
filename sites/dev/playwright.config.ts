import { defineConfig } from '@playwright/test';

const SIZES = { '1440': [1440, 900], '1024': [1024, 768], '390': [390, 844] } as const;
// Riot testy proti už běžící adrese, třeba kontejneru: RIOT_URL=http://127.0.0.1:4360
const riotUrl = process.env.RIOT_URL?.replace(/\/+$/, '');
// Čtyři porty po sobě. Jiný začátek se hodí, když vedle běží testy z jiné složky.
const port = Number(process.env.E2E_PORT || 4341);
const server = (port: number, env: Record<string, string>, mode: 'start' | 'dev' = 'start', ready = '/robots.txt') => ({
  command: `node node_modules/next/dist/bin/next ${mode} -H localhost -p ${port}`,
  url: `http://127.0.0.1:${port}${ready}`,
  env: { NEXT_TELEMETRY_DISABLED: '1', NODE_OPTIONS: '--dns-result-order=ipv4first', ...env },
  reuseExistingServer: true,
});

/** Testuje produkční build: nejdřív `npm run build` a `npm run build:riot`. */
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: 3,
  reporter: 'list',
  webServer: riotUrl ? undefined : [
    server(port, { RIOT_VERIFICATION_TXT: '', APP_COMMIT: '' }),
    server(port + 1, { RIOT_VERIFICATION_TXT: 'csl-test', APP_COMMIT: 'abc1234' }),
    server(port + 2, { SITE_VARIANT: 'riot' }),
    // Přehrávač s testovacími videi. Skutečný záznam web zatím nemá, a tak stránka není v žádném buildu.
    // Testy začnou, až je stránka přeložená: dvě první návštěvy naráz by v next dev četly rozepsaný soubor.
    server(port + 3, { SITE_E2E: '1' }, 'dev', '/e2e-video'),
  ],
  // Veřejný web běží na prvním portu, verze pro Riot na třetím. Projekty pro Riot mají v názvu „riot-“.
  projects: (['chromium', 'webkit'] as const).flatMap((browserName) =>
    Object.entries(SIZES).flatMap(([name, [width, height]]) => [
      {
        name: `${browserName}-${name}`,
        testIgnore: /riot\.spec/,
        use: { browserName, viewport: { width, height }, baseURL: `http://127.0.0.1:${port}` },
      },
      {
        name: `riot-${browserName}-${name}`,
        testMatch: /(riot|consent)\.spec/,
        use: { browserName, viewport: { width, height }, baseURL: riotUrl ?? `http://127.0.0.1:${port + 2}` },
      },
    ]),
  ).filter(({ name }) => !riotUrl || name.startsWith('riot-')),
});
