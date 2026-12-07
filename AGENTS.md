# AGENTS.md – instruktioner för AI-agenter och utvecklare

Det här repot är en **statisk sajt på GitHub Pages** som visar ritningsunderlag för en
bokhylla till en snickare. Användaren och agenten bygger alternativen tillsammans
genom att redigera modellfiler – det finns inget formulär eller admin-gränssnitt.

All text som visas för snickaren skrivs på **svenska**. Kod, variabelnamn och
kommentarer skrivs också på svenska (utan å/ä/ö i identifierare: `dorr`, `lada`, `rorlig`).

## Snabbstart

```bash
python3 -m http.server 8417 --directory site   # öppna http://localhost:8417
node scripts/kontrollera.mjs                   # validera alla modeller
```

Inget byggsteg, inga npm-beroenden. Three.js laddas från jsDelivr via importmap i
`site/index.html` (låst version). Byt version där om den behöver uppdateras.

## Struktur

```
site/                       ← det som publiceras (GitHub Pages)
  index.html                ← enda HTML-sidan, hash-routing (#/a/ritning)
  css/style.css
  js/app.js                 ← routing, listvy och de tre flikarna
  js/modell.js              ← del()-hjälpare, granser(), validera(), statusar
  js/viewer3d.js            ← Del 1: 3D-visualisering (Three.js)
  js/ritning.js             ← Del 2: genererade SVG-ritningar med mått
  js/kapning.js             ← Del 3: kapningslista + CSV-export
  alternativ/index.js       ← register: ALTERNATIV (visas, i ordning) och ARKIV (dolda)
  alternativ/<id>/modell.js ← ETT alternativ = en modellfil (enda sanningskällan)
  alternativ/<id>/*.svg|png ← egna detaljbilder som ska synas på sajten
docs/                       ← inspiration, skisser, foton, beslut (publiceras INTE)
scripts/kontrollera.mjs     ← validering, körs i CI före publicering
.github/workflows/pages.yml ← publicerar site/ vid push till main
```

## Kärnidé: en modell per alternativ

Allt (3D, ritningar, kapningslista) **härleds från samma lista av delar** i
`site/alternativ/<id>/modell.js`. Ändra måtten där – aldrig på flera ställen.
Se [docs/modell.md](docs/modell.md) för fullständigt format.

- Enhet: **millimeter**.
- Koordinater: `x` = bredd (vänster→höger), `y` = höjd (golv→upp), `z` = djup (vägg→fram).
- En del är en rätvinklig skiva: `del(id, namn, material, [x,y,z], [dx,dy,dz], extra)`.
  `pos` är hörnet närmast vänster/golv/vägg.
- Använd konstanter (`T`, `B`, `H`, `D` …) överst i filen så att måtten hänger ihop.
- Rörliga delar (dörrar, luckor, lådor) får `{ rorlig: '<grupp-id>' }` och gruppen
  definieras i `rorliga` (`typ: 'gangjarn'` med pivot/axel/vinkel, eller `typ: 'lada'`).
- `kapas: false` på delar som köps färdiga (beslag, skenor) – de syns i 3D men inte i kapningslistan.

## Status per del – skicka utan att allt är klart

Varje modell har `status: { visualisering, ritning, kapning }` med värdena
`'klar' | 'utkast' | 'ej-klar'`. `'ej-klar'` döljer fliken och visar "Inte klar ännu",
så att man kan skicka länken till snickaren innan ritning/kapningslista är färdiga.
Sätt bara `'klar'` när användaren uttryckligen godkänt den delen.

## Arbetsflöde för agenter

1. **Nytt alternativ:** alternativen heter `alternativ-1`, `alternativ-2` … Kopiera
   modellfilen från det alternativ som varianten utgår från (eller de arkiverade
   `exempel-dorrar`/`exempel-lador` som mallar för dörrar resp. lådor), byt `id`
   (ska matcha mappnamnet), lägg till id:t i `ALTERNATIV` i `site/alternativ/index.js`,
   skapa `docs/alternativ/<id>/README.md` med skisslogg (se nedan) och skriv vilket
   alternativ/vilken skiss det utgår från. `AKTIVT` i `site/alternativ/index.js` anger det
   alternativ vi arbetar med. Det läggs först i `ALTERNATIV` och märks "Aktivt", övriga märks
   "Äldre" och länkar till det aktiva. Byt aldrig id på ett alternativ, eftersom länkar kan ha
   skickats till snickaren.
   **Kopiera, dela inte kod** mellan alternativ – en ändring i ett alternativ får aldrig
   ändra ett annat. Arkivera ett alternativ genom att flytta id:t från `ALTERNATIV` till
   `ARKIV` – det döljs i listan men finns kvar, valideras och nås med direktlänk.
2. **Ny skiss från användaren** (se avsnittet "Skisser och alternativ" nedan): spara den,
   tolka den skriftligt, bekräfta, och bygg först därefter.
3. **Ändra mått:** ändra konstanterna i modellfilen, kör `node scripts/kontrollera.mjs`,
   och titta i webbläsaren på alla tre flikarna.
4. **Detaljritningar:** lägg till i `detaljer` – antingen en genererad vy
   (`{ titel, vy: 'fram'|'sida'|'ovan'|'bak', delar: [...] }`) eller en egen bild
   (`{ titel, bild: 'alternativ/<id>/fil.svg' }`) som sparas i alternativmappen under `site/`.
5. **Verifiera visuellt** innan du säger att något är klart: starta servern, öppna
   `#/<id>/visualisering`, `#/<id>/ritning`, `#/<id>/kapning`, testa öppna/stäng och
   kontrollera konsolen. Ritningar ska ha rimliga fria mått.
6. **Snickarperspektiv:** tänk på skivtjocklek, fogar (2–3 mm runt dörrar), bakstyckets
   placering, sockel, beslag. Fråga användaren hellre än att gissa på konstruktionsval.

## Skisser och alternativ

Användaren förklarar ändringar med egna ritningar (oftast Excalidraw). Varje ritning
sparas i det alternativ den hör till, så att alternativen hålls isär över tid.

1. **Hitta filen.** Användaren laddar ner till `~/Hämtningar`. Tar du den senaste filen
   där, säg vilken fil du tog så att användaren kan rätta.
2. **Ändring eller nytt alternativ?** Fråga om skissen ska *ändra* ett befintligt
   alternativ eller bli ett *nytt* (`alternativ-N`), om användaren inte redan sagt det.
3. **Spara den** i `docs/alternativ/<id>/skisser/` med löpnummer och beskrivande namn:
   `01-grundskiss.excalidraw`, `02-dorr-mot-tv.excalidraw` … Kopiera, flytta inte
   användarens original. Spara alltid originalet plus en bild (`.svg`/`.png`) med samma
   namn – helst användarens egen export från Excalidraw, annars
   `node scripts/excalidraw-till-svg.mjs <fil>.excalidraw` (titta på resultatet i webbläsaren).
   Ett nytt alternativ börjar om på `01`; skriv i dess README vilken skiss det utgår från.
4. **Tolka skriftligt innan du bygger.** Lägg till en rad i skissloggen i alternativets
   README (nr, datum, länk, vad den visar, resultat) och ett avsnitt `### NN – namn` med
   bilden, tolkningen (proportioner, indelning, dörrar/lådor, sockel, material), vilka
   mått du uppskattar och varifrån, och **Öppna frågor**. Diskutera med användaren och
   markera tolkningen som bekräftad (med datum) när den är det.
5. **Bygg och verifiera** enligt arbetsflödet ovan. Beslut som gäller flera alternativ
   loggas i `docs/beslut.md`.
6. **En commit per bekräftad ändring**, med alternativets namn och skissnummer i
   meddelandet (t.ex. "Alternativ 1: dörren hängd mot TV:n (skiss 02)"), så att varje
   version går att hitta tillbaka till. Commit görs när användaren ber om det.

## Konventioner

- Rena ES-moduler, ingen bundler. Håll det beroendefritt utöver Three.js.
- Generisk logik i `site/js/`, allt alternativspecifikt i modellfilen.
- Lägg inte stora bilder (>1 MB) i `site/`; komprimera först. Råmaterial hör hemma i `docs/`.
- Publicering sker automatiskt när `main` pushas. **Pusha inte** utan att användaren ber om det.
- Sajten är publik (GitHub Pages). Lägg inte in adresser, telefonnummer eller annat privat.
