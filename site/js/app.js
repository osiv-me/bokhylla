// Sajtens ingång: enkel hash-routing.
//   #/                    → lista över alternativ
//   #/<id>/<flik>         → ett alternativ, flik = visualisering | ritning | kapning
import { ALTERNATIV, ARKIV, AKTIVT } from '../alternativ/index.js';
import { status, validera, mm } from './modell.js';
import { ritaVy, ritaVagg, standardvyer, sammanfattning } from './ritning.js';
import { kapningslista, somCsv } from './kapning.js';

const app = document.getElementById('app');
const crumbs = document.getElementById('crumbs');

const FLIKAR = [
  { id: 'visualisering', namn: '1. Visualisering' },
  { id: 'ritning', namn: '2. Ritning' },
  { id: 'kapning', namn: '3. Kapningslista' },
];

const cache = new Map();
async function hamta(id) {
  if (!cache.has(id)) {
    cache.set(id, import(`../alternativ/${id}/modell.js`).then((m) => {
      const modell = m.default;
      const fel = validera(modell);
      if (fel.length) console.warn(`Modell ${id}:`, fel);
      return modell;
    }));
  }
  return cache.get(id);
}

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const chip = (s) => `<span class="chip ${s.klass}">${s.text}</span>`;

let aktivVisare = null;
function stangVisare() { aktivVisare?.stang(); aktivVisare = null; }

async function route() {
  stangVisare();
  const [id, flik = 'visualisering'] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  try {
    if (!id) await visaLista();
    else await visaAlternativ(id, flik);
  } catch (e) {
    console.error(e);
    app.innerHTML = `<div class="tom"><h2>Något gick fel</h2><p>${esc(e.message)}</p><p><a href="#/">Till startsidan</a></p></div>`;
  }
  window.scrollTo(0, 0);
}

async function visaLista() {
  crumbs.innerHTML = '';
  document.title = 'Bokhylla – ritningar';
  const modeller = await Promise.all(ALTERNATIV.map(hamta));
  app.innerHTML = `
    <section class="intro">
      <h1>Bokhylla</h1>
      <p>Här finns de alternativ vi arbetar med. Varje alternativ har en 3D-visualisering,
      en ritning och en kapningslista. Delar som inte är klara ännu är markerade.</p>
    </section>
    <section class="kort-lista">
      ${modeller.length ? '' : '<p class="muted">Inga alternativ upplagda ännu – de kommer snart.</p>'}
      ${modeller.map((m) => `
        <a class="kort ${m.id === AKTIVT ? 'aktivt' : 'aldre'}" href="#/${m.id}/visualisering">
          <p class="etikett">${m.id === AKTIVT ? 'Aktivt' : 'Äldre'}</p>
          <h2>${esc(m.namn)}</h2>
          <p>${esc(m.beskrivning)}</p>
          <p class="matt-rad">${sammanfattning(m)}</p>
          <ul class="chips">
            ${FLIKAR.map((f) => `<li>${f.namn.replace(/^\d\. /, '')} ${chip(status(m, f.id))}</li>`).join('')}
          </ul>
        </a>`).join('')}
    </section>`;
}

async function visaAlternativ(id, flik) {
  if (!ALTERNATIV.includes(id) && !ARKIV.includes(id)) throw new Error(`Hittar inget alternativ "${id}".`);
  const m = await hamta(id);
  if (!FLIKAR.some((f) => f.id === flik)) flik = 'visualisering';
  document.title = `${m.namn} – Bokhylla`;
  crumbs.innerHTML = `<span>/</span><a href="#/${id}/visualisering">${esc(m.namn)}</a>`;

  app.innerHTML = `
    ${AKTIVT && id !== AKTIVT ? `<p class="aldre-notis">Det här är ett äldre alternativ.
      <a href="#/${AKTIVT}/${flik}">Gå till det aktiva alternativet</a>.</p>` : ''}
    <section class="alt-huvud">
      <div>
        <h1>${esc(m.namn)}</h1>
        <p class="muted">${esc(m.beskrivning)}</p>
      </div>
      <p class="matt-rad">${sammanfattning(m)}</p>
    </section>
    <nav class="flikar" role="tablist">
      ${FLIKAR.map((f) => `<a role="tab" href="#/${id}/${f.id}" class="${f.id === flik ? 'aktiv' : ''}"
        aria-selected="${f.id === flik}">${f.namn} ${chip(status(m, f.id))}</a>`).join('')}
    </nav>
    <section id="flik" class="flik"></section>`;

  const el = document.getElementById('flik');
  if ((m.status?.[flik] ?? 'ej-klar') === 'ej-klar') {
    el.innerHTML = `<div class="tom"><h2>Inte klar ännu</h2>
      <p>Den här delen av alternativet är inte färdig. Den kommer att uppdateras här när den är klar.</p></div>`;
    return;
  }
  if (flik === 'visualisering') await visaVisualisering(el, m);
  if (flik === 'ritning') visaRitning(el, m);
  if (flik === 'kapning') visaKapning(el, m);
}

async function visaVisualisering(el, m) {
  const { skapaVisare, VYNAMN } = await import('./viewer3d.js');
  const rorliga = m.rorliga ?? [];
  el.innerHTML = `
    ${status(m, 'visualisering').klass === 'draft' ? '<p class="notis">Utkast – detaljer kan ändras.</p>' : ''}
    <div class="visare-wrap">
      <div id="visare" class="visare"></div>
      <div class="visare-verktyg">
        <div class="grupp" aria-label="Vinklar">
          ${Object.entries(VYNAMN).map(([k, n]) => `<button data-vy="${k}">${n}</button>`).join('')}
          <button id="fritt" class="vaxel" aria-pressed="false" title="Rotera, zooma och panorera fritt med mus eller fingrar">Rör fritt</button>
        </div>
        ${rorliga.length ? `
        <div class="grupp" aria-label="Öppna och stäng">
          <button data-alla="1">Öppna alla</button><button data-alla="0">Stäng alla</button>
          ${rorliga.map((r) => `<button class="vaxel" data-rorlig="${esc(r.id)}" aria-pressed="false">${esc(r.namn)}</button>`).join('')}
        </div>` : ''}
      </div>
    </div>
    <p class="muted liten" id="visare-hjalp"></p>`;

  const hjalp = el.querySelector('#visare-hjalp');
  const klickText = rorliga.length ? ' Klicka på dörrar och lådor för att öppna/stänga dem.' : '';
  const sattHjalp = (fritt) => {
    hjalp.textContent = (fritt
      ? 'Dra för att rotera, scrolla/nyp för att zooma, högerklick eller två fingrar för att panorera.'
      : 'Välj en vinkel med knapparna. Tryck på ”Rör fritt” för att själv vrida och zooma.') + klickText;
  };
  sattHjalp(false);

  const knappar = el.querySelectorAll('[data-rorlig]');
  aktivVisare = skapaVisare(el.querySelector('#visare'), m, {
    onChange: (id, oppen) => {
      const b = el.querySelector(`[data-rorlig="${CSS.escape(id)}"]`);
      b?.setAttribute('aria-pressed', String(oppen));
    },
  });
  el.querySelectorAll('[data-vy]').forEach((b) => b.addEventListener('click', () => aktivVisare.sattVy(b.dataset.vy)));
  el.querySelectorAll('[data-alla]').forEach((b) => b.addEventListener('click', () => aktivVisare.sattAlla(b.dataset.alla === '1')));
  knappar.forEach((b) => b.addEventListener('click', () => aktivVisare.vaxla(b.dataset.rorlig)));
  const fritt = el.querySelector('#fritt');
  aktivVisare.sattFritt(false);
  fritt.addEventListener('click', () => {
    const pa = fritt.getAttribute('aria-pressed') !== 'true';
    fritt.setAttribute('aria-pressed', String(pa));
    aktivVisare.sattFritt(pa);
    sattHjalp(pa);
  });
}

function visaRitning(el, m) {
  const vyer = standardvyer(m);
  const detaljer = m.detaljer ?? [];
  const figur = (v) => `
    <figure class="ritning-fig">
      <figcaption><strong>${esc(v.titel)}</strong>${v.beskrivning ? ` – ${esc(v.beskrivning)}` : ''}</figcaption>
      ${v.bild ? `<img src="${esc(v.bild)}" alt="${esc(v.titel)}">` : ritaVy(m, v)}
    </figure>`;
  el.innerHTML = `
    ${status(m, 'ritning').klass === 'draft' ? '<p class="notis">Utkast – mät och kontrollera innan kapning.</p>' : ''}
    <div class="verktygsrad"><span class="muted">Alla mått i mm. Fria mått visas mellan hyllplan och väggar.</span>
      <button onclick="window.print()">Skriv ut</button></div>
    ${m.vagg ? `<h2>Väggen som den är</h2>
      <figure class="ritning-fig vagg-fig">
        <figcaption><strong>Uppmätt vägg, framifrån</strong>${m.vagg.beskrivning ? ` – ${esc(m.vagg.beskrivning)}` : ''}</figcaption>
        ${ritaVagg(m)}
      </figure>` : ''}
    <h2>Helhet</h2>
    <div class="ritning-grid">${vyer.map(figur).join('')}</div>
    ${detaljer.length ? `<h2>Detaljer</h2><div class="ritning-grid">${detaljer.map(figur).join('')}</div>` : ''}`;
}

function visaKapning(el, m) {
  const grupper = kapningslista(m);
  const totalt = grupper.reduce((s, g) => s + g.rader.reduce((t, r) => t + r.antal, 0), 0);
  el.innerHTML = `
    ${status(m, 'kapning').klass === 'draft' ? '<p class="notis">Utkast – kontrollera måtten mot ritningen.</p>' : ''}
    <div class="verktygsrad"><span class="muted">${totalt} delar. Längd = längs fiberriktningen om inget annat anges.</span>
      <span><button id="csv">Ladda ner CSV</button> <button onclick="window.print()">Skriv ut</button></span></div>
    ${grupper.map((g) => `
      <h2>${esc(g.def.namn)} <span class="muted liten">≈ ${g.yta.toFixed(2).replace('.', ',')} m²</span></h2>
      <div class="tabell-wrap"><table class="kapning">
        <thead><tr><th>Del</th><th class="num">Antal</th><th class="num">Längd</th><th class="num">Bredd</th><th class="num">Tjocklek</th><th>Notering</th></tr></thead>
        <tbody>${g.rader.map((r) => `
          <tr><td>${esc(r.namn)}</td><td class="num">${r.antal}</td><td class="num">${mm(r.L)}</td>
          <td class="num">${mm(r.B)}</td><td class="num">${mm(r.T)}</td><td>${esc(r.notering)}</td></tr>`).join('')}
        </tbody>
      </table></div>`).join('')}`;
  el.querySelector('#csv').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([somCsv(m)], { type: 'text/csv;charset=utf-8' }));
    a.download = `kapningslista-${m.id}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
}

window.addEventListener('hashchange', route);
route();
