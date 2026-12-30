# Brand book CSL

Platí pro všechny tři weby (`sites/main`, `sites/riot`, `sites/dev`). „Dnešní stránka“ znamená csleague.cz, tedy `sites/main`. Sepsáno podle ní, souborů v repu a rozhodnutí Adama. Co tu chybí nebo je označené jako nerozhodnuté, si nedomýšlej a zeptej se Adama nebo Ondřeje.

## Název

Vždy jen **CSL**. Nerozepisovat, nepřekládat, nepřidávat přívlastky. Doména je csleague.cz.

## Barvy

| Barva | V CSS | Použití |
|---|---|---|
| `#0A0504` téměř černá, teplá | `--bk` | pozadí |
| `#FFF4EA` slonová kost | `--iv` | hlavní text, znak |
| `#FF7A2F` oranžová | není | na dnešní stránce jen v záři a na vlajce, ne pro text |
| `#F3E6D8` krémová | `--cr` | velký nápis 2027 |
| `#C2A898` tlumená | `--mu` | tlumený menší text, například patička v `sites/riot`; na dnešní stránce není |

Záře za vlajkou je `rgba(255,110,40,.26)`, tedy o něco jiný odstín než `#FF7A2F`.

Změřený kontrast (WCAG: běžný text aspoň 4,5 : 1, velký text 3 : 1):

| Text na pozadí | Kontrast | |
|---|---|---|
| `#FFF4EA` na `#0A0504` | 18,70 : 1 | v pořádku |
| `#F3E6D8` na `#0A0504` | 16,52 : 1 | v pořádku |
| `#C2A898` na `#0A0504` | 9,02 : 1 | v pořádku |
| `#C2A898` s krytím 60 % na `#0A0504` | 3,76 : 1 | pro malý text nestačí |
| `#FF7A2F` na `#0A0504` | 7,79 : 1 | čitelné, ale text oranžový neděláme |
| `#0A0504` na `#FF7A2F` | 7,79 : 1 | v pořádku |
| `#FFF4EA` na `#FF7A2F` | 2,40 : 1 | nepoužívat |

### Plný web (`sites/dev`)

Má širší paletu. Je jediná povolená, nic k ní nepřidávej. Hodnoty jsou v `sites/dev/app/globals.css`.

| Barva | Název | Použití |
|---|---|---|
| `#0A0504` | `bk` | pozadí stránky |
| `#110A08` | `bk2` | patička, panely |
| `#140C09` | `field` | políčka formulářů, boxy |
| `#FFF4EA` | `iv` | hlavní text, nadpisy |
| `#F3E6D8` | `cr` | dlouhý text, velké nadpisy |
| `#C2A898` | `mu` | druhotný text |
| `#8A776C` | `dm` | popisky; původní `#7A675C` měla na `bk` jen 3,78 : 1 |
| `#FF7A2F` | `or` | akcent, tlačítka s textem `bk`, aktivní stav; při najetí `#FF8F4F` |
| `#E0301E` | `red` | chyby a nebezpečné akce, jen plochy a rámečky (4,45 : 1) |
| `#E63A25` | `red-text` | červený malý text a First Blood v menu (4,82 : 1) |

Na plném webu smí být oranžová i na textu: aktivní položka, číslo kapitoly, stav.

## Písmo

| Písmo | Řezy v repu | Použití |
|---|---|---|
| **CSL Display** | Black 900, ExtraBold 800, Bold 700 (`CSLDisplay-*.woff2`, `.ttf`) | nadpisy a velké nápisy, verzálkami. Stránka načítá jen Black. |
| **Barlow Condensed** | jen SemiBold 600 (`BarlowCondensed-SemiBold-latin.woff2`, `-latin-ext.woff2`) | menší texty. Pro češtinu jsou potřeba oba soubory. Dnešní stránka ho nenačítá, protože žádný menší text nemá; používají ho `sites/riot` a `sites/dev`. |

Plný web (`sites/dev`) k tomu má v `public/assets/fonts/`:

- **Barlow** 400, 500 a 600: všechen běžný text a ovládání
- **Barlow Condensed** i Bold 700: tlačítka; SemiBold 600 je v menu

`sites/main/assets/fonts/` má všechny řezy pro statické weby, ostatní weby mají jen ty, které používají. Jiné řezy v repu nejsou, prohlížeč je nemá dopočítávat.

CSL Display je Big Shoulders Display s klínovým **zářezem vlevo u velkého C a L**. Zářez je znak značky: neodstraňovat, nenahrazovat původním písmem a nepřidávat na jiná písmena. Malá c a l zářez nemají.

Obě písma mají licenci SIL OFL 1.1. Smějí se používat a šířit s projektem, ale ne prodávat samostatně. Licence `OFL-*.txt` musí zůstat u fontů.

## Logo

![Znak CSL na tmavém pozadí](../sites/main/assets/img/apple-touch-icon.png)

| Soubor | Co to je |
|---|---|
| [`csl-znak.svg`](../sites/main/assets/img/csl-znak.svg) | samotný znak, bílý na průhledném pozadí |
| [`csl-logo-vodorovne.svg`](../sites/main/assets/img/csl-logo-vodorovne.svg) | znak a nápis CSL vedle sebe, bílé na průhledném pozadí. Na stránce se nepoužívá. |
| `favicon-32.png`, `apple-touch-icon.png` | znak `#FFF4EA` na pozadí `#0A0504` |

Obě SVG vložená přímo (na světlém pozadí nejsou vidět):

![Znak CSL, bílý](../sites/main/assets/img/csl-znak.svg)
![Vodorovné logo CSL, bílé](../sites/main/assets/img/csl-logo-vodorovne.svg)

- Na webu je znak v barvě `#FFF4EA`, vlevo nahoře, a vedle něj „CSL“ písmem CSL Display Black. Na počítači má znak 46×33 px, text 28 px a mezera 12 px. Základní návrh počítá s 50×36 px, 30 px a 14 px.
- Znak nedeformovat, neotáčet, nepřidávat stín, záři ani přechod.

## Vlajka

Hlavní obrazový motiv: roztřepené pruhy látky na žerdi, na nich CSL, COMING SOON a 2027. Oranžová, krémová, černá a písková.

![Statický snímek vlajky](../sites/main/assets/img/flag-still.webp)

Soubory jsou v `sites/main/assets/` a plný web má vlastní v `sites/dev/public/assets/`. Do `sites/riot` se nekopírují.

- `flag.webm`: animace s průhledností, 2286×1632
- `flag.webp`: totéž pro Safari a iOS, 1143×816
- `flag-still.webp`: statický obrázek, 2286×1632
- Pozadí je vždy průhledné a záře pod vlajkou zůstává vidět. Vlajka smí překrývat 2027, ne ostatní texty.
- Na pruhy nepatří jména týmů ani sponzorů bez rozhodnutí Adama nebo Ondřeje.

## Tón a texty

Schválených textů je zatím jen pár a podrobný popis tónu není. Drž se jejich stylu: česky (`sites/riot` anglicky), krátce, věcně, bez slibů a superlativů.

- na stránce: „CSL“, „2027“, „COMING SOON“
- titulek: „CSL – League of Legends liga pro Česko a Slovensko“
- popis: „CSL je nová liga v League of Legends pro Česko a Slovensko. Startujeme v roce 2027.“

Data, čísla, odměny, partnery ani názvy týmů nevymýšlet.

Texty plného webu (`sites/dev`) jsou schválené zvlášť a leží v `sites/dev/content/` a `sites/dev/messages/`.

### Upozornění pro Riot

Na starém placeholderu `sites/riot` je v patičce přesné anglické znění z [pravidel Riotu](https://developer.riotgames.com/policies/general), místo „[Your product]“ je „CSL“. Neupravovat a nepřekládat:

> CSL isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.

Na plném webu (`sites/dev`) jsou v patičce každé stránky dvě upozornění, české a anglické, v obou jazykových verzích. Přesné znění je v `sites/dev/lib/site.ts`, neupravovat.

Na stránce „coming soon“ (`sites/main`) teď upozornění není. **Nepřidávat ho tam**, rozhoduje o tom Adam nebo Ondřej.

## Co nedělat

- loga a grafika Riot Games nebo League of Legends
- MMR
- stará jména vyvolávačů (summoner names), správně je Riot ID
- sponzoři z oblasti hazardu a sázení
- obecný „AI“ vzhled: mřížky karet, řady ikon, štítky, svítící nebo přechodový text, šum přes obraz
- cizí fonty a barvy mimo tabulku výše

## Zatím nerozhodnuto, zeptat se Adama nebo Ondřeje

- jestli má mít zářez v C a L i vodorovné logo; soubor v repu ho nemá, písmo na stránce ano
- nejmenší velikost loga, ochranná zóna a verze pro světlé pozadí
- použití oranžové mimo záři a vlajku na `sites/main` a `sites/riot`
- slovenská verze webu
- vzhled pro sociální sítě, přenosy a partnery
- licence kódu a pravidla pro používání loga cizími lidmi; veřejné repo samo o sobě k použití neopravňuje
