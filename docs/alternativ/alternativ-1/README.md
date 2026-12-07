# Alternativ 1 – TV-vägg med hemlig dörr

Modell: [`site/alternativ/alternativ-1/modell.js`](../../../site/alternativ/alternativ-1/modell.js)

Grundskissen för hela väggen. Fler varianter av samma vägg blir alternativ 2, 3 …

> **Äldre alternativ.** Sedan 2026-12-07 är [alternativ 2](../alternativ-2/README.md) det aktiva. Det utgår från
> versionen av alternativ 1 från 2026-12-06.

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

## Mått mot den uppmätta väggen (2026-12-06)

Väggen är uppmätt, se [docs/plats.md](../../plats.md). Fönster, element och dörröppning ligger
i modellens `rum`-lista och visas streckade i ritningarna. Fönstret syns inte i 3D, eftersom det täcks.

### Första anpassningen

När måtten lades in krockade TV-delen med fönstret och elementet, hyllbandet blev bara
169 mm högt och det fanns bara 20 mm fast vägg bakom svängaxeln. Det löses av besluten nedan.

### Beslut (2026-12-06, efter diskussion i chatten)

- **Dörren går upp till taket.** En fast **taklist** (70 mm) löper längs hela väggen och skrivs
  in mot taket. Dörren, täckskivan och stommen slutar 3 mm under den. Dörren svänger in under
  listen. Den övre svängtappen sitter i toppskivan bakom listen. Hyllbanden är borttagna.
- **Listar mot vägg och tak:** en **snedlist** (70 mm vinkelrätt) längs snedtaket, geringsskuren
  mot taklisten, och en **vägglist** (20 mm) mot knäväggen. Höger sida är ett **trappräcke**.
  Där är passbiten (44 mm) avslutningen.
- **Sockel** 80 mm, indragen 40 mm, som tidigare.
- **Elementet blir kvar** och byggs in i TV-skåpen:
  - **TV-bänken höjs till 750** (elementets överkant är 635).
  - TV-skåpen har **ingen baksida**. Elementet nås genom att öppna luckorna.
  - **Skåpväggar, skåpbotten och hyllplan** (en hylla per skåp) slutar 30 mm framför elementet.
    Hyllplanen blir därför bara 181 mm djupa.
  - **Luftintag:** galler i sockeln framför elementet.
  - **Luftutsläpp:** en 60 mm spalt längs bänkens bakkant med galler, bakom TV:n.
  - Bänken skruvas fast underifrån, så att den kan lyftas av om elementet ska bytas.
  - Behövs mer bärighet kan en regel sättas under bänkens bakkant, utanför spalten.
- **Fönstret täcks.** Det är ett innerfönster (tidigare ytterfönster). Täckskivan är en insatt
  skiva av MDF 12 mm mellan bänken och toppskivan. Den skruvas, så att fönstret går att nå,
  och målas på båda sidor, eftersom den syns genom fönstret från andra sidan.
- **TV:n står på bänken.**

### Mått

| Mått | Värde | Konstant / varifrån |
|---|---|---|
| Väggens bredd | 3405 | `B`, uppmätt |
| Takhöjd (plant tak) | 2320 | `H`, uppmätt |
| Snedtaket möter vänster vägg på höjd | 1440 | `KNA`, uppmätt |
| Snedtaket når plant tak, från vänster vägg | 850 | `TAK_X`, uppmätt |
| Dörröppning | x 2175–2935, h 2070 | `OPPNING`, uppmätt |
| Taklist / snedlist / vägglist | 70 / 70 / 20 | `LIST`, `VL` |
| Svängaxeln (dörrens bakre högra hörn) | x 2955 | öppningens högerkant + 20 (`FAST_BAKOM`) |
| Hemliga dörren | 1000 × 2237, golv +10 till 2247 | `DORR_B`, under taklisten |
| TV-bänkens överkant (alla skåp) | 750 | `SKAP_Y` |
| TV-delens inre bredd | 1414 | det som blir över |
| Luft framför elementet / spalt i bänken | 30 / 60 | `ELEMENT_LUFT`, `SLITS` |
| Passbit mot trappräcket | 44 | det som blir över |
| Vänster sektion (till mellanväggen) | 500 | `VB` |
| Sockel | 80, indragen 40 | `SOCKEL`, `SOCKEL_IN` |
| Skivtjocklek | 19 (MDF) | `T` |

### Kvar att lösa eller mäta

1. **Elementets djup** (antaget 100 mm) och var **termostatventilen** sitter. Ventilen känner
   av värmen inne i skåpet och kan behöva en fjärrgivare.
2. **Fönstrets överkant** (antagen 2070). Den spelar mindre roll nu när fönstret täcks.
3. **Luftflödet:** sockelgallret ger troligen mindre fri yta än tumregeln (ungefär elementets
   ovansida, ca 800 cm²). Komplettera med luft under luckorna om rummet blir kallt.
4. **Bara 20 mm fast vägg bakom svängaxeln.** Kontrollera mot beslaget och eventuella dörrfoder.
5. **Bredden:** 850 + 2530 = 3380 i taket mot 3405 vid golvet. Taklisten och passbiten
   skrivs in på plats.
6. **Takets planhet** över dörren: dörren har 3 mm till taklisten. Taklisten måste vara rak,
   även om taket inte är det.
7. **Taklisten är 2555 mm lång.** Den skarvas, eller så används en skiva på 2800 mm.

## Antaganden jag gjort (ändra gärna)

- **Material:** målad vit MDF 19 mm, HDF 3 mm som bakstycke, MDF 12 mm som baksida på dörren och över fönstret (målas på båda sidor).
- **Dörrens hyllplan är fasta** (stommen behöver vara styv), vänster sektions översta hyllplan är snedkapat och därför fast.
- **10 mm luft** under dörren, 3 mm fog runt om.
- Luckorna på dörren öppnas inte separat i 3D-vyn (de följer med dörren).

## Öppna frågor

- **Svängbeslag och hjul:** dörren väger ca 85 kg tom, kanske 150–180 kg med böcker. Hjulen
  bär den fria änden. Vilket svängbeslag och vilka hjul (fasta och vinklade längs svängen,
  eller svängbara) väljer snickaren? Golvet måste vara jämnt längs hjulens bana (radie ca 1 m).
- **Dörröppningens högra kant** måste ligga en bit innanför dörrens bakre högra hörn, så att
  svängtappen och hörnet har fast vägg bakom sig.
- **Täthet/ljud:** en bokhylledörr tätar dåligt. Räcker det, eller behövs tätningslister,
  tröskel – eller en vanlig dörr kvar i öppningen bakom?
- **Böcker i dörren:** list framkant på hyllplanen så att böcker inte glider ut när den öppnas?
- **Lås/handtag:** hur öppnas den hemliga dörren (tryckspärr, dold regel, vanligt handtag)?
- **TV:** storlek. Den står på bänken (beslutat 2026-12-06).
