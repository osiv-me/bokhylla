// Gemensamma hjälpfunktioner för modellfilerna i site/alternativ/<id>/modell.js.
// Alla mått är i millimeter. Koordinatsystem:
//   x = bredd (vänster → höger)
//   y = höjd (golv → tak)
//   z = djup (vägg/bak → fram)
// En del är en rätvinklig skiva: pos = hörnet närmast [vänster, golv, bak],
// storlek = [dx, dy, dz].

/** Skapa en del (skiva). `extra` kan innehålla t.ex. { rorlig: 'dorr-v', kapas: false, notering: '…' }. */
export function del(id, namn, material, pos, storlek, extra = {}) {
  return { id, namn, material, pos, storlek, ...extra };
}

/** Yttre gränser för en mängd delar: { min:[x,y,z], max:[x,y,z], storlek:[dx,dy,dz] } */
export function granser(delar) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const d of delar) {
    for (let i = 0; i < 3; i++) {
      min[i] = Math.min(min[i], d.pos[i]);
      max[i] = Math.max(max[i], d.pos[i] + d.storlek[i]);
    }
  }
  return { min, max, storlek: max.map((v, i) => v - min[i]) };
}

/** Formatera ett mått i mm, utan onödiga decimaler. */
export function mm(v) {
  const r = Math.round(v * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1).replace('.', ',');
}

export const STATUS = {
  'klar': { text: 'Klar', klass: 'ok' },
  'utkast': { text: 'Utkast', klass: 'draft' },
  'ej-klar': { text: 'Ej klar', klass: 'todo' },
};

export function status(modell, del) {
  return STATUS[modell.status?.[del] ?? 'ej-klar'] ?? STATUS['ej-klar'];
}

/** Kontrollera en modell och returnera en lista med varningar (visas i konsolen). */
export function validera(modell) {
  const fel = [];
  const ids = new Set();
  const rorliga = new Set((modell.rorliga ?? []).map((r) => r.id));
  for (const d of modell.delar) {
    if (ids.has(d.id)) fel.push(`Dubblett av del-id "${d.id}"`);
    ids.add(d.id);
    if (!modell.material[d.material]) fel.push(`Del "${d.id}" har okänt material "${d.material}"`);
    if (d.rorlig && !rorliga.has(d.rorlig)) fel.push(`Del "${d.id}" pekar på okänd rörlig grupp "${d.rorlig}"`);
    if (d.storlek.some((v) => !(v > 0))) fel.push(`Del "${d.id}" har ogiltig storlek`);
  }
  return fel;
}
