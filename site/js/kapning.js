// Del 3: Kapningslista. Härleds från modellens delar.
// Längd = största måttet, bredd = mellersta, tjocklek = minsta.
// Delar med `kapas: false` (t.ex. köpta lådskenor) tas inte med.
// `fiber: 'bredd'` på en del betyder att fiberriktningen går längs bredden (annars längs längden).
import { mm, profilAmne } from './modell.js';

export function kapningslista(modell) {
  const grupper = new Map(); // material → Map(nyckel → rad)
  for (const d of modell.delar) {
    if (d.kapas === false) continue;
    const matt = d.profil ? [...profilAmne(d.profil), d.storlek[2]] : d.storlek;
    const [L, B, T] = [...matt].sort((a, b) => b - a);
    const matKey = d.material;
    if (!grupper.has(matKey)) grupper.set(matKey, new Map());
    const rader = grupper.get(matKey);
    const nyckel = [mm(L), mm(B), mm(T), d.namn, d.notering ?? ''].join('|');
    const rad = rader.get(nyckel) ?? { namn: d.namn, L, B, T, antal: 0, ids: [], notering: d.notering ?? '' };
    rad.antal++;
    rad.ids.push(d.id);
    rader.set(nyckel, rad);
  }
  return [...grupper].map(([material, rader]) => {
    const lista = [...rader.values()].sort((a, b) => b.L - a.L || b.B - a.B);
    const yta = lista.reduce((s, r) => s + (r.L * r.B * r.antal) / 1e6, 0);
    return { material, def: modell.material[material] ?? { namn: material }, rader: lista, yta };
  });
}

/** Kapningslistan som CSV (semikolonseparerad, öppnas direkt i Excel/Numbers med svensk inställning). */
export function somCsv(modell) {
  const rad = (...c) => c.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(';');
  const ut = [rad('Material', 'Del', 'Antal', 'Längd (mm)', 'Bredd (mm)', 'Tjocklek (mm)', 'Notering', 'Del-id')];
  for (const g of kapningslista(modell)) {
    for (const r of g.rader) ut.push(rad(g.def.namn, r.namn, r.antal, mm(r.L), mm(r.B), mm(r.T), r.notering, r.ids.join(', ')));
  }
  return '﻿' + ut.join('\r\n');
}
