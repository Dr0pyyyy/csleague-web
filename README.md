# CSL web

Weby ligy CSL. **Nový web je v `sites/dev`**, pokračuje se tam. Je to aplikace v Next.js, `sites/main` a `sites/riot` jsou statické stránky bez buildu:

| Adresa | Složka | K čemu je |
|---|---|---|
| [csleague.cz](https://csleague.cz) | [`sites/main`](sites/main) | stránka „coming soon“ |
| riot.csleague.cz | [`sites/dev`](sites/dev), sestavené s `SITE_VARIANT=riot` | verze pro Riot s náhledy obrazovek, veřejná, nasazuje se sama z `main` |
| dev.csleague.cz | [`sites/dev`](sites/dev), veřejná verze | vývoj, nasazuje se samo z `main` |
| nikde | [`sites/riot`](sites/riot) | starý statický placeholder, už se nepoužívá |

Nový web, potřebuješ Node.js 22 nebo novější:

```bash
cd sites/dev
npm ci
npm run dev         # veřejná verze, http://localhost:4330
npm run dev:riot    # verze pro Riot, http://localhost:4331

npx playwright install chromium webkit   # jen poprvé
npm run check       # lint, typy, testy, build obou verzí, Playwright
```

Web je celý česky i anglicky, angličtina je na `/en` s anglickými adresami. Podrobnosti jsou v [sites/dev/README.md](sites/dev/README.md).

Stránka „coming soon“, z kořene repa:

```bash
python3 -m http.server 8001 --bind 127.0.0.1 -d sites/main   # http://localhost:8001
```

- [CLAUDE.md](CLAUDE.md): jak se na projektu pracuje, platí pro lidi i pro Claude
- [docs/BRAND.md](docs/BRAND.md): název, barvy, písmo, logo, texty
- [docs/BEZPECNOST.md](docs/BEZPECNOST.md): bezpečnostní pravidla

Menší změny můžou jít rovnou do `main`, větev a pull request jsou dobrovolné a schválení není potřeba. Před pushem si stáhni aktuální `main` a spusť kontroly, postup je v [CLAUDE.md](CLAUDE.md#jak-pracujeme). Repo je veřejné, tajné údaje do něj nepatří. Změna `sites/dev` v `main` se po testech [sama nasadí](sites/dev/README.md#nasazení) na dev.csleague.cz i na veřejný riot.csleague.cz, takže ji Riot vidí během několika minut. Jen csleague.cz nasazuje Adam.

Fonty mají licenci SIL OFL 1.1, texty licencí jsou u fontů v `assets/fonts/` každého webu.
