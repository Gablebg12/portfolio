/* Commun à tous les styles : statut ouvert / fermé, jour en cours, entrée du hero */
(function () {
  var J = ["dim", "lun", "mar", "mer", "jeu", "ven", "sam"], N = { lun: "lundi", mar: "mardi", mer: "mercredi", jeu: "jeudi", ven: "vendredi", sam: "samedi", dim: "dimanche" };
  var mn = function (t) { var p = t.split(":"); return +p[0] * 60 + +p[1]; };
  var hh = function (m) { return Math.floor(m / 60) + "h" + (m % 60 ? String(m % 60).padStart(2, "0") : ""); };
  document.documentElement.classList.add("js");
  var t = document.querySelector("[data-horaires]");
  if (t) {
    var H = JSON.parse(t.getAttribute("data-horaires")), d = new Date(), j = J[d.getDay()], m = d.getHours() * 60 + d.getMinutes(), txt = "", ok = false;
    document.querySelectorAll('[data-jour="' + j + '"]').forEach(function (tr) { tr.classList.add("aujourdhui"); });
    (H[j] || []).some(function (p) {
      if (m >= mn(p[0]) && m < mn(p[1])) { ok = true; txt = "Ouvert, service jusqu'à " + hh(mn(p[1])); return true; }
      if (m < mn(p[0])) { txt = "Ouvre aujourd'hui à " + hh(mn(p[0])); return true; }
    });
    if (!txt) for (var i = 1; i <= 7; i++) { var k = J[(d.getDay() + i) % 7]; if ((H[k] || []).length) { txt = "Fermé, ouvre " + (i === 1 ? "demain" : N[k]) + " à " + hh(mn(H[k][0][0])); break; } }
    document.querySelectorAll("[data-statut]").forEach(function (el) { el.classList.add(ok ? "est-ouvert" : "est-ferme"); var s = el.querySelector("[data-statut-texte]"); if (s) s.textContent = txt; });
  }
  requestAnimationFrame(function () { document.documentElement.classList.add("pret"); });
})();

/* Assiette qui tourne : la position de défilement dans la section épinglée pilote la rotation,
   le zoom, le changement de plat et le texte affiché. Rien ne bouge si le visiteur limite les animations. */
(function () {
  var sec = document.querySelector("[data-scrolly]"); if (!sec) return;
  var assiette = sec.querySelector("[data-assiette]"), plats = sec.querySelectorAll("[data-plat]"), etapes = sec.querySelectorAll("[data-etape]"), barre = sec.querySelector("[data-progres]");
  var calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lisse = function (a, b, t) { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
  var demande = false;
  function maj() {
    demande = false;
    var r = sec.getBoundingClientRect(), total = sec.offsetHeight - window.innerHeight;
    var p = Math.min(1, Math.max(0, -r.top / total));
    var etape = p < 0.36 ? 0 : p < 0.66 ? 1 : 2;
    etapes.forEach(function (e, i) { e.classList.toggle("actif", i === etape); });
    barre.style.transform = "scaleY(" + p + ")";
    if (calme) { plats[1].style.opacity = etape === 2 ? 1 : 0; return; }
    var zoom = 1 + 0.2 * lisse(0.3, 0.45, p) - 0.2 * lisse(0.56, 0.68, p);
    assiette.style.transform = "rotate(" + (p * 420) + "deg) scale(" + zoom + ")";
    var bascule = lisse(0.64, 0.74, p);
    plats[0].style.opacity = 1 - bascule;
    plats[1].style.opacity = bascule;
    plats[1].style.transform = "scale(" + (0.85 + 0.15 * bascule) + ")";
    document.body.style.setProperty("--teinte", bascule);
  }
  window.addEventListener("scroll", function () { if (!demande) { demande = true; requestAnimationFrame(maj); } }, { passive: true });
  window.addEventListener("resize", maj);
  maj();
})();
