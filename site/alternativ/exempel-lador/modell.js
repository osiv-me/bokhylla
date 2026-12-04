// Arkiverat EXEMPEL (visas inte i listan): mittvägg och lådor, se funktionen lada().
// Använd som mall när ett alternativ ska ha lådor.
import { del } from '../../js/modell.js';

const T = 18;
const B = 1200;
const H = 1800;
const D = 380;
const SOCKEL = 80;
const MITT = (B - T) / 2; // vänsterkant mittvägg
const LADA_H = 220;       // lådfrontens höjd

/** En låda: front + enkel lådlåda, allt i samma rörliga grupp. */
function lada(id, x0, x1, y) {
  const fb = x1 - x0 - 4;            // frontens bredd
  const lb = x1 - x0 - 26;           // lådlådans yttre bredd (13 mm skena/sida)
  const ld = D - 40;                 // lådlådans djup
  const lh = LADA_H - 60;
  const lx = x0 + 13;
  const lz = D - ld;
  const r = { rorlig: id };
  return [
    del(`${id}-front`, 'Lådfront', 'mdf18', [x0 + 2, y + 2, D], [fb, LADA_H - 4, T], r),
    del(`${id}-sida-v`, 'Lådsida', 'bjork12', [lx, y + 20, lz], [12, lh, ld], r),
    del(`${id}-sida-h`, 'Lådsida', 'bjork12', [lx + lb - 12, y + 20, lz], [12, lh, ld], r),
    del(`${id}-bak`, 'Lådbak', 'bjork12', [lx + 12, y + 20, lz], [lb - 24, lh, 12], r),
    del(`${id}-fram`, 'Lådfram (inre)', 'bjork12', [lx + 12, y + 20, D - 12], [lb - 24, lh, 12], r),
    del(`${id}-botten`, 'Lådbotten', 'hdf3', [lx + 12, y + 20, lz + 12], [lb - 24, 3, ld - 24], r),
  ];
}

export default {
  id: 'exempel-lador',
  namn: 'Exempel – bred med lådor',
  beskrivning: 'Exempel: 120 cm bred hylla med mittvägg och två lådor nedtill. Ritning och kapningslista är inte gjorda än.',
  status: {
    visualisering: 'utkast',
    ritning: 'ej-klar',
    kapning: 'ej-klar',
  },
  material: {
    ek18: { namn: 'Ekfaner 18 mm', farg: '#c9a27a', textur: 'tra' },
    mdf18: { namn: 'MDF 18 mm, målad grön', farg: '#7f9a86' },
    bjork12: { namn: 'Björkplywood 12 mm', farg: '#e3cfa8', textur: 'tra' },
    hdf3: { namn: 'HDF 3 mm', farg: '#f2f0ea' },
  },
  rorliga: [
    { id: 'lada-v', namn: 'Vänster låda', typ: 'lada', riktning: [0, 0, 1], stracka: 280 },
    { id: 'lada-h', namn: 'Höger låda', typ: 'lada', riktning: [0, 0, 1], stracka: 280 },
  ],
  delar: [
    del('sida-v', 'Sida vänster', 'ek18', [0, 0, 0], [T, H, D]),
    del('sida-h', 'Sida höger', 'ek18', [B - T, 0, 0], [T, H, D]),
    del('topp', 'Topp', 'ek18', [T, H - T, 0], [B - 2 * T, T, D]),
    del('botten', 'Botten', 'ek18', [T, SOCKEL, 0], [B - 2 * T, T, D]),
    del('mittvagg', 'Mittvägg', 'ek18', [MITT, SOCKEL + T, 0], [T, H - SOCKEL - 2 * T, D]),
    del('lada-hylla-v', 'Hyllplan över låda', 'ek18', [T, SOCKEL + T + LADA_H, 0], [MITT - T, T, D]),
    del('lada-hylla-h', 'Hyllplan över låda', 'ek18', [MITT + T, SOCKEL + T + LADA_H, 0], [B - T - MITT - T, T, D]),
    del('hylla-v1', 'Hyllplan', 'ek18', [T, 900, 0], [MITT - T, T, D - 20]),
    del('hylla-h1', 'Hyllplan', 'ek18', [MITT + T, 900, 0], [B - T - MITT - T, T, D - 20]),
    del('hylla-v2', 'Hyllplan', 'ek18', [T, 1340, 0], [MITT - T, T, D - 20]),
    del('hylla-h2', 'Hyllplan', 'ek18', [MITT + T, 1340, 0], [B - T - MITT - T, T, D - 20]),
    del('sockel', 'Sockellist', 'ek18', [T, 0, D - 40], [B - 2 * T, SOCKEL, T]),
    del('bak', 'Bakstycke', 'hdf3', [0, 0, -3], [B, H, 3]),
    ...lada('lada-v', T, MITT, SOCKEL + T),
    ...lada('lada-h', MITT + T, B - T, SOCKEL + T),
  ],
  detaljer: [],
};
