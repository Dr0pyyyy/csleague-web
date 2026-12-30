# Nový web CSL

Next.js 15, TypeScript, Tailwind CSS 4, next-intl. Hotová je fáze 1: úvod, pravidla, právní stránky a kontakt, česky a anglicky. Angličtina je na `/en` a má anglické adresy, třeba `/en/contact`.

Z jednoho kódu jsou dvě verze:

| Verze | Lokálně | Kde běží |
|---|---|---|
| veřejná | http://localhost:4330 | zatím nikde; na dev.csleague.cz je stará zástupná stránka |
| pro Riot (`SITE_VARIANT=riot`) | http://localhost:4331 | riot.csleague.cz, starší build bez stránek hráče (`/potvrzeni/test` a `/souhlas/test`) |

Push ani merge nic nepublikuje, nasazuje jen Adam.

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

Náhledy čtou týmy, zápasy a výsledky z `lib/riot-preview/season.json`. Zatím jsou v něm vymyšlená data.

1. Ovládací aplikace uloží po hře soubor do složky `Zápasy`.
2. V administraci v části Výsledky a kontumace ho vyber tlačítkem „Vybrat soubor hry“. Skóre, statistiky a tabulka se dopočítají v prohlížeči, nic se neodesílá.
3. Stáhni nový `season.json`, nahraď jím ten v repu a web znovu sestav.

`season.json` smí vidět každý. Riot ID soupisek, kódy, souhlasy zástupců a log jsou zvlášť v `lib/riot-preview/admin.json`. Se skutečnými daty nesmí do repa ani jeden z těch souborů, dokud nebude hotový backend.

## Kontejner s verzí pro Riot

Na https://riot.csleague.cz běží verze pro Riot v kontejneru. Nasazuje jen Adam. Obraz pro vyzkoušení postavíš takhle:

```bash
TAG=$(git rev-parse --short HEAD)
docker buildx build --platform linux/amd64 --provenance=false \
  --output type=docker,name=csleague-riot:$TAG,dest=/tmp/csleague-riot-$TAG.tar .
```

- Adresa `https://riot.csleague.cz` a varianta jsou v obrazu z buildu, viz `Dockerfile`.
- `compose.riot.yml` kontejner omezuje: běží bez roota, soubory jen pro čtení, bez portů do internetu, limit paměti a procesoru. Hodnoty pro něj jsou v `.env`, který do repa nepatří.
- `/riot.txt`: obsah je v proměnné `RIOT_VERIFICATION_TXT`. Nový build není potřeba, bez hodnoty vrací 404.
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

Testy verze pro Riot jdou pustit i proti běžící adrese, třeba kontejneru: `RIOT_URL=http://127.0.0.1:4360 npm run test:e2e`. Když vedle běží testy z jiné složky, zvol jiné porty: `E2E_PORT=4351`.

## Nastavení

Proměnné jsou popsané v [.env.example](.env.example). Bez nich je web s `noindex` a bez pruhu „Vývojová verze“. Na nasazeném dev.csleague.cz musí být `SITE_DEV_BAR=1` a `SITE_URL=https://dev.csleague.cz`. `SITE_ENV=production` patří jen na ostrý web. Verze pro Riot má noindex vždy a výchozí adresu `https://riot.csleague.cz`. Všechny `SITE_*` se čtou při buildu, `RIOT_VERIFICATION_TXT` za běhu.

Na vlastním serveru stačí `npm ci`, `npm run build` a `npm start` za reverzní proxy. `-H localhost` ve skriptech neměň na `127.0.0.1`: Next.js 15 by přesměrovával dokola.

Pravidla pro práci na webu jsou v [CLAUDE.md](CLAUDE.md). Na to, co není rozhodnuté, se zeptej Adama nebo Ondřeje.
