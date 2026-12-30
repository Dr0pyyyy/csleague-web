# CSL web: pravidla pro Claude

CSL je nová liga v League of Legends pro Česko a Slovensko, start v roce 2027. **Nový web je v `sites/dev`.**

| Adresa | Z čeho běží | K čemu je | Kdo ho smí vidět |
|---|---|---|---|
| csleague.cz | `sites/main` | jen stránka „coming soon“ | všichni |
| riot.csleague.cz | `sites/dev` sestavené s `SITE_VARIANT=riot`, **nasazuje se samo z `main`** | verze pro Riot, česky i anglicky | kdo má odkaz, bez hesla, mimo vyhledávače |
| dev.csleague.cz | `sites/dev`, veřejná verze, **nasazuje se sama z `main`** | vývoj | kdo má společné heslo od Adama, mimo vyhledávače; heslo nikdy nepatří do repa, issues, pull requestů ani screenshotů |

`sites/riot` je jen starý statický placeholder. Na riot.csleague.cz už neběží a změna v něm se tam neprojeví.

## Který web měním

- **Před každou změnou urči, kterého webu se týká.** Když to ze zadání není jasné, zeptej se. Nehádej.
- `sites/main` měň jen tehdy, když Adam nebo Ondřej výslovně chce změnu na csleague.cz.
- Nový vývoj patří do `sites/dev`, a to i všechno pro Riot. `sites/riot` neměň, pokud o to Adam nebo Ondřej výslovně nepožádá. Z `sites/dev` do `sites/main` se něco přesouvá jen na pokyn Adama nebo Ondřeje.
- Jeden commit nebo pull request mění jeden web a jeho název webem začíná: `[main] …`, `[riot] …`, `[dev] …`. Úpravy společných souborů mimo `sites/` mají `[repo] …`. Verze pro Riot je taky `[dev]`.
- **Push nebo merge do `main`, který mění `sites/dev`, se po testech na GitHubu sám nasadí na dev.csleague.cz i na riot.csleague.cz.** riot je bez hesla a dívají se na něj lidé z Riotu: co pushneš do `main`, vidí během několika minut. Nehotové věci proto nech ve větvi. Postup je v [sites/dev/README.md](sites/dev/README.md#nasazení). Na csleague.cz se nic samo nedostane, tam nasazuje jen Adam.
- Všechno ve všech třech složkách je veřejně čitelné na GitHubu, i to, co je na dev. Totéž platí pro commity, větve, pull requesty a screenshoty.
- Každá složka je celý web a zveřejňuje se samostatně. Neodkazuj z ní na soubory v jiné složce; co web potřebuje, musí mít u sebe.

Než začneš, přečti si `CLAUDE.md` ve složce webu, který měníš. Dál:

- `docs/BRAND.md`: před změnou vzhledu nebo textů
- `docs/BEZPECNOST.md`: před prací s daty, formuláři, skripty třetích stran, závislostmi nebo backendem

`sites/main` a `sites/riot` spustíš z kořene repa bez instalace a buildu. `sites/dev` je aplikace v Next.js, viz `sites/dev/README.md`:

```bash
python3 -m http.server 8001 --bind 127.0.0.1 -d sites/main   # http://localhost:8001
python3 -m http.server 8002 --bind 127.0.0.1 -d sites/riot   # http://localhost:8002

cd sites/dev && npm ci
npm run dev         # veřejná verze, http://localhost:4330
npm run dev:riot    # verze pro Riot, http://localhost:4331
npm run check       # kompletní kontrola: lint, typy, testy, build obou verzí, Playwright
```

## Jak pracujeme

- Menší změny můžou jít rovnou do `main`. Claude tam pushuje, když ho o to požádá člověk, se kterým pracuje.
- Větev a pull request jsou dobrovolné. Hodí se na větší změny, nebo když chceš, aby se na to podíval někdo další. Schválení není potřeba, mergovat může každý, kdo má právo zápisu. Do pull requestu napiš, co se mění a proč, a u změny vzhledu přidej screenshot na počítači (1440×900) i na mobilu (390×844).
- Před `main` změny nikdo další nekontroluje, zkontroluj je proto sám:
  1. Začni s aktuálním `main`: `git pull --rebase`.
  2. Po změně v `sites/dev` spusť `npm run lint`, `npm run typecheck`, `npm test` a build verze, které se změna týká: `npm run build` (veřejná), `npm run build:riot` (pro Riot), u společného kódu obě. U větší změny celé `npm run check`. Co neprojde, nepushuj.
  3. Projdi `git diff`. Repo je veřejné: tajné ani osobní údaje do něj nikdy nepatří, viz `docs/BEZPECNOST.md`.
- Žádný force push. Když push neprojde, protože je v `main` něco nového, dej `git pull --rebase` a zkus to znovu.
- Neměň nastavení repa ani pravidla větví, to dělá jen Adam.
- Předem se zeptej Adama nebo Ondřeje na novou závislost, externí službu a každé rozhodnutí o produktu, značce nebo textech. Co není rozhodnuté, si nedomýšlej.
- Když máš něco odebrat, odeber jen to. Všechno ostatní nech ve stejné velikosti a na stejném místě, volné místo nezaplňuj.

## Pravidla pro všechny weby

- `sites/main` a `sites/riot`: čisté HTML, CSS a málo JavaScriptu, bez frameworku a buildu. `sites/dev` je v Next.js s TypeScriptem a Tailwindem.
- `sites/dev` je celý česky i anglicky, angličtina na `/en` s anglickými adresami.
- Nikde žádný požadavek na cizí server (CDN, Google Fonts, analytika).
- Fonty jen z `assets/fonts/` daného webu (v `sites/dev` z `public/assets/fonts/`), vždy i s licencemi `OFL-*.txt`.
- Sémantické a validní HTML, správná diakritika. `lang="cs"` pro main, `lang="en"` pro riot, v dev podle jazyka stránky.
- Přístupnost: kontrast textu aspoň 4,5 : 1 (velký text 3 : 1), ovládání klávesnicí s viditelným fokusem, `alt` u obrázků (dekorativní mají `alt=""`).
- `prefers-reduced-motion`: jen statický obrázek, video ani animace se nestahují.
- Načítání nesmí posouvat obsah (CLS 0). Obrázky mají rozměry, náhradní fonty podobnou šířku jako skutečné.
- Velké soubory jen po domluvě, obrázky zmenši a ulož jako WebP nebo SVG.
- Soubory v `assets/` si prohlížeče pamatují rok. Změněný soubor proto musí dostat nový název nebo `?v=2` všude, kde se na něj odkazuje.

Zkontroluj tyto velikosti, nic se nesmí překrývat ani ořezávat: 1280×800, 1366×768, 1440×900, 1440×1000, 1920×1080, 2560×1080, 1024×768, 768×1024, 390×844, 390×664, 360×740, 320×568. Vyzkoušej Chrome, Firefox a Safari.
