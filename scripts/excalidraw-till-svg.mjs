// Enkel omvandling av en Excalidraw-skiss till SVG, så att den syns i README/GitHub.
//   node scripts/excalidraw-till-svg.mjs <skiss.excalidraw> [ut.svg]
// Ritar rektanglar, ellipser, romber, linjer, pilar, frihand och text med skissens färger.
// Handritad stil och inbäddade bilder tas inte med – användarens egen export är alltid bättre.
import { readFileSync, writeFileSync } from 'node:fs';

const [in_, ut = in_.replace(/\.excalidraw$/, '') + '.svg'] = process.argv.slice(2);
if (!in_) { console.error('Användning: node scripts/excalidraw-till-svg.mjs <skiss.excalidraw> [ut.svg]'); process.exit(1); }

const data = JSON.parse(readFileSync(in_, 'utf8'));
const el = data.elements.filter((e) => !e.isDeleted);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const farg = (c) => (!c || c === 'transparent' ? 'none' : c);

let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
const ut_ = [];
for (const e of el) {
  const stil = `stroke="${farg(e.strokeColor)}" stroke-width="${e.strokeWidth ?? 2}" fill="${farg(e.backgroundColor)}"` +
    (e.strokeStyle === 'dashed' ? ' stroke-dasharray="8 6"' : e.strokeStyle === 'dotted' ? ' stroke-dasharray="2 5"' : '');
  const cx = e.x + e.width / 2, cy = e.y + e.height / 2;
  const rot = e.angle ? ` transform="rotate(${(e.angle * 180) / Math.PI} ${cx} ${cy})"` : '';
  x0 = Math.min(x0, e.x); y0 = Math.min(y0, e.y);
  x1 = Math.max(x1, e.x + e.width); y1 = Math.max(y1, e.y + e.height);

  if (e.type === 'rectangle') {
    ut_.push(`<rect x="${e.x}" y="${e.y}" width="${e.width}" height="${e.height}" ${stil}${rot}/>`);
  } else if (e.type === 'ellipse') {
    ut_.push(`<ellipse cx="${cx}" cy="${cy}" rx="${e.width / 2}" ry="${e.height / 2}" ${stil}${rot}/>`);
  } else if (e.type === 'diamond') {
    ut_.push(`<polygon points="${cx},${e.y} ${e.x + e.width},${cy} ${cx},${e.y + e.height} ${e.x},${cy}" ${stil}${rot}/>`);
  } else if (['line', 'arrow', 'freedraw'].includes(e.type)) {
    const p = e.points.map(([a, b]) => [e.x + a, e.y + b]);
    for (const [a, b] of p) { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b); }
    const fyll = e.type === 'line' && e.backgroundColor !== 'transparent' && p.length > 2 ? stil : stil.replace(/fill="[^"]*"/, 'fill="none"');
    ut_.push(`<polyline points="${p.map((q) => q.join(',')).join(' ')}" ${fyll} stroke-linecap="round" stroke-linejoin="round"${rot}/>`);
    if (e.type === 'arrow' && p.length >= 2) {
      const pil = (spets, fore, typ) => {
        if (!typ) return;
        const [ax, ay] = spets, [bx, by] = fore;
        const v = Math.atan2(ay - by, ax - bx), l = 14;
        const h = [v + 0.45, v - 0.45].map((t) => `${ax - l * Math.cos(t)},${ay - l * Math.sin(t)}`);
        ut_.push(`<polyline points="${h[0]} ${ax},${ay} ${h[1]}" fill="none" stroke="${farg(e.strokeColor)}" stroke-width="${e.strokeWidth ?? 2}"/>`);
      };
      pil(p.at(-1), p.at(-2), e.endArrowhead ?? 'arrow');
      pil(p[0], p[1], e.startArrowhead);
    }
  } else if (e.type === 'text') {
    const fs = e.fontSize ?? 20, lh = fs * (e.lineHeight ?? 1.25);
    const anchor = { center: 'middle', right: 'end' }[e.textAlign] ?? 'start';
    const tx = anchor === 'middle' ? cx : anchor === 'end' ? e.x + e.width : e.x;
    const rader = e.text.split('\n').map((r, i) => `<tspan x="${tx}" y="${e.y + fs + i * lh}">${esc(r)}</tspan>`).join('');
    ut_.push(`<text font-family="sans-serif" font-size="${fs}" fill="${farg(e.strokeColor)}" text-anchor="${anchor}"${rot}>${rader}</text>`);
  }
}

const m = 20;
const w = x1 - x0 + 2 * m, h = y1 - y0 + 2 * m;
writeFileSync(ut, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0 - m} ${y0 - m} ${w} ${h}" width="${Math.round(w)}" height="${Math.round(h)}">\n` +
  `<rect x="${x0 - m}" y="${y0 - m}" width="${w}" height="${h}" fill="#fff"/>\n${ut_.join('\n')}\n</svg>\n`);
console.log(`Skrev ${ut} (${el.length} element)`);
