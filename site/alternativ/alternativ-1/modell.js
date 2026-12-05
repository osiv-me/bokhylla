// Alternativ 1 – TV-vägg under snedtak med hemlig dörr till korridoren.
// Tolkning av skissen: docs/alternativ/alternativ-1/README.md
// Skisser: 01-grundskiss (hela väggen), 02-dorr-detaljer (dörrens svängaxel, hjul, ytrum).
// OBS: rummets mått är inte uppmätta ännu – H, KNA, TAK_X och bredderna är påhittade.
import { del, profilDel } from '../../js/modell.js';

// --- Grundmått (mm) ---
const T = 19;          // skivtjocklek (MDF)
const FOG = 3;         // fog runt dörrar/luckor
const BAK = 3;         // bakstycke (HDF) bakom stommen
const DJUP = 350;      // totalt djup inkl. bakstycke och luckor
const D = DJUP - BAK - T; // stommens djup = 328

const H = 2400;       // takhöjd där taket är plant (påhittad)
const KNA = 1500;      // höjd där snedtaket möter vänster vägg (påhittad)
const TAK_X = 730;     // avstånd från vänster vägg där snedtaket når plant tak (påhittad)

const SOCKEL = 80;     // sockelhöjd
const SOCKEL_IN = 40;  // sockelns indrag från stommens framkant
const SKAP_Y = 600;    // överkant skåpen nedtill (= TV-bänkens yta)

const VB = 500;        // vänster sektion: x för mellanväggen mot TV-delen
const TV_INRE = 2037;  // TV-delens inre bredd
const DORR_B = 1000;   // hemliga dörrens bredd (stommen)
const DORR_GOLV = 10;  // luft under hemliga dörren och täckskivan
const YTRUM_LUFT = 40; // luft i ytrummet när dörren står öppen (gångjärnen till täckskivan sticker in ~20–30 mm)
const PASSBIT = 40;    // passbit mot trappräcket till höger, anpassas på plats
const GANGJARN_N = 5;  // dolda gångjärn på täckskivan

// --- Härledda mått ---
const k = (H - KNA) / TAK_X;                  // snedtakets lutning (dy/dx)
const Tv = T * Math.sqrt(1 + k * k);          // snedskivans tjocklek mätt lodrätt
const yTak = (x) => KNA + k * x;              // överkant snedskiva vid x
const yUnder = (x) => yTak(x) - Tv;           // underkant snedskiva vid x
const xUnder = (y) => (y - (KNA - Tv)) / k;   // x där underkant snedskiva når höjden y

const XM2 = VB + T + TV_INRE;   // mellanvägg mellan TV-delen och dörren
const XD0 = XM2 + T + FOG;      // hemliga dörrens vänstra kant
const XD1 = XD0 + DORR_B;       // hemliga dörrens högra kant – svängaxeln sitter i bakre hörnet här
// Ytrummet till höger: dörren svänger runt bakre högra hörnet och står då vinkelrätt mot
// väggen med hela sitt djup (stomme + luckor) i ytrummet.
const YTRUM = D + T + YTRUM_LUFT;
const XH = XD1 + YTRUM;         // högra sidans vänsterkant (ytrummets högra vägg)
const B = XH + T + PASSBIT;     // väggens bredd (följer av delarna; rummet ej uppmätt)
const TACK_X0 = XD1 + FOG;      // täckskivans vänsterkant
const BAND_Y = Math.round(yUnder(VB + T)); // underkant översta hyllbandet
const DY1 = BAND_Y - FOG;       // överkant hemliga dörren
const SKARV = 10;               // bakstyckenas skarvar ligger 10 mm in på mellanväggarna

// Luckor (påliggande) nedtill
const LUCKA_Y = SOCKEL + 1;
const LUCKA_H = SKAP_Y - 1 - LUCKA_Y;
const TV_X0 = VB + T / 2 + FOG / 2;                 // första TV-luckans vänsterkant
const TV_X1 = XM2 + T;                              // sista TV-luckans högerkant
const TV_LB = (TV_X1 - TV_X0 - 2 * FOG) / 3;        // TV-luckornas bredd
const tvLuckaX = (i) => TV_X0 + i * (TV_LB + FOG);
const DL_B = (DORR_B - FOG) / 2;                    // luckorna på hemliga dörren

/** Hyllplan som kapas snett där det möter snedtaket (annars rakt). */
function hyllplan(id, namn, y, x0, x1, extra = {}) {
  const z = [0, D - 20];
  const a = xUnder(y), b = xUnder(y + T);
  if (b <= x0) return del(id, namn, 'mdf19', [x0, y, 0], [x1 - x0, T, D - 20], extra);
  const punkter = a >= x0
    ? [[a, y], [x1, y], [x1, y + T], [b, y + T]]
    : [[x0, y], [x1, y], [x1, y + T], [b, y + T], [x0, yUnder(x0)]];
  return profilDel(id, namn, 'mdf19', punkter, z, { notering: 'Snedkapas mot snedtaket', ...extra });
}

// Hyllplan i hemliga dörren: jämnt fördelade mellan skåpet och dörrens topp.
const DORR_HYLLOR = 4;
const dorrFack = (DY1 - T - SKAP_Y - DORR_HYLLOR * T) / (DORR_HYLLOR + 1);
const dorrHyllaY = (i) => Math.round(SKAP_Y + (i + 1) * dorrFack + i * T);

const dorr = { rorlig: 'hemlig-dorr' };
const DB = 12; // dörrens bakstycke (MDF 12, insatt mellan sidorna)

export default {
  id: 'alternativ-1',
  namn: 'Alternativ 1 – TV-vägg med hemlig dörr',
  beskrivning:
    'Platsbyggd vägg under snedtak: hyllor till vänster, öppen TV-yta i mitten och en bokhylla till höger ' +
    'som öppnas som en hemlig dörr till korridoren. Dörren svänger runt sitt bakre hörn, rullar på hjul ' +
    'och ställer sig i ett dolt ytrum bakom en täckskiva. Skåp med luckor nedtill och ett hyllband överst. ' +
    'Måtten är preliminära – rummet är inte uppmätt.',

  status: {
    visualisering: 'utkast',
    ritning: 'utkast',
    kapning: 'utkast',
  },

  material: {
    mdf19: { namn: 'MDF 19 mm, målad vit', farg: '#f1eee8' },
    mdf12: { namn: 'MDF 12 mm, målad (dörrens baksida, syns från korridoren)', farg: '#e9e4da' },
    hdf3: { namn: 'HDF 3 mm, vit', farg: '#f7f6f2' },
    el: { namn: 'Eluttag (elektriker)', farg: '#8f969d' },
    stal: { namn: 'Svängbeslag (köps)', farg: '#6f757c' },
    hjul: { namn: 'Hjul (köps)', farg: '#3c3f44' },
  },

  rorliga: [
    // Täckskivan öppnas först (gångjärn mot högra sidan), sedan svänger dörren in i ytrummet.
    { id: 'tackskiva', namn: 'Täckskiva ytrum', typ: 'gangjarn', axel: 'y', pivot: [XH + T, 0, D + T], vinkel: 90 },
    // Dörren svänger runt sitt bakre högra hörn; vänstra änden går ut i rummet på hjul.
    { id: 'hemlig-dorr', namn: 'Hemlig dörr', typ: 'gangjarn', axel: 'y', pivot: [XD1, 0, 0], vinkel: 90 },
    { id: 'lucka-v', namn: 'Lucka vänster', typ: 'gangjarn', axel: 'y', pivot: [1, 0, D], vinkel: -100 },
    { id: 'lucka-tv1', namn: 'TV-lucka 1', typ: 'gangjarn', axel: 'y', pivot: [tvLuckaX(0), 0, D], vinkel: -100 },
    { id: 'lucka-tv2', namn: 'TV-lucka 2', typ: 'gangjarn', axel: 'y', pivot: [tvLuckaX(1), 0, D], vinkel: -100 },
    { id: 'lucka-tv3', namn: 'TV-lucka 3', typ: 'gangjarn', axel: 'y', pivot: [TV_X1, 0, D], vinkel: 100 },
  ],

  delar: [
    // --- Stomme: sidor och mellanväggar ---
    profilDel('sida-v', 'Sida vänster (snedkapad)', 'mdf19',
      [[0, 0], [T, 0], [T, yUnder(T)], [0, yUnder(0)]], [0, D], { notering: 'Överkant snedkapas' }),
    profilDel('mellanvagg-1', 'Mellanvägg vänster/TV (snedkapad)', 'mdf19',
      [[VB, 0], [VB + T, 0], [VB + T, yUnder(VB + T)], [VB, yUnder(VB)]], [0, D], { notering: 'Överkant snedkapas' }),
    del('mellanvagg-2', 'Mellanvägg TV/dörr', 'mdf19', [XM2, 0, 0], [T, H - T, D]),
    del('sida-h', 'Sida höger (bär täckskivan)', 'mdf19', [XH, 0, 0], [T, H - T, D]),
    del('passbit-h', 'Passbit mot trappräcket', 'mdf19', [XH + T, 0, D - T], [PASSBIT, H, T],
      { notering: 'Anpassas mot trappräcket på plats. Ger plats för täckskivans gångjärn.' }),

    // --- Tak: snedskiva och toppskivor ---
    profilDel('snedtak', 'Snedskiva under snedtaket', 'mdf19',
      [[0, KNA], [TAK_X, H], [TAK_X, H - Tv], [0, KNA - Tv]], [0, D], { notering: 'Ändarna vinkelkapas' }),
    del('topp-1', 'Toppskiva', 'mdf19', [TAK_X, H - T, 0], [XM2 + SKARV - TAK_X, T, D]),
    del('topp-2', 'Toppskiva', 'mdf19', [XM2 + SKARV, H - T, 0], [XH + T - XM2 - SKARV, T, D]),

    // --- Hyllbandet överst ---
    profilDel('band-tv', 'Hyllband över TV', 'mdf19',
      [[xUnder(BAND_Y), BAND_Y], [XM2, BAND_Y], [XM2, BAND_Y + T], [xUnder(BAND_Y + T), BAND_Y + T]], [0, D],
      { notering: 'Vänster ände snedkapas' }),
    del('band-dorr', 'Hyllband över dörren och ytrummet', 'mdf19', [XM2 + T, BAND_Y, 0], [XH - XM2 - T, T, D],
      { notering: 'Övre svängtapp för dörren fästs här' }),

    // --- Vänster sektion: skåp + hyllor ---
    del('v-botten', 'Skåpbotten', 'mdf19', [T, SOCKEL, 0], [VB - T, T, D]),
    del('v-skaptopp', 'Skåptopp', 'mdf19', [T, SKAP_Y - T, 0], [VB - T, T, D]),
    del('v-sockel', 'Sockellist', 'mdf19', [T, 0, D - SOCKEL_IN - T], [VB - T, SOCKEL, T]),
    hyllplan('v-hylla-1', 'Hyllplan vänster', 920, T, VB),
    hyllplan('v-hylla-2', 'Hyllplan vänster', 1240, T, VB),
    hyllplan('v-hylla-3', 'Hyllplan vänster', 1560, T, VB),
    hyllplan('v-hylla-4', 'Hyllplan vänster', 1880, T, VB),

    // --- TV-sektion: skåp med tre luckor, öppen yta ovanför ---
    del('tv-botten', 'Skåpbotten TV', 'mdf19', [VB + T, SOCKEL, 0], [XM2 - VB - T, T, D]),
    del('tv-skaptopp', 'TV-bänk (skåptopp)', 'mdf19', [VB + T, SKAP_Y - T, 0], [XM2 - VB - T, T, D],
      { notering: 'Kabelhål Ø60 i bakkant, mitt' }),
    del('tv-sockel', 'Sockellist', 'mdf19', [VB + T, 0, D - SOCKEL_IN - T], [XM2 - VB - T, SOCKEL, T]),
    del('tv-skapvagg-1', 'Skåpvägg', 'mdf19', [tvLuckaX(1) - FOG / 2 - T / 2, SOCKEL + T, 0], [T, SKAP_Y - SOCKEL - 2 * T, D]),
    del('tv-skapvagg-2', 'Skåpvägg', 'mdf19', [tvLuckaX(2) - FOG / 2 - T / 2, SOCKEL + T, 0], [T, SKAP_Y - SOCKEL - 2 * T, D]),
    del('eluttag', 'Eluttag bakom TV', 'el', [(VB + T + XM2) / 2 - 40, SKAP_Y + 150, 0], [80, 80, 15], { kapas: false }),

    // --- Bakstycken (fasta delen) ---
    profilDel('bak-v', 'Bakstycke vänster (snedkapat)', 'hdf3',
      [[0, 0], [VB + SKARV, 0], [VB + SKARV, yTak(VB + SKARV)], [0, KNA]], [-BAK, BAK]),
    profilDel('bak-tv', 'Bakstycke TV (täckskiva)', 'hdf3',
      [[VB + SKARV, 0], [XM2 + SKARV, 0], [XM2 + SKARV, H], [TAK_X, H], [VB + SKARV, yTak(VB + SKARV)]], [-BAK, BAK],
      { notering: 'Skarvas (bredare än en skiva). Urtag för eluttag.' }),
    del('bak-band-dorr', 'Bakstycke över dörren', 'hdf3', [XM2 + SKARV, BAND_Y, -BAK], [XH + T - XM2 - SKARV, H - BAND_Y, BAK]),
    del('bak-ytrum', 'Bakstycke ytrum', 'hdf3', [XD1, 0, -BAK], [XH + T - XD1, BAND_Y, BAK],
      { notering: 'Vänsterkant ska ligga utanför dörröppningen' }),

    // --- Ytrummet: tomt ner till golvet, döljs av en täckskiva från golv till tak ---
    del('tackskiva', 'Täckskiva ytrum (golv–tak)', 'mdf19', [TACK_X0, DORR_GOLV, D], [XH + T - TACK_X0, H - FOG - DORR_GOLV, T],
      { rorlig: 'tackskiva', notering: `${GANGJARN_N} dolda gångjärn mot högra sidan, tryck-öppna-beslag, inget handtag` }),
    // Dolda gångjärn (kopphängsel) på högra sidans insida – syns inte när täckskivan är stängd.
    ...Array.from({ length: GANGJARN_N }, (_, i) => del(`tack-gangjarn-${i + 1}`, 'Dolt gångjärn', 'stal',
      [XH - 25, Math.round(150 + i * (H - 400) / (GANGJARN_N - 1)), D - 50], [25, 50, 50], { kapas: false })),
    del('tack-tryckoppna', 'Tryck-öppna-beslag', 'stal', [XD1 + 2 * FOG, 1100, D - 40], [25, 40, 40], { kapas: false }),

    // --- Luckor (påliggande) ---
    del('lucka-v', 'Lucka', 'mdf19', [1, LUCKA_Y, D], [TV_X0 - FOG - 1, LUCKA_H, T], { rorlig: 'lucka-v' }),
    ...[0, 1, 2].map((i) => del(`lucka-tv${i + 1}`, 'Lucka', 'mdf19', [tvLuckaX(i), LUCKA_Y, D], [TV_LB, LUCKA_H, T],
      { rorlig: `lucka-tv${i + 1}` })),

    // --- Hemliga dörren: en egen bokhylla som svänger runt bakre högra hörnet, hjul i vänster ände ---
    del('dorr-tapp-nere', 'Svängtapp nere (golv)', 'stal', [XD1 - 30, 0, 0], [30, DORR_GOLV, 30], { ...dorr, kapas: false }),
    del('dorr-tapp-uppe', 'Svängtapp uppe (i hyllbandet)', 'stal', [XD1 - 30, DY1, 0], [30, FOG, 30], { ...dorr, kapas: false }),
    del('dorr-hjul-bak', 'Hjul (bak)', 'hjul', [XD0 + T + 10, 0, 40], [60, SOCKEL, 60], { ...dorr, kapas: false }),
    del('dorr-hjul-fram', 'Hjul (fram)', 'hjul', [XD0 + T + 10, 0, D - SOCKEL_IN - T - 80], [60, SOCKEL, 60], { ...dorr, kapas: false }),
    del('dorr-sida-v', 'Dörr: sida', 'mdf19', [XD0, DORR_GOLV, 0], [T, DY1 - DORR_GOLV, D], dorr),
    del('dorr-sida-h', 'Dörr: sida', 'mdf19', [XD1 - T, DORR_GOLV, 0], [T, DY1 - DORR_GOLV, D], dorr),
    del('dorr-topp', 'Dörr: topp', 'mdf19', [XD0 + T, DY1 - T, DB], [DORR_B - 2 * T, T, D - DB], dorr),
    del('dorr-botten', 'Dörr: botten', 'mdf19', [XD0 + T, SOCKEL, DB], [DORR_B - 2 * T, T, D - DB], dorr),
    del('dorr-skaptopp', 'Dörr: skåptopp', 'mdf19', [XD0 + T, SKAP_Y - T, DB], [DORR_B - 2 * T, T, D - DB], dorr),
    del('dorr-sockel', 'Dörr: sockellist', 'mdf19', [XD0 + T, DORR_GOLV, D - SOCKEL_IN - T], [DORR_B - 2 * T, SOCKEL - DORR_GOLV, T], dorr),
    ...Array.from({ length: DORR_HYLLOR }, (_, i) =>
      del(`dorr-hylla-${i + 1}`, 'Dörr: hyllplan (fast)', 'mdf19', [XD0 + T, dorrHyllaY(i), DB], [DORR_B - 2 * T, T, D - DB], dorr)),
    del('dorr-bak', 'Dörr: bakstycke', 'mdf12', [XD0 + T, DORR_GOLV, 0], [DORR_B - 2 * T, DY1 - DORR_GOLV, DB],
      { ...dorr, notering: 'Insatt mellan sidorna, syns från korridoren' }),
    del('dorr-lucka-v', 'Dörr: lucka', 'mdf19', [XD0, LUCKA_Y, D], [DL_B, LUCKA_H, T], dorr),
    del('dorr-lucka-h', 'Dörr: lucka', 'mdf19', [XD0 + DL_B + FOG, LUCKA_Y, D], [DL_B, LUCKA_H, T], dorr),
  ],

  detaljer: [
    {
      titel: 'Vänster sektion under snedtaket',
      beskrivning: 'Sida, mellanvägg och hyllplan kapas snett mot snedtaket. De två översta hyllplanen blir fasta.',
      vy: 'fram',
      delar: ['sida-v', 'mellanvagg-1', 'snedtak', 'v-botten', 'v-skaptopp', 'v-sockel',
        'v-hylla-1', 'v-hylla-2', 'v-hylla-3', 'v-hylla-4'],
    },
    {
      titel: 'Hemliga dörren framifrån',
      beskrivning: 'Dörren är en egen stomme med svängtapp i bakre högra hörnet (golv och hyllband) och hjul ' +
        'under vänster ände. Till höger ytrummet bakom täckskivan. 10 mm luft mot golvet, 3 mm fog.',
      vy: 'fram',
      delar: ['mellanvagg-2', 'sida-h', 'passbit-h', 'band-dorr', 'tackskiva', 'dorr-sida-v', 'dorr-sida-h', 'dorr-topp', 'dorr-botten',
        'dorr-skaptopp', 'dorr-sockel', 'dorr-hylla-1', 'dorr-hylla-2', 'dorr-hylla-3', 'dorr-hylla-4',
        'dorr-lucka-v', 'dorr-lucka-h'],
    },
    {
      titel: 'Hemliga dörren och ytrummet ovanifrån',
      beskrivning: 'Dörren svänger 90° runt bakre högra hörnet in i ytrummet. Ytrummet = dörrens djup inkl. luckor ' +
        `+ ${YTRUM_LUFT} mm luft för gångjärnen = ${YTRUM} mm inre bredd. Täckskivan öppnas först (dolda gångjärn, ` +
        'tryck-öppna) och ställer sig längs högersidan. Passbit mot trappräcket.',
      vy: 'ovan',
      friaMatt: false,
      delar: ['mellanvagg-2', 'sida-h', 'passbit-h', 'tackskiva', 'tack-gangjarn-1', 'dorr-tapp-nere', 'dorr-hjul-bak', 'dorr-hjul-fram', 'dorr-sida-v', 'dorr-sida-h', 'dorr-skaptopp', 'dorr-bak',
        'dorr-lucka-v', 'dorr-lucka-h'],
    },
    {
      titel: 'Fogen mellan TV-delen och dörren (ovanifrån)',
      beskrivning: `${FOG} mm fog mellan mellanväggen och dörrens sida, och mellan luckorna. När dörren svänger ` +
        'rör sig dess vänstra ände bort från TV-delen, så fogen behöver inte vara större.',
      vy: 'ovan',
      friaMattRorliga: true,
      delar: ['mellanvagg-2', 'dorr-sida-v'],
    },
    {
      titel: 'TV-skåpet utan luckor',
      vy: 'fram',
      delar: ['mellanvagg-1', 'mellanvagg-2', 'tv-botten', 'tv-skaptopp', 'tv-sockel', 'tv-skapvagg-1', 'tv-skapvagg-2'],
    },
  ],
};
