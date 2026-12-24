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

/* Ingrédients qui s'assemblent : chaque ingrédient a sa fenêtre de défilement ;
   il part de loin (dx, dy, rotation), arrive à sa place et l'étape correspondante s'allume. */
(function () {
  var sec = document.querySelector("[data-scrolly]"); if (!sec) return;
  var etapes = Array.prototype.slice.call(sec.querySelectorAll("[data-etape]"));
  var ingr = Array.prototype.slice.call(sec.querySelectorAll(".ingr"));
  var fin = sec.querySelector("[data-fin]");
  var calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var n = etapes.length;
  var douce = function (t) { return 1 - Math.pow(1 - t, 3); };
  var demande = false;
  function maj() {
    demande = false;
    var r = sec.getBoundingClientRect(), total = sec.offsetHeight - window.innerHeight;
    var p = Math.min(1, Math.max(0, -r.top / total));
    // l'assiette est là dès le début ; les 5 autres arrivent sur 0,05 -> 0,85
    ingr.forEach(function (g, i) {
      var e = etapes[i], t;
      if (i === 0) t = Math.min(1, p / 0.05 + 0.4);
      else { var debut = 0.05 + (i - 1) * 0.16, duree = 0.13; t = Math.min(1, Math.max(0, (p - debut) / duree)); }
      if (calme) t = t > 0 ? 1 : 0;
      var k = douce(t), dx = +e.dataset.dx * (1 - k), dy = +e.dataset.dy * (1 - k), rot = +e.dataset.r * (1 - k), s = 0.6 + 0.4 * k;
      g.style.transform = "translate(" + dx + "px," + dy + "px) rotate(" + rot + "deg) scale(" + s + ")";
      g.style.opacity = i === 0 ? 1 : Math.min(1, t * 1.6);
      e.classList.toggle("fait", t >= 1);
      e.classList.toggle("en-cours", t > 0 && t < 1);
    });
    fin.classList.toggle("visible", p > 0.88);
  }
  window.addEventListener("scroll", function () { if (!demande) { demande = true; requestAnimationFrame(maj); } }, { passive: true });
  window.addEventListener("resize", maj);
  maj();
})();
