// Alternativ 2 – det aktiva alternativet. Utgår från alternativ 1 (version 2026-12-06,
// anpassad till uppmätt vägg). Skisslogg: docs/alternativ/alternativ-2/README.md
// Historik (skiss 01–02, tidigare beslut): docs/alternativ/alternativ-1/README.md
// Rummet uppmätt 2026-12-06, se docs/plats.md. Fönster, element och dörröppning ligger i `rum`.
// Version 2026-12-06: taklist och listar mot vägg/snedtak, dörren till taklisten, högre TV-bänk
// med öppen baksida framför elementet, fönstret täcks.
import { del, profilDel } from '../../js/modell.js';

// --- Grundmått (mm) ---
const T = 19;          // skivtjocklek (MDF)
const FOG = 3;         // fog runt dörrar/luckor
const BAK = 3;         // bakstycke (HDF) bakom stommen
const DJUP = 350;      // totalt djup inkl. bakstycke och luckor
const D = DJUP - BAK - T; // stommens djup = 328

// --- Rummet (uppmätt 2026-12-06, docs/plats.md) ---
const B = 3405;        // väggens bredd längs golvet
const H = 2320;        // takhöjd där taket är plant
const KNA = 1440;      // höjd där snedtaket möter vänster vägg
const TAK_X = 850;     // avstånd från vänster vägg där snedtaket når plant tak
const FONSTER = { x0: 610, x1: 1630, y0: 820, y1: 2070 }; // överkant ej uppmätt (antagen = dörrens)
const ELEMENT = { x0: 790, x1: 1670, y0: 135, y1: 635, d: 100 }; // djup ej uppmätt (antaget)
const OPPNING = { x0: 2175, x1: 2935, h: 2070 };          // dörröppningen mot trappan

const SOCKEL = 80;     // sockelhöjd
const SOCKEL_IN = 40;  // sockelns indrag från stommens framkant
const SKAP_Y = 750;    // överkant skåpen nedtill (= TV-bänkens yta), elementets överkant 635 + luft
const LIST = 70;       // taklistens höjd (och snedlistens bredd vinkelrätt mot snedtaket)
const VL = 20;         // vägglist mot knäväggen till vänster
const ELEMENT_LUFT = 30; // luft mellan elementets framsida och skåpväggar/hyllplan
const SLITS = 60;      // luftspalt längs TV-bänkens bakkant

const VB = 500;        // vänster sektion: x för mellanväggen mot TV-delen
const DORR_B = 1000;   // hemliga dörrens bredd (stommen)
const FAST_BAKOM = 20; // fast vägg mellan öppningens högerkant och svängaxeln
const DORR_GOLV = 10;  // luft under hemliga dörren och täckskivan
const YTRUM_LUFT = 40; // luft i ytrummet när dörren står öppen (gångjärnen till täckskivan sticker in ~20–30 mm)
const GANGJARN_N = 5;  // dolda gångjärn på täckskivan

// --- Härledda mått ---
const k = (H - KNA) / TAK_X;                  // snedtakets lutning (dy/dx)
const Tv = T * Math.sqrt(1 + k * k);          // snedskivans tjocklek mätt lodrätt
const Lv = LIST * Math.sqrt(1 + k * k);       // snedlistens bredd mätt lodrätt
// Stommen ligger en listbredd under taket. Snedlisten täcker snedskivans framkant, som taklisten toppskivorna.
const yUnder = (x) => KNA - Lv + k * x;       // underkant snedskiva (= snedlistens underkant) vid x
const yTak = (x) => yUnder(x) + Tv;           // överkant snedskiva vid x
const xUnder = (y) => (y - KNA + Lv) / k;     // x där underkant snedskiva når höjden y
const YT = H - LIST;                          // taklistens underkant = toppskivornas underkant
const XS = xUnder(YT);                        // där snedskivan möter toppskivan
const ELEMENT_Z = ELEMENT.d - BAK;            // elementets framsida i stommens koordinater
const ZE = ELEMENT_Z + ELEMENT_LUFT;          // skåpväggar och hyllplan i TV-skåpen börjar här

// Dörren placeras efter dörröppningen: svängaxeln (bakre högra hörnet) strax höger om öppningen.
const XD1 = OPPNING.x1 + FAST_BAKOM; // hemliga dörrens högra kant – svängaxeln sitter i bakre hörnet här
const XD0 = XD1 - DORR_B;       // hemliga dörrens vänstra kant
const XM2 = XD0 - FOG - T;      // mellanvägg mellan TV-delen och dörren
const TV_INRE = XM2 - VB - T;   // TV-delens inre bredd (det som blir över)
// Ytrummet till höger: dörren svänger runt bakre högra hörnet och står då vinkelrätt mot
// väggen med hela sitt djup (stomme + luckor) i ytrummet.
const YTRUM = D + T + YTRUM_LUFT;
const XH = XD1 + YTRUM;         // högra sidans vänsterkant (ytrummets högra vägg)
const PASSBIT = B - XH - T;     // passbit mot trappräcket – det som blir kvar, anpassas på plats
const TACK_X0 = XD1 + FOG;      // täckskivans vänsterkant
const DY1 = YT - FOG;           // överkant hemliga dörren: 3 mm under taklisten
const SKARV = 10;               // bakstyckenas skarvar ligger 10 mm in på mellanväggarna

// Luckor (påliggande) nedtill
const LUCKA_Y = SOCKEL + 1;
const LUCKA_H = SKAP_Y - 1 - LUCKA_Y;
const TV_X0 = VB + T / 2 + FOG / 2;                 // första TV-luckans vänsterkant
const TV_X1 = XM2 + T;                              // sista TV-luckans högerkant
const TV_LB = (TV_X1 - TV_X0 - 2 * FOG) / 3;        // TV-luckornas bredd
const tvLuckaX = (i) => TV_X0 + i * (TV_LB + FOG);
const DL_B = (DORR_B - FOG) / 2;                    // luckorna på hemliga dörren
const tvVaggX = (i) => tvLuckaX(i) - FOG / 2 - T / 2; // skåpväggarna mellan TV-luckorna (i = 1, 2)
const TV_SKAP = [[VB + T, tvVaggX(1)], [tvVaggX(1) + T, tvVaggX(2)], [tvVaggX(2) + T, XM2]];
const TV_HYLLA_Y = Math.round((SOCKEL + T + SKAP_Y - T) / 2 - T / 2);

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
const DB = 12; // dörrens bakstycke och skivan över fönstret (MDF 12, insatta)

// Vänster sektion: hyllplan jämnt fördelade mellan skåpet och snedtaket vid mellanväggen.
const V_HYLLOR = 3;
const vFack = (yUnder(VB) - SKAP_Y - V_HYLLOR * T) / (V_HYLLOR + 1);
const vHyllaY = (i) => Math.round(SKAP_Y + (i + 1) * vFack + i * T);

export default {
  id: 'alternativ-2',
  namn: 'Alternativ 2 – TV-vägg med hemlig dörr',
  beskrivning:
    'Platsbyggd vägg under snedtak: hyllor till vänster, öppen TV-yta i mitten och en bokhylla till höger ' +
    'som öppnas som en hemlig dörr till korridoren. Dörren svänger runt sitt bakre hörn, rullar på hjul ' +
    'och ställer sig i ett dolt ytrum bakom en täckskiva. Skåp med luckor nedtill, öppna baktill framför elementet. ' +
    'Taklist och listar mot vägg och snedtak. Rummet är uppmätt 2026-12-06 – fönstret täcks, element och dörröppning visas genomskinliga.',

  status: {
    visualisering: 'utkast',
    ritning: 'utkast',
    kapning: 'utkast',
  },

  material: {
    mdf19: { namn: 'MDF 19 mm, målad vit', farg: '#f1eee8' },
    mdf12: { namn: 'MDF 12 mm, målad på båda sidor', farg: '#e9e4da' },
    galler: { namn: 'Ventilationsgaller (köps)', farg: '#55595e' },
    hdf3: { namn: 'HDF 3 mm, vit', farg: '#f7f6f2' },
    el: { namn: 'Eluttag (elektriker)', farg: '#8f969d' },
    stal: { namn: 'Svängbeslag (köps)', farg: '#6f757c' },
    fonster: { namn: 'Fönster (finns)', farg: '#8fc1ea', opacitet: 0.35 },
    element: { namn: 'Element (finns)', farg: '#c9cdd2', opacitet: 0.6 },
    oppning: { namn: 'Dörröppning (finns)', farg: '#5b4a3a', opacitet: 0.35 },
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

  // Det som redan finns på väggen (väggplanet ligger vid z = -BAK). Fönstret och öppningen täcks.
  rum: [
    del('fonster', 'Fönster', 'fonster', [FONSTER.x0, FONSTER.y0, -BAK - 10], [FONSTER.x1 - FONSTER.x0, FONSTER.y1 - FONSTER.y0, 10]),
    del('element', 'Element', 'element', [ELEMENT.x0, ELEMENT.y0, -BAK], [ELEMENT.x1 - ELEMENT.x0, ELEMENT.y1 - ELEMENT.y0, ELEMENT.d]),
    del('oppning', 'Dörröppning', 'oppning', [OPPNING.x0, 0, -BAK - 10], [OPPNING.x1 - OPPNING.x0, OPPNING.h, 10]),
  ],

  delar: [
    // --- Stomme: sidor och mellanväggar (slutar under toppskivorna) ---
    profilDel('sida-v', 'Sida vänster (snedkapad)', 'mdf19',
      [[VL, 0], [VL + T, 0], [VL + T, yUnder(VL + T)], [VL, yUnder(VL)]], [0, D], { notering: 'Överkant snedkapas' }),
    profilDel('mellanvagg-1', 'Mellanvägg vänster/TV (snedkapad)', 'mdf19',
      [[VB, 0], [VB + T, 0], [VB + T, yUnder(VB + T)], [VB, yUnder(VB)]], [0, D], { notering: 'Överkant snedkapas' }),
    del('mellanvagg-2', 'Mellanvägg TV/dörr', 'mdf19', [XM2, 0, 0], [T, YT, D]),
    del('sida-h', 'Sida höger (bär täckskivan)', 'mdf19', [XH, 0, 0], [T, YT, D]),
    del('passbit-h', 'Passbit mot trappräcket', 'mdf19', [XH + T, 0, D - T], [PASSBIT, YT, T],
      { notering: 'Anpassas mot trappräcket på plats. Ger plats för täckskivans gångjärn.' }),

    // --- Tak: snedskiva och toppskivor, en listbredd under taket ---
    profilDel('snedtak', 'Snedskiva under snedtaket', 'mdf19',
      [[VL, yUnder(VL)], [XS, YT], [XS, yTak(XS)], [VL, yTak(VL)]], [0, D], { notering: 'Ändarna kapas lodrätt' }),
    del('topp-1', 'Toppskiva', 'mdf19', [XS, YT, 0], [XM2 + SKARV - XS, T, D]),
    del('topp-2', 'Toppskiva (bär dörrens övre svängtapp)', 'mdf19', [XM2 + SKARV, YT, 0], [XH + T - XM2 - SKARV, T, D],
      { notering: 'Övre svängtapp för dörren fästs här. Förankras i taket.' }),

    // --- Listar i framkant: taklist, snedlist och vägglist (inskrivna mot tak/vägg på plats) ---
    profilDel('taklist', 'Taklist', 'mdf19', [[TAK_X, H], [B, H], [B, YT], [XS, YT]], [D, T],
      { notering: 'Skrivs in mot taket. Vänster ände geras mot snedlisten. Skarvas om längre än skivan.' }),
    profilDel('snedlist', 'Snedlist', 'mdf19', [[0, KNA], [TAK_X, H], [XS, YT], [0, yUnder(0)]], [D, T],
      { notering: 'Skrivs in mot snedtaket. Geras mot taklisten.' }),
    profilDel('vagglist-v', 'Vägglist mot knäväggen', 'mdf19',
      [[0, SKAP_Y], [VL, SKAP_Y], [VL, yUnder(VL)], [0, yUnder(0)]], [D, T],
      { notering: 'Skrivs in mot väggen. Överkant geras mot snedlisten.' }),

    // --- Vänster sektion: skåp + hyllor ---
    del('v-botten', 'Skåpbotten', 'mdf19', [VL + T, SOCKEL, 0], [VB - VL - T, T, D]),
    del('v-skaptopp', 'Skåptopp', 'mdf19', [VL + T, SKAP_Y - T, 0], [VB - VL - T, T, D]),
    del('v-sockel', 'Sockellist', 'mdf19', [VL + T, 0, D - SOCKEL_IN - T], [VB - VL - T, SOCKEL, T]),
    ...Array.from({ length: V_HYLLOR }, (_, i) => hyllplan(`v-hylla-${i + 1}`, 'Hyllplan vänster', vHyllaY(i), VL + T, VB)),

    // --- TV-sektion: skåp med tre luckor, öppna baktill framför elementet, bänk ovanför ---
    del('tv-botten', 'Skåpbotten TV', 'mdf19', [VB + T, SOCKEL, ZE], [XM2 - VB - T, T, D - ZE],
      { notering: 'Slutar framför elementet. Urtag för elementets rör vid högra änden.' }),
    del('tv-skaptopp', 'TV-bänk (skåptopp)', 'mdf19', [VB + T, SKAP_Y - T, 0], [XM2 - VB - T, T, D],
      { notering: `Luftspalt ${SLITS} mm längs bakkanten ovanför elementet, galler i spalten. Kabelhål Ø60. ` +
        'Skruvas underifrån så att den kan lyftas av (elementet).' }),
    del('tv-sockel', 'Sockellist', 'mdf19', [VB + T, 0, D - SOCKEL_IN - T], [XM2 - VB - T, SOCKEL, T],
      { notering: 'Urtag för ventilationsgaller framför elementet' }),
    del('tv-galler-sockel', 'Galler i sockeln (luftintag)', 'galler',
      [ELEMENT.x0, 15, D - SOCKEL_IN], [ELEMENT.x1 - ELEMENT.x0, SOCKEL - 30, 2], { kapas: false }),
    del('tv-galler-bank', 'Galler i bänkens luftspalt (luftutsläpp)', 'galler',
      [ELEMENT.x0 - 20, SKAP_Y, DB], [ELEMENT.x1 - ELEMENT.x0 + 40, 2, SLITS], { kapas: false }),
    ...[1, 2].map((i) => del(`tv-skapvagg-${i}`, 'Skåpvägg (grund, slutar framför elementet)', 'mdf19',
      [tvVaggX(i), SOCKEL + T, ZE], [T, SKAP_Y - SOCKEL - 2 * T, D - ZE])),
    ...TV_SKAP.map(([x0, x1], i) => del(`tv-hylla-${i + 1}`, 'Hyllplan TV-skåp (grunt)', 'mdf19',
      [x0, TV_HYLLA_Y, ZE], [x1 - x0, T, D - 20 - ZE])),
    del('eluttag', 'Eluttag bakom TV', 'el', [(VB + T + XM2) / 2 - 40, SKAP_Y + 150, DB], [80, 80, 15], { kapas: false }),

    // --- Bakstycken ---
    profilDel('bak-v', 'Bakstycke vänster (snedkapat)', 'hdf3',
      [[VL, 0], [VB + SKARV, 0], [VB + SKARV, yTak(VB + SKARV)], [VL, yTak(VL)]], [-BAK, BAK]),
    // Över TV:n: insatt skiva som täcker fönstret. Under bänken ingen baksida (elementet).
    profilDel('tv-bak', 'Skiva över fönstret (bakom TV)', 'mdf12',
      [[VB + T, SKAP_Y], [XM2, SKAP_Y], [XM2, YT], [XS, YT], [VB + T, yUnder(VB + T)]], [0, DB],
      { notering: 'Insatt, skruvas (inte lim) så att fönstret går att nå. Syns genom fönstret från andra sidan. Urtag för eluttag.' }),
    del('bak-ytrum', 'Bakstycke ytrum', 'hdf3', [XD1, 0, -BAK], [XH + T - XD1, YT + T, BAK],
      { notering: 'Vänsterkant ska ligga utanför dörröppningen' }),

    // --- Ytrummet: tomt ner till golvet, döljs av en täckskiva från golv till tak ---
    del('tackskiva', 'Täckskiva ytrum (golv–taklist)', 'mdf19', [TACK_X0, DORR_GOLV, D], [XH + T - TACK_X0, YT - FOG - DORR_GOLV, T],
      { rorlig: 'tackskiva', notering: `${GANGJARN_N} dolda gångjärn mot högra sidan, tryck-öppna-beslag, inget handtag` }),
    // Dolda gångjärn (kopphängsel) på högra sidans insida – syns inte när täckskivan är stängd.
    ...Array.from({ length: GANGJARN_N }, (_, i) => del(`tack-gangjarn-${i + 1}`, 'Dolt gångjärn', 'stal',
      [XH - 25, Math.round(150 + i * (YT - 400) / (GANGJARN_N - 1)), D - 50], [25, 50, 50], { kapas: false })),
    del('tack-tryckoppna', 'Tryck-öppna-beslag', 'stal', [XD1 + 2 * FOG, 1100, D - 40], [25, 40, 40], { kapas: false }),

    // --- Luckor (påliggande) ---
    del('lucka-v', 'Lucka', 'mdf19', [1, LUCKA_Y, D], [TV_X0 - FOG - 1, LUCKA_H, T], { rorlig: 'lucka-v' }),
    ...[0, 1, 2].map((i) => del(`lucka-tv${i + 1}`, 'Lucka', 'mdf19', [tvLuckaX(i), LUCKA_Y, D], [TV_LB, LUCKA_H, T],
      { rorlig: `lucka-tv${i + 1}` })),

    // --- Hemliga dörren: en egen bokhylla som svänger runt bakre högra hörnet, hjul i vänster ände ---
    del('dorr-tapp-nere', 'Svängtapp nere (golv)', 'stal', [XD1 - 30, 0, 0], [30, DORR_GOLV, 30], { ...dorr, kapas: false }),
    del('dorr-tapp-uppe', 'Svängtapp uppe (i toppskivan)', 'stal', [XD1 - 30, DY1, 0], [30, FOG, 30], { ...dorr, kapas: false }),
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
      beskrivning: 'Sida, mellanvägg och hyllplan kapas snett mot snedtaket. Det översta hyllplanet blir fast. ' +
        `Snedlisten (${LIST} mm) och vägglisten (${VL} mm) skrivs in mot snedtaket och knäväggen.`,
      vy: 'fram',
      delar: ['sida-v', 'mellanvagg-1', 'snedtak', 'snedlist', 'vagglist-v', 'v-botten', 'v-skaptopp', 'v-sockel',
        'v-hylla-1', 'v-hylla-2', 'v-hylla-3'],
    },
    {
      titel: 'Hemliga dörren framifrån',
      beskrivning: 'Dörren är en egen stomme med svängtapp i bakre högra hörnet (golv och toppskiva) och hjul ' +
        `under vänster ände. Den går upp till taklisten med ${FOG} mm fog och svänger in under den. ` +
        `Till höger ytrummet bakom täckskivan. 10 mm luft mot golvet. ` +
        `Streckat: dörröppningen ${OPPNING.x1 - OPPNING.x0} × ${OPPNING.h} mm. Dörren täcker den med ` +
        `${OPPNING.x0 - XD0} mm till vänster och ${FAST_BAKOM} mm till höger.`,
      vy: 'fram',
      rum: true,
      delar: ['mellanvagg-2', 'sida-h', 'passbit-h', 'topp-2', 'tackskiva', 'dorr-sida-v', 'dorr-sida-h', 'dorr-topp', 'dorr-botten',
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
      beskrivning: 'Streckat: elementet. Skåpen saknar baksida, så elementet nås genom att öppna luckorna.',
      vy: 'fram',
      rum: true,
      delar: ['mellanvagg-1', 'mellanvagg-2', 'tv-botten', 'tv-skaptopp', 'tv-sockel', 'tv-galler-sockel',
        'tv-skapvagg-1', 'tv-skapvagg-2', 'tv-hylla-1', 'tv-hylla-2', 'tv-hylla-3'],
    },
    {
      titel: 'Elementet i TV-skåpet, genomskärning från sidan',
      beskrivning: 'Luften tas in genom gallret i sockeln och under luckorna, värms av elementet och går ut genom ' +
        `spalten (${SLITS} mm) längs bänkens bakkant, bakom TV:n. Skåpväggar och hyllplan slutar ${ELEMENT_LUFT} mm ` +
        `framför elementet. Elementets djup (${ELEMENT.d} mm) är antaget – mät.`,
      vy: 'sida',
      rum: true,
      friaMatt: false,
      delar: ['tv-botten', 'tv-skaptopp', 'tv-sockel', 'tv-galler-sockel', 'tv-galler-bank', 'tv-skapvagg-1',
        'tv-hylla-2', 'lucka-tv2', 'tv-bak'],
    },
  ],
};
