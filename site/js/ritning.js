// Del 2: Ritningar. Genererar ortografiska vyer (SVG) direkt från modellens delar,
// med totalmått och fria mått mellan hyllplan/väggar. Rörliga delar ritas stängda.
import { granser, mm } from './modell.js';

// h/v = vilken axel som blir horisontell/vertikal i bilden, med tecken.
// djup = axeln som bestämmer ritordningen (det som är närmast betraktaren ritas sist).
const VYER = {
  fram: { namn: 'Framifrån', h: [0, 1], v: [1, 1], djup: [2, 1] },
  bak: { namn: 'Bakifrån', h: [0, -1], v: [1, 1], djup: [2, -1] },
  sida: { namn: 'Från höger sida', h: [2, -1], v: [1, 1], djup: [0, 1] },
  ovan: { namn: 'Ovanifrån', h: [0, 1], v: [2, -1], djup: [1, 1] },
};
export const VYNAMN = Object.fromEntries(Object.entries(VYER).map(([k, v]) => [k, v.namn]));

function intervall(d, [axel, tecken]) {
  const a = d.pos[axel] * tecken;
  const b = (d.pos[axel] + d.storlek[axel]) * tecken;
  return [Math.min(a, b), Math.max(a, b)];
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Måttlinjer i en SVG under uppbyggnad. X/Y räknar om modellkoordinater till bildkoordinater. */
function mattverktyg(ut, X, Y, fs) {
  const pil = fs * 0.35;
  function mattH(a, b, y, text = mm(b - a)) {
    if (b - a < 0.5) return;
    ut.push(`<line x1="${X(a)}" y1="${y}" x2="${X(b)}" y2="${y}"/>`);
    for (const x of [X(a), X(b)]) ut.push(`<line x1="${x - pil}" y1="${y + pil}" x2="${x + pil}" y2="${y - pil}" class="tick"/>`);
    ut.push(`<text x="${(X(a) + X(b)) / 2}" y="${y - fs * 0.35}" text-anchor="middle">${text}</text>`);
  }
  function mattV(a, b, x, text = mm(b - a)) {
    if (b - a < 0.5) return;
    ut.push(`<line x1="${x}" y1="${Y(a)}" x2="${x}" y2="${Y(b)}"/>`);
    for (const y of [Y(a), Y(b)]) ut.push(`<line x1="${x - pil}" y1="${y + pil}" x2="${x + pil}" y2="${y - pil}" class="tick"/>`);
    const cy = (Y(a) + Y(b)) / 2;
    ut.push(`<text x="${x - fs * 0.35}" y="${cy}" text-anchor="middle" transform="rotate(-90 ${x - fs * 0.35} ${cy})">${text}</text>`);
  }
  function hjalp(x1, y1, x2, y2) { ut.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="hjalp"/>`); }
  return { pil, mattH, mattV, hjalp };
}

/**
 * Rita en vy som SVG-sträng.
 * @param {object} modell
 * @param {object} opt { vy: 'fram'|'bak'|'sida'|'ovan', delar?: string[] (bara dessa), utan?: string[] (exkludera),
 *   friaMatt?: bool, friaMattRorliga?: bool (ta med dörrar/luckor i fria mått),
 *   rum?: bool (rita det som finns i rummet), medRum?: string[] (id i modell.rum som vyn vidgas för) }
 */
export function ritaVy(modell, opt = {}) {
  const vy = VYER[opt.vy ?? 'fram'];
  let delar = modell.delar;
  if (opt.delar) delar = delar.filter((d) => opt.delar.includes(d.id));
  if (opt.utan) delar = delar.filter((d) => !opt.utan.includes(d.id) && !opt.utan.includes(d.rorlig));
  if (!delar.length) return '<p class="muted">Inga delar att rita.</p>';

  const rects = delar.map((d) => {
    const [h0, h1] = intervall(d, vy.h);
    const [v0, v1] = intervall(d, vy.v);
    const djup = (d.pos[vy.djup[0]] + d.storlek[vy.djup[0]]) * vy.djup[1];
    return { d, h0, h1, v0, v1, djup };
  }).sort((a, b) => a.djup - b.djup);

  // `medRum: ['oppning']` vidgar vyn så att de saker i rummet syns, t.ex. en dörröppning bredvid bygget.
  const ram = [...rects, ...(modell.rum ?? []).filter((d) => opt.medRum?.includes(d.id)).map((d) => {
    const [h0, h1] = intervall(d, vy.h), [v0, v1] = intervall(d, vy.v);
    return { h0, h1, v0, v1 };
  })];
  const H0 = Math.min(...ram.map((r) => r.h0)), H1 = Math.max(...ram.map((r) => r.h1));
  const V0 = Math.min(...ram.map((r) => r.v0)), V1 = Math.max(...ram.map((r) => r.v1));
  const B = H1 - H0, H = V1 - V0;
  const stor = Math.max(B, H);
  const fs = Math.max(stor * 0.034, 14);  // textstorlek i mm-enheter
  const steg = fs * 2.4;                   // avstånd mellan måttkedjor
  const marg = steg * 2.6;

  const X = (h) => h - H0 + marg;
  const Y = (v) => V1 - v + marg;
  const W = B + 2 * marg, Hs = H + 2 * marg;

  const ut = [];
  ut.push(`<svg class="ritning" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W.toFixed(1)} ${Hs.toFixed(1)}" style="--fs:${fs}px">`);
  ut.push(`<g class="delar">`);
  for (const r of rects) {
    const m = modell.material[r.d.material];
    const attr = `data-id="${esc(r.d.id)}" class="${r.d.rorlig ? 'rorlig' : ''}"`;
    const titel = `<title>${esc(r.d.namn)} – ${esc(m?.namn ?? r.d.material)}</title>`;
    if (r.d.profil && vy.h[0] === 0 && vy.v[0] === 1) {
      // Sned form sedd framifrån/bakifrån: rita polygonen. I övriga vyer räcker den omslutande lådan.
      const p = r.d.profil.map(([x, y]) => `${X(x * vy.h[1])},${Y(y)}`).join(' ');
      ut.push(`<polygon points="${p}" ${attr}>${titel}</polygon>`);
    } else {
      ut.push(`<rect x="${X(r.h0)}" y="${Y(r.v1)}" width="${r.h1 - r.h0}" height="${r.v1 - r.v0}" ${attr}>${titel}</rect>`);
    }
  }
  // Befintligt i rummet (fönster, element, dörröppning): streckat ovanpå delarna. Visas i översikterna
  // framifrån/bakifrån, och i alla vyer med `rum: true`. Påverkar inte måtten.
  const visaRum = opt.rum ?? (!opt.delar && vy.h[0] === 0 && vy.v[0] === 1);
  ut.push(`</g><g class="rum" font-size="${fs * 0.8}">`);
  for (const d of (modell.rum ?? []).filter((d) => d.ritas !== false && (visaRum || opt.medRum?.includes(d.id)))) {
    const [a0, a1] = intervall(d, vy.h), [b0, b1] = intervall(d, vy.v);
    if (a1 <= H0 || a0 >= H1 || b1 <= V0 || b0 >= V1) continue; // utanför vyn
    // Klipp mot vyn, så att det som bara delvis syns inte sticker ut över måtten.
    const h0 = Math.max(a0, H0), h1 = Math.min(a1, H1), v0 = Math.max(b0, V0), v1 = Math.min(b1, V1);
    ut.push(`<rect x="${X(h0)}" y="${Y(v1)}" width="${h1 - h0}" height="${v1 - v0}"><title>${esc(d.namn)}</title></rect>`);
    ut.push(`<text x="${X(h0) + fs * 0.4}" y="${Y(v1) + fs * 1.1}">${esc(d.namn)}</text>`);
  }
  ut.push(`</g><g class="matt" font-size="${fs}">`);

  const { pil, mattH, mattV, hjalp } = mattverktyg(ut, X, Y, fs);

  // Totalmått
  const yTot = Y(V0) + steg * 2;
  hjalp(X(H0), Y(V0) + fs * 0.4, X(H0), yTot + pil);
  hjalp(X(H1), Y(V0) + fs * 0.4, X(H1), yTot + pil);
  mattH(H0, H1, yTot);
  const xTot = X(H0) - steg * 2;
  hjalp(X(H0) - fs * 0.4, Y(V0), xTot - pil, Y(V0));
  hjalp(X(H0) - fs * 0.4, Y(V1), xTot - pil, Y(V1));
  mattV(V0, V1, xTot);

  if (opt.friaMatt !== false) {
    // Fria mått mellan "liggande" delar (hyllplan) – till höger.
    const tunn = Math.max(fs * 2.5, 40);
    const liggande = rects.filter((r) => r.v1 - r.v0 <= tunn && r.h1 - r.h0 >= B * 0.3 && (opt.friaMattRorliga || !r.d.rorlig))
      .sort((a, b) => a.v0 - b.v0);
    if (liggande.length >= 2) {
      const x = X(H1) + steg;
      for (let i = 0; i + 1 < liggande.length; i++) {
        const a = liggande[i], b = liggande[i + 1];
        if (b.v0 - a.v1 > 1) mattV(a.v1, b.v0, x);
      }
    }
    // Fria mått mellan "stående" delar (sidor, mittväggar) – under.
    const staende = rects.filter((r) => r.h1 - r.h0 <= tunn && r.v1 - r.v0 >= H * 0.3 && (opt.friaMattRorliga || !r.d.rorlig))
      .sort((a, b) => a.h0 - b.h0);
    if (staende.length >= 2) {
      const y = Y(V0) + steg;
      for (let i = 0; i + 1 < staende.length; i++) {
        const a = staende[i], b = staende[i + 1];
        if (b.h0 - a.h1 > 1) mattH(a.h1, b.h0, y);
      }
    }
  }
  ut.push('</g></svg>');
  return ut.join('');
}

/**
 * Väggen som den är uppmätt, sedd framifrån: konturen (`modell.vagg.kontur`) och det som finns
 * på den (`modell.rum`), med måttkedjor. Ingen del av bygget ritas.
 */
export function ritaVagg(modell) {
  const kontur = modell.vagg?.kontur;
  if (!kontur?.length) return '<p class="muted">Väggen är inte inlagd.</p>';
  const xs = kontur.map((p) => p[0]), ys = kontur.map((p) => p[1]);
  const H0 = Math.min(...xs), H1 = Math.max(...xs), V0 = Math.min(...ys), V1 = Math.max(...ys);
  // Bara det som sitter på väggen (inom konturens bredd), inte t.ex. ett trappräcke som går ut i rummet.
  const rum = (modell.rum ?? []).filter((d) => d.ritas !== false).map((d) => ({
    d, x0: d.pos[0], x1: d.pos[0] + d.storlek[0], y0: d.pos[1], y1: d.pos[1] + d.storlek[1],
  })).filter((r) => r.x0 < H1 && r.x1 > H0);
  const B = H1 - H0, H = V1 - V0;
  const fs = Math.max(Math.max(B, H) * 0.03, 14);
  const steg = fs * 2.4;

  // Bredder: varje föremål mäts från vänster vägg. Föremål som inte överlappar delar måttkedja.
  const kedjor = [];
  for (const r of [...rum].sort((a, b) => a.x0 - b.x0)) {
    const k = kedjor.find((kk) => kk.at(-1).x1 + fs * 3 < r.x0);
    if (k) k.push(r); else kedjor.push([r]);
  }
  // Takets brytpunkter (där konturen viker av längs överkanten), för en kedja ovanför.
  const topp = [...new Set(kontur.filter(([, y]) => y > V0).map(([x]) => x))].sort((a, b) => a - b);

  const margV = steg * 2, margH = steg * 2, margUpp = steg * 1.8, margNer = steg * (kedjor.length + 1.6);
  const X = (h) => h - H0 + margV;
  const Y = (v) => V1 - v + margUpp;
  const W = B + margV + margH, Hs = H + margUpp + margNer;

  const ut = [];
  ut.push(`<svg class="ritning vagg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W.toFixed(1)} ${Hs.toFixed(1)}">`);
  ut.push(`<polygon class="vaggyta" points="${kontur.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')}"/>`);
  ut.push(`<g class="objekt" font-size="${fs * 0.8}">`);
  for (const r of rum) {
    ut.push(`<rect x="${X(r.x0)}" y="${Y(r.y1)}" width="${r.x1 - r.x0}" height="${r.y1 - r.y0}"><title>${esc(r.d.namn)}</title></rect>`);
    ut.push(`<text x="${X(r.x0) + fs * 2}" y="${Y(r.y1) + fs * 1.1}">${esc(r.d.namn)}</text>`);
  }
  ut.push(`</g><g class="matt" font-size="${fs}">`);
  const { pil, mattH, mattV, hjalp } = mattverktyg(ut, X, Y, fs);

  // Under: en kedja per rad av föremål, sedan totalbredden.
  kedjor.forEach((k, i) => {
    const y = Y(V0) + steg * (i + 1);
    const punkter = [H0, ...k.flatMap((r) => [r.x0, r.x1]), H1];
    for (const r of k) for (const x of [r.x0, r.x1]) hjalp(X(x), Y(r.y0) + fs * 0.4, X(x), y + pil);
    for (let j = 0; j + 1 < punkter.length; j++) mattH(punkter[j], punkter[j + 1], y);
  });
  const yTot = Y(V0) + steg * (kedjor.length + 1);
  hjalp(X(H0), Y(V0) + fs * 0.4, X(H0), yTot + pil);
  hjalp(X(H1), Y(V0) + fs * 0.4, X(H1), yTot + pil);
  mattH(H0, H1, yTot);

  // Ovanför: takets brytpunkter (t.ex. där snedtaket når plant tak).
  if (topp.length > 1) {
    const y = Y(V1) - steg;
    const punkter = [...new Set([H0, ...topp, H1])].sort((a, b) => a - b);
    for (const x of punkter) hjalp(X(x), Y(V1) - fs * 0.4, X(x), y - pil);
    for (let j = 0; j + 1 < punkter.length; j++) mattH(punkter[j], punkter[j + 1], y);
  }

  // Höjder: vänster och höger vägg, och varje föremål (golv → underkant → överkant) längs sin vänsterkant.
  const hojd = (x) => Math.max(...kontur.filter((p) => Math.abs(p[0] - x) < 0.5).map((p) => p[1]));
  mattV(V0, hojd(H0), X(H0) - steg);
  hjalp(X(H0) - fs * 0.4, Y(hojd(H0)), X(H0) - steg - pil, Y(hojd(H0)));
  mattV(V0, hojd(H1), X(H1) + steg * 1.4);
  hjalp(X(H1) + fs * 0.4, Y(hojd(H1)), X(H1) + steg * 1.4 + pil, Y(hojd(H1)));
  for (const r of rum) {
    const x = X(r.x0) + fs * 1.3;
    mattV(V0, r.y0, x);
    mattV(r.y0, r.y1, x);
  }
  ut.push('</g></svg>');
  return ut.join('');
}

/** Standarduppsättning av vyer för en översiktsritning. */
export function standardvyer(modell) {
  const harRorliga = (modell.rorliga ?? []).length > 0;
  const vyer = [{ titel: 'Framifrån', vy: 'fram' }];
  if (harRorliga) vyer.push({ titel: 'Framifrån utan dörrar/lådor', vy: 'fram', utan: modell.rorliga.map((r) => r.id) });
  vyer.push({ titel: 'Från höger sida', vy: 'sida' }, { titel: 'Ovanifrån', vy: 'ovan' });
  return vyer;
}

export function sammanfattning(modell) {
  const g = granser(modell.delar);
  return `B ${mm(g.storlek[0])} × H ${mm(g.storlek[1])} × D ${mm(g.storlek[2])} mm`;
}
