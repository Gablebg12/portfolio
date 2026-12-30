/* La même visionneuse, mais avec des photos du modèle prises tout autour (rendu et maillage).
   Sert pour Luffy : la forme de départ vient d'un jeu, donc le fichier 3D n'est pas mis en ligne, on n'en montre que des images.
   ouvrir(boite, { fichier: dossier, nb, faces }, avance) rend les mêmes commandes que vitrine.js : { zoom, recentrer, maillage, actif }. */
const CALME = matchMedia("(prefers-reduced-motion: reduce)").matches, TEL = document.documentElement.classList.contains("tel"), series = new Map();

/* Charge les images de plus en plus finement : une sur huit d'abord, puis les autres. On peut tourner tout de suite. */
function serie(dossier, nb, suffixe) {
  const cle = dossier + suffixe; if (series.has(cle)) return series.get(cle);
  const im = new Array(nb), ordre = [], ecoute = new Set(); for (const pas of [8, 4, 2, 1]) for (let i = 0; i < nb; i += pas) if (!ordre.includes(i)) ordre.push(i);
  const s = { im, faites: 0, ecoute, pret: null }; let ok, non; s.pret = new Promise((a, b) => { ok = a; non = b; }); const seuil = Math.ceil(nb / 8); let rate = 0;
  const suivante = async () => { while (ordre.length) { const i = ordre.shift(), x = new Image(); x.src = `${dossier}${suffixe}${String(i).padStart(2, "0")}.webp`; try { await x.decode(); im[i] = x; s.faites++; ecoute.forEach(f => f()); if (s.faites === seuil) ok(); } catch { if (++rate > seuil) { series.delete(cle); non(Error("images du tour introuvables")); return; } } } };
  for (let k = 0; k < 4; k++) suivante(); series.set(cle, s); return s;
}
export async function ouvrir(boite, { fichier, nb, faces }, avance) {
  boite.querySelectorAll("canvas").forEach(c => c.remove()); const canvas = document.createElement("canvas"), g = canvas.getContext("2d"); boite.prepend(canvas); canvas.style.touchAction = "pan-y";
  if (TEL) fichier += "tel/"; const rendu = serie(fichier, nb, "r"); let S = rendu, angle = 0, vit = 0, k = 1, kv = 1, dx = 0, dy = 0, auto = !CALME, actif = false, sale = true, avant = 0, visible = true; const doigts = new Map(); let ecart = 0;
  const redessiner = () => { sale = true; }, suivi = () => { avance?.(Math.min(1, rendu.faites / Math.ceil(nb / 8))); sale = true; }; rendu.ecoute.add(suivi); await rendu.pret; if (!boite.isConnected || canvas.parentElement !== boite) return null;
  const borner = () => { const m = Math.max(0, (k - 1) / 2); dx = Math.max(-m, Math.min(m, dx)); dy = Math.max(-m, Math.min(m, dy)); };
  function proche(i) { for (let d = 0; d < nb; d++) for (const j of [i + d, i - d]) { const x = S.im[(j % nb + nb) % nb]; if (x) return x; } }
  function dessiner() {
    const pr = Math.min(devicePixelRatio || 1, 2), W = Math.round(boite.clientWidth * pr), H = Math.round(boite.clientHeight * pr); if (!W || !H) return; if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    const x = proche(Math.round(angle / 360 * nb)); g.clearRect(0, 0, W, H); if (!x) return; const t = Math.min(H * (TEL && !boite.classList.contains("grand") ? .8 : .98), W * 1.12) * k;   /* sur téléphone, les boutons ne couvrent pas les pieds */ g.imageSmoothingQuality = "high"; g.drawImage(x, W / 2 - t / 2 + dx * t / k, H / 2 - t / 2 + dy * t / k, t, t);
  }
  (function boucle(t) { if (!canvas.isConnected) { rendu.ecoute.delete(suivi); return; } requestAnimationFrame(boucle); const dt = Math.min(.05, (t - avant) / 1000 || 0); avant = t; if (!visible || document.hidden) return;
    if (auto) { angle += dt * 26; sale = true; } else if (Math.abs(vit) > .5 && !doigts.size) { angle += vit * dt; vit *= Math.exp(-dt * 4.5); sale = true; }
    if (Math.abs(kv - k) > .002) { k += (kv - k) * (CALME ? 1 : 1 - Math.exp(-dt * 11)); borner(); sale = true; } if (sale) { sale = false; dessiner(); } })(0);
  new IntersectionObserver(l => { visible = l.at(-1).isIntersecting; sale = true; }).observe(canvas); new ResizeObserver(redessiner).observe(boite);
  const zoom = f => { kv = Math.max(1, Math.min(4.5, kv / f)); auto = false; sale = true; canvas.style.touchAction = kv > 1.02 || boite.classList.contains("grand") ? "none" : "pan-y"; };
  canvas.addEventListener("pointerdown", e => { canvas.setPointerCapture(e.pointerId); doigts.set(e.pointerId, [e.clientX, e.clientY]); auto = false; vit = 0; actif = true; if (doigts.size === 2) { const [a, b] = [...doigts.values()]; ecart = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  canvas.addEventListener("pointermove", e => { const p = doigts.get(e.pointerId); if (!p) return; const x = e.clientX - p[0], y = e.clientY - p[1]; doigts.set(e.pointerId, [e.clientX, e.clientY]);
    if (doigts.size === 2) { const [a, b] = [...doigts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (ecart) { zoom(ecart / d); k = kv; } ecart = d; } else { const v = x / boite.clientWidth * (TEL ? 300 : 260) / Math.sqrt(k); angle -= v; vit = -v * 60 * .8; }
    if (k > 1.02) { const t = Math.min(boite.clientHeight, boite.clientWidth * 1.12); dy += y / t; borner(); } sale = true; });
  const lacher = e => { doigts.delete(e.pointerId); ecart = 0; }; canvas.addEventListener("pointerup", lacher); canvas.addEventListener("pointercancel", lacher);
  canvas.addEventListener("wheel", e => { if (!actif) return; e.preventDefault(); zoom(e.deltaY > 0 ? 1.12 : 1 / 1.12); }, { passive: false }); canvas.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && !canvas.closest(".grand")) actif = false; });
  // deux doigts : c'est nous qui zoomons, pas le navigateur
  canvas.addEventListener("touchmove", e => { if (e.touches.length > 1 || k > 1.02) e.preventDefault(); }, { passive: false });
  return { zoom, recentrer() { kv = 1; dx = dy = 0; angle = 0; vit = 0; auto = !CALME; sale = true; }, actif(oui) { actif = oui; canvas.style.touchAction = oui ? "none" : "pan-y"; }, maillage(oui) { S = oui ? serie(fichier, nb, "f") : rendu; S.ecoute.add(redessiner); sale = true; return faces || 0; } };
}
