/* La visionneuse 3D : on tourne, on zoome, on affiche le maillage. Un seul moteur pour tout le site, il se déplace d'une page à l'autre.
   ouvrir(boite, { fichier, depart, haut, sol }, avance) charge le modèle et rend les commandes { zoom, recentrer, maillage, actif, ajuster, faces }. */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { herbe } from "./herbe.js";

const TEL = document.documentElement.classList.contains("tel"), CALME = matchMedia("(prefers-reduced-motion: reduce)").matches;
let R = null;

/* Retrouve les vraies arêtes : un modèle web est découpé en triangles, on cache la diagonale de chaque carré. */
function aretes(geo, matrice) {
  const p = geo.attributes.position, idx = geo.index, n = idx ? idx.count : p.count, cle = new Map(), id = new Int32Array(p.count), P = [], v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(matrice); const k = `${Math.round(v.x * 4e3)},${Math.round(v.y * 4e3)},${Math.round(v.z * 4e3)}`; let j = cle.get(k); if (j === undefined) { j = P.length / 3; cle.set(k, j); P.push(v.x, v.y, v.z); } id[i] = j; }
  const N = P.length / 3, map = new Map(), nor = [], lg = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), g = (o, i) => o.set(P[3 * i], P[3 * i + 1], P[3 * i + 2]); let tris = 0;
  for (let i = 0; i < n; i += 3) {
    const t = [0, 1, 2].map(k => id[idx ? idx.getX(i + k) : i + k]); if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) continue;
    g(a, t[0]); g(b, t[1]); g(c, t[2]); const L = [a.distanceToSquared(b), b.distanceToSquared(c), c.distanceToSquared(a)]; lg.push(L.indexOf(Math.max(...L)));
    b.sub(a); c.sub(a); const no = b.cross(c).normalize(); nor.push(no.x, no.y, no.z);
    for (let k = 0; k < 3; k++) { const u = t[k], w = t[(k + 1) % 3], q = u < w ? u * N + w : w * N + u, e = map.get(q); if (e) e.push(tris, k); else map.set(q, [tris, k]); } tris++;
  }
  const S = []; let diag = 0;
  for (const [q, e] of map) {
    if (e.length === 4) { const [i, k, j, l] = e; if (lg[i] === k && lg[j] === l && nor[3 * i] * nor[3 * j] + nor[3 * i + 1] * nor[3 * j + 1] + nor[3 * i + 2] * nor[3 * j + 2] > .9) { diag++; continue; } }
    const w = q % N, u = (q - w) / N; S.push(P[3 * u], P[3 * u + 1], P[3 * u + 2], P[3 * w], P[3 * w + 1], P[3 * w + 2]);
  }
  return { S, faces: tris - diag };
}

function creer() {
  const canvas = document.createElement("canvas"), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .02, 60); scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  const soleil = new THREE.DirectionalLight("#fff1dd", 2.6); soleil.position.set(-4, 7, 5); soleil.castShadow = true; soleil.shadow.mapSize.set(2048, 2048);
  Object.assign(soleil.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 1, far: 20 }); soleil.shadow.bias = -.0005; soleil.shadow.normalBias = .01;
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: .34 })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; sol.visible = false;
  scene.add(soleil, soleil.target, sol, new THREE.HemisphereLight("#fff", "#b9a88f", .4));
  const C = new OrbitControls(camera, canvas); C.enableDamping = !CALME; C.dampingFactor = .08; C.enablePan = true; C.rotateSpeed = .8; C.zoomSpeed = 1.1; C.autoRotateSpeed = 1.1;
  canvas.style.touchAction = "pan-y";
  const cache = new Map(); let vu = null, sale = true, actif = false, base = null, avant = 0, cible = null;
  const argile = new THREE.MeshStandardMaterial({ color: "#c9ccd2", roughness: .9, metalness: 0, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, side: THREE.DoubleSide }), trait = new THREE.LineBasicMaterial({ color: "#1b3a8f", transparent: true, opacity: .62 });

  // La molette fait défiler la page tant qu'on n'a pas cliqué sur le modèle.
  canvas.addEventListener("wheel", e => { if (!actif) e.stopImmediatePropagation(); }, { capture: true, passive: true });
  C.addEventListener("start", () => { C.autoRotate = false; actif = true; cible = null; }); C.addEventListener("change", () => { sale = true; });
  canvas.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && !canvas.closest(".grand")) actif = false; });

  function taille() { const b = canvas.parentElement; if (!b) return; const w = b.clientWidth, h = b.clientHeight; if (!w || !h) return; const pr = Math.min(devicePixelRatio || 1, TEL ? 1.6 : 1.8);
    if (canvas.width !== Math.floor(w * pr) || canvas.height !== Math.floor(h * pr)) { renderer.setPixelRatio(pr); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); sale = true; } }
  const recul = r => r / Math.sin(Math.min(camera.fov * Math.PI / 360, Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect))) * .92;
  function cadrer() { if (!vu) return; const { r, c } = vu.userData, o = base, d = recul(r); C.target.copy(c); C.minDistance = r * .35; C.maxDistance = d * 1.9; C.maxPolarAngle = o.libre ? Math.PI : 1.53;
    const az = -o.depart; camera.position.set(c.x + Math.sin(az) * Math.cos(o.haut) * d, c.y + Math.sin(o.haut) * d, c.z + Math.cos(az) * Math.cos(o.haut) * d); C.autoRotate = !CALME; C.update(); sale = true; }
  (function boucle(t) { requestAnimationFrame(boucle); const dt = Math.min(.05, (t - avant) / 1000 || 0); avant = t; if (!vu || !canvas.isConnected || document.hidden || !visible) return;
    if (cible) { const v = camera.position.clone().sub(C.target), l = v.length(), n = l + (cible - l) * (1 - Math.exp(-dt * 10)); camera.position.copy(C.target).add(v.multiplyScalar(n / l)); if (Math.abs(n - cible) < .004) cible = null; sale = true; }
    C.update(dt); if (sale) { sale = false; renderer.render(scene, camera); } })(0);
  let visible = true; new IntersectionObserver(l => { visible = l.at(-1).isIntersecting; sale = true; }).observe(canvas); new ResizeObserver(() => { taille(); }).observe(canvas);

  const gltf = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath("https://cdn.jsdelivr.net/npm/three@0.161.0/examples/jsm/libs/draco/gltf/"));
  const charger = (f, avance) => { if (!cache.has(f)) cache.set(f, new Promise((ok, non) => gltf.load(f, ({ scene: m }) => {
    m.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; for (const x of [].concat(o.material)) { x.envMapIntensity = .6; if (x.map) x.map.anisotropy = 8; if (x.transparent) { x.depthWrite = false; o.castShadow = false; } } });
    herbe(m, TEL ? 12 : 30);
    const b = new THREE.Box3().setFromObject(m), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()), k = 2.7 / Math.max(s.x, s.y, s.z), g = new THREE.Group();
    m.scale.multiplyScalar(k); m.position.set(-c.x * k, -b.min.y * k, -c.z * k); g.add(m); const jardin = !!m.getObjectByName("herbe"), cible = new THREE.Vector3(0, s.y * k / 2, 0);
    if (jardin) { const v = new THREE.Vector3(), t = new THREE.Vector3(); let n = 0; g.updateMatrixWorld(true); m.traverse(o => { if (!o.isMesh || o.isInstancedMesh || /pelouse|haie|arbre/i.test(o.name)) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += 40) { t.add(v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)); n++; } }); t.divideScalar(n || 1); cible.set(t.x, s.y * k * .4, t.z); }   // on vise la maison, pas le milieu du terrain
    g.userData = { r: Math.hypot(s.x, s.y, s.z) * k / 2 * (jardin ? .54 : s.y > Math.max(s.x, s.z) ? (TEL ? 1.42 : 1.1) : .96), c: cible }; ok(g);
  }, e => avance?.(e.total ? e.loaded / e.total : 0), non)).catch(e => { cache.delete(f); throw e; })); return cache.get(f); };

  function fil(g) {                                                       // prépare la version « maillage » du modèle, une seule fois
    if (g.userData.fil) return g.userData.fil; g.updateMatrixWorld(true); const F = new THREE.Group(); let faces = 0; const inv = g.matrixWorld.clone().invert(), A = [];
    g.traverse(o => { if (!o.isMesh || o.isInstancedMesh) return; const mt = inv.clone().multiply(o.matrixWorld), r = aretes(o.geometry, mt); faces += /^LEGER/.test(o.name) ? (o.geometry.index?.count || o.geometry.attributes.position.count) / 6 : r.faces;   // LEGER = tout en carrés, compte exact
      const l = new THREE.BufferGeometry(); l.setAttribute("position", new THREE.Float32BufferAttribute(r.S, 3)); F.add(new THREE.LineSegments(l, trait)); const q = new THREE.Mesh(o.geometry, argile); q.applyMatrix4(mt); q.receiveShadow = q.castShadow = true; A.push(q); });
    if (A.length) F.add(...A); F.visible = false; g.add(F); g.userData.fil = F; g.userData.faces = faces; return F;
  }
  return {
    canvas, charger, taille,
    mettre(g, o) { if (vu) { scene.remove(vu); this.maillage(false); } vu = g; if (!g) return; base = { depart: o.depart ?? -.5, haut: o.haut ?? .42, libre: o.haut === 0 }; scene.add(g); sol.visible = !!o.sol; taille(); cadrer(); renderer.shadowMap.needsUpdate = true; actif = false; sale = true; },
    zoom(f) { const l = cible || camera.position.distanceTo(C.target); cible = Math.min(C.maxDistance, Math.max(C.minDistance, l * f)); C.autoRotate = false; if (CALME) { const v = camera.position.clone().sub(C.target); camera.position.copy(C.target).add(v.setLength(cible)); cible = null; } sale = true; },
    recentrer() { cible = null; cadrer(); }, actif(oui) { actif = oui; canvas.style.touchAction = oui ? "none" : "pan-y"; },
    maillage(oui) { if (!vu) return 0; const F = oui ? fil(vu) : vu.userData.fil; if (F) { F.visible = oui; vu.children.forEach(x => { if (x !== F) x.visible = !oui; }); } renderer.shadowMap.needsUpdate = true; sale = true; return vu.userData.faces || 0; }
  };
}
export async function ouvrir(boite, o, avance) {
  R ||= creer(); R.mettre(null); boite.prepend(R.canvas); R.canvas.style.touchAction = "pan-y"; const g = await R.charger(o.fichier, avance);
  if (!boite.isConnected || R.canvas.parentElement !== boite) return null; R.mettre(g, o); return R;
}
