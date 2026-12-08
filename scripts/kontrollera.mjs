// Snabb kontroll av alla modeller utan webbläsare: node scripts/kontrollera.mjs
// Körs även i GitHub Actions innan sajten publiceras.
import { ALTERNATIV, ARKIV, AKTIVT } from '../site/alternativ/index.js';
import { validera, granser, mm } from '../site/js/modell.js';
import { kapningslista } from '../site/js/kapning.js';
import { ritaVy, ritaVagg, standardvyer } from '../site/js/ritning.js';

let fel = 0;
if (AKTIVT && !ALTERNATIV.includes(AKTIVT)) { console.log(`✗ AKTIVT "${AKTIVT}" finns inte i ALTERNATIV`); fel++; }
for (const id of [...ALTERNATIV, ...ARKIV]) {
  const { default: m } = await import(`../site/alternativ/${id}/modell.js`);
  const problem = validera(m);
  if (m.id !== id) problem.push(`modell.id "${m.id}" matchar inte mappnamnet "${id}"`);
  for (const v of [...standardvyer(m), ...(m.detaljer ?? []).filter((d) => !d.bild)]) {
    try { ritaVy(m, v); } catch (e) { problem.push(`Ritning "${v.titel}": ${e.message}`); }
  }
  if (m.vagg) { try { ritaVagg(m); } catch (e) { problem.push(`Väggritning: ${e.message}`); } }
  const g = granser(m.delar);
  const delar = kapningslista(m).reduce((s, gr) => s + gr.rader.reduce((t, r) => t + r.antal, 0), 0);
  console.log(`${problem.length ? '✗' : '✓'} ${id}: ${m.namn} (${mm(g.storlek[0])}×${mm(g.storlek[1])}×${mm(g.storlek[2])} mm, ${delar} delar att kapa)`);
  for (const p of problem) console.log(`    - ${p}`);
  fel += problem.length;
}
process.exit(fel ? 1 : 0);
