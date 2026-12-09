// Alternativ 3 – det aktiva alternativet. Kopia av alternativ 2 (version 2026-12-08) utan den hemliga
// dörren: bygget slutar där dörren började, och dörröppningen till trappan lämnas fri.
// Skisslogg: docs/alternativ/alternativ-3/README.md
// Historik: docs/alternativ/alternativ-2/README.md och docs/alternativ/alternativ-1/README.md
// Rummet uppmätt 2026-12-06, se docs/plats.md. Fönster, element och dörröppning ligger i `rum`.
import { del, profilDel } from '../../js/modell.js';

// --- Grundmått (mm) ---
const T = 18;          // skivtjocklek (limfogsskiva furu)
const FOG = 3;         // fog runt luckor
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
// Innerdörr i öppningen, bara för att se hur det ser ut (3D). Karm och blad är antagna, inte uppmätta.
const KARM = 20;       // karmens bredd i öppningen
const KARM_DJUP = 70;  // karmens djup in i väggen
const DBLAD = 40;      // dörrbladets tjocklek

const SOCKEL = 80;     // sockelhöjd
const SOCKEL_IN = 40;  // sockelns indrag från stommens framkant
const SKAP_Y = 750;    // överkant skåpen nedtill (= TV-bänkens yta), elementets överkant 635 + luft
const LIST = 70;       // taklistens höjd (och snedlistens bredd vinkelrätt mot snedtaket)
const VL = 50;         // vägglist mot knäväggen, golv till snedtak: distans så att vänstra luckan kan öppnas mot väggen
const ELEMENT_LUFT = 30; // luft mellan elementets framsida och skåpväggar/hyllplan
const SLITS = 60;      // luftspalt längs TV-bänkens bakkant

// Bygget slutar där hemliga dörren började i alternativ 2 (20 mm till vänster om öppningen),
// minus fogen. Då blir TV-delen och vänster sektion exakt som i alternativ 2.
const DORR_START = OPPNING.x0 - 20;   // hemliga dörrens vänstra kant i alternativ 2
const LV_B = 398.5;    // vänstra luckans bredd, samma som i alternativ 2 (där lika bred som dörrens luckor)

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

// Vänster sektion: vänstra luckan börjar en fog från vägglisten. Mellanväggen mot TV-delen placeras
// så att luckan slutar mitt på den − FOG/2.
const LV_X0 = VL + FOG;
const VB = LV_X0 + LV_B + FOG / 2 - T / 2;
const XH = DORR_START - FOG - T;  // högra gaveln (var mellanväggen mot dörren i alternativ 2)
const XSLUT = XH + T;             // byggets högra kant
const TILL_OPPNING = OPPNING.x0 - XSLUT; // fritt mellan gaveln och dörröppningen
const TV_INRE = XH - VB - T;      // TV-delens inre bredd

// Luckor (påliggande) nedtill
const LUCKA_Y = SOCKEL + 1;
const LUCKA_H = SKAP_Y - 1 - LUCKA_Y;
const TV_X0 = VB + T / 2 + FOG / 2;                 // första TV-luckans vänsterkant
const HL = 50;         // list på högra gavelns framkant, golv till taklist (som vägglisten till vänster)
const TV_X1 = XSLUT - HL - FOG;                     // sista TV-luckans högerkant: en fog från högerlisten
const TV_LB = (TV_X1 - TV_X0 - 2 * FOG) / 3;        // TV-luckornas bredd
const tvLuckaX = (i) => TV_X0 + i * (TV_LB + FOG);
const tvVaggX = (i) => tvLuckaX(i) - FOG / 2 - T / 2; // skåpväggarna mellan TV-luckorna (i = 1, 2)
// Innanför gaveln sitter en skåpvägg som distans, så att TV-lucka 3:s gångjärn når (luckan slutar innanför listen).
const XK = XH - T;     // distansväggen innanför gaveln
const TV_SKAP = [[VB + T, tvVaggX(1)], [tvVaggX(1) + T, tvVaggX(2)], [tvVaggX(2) + T, XK]];
const TV_HYLLA_Y = Math.round((SOCKEL + T + SKAP_Y - T) / 2 - T / 2);
const SKARV = 10;               // bakstyckenas skarvar ligger 10 mm in på mellanväggarna
const DB = 12;                  // skivan över fönstret (furu-plywood 12 mm, insatt)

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

// Vänster sektion: hyllplan jämnt fördelade mellan skåpet och snedtaket vid mellanväggen.
const V_HYLLOR = 3;
const vFack = (yUnder(VB) - SKAP_Y - V_HYLLOR * T) / (V_HYLLOR + 1);
const vHyllaY = (i) => Math.round(SKAP_Y + (i + 1) * vFack + i * T);

export default {
  id: 'alternativ-3',
  namn: 'Alternativ 3 – TV-vägg utan hemlig dörr',
  beskrivning:
    'Platsbyggd vägg under snedtak: hyllor till vänster och öppen TV-yta i mitten. Bygget slutar strax ' +
    'vänster om dörröppningen till trappan, som lämnas fri. Ingen hemlig dörr. Skåp med luckor nedtill, ' +
    'öppna baktill framför elementet. Taklist och listar mot vägg och snedtak. Rummet är uppmätt 2026-12-06 – ' +
    'fönstret täcks, element och dörröppning visas genomskinliga.',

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
    fonster: { namn: 'Fönster (finns)', farg: '#8fc1ea', opacitet: 0.35 },
    element: { namn: 'Element (finns)', farg: '#c9cdd2', opacitet: 0.6 },
    oppning: { namn: 'Dörröppning (finns)', farg: '#5b4a3a', opacitet: 0.35 },
    racke: { namn: 'Trappräcke (finns)', farg: '#b98a5a', opacitet: 0.9 },
    spjalor: { namn: 'Trappräckets spjälor (finns)', farg: '#ffffff', opacitet: 0.45 },
    innerdorr: { namn: 'Innerdörr, vit (illustration)', farg: '#f3f1ec' },
    karm: { namn: 'Dörrkarm (illustration)', farg: '#e6e2da' },
    trycke: { namn: 'Dörrhandtag (illustration)', farg: '#8d939a' },
  },

  rorliga: [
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

  // Det som redan finns på väggen (väggplanet ligger vid z = -BAK). Fönstret täcks, öppningen lämnas fri.
  rum: [
    del('fonster', 'Fönster (överkant antagen)', 'fonster', [FONSTER.x0, FONSTER.y0, -BAK - 10], [FONSTER.x1 - FONSTER.x0, FONSTER.y1 - FONSTER.y0, 10]),
    del('element', 'Element', 'element', [ELEMENT.x0, ELEMENT.y0, -BAK], [ELEMENT.x1 - ELEMENT.x0, ELEMENT.y1 - ELEMENT.y0, ELEMENT.d]),
    // Öppningen visas på ritningarna. I 3D står en dörr i den i stället.
    del('oppning', 'Dörröppning', 'oppning', [OPPNING.x0, 0, -BAK - 10], [OPPNING.x1 - OPPNING.x0, OPPNING.h, 10], { i3d: false }),
    // Innerdörr i öppningen (bara 3D): karm runt om, slätt vitt blad, handtag till vänster (hängd till höger).
    ...[
      ['karm-v', 'Karm vänster', [OPPNING.x0, 0], [KARM, OPPNING.h]],
      ['karm-h', 'Karm höger', [OPPNING.x1 - KARM, 0], [KARM, OPPNING.h]],
      ['karm-o', 'Karm överstycke', [OPPNING.x0 + KARM, OPPNING.h - KARM], [OPPNING.x1 - OPPNING.x0 - 2 * KARM, KARM]],
    ].map(([id, namn, [x, y], [dx, dy]]) =>
      del(id, `${namn} (illustration)`, 'karm', [x, y, -BAK - KARM_DJUP], [dx, dy, KARM_DJUP], { ritas: false })),
    del('innerdorr', 'Innerdörr (illustration)', 'innerdorr',
      [OPPNING.x0 + KARM + 2, 8, -BAK - DBLAD - 15], [OPPNING.x1 - OPPNING.x0 - 2 * KARM - 4, OPPNING.h - KARM - 10, DBLAD],
      { ritas: false }),
    del('dorr-handtag', 'Dörrhandtag (illustration)', 'trycke',
      [OPPNING.x0 + KARM + 45, 1000, -BAK - 15], [130, 18, 55], { ritas: false }),
    // Trappräcket: ledstång överst och spjälorna som en genomskinlig skiva under (mått antagna).
    del('racke-ledstang', 'Trappräcke, ledstång (antagen)', 'racke', [B, RACKE.h - RACKE.b, -BAK], [RACKE.b, RACKE.b, RACKE.langd]),
    del('racke-spjalor', 'Trappräcke, spjälor (antagna)', 'spjalor', [B, 0, -BAK], [RACKE.b, RACKE.h - RACKE.b, RACKE.langd]),
  ],

  delar: [
    // --- Stomme: sidor och mellanvägg (slutar under toppskivan) ---
    profilDel('sida-v', 'Sida vänster (snedkapad)', 'furu18',
      [[VL, 0], [VL + T, 0], [VL + T, yUnder(VL + T)], [VL, yUnder(VL)]], [0, D], { notering: 'Överkant snedkapas' }),
    profilDel('mellanvagg-1', 'Mellanvägg vänster/TV (snedkapad)', 'furu18',
      [[VB, 0], [VB + T, 0], [VB + T, yUnder(VB + T)], [VB, yUnder(VB)]], [0, D], { notering: 'Överkant snedkapas' }),
    del('sida-h', 'Gavel höger (mot dörröppningen)', 'furu18', [XH, 0, 0], [T, YT, D],
      { notering: `Synlig gavel. ${Math.round(TILL_OPPNING)} mm till dörröppningen – kontrollera mot dörrfodret.` }),

    // --- Tak: snedskiva och toppskiva, en listbredd under taket ---
    profilDel('snedtak', 'Snedskiva under snedtaket', 'furu18',
      [[VL, yUnder(VL)], [XS, YT], [XS, yTak(XS)], [VL, yTak(VL)]], [0, D], { notering: 'Ändarna kapas lodrätt' }),
    del('topp', 'Toppskiva', 'furu18', [XS, YT, 0], [XSLUT - XS, T, D],
      { notering: 'Slutar kant i kant med högra gaveln' }),

    // --- Listar i framkant: taklist, snedlist och vägglist (inskrivna mot tak/vägg på plats) ---
    profilDel('taklist', 'Taklist', 'furu18', [[TAK_X, H], [XSLUT, H], [XSLUT, YT], [XS, YT]], [D, T],
      { notering: 'Skrivs in mot taket. Vänster ände geras mot snedlisten, höger ände kant i kant med gaveln.' }),
    profilDel('snedlist', 'Snedlist', 'furu18', [[0, KNA], [TAK_X, H], [XS, YT], [0, yUnder(0)]], [D, T],
      { notering: 'Skrivs in mot snedtaket. Geras mot taklisten.' }),
    profilDel('vagglist-v', 'Vägglist mot knäväggen', 'furu18',
      [[0, 0], [VL, 0], [VL, yUnder(VL)], [0, yUnder(0)]], [D, T],
      { notering: 'Från golvet till snedlisten, skrivs in mot väggen. Ger distans så att vänstra luckan ' +
        'kan öppnas mot väggen. Överkant geras mot snedlisten.' }),
    del('list-h', 'Högerlist på gavelns framkant', 'furu18', [XSLUT - HL, 0, D], [HL, YT, T],
      { notering: `Från golvet till taklisten, kant i kant med gavelns utsida. Täcker gavelns framkant och ` +
        `${HL - T} mm in över skåpet. Ramar in bygget som vägglisten till vänster.` }),

    // --- Vänster sektion: skåp + hyllor ---
    del('v-botten', 'Skåpbotten', 'furu18', [VL + T, SOCKEL, 0], [VB - VL - T, T, D]),
    del('v-skaptopp', 'Skåptopp', 'furu18', [VL + T, SKAP_Y - T, 0], [VB - VL - T, T, D]),
    del('v-sockel', 'Sockellist', 'furu18', [VL + T, 0, D - SOCKEL_IN - T], [VB - VL - T, SOCKEL, T]),
    ...Array.from({ length: V_HYLLOR }, (_, i) => hyllplan(`v-hylla-${i + 1}`, 'Hyllplan vänster', vHyllaY(i), VL + T, VB)),

    // --- TV-sektion: skåp med tre luckor, öppna baktill framför elementet, bänk ovanför ---
    del('tv-botten', 'Skåpbotten TV', 'furu18', [VB + T, SOCKEL, ZE], [TV_INRE, T, D - ZE],
      { notering: 'Slutar framför elementet. Urtag för elementets rör vid högra änden.' }),
    del('tv-skaptopp', 'TV-bänk (skåptopp)', 'furu18', [VB + T, SKAP_Y - T, 0], [TV_INRE, T, D],
      { notering: `Luftspalt ${SLITS} mm längs bakkanten ovanför elementet, galler i spalten. Kabelhål Ø60. ` +
        'Skruvas underifrån så att den kan lyftas av (elementet).' }),
    del('tv-sockel', 'Sockellist', 'furu18', [VB + T, 0, D - SOCKEL_IN - T], [TV_INRE, SOCKEL, T],
      { notering: 'Urtag för ventilationsgaller framför elementet' }),
    del('tv-galler-sockel', 'Galler i sockeln (luftintag)', 'galler',
      [ELEMENT.x0, 15, D - SOCKEL_IN], [ELEMENT.x1 - ELEMENT.x0, SOCKEL - 30, 2], { kapas: false }),
    del('tv-galler-bank', 'Galler i bänkens luftspalt (luftutsläpp)', 'galler',
      [ELEMENT.x0 - 20, SKAP_Y, DB], [ELEMENT.x1 - ELEMENT.x0 + 40, 2, SLITS], { kapas: false }),
    ...[1, 2].map((i) => del(`tv-skapvagg-${i}`, 'Skåpvägg (grund, slutar framför elementet)', 'furu18',
      [tvVaggX(i), SOCKEL + T, ZE], [T, SKAP_Y - SOCKEL - 2 * T, D - ZE])),
    del('tv-skapvagg-3', 'Skåpvägg mot gaveln (distans för gångjärn)', 'furu18',
      [XK, SOCKEL + T, ZE], [T, SKAP_Y - SOCKEL - 2 * T, D - ZE],
      { notering: 'Skruvas mot gavelns insida. TV-lucka 3:s gångjärn fästs här, eftersom luckan slutar innanför högerlisten.' }),
    ...TV_SKAP.map(([x0, x1], i) => del(`tv-hylla-${i + 1}`, 'Hyllplan TV-skåp (grunt)', 'furu18',
      [x0, TV_HYLLA_Y, ZE], [x1 - x0, T, D - 20 - ZE])),
    del('eluttag', 'Eluttag bakom TV', 'el', [(VB + T + XH) / 2 - 40, SKAP_Y + 150, DB], [80, 80, 15], { kapas: false }),

    // --- Bakstycken ---
    profilDel('bak-v', 'Bakstycke vänster (snedkapat)', 'ply6',
      [[VL, 0], [VB + SKARV, 0], [VB + SKARV, yTak(VB + SKARV)], [VL, yTak(VL)]], [-BAK, BAK]),
    // Över TV:n: insatt skiva som täcker fönstret. Under bänken ingen baksida (elementet).
    profilDel('tv-bak', 'Skiva över fönstret (bakom TV)', 'ply12',
      [[VB + T, SKAP_Y], [XH, SKAP_Y], [XH, YT], [XS, YT], [VB + T, yUnder(VB + T)]], [0, DB],
      { notering: 'Insatt, skruvas (inte lim) så att fönstret går att nå. Syns genom fönstret från andra sidan. Urtag för eluttag. Bredare än en plywoodskiva (1220): lodrät skarv bakom TV:n.' }),

    // --- Luckor (påliggande) ---
    del('lucka-v', 'Lucka', 'furu18', [LV_X0, LUCKA_Y, D], [LV_B, LUCKA_H, T], { rorlig: 'lucka-v', notering: 'Gångjärn mot väggen' }),
    ...[0, 1, 2].map((i) => del(`lucka-tv${i + 1}`, 'Lucka', 'furu18', [tvLuckaX(i), LUCKA_Y, D], [TV_LB, LUCKA_H, T],
      { rorlig: `lucka-tv${i + 1}` })),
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
      titel: 'Högra gaveln vid dörröppningen',
      beskrivning: `Bygget slutar med en gavel ${Math.round(TILL_OPPNING)} mm vänster om dörröppningen. ` +
        `En list (${HL} mm) från golvet till taklisten täcker gavelns framkant, och TV-lucka 3 slutar ${FOG} mm före den. ` +
        'Toppskivan och taklisten slutar kant i kant med gaveln. ' +
        `Streckat: dörröppningen ${OPPNING.x1 - OPPNING.x0} × ${OPPNING.h} mm, som lämnas fri. ` +
        'Dörrfodret är inte inmätt – gaveln får inte gå in på det.',
      vy: 'fram',
      medRum: ['oppning'],
      friaMatt: false,
      delar: ['sida-h', 'list-h', 'lucka-tv3'],
    },
    {
      titel: 'Högra hörnet ovanifrån',
      beskrivning: `Listen (${HL} × ${T} mm) ligger i luckornas plan, kant i kant med gavelns utsida. ` +
        `Den går ${HL - T} mm in över skåpet. Därför sitter en skåpvägg innanför gaveln som distans: ` +
        'TV-lucka 3 är högerhängd och dess gångjärn fästs på den.',
      vy: 'ovan',
      friaMattRorliga: true,
      delar: ['sida-h', 'tv-skapvagg-3', 'list-h', 'lucka-tv3'],
    },
    {
      titel: 'TV-skåpet utan luckor',
      beskrivning: 'Streckat: elementet. Skåpen saknar baksida, så elementet nås genom att öppna luckorna.',
      vy: 'fram',
      rum: true,
      delar: ['mellanvagg-1', 'sida-h', 'tv-botten', 'tv-skaptopp', 'tv-sockel', 'tv-galler-sockel',
        'tv-skapvagg-1', 'tv-skapvagg-2', 'tv-skapvagg-3', 'tv-hylla-1', 'tv-hylla-2', 'tv-hylla-3'],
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
