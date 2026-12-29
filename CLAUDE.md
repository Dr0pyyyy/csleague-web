# CSL web: pravidla pro Claude

CSL je nová liga v League of Legends pro Česko a Slovensko, start v roce 2027. V repu je zatím jen jedna statická stránka „coming soon“ pro csleague.cz.

- `index.html`, `style.css`: celá stránka, skript je přímo v HTML
- `assets/`: fonty, logo, obrázky a vlajka
- Repo je veřejné: commity, větve, pull requesty i screenshoty uvidí kdokoli
- `docs/BRAND.md`: přečti před změnou vzhledu nebo textů
- `docs/BEZPECNOST.md`: přečti před prací s daty, formuláři, skripty třetích stran, závislostmi nebo backendem

Spuštění z kořene repa, bez instalace a buildu: `python3 -m http.server 8000 --bind 127.0.0.1`, pak http://localhost:8000.

## Jak pracujeme

- Nikdy necommituj ani nepushuj do `main`. Jedna změna = jedna větev = jeden pull request.
- Do pull requestu napiš, co se mění a proč, a přidej screenshot na počítači (1440×900) i na mobilu (390×844).
- Schvaluje, merguje a nasazuje jen Adam.
- Žádný force push. Neměň nastavení repa, pravidla větví ani `.github/CODEOWNERS`.
- Předem se zeptej Adama na novou závislost, externí službu a každé rozhodnutí o produktu, značce nebo textech. Co není rozhodnuté, si nedomýšlej.
- Když máš něco odebrat, odeber jen to. Všechno ostatní nech ve stejné velikosti a na stejném místě, volné místo nezaplňuj.

## Web

- Čisté HTML, CSS a málo JavaScriptu. Bez domluvy žádný framework, build ani požadavek na cizí server (CDN, Google Fonts, analytika).
- Fonty jen z `assets/fonts/`.
- Sémantické a validní HTML, `lang="cs"`, správná diakritika.
- Přístupnost: kontrast textu aspoň 4,5 : 1 (velký text 3 : 1), ovládání klávesnicí s viditelným fokusem, `alt` u obrázků (dekorativní mají `alt=""`).
- `prefers-reduced-motion`: jen statický obrázek, video ani animace se nestahují.
- Načítání nesmí posouvat obsah (CLS 0). Obrázky mají rozměry; náhradní fonty `Fallback …` ve `style.css` drží stejnou šířku textu, proto je nemaž.
- Váha: vlajka má už teď 6 až 7 MB. Další velké soubory jen po domluvě, obrázky zmenši a ulož jako WebP nebo SVG.
- Soubory v `assets/` si prohlížeče pamatují rok. Změněný soubor proto musí dostat nový název nebo `?v=2` všude, kde se na něj odkazuje.

Zkontroluj tyto velikosti, nic se nesmí překrývat ani ořezávat (vlajka přes okraj vést smí): 1280×800, 1366×768, 1440×900, 1440×1000, 1920×1080, 2560×1080, 1024×768, 768×1024, 390×844, 390×664, 360×740, 320×568. Vyzkoušej Chrome, Firefox a Safari.

## Vlajka: neměnit bez důvodu

- Video se nikdy nevkládá do stránky. Přehrává se v paměti a kreslí do `<canvas>`, protože Opera a další prohlížeče přidávají přes každé `<video>` vlastní tlačítka.
- Safari a všechny prohlížeče na iOS dostávají animovaný `flag.webp`. Umí hlásit podporu VP9, ale průhlednost videa nevykreslí a vlajka by měla černý obdélník.
- Bez JavaScriptu, při reduced motion nebo při odmítnutém přehrání zůstává `flag-still.webp`.
