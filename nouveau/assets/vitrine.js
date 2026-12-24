/* La visionneuse 3D des maisons, dans la fenêtre « Modèles 3D ». montrer(boite, fichier, angle de départ) y place le modèle ; on le fait tourner en glissant. */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { herbe } from "./herbe.js";

const TEL = document.documentElement.classList.contains("tel");   // sur téléphone : moins de brins d'herbe et image plus légère
let R = null;
function creer() {
  const canvas = document.createElement("canvas"), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, .1, 60), pivot = new THREE.Group();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  const soleil = new THREE.DirectionalLight("#fff1dd", 2.4); soleil.position.set(-4, 7, 5); soleil.castShadow = true; soleil.shadow.mapSize.set(2048, 2048);
  Object.assign(soleil.shadow.camera, { left: -2.2, right: 2.2, top: 2.2, bottom: -2.2, near: 1, far: 20 }); soleil.shadow.bias = -.0005; soleil.shadow.normalBias = .01;
  // Le soleil tourne avec la maison : l'image de l'ombre, calculée une fois au chargement, reste la bonne.
  // Mais sa position doit suivre à chaque image (caler l'ombre), sinon la maison projette une copie fantôme d'elle-même.
  const calerOmbre = () => { soleil.updateWorldMatrix(true, false); soleil.target.updateWorldMatrix(true, false); soleil.shadow.updateMatrices(soleil); };
  pivot.add(soleil, soleil.target); scene.add(pivot, new THREE.HemisphereLight("#fff", "#b9a88f", .4));
  const cache = {}; let tourne = -.5, prise = null, libre = true, avant = 0, vu = null;
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  canvas.style.touchAction = "pan-y";
  canvas.addEventListener("pointerdown", e => { prise = { x: e.clientX, a: tourne }; libre = false; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", e => { if (prise) { tourne = prise.a + (e.clientX - prise.x) * .009; dessiner(); } });
  for (const n of ["pointerup", "pointercancel"]) canvas.addEventListener(n, () => { prise = null; });
  function dessiner() {
    const b = canvas.parentElement; if (!b || !vu) return;
    const w = b.clientWidth, h = b.clientHeight; if (!w || !h) return;
    const pr = Math.min(devicePixelRatio, TEL ? 1.5 : 1.75); if (canvas.width !== Math.floor(w * pr) || canvas.height !== Math.floor(h * pr)) { renderer.setPixelRatio(pr); renderer.setSize(w, h, false); }
    camera.aspect = w / h; const d = 5.7 * Math.max(1, 1.45 / camera.aspect); camera.position.set(0, d * .52, d * .86); camera.lookAt(0, .12, 0); camera.updateProjectionMatrix();
    pivot.rotation.y = tourne; calerOmbre(); renderer.render(scene, camera);
  }
  (function boucle(t) { requestAnimationFrame(boucle); const dt = Math.min(.05, (t - avant) / 1000 || 0); avant = t; if (libre && !calme && vu && canvas.isConnected && !document.hidden) { tourne += dt * .22; dessiner(); } })(0);
  const gltf = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath("https://cdn.jsdelivr.net/npm/three@0.161.0/examples/jsm/libs/draco/gltf/"));
  const charger = f => cache[f] ||= gltf.loadAsync(f).then(({ scene: m }) => {
    m.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; for (const x of [].concat(o.material)) { x.envMapIntensity = .55; if (x.transparent) { x.depthWrite = false; o.castShadow = false; } } });
    herbe(m, TEL ? 12 : 30);
    const b = new THREE.Box3().setFromObject(m), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()), k = 2.7 / Math.max(s.x, s.z), g = new THREE.Group();
    m.scale.setScalar(k); m.position.set(-c.x * k, -b.min.y * k, -c.z * k); g.add(m); return g;
  }).catch(e => { delete cache[f]; throw e; });
  new ResizeObserver(() => dessiner()).observe(canvas);
  return { canvas, charger, mettre(g, depart = -.5) { if (vu) pivot.remove(vu); vu = g; if (g) pivot.add(g); tourne = depart; libre = true; renderer.shadowMap.needsUpdate = true; dessiner(); } };
}
export async function montrer(boite, fichier, depart) {
  R ||= creer(); R.mettre(null); boite.prepend(R.canvas);
  const g = await R.charger(fichier);
  if (boite.isConnected && R.canvas.parentElement === boite) R.mettre(g, depart);
}
