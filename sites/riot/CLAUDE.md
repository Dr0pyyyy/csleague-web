# sites/riot = riot.csleague.cz

Stránka pro Riot Games, anglicky. Zatím je to jen připravené místo, o obsahu Adam ještě nerozhodl.

- Patří sem jen obsah, který Adam schválil pro Riot. Nevymýšlej plány, termíny, turnaje, funkce, čísla ani jména.
- Nepatří sem rozpracované věci (`sites/dev`) ani změny csleague.cz (`sites/main`). Přesun z `sites/dev` jen na pokyn Adama.
- Stránka je bez hesla, aby ji Riot mohl otevřít. Zdrojový kód je veřejný na GitHubu, a to i dřív, než se stránka publikuje.
- `<meta name="robots" content="noindex">` musí zůstat. Nepřidávej `robots.txt`, který stránku zakáže: vyhledávač by pak noindex nepřečetl.
- Upozornění v patičce je přesné znění z pravidel Riotu (https://developer.riotgames.com/policies/general). Neupravuj ho ani nepřekládej, musí být dobře viditelné.
- Loga ani grafika Riot Games sem nepatří.
- Další sekce přidávej do `<main>` jako `<section>` s nadpisem `<h2>`.
- Tento soubor se na web nepublikuje.
