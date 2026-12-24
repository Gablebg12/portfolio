/* La pièce en 3D : le bureau, l'écran, le clavier, et la main qui suit le curseur.
   L'image de l'écran est du vrai HTML (app.js), posé pile sur l'écran 3D : la caméra regarde droit devant,
   donc l'écran reste un rectangle parfait. Unité : le centimètre. */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { C } from "./couleurs.js";

const HE = 34, BAS = 6.6, MENTON = 2.7, DIST = 85, OEIL = 31;     // hauteur de dalle, bas de dalle, menton, recul, hauteur des yeux

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mat = (color, roughness = .6, plus = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...plus });

function texBois() {
  const c = document.createElement("canvas"); c.width = 2048; c.height = 1024; const g = c.getContext("2d");
  let s = 91; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  g.fillStyle = C.bois; g.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 620; i++) {
    const y = r() * 1024, a = 2 + r() * 8, f = r() * 6, k = .003 + r() * .004;
    g.strokeStyle = r() < .55 ? `rgba(112,66,28,${.03 + r() * .12})` : `rgba(255,228,184,${.03 + r() * .11})`; g.lineWidth = .6 + r() * 2.2; g.beginPath();
    for (let x = 0; x <= 2048; x += 32) g.lineTo(x, y + Math.sin(x * k + f) * a);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export async function creerBureau({ canvas, surCadre }) {
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#160d0c");
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  const camera = new THREE.PerspectiveCamera(30, 1, 5, 400);
  const pose = (geo, m, x = 0, y = 0, z = 0, parent = scene) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };

  /* ---------- la pièce ---------- */
  pose(new THREE.PlaneGeometry(500, 220), mat(C.mur, .95), 0, 60, -34).castShadow = false;
  const plan = mat("#fff", .55, { map: texBois() });
  pose(new THREE.BoxGeometry(260, 4, 110), plan, 0, -2, 20);
  pose(new RoundedBoxGeometry(30, .3, 25, 2, .14), mat(C.tapis, .95), 0, .15, 0).name = "tapis";
  const tapis = scene.getObjectByName("tapis");

  // écran : la coque est refaite quand ses proportions changent
  const moniteur = new THREE.Group(); scene.add(moniteur);
  const coque = mat(C.ivoire, .45), dalle = new THREE.MeshStandardMaterial({ color: "#07080b", roughness: .22 });
  pose(new RoundedBoxGeometry(7, 26, 2.4, 3, .6), coque, 0, 12.5, -5.2);
  pose(new RoundedBoxGeometry(27, 1.1, 17, 3, .5), coque, 0, .55, -4.5);
  let aspect = 0;
  function refaire(a) {
    if (Math.abs(a - aspect) < .002) return; aspect = a;
    moniteur.children.slice().forEach(o => { o.geometry.dispose(); moniteur.remove(o); });
    const l = HE * a;
    pose(new RoundedBoxGeometry(l + 2.6, HE + 1.3 + MENTON, 3.6, 4, 1), coque, 0, BAS + HE / 2 + (1.3 - MENTON) / 2, -1.9, moniteur);
    pose(new THREE.PlaneGeometry(l + .3, HE + .3), dalle, 0, BAS + HE / 2, -.08, moniteur).castShadow = false;
  }

  // clavier
  const clavier = new THREE.Group(); scene.add(clavier);
  pose(new RoundedBoxGeometry(36, 1.1, 13, 3, .5), coque, 0, .75, 0, clavier).rotation.x = .04;
  const rangs = [[14, 0], [14, .3], [13, .6], [12, 1.1], [7, 0]], touches = [];
  rangs.forEach(([n], j) => { const pas = 34 / n; for (let i = 0; i < n; i++) if (j < 4) touches.push([-17 + pas * (i + .5), -4.7 + j * 2.35, pas - .36, (i === 0 || i === n - 1) && j > 0 || (j === 0 && i === 0)]); });
  for (const [x, l] of [[-14.5, 4.6], [-9.6, 4.4], [1, 15.8], [11.7, 4.4], [15.2, 3]]) touches.push([x, 4.7, l, false]);
  const mt = mat(C.touche, .6), ma = mat(C.accent, .55);
  for (const [x, z, l, acc] of touches) pose(new RoundedBoxGeometry(l, .9, 2, 2, .22), acc ? ma : mt, x, 1.45 - z * .04, z, clavier);

  /* ---------- lumières ---------- */
  const ciel = new THREE.HemisphereLight("#ffe9d6", "#6b4632", 0);
  const soleil = new THREE.DirectionalLight("#fff0da", 0); soleil.position.set(-48, 80, 60); soleil.target.position.set(4, 0, 4); soleil.castShadow = true;
  soleil.shadow.mapSize.set(2048, 2048); Object.assign(soleil.shadow.camera, { left: -75, right: 75, top: 60, bottom: -50, near: 5, far: 220 });
  soleil.shadow.bias = -.0005; soleil.shadow.normalBias = .12; soleil.shadow.radius = 5;
  const nuit = new THREE.DirectionalLight("#8fa8ff", 0); nuit.position.set(50, 60, 40);
  const lueur = new THREE.PointLight("#cfdcff", 0, 0, 1.6); lueur.position.set(0, 24, 14);
  scene.add(ciel, soleil, soleil.target, nuit, lueur);

  /* ---------- la main ---------- */
  const main = new THREE.Group(); scene.add(main);
  let index = null;
  const gltf = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath("https://cdn.jsdelivr.net/npm/three@0.161.0/examples/jsm/libs/draco/gltf/"));
  const teintes = { peau: mat(C.peau, .55), ongle: mat("#efc3ab", .35), manche: mat(C.manche, .92, { side: THREE.DoubleSide }), souris: mat(C.ivoire, .35), noir: mat("#15171c", .5) };
  const pret = gltf.loadAsync("media/bureau/main.glb").then(({ scene: m }) => {
    m.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; o.material = teintes[o.material.name] || o.material; if (o.morphTargetInfluences?.length) index = o; });
    main.add(m); eclairer(); reveiller();
  });
  // la 4L posée à côté de l'écran (inutile dans une petite fenêtre : elle serait hors champ)
  if (innerWidth > 900) gltf.loadAsync("media/atelier/4l.glb").then(({ scene: m }) => {
    const rouge = new THREE.MeshPhysicalMaterial({ color: "#f3f0e8", roughness: .45, clearcoat: .2 }), b = new THREE.Box3().setFromObject(m), k = 17 / (b.max.x - b.min.x);
    m.traverse(o => { if (o.isMesh) { o.material = rouge; o.castShadow = o.receiveShadow = true; } });
    m.scale.setScalar(k); const g = new THREE.Group(); m.position.y = -b.min.y * k; g.add(m); g.position.set(-46, 0, -3); g.rotation.y = .55; scene.add(g); eclairer(); reveiller();
  }).catch(() => {});

  /* ---------- cadrage : on part du rectangle voulu pour l'écran, en pixels, et on en déduit la caméra ---------- */
  let L = 1, H = 1, but = null, cadre = null, jour = 0, jourBut = 0, enfonce = 0, appui = 0;
  const cible = { u: .5, v: .6 }, lieu = { u: .5, v: .6 };
  function projeter(r) {
    refaire(r.w / r.h);
    const ppu = r.h / HE; camera.fov = 2 * Math.atan(H / 2 / (ppu * DIST)) * 180 / Math.PI; camera.aspect = L / H;
    camera.position.set(0, OEIL, DIST); camera.rotation.set(0, 0, 0);
    const px = r.x + r.w / 2, py = r.y + r.h / 2 + (BAS + HE / 2 - OEIL) * ppu;
    camera.setViewOffset(L, H, L / 2 - px, H / 2 - py, L, H);
  }
  function placerMain() {
    // dans une fenêtre étroite, la main se rapproche du centre pour rester visible, et pousse le clavier
    const z0 = 13, demi = L / 2 / (cadre.h / HE) * (DIST - z0) / DIST, x0 = Math.max(2, Math.min(22, demi - 7)), ax = Math.min(9, demi * .4);
    main.position.set(x0 + (lieu.u - .5) * ax, .3, z0 + (lieu.v - .5) * 8);
    main.rotation.y = -(lieu.u - .5) * .16 - .02;
    tapis.position.set(x0, .15, z0 - 1); clavier.position.set(-9 - (22 - x0), 0, 15);
    if (index) index.morphTargetInfluences[0] = enfonce;
  }
  function eclairer() {
    ciel.intensity = .3 + .57 * jour; soleil.intensity = 2.5 * jour; nuit.intensity = .55 * (1 - jour); lueur.intensity = 260 * jour;
    const e = .06 + .5 * jour; scene.traverse(o => { if (o.material) o.material.envMapIntensity = e; });
  }

  let avant = 0, eveil = 0, sale = true;
  const reveiller = (ms = 300) => { sale = true; eveil = Math.max(eveil, performance.now() + ms); };
  function image(t) {
    requestAnimationFrame(image);
    const dt = Math.min(.05, (t - avant) / 1000 || .016); avant = t;
    if (document.hidden) { sale = true; return; }
    if (!but || (!sale && t > eveil)) return; sale = false;
    const k = v => calme ? 1 : 1 - Math.exp(-dt * v); let bouge = false;
    if (!cadre) cadre = { ...but };
    for (const c in but) { const d = but[c] - cadre[c]; if (Math.abs(d) > .05) { cadre[c] += d * k(4.5); bouge = true; } else cadre[c] = but[c]; }
    for (const c in cible) { const d = cible[c] - lieu[c]; if (Math.abs(d) > .0005) { lieu[c] += d * k(20); bouge = true; } }
    if (Math.abs(jourBut - jour) > .002) { jour += (jourBut - jour) * k(3.2); eclairer(); bouge = true; }
    const p = t < appui ? 1 : 0; if (Math.abs(p - enfonce) > .01) { enfonce += (p - enfonce) * k(38); bouge = true; } else enfonce = p;
    if (t < appui) bouge = true;
    if (bouge) reveiller();
    projeter(cadre); placerMain(); surCadre(cadre); renderer.render(scene, camera);
  }
  eclairer(); requestAnimationFrame(image);
  document.addEventListener("visibilitychange", () => reveiller());

  return {
    pret,
    cadrer(r, direct) { L = innerWidth; H = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, L < 800 ? 1.6 : 1.75)); renderer.setSize(L, H, false); but = { ...r }; if (direct || !cadre) cadre = { ...r }; reveiller(); },
    curseur(u, v) { cible.u = u; cible.v = v; reveiller(); },
    clic() { appui = performance.now() + 130; reveiller(); },
    allumer(oui) { jourBut = oui ? 1 : 0; reveiller(); }
  };
}
