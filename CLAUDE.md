# CSL web: pravidla pro Claude

CSL je nová liga v League of Legends pro Česko a Slovensko, start v roce 2027. **Nový web je v `sites/dev`.**

| Adresa | Z čeho běží | K čemu je | Kdo ho smí vidět |
|---|---|---|---|
| csleague.cz | `sites/main` | jen stránka „coming soon“ | všichni |
| riot.csleague.cz | `sites/dev` sestavené s `SITE_VARIANT=riot` | verze pro Riot, česky i anglicky | kdo má odkaz, bez hesla, mimo vyhledávače |
| dev.csleague.cz | zatím stará zástupná stránka, nový vývoj je v `sites/dev` | vývoj | kdo má společné heslo od Adama, mimo vyhledávače; heslo nikdy nepatří do repa, issues, pull requestů ani screenshotů |

`sites/riot` je jen starý statický placeholder. Na riot.csleague.cz už neběží a změna v něm se tam neprojeví.

## Který web měním

- **Před každou změnou urči, kterého webu se týká.** Když to ze zadání není jasné, zeptej se. Nehádej.
- `sites/main` měň jen tehdy, když Adam výslovně chce změnu na csleague.cz.
- Nový vývoj patří do `sites/dev`, a to i všechno pro Riot. `sites/riot` neměň, pokud o to Adam výslovně nepožádá. Z `sites/dev` do `sites/main` se něco přesouvá jen na pokyn Adama.
- Jeden pull request mění jeden web a jeho název webem začíná: `[main] …`, `[riot] …`, `[dev] …`. Úpravy společných souborů mimo `sites/` mají `[repo] …`. Verze pro Riot je taky `[dev]`.
- Merge nic nepublikuje. O zveřejnění rozhoduje Adam, na webu proto může běžet starší verze než v `main`.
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
npm run check       # před pull requestem: lint, typy, testy, build obou verzí, Playwright
```

## Jak pracujeme

- Nikdy necommituj ani nepushuj do `main`. Jedna změna = jedna větev = jeden pull request.
- Do pull requestu napiš, co se mění a proč, a přidej screenshot na počítači (1440×900) i na mobilu (390×844).
- Schvaluje, merguje a nasazuje jen Adam.
- Žádný force push. Neměň nastavení repa, pravidla větví ani `.github/CODEOWNERS`.
- Předem se zeptej Adama na novou závislost, externí službu a každé rozhodnutí o produktu, značce nebo textech. Co není rozhodnuté, si nedomýšlej.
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
