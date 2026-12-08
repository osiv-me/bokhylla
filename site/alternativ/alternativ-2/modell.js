// Alternativ 2 – det aktiva alternativet. Utgår från alternativ 1 (version 2026-12-06,
// anpassad till uppmätt vägg). Skisslogg: docs/alternativ/alternativ-2/README.md
// Historik (skiss 01–02, tidigare beslut): docs/alternativ/alternativ-1/README.md
// Ändring 2026-12-08: vänstra luckan lika bred som dörrens luckor, vänster sektion smalare.
// Ändring 2026-12-08: limfogsskiva furu 18 mm i stället för MDF 19, bakstycken och skivan över fönstret i furu-plywood.
// Ändring 2026-12-08: vägglisten till vänster går från golv till snedtak (50 mm), luckan öppnas mot den.
// Ändring 2026-12-08: bygget slutar vid dörren. Dörrens högra sida (dubbel, 38 mm) är gaveln mot trappan.
// Till höger om dörren är väggen fri ända till trappräcket (strömbrytarna syns och nås).
// Rummet uppmätt 2026-12-06, se docs/plats.md. Fönster, element och dörröppning ligger i `rum`.
// Version 2026-12-06: taklist och listar mot vägg/snedtak, dörren till taklisten, högre TV-bänk
// med öppen baksida framför elementet, fönstret täcks.
import { del, profilDel } from '../../js/modell.js';

// --- Grundmått (mm) ---
const T = 18;          // skivtjocklek (limfogsskiva furu)
const FOG = 3;         // fog runt dörrar/luckor
const BAK = 6.5;       // bakstycke (furu-plywood 6,5 mm) bakom stommen
const DJUP = 350;      // totalt djup inkl. bakstycke och luckor
const D = DJUP - BAK - T; // stommens djup = 325,5

// --- Rummet (uppmätt 2026-12-06, docs/plats.md) ---
const B = 3405;        // väggens bredd längs golvet
const H = 2320;        // takhöjd där taket är plant
const KNA = 1440;      // höjd där snedtaket möter vänster vägg
const TAK_X = 850;     // avstånd från vänster vägg där snedtaket når plant tak
const FONSTER = { x0: 610, x1: 1630, y0: 820, y1: 2070 }; // överkant ej uppmätt (antagen = dörrens)
const ELEMENT = { x0: 790, x1: 1670, y0: 135, y1: 635, d: 100 }; // djup ej uppmätt (antaget)
const OPPNING = { x0: 2175, x1: 2935, h: 2070 };          // dörröppningen mot trappan
// Trappräcket går ut i rummet från väggens högra ände (x = B). Höjd, längd och tjocklek är antagna – mät.
const RACKE = { h: 1000, langd: 1500, b: 45 };

const SOCKEL = 80;     // sockelhöjd
const SOCKEL_IN = 40;  // sockelns indrag från stommens framkant
const SKAP_Y = 750;    // överkant skåpen nedtill (= TV-bänkens yta), elementets överkant 635 + luft
const LIST = 70;       // taklistens höjd (och snedlistens bredd vinkelrätt mot snedtaket)
const VL = 50;         // vägglist mot knäväggen, golv till snedtak: distans så att vänstra luckan kan öppnas mot väggen
const ELEMENT_LUFT = 30; // luft mellan elementets framsida och skåpväggar/hyllplan
const SLITS = 60;      // luftspalt längs TV-bänkens bakkant

const FAST_BAKOM = 20; // fast vägg mellan öppningens högerkant och svängaxeln
const OVER_V = 20;     // dörren täcker öppningen så här långt till vänster
const DORR_GOLV = 10;  // luft under hemliga dörren
const TS = 2 * T;      // dörrens högra sida = gaveln mot trappan: två skivor limmade (36 mm), plats för en list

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
const XD0 = OPPNING.x0 - OVER_V; // hemliga dörrens vänstra kant
const DORR_B = XD1 - XD0;       // hemliga dörrens bredd: bara öppningen + 20 mm på var sida
const DL_B = (DORR_B - FOG) / 2; // luckorna på hemliga dörren
// Vänster sektion: vänstra luckan börjar en fog från vägglisten och är lika bred som luckorna på
// hemliga dörren. Mellanväggen mot TV-delen placeras så att luckan slutar mitt på den − FOG/2.
const LV_X0 = VL + FOG;
const VB = LV_X0 + DL_B + FOG / 2 - T / 2;
const XM2 = XD0 - FOG - T;      // mellanvägg mellan TV-delen och dörren
const TV_INRE = XM2 - VB - T;   // TV-delens inre bredd (det som blir över)
const DORR_INRE = DORR_B - T - TS; // dörrens inre bredd (mellan sidorna)
// Öppen står dörren vinkelrätt mot väggen till höger om axeln, med hela sitt djup (stomme + luckor).
const FRITT_OPPEN = B - (XD1 + D + T); // kvar mellan öppen dörr och trappräcket
const DY1 = YT - FOG;           // överkant hemliga dörren: 3 mm under taklisten
const SKARV = 10;               // bakstyckenas skarvar ligger 10 mm in på mellanväggarna

// Luckor (påliggande) nedtill
const LUCKA_Y = SOCKEL + 1;
const LUCKA_H = SKAP_Y - 1 - LUCKA_Y;
const TV_X0 = VB + T / 2 + FOG / 2;                 // första TV-luckans vänsterkant
const TV_X1 = XM2 + T;                              // sista TV-luckans högerkant
const TV_LB = (TV_X1 - TV_X0 - 2 * FOG) / 3;        // TV-luckornas bredd
const tvLuckaX = (i) => TV_X0 + i * (TV_LB + FOG);
const tvVaggX = (i) => tvLuckaX(i) - FOG / 2 - T / 2; // skåpväggarna mellan TV-luckorna (i = 1, 2)
const TV_SKAP = [[VB + T, tvVaggX(1)], [tvVaggX(1) + T, tvVaggX(2)], [tvVaggX(2) + T, XM2]];
const TV_HYLLA_Y = Math.round((SOCKEL + T + SKAP_Y - T) / 2 - T / 2);

/** Hyllplan som kapas snett där det möter snedtaket (annars rakt). */
function hyllplan(id, namn, y, x0, x1, extra = {}) {
  const z = [0, D - 20];
  const a = xUnder(y), b = xUnder(y + T);
  if (b <= x0) return del(id, namn, 'furu18', [x0, y, 0], [x1 - x0, T, D - 20], extra);
  const punkter = a >= x0
    ? [[a, y], [x1, y], [x1, y + T], [b, y + T]]
    : [[x0, y], [x1, y], [x1, y + T], [b, y + T], [x0, yUnder(x0)]];
  return profilDel(id, namn, 'furu18', punkter, z, { notering: 'Snedkapas mot snedtaket', ...extra });
}

// Hyllplan i hemliga dörren: jämnt fördelade mellan skåpet och dörrens topp.
const DORR_HYLLOR = 4;
const dorrFack = (DY1 - T - SKAP_Y - DORR_HYLLOR * T) / (DORR_HYLLOR + 1);
const dorrHyllaY = (i) => Math.round(SKAP_Y + (i + 1) * dorrFack + i * T);

const dorr = { rorlig: 'hemlig-dorr', sprang: [450, 0, 0] }; // sprang: dörren dras ut som en egen modul i sprängskissen
const DB = 12; // dörrens bakstycke och skivan över fönstret (furu-plywood 12 mm, insatta)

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
    'och ställer sig vinkelrätt ut i rummet, bredvid trappräcket. Bygget slutar vid dörren, vars gavel vetter mot trappan. Skåp med luckor nedtill, öppna baktill framför elementet. ' +
    'Taklist och listar mot vägg och snedtak. Rummet är uppmätt 2026-12-06 – fönstret täcks, element och dörröppning visas genomskinliga.',

  status: {
    visualisering: 'utkast',
    ritning: 'utkast',
    kapning: 'utkast',
  },

  material: {
    furu18: { namn: 'Limfogsskiva furu 18 mm (t.ex. Biltema, Bauhaus)', farg: '#e2c596' },
    ply12: { namn: 'Furu-plywood 12 mm', farg: '#d9bb8a' },
    galler: { namn: 'Ventilationsgaller (köps)', farg: '#55595e' },
    ply6: { namn: 'Furu-plywood 6,5 mm', farg: '#dcc08f' },
    el: { namn: 'Eluttag (elektriker)', farg: '#8f969d' },
    stal: { namn: 'Svängbeslag (köps)', farg: '#6f757c' },
    fonster: { namn: 'Fönster (finns)', farg: '#8fc1ea', opacitet: 0.35 },
    element: { namn: 'Element (finns)', farg: '#c9cdd2', opacitet: 0.6 },
    oppning: { namn: 'Dörröppning (finns)', farg: '#5b4a3a', opacitet: 0.35 },
    racke: { namn: 'Trappräcke (finns)', farg: '#b98a5a', opacitet: 0.9 },
    spjalor: { namn: 'Trappräckets spjälor (finns)', farg: '#ffffff', opacitet: 0.45 },
    hjul: { namn: 'Hjul (köps)', farg: '#3c3f44' },
  },

  rorliga: [
    // Dörren svänger runt sitt bakre högra hörn; vänstra änden går ut i rummet på hjul.
    { id: 'hemlig-dorr', namn: 'Hemlig dörr', typ: 'gangjarn', axel: 'y', pivot: [XD1, 0, 0], vinkel: 90 },
    { id: 'lucka-v', namn: 'Lucka vänster', typ: 'gangjarn', axel: 'y', pivot: [LV_X0, 0, D + T], vinkel: -95 },
    // TV-lucka 1 och 2 har gångjärnen på samma skåpvägg: 90° så att de inte går i varandra öppna samtidigt.
    { id: 'lucka-tv1', namn: 'TV-lucka 1', typ: 'gangjarn', axel: 'y', pivot: [tvLuckaX(0) + TV_LB, 0, D + T], vinkel: 90 }, // högerhängd
    { id: 'lucka-tv2', namn: 'TV-lucka 2', typ: 'gangjarn', axel: 'y', pivot: [tvLuckaX(1), 0, D + T], vinkel: -90 },
    { id: 'lucka-tv3', namn: 'TV-lucka 3', typ: 'gangjarn', axel: 'y', pivot: [TV_X1, 0, D + T], vinkel: 100 },
  ],

  // Väggen som den är uppmätt (framifrån): kontur för ritningen "Väggen som den är".
  vagg: {
    kontur: [[0, 0], [B, 0], [B, H], [TAK_X, H], [0, KNA]],
    beskrivning: 'Uppmätt 2026-12-06 (docs/plats.md). Vänster: knävägg och snedtak. Höger: trappräcke. ' +
      `Taket mätte ${TAK_X} + 2530 = ${TAK_X + 2530} mm mot ${B} mm vid golvet – kontrollera. ` +
      'Fönstrets överkant, elementets djup och trappräcket är inte uppmätta. Strömbrytare och eluttag är inte inlagda.',
  },

  // Det som redan finns på väggen (väggplanet ligger vid z = -BAK). Fönstret och öppningen täcks.
  rum: [
    del('fonster', 'Fönster (överkant antagen)', 'fonster', [FONSTER.x0, FONSTER.y0, -BAK - 10], [FONSTER.x1 - FONSTER.x0, FONSTER.y1 - FONSTER.y0, 10]),
    del('element', 'Element', 'element', [ELEMENT.x0, ELEMENT.y0, -BAK], [ELEMENT.x1 - ELEMENT.x0, ELEMENT.y1 - ELEMENT.y0, ELEMENT.d]),
    del('oppning', 'Dörröppning', 'oppning', [OPPNING.x0, 0, -BAK - 10], [OPPNING.x1 - OPPNING.x0, OPPNING.h, 10]),
    // Trappräcket: ledstång överst och spjälorna som en genomskinlig skiva under (mått antagna).
    del('racke-ledstang', 'Trappräcke, ledstång (antagen)', 'racke', [B, RACKE.h - RACKE.b, -BAK], [RACKE.b, RACKE.b, RACKE.langd]),
    del('racke-spjalor', 'Trappräcke, spjälor (antagna)', 'spjalor', [B, 0, -BAK], [RACKE.b, RACKE.h - RACKE.b, RACKE.langd]),
  ],

  delar: [
    // --- Stomme: sidor och mellanväggar (slutar under toppskivorna) ---
    profilDel('sida-v', 'Sida vänster (snedkapad)', 'furu18',
      [[VL, 0], [VL + T, 0], [VL + T, yUnder(VL + T)], [VL, yUnder(VL)]], [0, D], { notering: 'Överkant snedkapas' }),
    profilDel('mellanvagg-1', 'Mellanvägg vänster/TV (snedkapad)', 'furu18',
      [[VB, 0], [VB + T, 0], [VB + T, yUnder(VB + T)], [VB, yUnder(VB)]], [0, D], { notering: 'Överkant snedkapas' }),
    del('mellanvagg-2', 'Mellanvägg TV/dörr', 'furu18', [XM2, 0, 0], [T, YT, D]),

    // --- Tak: snedskiva och toppskivor, en listbredd under taket ---
    profilDel('snedtak', 'Snedskiva under snedtaket', 'furu18',
      [[VL, yUnder(VL)], [XS, YT], [XS, yTak(XS)], [VL, yTak(VL)]], [0, D], { notering: 'Ändarna kapas lodrätt' }),
    del('topp-1', 'Toppskiva', 'furu18', [XS, YT, 0], [XM2 + SKARV - XS, T, D]),
    del('topp-2', 'Toppskiva över dörren (bär övre svängtappen)', 'furu18', [XM2 + SKARV, YT, 0], [XD1 - XM2 - SKARV, T, D],
      { notering: 'Övre svängtapp fästs här. Ingen sida under högra änden – skruvas i takbjälkar/reglar.' }),

    // --- Listar i framkant: taklist, snedlist och vägglist (inskrivna mot tak/vägg på plats) ---
    profilDel('taklist', 'Taklist', 'furu18', [[TAK_X, H], [XD1, H], [XD1, YT], [XS, YT]], [D, T],
      { notering: 'Skrivs in mot taket. Vänster ände geras mot snedlisten, höger ände kant i kant med dörrens gavel.' }),
    profilDel('snedlist', 'Snedlist', 'furu18', [[0, KNA], [TAK_X, H], [XS, YT], [0, yUnder(0)]], [D, T],
      { notering: 'Skrivs in mot snedtaket. Geras mot taklisten.' }),
    profilDel('vagglist-v', 'Vägglist mot knäväggen', 'furu18',
      [[0, 0], [VL, 0], [VL, yUnder(VL)], [0, yUnder(0)]], [D, T],
      { notering: 'Från golvet till snedlisten, skrivs in mot väggen. Ger distans så att vänstra luckan ' +
        'kan öppnas mot väggen. Överkant geras mot snedlisten.' }),

    // --- Vänster sektion: skåp + hyllor ---
    del('v-botten', 'Skåpbotten', 'furu18', [VL + T, SOCKEL, 0], [VB - VL - T, T, D]),
    del('v-skaptopp', 'Skåptopp', 'furu18', [VL + T, SKAP_Y - T, 0], [VB - VL - T, T, D]),
    del('v-sockel', 'Sockellist', 'furu18', [VL + T, 0, D - SOCKEL_IN - T], [VB - VL - T, SOCKEL, T]),
    ...Array.from({ length: V_HYLLOR }, (_, i) => hyllplan(`v-hylla-${i + 1}`, 'Hyllplan vänster', vHyllaY(i), VL + T, VB)),

    // --- TV-sektion: skåp med tre luckor, öppna baktill framför elementet, bänk ovanför ---
    del('tv-botten', 'Skåpbotten TV', 'furu18', [VB + T, SOCKEL, ZE], [XM2 - VB - T, T, D - ZE],
      { notering: 'Slutar framför elementet. Urtag för elementets rör vid högra änden.' }),
    del('tv-skaptopp', 'TV-bänk (skåptopp)', 'furu18', [VB + T, SKAP_Y - T, 0], [XM2 - VB - T, T, D],
      { notering: `Luftspalt ${SLITS} mm längs bakkanten ovanför elementet, galler i spalten. Kabelhål Ø60. ` +
        'Skruvas underifrån så att den kan lyftas av (elementet).' }),
    del('tv-sockel', 'Sockellist', 'furu18', [VB + T, 0, D - SOCKEL_IN - T], [XM2 - VB - T, SOCKEL, T],
      { notering: 'Urtag för ventilationsgaller framför elementet' }),
    del('tv-galler-sockel', 'Galler i sockeln (luftintag)', 'galler',
      [ELEMENT.x0, 15, D - SOCKEL_IN], [ELEMENT.x1 - ELEMENT.x0, SOCKEL - 30, 2], { kapas: false }),
    del('tv-galler-bank', 'Galler i bänkens luftspalt (luftutsläpp)', 'galler',
      [ELEMENT.x0 - 20, SKAP_Y, DB], [ELEMENT.x1 - ELEMENT.x0 + 40, 2, SLITS], { kapas: false }),
    ...[1, 2].map((i) => del(`tv-skapvagg-${i}`, 'Skåpvägg (grund, slutar framför elementet)', 'furu18',
      [tvVaggX(i), SOCKEL + T, ZE], [T, SKAP_Y - SOCKEL - 2 * T, D - ZE])),
    ...TV_SKAP.map(([x0, x1], i) => del(`tv-hylla-${i + 1}`, 'Hyllplan TV-skåp (grunt)', 'furu18',
      [x0, TV_HYLLA_Y, ZE], [x1 - x0, T, D - 20 - ZE])),
    del('eluttag', 'Eluttag bakom TV', 'el', [(VB + T + XM2) / 2 - 40, SKAP_Y + 150, DB], [80, 80, 15], { kapas: false }),

    // --- Bakstycken ---
    profilDel('bak-v', 'Bakstycke vänster (snedkapat)', 'ply6',
      [[VL, 0], [VB + SKARV, 0], [VB + SKARV, yTak(VB + SKARV)], [VL, yTak(VL)]], [-BAK, BAK]),
    // Över TV:n: insatt skiva som täcker fönstret. Under bänken ingen baksida (elementet).
    profilDel('tv-bak', 'Skiva över fönstret (bakom TV)', 'ply12',
      [[VB + T, SKAP_Y], [XM2, SKAP_Y], [XM2, YT], [XS, YT], [VB + T, yUnder(VB + T)]], [0, DB],
      { notering: 'Insatt, skruvas (inte lim) så att fönstret går att nå. Syns genom fönstret från andra sidan. Urtag för eluttag. Bredare än en plywoodskiva (1220): lodrät skarv bakom TV:n.' }),
    // --- Luckor (påliggande) ---
    del('lucka-v', 'Lucka', 'furu18', [LV_X0, LUCKA_Y, D], [DL_B, LUCKA_H, T], { rorlig: 'lucka-v', notering: 'Gångjärn mot väggen' }),
    ...[0, 1, 2].map((i) => del(`lucka-tv${i + 1}`, 'Lucka', 'furu18', [tvLuckaX(i), LUCKA_Y, D], [TV_LB, LUCKA_H, T],
      { rorlig: `lucka-tv${i + 1}` })),

    // --- Hemliga dörren: en egen bokhylla som svänger runt bakre högra hörnet, hjul i vänster ände ---
    del('dorr-tapp-nere', 'Svängtapp nere (golv)', 'stal', [XD1 - 30, 0, 0], [30, DORR_GOLV, 30], { ...dorr, kapas: false }),
    del('dorr-tapp-uppe', 'Svängtapp uppe (i toppskivan)', 'stal', [XD1 - 30, DY1, 0], [30, FOG, 30], { ...dorr, kapas: false }),
    del('dorr-hjul-bak', 'Hjul (bak)', 'hjul', [XD0 + T + 10, 0, 40], [60, SOCKEL, 60], { ...dorr, kapas: false }),
    del('dorr-hjul-fram', 'Hjul (fram)', 'hjul', [XD0 + T + 10, 0, D - SOCKEL_IN - T - 80], [60, SOCKEL, 60], { ...dorr, kapas: false }),
    del('dorr-sida-v', 'Dörr: sida', 'furu18', [XD0, DORR_GOLV, 0], [T, DY1 - DORR_GOLV, D], dorr),
    del('dorr-sida-h', 'Dörr: gavel mot trappan, inre skiva', 'furu18', [XD1 - TS, DORR_GOLV, 0], [T, DY1 - DORR_GOLV, D],
      { ...dorr, notering: `Limmas mot yttre skivan till ${TS} mm` }),
    del('dorr-sida-h-yttre', 'Dörr: gavel mot trappan, yttre skiva', 'furu18', [XD1 - T, DORR_GOLV, 0], [T, DY1 - DORR_GOLV, D],
      { ...dorr, notering: `Limmas mot inre skivan till ${TS} mm. Syns från trappan.` }),
    // List på gavelns framkant, i samma plan som luckorna, från skåpen upp till dörrens topp (följer med dörren).
    del('dorr-gavellist', 'Dörr: list på gavelns framkant', 'furu18', [XD1 - TS, SKAP_Y, D], [TS, DY1 - SKAP_Y, T],
      { ...dorr, notering: `Täcker gavelns framkant (${TS} mm), som vägglisten till vänster` }),
    del('dorr-topp', 'Dörr: topp', 'furu18', [XD0 + T, DY1 - T, DB], [DORR_INRE, T, D - DB], dorr),
    del('dorr-botten', 'Dörr: botten', 'furu18', [XD0 + T, SOCKEL, DB], [DORR_INRE, T, D - DB], dorr),
    del('dorr-skaptopp', 'Dörr: skåptopp', 'furu18', [XD0 + T, SKAP_Y - T, DB], [DORR_INRE, T, D - DB], dorr),
    del('dorr-sockel', 'Dörr: sockellist', 'furu18', [XD0 + T, DORR_GOLV, D - SOCKEL_IN - T], [DORR_INRE, SOCKEL - DORR_GOLV, T], dorr),
    ...Array.from({ length: DORR_HYLLOR }, (_, i) =>
      del(`dorr-hylla-${i + 1}`, 'Dörr: hyllplan (fast)', 'furu18', [XD0 + T, dorrHyllaY(i), DB], [DORR_INRE, T, D - DB], dorr)),
    del('dorr-bak', 'Dörr: bakstycke', 'ply12', [XD0 + T, DORR_GOLV, 0], [DORR_INRE, DY1 - DORR_GOLV, DB],
      { ...dorr, notering: 'Insatt mellan sidorna, syns från korridoren' }),
    del('dorr-lucka-v', 'Dörr: lucka', 'furu18', [XD0, LUCKA_Y, D], [DL_B, LUCKA_H, T], dorr),
    del('dorr-lucka-h', 'Dörr: lucka', 'furu18', [XD0 + DL_B + FOG, LUCKA_Y, D], [DL_B, LUCKA_H, T], dorr),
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
        `Gaveln mot trappan är ${TS} mm. 10 mm luft mot golvet. ` +
        `Streckat: dörröppningen ${OPPNING.x1 - OPPNING.x0} × ${OPPNING.h} mm. Dörren täcker den med ` +
        `${OPPNING.x0 - XD0} mm till vänster och ${FAST_BAKOM} mm till höger.`,
      vy: 'fram',
      rum: true,
      delar: ['mellanvagg-2', 'topp-2', 'dorr-sida-v', 'dorr-sida-h', 'dorr-sida-h-yttre', 'dorr-gavellist', 'dorr-topp', 'dorr-botten',
        'dorr-skaptopp', 'dorr-sockel', 'dorr-hylla-1', 'dorr-hylla-2', 'dorr-hylla-3', 'dorr-hylla-4',
        'dorr-lucka-v', 'dorr-lucka-h'],
    },
    {
      titel: 'Hemliga dörren ovanifrån',
      beskrivning: `Dörren svänger 90° runt sitt bakre högra hörn och står då vinkelrätt ut i rummet (${DORR_B} mm), med gaveln mot väggen. ` +
        `Gaveln mot trappan är ${TS} mm (två skivor) med en list på framkanten. Öppen tar dörren ${D + T} mm av väggen till höger om axeln, ` +
        `och det blir ${Math.round(FRITT_OPPEN)} mm kvar till trappräcket.`,
      vy: 'ovan',
      friaMatt: false,
      delar: ['mellanvagg-2', 'dorr-tapp-nere', 'dorr-hjul-bak', 'dorr-hjul-fram', 'dorr-sida-v', 'dorr-sida-h', 'dorr-sida-h-yttre', 'dorr-gavellist', 'dorr-skaptopp', 'dorr-bak',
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
