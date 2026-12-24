/* La version téléphone : un téléphone posé sur une table, vu de dessus, et une main qui touche l'écran.
   L'image de l'écran est du vrai HTML (app.js) placé DERRIÈRE ce canevas : la dalle 3D est un trou transparent
   qui ne garde que l'ombre de la main. Unité : le centimètre. x à droite, y en haut de l'écran, z vers le visiteur. */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { C } from "./couleurs.js";

const GRAND = 15, DIST = 62, COIN = 1.05, MAIN = .78;           // grand côté de l'écran, recul, arrondi des coins, taille de la main
const mat = (color, roughness = .6, plus = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...plus });
function arrondi(w, h, r) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s;
}

export async function creerTelephone({ canvas, surCadre }) {
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  const camera = new THREE.PerspectiveCamera(30, 1, 20, 120); camera.position.z = DIST;
  const pose = (geo, m, x = 0, y = 0, z = 0, parent = scene) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };

  pose(new THREE.PlaneGeometry(160, 160), mat(C.mur, .9), 0, 0, -1).castShadow = false;

  /* ---------- le téléphone : refait quand ses proportions changent ---------- */
  const tel = new THREE.Group(); scene.add(tel);
  const coque = mat(C.ivoire, .38), verre = mat("#07080b", .3), bouton = mat(C.accent, .5);
  const trou = new THREE.ShadowMaterial({ color: 0, opacity: .42, blending: THREE.NoBlending });
  let lw = 0, lh = 0;
  function refaire(w, h) {
    if (Math.abs(w - lw) + Math.abs(h - lh) < .01) return; lw = w; lh = h;
    tel.children.slice().forEach(o => { o.geometry.dispose(); tel.remove(o); });
    pose(new THREE.ExtrudeGeometry(arrondi(w + .56, h + .56, COIN + .28), { depth: .7, bevelThickness: .12, bevelSize: .12, bevelSegments: 4, curveSegments: 14 }), coque, 0, 0, -.84, tel);
    pose(new THREE.ShapeGeometry(arrondi(w + .4, h + .4, COIN + .2), 16), verre, 0, 0, .01, tel).castShadow = false;
    const t = pose(new THREE.ShapeGeometry(arrondi(w, h, COIN), 16), trou, 0, 0, .03, tel); t.castShadow = false; t.renderOrder = 5;
    pose(new RoundedBoxGeometry(.3, 1.7, .4, 2, .1), bouton, w / 2 + .4, h * .2, -.45, tel);
    for (const y of [.26, .13]) pose(new RoundedBoxGeometry(.3, 1.3, .4, 2, .1), coque, -w / 2 - .4, h * y, -.45, tel);
  }

  /* ---------- lumières ---------- */
  const ciel = new THREE.HemisphereLight("#fff1e2", "#7d5340", 0), soleil = new THREE.DirectionalLight("#fff0da", 0), nuit = new THREE.DirectionalLight("#8fa8ff", 0);
  ciel.position.set(0, 0, 1); nuit.position.set(10, 14, 30); soleil.position.set(-17, 24, 42); soleil.castShadow = true; soleil.shadow.mapSize.set(1024, 1024);
  Object.assign(soleil.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 10, far: 90 }); soleil.shadow.bias = -.0006; soleil.shadow.normalBias = .05; soleil.shadow.radius = 5;
  scene.add(ciel, soleil, nuit);

  /* ---------- la main : son origine est le bout de l'index ---------- */
  const main = new THREE.Group(), poignet = new THREE.Group(); main.add(poignet); main.scale.setScalar(MAIN); scene.add(main);
  const teintes = { peau: mat(C.peau, .55, { vertexColors: true }), ongle: mat("#efc3ab", .35), manche: mat(C.manche, .92, { side: THREE.DoubleSide }) };
  const gltf = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath("https://cdn.jsdelivr.net/npm/three@0.161.0/examples/jsm/libs/draco/gltf/"));
  const pret = gltf.loadAsync("media/bureau/doigt.glb").then(({ scene: m }) => {
    m.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.material = teintes[o.material.name] || o.material; } });
    m.rotation.x = Math.PI / 2; poignet.add(m); eclairer(); reveiller();
  });

  let L = 1, H = 1, but = null, cadre = null, repos = { x: 0, y: 0 }, jour = 0, jourBut = 0;
  const m = { x: 0, y: 0, z: 1.6 }; let geste = null;             // la main, en pixels, et sa hauteur au-dessus de l'écran
  function projeter(r) {
    const ppu = Math.max(r.w, r.h) / GRAND; refaire(r.w / ppu, r.h / ppu);
    camera.fov = 2 * Math.atan(H / 2 / (ppu * DIST)) * 180 / Math.PI; camera.aspect = L / H;
    const px = r.x + r.w / 2, py = r.y + r.h / 2; camera.setViewOffset(L, H, L / 2 - px, H / 2 - py, L, H);
    const q = 1 - m.z / DIST;                                     // la perspective décale ce qui est au-dessus de l'écran
    main.position.set((m.x - px) / ppu * q, (py - m.y) / ppu * q, m.z);
    main.rotation.z = .5 + .42 * Math.min(1, Math.max(0, m.x / L)); poignet.rotation.x = .05 + .03 * m.z;
  }
  function eclairer() {
    ciel.intensity = .5 + .5 * jour; soleil.intensity = 2.5 * jour; nuit.intensity = 1.1 * (1 - jour);
    const e = .06 + .44 * jour; scene.traverse(o => { if (o.material) o.material.envMapIntensity = e; });
  }

  const doux = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
  function bougerMain(t) {                                        // aller, appui, retour sur le côté
    if (!geste) { m.x = repos.x; m.y = repos.y; m.z = 1.6; return false; }
    const g = geste, d = t - g.t0;
    if (d < g.aller) { const e = doux(Math.max(0, d) / g.aller); m.x = g.de.x + (g.x - g.de.x) * e; m.y = g.de.y + (g.y - g.de.y) * e; m.z = g.de.z * (1 - e) + Math.sin(e * Math.PI) * .9; return true; }
    if (d < g.aller + 110) { m.x = g.x; m.y = g.y; m.z = 0; return true; }
    const f = Math.min(1, (d - g.aller - 110) / 460), e = doux(f); m.x = g.x + (repos.x - g.x) * e; m.y = g.y + (repos.y - g.y) * e; m.z = 1.6 * e + Math.sin(e * Math.PI) * .7;
    if (f === 1) geste = null; return true;
  }

  let avant = 0, eveil = 0, sale = true;
  const reveiller = (ms = 300) => { sale = true; eveil = Math.max(eveil, performance.now() + ms); };
  function image(t) {
    requestAnimationFrame(image);
    const dt = Math.min(.05, (t - avant) / 1000 || .016); avant = t;
    if (document.hidden) { sale = true; return; }
    if (!but || (!sale && t > eveil)) return; sale = false;
    const k = v => calme ? 1 : 1 - Math.exp(-dt * v); let bouge = bougerMain(t);
    for (const c in but) { const d = but[c] - cadre[c]; if (Math.abs(d) > .05) { cadre[c] += d * k(8); bouge = true; } else cadre[c] = but[c]; }
    if (Math.abs(jourBut - jour) > .002) { jour += (jourBut - jour) * k(4); eclairer(); bouge = true; }
    if (bouge) reveiller();
    projeter(cadre); surCadre(cadre); renderer.render(scene, camera);
  }
  eclairer(); requestAnimationFrame(image);
  document.addEventListener("visibilitychange", () => reveiller());

  return {
    pret,
    cadrer(r, direct, cote) { L = innerWidth; H = innerHeight; repos = cote; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(L, H, false); but = { ...r }; if (direct || !cadre) cadre = { ...r }; reveiller(); },
    toucher(x, y) {                                               // promesse tenue au moment du contact
      if (calme) return Promise.resolve();
      const aller = Math.min(330, 170 + Math.hypot(x - m.x, y - m.y) * .3); geste = { x, y, de: { ...m }, t0: performance.now(), aller }; reveiller();
      return new Promise(ok => setTimeout(ok, aller + 40));
    },
    allumer(oui) { jourBut = oui ? 1 : 0; reveiller(); }
  };
}
