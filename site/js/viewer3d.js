// Del 1: 3D-visualisering med Three.js.
// Bygger scenen direkt från modellens delar. Delar med `rorlig` hamnar i en grupp
// som kan öppnas/stängas (gångjärn = rotation, låda = förflyttning).
// Sprängskiss: varje del flyttas ut från mitten och längs sin tunnaste led, med samma
// nummer som i kapningslistan.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { granser } from './modell.js';
import { delNummer, nummerInfo } from './kapning.js';

const S = 0.001; // mm → meter
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const VYER = {
  perspektiv: { namn: 'Perspektiv', riktning: [-0.55, 0.32, 1] },
  fram: { namn: 'Framifrån', riktning: [0, 0, 1] },
  sida: { namn: 'Från sidan', riktning: [1, 0.02, 0.001] },
  ovan: { namn: 'Ovanifrån', riktning: [0, 1, 0.12] },
  snett: { namn: 'Snett från höger', riktning: [0.7, 0.15, 0.8] },
};
export const VYNAMN = Object.fromEntries(Object.entries(VYER).map(([k, v]) => [k, v.namn]));

const texturCache = new Map();
function traTextur(farg, staende) {
  const key = farg + staende;
  if (texturCache.has(key)) return texturCache.get(key);
  const c = document.createElement('canvas');
  c.width = 256; c.height = 1024;
  const g = c.getContext('2d');
  g.fillStyle = farg;
  g.fillRect(0, 0, c.width, c.height);
  // Enkla ådringar: vågiga, lätt mörkare linjer längs canvasens höjd.
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 70; i++) {
    const x0 = rnd() * c.width;
    const amp = 2 + rnd() * 6;
    const freq = 0.004 + rnd() * 0.01;
    g.strokeStyle = `rgba(90,55,25,${0.04 + rnd() * 0.09})`;
    g.lineWidth = 0.6 + rnd() * 2.2;
    g.beginPath();
    for (let y = 0; y <= c.height; y += 8) {
      const x = x0 + Math.sin(y * freq + i) * amp;
      if (y === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (!staende) { tex.center.set(0.5, 0.5); tex.rotation = Math.PI / 2; }
  texturCache.set(key, tex);
  return tex;
}

function skapaMaterial(def, staende) {
  const m = new THREE.MeshStandardMaterial({ color: def.farg ?? '#cccccc', roughness: 0.75, metalness: 0 });
  if (def.textur === 'tra') { m.map = traTextur(def.farg ?? '#cccccc', staende); m.color.set('#ffffff'); }
  if (def.opacitet != null) { m.transparent = true; m.opacity = def.opacitet; }
  return m;
}

export function skapaVisare(container, modell, { onChange } = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#e9ebee');

  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  container.appendChild(renderer.domElement);

  const g = granser(modell.delar);
  const mitt = new THREE.Vector3(
    (g.min[0] + g.max[0]) / 2, (g.min[1] + g.max[1]) / 2, (g.min[2] + g.max[2]) / 2,
  ).multiplyScalar(S);
  const storst = Math.max(...g.storlek) * S;

  const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 100);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enabled = false; // låst som standard – slås på med sattFritt(true)
  controls.target.copy(mitt);
  controls.maxPolarAngle = Math.PI / 2 - 0.02;  controls.minDistance = storst * 0.3;
  controls.maxDistance = storst * 6;

  // Ljus
  scene.add(new THREE.HemisphereLight('#ffffff', '#8d7c6a', 1.3));
  const sol = new THREE.DirectionalLight('#fff6ea', 2.4);
  sol.position.set(mitt.x - 1.6, 3.2, mitt.z + 2.6);
  sol.target.position.copy(mitt);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  sol.shadow.bias = -0.0004;
  sol.shadow.normalBias = 0.01;
  Object.assign(sol.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.1, far: 12 });
  scene.add(sol, sol.target);

  // Golv och vägg
  const golv = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.MeshStandardMaterial({ color: '#cfc6b8', roughness: 0.95 }),
  );
  golv.rotation.x = -Math.PI / 2;
  golv.receiveShadow = true;
  scene.add(golv);
  const vagg = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 8),
    new THREE.MeshStandardMaterial({ color: '#f3f0ea', roughness: 1 }),
  );
  vagg.position.set(mitt.x, 4, g.min[2] * S - 0.002);
  vagg.receiveShadow = true;
  scene.add(vagg);

  // Rörliga grupper
  const rorliga = new Map();
  for (const r of modell.rorliga ?? []) {
    const grupp = new THREE.Group();
    const pivot = r.typ === 'gangjarn' ? r.pivot.map((v) => v * S) : [0, 0, 0];
    grupp.position.set(...pivot);
    scene.add(grupp);
    rorliga.set(r.id, { def: r, grupp, pivot, oppen: false, t: 0 });
  }

  // Sprängskiss
  // Höjden räknas från golvet (allt flyttas uppåt), så att inget hamnar under golvet.
  const mm = [(g.min[0] + g.max[0]) / 2, g.min[1], (g.min[2] + g.max[2]) / 2];
  const mittY = (g.min[1] + g.max[1]) / 2;
  const SPR_UT = [0.45, 0.4, 0];  // andel av avståndet från mitten som delen flyttas ut, per axel
  const SPR_TUNN = 220;           // extra förflyttning (mm) längs delens tunnaste led
  function sprangForflyttning(d) {
    const c = d.pos.map((p, i) => p + d.storlek[i] / 2);
    const v = c.map((ci, i) => (ci - mm[i]) * SPR_UT[i]);
    // Tunnaste led: för sneda delar (profil) bara om djupet är tunt (listar, bakstycken).
    const tunn = d.profil
      ? (d.storlek[2] < 40 ? 2 : -1)
      : d.storlek.indexOf(Math.min(...d.storlek));
    if (tunn >= 0) {
      const sida = Math.sign(c[tunn] - (tunn === 1 ? mittY : mm[tunn])) || 1;
      v[tunn] += sida * SPR_TUNN;
    }
    if (d.sprang) d.sprang.forEach((s, i) => { v[i] += s; }); // modellens egen förflyttning, t.ex. en hel modul
    v[1] = Math.max(v[1], -d.pos[1]); // aldrig under golvet
    return new THREE.Vector3(...v);
  }
  const nummer = delNummer(modell);
  const info = nummerInfo(modell);
  const etikettLager = document.createElement('div');
  etikettLager.className = 'sprang-etiketter';
  container.appendChild(etikettLager);
  const etiketter = [];
  const delMesher = [];
  // Klick på ett nummer visar benämning och mått (samma som i kapningslistan).
  const infoRuta = document.createElement('div');
  infoRuta.className = 'sprang-info';
  infoRuta.hidden = true;
  etikettLager.appendChild(infoRuta);
  let valdEtikett = null;
  function skapaEtikett(nr) {
    const el = document.createElement('button');
    el.type = 'button';
    el.textContent = nr;
    el.title = `${nr}. ${info.get(nr)?.text ?? ''}`;
    el.addEventListener('click', (ev) => {
      ev.stopPropagation();
      valdEtikett = valdEtikett === el ? null : el;
      etiketter.forEach((e) => e.el.classList.toggle('vald', e.nr === nr && valdEtikett !== null));
      infoRuta.hidden = !valdEtikett;
      if (valdEtikett) infoRuta.innerHTML = `<strong>${nr}</strong> ${esc(info.get(nr)?.text ?? '')}`;
    });
    etikettLager.appendChild(el);
    return el;
  }
  const sprang = { pa: false, t: 0 };

  // Delar
  const klickbara = [];
  const kantMaterial = new THREE.LineBasicMaterial({ color: '#3a3026', transparent: true, opacity: 0.28 });
  for (const d of modell.delar) {
    const [dx, dy, dz] = d.storlek;
    let geo, centrum;
    if (d.profil) {
      // Sned form: polygonen i framvyn sträcks ut i djupled. Geometrin ligger i absoluta
      // x/y-koordinater, så "centrum" är bara förskjutningen i z.
      const form = new THREE.Shape(d.profil.map(([x, y]) => new THREE.Vector2(x * S, y * S)));
      geo = new THREE.ExtrudeGeometry(form, { depth: dz * S, bevelEnabled: false });
      centrum = [0, 0, d.pos[2] * S];
    } else {
      geo = new THREE.BoxGeometry(dx * S, dy * S, dz * S);
      centrum = d.pos.map((p, i) => (p + d.storlek[i] / 2) * S);
    }
    const staende = dy >= Math.max(dx, dz);
    const mesh = new THREE.Mesh(geo, skapaMaterial(modell.material[d.material] ?? {}, staende));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), kantMaterial));
    mesh.userData.spr = sprangForflyttning(d).multiplyScalar(S);
    if (!d.profil) mesh.userData.lokalMitt = new THREE.Vector3();
    else { geo.computeBoundingBox(); mesh.userData.lokalMitt = geo.boundingBox.getCenter(new THREE.Vector3()); }
    if (nummer.has(d.id)) etiketter.push({ mesh, nr: nummer.get(d.id), el: skapaEtikett(nummer.get(d.id)) });
    delMesher.push(mesh);
    const r = d.rorlig && rorliga.get(d.rorlig);
    if (r) {
      mesh.position.set(centrum[0] - r.pivot[0], centrum[1] - r.pivot[1], centrum[2] - r.pivot[2]);
      mesh.userData.rorlig = d.rorlig;
      r.grupp.add(mesh);
      klickbara.push(mesh);
    } else {
      mesh.position.set(...centrum);
      scene.add(mesh);
    }
    mesh.userData.bas = mesh.position.clone();
  }

  // Befintligt i rummet (fönster, element, dörröppning): bara som referens, kan inte klickas.
  for (const d of modell.rum ?? []) {
    if (d.i3d === false) continue; // bara på ritningarna
    const geo = new THREE.BoxGeometry(...d.storlek.map((v) => v * S));
    const mesh = new THREE.Mesh(geo, skapaMaterial(modell.material[d.material] ?? {}, false));
    mesh.receiveShadow = true;
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), kantMaterial));
    mesh.position.set(...d.pos.map((p, i) => (p + d.storlek[i] / 2) * S));
    scene.add(mesh);
  }

  function tillampa(r) {
    const e = r.t * r.t * (3 - 2 * r.t); // smoothstep
    const def = r.def;
    if (def.typ === 'gangjarn') {
      r.grupp.rotation.set(0, 0, 0);
      r.grupp.rotation[def.axel ?? 'y'] = THREE.MathUtils.degToRad(def.vinkel ?? 100) * e;
    } else if (def.typ === 'lada') {
      const [x, y, z] = def.riktning ?? [0, 0, 1];
      const s = (def.stracka ?? 300) * S * e;
      r.grupp.position.set(x * s, y * s, z * s);
    }
  }

  function vaxla(id, oppen) {
    const r = rorliga.get(id);
    if (!r) return;
    r.oppen = oppen ?? !r.oppen;
    onChange?.(id, r.oppen);
  }

  // Kamera
  let kameraAnim = null;
  let aktuellVy = 'perspektiv';
  function sattVy(namn, direkt = false) {
    const v = VYER[namn] ?? VYER.perspektiv;
    const riktning = new THREE.Vector3(...v.riktning).normalize();
    const fov = THREE.MathUtils.degToRad(camera.fov);
    const avstand = (storst / 2) / Math.tan(fov / 2) * 1.35 / Math.min(1, camera.aspect * 1.1);
    aktuellVy = namn;
    const mal = mitt.clone().add(riktning.multiplyScalar(avstand * (sprang.pa ? 1.3 : 1)));
    if (direkt) {
      camera.position.copy(mal);
      controls.target.copy(mitt);
      kameraAnim = null;
    } else {
      kameraAnim = { fran: camera.position.clone(), franMal: controls.target.clone(), till: mal, start: performance.now() };
    }
  }

  // Klick för att öppna/stänga
  const ray = new THREE.Raycaster();
  const pekare = new THREE.Vector2();
  let ner = null;
  function traff(ev) {
    const rect = renderer.domElement.getBoundingClientRect();
    pekare.set(((ev.clientX - rect.left) / rect.width) * 2 - 1, -((ev.clientY - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(pekare, camera);
    return ray.intersectObjects(klickbara, false)[0]?.object;
  }
  const onDown = (ev) => { ner = [ev.clientX, ev.clientY]; };
  const onUp = (ev) => {
    if (!ner || Math.hypot(ev.clientX - ner[0], ev.clientY - ner[1]) > 5) return;
    const obj = traff(ev);
    if (obj) vaxla(obj.userData.rorlig);
  };
  const onMove = (ev) => {
    if (ev.buttons) return;
    renderer.domElement.style.cursor = traff(ev) ? 'pointer' : (controls.enabled ? 'grab' : 'default');
  };
  renderer.domElement.addEventListener('pointerdown', onDown);
  renderer.domElement.addEventListener('pointerup', onUp);
  renderer.domElement.addEventListener('pointermove', onMove);

  function storlek() {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(storlek);
  ro.observe(container);
  storlek();
  sattVy('perspektiv', true);

  let senast = performance.now();
  let raf = 0;
  function loop(nu) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min((nu - senast) / 1000, 0.1);
    senast = nu;
    for (const r of rorliga.values()) {
      const mal = r.oppen ? 1 : 0;
      if (r.t !== mal) {
        r.t = mal > r.t ? Math.min(1, r.t + dt * 1.6) : Math.max(0, r.t - dt * 1.6);
        tillampa(r);
      }
    }
    const sprMal = sprang.pa ? 1 : 0;
    if (sprang.t !== sprMal) {
      sprang.t = sprMal > sprang.t ? Math.min(1, sprang.t + dt * 1.2) : Math.max(0, sprang.t - dt * 1.2);
      const e = sprang.t * sprang.t * (3 - 2 * sprang.t);
      for (const m of delMesher) m.position.copy(m.userData.bas).addScaledVector(m.userData.spr, e);
    }
    if (kameraAnim) {
      const k = Math.min(1, (nu - kameraAnim.start) / 700);
      const e = 1 - Math.pow(1 - k, 3);
      camera.position.lerpVectors(kameraAnim.fran, kameraAnim.till, e);
      controls.target.lerpVectors(kameraAnim.franMal, mitt, e);
      if (k >= 1) kameraAnim = null;
    }
    controls.update();
    renderer.render(scene, camera);
    visaEtiketter();
  }

  const tmp = new THREE.Vector3();
  function visaEtiketter() {
    const synlig = sprang.t > 0.98;
    etikettLager.hidden = !synlig;
    if (!synlig) {
      if (valdEtikett) { valdEtikett = null; infoRuta.hidden = true; etiketter.forEach((e) => e.el.classList.remove('vald')); }
      return;
    }
    const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight;
    for (const { mesh, el } of etiketter) {
      mesh.localToWorld(tmp.copy(mesh.userData.lokalMitt)).project(camera);
      el.style.transform = `translate(${((tmp.x + 1) / 2) * w}px, ${((1 - tmp.y) / 2) * h}px) translate(-50%, -50%)`;
    }
  }
  raf = requestAnimationFrame(loop);

  return {
    sattVy,
    vaxla,
    /** Slå på/av fri rotation, zoom och panorering med mus/finger. */
    sattFritt(pa) {
      controls.enabled = pa;
      renderer.domElement.style.touchAction = pa ? 'none' : 'pan-y';
    },
    sattAlla(oppen) { for (const id of rorliga.keys()) vaxla(id, oppen); },
    /**
     * Stillbild av sprängskissen för ritningen: { bild (dataURL), bredd, hojd, etiketter: [{ nr, x, y }] }
     * där x/y är pixlar i bilden. Visaren är tänkt att stängas efteråt.
     */
    sprangBild(vy = 'fram', bredd = 1600) {
      for (const r of rorliga.values()) { r.oppen = false; r.t = 0; tillampa(r); }
      sprang.pa = true; sprang.t = 1;
      for (const m of delMesher) m.position.copy(m.userData.bas).add(m.userData.spr);
      scene.updateMatrixWorld(true);
      // Beskär tätt runt de isärdragna delarna.
      const box = new THREE.Box3();
      for (const m of delMesher) box.expandByObject(m);
      const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
      const hojd = Math.round(bredd * Math.min(1, Math.max(0.5, (s.y + 0.25) / (s.x + 0.25))));
      renderer.setPixelRatio(1);
      renderer.setSize(bredd, hojd, false);
      camera.aspect = bredd / hojd;
      camera.updateProjectionMatrix();
      const riktning = new THREE.Vector3(...(VYER[vy] ?? VYER.fram).riktning).normalize();
      const fov = THREE.MathUtils.degToRad(camera.fov);
      const radie = s.length() / 2;
      const avstand = (radie / Math.sin(fov / 2)) * (vy === 'fram' ? 0.62 : 0.8) / Math.min(1, camera.aspect);
      camera.position.copy(c).addScaledVector(riktning, avstand);
      camera.lookAt(c);
      camera.updateMatrixWorld(true);
      renderer.render(scene, camera);
      const lista = etiketter.map(({ mesh, nr }) => {
        mesh.localToWorld(tmp.copy(mesh.userData.lokalMitt)).project(camera);
        return { nr, x: ((tmp.x + 1) / 2) * bredd, y: ((1 - tmp.y) / 2) * hojd };
      });
      return { bild: renderer.domElement.toDataURL('image/jpeg', 0.88), bredd, hojd, etiketter: lista };
    },
    /** Sprängskiss på/av. Stänger dörrar och luckor och backar kameran så att allt syns. */
    sattSprang(pa) {
      sprang.pa = pa;
      if (pa) for (const id of rorliga.keys()) vaxla(id, false);
      sattVy(aktuellVy);
    },
    arOppen: (id) => rorliga.get(id)?.oppen ?? false,
    bild: () => renderer.domElement.toDataURL('image/png'),
    stang() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      renderer.domElement.remove();
      etikettLager.remove();
      scene.traverse((o) => { o.geometry?.dispose(); if (o.material && o.material !== kantMaterial) o.material.dispose(); });
      kantMaterial.dispose();
      renderer.dispose();
    },
  };
}
