# Nový web CSL

Next.js 15, TypeScript, Tailwind CSS 4, next-intl. Hotová je fáze 1: úvod, pravidla, právní stránky a kontakt, česky a anglicky. Angličtina je na `/en` a má anglické adresy, třeba `/en/contact`.

Z jednoho kódu jsou dvě verze:

| Verze | Lokálně | Kde běží |
|---|---|---|
| veřejná | http://localhost:4330 | dev.csleague.cz, za heslem |
| pro Riot (`SITE_VARIANT=riot`) | http://localhost:4331 | riot.csleague.cz, bez hesla |

## Nasazení

**Push do `main`, který mění něco v `sites/dev`, se sám dostane na https://dev.csleague.cz i na https://riot.csleague.cz.** riot je veřejný a dívají se na něj lidé z Riotu: změnu vidí během několika minut. Co není hotové, nech ve větvi. Přístup na server k ničemu z toho nepotřebuješ.

1. GitHub spustí lint, typy, testy, build obou verzí a Playwright. Popisuje to `.github/workflows/dev.yml`.
2. Když všechno projde, uloží z jednoho commitu dva obrazy, pro dev a pro riot. Když něco neprojde, oba weby zůstanou, jak jsou.
3. Server se každé 2 minuty podívá po nových obrazech. Novou verzi spustí vedle staré, zkontroluje ji a teprve potom přepne. Když nenaběhne, dál běží stará. dev a riot se přepínají každý zvlášť.

Od pushe to trvá asi 5 až 7 minut. U pull requestu běží jen testy, nic se nenasazuje.

- **Co kde běží:** https://dev.csleague.cz/version.txt a https://riot.csleague.cz/version.txt ukážou commit a odkaz na něj.
- **Kde vidět chybu:** záložka [Actions](https://github.com/Dr0pyyyy/csleague-web/actions/workflows/dev.yml), u commitu křížek. Klikni na neúspěšný krok.
- **Všechno je zelené, ale po 10 minutách je ve `version.txt` pořád starý commit:** nová verze na serveru nenaběhla, nebo ji server nestáhl. Zkus kontejner u sebe (níže), potom napiš Adamovi. Commit, který mění jen soubory mimo `sites/dev`, se nenasazuje a ve `version.txt` být nemá.
- **Vrátit změnu:** `git revert` a push. Když to na riotu spěchá, napiš Adamovi, předchozí verzi vrátí hned.
- **Spustit znovu ručně:** Actions, „dev“, Run workflow, větev `main`. Starší commit novější verzi nepřepíše.

Kontejnery jsou schválně omezené: běží bez roota, soubory jen pro čtení (kromě `/tmp`), 384 MB paměti, **bez přístupu na internet** a k ostatním službám na serveru. `/version.txt` a úvodní stránky v obou jazycích musí fungovat, server podle nich pozná, že verze běží.

O tohle požádej Adama: heslo na dev, tajné hodnoty (databáze, Discord, vývojový klíč k Riot API; názvy jsou v `.env.example`), obsah `/riot.txt`, přístup kontejneru na internet nebo k databázi, vyšší limity, vrácení předchozí verze a pozastavení nasazování. csleague.cz nasazuje jen Adam.

## Spuštění

Potřebuješ Node.js 22 nebo novější. Všechno se spouští ze složky `sites/dev`.

```bash
npm ci
npm run dev        # vývoj na http://localhost:4330
```

Produkční build na http://localhost:4330, jen pro tenhle počítač (127.0.0.1). Běží dál i po zavření terminálu, ne po restartu počítače:

```bash
npm run build
mkdir -p .run
nohup npm start > .run/server.log 2>&1 < /dev/null & disown
```

Zastavení a kontrola:

```bash
lsof -ti tcp:4330 -sTCP:LISTEN | xargs kill    # zastavit
lsof -nP -iTCP:4330 -sTCP:LISTEN               # běží?
```

Po změně kódu server zastav, spusť znovu `npm run build` a teprve potom `npm start`.

## Verze pro Riot

Stejná aplikace s vlastním menu a náhledy obrazovek, které ještě nejsou hotové (přihlášení, přihláška, administrace, zápasy, tournament code, týmy). Náhledy mají testovací data a dole lištu, která to říká. Zapíná se proměnnou `SITE_VARIANT=riot` při buildu; skripty s `:riot` ji nastaví samy. Build je zvlášť ve složce `.next-riot`, takže obě verze můžou běžet najednou.

```bash
npm run dev:riot      # vývoj na http://localhost:4331
```

Produkční build na http://localhost:4331, jen pro tenhle počítač. `/` vede na `/en`:

```bash
npm run build:riot
mkdir -p .run
nohup npm run start:riot > .run/riot.log 2>&1 < /dev/null & disown

lsof -ti tcp:4331 -sTCP:LISTEN | xargs kill    # zastavit
```

### Zápis výsledku po zápase

Náhledy čtou týmy, zápasy a výsledky z `lib/riot-preview/season.json`. Zatím jsou v něm vymyšlená data. Je v nich 12 týmů, pět kol Swissu (`phase: swiss`, `round`) a play-off (`slot` je pořadí zápasu v kole shora). Tabulka i postup v pavouku se počítají ze zápasů, `teamA` a `teamB` jsou `null`, dokud se neví, kdo postoupí, `scheduledAt` je `null`, dokud termín není oznámený.

1. Ovládací aplikace uloží po hře soubor do složky `Zápasy`.
2. V administraci v části Výsledky a kontumace ho vyber tlačítkem „Vybrat soubor hry“. Skóre, statistiky a tabulka se dopočítají v prohlížeči, nic se neodesílá.
3. Stáhni nový `season.json`, nahraď jím ten v repu a web znovu sestav.

Lobby zápasu PP – VV se zkouší přímo na stránce zápasu: přihlas se jako TEST (hraje za PP) nebo TEST2 (za VV), vstup do lobby, potvrď ready check a spusť hru. Po hře se načte výsledek se statistikami, začne pětiminutová pauza (délka je návrh) a po dvou výhrách vítěz postoupí v pavouku. Odpočet, ostatní hráči, kód i výsledky (`lobby-games.json`) jsou vymyšlené (`lib/riot-preview/test-lobby.ts`).

`season.json` smí vidět každý. Riot ID soupisek, kódy, věk hráčů do 18 let a log jsou zvlášť v `lib/riot-preview/admin.json`. Se skutečnými daty nesmí do repa ani jeden z těch souborů, dokud nebude hotový backend.

## Kontejner s verzí pro Riot

Stejný obraz, jaký běží na serveru. Bez parametrů je to verze pro Riot:

```bash
docker build --build-arg APP_COMMIT=$(git rev-parse HEAD) -t csl-riot .
docker run --rm --read-only --tmpfs /tmp --tmpfs /app/.next-riot/cache:uid=1000,gid=1000 -p 127.0.0.1:4360:3000 csl-riot
```

Veřejná verze pro dev:

```bash
docker build --build-arg SITE_VARIANT=public --build-arg SITE_URL=https://dev.csleague.cz \
  --build-arg SITE_DEV_BAR=1 --build-arg APP_COMMIT=$(git rev-parse HEAD) -t csl-dev .
docker run --rm --read-only --tmpfs /tmp --tmpfs /app/.next/cache:uid=1000,gid=1000 -p 127.0.0.1:4350:3000 csl-dev
```

- Adresa webu a varianta jsou v obrazu z buildu, viz `Dockerfile`.
- `/riot.txt`: obsah je v proměnné `RIOT_VERIFICATION_TXT` na serveru, zadává ho Adam. Nový build není potřeba, bez hodnoty vrací 404.
- Bezpečnostní hlavičky včetně CSP posílá aplikace, proxy je nepřidává.

## Kontroly

```bash
npm run lint
npm run typecheck
npm test                       # texty, překlady, adresy
npx playwright install chromium webkit   # jen poprvé
npm run build && npm run build:riot && npm run test:e2e   # obě verze, 1440, 1024 a 390 px, Chromium a WebKit
npm audit
```

`npm run check` spustí všechno kromě auditu. Před pushem spusť aspoň lint, typecheck, testy a build verze, které se změna týká.

Testy verze pro Riot jdou pustit i proti běžící adrese, třeba kontejneru: `RIOT_URL=http://127.0.0.1:4360 npm run test:e2e`. Když vedle běží testy z jiné složky, zvol jiné porty: `E2E_PORT=4351` (zaberou čtyři po sobě).

Přehrávač videa se testuje na stránce s vymyšlenými ID, kterou zapíná `SITE_E2E=1` jen v `next dev`. V žádném buildu není.

## Nastavení

Proměnné jsou popsané v [.env.example](.env.example). Bez nich je web s `noindex` a bez pruhu „Vývojová verze“. Na nasazeném dev.csleague.cz musí být `SITE_DEV_BAR=1` a `SITE_URL=https://dev.csleague.cz`. `SITE_ENV=production` patří jen na ostrý web. Verze pro Riot má noindex vždy a výchozí adresu `https://riot.csleague.cz`. Všechny `SITE_*` se čtou při buildu, `RIOT_VERIFICATION_TXT` a `APP_COMMIT` za běhu.

Na vlastním serveru stačí `npm ci`, `npm run build` a `npm start` za reverzní proxy. `-H localhost` ve skriptech neměň na `127.0.0.1`: Next.js 15 by přesměrovával dokola.

Pravidla pro práci na webu jsou v [CLAUDE.md](CLAUDE.md). Na to, co není rozhodnuté, se zeptej Adama nebo Ondřeje.
