# Alternativ 1 – TV-vägg med hemlig dörr

Modell: [`site/alternativ/alternativ-1/modell.js`](../../../site/alternativ/alternativ-1/modell.js)

Grundskissen för hela väggen. Fler varianter av samma vägg blir alternativ 2, 3 …

## Skisser

Alla ritningar som underlag finns i [`skisser/`](skisser/), numrerade i ordning.
Originalet (`.excalidraw`, öppnas på excalidraw.com) sparas alltid, med en bild bredvid.

| Nr | Datum | Skiss | Vad den visar | Resultat |
|----|-------|-------|---------------|----------|
| 01 | 2026-12-04 | [01-grundskiss](skisser/01-grundskiss.svg) | Hela väggen: snedtak, hyllor vänster, TV mitt, hemlig dörr höger, skåp nedtill | Tolkning nedan bekräftad, modellen byggd |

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

## Påhittade mått (rummet är inte uppmätt)

Allt styrs av konstanterna överst i modellfilen.

| Mått | Värde | Konstant |
|---|---|---|
| Väggens bredd | 3600 | `B` |
| Takhöjd (plant tak) | 2400 | `H` |
| Snedtaket möter vänster vägg på höjd | 1500 | `KNA` |
| Snedtaket når plant tak, från vänster vägg | 730 | `TAK_X` |
| Vänster sektion (till mellanväggen) | 500 | `VB` |
| Hemliga dörrens bredd | 1000 | `DORR_B` |
| Skåpens överkant / TV-bänkens höjd | 600 | `SKAP_Y` |
| Sockel | 80, indragen 40 | `SOCKEL`, `SOCKEL_IN` |
| Skivtjocklek | 19 (MDF) | `T` |

Hyllbandets underkant räknas fram så att det möter snedtaket precis vid mellanväggen (som i skissen).

## Antaganden jag gjort (ändra gärna)

- **Material:** målad vit MDF 19 mm, HDF 3 mm som bakstycke, MDF 12 mm som baksida på dörren (syns från korridoren).
- **Gångjärn i höger kant** (mot väggen/hörnet), så att den öppna dörren hamnar längs högerväggen och inte framför TV:n. Gångjärnslinjen ligger i framkant så att dörren svänger fritt.
- **Hyllbandet över dörren är fast** – dörren slutar under det. Det gör dörren lättare och ger ett stabilt överstycke.
- **Dörrens hyllplan är fasta** (stommen behöver vara styv), vänster sektions två översta hyllplan är snedkapade och därför fasta.
- **10 mm luft** under dörren, 3 mm fog runt om.
- Luckorna på dörren öppnas inte separat i 3D-vyn (de följer med dörren).

## Öppna frågor

- **Rummets mått:** väggbredd, takhöjd, var snedtaket börjar och dess vinkel.
- **Dörröppningen i väggen** bakom: bredd och höjd. Dörrstommen (1000 × ca 2100) måste täcka den.
- **Vikt och beslag:** dörren väger ca 76 kg tom, kanske 150–180 kg med böcker. Kräver kraftiga
  pivot-/bokhyllegångjärn och troligen förstärkt infästning i vägg/golv. Snickarens val?
- **Täthet/ljud:** en bokhylledörr tätar dåligt. Räcker det, eller behövs tätningslister,
  tröskel – eller en vanlig dörr kvar i öppningen bakom?
- **Böcker i dörren:** list framkant på hyllplanen så att böcker inte glider ut när den öppnas?
- **Hyllbandet över TV** är ca 2 m långt utan stöd – behövs en stolpe, förstärkning eller infästning i vägg?
- **Lås/handtag:** hur öppnas den hemliga dörren (tryckspärr, dold regel, vanligt handtag)?
- **TV:** storlek och om den ska stå på bänken eller hänga på väggen.
