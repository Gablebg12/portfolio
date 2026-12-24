/* L'écran à allumer : applis, onglets, curseur ou doigt. Textes et médias : data/projets.js.
   Sur ordinateur, la scène 3D est bureau.js ; sur téléphone, c'est telephone.js (le choix se fait dans index.html). */
const P = window.PORTFOLIO, $ = s => document.querySelector(s);
const TEL = document.documentElement.classList.contains("tel"), calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
const h = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) { if (v == null || v === false) continue; if (k.startsWith("on")) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v); }
  el.append(...kids.flat().filter(k => k != null && k !== false)); return el;
};
const svg = d => { const t = document.createElement("template"); t.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`; return t.content.firstChild; };

/* ---------- morceaux de page ---------- */
const paras = l => l.map(t => h("p", {}, t)), titre = t => h("h3", {}, t);
const chiffres = l => h("dl", { class: "chiffres" }, l.map(([a, b]) => h("div", {}, h("dt", {}, a), h("dd", {}, b))));
const tags = l => h("p", { class: "tags" }, l.join(" · "));
const etapes = l => h("ol", { class: "etapes" }, l.map(([a, b]) => h("li", {}, h("strong", {}, a), h("span", {}, b))));
const photos = l => h("div", { class: "photos" }, l.map(p => h("button", { type: "button", onclick: () => loupe(p) }, h("img", { src: p.src, alt: p.legende, loading: "lazy" }), h("span", {}, p.legende))));
const parcours = l => h("ul", { class: "parcours" }, l.map(e => h("li", {}, h("span", {}, e.periode), h("strong", {}, e.titre), h("em", {}, e.lieu), e.detail)));
const duo = (media, ...texte) => h("div", { class: "duo" }, h("div", { class: "media" }, media), h("div", { class: "texte" }, texte));
const tete = (t, s) => [h("h2", {}, t), s && h("p", { class: "sous" }, s)];
const vus = new IntersectionObserver(l => l.forEach(({ target: v, isIntersecting: i }) => { if (i) v.play().catch(() => {}); else { v.pause(); v.muted = true; } }), { threshold: .2 });
function video(v, vertical) {
  const el = h("video", { src: innerWidth <= 820 && v.mobile || v.src, poster: v.poster, loop: "", playsinline: "", preload: "none" }); el.muted = true; vus.observe(el);
  const son = v.son && h("button", { type: "button", class: "son", onclick: () => { el.muted = !el.muted; el.play().catch(() => {}); } }, "Activer le son");
  if (son) el.addEventListener("volumechange", () => { son.textContent = el.muted ? "Activer le son" : "Couper le son"; });
  return h("div", { class: "video" + (vertical ? " vertical" : "") }, el, son);
}
function maquette(fichier, depart) {
  const etat = h("p", { role: "status" }, "Chargement du modèle…"), b = h("div", { class: "maquette" }, etat);
  // la fenêtre finit de s'ouvrir avant que le modèle se charge : l'ouverture reste fluide
  new Promise(ok => setTimeout(ok, 420)).then(() => import("./vitrine.js")).then(v => v.montrer(b, fichier, depart)).then(() => { etat.textContent = "Fais glisser pour tourner autour"; }).catch(e => { console.error(e); etat.textContent = "Le modèle 3D n'a pas pu être chargé."; });
  return b;
}
function eclate({ dossier, nb }, textes) {
  const src = i => `${dossier}f${String(i).padStart(3, "0")}.jpg`, img = h("img", { src: src(0), alt: "La 4L en vue éclatée" }), leg = h("p", {}), cache = [];
  const c = h("input", { type: "range", min: 0, max: nb - 1, value: 0, "aria-label": "Monter la voiture" });
  const maj = () => { const i = +c.value, [a, b] = textes[Math.min(textes.length - 1, Math.floor(i / nb * textes.length))]; img.src = src(i); leg.replaceChildren(h("strong", {}, a), " ", b); };
  c.addEventListener("input", maj); c.addEventListener("pointerdown", () => { for (let i = 0; i < nb; i++) (cache[i] = new Image()).src = src(i); }, { once: true }); maj();
  return h("div", { class: "eclate" }, img, c, leg);
}

/* ---------- les applis et leurs onglets ---------- */
const J = P.jeu, V = P.atelier, F = P.films, A = P.automatisation, M = P.moi, [maison, longere, quatreL] = P.modeles3d;
const age = Math.floor((Date.now() - new Date(P.identite.naissance)) / 31557600000);
const lettre = `mailto:${P.identite.email}?subject=${encodeURIComponent("Contact depuis ton portfolio")}`;
const suite = m => [m.video && [titre(m.video.titre), video(m.video)], m.imprime && [titre("Imprimée en 3D"), h("p", {}, m.imprime.texte), photos(m.imprime.photos)], m.coulisses && [titre("Dans Blender"), photos(m.coulisses)], m.galerie && [titre("Les rendus"), photos(m.galerie)], tags(m.tags)].flat().flat();
const modele = (m, media) => () => [duo(media(), ...tete(m.titre, m.sousTitre), ...paras(m.description), chiffres(m.chiffres)), ...suite(m)];

const APPLIS = [
  { nom: "Modèles 3D", icone: '<path d="M12 2.5l8.5 4.8v9.4L12 21.5l-8.5-4.8V7.3zM3.5 7.3L12 12l8.5-4.7M12 12v9.5"/>', image: quatreL.galerie[0].src, onglets: [
    { id: "maison", nom: "Volets bleus", page: modele(maison, () => maquette("media/atelier/maison.glb")) },
    { id: "longere", nom: "Volets rouges", page: modele(longere, () => maquette("media/atelier/longere.glb")) },
    { id: "4l", nom: "Renault 4L", page: modele(quatreL, () => eclate(quatreL.sequence, quatreL.etapes)) }] },
  { nom: J.titre, icone: '<path d="M7 3h7a5 5 0 0 1 5 5v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V6a3 3 0 0 1 3-3zM7 17v4h9v-4M4 11h5a2.5 2.5 0 0 0 2.5-2.5"/>', image: J.trailer.poster, onglets: [
    { id: "jeu", nom: "Bande-annonce", page: () => [...tete(J.titre, J.accroche), video(J.trailer), h("p", { class: "fort" }, h("strong", {}, J.pointFort.titre), " ", J.pointFort.texte)] },
    { id: "combat", nom: "Le jeu", page: () => [...tete("Le jeu"), ...paras(J.description), chiffres(J.chiffres), h("ul", { class: "points" }, J.fonctions.map(f => h("li", {}, f))), tags(J.tags)] },
    { id: "captures", nom: "Captures", page: () => [...tete("Captures"), photos(J.captures)] }] },
  { nom: V.titre, icone: '<path d="M3 16.500v-4l2.500-1 2.500-4.500h7l3 4.500 3 1v4h-2.500M9.500 16.500h5M3 16.500h1.500M11.500 7v4.500M6 11.500h11.500"/><circle cx="7" cy="16.500" r="2.300"/><circle cx="17" cy="16.500" r="2.300"/>', image: V.vignette, large: true, onglets: [
    { id: "vehicules", nom: "Le logiciel", page: () => [duo(maquette(V.glb, .35), ...tete(V.titre, V.accroche), ...paras(V.description), chiffres(V.chiffres)), titre("Ce qu'il en sort"), h("div", { class: "photos une" }, photos([V.six]).firstChild), tags(V.tags)] },
    { id: "bornes", nom: "Les six étapes", page: () => [...tete("De l'idée à la maquette"), etapes(V.etapes), titre("Dans le logiciel"), photos(V.captures)] }] },
  { nom: "Animation", icone: '<path d="M3 10h18v10H3zM3 10l1-5 17-2 .5 4zM8.5 4.3L11 9M14 3.6L16.500 8.300"/>', image: F.episode.poster, onglets: [
    { id: "films", nom: "La Remontada", page: () => [duo(video(F.episode, true), ...tete(F.titre, F.episode.titre), h("p", {}, F.intro), tags(F.tags))] },
    { id: "methode", nom: "Comment je fais", page: () => [...tete("Du scénario à l'épisode"), etapes(F.methode)] }] },
  { nom: A.titre, icone: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H2"/>', image: A.boucle.poster, onglets: [
    { id: "auto", nom: "Le résultat", page: () => [duo(video(A.boucle, true), ...tete(A.titre, A.accroche), ...paras(A.description))] },
    { id: "chaine", nom: "La chaîne complète", page: () => [...tete("La chaîne complète"), etapes(A.etapes), chiffres(A.chiffres), tags(A.tags)] }] },
  { nom: "Qui je suis", icone: '<circle cx="12" cy="8" r="4.500"/><path d="M3.500 21a8.500 8.500 0 0 1 17 0"/>', onglets: [
    { id: "moi", nom: "Présentation", page: () => [duo(h("img", { class: "portrait", src: M.photo, alt: P.identite.nom }), ...tete(P.identite.nom, P.identite.accroche), ...paras(M.texte.map(t => t.replace("{age}", age))))] },
    { id: "travail", nom: "Ma méthode", page: () => [...tete("Ma méthode"), etapes(M.methode), titre("Compétences"), h("p", {}, M.competences.join(", "))] },
    { id: "parcours", nom: "Parcours", page: () => [...tete("Parcours"), titre("Études"), parcours(M.etudes), titre("Expériences"), parcours(M.experiences), titre("Langues"), h("p", {}, M.langues.join(", ")), h("p", { class: "actions" }, h("a", { href: M.cv, target: "_blank", rel: "noopener" }, "Ouvrir mon CV"))] }] },
  { nom: "Contact", icone: '<path d="M3 5h18v14H3zM3 6l9 7 9-7"/>', onglets: [
    { id: "contact", nom: "Nouveau message", page: () => [...tete("On en parle ?", "Un poste, un projet, une question : écris-moi."), h("p", {}, "Je cherche un emploi dans l'IA, et je réalise aussi des projets pour des clients."),
      h("p", { class: "actions" }, h("a", { href: lettre, class: "plein" }, "M'écrire"), h("a", { href: M.cv, target: "_blank", rel: "noopener" }, "Mon CV"), P.identite.liens.map(l => h("a", { href: l.url, target: "_blank", rel: "noopener" }, l.label))), h("p", { class: "adresse" }, P.identite.email)] }] }
];

/* ---------- le curseur de l'écran, et la main avec lui ---------- */
let bureau = null, doigt = matchMedia("(pointer: coarse)").matches, trajet = 0;
const ecran = $("#ecran"), curseur = $("#curseur"), pos = { x: 0, y: 0 };
function bouger(x, y) {
  const w = ecran.clientWidth, H = ecran.clientHeight; pos.x = Math.min(w - 2, Math.max(0, x)); pos.y = Math.min(H - 2, Math.max(0, y));
  curseur.style.transform = `translate(${pos.x}px, ${pos.y}px)`; bureau?.curseur?.(pos.x / w, pos.y / H);
}
const dansEcran = (cx, cy) => { const r = ecran.getBoundingClientRect(); return [(cx - r.left) * ecran.clientWidth / r.width, (cy - r.top) * ecran.clientHeight / r.height]; };
function glisser(cx, cy, ms = 380) {                        // le curseur y va tout seul : clavier, doigt, démarrage
  const n = ++trajet, [x, y] = dansEcran(cx, cy), a = { ...pos }, t0 = performance.now(); if (calme) { bouger(x, y); return Promise.resolve(); }
  return new Promise(ok => { const pas = () => { if (n !== trajet) return ok(); const t = Math.min(1, (performance.now() - t0) / ms), e = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2; bouger(a.x + (x - a.x) * e, a.y + (y - a.y) * e); if (t < 1) requestAnimationFrame(pas); else ok(); }; pas(); });
}
const centre = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * .62]; };
const cliquer = () => { bureau?.clic(); curseur.classList.add("appui"); setTimeout(() => curseur.classList.remove("appui"), 130); };
let pointe = null, occupe = false;                           // téléphone : dernier endroit touché, main en route
async function toucher(el) {
  const [x, y] = pointe && performance.now() - pointe.t < 900 ? [pointe.x, pointe.y] : centre(el), [ex, ey] = dansEcran(x, y);
  await bureau?.toucher(x, y); bouger(ex, ey); curseur.classList.remove("appui"); void curseur.offsetWidth; curseur.classList.add("appui");
  $("#fenetre").style.setProperty("--depuis", `${ex}px ${ey}px`);
}
async function choisir(el, action) {                        // à la souris c'est immédiat ; sinon la main fait le trajet, puis clique
  if (TEL) { if (occupe) return; occupe = true; try { await toucher(el); action(); } finally { occupe = false; } return; }
  if (doigt) { await glisser(...centre(el)); cliquer(); await new Promise(r => setTimeout(r, 90)); }
  action();
}
if (TEL) {
  addEventListener("pointerdown", e => { pointe = { x: e.clientX, y: e.clientY, t: performance.now() }; }, { capture: true, passive: true });
  ecran.addEventListener("click", e => { const b = e.target.closest("button, a"); if (b && !occupe) toucher(b); });      // boutons des pages : le geste seul
} else {
addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; doigt = false; trajet++; bouger(...dansEcran(e.clientX, e.clientY)); }, { passive: true });
addEventListener("pointerdown", e => { doigt = e.pointerType !== "mouse"; if (!doigt) cliquer(); }, { capture: true, passive: true });
addEventListener("keydown", () => { doigt = true; }, true);
ecran.addEventListener("focusin", e => { if (doigt && e.target.matches("button, a, input") && e.target.matches(":focus-visible")) glisser(...centre(e.target)); });
}

/* ---------- habillage ---------- */
const [prenom, ...reste] = P.identite.nom.split(" ");
$("#prenom").textContent = prenom; $("#nom").textContent = reste.join(" "); $("#role").textContent = P.identite.accroche;
$(".demarrage p").textContent = $(".postit strong").textContent = P.identite.nom;
for (const a of APPLIS) {
  const ouvrir = e => { const b = e.currentTarget; choisir(b, () => !TEL && a === ouverte && b.parentElement.id === "barre" ? aller(null) : aller(a.dernier || a.onglets[0].id)); };
  if (TEL) {                                                 // les projets en grand avec leur image, le reste dans le dock
    a.tache = h("button", { type: "button", class: a.large && "large", onclick: ouvrir }, a.image ? h("img", { src: a.image, alt: "" }) : svg(a.icone), h("span", {}, a.nom));
    $(a.image ? "#icones" : "#barre").append(a.tache); continue;
  }
  a.tache = h("button", { type: "button", onclick: ouvrir, "aria-label": a.nom }, svg(a.icone), h("span", {}, a.nom));
  $("#barre").append(a.tache); $("#icones").append(h("button", { type: "button", onclick: ouvrir }, svg(a.icone), h("span", {}, a.nom)));
}
if (TEL) {
  $("#barre").append(h("a", { href: M.cv, target: "_blank", rel: "noopener" }, svg('<path d="M6 2.500h8l4.500 4.500v14.500H6zM14 2.500V7h4.500M9 12h6.500M9 16h6.500"/>'), h("span", {}, "Mon CV")));
  $("#etat").append($("#heure"), $("#eteindre")); $("#fermer").replaceChildren(svg('<path d="M15 4l-8 8 8 8"/>')); $("#fermer").setAttribute("aria-label", "Retour à l'accueil");
  $("#invite").textContent = "Mon portfolio est là-dedans. Touche l'écran pour l'allumer."; $("#barre").setAttribute("aria-label", "Dock");
  $(".demarrage").prepend(h("b", {}, new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })), h("span", {}, new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })));
}
const heure = () => { $("#heure").textContent = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }); }; heure(); setInterval(heure, 10000);
function loupe(p) { const d = $("#loupe"); d.querySelector("img").src = p.src; d.querySelector("img").alt = p.legende; d.querySelector("figcaption").textContent = p.legende; d.showModal(); }
$("#loupe").addEventListener("click", e => { if (e.target.tagName !== "IMG") $("#loupe").close(); });

/* ---------- fenêtre : l'adresse (#maison, #jeu…) dit quel onglet est ouvert ---------- */
let ouverte = null, onglet = null, plein = false;
const aller = id => { if (location.hash.slice(1) !== (id || "")) history.pushState(null, "", id ? "#" + id : location.pathname + location.search); router(); };
function router() {
  const id = location.hash.slice(1), a = APPLIS.find(x => x.onglets.some(o => o.id === id)) || null, o = a?.onglets.find(x => x.id === id);
  if (a && !allume) allumer(true);
  if (id === onglet) return;
  const page = $("#page"), avait = ouverte; page.querySelectorAll("video").forEach(v => { vus.unobserve(v); v.pause(); });
  ouverte = a; onglet = o?.id || null; $("#fenetre").hidden = !a; document.body.classList.toggle("ouvert", !!a); $("#nom-appli").textContent = a?.nom || ""; $("#icones").inert = !!a;
  if (TEL && !a !== !avait) cadrer();                        // le téléphone se rapproche pour lire, et recule sur l'accueil
  for (const x of APPLIS) { x.tache.toggleAttribute("data-active", x === a); if (x === a) x.tache.setAttribute("aria-current", "true"); else x.tache.removeAttribute("aria-current"); }
  if (!a) { if (plein) agrandir(false); avait?.tache.focus({ preventScroll: true }); return; }
  a.dernier = o.id;
  if (a !== avait) $("#onglets").replaceChildren(...a.onglets.map(x => h("button", { type: "button", role: "tab", "data-id": x.id, onclick: e => choisir(e.currentTarget, () => aller(x.id)) }, x.nom)));
  for (const b of $("#onglets").children) { const s = b.dataset.id === o.id; b.setAttribute("aria-selected", s); b.tabIndex = s ? 0 : -1; if (s) $("#onglets").scrollLeft = b.offsetLeft - $("#onglets").offsetLeft - 60; }
  page.replaceChildren(...o.page().filter(Boolean)); page.scrollTop = 0; page.setAttribute("aria-label", o.nom);
}
$("#onglets").addEventListener("keydown", e => {
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
  const l = [...e.currentTarget.children], b = l[(l.indexOf(document.activeElement) + d + l.length) % l.length]; b.focus(); aller(b.dataset.id);
});
addEventListener("popstate", router); addEventListener("hashchange", router);
$("#fermer").onclick = $("#accueil").onclick = e => choisir(e.currentTarget, () => aller(null));
addEventListener("keydown", e => { if (e.key === "Escape" && !$("#loupe").open) { if (plein) agrandir(false); else if (ouverte) aller(null); } });

/* ---------- où est l'écran, en pixels ---------- */
function rect() {
  const W = innerWidth, H = innerHeight;
  if (plein) return { x: 0, y: 0, w: W, h: H };
  if (TEL) {                                                 // de la place à droite pour la main, sauf quand on lit
    const debout = W < H; let w, hh;
    if (ouverte) { w = debout ? Math.min(W - 14, H * .64) : W - 14; return { x: (W - w) / 2, y: 7, w, h: H - 14 }; }
    if (debout) { w = Math.min(W - 72, H * .52); hh = Math.min(H - 84, w * 2.2); } else { w = W - 170; hh = H - 34; }
    return { x: (W - w) / 2 - (debout ? 14 : 45), y: (H - hh) * .4, w, h: hh };
  }
  // fenêtre étroite : l'écran reste un écran d'ordinateur (jamais tout en hauteur), un peu plus bas dans la pièce
  const w = Math.min(W * (W < 760 ? .93 : .86), H * .69 * 1.78), hh = Math.min(H * .69, Math.max(w * .72, 430)), y = H * .028 + (H * .69 - hh) * .45;
  return allume ? { x: (W - w) / 2, y, w, h: hh } : { x: (W - w * .74) / 2, y: y + hh * .16, w: w * .74, h: hh * .74 };
}
let base = null;
const cote = r => ouverte ? { x: r.x + r.w + 8, y: r.y + r.h * .7 } : { x: r.x + r.w + 9, y: r.y + r.h * (allume ? .8 : .7) };    // la main attend sur le bord droit
function cadrer(direct) { base = rect(); const m = $("#moniteur").style; m.width = base.w + "px"; m.height = base.h + "px"; if (bureau) bureau.cadrer(base, direct, cote(base)); else poser(base); }
function poser(r) { $("#moniteur").style.transform = `translate(${r.x}px, ${r.y}px) scale(${r.w / base.w}, ${r.h / base.h})`; }
function agrandir(oui) {
  plein = oui; document.body.classList.toggle("plein", oui); const b = $("#agrandir"); b.setAttribute("aria-label", oui ? "Revenir au bureau" : "Agrandir l'écran");
  b.replaceChildren(svg(oui ? '<path d="M9 3v6H3M15 21v-6h6M9 9L3 3M15 15l6 6"/>' : '<path d="M14 3h7v7M10 21H3v-7M21 3l-8 8M3 21l8-8"/>')); cadrer();
}
$("#agrandir").onclick = e => choisir(e.currentTarget, () => agrandir(!plein));
addEventListener("resize", () => cadrer(true));

/* ---------- marche / arrêt ---------- */
let allume = false;
const APPAREIL = TEL ? "le téléphone" : "l'ordinateur"; $("#marche").setAttribute("aria-label", "Allumer " + APPAREIL); $("#eteindre").setAttribute("aria-label", "Éteindre " + APPAREIL);
function clac() {
  try { const a = new AudioContext(), b = a.createBuffer(1, a.sampleRate * .05, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (a.sampleRate * .004));
    const s = a.createBufferSource(), g = a.createGain(); g.gain.value = .3; s.buffer = b; s.connect(g).connect(a.destination); s.start(); s.onended = () => a.close(); } catch {}
}
function allumer(direct) {
  if (allume) return; allume = true; const c = document.body.classList; c.remove("eteint"); $("#marche").setAttribute("aria-label", "Éteindre " + APPAREIL);
  bureau?.allumer(true); cadrer(direct); $("#systeme").inert = false;
  if (direct || calme) return;
  clac(); c.add("demarre");
  setTimeout(() => { c.remove("demarre"); if (!allume || ouverte || TEL) return; if (doigt) setTimeout(() => ouverte || glisser(...centre($("#icones").firstChild), 900), 250); }, 1500);
}
function eteindre() { aller(null); plein = false; allume = false; document.body.classList.remove("plein", "demarre"); document.body.classList.add("eteint"); $("#systeme").inert = true; $("#marche").setAttribute("aria-label", "Allumer " + APPAREIL); bureau?.allumer(false); clac(); cadrer(); }
$("#marche").onclick = e => TEL ? choisir(e.currentTarget, () => allumer()) : allume ? eteindre() : allumer(); $("#noir").onclick = () => allumer();
$("#eteindre").onclick = e => choisir(e.currentTarget, eteindre);

agrandir(false); bouger(ecran.clientWidth * .5, ecran.clientHeight * .5); router();
try {
  const creer = TEL ? (await import("./telephone.js")).creerTelephone : (await import("./bureau.js")).creerBureau;
  bureau = await creer({ canvas: $("#scene"), surCadre: poser });
  bureau.allumer(allume); cadrer(true); bouger(pos.x, pos.y);
} catch (e) { console.error(e); document.body.classList.add("sans3d"); }   // sans 3D, l'écran marche quand même
