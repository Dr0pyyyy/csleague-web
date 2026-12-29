# CSL web: pravidla pro Claude

CSL je nová liga v League of Legends pro Česko a Slovensko, start v roce 2027. V repu jsou **tři samostatné weby**:

| Adresa | Složka | K čemu je | Kdo ho smí vidět |
|---|---|---|---|
| csleague.cz | `sites/main` | jen stránka „coming soon“ | všichni |
| riot.csleague.cz | `sites/riot` | obsah pro Riot, anglicky | kdo má odkaz, bez hesla, mimo vyhledávače |
| dev.csleague.cz | `sites/dev` | vývoj | kdo má společné heslo od Adama, mimo vyhledávače; heslo nikdy nepatří do repa, issues, pull requestů ani screenshotů |

## Který web měním

- **Před každou změnou urči, kterého webu se týká.** Když to ze zadání není jasné, zeptej se. Nehádej.
- `sites/main` měň jen tehdy, když Adam výslovně chce změnu na csleague.cz.
- Nový vývoj patří do `sites/dev`, obsah pro Riot do `sites/riot`. Z dev do riot nebo main se něco přesouvá jen na pokyn Adama.
- Jeden pull request mění jeden web a jeho název webem začíná: `[main] …`, `[riot] …`, `[dev] …`. Úpravy společných souborů mimo `sites/` mají `[repo] …`.
- Merge nic nepublikuje. O zveřejnění rozhoduje Adam.
- Všechno ve všech třech složkách je veřejně čitelné na GitHubu, i to, co je na dev. Totéž platí pro commity, větve, pull requesty a screenshoty.
- Každá složka je celý web a zveřejňuje se samostatně. Neodkazuj z ní na soubory v jiné složce; co web potřebuje, musí mít u sebe.

Než začneš, přečti si `CLAUDE.md` ve složce webu, který měníš. Dál:

- `docs/BRAND.md`: před změnou vzhledu nebo textů
- `docs/BEZPECNOST.md`: před prací s daty, formuláři, skripty třetích stran, závislostmi nebo backendem

Spuštění z kořene repa, bez instalace a buildu:

```bash
python3 -m http.server 8001 --bind 127.0.0.1 -d sites/main   # http://localhost:8001
python3 -m http.server 8002 --bind 127.0.0.1 -d sites/riot   # http://localhost:8002
python3 -m http.server 8003 --bind 127.0.0.1 -d sites/dev    # http://localhost:8003
```

## Jak pracujeme

- Nikdy necommituj ani nepushuj do `main`. Jedna změna = jedna větev = jeden pull request.
- Do pull requestu napiš, co se mění a proč, a přidej screenshot na počítači (1440×900) i na mobilu (390×844).
- Schvaluje, merguje a nasazuje jen Adam.
- Žádný force push. Neměň nastavení repa, pravidla větví ani `.github/CODEOWNERS`.
- Předem se zeptej Adama na novou závislost, externí službu a každé rozhodnutí o produktu, značce nebo textech. Co není rozhodnuté, si nedomýšlej.
- Když máš něco odebrat, odeber jen to. Všechno ostatní nech ve stejné velikosti a na stejném místě, volné místo nezaplňuj.

## Pravidla pro všechny weby

- Čisté HTML, CSS a málo JavaScriptu. Bez domluvy žádný framework, build ani požadavek na cizí server (CDN, Google Fonts, analytika).
- Fonty jen z `assets/fonts/` daného webu, vždy i s licencemi `OFL-*.txt`.
- Sémantické a validní HTML, správná diakritika. `lang="cs"` pro main a dev, `lang="en"` pro riot.
- Přístupnost: kontrast textu aspoň 4,5 : 1 (velký text 3 : 1), ovládání klávesnicí s viditelným fokusem, `alt` u obrázků (dekorativní mají `alt=""`).
- `prefers-reduced-motion`: jen statický obrázek, video ani animace se nestahují.
- Načítání nesmí posouvat obsah (CLS 0). Obrázky mají rozměry, náhradní fonty podobnou šířku jako skutečné.
- Velké soubory jen po domluvě, obrázky zmenši a ulož jako WebP nebo SVG.
- Soubory v `assets/` si prohlížeče pamatují rok. Změněný soubor proto musí dostat nový název nebo `?v=2` všude, kde se na něj odkazuje.

Zkontroluj tyto velikosti, nic se nesmí překrývat ani ořezávat: 1280×800, 1366×768, 1440×900, 1440×1000, 1920×1080, 2560×1080, 1024×768, 768×1024, 390×844, 390×664, 360×740, 320×568. Vyzkoušej Chrome, Firefox a Safari.
