# sites/main = csleague.cz

Ostrý veřejný web. Je na něm jen stránka „coming soon“.

- **Měň ji jen tehdy, když Adam nebo Ondřej výslovně chce změnu na csleague.cz.** Nový vývoj včetně verze pro Riot patří do `sites/dev`.
- Na stránce je jen znak s nápisem CSL, 2027, vlajka a COMING SOON. Nic dalšího nepřidávej, ani upozornění pro Riot. Rozhoduje o tom Adam nebo Ondřej.
- `index.html` obsahuje i skript, styly jsou ve `style.css`.
- Náhradní fonty `Fallback …` ve `style.css` drží stejnou šířku textu, aby se při načítání nic neposunulo. Nemaž je.
- Tento soubor se na web nepublikuje.

## Vlajka: neměnit bez důvodu

- Video se nikdy nevkládá do stránky. Přehrává se v paměti a kreslí do `<canvas>`, protože Opera a další prohlížeče přidávají přes každé `<video>` vlastní tlačítka.
- Safari a všechny prohlížeče na iOS dostávají animovaný `flag.webp`. Umí hlásit podporu VP9, ale průhlednost videa nevykreslí a vlajka by měla černý obdélník.
- Bez JavaScriptu, při reduced motion nebo při odmítnutém přehrání zůstává `flag-still.webp`.
- Vlajka smí vést přes okraj okna. Její soubory mají 6 až 7 MB, do dalších webů je nekopíruj. Vlastní kopii má jen `sites/dev`.
