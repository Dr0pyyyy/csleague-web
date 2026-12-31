# sites/dev = nový web CSL a riot.csleague.cz

Nový plný web CSL, veřejná verze i verze pro Riot z jednoho kódu: Next.js 15 (App Router), TypeScript, Tailwind CSS 4, next-intl. Vzniká po fázích, hotová je fáze 1 (kostra, texty, právní stránky). Pravidlo „čisté HTML bez frameworku“ tady neplatí.

- Kde co běží: dev.csleague.cz je veřejná verze odsud, riot.csleague.cz verze s `SITE_VARIANT=riot`. **Obě se nasazují samy po pushi do `main`**, když projdou testy, viz `README.md`, „Nasazení“. riot je bez hesla: co je v `main`, vidí Riot během několika minut. Nehotové věci nech ve větvi.
- Verze pro Riot patří sem, ne do `sites/riot`; to je jen starý placeholder. Změny csleague.cz (`sites/main`) sem nepatří. Něco odsud přesunout jinam smíš jen na pokyn Adama nebo Ondřeje.
- „Dev“ neznamená soukromé. Kód je veřejný na GitHubu, takže sem nepatří tajné údaje, osobní data ani neoznámené věci.
- Na nasazené vývojové verzi musí být pruh „Vývojová verze“ (`SITE_DEV_BAR=1`) a noindex. Noindex vypne jen `SITE_ENV=production`. V `robots.txt` web nezakazuj, vyhledávač by pak noindex nepřečetl.
- Co chybí nebo si odporuje, nerozhoduj tiše: zvol nejopatrnější variantu a zeptej se Adama nebo Ondřeje.
- „Zadání“ v komentářích je Adamův interní dokument, v repu není. Když z něj něco potřebuješ, zeptej se.

## Česky i anglicky

- Všechno na webu existuje v obou jazycích. Každou novou stránku, text, chybu formuláře i e-mail udělej česky a anglicky v jedné změně, včetně titulku, popisu, `alt`, `aria-label` a dat.
- Zdrojem je čeština, angličtina je věrný překlad bez přidávání. Anglické texty schvaluje Adam nebo Ondřej; nové a změněné jednomu z nich pošli.
- Nic nespadne na češtinu. Chybějící nebo zkopírovaný český text shodí testy. Novou stránku přidej do `ROUTES` v `i18n/routes.ts`, ať ji testy projdou.
- Adresy a kotvy pod `/en` jsou anglicky (`/en/contact#where-to-write`), bez českých slov. Jediná tabulka je `i18n/routes.ts`, jsou v ní i adresy náhledů pro Riot. V kódu piš českou adresu přes `localePath()` a id přes `anchorId()`. Složky v `app/[locale]` mají české názvy. Číselné kotvy (`#3-2`) jsou stejné.
- Beze změny zůstávají názvy (CSL, First Blood, Split 1, jména, kanály na Discordu) a obě upozornění Riotu, která jsou všude v obou jazycích.
- **Česky web čtenářům i hráčům vyká** (rozhodl Adam 30. 12. 2026), i v chybách, popiscích pro čtečky a administraci. „Vy, vás, vaše“ piš s malým písmenem. Kde to jde kratší a neosobně, napiš to tak („heslo není potřeba“). Vyhni se tvarům podle rodu: ne „jste připravený“, ale „potvrďte připravenost“. Tlačítka jsou v infinitivu nebo v první osobě. Časté tvary tykání hlídá test, právní texty se jím neřídí.
- Texty patří do `messages/`, `content/` nebo `content/timeline.ts`, ne přímo do komponent.

## Dvě verze webu

- Výchozí je veřejný web. `SITE_VARIANT=riot` při buildu sestaví verzi pro recenzenta z Riotu: vlastní menu a patička a náhledy obrazovek s testovacími daty. V kódu se ptej přes `isRiot` z `lib/variant.ts`.
- `page.tsx` je v obou verzích, `page.public.tsx` jen ve veřejné, `page.riot.tsx` jen ve verzi pro Riot. Náhledy na veřejném webu vracejí 404 a jejich data ani texty se nesmí dostat do jeho buildu, hlídá to test.
- Každý náhled obal do `PreviewScreen`: přidá lištu, že jde o náhled s testovacími daty, a odkazy Předchozí a Další. Hotové stránky lištu nemají. Pořadí a menu jsou v `lib/riot-preview/screens.ts`.
- Testovací data jsou jen v `lib/riot-preview/` (`sample.ts`, `season.json`, `admin.json`, `sample-game.json`): všechna jména a ranky vymyšlené, Riot ID vždy s `#TEST`, kód vždy s `TEST`, žádní komentátoři ani účty na Discordu, žádné tvrzení, že máme produkční klíč.
- Zkušební účet: v okně přihlášení stačí u Riotu, Discordu nebo e-mailu napsat TEST, další hráči jsou TEST2 až TEST9 (`lib/riot-preview/test-session.ts`). Není to skutečné přihlášení, nic nechrání a nesmí se na něj vázat nic neveřejného. Účty, týmy i kódy zůstávají jen v `sessionStorage`. Registrovat se jde jen s připojeným Riot účtem: jako volný hráč, založením týmu, nebo vstupem kódem od kapitána (rozhodl Ondřej 30. 12. 2026). Do lobby zápasu PP – VV (`lib/riot-preview/test-lobby.ts`) vstoupí jen TEST a TEST2, kteří hrají za tyhle týmy. Kapitán potřebuje Riot i Discord a co mu chybí, připojí v kroku 2 přihlášky.
- Tlačítko bez funkce je `PreviewButton` a řekne, že jde o náhled. Nikdy nepředstírej úspěch. Formuláře nic neodesílají a políčka nemají `name`.
- Verze pro Riot ukazuje plánované napojení na Riot API, právní texty dnešní stav (zápasy přes Challengermode, výsledky zapisuje CSL, Riot API se nepoužívá). Vysvětluje to lišta náhledu a `RiotNote` na právních stránkách a Kontaktu. Na veřejném webu nikde netvrď, že Riot API používáme.
- Komponenty v `components/league` a `components/form` a typy v `lib/league` jsou připravené pro fáze 2 až 4. Až bude stránka hotová, vznikne z ní `page.tsx` se skutečnými daty.
- Hráče ukazuj přes `PlayerName` z `components/league/player-name.tsx`: herní jméno, jméno a příjmení a rank. Texty políček přihlášky jsou v `messages/riot-preview` → `boxes` a skládá je `components/riot-preview/declarations.tsx`; jejich znění je prozatímní a mění ho jen Adam. Žádné políčko nesmí být předem zaškrtnuté. Den v týdnu vždy počítej z data přes `lib/league/format.ts`.

## Cookies

- Web ukládá jedinou cookie, `csl_consent` (`lib/consent.ts`). Lišta a panel jsou v `components/consent/`, texty v `messages` → `cookies`. Stejnou cookie a vzhled má i `sites/main`, měň obojí najednou.
- Každou další cookie nebo kategorii dopiš do lišty i do kapitoly 12 v `content/ochrana-udaju.md` (česky i anglicky). Nová kategorie znamená vyšší `CONSENT_VERSION`.
- Cizí přehrávač vkládej jen přes `VideoEmbed`: bez souhlasu v HTML ani v prohlížeči nesmí být `<iframe>`. Povolené domény jsou v `lib/video.ts` a berou se z nich i CSP.
- Skutečný záznam web zatím nemá. Stránka zápasu ho ukáže, jakmile má hra v `season.json` pole `recording`.

## Spuštění a testy

Ve složce `sites/dev`: `npm ci`, pak `npm run dev` (veřejná verze, http://localhost:4330) nebo `npm run dev:riot` (verze pro Riot, http://localhost:4331). Změnu zkontroluj v obou. Před pushem aspoň `npm run lint`, `npm run typecheck`, `npm test` a build verze, které se změna týká (`npm run build` nebo `npm run build:riot`, u společného kódu obě). U větší změny celé `npm run check`, to přidá i Playwright. Podrobnosti jsou v `README.md`. Vzhled zkontroluj na 1440, 1024 a 390 px.

## Struktura

| Kde | Co |
|---|---|
| `app/[locale]/` | stránky; čeština bez prefixu, angličtina na `/en` |
| `components/` | hlavička, patička, vlajka, layout dokumentů |
| `content/*.md` | schválené české texty, zdroj pravdy; `content/en/` jsou překlady |
| `content/timeline.ts` | časová osa „Kde jsme“ |
| `messages/*.json` | texty rozhraní; `messages/riot-preview/` texty náhledů |
| `components/consent/` | cookie lišta, panel nastavení, přehrávač videa |
| `lib/site.ts` | odkazy v menu a patičce, upozornění Riotu |
| `i18n/routes.ts` | české a anglické adresy a kotvy, seznam všech stránek |
| `lib/markdown.ts` | parser textů (body, písmena, tabulky, tučně, odkazy), neznámý zápis i značku k doplnění odmítne |
| `app/globals.css` | barvy, fonty, hero |
| `public/assets/` | fonty, obrázky, vlajka; prohlížeče si je pamatují rok, změněný soubor musí mít nový název |

Pro další fáze: přihlášení a role do `lib/auth/`, klient Riot API do `lib/riot/` (jen server), administrace do `app/[locale]/admin/`. Závislosti přidávej až s fází, která je potřebuje, v přesné verzi a po `npm audit`.

## Tvrdá pravidla: Riot a osobní údaje

- Jméno a příjmení, herní jméno, aktuální oficiální rank ze Solo/Duo a statistiky ze zápasů CSL jsou veřejné u všech hráčů stejně, bez přepínačů (rozhodl Adam 30. 12. 2026). Hráč to při přihlášení bere na vědomí a v dalším povinném políčku výslovně souhlasí se zobrazením, protože to vyžadují pravidla Riot Games (rozhodl Adam 31. 12. 2026). Není to souhlas podle GDPR.
- Nikde nezobrazuj průměr týmu, LP, MMR, vlastní hodnocení, winrate mimo ligu, dřívější rank ani dřívější herní jména. Průměr týmu neposílej ani do prohlížeče.
- U vyloučení hráče ukaž jen herní jméno a délku trestu, nikdy jméno, tým ani důvod.
- Hraje se jen na serveru EUNE, server určuje turnaj a hráč ho nevybírá.
- Jedna aplikace = jeden klíč k Riot API. Jen v proměnné prostředí, nikdy v logu ani v prohlížeči.
- Žádné sázky, kryptoměny, reklama ani analytika třetích stran.
- Minimální věk je 15 let, skupiny jsou 15–17 a 18 a víc. Hráč do 18 let jen zaškrtne prohlášení, že zákonný zástupce souhlasí. Žádný formulář, podpis ani nahrávání. Věk a prohlášení vidí jen admin.
- Obě upozornění Riotu (`RIOT_NOTICE_*`) jsou v patičce každé stránky v obou jazycích, doslova.
- `/riot.txt` se servíruje z kořene jako `text/plain`.
- Loga týmů: kontroluj typ a rozměr, z SVG odstraň `script`, `foreignObject` a `on*`.
- Každou změnu dat zapisuj do `AuditLog`.
- Z Riot Games nic nekopíruj (loga, ikony šampionů, obrázky). Platí to i pro přihlašovací tlačítko Riotu, má jen text.

## Co nedělat

- Nepřidávej sekce, karty ani texty, které neschválil Adam nebo Ondřej.
- Účty na sociálních sítích jsou jen v `SOCIALS` v `lib/site.ts` (Instagram, Threads, TikTok, YouTube, Twitch, Kick a X, potvrdil Adam 31. 12. 2026). Jiný účet bez Adama nepřidávej, může patřit někomu jinému. Jsou to obyčejné odkazy, nic z těch služeb web nenačítá.
- Nevymýšlej ceny VIP, odměny ani názvy partnerů.
- Nezobrazuj jiné organizace a nesrovnávej se s nimi.
- Liga se jmenuje jen CSL. Slovo „Czechoslovak“ nepoužívej nikde, výjimkou jsou jen adresy tří účtů v `SOCIALS`. Viditelný text odkazu je název služby.
- Žádné slogany. Kde chybí text, stačí jedna konkrétní věta: věcně, přímo, bez vykřičníků.
- Žádné popisky verzálkami nad nadpisy, ozdobné číslování, tři stejné karty v řadě ani zástupné texty. Bez dat ukaž jednu konkrétní větu.
- Pravidla jsou obecná pro všechny turnaje. List turnaje First Blood není schválený, nezveřejňuj ho ani jeho části.
- Značky k doplnění nebo ověření z podkladů (hranaté závorky) na web nepatří, hlídá to test.
- Právní texty a pravidla neměň. Test hlídá jejich otisk; nový otisk patří jen k textu, který schválil Adam nebo Ondřej.

## Hlavička

- Nahoře na stránce je bez linky. Po posunu o 32 px se zmenší do plovoucí lišty (`components/header-frame.tsx`, `.site-header` v `globals.css`).
- Mění se jen `transform` a `opacity` a posun hlídá `IntersectionObserver`. Nepřidávej posluchač na scroll ani přechod výšky a šířky, stránka by poskakovala.
- Lišta končí 74 px od horního okraje. S tím počítá `scroll-padding-top` a přilepený obsah kapitol; při změně výšky uprav obojí.
- Nová položka v menu se musí vejít na jeden řádek i v liště na 1024 px, česky i anglicky. Hlídá to `tests/e2e/header.spec.ts`.

## Vlajka

- `<video>` nikdy nevkládej do stránky, Opera a Firefox přes něj kreslí vlastní tlačítka. Video hraje v paměti a kreslí se do `<canvas>`.
- Safari dostává `flag.webp`: VP9 hlásí, ale průhlednost nevykreslí.
- Telefon, reduced motion a šetření dat mají jen statický obrázek a animaci nestahují.
- Mimo obrazovku a ve skryté kartě se animace zastaví.
