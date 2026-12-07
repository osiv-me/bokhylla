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

/**
 * Skapa en del med sned form sett framifrån (t.ex. snedkapad sida, lutande takskiva).
 * `punkter` = hörnen [[x,y], …] i framvyn (mm, absoluta koordinater), i ordning runt formen.
 * Formen sträcks ut i djupled från z0 till z0 + dz.
 * pos/storlek blir formens omslutande låda, så granser() och sido-/ovanvyer fungerar som vanligt.
 * Kapningslistan räknar ämnesmåttet längs formens längsta kant.
 */
export function profilDel(id, namn, material, punkter, [z0, dz], extra = {}) {
  const xs = punkter.map((p) => p[0]), ys = punkter.map((p) => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys);
  return del(id, namn, material, [x0, y0, z0], [Math.max(...xs) - x0, Math.max(...ys) - y0, dz],
    { ...extra, profil: punkter });
}

/**
 * Ämnesmått för en profildel: [längd, bredd] för den minsta rektangel som är riktad längs
 * formens längsta kant och rymmer hela formen.
 */
export function profilAmne(punkter) {
  let bast = null;
  for (let i = 0; i < punkter.length; i++) {
    const [ax, ay] = punkter[i], [bx, by] = punkter[(i + 1) % punkter.length];
    const l = Math.hypot(bx - ax, by - ay);
    if (!bast || l > bast.l) bast = { l, ux: (bx - ax) / l, uy: (by - ay) / l };
  }
  const { ux, uy } = bast;
  const u = punkter.map(([x, y]) => x * ux + y * uy);
  const v = punkter.map(([x, y]) => -x * uy + y * ux);
  // Ämnet avrundas uppåt till hel mm (avrundningsfel som 19,0000001 räknas som 19).
  const hel = (x) => Math.ceil(x - 0.01);
  return [hel(Math.max(...u) - Math.min(...u)), hel(Math.max(...v) - Math.min(...v))];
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
    if (d.profil && (d.profil.length < 3 || d.profil.flat().some((v) => !Number.isFinite(v)))) {
      fel.push(`Del "${d.id}" har ogiltig profil`);
    }
  }
  for (const d of modell.rum ?? []) {
    if (!modell.material[d.material]) fel.push(`Rum "${d.id}" har okänt material "${d.material}"`);
    if (d.storlek.some((v) => !(v > 0))) fel.push(`Rum "${d.id}" har ogiltig storlek`);
  }
  return fel;
}
