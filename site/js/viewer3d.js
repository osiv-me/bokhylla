// Del 1: 3D-visualisering med Three.js.
// Bygger scenen direkt från modellens delar. Delar med `rorlig` hamnar i en grupp
// som kan öppnas/stängas (gångjärn = rotation, låda = förflyttning).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { granser } from './modell.js';

const S = 0.001; // mm → meter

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
  }

  // Befintligt i rummet (fönster, element, dörröppning): bara som referens, kan inte klickas.
  for (const d of modell.rum ?? []) {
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
  function sattVy(namn, direkt = false) {
    const v = VYER[namn] ?? VYER.perspektiv;
    const riktning = new THREE.Vector3(...v.riktning).normalize();
    const fov = THREE.MathUtils.degToRad(camera.fov);
    const avstand = (storst / 2) / Math.tan(fov / 2) * 1.35 / Math.min(1, camera.aspect * 1.1);
    const mal = mitt.clone().add(riktning.multiplyScalar(avstand));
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
    if (kameraAnim) {
      const k = Math.min(1, (nu - kameraAnim.start) / 700);
      const e = 1 - Math.pow(1 - k, 3);
      camera.position.lerpVectors(kameraAnim.fran, kameraAnim.till, e);
      controls.target.lerpVectors(kameraAnim.franMal, mitt, e);
      if (k >= 1) kameraAnim = null;
    }
    controls.update();
    renderer.render(scene, camera);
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
    arOppen: (id) => rorliga.get(id)?.oppen ?? false,
    bild: () => renderer.domElement.toDataURL('image/png'),
    stang() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      renderer.domElement.remove();
      scene.traverse((o) => { o.geometry?.dispose(); if (o.material && o.material !== kantMaterial) o.material.dispose(); });
      kantMaterial.dispose();
      renderer.dispose();
    },
  };
}
