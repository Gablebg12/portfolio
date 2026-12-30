/* L'interface : le bureau et ses dossiers, les pages, la navigation. Les textes sont dans data/projets.js. */
import { creerDecor } from "./decor.js";
const D = window.PORTFOLIO, I = D.identite, TEL = document.documentElement.classList.contains("tel"), CALME = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = s => document.querySelector(s), corps = document.body, ecran = $("#ecran"), bureau = $("#bureau"), page = $("#page"), papier = $("#papier"), noir = $("#noir"), loupe = $("#loupe");

/* ---------- petites briques ---------- */
function h(tag, attrs, ...enfants) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) { if (v == null || v === false) continue; if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (k === "html") e.innerHTML = v; else e.setAttribute(k, v === true ? "" : v); }
  e.append(...enfants.flat(3).filter(x => x != null && x !== false)); return e;
}
const TRAITS = {
  cube: '<path d="M12 2.800l8 4.500v9.400l-8 4.500-8-4.500V7.300z"/><path d="M4 7.300l8 4.600 8-4.600M12 11.900v9.300"/>', imprimante: '<path d="M4 3h16v18H4zM4 7h16M9.500 7v2.500h5V7M12 9.500v2"/><path d="M8 18l4-2 4 2M8 18v-2.500l4-2 4 2V18"/>',
  manette: '<path d="M7.500 7h9a5 5 0 0 1 4.900 4l.8 4.200a2.600 2.600 0 0 1-4.600 2L15.800 15H8.200l-1.800 2.200a2.600 2.600 0 0 1-4.600-2L2.600 11a5 5 0 0 1 4.900-4z"/><path d="M7 9.800v3M5.500 11.300h3M15.500 10.500h.01M17.800 12.300h.01"/>', logiciel: '<path d="M3 4h18v16H3zM3 8.500h18M6 6.300h.01M8.500 6.300h.01"/><path d="M10 11.500L7.500 14l2.500 2.500M14 11.500l2.500 2.500-2.500 2.500"/>',
  clap: '<path d="M3 10.500h18V20H3zM3 10.500L2.300 7 19.700 3.400l.7 3.500zM7.300 6l2.500 3.600M12.500 4.900L15 8.500"/>', auto: '<path d="M3 5h6v5H3zM15 14h6v5h-6zM15 4h6v5h-6z"/><path d="M9 7.500h3.500v9H15M12.500 6.500H15"/>',
  moi: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.6-4.600 3.700-7 8-7s7.400 2.400 8 7"/>', cv: '<path d="M6 2.500h8.500L19 7v14.500H6zM14.500 2.500V7H19M9 12h7M9 15h7M9 18h4"/>', mail: '<path d="M3 5.500h18v13H3zM3.500 6l8.500 7 8.500-7"/>', maison: '<path d="M3.500 11L12 4l8.500 7M6 9.500V20h12V9.500"/>',
  retour: '<path d="M14.500 5l-7 7 7 7"/>', suite: '<path d="M9.500 5l7 7-7 7"/>', plus: '<path d="M12 5v14M5 12h14"/>', moins: '<path d="M5 12h14"/>', centre: '<path d="M4.500 12a7.500 7.500 0 1 0 2.300-5.400M4.500 4v4h4"/>', grand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', petit: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>', croix: '<path d="M6 6l12 12M18 6L6 18"/>',
  grille: '<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM12 3v18M4 7.500l16 9M20 7.500l-16 9"/>', marche: '<path d="M12 3v8M7 6.200a7.500 7.500 0 1 0 10 0"/>', son: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', muet: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 10l5 4.500M21 10l-5 4.500"/>', lien: '<path d="M8 16L18 6M10 6h8v8"/>', copie: '<path d="M8 8h12v12H8zM4 16V4h12"/>'
};
const ico = n => h("i", { class: "ico", "aria-hidden": "true", html: `<svg viewBox="0 0 24 24">${TRAITS[n]}</svg>` });
const age = () => { const n = new Date(I.naissance), a = new Date(); return a.getFullYear() - n.getFullYear() - (a < new Date(a.getFullYear(), n.getMonth(), n.getDate()) ? 1 : 0); };
const tx = s => s.replaceAll("{age}", age()), paras = l => [].concat(l || []).map(t => h("p", {}, tx(t)));
const src = (b, petit) => /\.\w+$/.test(b) ? b : b + (petit ? "_p" : "") + ".webp";
const img = (b, alt = "", petit = true, a = {}) => h("img", { src: src(b, petit), alt, loading: "lazy", decoding: "async", draggable: "false", ...a });
const chiffres = l => l && h("dl", { class: "chiffres" }, l.map(([a, b]) => h("div", {}, h("dt", {}, a), h("dd", {}, b))));

const PROJETS = D.domaines.flatMap(d => d.projets.map(p => Object.assign(p, { domaine: d }))), trouver = id => PROJETS.find(p => p.id === id), domaine = id => D.domaines.find(d => d.id === id);
const vues = p => p.page.flatMap(b => b.angles || []).map(a => a[0]);
const pile = p => [p.image, ...vues(p).filter(x => x !== p.image)].slice(0, 3);
const pluriel = n => n + (n > 1 ? " projets" : " projet");

/* ---------- le bureau (accueil) ---------- */
function dossier(d) {
  const im = d.projets.length > 2 ? d.projets.slice(0, 3).map(p => p.image) : [...d.projets.map(p => p.image), ...vues(d.projets[0])].slice(0, 3);
  return h("a", { class: "dossier", href: "#" + d.id, "data-d": d.id }, h("span", { class: "chemise" }, h("i", { class: "dos" }), im.reverse().map((x, i) => img(x, "", true, { class: "f" + (2 - i), loading: "eager" })), h("i", { class: "devant" }, ico(d.icone))), h("strong", {}, d.nom), h("small", {}, pluriel(d.projets.length)));
}
const heure = () => new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
function faireBureau() {
  const acces = [["moi", "Qui je suis", "#moi"], ["cv", "Mon CV", I.cv], ["mail", "Me contacter", "#contact"]].map(([i, n, u]) => h("a", { href: u, ...(u[0] !== "#" && { target: "_blank", rel: "noopener" }) }, ico(i), h("span", {}, n)));
  bureau.append(
    TEL && h("div", { class: "etat", "aria-hidden": "true" }, h("time", {}, heure()), h("i", {})) || "",
    TEL && h("button", { type: "button", class: "off", "aria-label": "Éteindre le téléphone", title: "Éteindre", onclick: eteindre }, ico("marche")) || "",
    h("header", { class: "bonjour" }, h("h1", {}, I.nom), h("p", {}, tx(I.accroche)), h("p", { class: "dispo" }, I.dispo)),
    h("p", { class: "guide" }, TEL ? "Touchez un dossier pour voir les projets" : "Ouvrez un dossier pour voir les projets"),
    h("nav", { class: "dossiers", "aria-label": "Mes projets" }, D.domaines.map(dossier)),
    h("nav", { class: "barre", "aria-label": "Accès rapides" }, acces, !TEL && h("p", { class: "astuce" }, h("i", { "aria-hidden": "true" }), "Passez la souris sur les objets du bureau"), !TEL && h("time", {}, heure()), !TEL && h("button", { type: "button", class: "off", "aria-label": "Éteindre l'écran", title: "Éteindre", onclick: eteindre }, ico("marche"))));
  setInterval(() => document.querySelectorAll("time").forEach(t => { t.textContent = heure(); }), 20000);
  noir.append(h("div", {}, h("h2", {}, I.nom), h("p", {}, "Portfolio"), h("button", { type: "button", id: "marche" }, ico("marche"), TEL ? "Allumer" : "Allumer l'écran")));
}

/* ---------- vidéos : en boucle, muettes, et seulement quand on les voit ---------- */
const vus = new IntersectionObserver(l => l.forEach(({ target: v, isIntersecting: oui }) => { if (oui) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else { v.pause(); if (!v.muted) v.closest(".video").querySelector(".son")?.click(); } }), { rootMargin: "80px" });
const LEGERES = new Set(["media/film/survivants", "media/33fight/trailer", "media/maisons/longere_presentation", "media/foot/la_remontada_ep01", "media/etiquettes/extrait"]);
function video(f, affiche, { son, vertical, legende } = {}) {
  const v = h("video", { loop: true, playsinline: true, preload: "none", poster: affiche, "data-src": f + (TEL && LEGERES.has(f) ? "_m" : "") + ".mp4", "aria-label": legende || "Extrait vidéo" }); v.muted = true; v.addEventListener("click", () => v.paused ? v.play() : v.pause());
  const b = son && h("button", { type: "button", class: "son", onclick: () => { v.muted = !v.muted; if (!v.muted && v.paused) v.play(); b.replaceChildren(ico(v.muted ? "muet" : "son"), v.muted ? "Mettre le son" : "Couper le son"); } }, ico("muet"), "Mettre le son");
  vus.observe(v); return h("figure", { class: "video" + (vertical ? " vertical" : "") }, h("div", {}, v, b), legende && h("figcaption", {}, legende));
}

/* ---------- le modèle 3D ---------- */
function modele(b, p) {
  let V = null, maille = false; const etat = h("p", { class: "charge" }, "Chargement du modèle 3D…"), aide = h("p", { class: "aide" }, TEL ? "Glissez pour tourner, pincez pour zoomer" : "Glissez pour tourner, cliquez puis utilisez la molette pour zoomer");
  const bt = (i, n, f, t) => h("button", { type: "button", "aria-label": n, title: n, onclick: f }, ico(i), t && h("span", {}, t));
  const bm = bt("grille", "Afficher le maillage", () => { if (!V) return; maille = !maille; const n = V.maillage(maille); bm.setAttribute("aria-pressed", maille); bm.querySelector("span").textContent = !maille ? "Maillage" : b.tour ? "Figurine" : "Couleurs"; faces.textContent = maille ? n.toLocaleString("fr-FR") + " faces" : ""; }, "Maillage"), faces = h("output", { class: "faces" });
  const bg = bt("grand", "Plein écran", () => { const oui = boite.classList.toggle("grand"); corps.classList.toggle("bloque", oui); bg.replaceChildren(ico(oui ? "petit" : "grand")); bg.setAttribute("aria-label", oui ? "Quitter le plein écran" : "Plein écran"); V?.actif(oui); });
  const boite = h("div", { class: "modele" }, img(p.image, "", false, { class: "attente", loading: "eager" }), etat, faces, aide, h("div", { class: "commandes" }, bm, h("span", { class: "groupe" }, bt("moins", "Dézoomer", () => V?.zoom(1.35)), bt("plus", "Zoomer", () => V?.zoom(.72)), bt("centre", "Revenir au départ", () => V?.recentrer())), bg));
  boite.addEventListener("pointerdown", e => { if (e.target.tagName === "CANVAS") aide.classList.add("vu"); });
  async function mettre(f) {
    V = null; maille = false; bm.setAttribute("aria-pressed", "false"); bm.querySelector("span").textContent = "Maillage"; faces.textContent = ""; boite.classList.remove("pret"); etat.hidden = false; etat.textContent = "Chargement du modèle 3D…";
    try { const { ouvrir } = await import(b.tour ? "./tour.js" : "./vitrine.js"); const v = await ouvrir(boite, { ...b, fichier: f }, x => { etat.textContent = x ? `Chargement du modèle 3D : ${Math.round(x * 100)} %` : "Chargement du modèle 3D…"; }); if (!v) return; V = v; boite.classList.add("pret"); etat.hidden = true; if (boite.classList.contains("grand")) V.actif(true); }
    catch (e) { console.warn(e); boite.classList.add("panne"); etat.textContent = "La 3D n'a pas pu se charger ici. Les images sont juste en dessous."; }
  }
  const choix = b.choix && h("div", { class: "choix", role: "group", "aria-label": "Choisir le modèle" }, b.choix.map(([n, f], i) => h("button", { type: "button", "aria-pressed": String(!i), onclick: e => { choix.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === e.currentTarget))); mettre(f); } }, n)));
  // le chargement attend que la page soit posée, pour ne pas saccader l'ouverture
  new IntersectionObserver((l, o) => { if (l.some(x => x.isIntersecting)) { o.disconnect(); setTimeout(() => mettre(b.modele || b.tour), CALME ? 0 : 420); } }).observe(boite);
  return h("div", { class: "tour" }, boite, choix);
}

/* ---------- images : galerie, comparaison avec le fil de fer, agrandissement ---------- */
function galerie(l, b = {}) { return h("div", { class: "galerie" + (b.portrait ? " portrait" : "") + (b.grand ? " grande" : ""), "data-n": l.length }, l.map(([f, t], i) => h("button", { type: "button", onclick: () => agrandir(l, i), "aria-label": "Agrandir : " + t }, img(f, "", !(b.grand || (i === 0 && !b.portrait))), h("span", {}, t)))); }
function comparer(l, [na, nb] = ["Rendu", "Maillage"]) {
  const A = h("img", { alt: "", draggable: "false" }), B = h("img", { alt: "", draggable: "false" }), c = h("input", { type: "range", min: 0, max: 100, step: .5, value: 50, "aria-label": `Comparer : ${na.toLowerCase()} et ${nb.toLowerCase()}` }), boite = h("div", { class: "comparer" }, A, B, h("i", { class: "ligne", "aria-hidden": "true" }), h("b", {}, na), h("b", {}, nb), c), leg = h("figcaption", {});
  const pos = () => boite.style.setProperty("--x", c.value + "%"); c.addEventListener("input", pos);
  const vign = h("div", { class: "vignettes" }, l.map(([f, t], i) => h("button", { type: "button", "aria-label": t, title: t, onclick: () => voir(i) }, img(f, ""))));
  function voir(i) { const [f, t] = l[i]; A.src = src(f); B.src = f + "_fil.webp"; A.alt = `${t}, ${na.toLowerCase()}`; B.alt = `${t}, ${nb.toLowerCase()}`; leg.textContent = t; vign.childNodes.forEach((x, j) => x.setAttribute("aria-pressed", String(i === j))); }
  boite.classList.toggle("large", na !== "Rendu"); boite.classList.toggle("debout", /acrobates|luffy/.test(l[0][0])); pos(); voir(0); return h("figure", { class: "maillage" }, boite, leg, vign);
}
function eclate(dossier, nb, textes) {
  const im = Array.from({ length: nb }, (_, i) => `${dossier}f${String(i).padStart(3, "0")}.jpg`), a = h("img", { src: im[nb - 1], alt: "Les pièces de la 4L qui s'assemblent" }), c = h("input", { type: "range", min: 0, max: nb - 1, value: nb - 1, "aria-label": "Monter ou démonter la 4L" }), li = textes.map(([t, d]) => h("li", {}, h("strong", {}, t), h("span", {}, d))); const cache = [];
  const maj = () => { const i = +c.value; a.src = im[i]; const n = Math.min(textes.length - 1, Math.floor(i / nb * textes.length)); li.forEach((x, j) => x.classList.toggle("ici", j === n)); }; c.addEventListener("input", maj);
  new IntersectionObserver((l, o) => { if (!l.some(x => x.isIntersecting)) return; o.disconnect(); im.forEach(u => { const x = new Image(); x.src = u; cache.push(x); }); if (CALME) return; let t0; const jouer = t => { t0 ??= t + 500; const f = Math.min(1, Math.max(0, (t - t0) / 4200)); if (c.dataset.pris) return; c.value = Math.round(f * (nb - 1)); maj(); if (f < 1) requestAnimationFrame(jouer); }; requestAnimationFrame(jouer); }, { threshold: .5 }).observe(a);
  c.addEventListener("pointerdown", () => { c.dataset.pris = 1; }); maj(); return h("div", { class: "eclate" }, h("div", {}, a, c, h("small", {}, "Faites glisser pour monter ou démonter la voiture.")), h("ol", {}, li));
}
let fermerLoupe = () => {};
function agrandir(l, i) {
  const a = h("img", { alt: "", draggable: "false" }), leg = h("figcaption", {}), n = l.length, z = { k: 1, x: 0, y: 0 }, pts = new Map(); let d0 = 0, k0 = 1, bouge = 0;
  const poser = () => { a.style.transform = `translate(${z.x}px,${z.y}px) scale(${z.k})`; a.classList.toggle("zoom", z.k > 1); }, zoom = (k, x = innerWidth / 2, y = innerHeight / 2) => { k = Math.min(5, Math.max(1, k)); const r = k / z.k, cx = x - innerWidth / 2, cy = y - innerHeight / 2; z.x = k === 1 ? 0 : cx - (cx - z.x) * r; z.y = k === 1 ? 0 : cy - (cy - z.y) * r; z.k = k; poser(); };
  const voir = j => { i = (j + n) % n; Object.assign(z, { k: 1, x: 0, y: 0 }); poser(); a.src = src(l[i][0]); a.alt = l[i][1]; leg.replaceChildren(h("span", {}, l[i][1]), h("small", {}, `${i + 1} / ${n}`)); };
  const zone = h("figure", {}, a); const bt = (c, ic, nom, f) => h("button", { type: "button", class: c, "aria-label": nom, onclick: f }, ico(ic));
  a.addEventListener("pointerdown", e => { a.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); bouge = 0; if (pts.size === 2) { const [p, q] = [...pts.values()]; d0 = Math.hypot(p[0] - q[0], p[1] - q[1]); k0 = z.k; } });
  a.addEventListener("pointermove", e => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); bouge += Math.abs(dx) + Math.abs(dy); if (pts.size === 2) { const [q, r] = [...pts.values()]; zoom(k0 * Math.hypot(q[0] - r[0], q[1] - r[1]) / d0, (q[0] + r[0]) / 2, (q[1] + r[1]) / 2); } else if (z.k > 1) { z.x += dx; z.y += dy; poser(); } else { z.x += dx; poser(); } });
  const lacher = e => { if (!pts.delete(e.pointerId)) return; if (z.k === 1 && !pts.size) { const x = z.x; z.x = 0; poser(); if (Math.abs(x) > 60 && n > 1) voir(i + (x < 0 ? 1 : -1)); else if (bouge < 8 && e.type === "pointerup") zoom(2.4, e.clientX, e.clientY); } else if (bouge < 8 && e.type === "pointerup") zoom(1); }; a.addEventListener("pointerup", lacher); a.addEventListener("pointercancel", lacher);
  zone.addEventListener("wheel", e => { e.preventDefault(); zoom(z.k * (e.deltaY < 0 ? 1.2 : 1 / 1.2), e.clientX, e.clientY); }, { passive: false }); zone.addEventListener("click", e => { if (e.target === zone) loupe.close(); });
  const touches = e => { if (e.key === "ArrowRight") voir(i + 1); if (e.key === "ArrowLeft") voir(i - 1); }; loupe.onkeydown = touches;
  loupe.replaceChildren(zone, leg, bt("fermer", "croix", "Fermer", () => loupe.close()), n > 1 ? bt("avant", "retour", "Image précédente", () => voir(i - 1)) : "", n > 1 ? bt("apres", "suite", "Image suivante", () => voir(i + 1)) : ""); voir(i); loupe.showModal(); fermerLoupe = () => loupe.open && loupe.close();
}

/* ---------- les pages ---------- */
function bloc(b, p) {
  const s = [];
  if (b.modele || b.tour) return modele(b, p);
  if (b.lien) { const q = trouver(b.lien[0]); return h("a", { class: "pont", href: "#" + b.lien[0] }, img(q.image), h("span", {}, b.lien[1]), ico("suite")); }
  if (b.telephone || b.cote) return h("section", { class: "cote" + (b.telephone ? " appli" : "") }, h("div", { class: "img" }, video(b.telephone || b.cote, b.affiche, { son: b.son, vertical: true, legende: b.legende })), h("div", { class: "txt" }, paras(b.texte), chiffres(b.chiffres)));
  if (b.titre) s.push(h("h2", {}, b.titre));
  if (b.video) s.push(video(b.video, b.affiche, b), b.note && h("p", { class: "note" }, b.note));
  if (b.texte) s.push(h("div", { class: "texte" + (b.chiffres ? " avec" : "") }, h("div", {}, paras(b.texte)), chiffres(b.chiffres)));
  if (b.eclate) s.push(eclate(b.eclate, b.nb, b.etapes));
  else if (b.etapes) s.push(h("ol", { class: "etapes" }, b.etapes.map(([t, d]) => h("li", {}, h("strong", {}, t), h("span", {}, d)))));
  if (b.points) s.push(h("dl", { class: "points" }, b.points.map(([t, d]) => h("div", {}, h("dt", {}, t), h("dd", {}, d)))));
  if (b.angles) s.push(galerie(b.angles, b)); if (b.maillage) s.push(comparer(b.maillage, b.noms));
  if (b.extraits) s.push(h("div", { class: "extraits" + (b.vertical ? " verticaux" : "") }, b.extraits.map(([f, t, d]) => h("article", {}, video(f, f + ".webp", { vertical: b.vertical }), h("h3", {}, t), d && h("p", {}, d)))));
  return h("section", {}, s);
}
const carte = p => h("a", { class: "carte", href: "#" + p.id }, h("span", { class: "pile" }, pile(p).reverse().map((x, i, t) => img(x, "", t.length - 1 - i > 0, { class: "p" + (t.length - 1 - i) }))), h("span", { class: "nom" }, h("strong", {}, p.nom), h("span", {}, p.ligne)), h("span", { class: "voir" }, "Ouvrir", ico("suite")));
const contact = () => h("aside", { class: "rappel" }, h("div", {}, h("h2", {}, "Un stage, un poste, une question ?"), h("p", {}, I.dispo)), h("p", {}, h("a", { class: "bouton plein", href: "#contact" }, ico("mail"), "Me contacter"), h("a", { class: "bouton", href: I.cv, target: "_blank", rel: "noopener" }, ico("cv"), "Voir mon CV")));
const pageDomaine = d => [h("header", { class: "tete" }, h("h1", {}, d.nom), h("p", {}, d.phrase)), h("div", { class: "cartes", "data-n": d.projets.length }, d.projets.map(carte)), autres(d), contact()];
const autres = d => h("section", { class: "autres" }, h("h2", {}, "Les autres dossiers"), h("div", {}, D.domaines.filter(x => x !== d).map(x => h("a", { href: "#" + x.id }, ico(x.icone), x.nom))));
function pageProjet(p) {
  const l = p.domaine.projets, i = l.indexOf(p), s = l[i + 1] || D.domaines[(D.domaines.indexOf(p.domaine) + 1) % D.domaines.length].projets[0];
  return [h("header", { class: "tete" }, h("h1", {}, p.nom), h("p", {}, p.ligne), h("p", { class: "outils" }, p.outils)), p.page.map(b => bloc(b, p)), h("a", { class: "suivant", href: "#" + s.id }, img(s.image), h("span", {}, h("small", {}, "Projet suivant"), h("strong", {}, s.nom), h("span", {}, s.ligne)), ico("suite")), contact()];
}
function pageMoi() {
  const M = D.moi, li = l => h("dl", { class: "dates" }, l.map(([q, t, d]) => h("div", {}, h("dt", {}, q), h("dd", {}, h("strong", {}, t), h("span", {}, d)))));
  return [h("header", { class: "tete" }, h("h1", {}, "Qui je suis")), h("section", { class: "cote moi" }, h("div", { class: "img" }, h("img", { src: M.photo, alt: "Gabriel Lecerf", class: "portrait-moi" })), h("div", { class: "txt" }, paras(M.texte), h("p", { class: "dispo" }, I.dispo))),
    h("section", {}, h("h2", {}, "Comment je travaille"), h("ol", { class: "etapes" }, M.methode.map(([t, d]) => h("li", {}, h("strong", {}, t), h("span", {}, d))))), h("section", {}, h("h2", {}, "Expériences"), li(M.experiences)), h("section", {}, h("h2", {}, "Études"), li(M.etudes)),
    h("section", {}, h("h2", {}, "Ce que j'utilise"), h("ul", { class: "liste" }, M.competences.map(x => h("li", {}, x))), h("h3", {}, "Langues"), h("ul", { class: "liste" }, M.langues.map(x => h("li", {}, x)))), contact()];
}
function pageContact() {
  const b = h("button", { type: "button", class: "bouton", onclick: async () => { try { await navigator.clipboard.writeText(I.email); b.lastChild.textContent = "Adresse copiée"; } catch { b.lastChild.textContent = I.email; } setTimeout(() => { b.lastChild.textContent = "Copier l'adresse"; }, 2500); } }, ico("copie"), h("span", {}, "Copier l'adresse"));
  return [h("header", { class: "tete" }, h("h1", {}, "Me contacter"), h("p", {}, I.dispo)), h("section", { class: "ecrire" }, h("p", {}, "Le plus simple, c'est par mail :"), h("a", { class: "mail", href: "mailto:" + I.email }, I.email), h("p", { class: "boutons" }, h("a", { class: "bouton plein", href: "mailto:" + I.email }, ico("mail"), "Écrire un mail"), b, h("a", { class: "bouton", href: I.cv, target: "_blank", rel: "noopener" }, ico("cv"), "Voir mon CV"), I.liens.map(([n, u]) => h("a", { class: "bouton", href: u, target: "_blank", rel: "noopener" }, ico("lien"), n))))];
}

/* ---------- le cadre des pages : fil d'Ariane et liste des dossiers ---------- */
const arbre = h("nav", { class: "arbre", "aria-label": "Tous les dossiers" }), fil = h("nav", { class: "fil", "aria-label": "Vous êtes ici" }), feuille = h("article", { class: "feuille", tabindex: "-1" }), retour = h("a", { class: "retour", href: "#" }, ico("retour"), h("span", {}));
function faireCadre() {
  arbre.append(h("a", { class: "nom", href: "#" }, h("strong", {}, I.nom), h("span", {}, "Retour au bureau")), h("div", { class: "rangs" }, D.domaines.map(d => h("div", { "data-d": d.id }, h("a", { href: "#" + d.id }, ico(d.icone), d.nom), h("div", { class: "sous" }, h("div", {}, d.projets.map(p => h("a", { href: "#" + p.id }, p.nom))))))), h("div", { class: "bas" }, h("a", { href: "#moi" }, ico("moi"), "Qui je suis"), h("a", { href: I.cv, target: "_blank", rel: "noopener" }, ico("cv"), "Mon CV"), h("a", { href: "#contact" }, ico("mail"), "Me contacter")));
  page.append(!TEL ? arbre : "", h("div", { class: "colonne" }, h("header", { class: "haut" }, retour, fil, TEL && h("a", { class: "contact", href: "#contact", "aria-label": "Me contacter" }, ico("mail"))), feuille));
}
function remplir(id) {
  const p = trouver(id), d = p?.domaine || domaine(id), titre = p?.nom || d?.nom || { moi: "Qui je suis", contact: "Me contacter" }[id]; fermerLoupe(); corps.classList.remove("bloque"); feuille.querySelectorAll("video").forEach(v => { vus.unobserve(v); v.pause(); v.removeAttribute("src"); v.load(); });
  feuille.replaceChildren(...(p ? pageProjet(p) : d ? pageDomaine(d) : id === "moi" ? pageMoi() : pageContact()).flat().filter(Boolean)); feuille.style.setProperty("--d", d ? `var(--${d.id === "3d" ? "trois" : d.id})` : "var(--corail)"); feuille.scrollTop = 0; feuille.className = "feuille entre";
  const [ou, nom] = p ? ["#" + d.id, d.nom] : ["#", "Bureau"]; retour.href = ou; retour.lastChild.textContent = nom; fil.replaceChildren(...[h("a", { href: "#" }, "Bureau"), p && h("a", { href: "#" + d.id }, d.nom), h("span", { "aria-current": "page" }, titre)].filter(Boolean).flatMap((x, i) => i ? [ico("suite"), x] : [x]));
  arbre.querySelectorAll("a").forEach(a => a.toggleAttribute("data-ici", a.getAttribute("href") === "#" + id)); arbre.querySelectorAll(".rangs > div").forEach(x => x.toggleAttribute("data-ouvert", x.dataset.d === d?.id)); document.title = `${titre} · ${I.nom}`; feuille.focus({ preventScroll: true });
}

/* ---------- les objets du décor : ils disent ce que j'aime, et mènent au projet qui va avec ---------- */
const bulle = h("aside", { id: "bulle", "aria-hidden": "true" }), reperes = []; let cachee = 0;
const caler = (e, z) => { const w = Math.max(44, z.w), t = Math.max(44, z.h); Object.assign(e.style, { left: z.x - (w - z.w) / 2 + "px", top: z.y - (t - z.h) / 2 + "px", width: w + "px", height: t + "px" }); };
function montrer(e, o) {
  clearTimeout(cachee); decor.eclairer(o.objet); bulle.replaceChildren(h("strong", {}, o.titre), h("p", {}, o.texte), h("span", {}, o.voir || "Cliquez pour voir le projet", ico("suite")));
  const z = e.getBoundingClientRect(), l = bulle.offsetWidth, t = bulle.offsetHeight, m = 12, x = Math.min(innerWidth - l - m, Math.max(m, z.x + z.width / 2 - l / 2)), dessus = z.y - t - 14 > m || z.bottom + t + 14 > innerHeight - m;
  const y = Math.min(innerHeight - t - m, Math.max(m, dessus ? z.y - t - 14 : z.bottom + 14)); bulle.style.left = x + "px"; bulle.style.top = y + "px"; bulle.style.setProperty("--x", Math.min(l - 24, Math.max(24, z.x + z.width / 2 - x)) + "px"); bulle.className = "vue " + (dessus ? "dessus" : "dessous");
}
const cacher = () => { decor.eclairer(null); clearTimeout(cachee); cachee = setTimeout(() => { bulle.className = ""; }, 90); };
function faireReperes() {
  for (const o of D.decor) { const e = h("a", { class: "repere", href: "#" + o.lien, "data-o": o.objet, "aria-label": `${o.titre}. ${o.texte}`, draggable: "false" }); e.style.setProperty("--n", reperes.length); e.addEventListener("pointerenter", () => montrer(e, o)); e.addEventListener("focus", () => e.matches(":focus-visible") && montrer(e, o)); e.addEventListener("pointerleave", cacher); e.addEventListener("blur", cacher); e.addEventListener("click", cacher); reperes.push(e); }
  $("#ecran").after(h("nav", { id: "reperes", "aria-label": "Les objets du bureau" }, reperes), bulle);
}

/* ---------- l'écran suit la caméra du décor ---------- */
let allume = false, route = null;
function surCadre(c, f) {
  const W = innerWidth, H = innerHeight, b = decor?.rect("bureau") || c; ecran.style.clipPath = `inset(${c.y}px ${W - c.x - c.w}px ${H - c.y - c.h}px ${c.x}px round ${c.r}px)`; papier.style.transform = `translate(${c.x}px,${c.y}px) scale(${c.w / W},${c.h / H})`;
  bureau.style.width = b.w + "px"; bureau.style.height = b.h + "px"; const k = Math.max(c.w / b.w, c.h / b.h); bureau.style.transform = `translate(${c.x + (c.w - b.w * k) / 2}px,${c.y + (c.h - b.h * k) / 2}px) scale(${k})`;
  const q = Math.max(c.w / W, c.h / H); page.style.transform = q > .999 ? "none" : `translate(${c.x + (c.w - W * q) / 2}px,${c.y + (c.h - H * q) / 2}px) scale(${q})`; noir.style.transform = `translate(${c.x}px,${c.y}px)`; noir.style.width = c.w + "px"; noir.style.height = c.h + "px";
  if (!TEL && decor) { const O = decor.objets(); caler($("#lampe"), decor.zone(...O.lampe)); for (const e of reperes) { const z = O[e.dataset.o]; e.hidden = !z; if (z) { const q = decor.zone(...z); caler(e, q); e.style.visibility = q.y + q.h < 0 || q.y > innerHeight ? "hidden" : ""; } } }
}
if (!TEL) faireReperes();
let decor = null; decor = creerDecor({ genre: TEL ? "tel" : "pc", canvas: $("#decor"), bas: $("#fondbas"), doigt: $("#doigt"), surCadre });
const lire = () => { let id = decodeURIComponent(location.hash.slice(1)); id = D.anciennes[id] || id; return trouver(id) || domaine(id) || ["moi", "contact"].includes(id) ? id : ""; };
const memoire = { get ok() { try { return sessionStorage.allume === "1"; } catch { return false; } }, set ok(v) { try { sessionStorage.allume = v ? "1" : "0"; } catch {} } };
async function naviguer(direct) {
  const id = lire(); if (id === route && !direct) return; const avant = route; route = id;
  if (id) { if (!allume) allumer(true); remplir(id); page.hidden = false; corps.classList.add("dedans"); if (!avant || direct) { page.inert = true; await decor.aller("plein", direct); page.inert = false; if (route) bureau.inert = true; } }
  else { document.title = `${I.nom} · Portfolio`; if (!allume) { surCadre(decor.rect("off"), 1); return; } corps.classList.remove("dedans"); bureau.inert = false; await decor.aller("bureau", direct); if (!route) { page.hidden = true; feuille.replaceChildren(); if (avant && !direct) bureau.querySelector(`[data-d="${trouver(avant)?.domaine.id || avant}"]`)?.focus({ preventScroll: true }); } }
}
function allumer(direct) {
  if (allume) return; allume = true; memoire.ok = true; decor.allumer(true, direct); corps.classList.remove("eteint"); noir.inert = true; if (direct) corps.classList.add("direct"); bureau.inert = false;
  if (!direct) { route = ""; decor.aller("bureau"); }
}
function eteindre(e) { e?.stopPropagation(); allume = false; memoire.ok = false; corps.classList.remove("direct"); corps.classList.add("eteint"); noir.inert = false; bureau.inert = true; decor.allumer(false); decor.aller("off"); $("#marche").focus({ preventScroll: true }); }

faireBureau(); faireCadre(); bureau.inert = true;
addEventListener("hashchange", () => naviguer());
$("#lampe").addEventListener("click", e => { e.stopPropagation(); decor.lampe(); });
if (TEL) {                                                                // la main appuie d'abord, puis l'action part : sur l'accueil comme dans les pages
  let attend = false; ecran.addEventListener("click", async e => {
    if (!e.isTrusted) return; const a = e.target.closest("a, button") || (!allume && noir); if (attend && a) return e.preventDefault(), e.stopPropagation(); if (!a) return;
    if (a.target === "_blank" || a.closest(".commandes") || /^(mailto|tel):/.test(a.href || "")) return void decor.toucher(e.clientX, e.clientY);      // là, on n'attend pas : zoomer ou ouvrir le CV doit rester immédiat
    e.preventDefault(); e.stopPropagation(); attend = true; a.classList.add("touche"); await decor.toucher(e.clientX, e.clientY); attend = false; setTimeout(() => a.classList.remove("touche"), 250); if (!allume) allumer(); else if (a.hash) location.hash = a.hash; else if (a.getAttribute("href") === "#") location.hash = ""; else a.click(); }, true);
} else {
  addEventListener("pointermove", e => decor.curseur(e.clientX, e.clientY), { passive: true }); addEventListener("pointerdown", () => decor.clic(true)); addEventListener("pointerup", () => decor.clic(false));
  addEventListener("click", e => { if (!allume && !e.target.closest("#lampe, .repere")) allumer(); });
  addEventListener("keydown", e => { if (e.key !== "Escape" || loupe.open) return; const g = document.querySelector(".modele.grand"); if (g) return g.querySelector(".commandes > button:last-child").click(); if (route) location.hash = trouver(route) ? trouver(route).domaine.id : ""; });
}
if (memoire.ok || lire()) { allumer(true); naviguer(true); } else naviguer();
corps.classList.add("pret");
window.__site = { decor, allumer, eteindre };
