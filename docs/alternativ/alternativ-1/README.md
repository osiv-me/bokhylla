# Alternativ 1 – TV-vägg med hemlig dörr

Modell: [`site/alternativ/alternativ-1/modell.js`](../../../site/alternativ/alternativ-1/modell.js)

Grundskissen för hela väggen. Fler varianter av samma vägg blir alternativ 2, 3 …

## Skisser

Alla ritningar som underlag finns i [`skisser/`](skisser/), numrerade i ordning.
Originalet (`.excalidraw`, öppnas på excalidraw.com) sparas alltid, med en bild bredvid.

| Nr | Datum | Skiss | Vad den visar | Resultat |
|----|-------|-------|---------------|----------|
| 01 | 2026-12-04 | [01-grundskiss](skisser/01-grundskiss.svg) | Hela väggen: snedtak, hyllor vänster, TV mitt, hemlig dörr höger, skåp nedtill | Tolkning nedan bekräftad, modellen byggd |
| 02 | 2026-12-04 | [02-dorr-detaljer](skisser/02-dorr-detaljer.svg) | Hemliga dörren ovanifrån: svängaxel i bakre hörnet, hjul, ytrum med täckskiva | Tolkning bekräftad, dörren ombyggd |

### 01 – Grundskiss

![01 – Grundskiss](skisser/01-grundskiss.svg)

#### Tolkning (bekräftad 2026-12-04)

Väggen framifrån, tre sektioner bredvid varandra med skåp under hela bredden:

| Sektion | Andel av bredden (skiss) | Innehåll |
|---|---|---|
| Vänster | ca 15 % | Hyllor. Övre hörnet följer **snedtaket**. |
| Mitten | ca 60 % | **Öppen yta för TV**, täckskiva baktill, eluttag bakom TV. |
| Höger | ca 25 % | **Bokhylla som är en dörr** till korridoren. Skåpen under följer med när den öppnas. |

- Skåp med luckor nedtill: 1 lucka vänster, 3 lika breda under TV:n, 2 på dörren.
- Hyllband överst över TV-delen och dörren (ca 12 % av höjden).
- Dörren ska stänga av vår del av huset från den andra delen (båda delar har egna ytterdörrar).
- Djup 350 mm för allt.

### 02 – Dörrdetaljer

![02 – Dörrdetaljer](skisser/02-dorr-detaljer.svg)

Original: `alt 1 dörr detaljer.excalidraw`. Bilden är en rendering (`node scripts/excalidraw-till-svg.mjs`).

#### Tolkning (bekräftad 2026-12-04)

Skissen visar den högra delen **ovanifrån**: väggen (grön) överst och rummet nedåt.

- **Bokhyllan svänger runt sitt bakre högra hörn** (lodrät axel), inte runt framkanten.
  När den öppnas kommer den vänstra änden ut i rummet. Bokhyllan hamnar vinkelrätt mot
  väggen och dess djup står då i ett tomt **ytrum** till höger. Öppningen i väggen blir
  helt fri, lika bred som bokhyllan.
- **Ytrummet** till höger om bokhyllan är ungefär lika brett som bokhyllans djup. Det
  avslutas av en sida, den svarta lodräta linjen.
- **Täckskivan över ytrummet** sitter i framkant och svänger runt en axel i sin högra
  ände. Den öppnas *först* och sedan kan bokhyllan svänga in i ytrummet.
- **Hjul** sitter under bokhyllans fria (vänstra) ände, bak och fram, och bär upp den
  under svängen.
- **En täckskiva fast på bokhyllan** sitter i vänster framkant och döljer mellanrummet
  mellan TV-delen och bokhyllan.
- Proportioner i skissen: bokhyllan är ca 2,35 gånger så bred som den är djup. Ytrummet
  är ca 0,9 gånger djupet. Mellanrummet mot TV-delen är ca 0,3 gånger djupet.

#### Svar och beslut (2026-12-04)

- Den gröna lodräta linjen är en **vägg** (rummets hörn). Täckskivan öppnas **90°** och
  hamnar då längs högerväggen. Utrymmet mellan öppningen och hörnet räcker för ytrummet.
- Ytrummet och täckskivan går **från golv till tak**.
- Skåpen nedtill följer med dörren. Ytrummet är **helt tomt ner till golvet**.
- Dörrens bredd är **1000 mm** tills vidare.
- TV-delen och vänster del är **oförändrade**. Väggen blir bredare: 3600 → 4024 mm (inkl. ändringarna 2026-12-05 nedan).
- Mellanrummet mot TV-delen ska vara **så litet som möjligt**. Det räcker med en vanlig
  fog på 3 mm, eftersom dörrens vänstra ände rör sig *bort* från TV-delen när den svänger
  runt det bakre högra hörnet. Den fasta täckskivan på dörren behövs därför inte.

#### Så är det byggt

- **Svängaxel** exakt i dörrens bakre högra hörn: en tapp i golvet och en i hyllbandet
  ovanför. Axeln måste ligga i (eller mycket nära) hörnet. Annars slår hörnet i väggen
  under svängen. Snickaren väljer beslag.
- **Två hjul** under dörrens vänstra ände (bak och fram), dolda bakom sockeln.
- **Ytrum** = dörrens djup inklusive luckor (347) + 40 mm luft = 387 mm inre bredd.
  Kontrollräknat: dörren går fri från täckskivans gångjärn med ca 15 mm under hela svängen
  och går aldrig in bakom väggplanet.
- **Täckskiva** 403 × 2387 mm, påliggande. Hyllbandet löper vidare över ytrummet bakom
  täckskivan och bär den övre tappen.

#### Uppföljning 2026-12-05

- **Fogen mot TV-delen:** 3 mm mellan mellanväggen och dörrens sida, och mellan luckorna.
  Det är svårt att se i 3D-vyn, så en detaljritning visar den med mått. Räknat på svängen:
  om axeln sitter 0–30 mm in från hörnet (som verkliga beslag) krymper fogen som minst till
  2,5 mm. Dikt an (0 mm) avråds på grund av färg, ojämnt golv och skav.
- **Täckskivan** får **dolda gångjärn** (5 st kopphängsel) och **tryck-öppna-beslag** i stället
  för handtag. Den är slät framifrån och ställer sig längs högersidan när den öppnas 90°.
- **Passbit 40 mm** mot trappräcket på höger kortsida. Den anpassas på plats och ger plats för
  gångjärnen när täckskivan öppnas.
- **Luften i ytrummet** är ökad från 10 till 40 mm, eftersom gångjärnen sticker in i ytrummet.

## Påhittade mått (rummet är inte uppmätt)

Allt styrs av konstanterna överst i modellfilen.

| Mått | Värde | Konstant |
|---|---|---|
| Väggens bredd (följer av delarna) | 4024 | `B` |
| Takhöjd (plant tak) | 2400 | `H` |
| Snedtaket möter vänster vägg på höjd | 1500 | `KNA` |
| Snedtaket når plant tak, från vänster vägg | 730 | `TAK_X` |
| Vänster sektion (till mellanväggen) | 500 | `VB` |
| TV-delens inre bredd | 2037 | `TV_INRE` |
| Hemliga dörrens bredd | 1000 | `DORR_B` |
| Luft i ytrummet | 40 | `YTRUM_LUFT` |
| Passbit mot trappräcket | 40 | `PASSBIT` |
| Skåpens överkant / TV-bänkens höjd | 600 | `SKAP_Y` |
| Sockel | 80, indragen 40 | `SOCKEL`, `SOCKEL_IN` |
| Skivtjocklek | 19 (MDF) | `T` |

Hyllbandets underkant räknas fram så att det möter snedtaket precis vid mellanväggen (som i skissen).

## Antaganden jag gjort (ändra gärna)

- **Material:** målad vit MDF 19 mm, HDF 3 mm som bakstycke, MDF 12 mm som baksida på dörren (syns från korridoren).
- **Hyllbandet över dörren är fast** – dörren slutar under det. Det gör dörren lättare och ger ett stabilt överstycke.
- **Dörrens hyllplan är fasta** (stommen behöver vara styv), vänster sektions två översta hyllplan är snedkapade och därför fasta.
- **10 mm luft** under dörren, 3 mm fog runt om.
- Luckorna på dörren öppnas inte separat i 3D-vyn (de följer med dörren).

## Öppna frågor

- **Rummets mått:** väggbredd, takhöjd, var snedtaket börjar och dess vinkel.
- **Dörröppningen i väggen** bakom: bredd och höjd. Dörrstommen (1000 × ca 2100) måste täcka den.
- **Svängbeslag och hjul:** dörren väger ca 76 kg tom, kanske 150–180 kg med böcker. Hjulen
  bär den fria änden. Vilket svängbeslag och vilka hjul (fasta och vinklade längs svängen,
  eller svängbara) väljer snickaren? Golvet måste vara jämnt längs hjulens bana (radie ca 1 m).
- **Dörröppningens högra kant** måste ligga en bit innanför dörrens bakre högra hörn, så att
  svängtappen och hörnet har fast vägg bakom sig.
- **Täthet/ljud:** en bokhylledörr tätar dåligt. Räcker det, eller behövs tätningslister,
  tröskel – eller en vanlig dörr kvar i öppningen bakom?
- **Böcker i dörren:** list framkant på hyllplanen så att böcker inte glider ut när den öppnas?
- **Hyllbandet över TV** är ca 2 m långt utan stöd – behövs en stolpe, förstärkning eller infästning i vägg?
- **Lås/handtag:** hur öppnas den hemliga dörren (tryckspärr, dold regel, vanligt handtag)?
- **TV:** storlek och om den ska stå på bänken eller hänga på väggen.
