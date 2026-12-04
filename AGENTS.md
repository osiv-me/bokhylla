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

1. **Nytt alternativ:** kopiera närmaste befintliga mapp i `site/alternativ/` (de arkiverade
   `exempel-dorrar` och `exempel-lador` är mallar för dörrar resp. lådor), byt `id`
   (ska matcha mappnamnet), lägg till id:t i `ALTERNATIV` i `site/alternativ/index.js`,
   skapa `docs/alternativ/<id>/README.md` (se "Tolka bilder" nedan).
   Arkivera ett alternativ genom att flytta id:t från `ALTERNATIV` till `ARKIV` – det
   döljs i listan men finns kvar, valideras och nås med direktlänk.
2. **Tolka bilder:** användaren lägger inspirationsbilder/skisser i `docs/alternativ/<id>/`.
   Titta på varje bild och skriv ner tolkningen i alternativets README *innan* du bygger:
   vad bilden visar (proportioner, indelning, dörrar/lådor, sockel, material/färg),
   vilka mått du uppskattar och varifrån, och en lista **Öppna frågor** med det som är
   osäkert. Bekräfta tolkningen med användaren när något är tvetydigt. Notera vilka
   beslut som togs i `docs/beslut.md`.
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

## Konventioner

- Rena ES-moduler, ingen bundler. Håll det beroendefritt utöver Three.js.
- Generisk logik i `site/js/`, allt alternativspecifikt i modellfilen.
- Lägg inte stora bilder (>1 MB) i `site/`; komprimera först. Råmaterial hör hemma i `docs/`.
- Publicering sker automatiskt när `main` pushas. **Pusha inte** utan att användaren ber om det.
- Sajten är publik (GitHub Pages). Lägg inte in adresser, telefonnummer eller annat privat.
