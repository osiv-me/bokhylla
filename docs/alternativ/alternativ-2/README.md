# Alternativ 2 – TV-vägg med hemlig dörr (aktivt)

Modell: [`site/alternativ/alternativ-2/modell.js`](../../../site/alternativ/alternativ-2/modell.js)

Det **aktiva** alternativet. Det visas först på sajten (`AKTIVT` i `site/alternativ/index.js`).

## Utgångspunkt

Kopia av [alternativ 1](../alternativ-1/README.md) i versionen från 2026-12-06, efter att det
anpassats till den uppmätta väggen:

- dörren går upp till en fast taklist
- snedlist och vägglist
- TV-bänk på 750 med öppen baksida och galler framför elementet
- fönstret täckt av en insatt skiva

Skiss 01–02, tolkningar och tidigare beslut finns i alternativ 1:s README. Måtten och det som
är kvar att lösa gäller även här tills något ändras nedan.

## Skisser

Skisser för det här alternativet sparas i [`skisser/`](skisser/) och numreras från 01.

| Nr | Datum | Skiss | Vad den visar | Resultat |
|----|-------|-------|---------------|----------|
| – | – | – | Inga egna skisser ännu | – |

## Noterat från fotona (2026-12-07)

- **Ingen ändring behövs för:** foder runt dörröppning och fönster, termostatventilen i
  elementets högra ände och fönstret till höger om trappräcket.
- **Elinstallationerna** (strömbrytare på båda sidor om dörröppningen, eluttag vid golvet till
  höger om den) hamnar bakom hyllan eller i ytrummet. En elektriker tittar på det.

## Ändringar mot alternativ 1

### 2026-12-08 – ytrummet öppet, ritning av väggen

Beslut i chatten, ingen skiss.

- **Ingen täckskiva till höger.** Ytrummet där dörren svänger in står öppet. Strömbrytarna
  bredvid dörröppningen behöver då inte flyttas. Borttaget: täckskivan, dess 5 dolda gångjärn
  och tryck-öppna-beslaget, och bakstycket i ytrummet, så att väggen och strömbrytarna syns.
  Högersidan och passbiten mot trappräcket är kvar. De avslutar ytrummet och bär
  toppskivan och taklisten.
- **Eluttaget vid golvet** i ytrummet kan behöva flyttas, så att dörren inte slår i det när den
  står öppen. En elektriker tittar på det.
- **Ny ritning "Väggen som den är"** först under Ritning: den uppmätta väggen framifrån med
  snedtak, fönster, element och dörröppning, och alla mått vi tagit. Den ritas från samma
  mått som modellen (`vagg` och `rum` i modellfilen).

### 2026-12-08 – bygget slutar vid dörren

Beslut i chatten, ingen skiss. Ersätter "öppet ytrum" ovan.

- **Bygget slutar vid dörren.** Ytrummets högersida och passbiten mot trappräcket är borttagna.
  Väggen till höger om dörren (ca 450 mm till trappräcket) är fri. Bygget är 2955 mm brett.
- **Dörrens högra sida är gaveln mot trappan:** två skivor MDF 19 limmade till 38 mm, så att
  en list kan sättas på den. Svängaxeln sitter kvar i gavelns bakre yttre hörn, 20 mm höger
  om dörröppningen. Dörrens inre bredd minskar (se nedan).
- **Öppen** står dörren vinkelrätt ut i rummet (800 mm efter ändringen nedan), parallellt med trappräcket, med gaveln
  mot väggen. Den tar 347 mm av väggen till höger om axeln, och det blir 103 mm kvar till
  trappräcket.
- **Toppskivan och taklisten** slutar kant i kant med gaveln. Toppskivan har ingen sida under
  högra änden och bär den övre svängtappen. Den måste skruvas i takbjälkar eller reglar.

Svar och beslut (2026-12-08):

- **Listen sitter på gavelns framkant.** Den är 38 × 19 mm, i samma plan som luckorna, och går
  från skåpen upp till dörrens topp. Den följer med dörren. Svängaxeln ligger kvar.
- **Infästningen av toppskivan** i taket löser snickaren.
- **Trappräcket** ligger med som referens (bara i 3D). Höjd 1000, längd 1500 och tjocklek 45 är
  **antagna**. Mät dem, särskilt hur långt räcket går ut i rummet: den öppna dörren står
  bredvid det.
- **Eluttaget vid golvet** sänks in eller flyttas, så att dörren inte slår i det. Det löses med
  elektrikern. Att dörren täcker strömbrytarna när den står öppen gör inget, eftersom den
  sällan öppnas.

### 2026-12-08 – dörren täcker bara öppningen

Beslut i chatten, ingen skiss.

- **Hemliga dörren är 800 mm bred** (var 1000). Det är dörröppningen (760) plus 20 mm på var
  sida (`OVER_V` och `FAST_BAKOM`). Bredden räknas fram från öppningen. Dörrens inre bredd
  blir 743 mm och luckorna 398,5 mm.
- **TV-delen blir 200 mm bredare** (1614 mm inre bredd). Den har kvar tre luckor, nu 545 mm
  breda. Bygget är fortfarande 2955 mm brett.
- Dörren blir lättare och står 800 mm ut i rummet när den är öppen.

### 2026-12-08 – vänstra luckan lika bred som dörrens luckor

Beslut i chatten, ingen skiss.

- **Vänstra luckan är 398,5 mm**, lika bred som luckorna på hemliga dörren (var 507 mm).
  Mellanväggen mot TV-delen räknas fram från dörrluckornas bredd (`VB`).
- **Vänster sektion blir smalare,** med inre bredd 352,5 mm (var ca 460). De tre hyllplanen är
  kvar. Det översta blir ca 245 mm brett, eftersom snedtaket kapar det.
- **TV-delen blir 108,5 mm bredare** (1722,5 mm inre bredd). Den har kvar tre luckor, nu 581 mm
  breda.

### 2026-12-08 – vägglist från golv till snedtak

Beslut i chatten, ingen skiss.

- **Vägglisten mot knäväggen går från golvet till snedlisten** och är 50 mm bred (var 20 mm och
  bara ovanför skåpen). Den skrivs in mot väggen och ligger i samma plan som luckorna.
- **Vänstra luckan har gångjärnen mot väggen** och börjar 3 mm från listen. Den är fortfarande
  398,5 mm bred. Med 50 mm list kan luckan öppnas ca 95° innan den slår i väggen. För 100° eller
  mer behövs ca 70 mm.
- Vänster sektion flyttas 52 mm åt höger. Inre bredd 374,5 mm (luckan täcker inte längre
  glipan mot väggen). TV-delen blir 1670,5 mm inre bredd, med luckor på 564 mm.

### 2026-12-08 – luckornas öppningsriktning

Beslut i chatten, ingen skiss.

- **TV-lucka 1 är högerhängd** (var vänsterhängd). TV-lucka 1 och 2 har nu gångjärnen på
  samma skåpvägg och öppnas från varandra. Öppnas de samtidigt går de i varandra efter 90°,
  så i 3D öppnas de 90°. TV-lucka 3 är högerhängd som förut.
- **Luckorna på hemliga dörren** är tänkta vänsterhängd (vänster) och högerhängd (höger). I 3D
  går de inte att öppna var för sig. Det prövades men blev buggigt, så de är fasta delar av
  dörren och följer med när den svänger.

### 2026-12-08 – limfogsskiva furu i stället för MDF

Beslut i chatten, ingen skiss.

- **Stomme, hyllplan, listar och luckor görs i limfogsskiva furu 18 mm** (var MDF 19, målad).
  Den köps till exempel på Biltema eller Bauhaus. Skivtjockleken `T` är nu 18, och alla mått
  räknas om från den. Dörrens gavel blir 36 mm.
- **Skivstorlekar:** limfogsskivor finns oftast 200–600 mm breda och upp till 2400 mm långa.
  Alla delar ryms. Det bredaste är TV-luckorna, 564 mm, som behöver 600-skivor. Snedlisten
  kapas ur en smal remsa längs snedtaket.
- **Bakstyckena är furu-plywood:** 6,5 mm bakom vänster sektion (var HDF 3, stommens djup blir
  325,5 i stället för 328) och 12 mm i skivan över fönstret och dörrens bakstycke (var MDF 12).
  Plywood finns i hela skivor (ca 1220 × 2440). Dörrens bakstycke (2237 × 746) ryms i en skiva.
  Skivan över fönstret (1672 × 1500) gör det inte och behöver en lodrät skarv, helst dold
  bakom TV:n.
  Beslutat 2026-12-08.

Öppna frågor:

- Ytbehandling: olja, lack eller vitpigmenterad? Eller målad furu?
- Massivt trä rör sig med fukten. Stora luckor kan slå sig lite, så det kan behövas
  gångjärn som går att justera.

### 2026-12-08 – sprängskiss

Önskemål i chatten: en sprängd vy som visar vilka bitar som behövs och hur de sitter ihop.

- Knappen **Sprängskiss** under Visualisering drar isär alla delar. Varje del visar sitt
  nummer, och numren finns som kolumnen **Nr** i kapningslistan (och i CSV-filen).
- Hemliga dörren dras ut som en egen modul (`sprang` på dörrens delar).
- **Klick på ett nummer** (i 3D och i ritningen) visar delens benämning, antal, mått och material.
- **Under Ritning** finns sprängskissen som två bilder med nummer (framifrån och snett framifrån)
  och en förteckning över numren. De kommer med när man skriver ut, en bild per sida.

### 2026-12-08 – kapningslistan slår ihop delar med samma mått

- Delar med samma mått och material står på en rad, även om de heter olika. Ett exempel är
  vänstra luckan och dörrens två luckor, "Lucka, Dörr: lucka ×2 – 3 st". Det gäller alla
  alternativ.
- Startsidans kort visar bara första meningen av beskrivningen.
