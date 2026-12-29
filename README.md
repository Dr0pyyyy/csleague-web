# CSL web

Weby ligy CSL. Statické stránky bez buildu a závislostí, každý web má vlastní složku:

| Adresa | Složka | K čemu je |
|---|---|---|
| [csleague.cz](https://csleague.cz) | [`sites/main`](sites/main) | stránka „coming soon“ |
| riot.csleague.cz | [`sites/riot`](sites/riot) | obsah pro Riot |
| dev.csleague.cz | [`sites/dev`](sites/dev) | vývoj |

```bash
python3 -m http.server 8001 --bind 127.0.0.1 -d sites/main
# http://localhost:8001, pro ostatní weby změň složku
```

- [CLAUDE.md](CLAUDE.md): jak se na projektu pracuje, platí pro lidi i pro Claude
- [docs/BRAND.md](docs/BRAND.md): název, barvy, písmo, logo, texty
- [docs/BEZPECNOST.md](docs/BEZPECNOST.md): bezpečnostní pravidla

Změny jdou přes větev a pull request, schvaluje je Adam. Merge nic nepublikuje. Fonty mají licenci SIL OFL 1.1, texty licencí jsou u fontů v `assets/fonts/` každého webu.
