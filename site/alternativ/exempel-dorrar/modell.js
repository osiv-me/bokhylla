// Arkiverat EXEMPEL (visas inte i listan): hängda dörrar med pivot/vinkel.
// Använd som mall när ett alternativ ska ha dörrar.
import { del } from '../../js/modell.js';

const T = 18;      // skivtjocklek
const B = 800;     // yttre bredd
const H = 2000;    // yttre höjd
const D = 330;     // stommens djup (utan bakstycke och dörrar)
const SOCKEL = 80;
const MELLAN = 780; // underkant mellanbotten
const FOG = 3;      // fog mellan dörrar

const dorrH = MELLAN + T - SOCKEL - 2;
const dorrB = (B - 2 - FOG) / 2;

export default {
  id: 'exempel-dorrar',
  namn: 'Exempel – smal med dörrar',
  beskrivning: 'Exempel: 80 cm bred hylla med två påliggande dörrar nedtill och två lösa hyllplan ovanför.',
  status: {
    visualisering: 'utkast',
    ritning: 'utkast',
    kapning: 'utkast',
  },
  material: {
    furu18: { namn: 'Furu limfog 18 mm', farg: '#dcb98f', textur: 'tra' },
    mdf18: { namn: 'MDF 18 mm, målad', farg: '#f2efe8' },
    hdf3: { namn: 'HDF 3 mm, vit', farg: '#f7f7f4' },
  },
  rorliga: [
    { id: 'dorr-v', namn: 'Vänster dörr', typ: 'gangjarn', axel: 'y', pivot: [1, 0, D], vinkel: -105 },
    { id: 'dorr-h', namn: 'Höger dörr', typ: 'gangjarn', axel: 'y', pivot: [B - 1, 0, D], vinkel: 105 },
  ],
  delar: [
    del('sida-v', 'Sida vänster', 'furu18', [0, 0, 0], [T, H, D]),
    del('sida-h', 'Sida höger', 'furu18', [B - T, 0, 0], [T, H, D]),
    del('topp', 'Topp', 'furu18', [T, H - T, 0], [B - 2 * T, T, D]),
    del('botten', 'Botten', 'furu18', [T, SOCKEL, 0], [B - 2 * T, T, D]),
    del('mellanbotten', 'Mellanbotten', 'furu18', [T, MELLAN, 0], [B - 2 * T, T, D]),
    del('hylla-1', 'Hyllplan (löst)', 'furu18', [T, 1180, 0], [B - 2 * T, T, D - 20]),
    del('hylla-2', 'Hyllplan (löst)', 'furu18', [T, 1580, 0], [B - 2 * T, T, D - 20]),
    del('sockel', 'Sockellist', 'furu18', [T, 0, D - 40], [B - 2 * T, SOCKEL, T]),
    del('bak', 'Bakstycke', 'hdf3', [0, 0, -3], [B, H, 3], { notering: 'Spikas/skruvas i bakkant' }),
    del('dorr-v', 'Dörr vänster', 'mdf18', [1, SOCKEL + 1, D], [dorrB, dorrH, T], { rorlig: 'dorr-v' }),
    del('dorr-h', 'Dörr höger', 'mdf18', [1 + dorrB + FOG, SOCKEL + 1, D], [dorrB, dorrH, T], { rorlig: 'dorr-h' }),
  ],
  // Detaljritningar. Antingen en genererad vy av ett urval delar,
  // eller en egen bild: { titel, bild: 'alternativ/a/detalj.svg', beskrivning }.
  detaljer: [
    {
      titel: 'Sockel och botten (från sidan)',
      beskrivning: 'Sockellisten sitter 22 mm indragen från framkant sida.',
      vy: 'sida',
      delar: ['sida-h', 'botten', 'sockel', 'dorr-h'],
    },
    {
      titel: 'Stomme utan dörrar och hyllplan',
      vy: 'fram',
      delar: ['sida-v', 'sida-h', 'topp', 'botten', 'mellanbotten', 'sockel'],
    },
  ],
};
