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
  let nr = 0;
  return [...grupper].map(([material, rader]) => {
    const lista = [...rader.values()].sort((a, b) => b.L - a.L || b.B - a.B);
    for (const r of lista) r.nr = ++nr; // löpnummer, samma i sprängskissen
    const yta = lista.reduce((s, r) => s + (r.L * r.B * r.antal) / 1e6, 0);
    return { material, def: modell.material[material] ?? { namn: material }, rader: lista, yta };
  });
}

/** Löpnummer → { nr, namn, antal, L, B, T, material, text } för sprängskissens nummer. */
export function nummerInfo(modell) {
  const info = new Map();
  for (const g of kapningslista(modell)) {
    for (const r of g.rader) {
      const text = `${r.namn} – ${r.antal} st, ${mm(r.L)} × ${mm(r.B)} × ${mm(r.T)} mm, ${g.def.namn}`;
      info.set(r.nr, { ...r, material: g.def.namn, text });
    }
  }
  return info;
}

/** Del-id → löpnummer i kapningslistan (lika delar delar nummer). */
export function delNummer(modell) {
  const nummer = new Map();
  for (const g of kapningslista(modell)) for (const r of g.rader) for (const id of r.ids) nummer.set(id, r.nr);
  return nummer;
}

/** Kapningslistan som CSV (semikolonseparerad, öppnas direkt i Excel/Numbers med svensk inställning). */
export function somCsv(modell) {
  const rad = (...c) => c.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(';');
  const ut = [rad('Nr', 'Material', 'Del', 'Antal', 'Längd (mm)', 'Bredd (mm)', 'Tjocklek (mm)', 'Notering', 'Del-id')];
  for (const g of kapningslista(modell)) {
    for (const r of g.rader) ut.push(rad(r.nr, g.def.namn, r.namn, r.antal, mm(r.L), mm(r.B), mm(r.T), r.notering, r.ids.join(', ')));
  }
  return '﻿' + ut.join('\r\n');
}
