# Modellformat

Varje alternativ är en fil `site/alternativ/<id>/modell.js` som exporterar ett objekt.
Alla mått i millimeter.

```js
import { del } from '../../js/modell.js';

const T = 18; // skivtjocklek

export default {
  id: 'a',                         // samma som mappnamnet
  namn: 'Alternativ A – …',
  beskrivning: 'Kort text som visas för snickaren.',

  status: {                        // 'klar' | 'utkast' | 'ej-klar'
    visualisering: 'utkast',
    ritning: 'ej-klar',            // 'ej-klar' döljer fliken på sajten
    kapning: 'ej-klar',
  },

  material: {
    furu18: {
      namn: 'Furu limfog 18 mm',   // visas i kapningslistan
      farg: '#dcb98f',             // färg i 3D
      textur: 'tra',               // valfritt: träådring i 3D
      opacitet: 0.4,               // valfritt: t.ex. glas
    },
  },

  rorliga: [
    // Dörr/lucka: roterar runt en axel genom pivot-punkten.
    // Vänsterhängd dörr (gångjärn vänster) → negativ vinkel, högerhängd → positiv.
    // Uppfällbar lucka: axel 'x'.
    { id: 'dorr-v', namn: 'Vänster dörr', typ: 'gangjarn', axel: 'y', pivot: [x, y, z], vinkel: -105 },
    // Låda: förflyttas längs riktningen.
    { id: 'lada-1', namn: 'Översta lådan', typ: 'lada', riktning: [0, 0, 1], stracka: 300 },
  ],

  delar: [
    //  id        namn           material  pos [x,y,z]   storlek [dx,dy,dz]  extra
    del('sida-v', 'Sida vänster', 'furu18', [0, 0, 0], [T, 2000, 330]),
    del('dorr-v', 'Dörr vänster', 'mdf18', [1, 81, 330], [398, 716, T], { rorlig: 'dorr-v' }),
    del('skena', 'Lådskena', 'stal', [...], [...], { kapas: false }),
    del('bak', 'Bakstycke', 'hdf3', [...], [...], { notering: 'Spikas i bakkant' }),
  ],

  detaljer: [
    { titel: 'Sockel', beskrivning: '…', vy: 'sida', delar: ['sida-h', 'sockel'] },
    { titel: 'Hörnfog', bild: 'alternativ/a/hornfog.svg' },
  ],
};
```

## Sneda delar (profildelar)

För delar som inte är rätvinkliga sett framifrån, t.ex. snedkapade sidor under ett snedtak:

```js
import { del, profilDel } from '../../js/modell.js';
//        id        namn                  material  hörn i framvyn [[x,y],…]                 [z0, dz]
profilDel('sida-v', 'Sida (snedkapad)', 'mdf19', [[0, 0], [19, 0], [19, 1493], [0, 1470]], [0, 328]),
```

Formen sträcks ut i djupled. Framvyn/bakvyn ritar polygonen, övriga vyer den omslutande lådan.
Kapningslistan anger ämnesmåttet längs formens längsta kant – lägg gärna till
`notering: 'Snedkapas'`. Se `site/alternativ/alternativ-1/modell.js` för hjälpfunktioner
(`yTak`, `xUnder`, `hyllplan()`) som räknar fram snedkapningar.

## Extra-fält på delar

| Fält       | Betydelse |
|------------|-----------|
| `rorlig`   | id på en grupp i `rorliga`. Delen öppnas/stängs med gruppen. |
| `sprang`   | `[dx, dy, dz]` mm extra förflyttning i sprängskissen, t.ex. för att dra ut en hel modul (dörren). |
| `kapas`    | `false` = tas inte med i kapningslistan. |
| `notering` | Visas i kapningslistan (med delens namn framför om raden har flera sorters delar). |

## Befintligt i rummet (`rum`)

Fönster, element, dörröppningar o.d. läggs i en egen lista `rum: [del(...), …]` bredvid `delar`.
De ritas halvgenomskinliga i 3D och streckade i framvyn (i detaljvyer bara med `rum: true`),
men räknas inte in i totalmått, fria mått eller kapningslistan. Ge dem ett material med `opacitet`.
En detaljvy kan vidgas så att något i rummet syns bredvid delarna med `medRum: ['<id>', …]`
(t.ex. dörröppningen bredvid en gavel). Det ritas då, även utan `rum: true`, och räknas in i
vyns totalmått.
Med `ritas: false` syns ett föremål i rummet bara i 3D (t.ex. en dörr som illustration), och med
`i3d: false` bara på ritningarna.

Med `vagg: { kontur: [[x, y], …], beskrivning }` (väggens form framifrån, i ordning runt den) visar
Ritning-fliken först en ritning av väggen som den är uppmätt, med konturen, föremålen i `rum` och
måttkedjor.

## Hur saker härleds

- **Kapningslista:** längd = största måttet, bredd = mellersta, tjocklek = minsta.
  Delar med samma mått och material slås ihop till en rad med antal, även om de heter olika
  (namnen listas, t.ex. "Dörr: topp, botten, hyllplan ×4").
  Varje rad får ett löpnummer (Nr) som också visas i sprängskissen.
- **Sprängskiss (3D):** varje del flyttas ut från mitten (i sidled och uppåt) och längs sin
  tunnaste led (luckor och listar framåt, bakstycken bakåt, sidor åt sidan), plus `sprang`.
  Ritning-fliken visar sprängskissen som stillbilder med nummer och en förteckning (för utskrift).
- **Ritning:** vyerna Framifrån, Framifrån utan rörliga delar, Från höger sida och
  Ovanifrån genereras automatiskt. Totalmått ritas alltid. Fria mått ritas mellan
  liggande skivor (hyllplan) och stående skivor (sidor/mittväggar).
- **3D:** varje del blir ett block med materialets färg/textur. Klick på rörliga delar
  öppnar/stänger dem.
