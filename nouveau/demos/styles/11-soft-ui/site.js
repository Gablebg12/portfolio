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

/* Soft UI : les puces changent le panneau (clic ou flèches du clavier), jamais automatiquement */
(function () {
  var puces = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function choisir(b, focus) {
    puces.forEach(function (p) {
      var on = p === b; p.setAttribute("aria-selected", String(on)); p.tabIndex = on ? 0 : -1;
      var pan = document.getElementById(p.getAttribute("aria-controls")); pan.hidden = !on;
      if (on) { pan.classList.remove("entre"); void pan.offsetWidth; pan.classList.add("entre"); }
    });
    if (focus) b.focus();
  }
  puces.forEach(function (b, i) {
    b.addEventListener("click", function () { choisir(b); });
    b.addEventListener("keydown", function (e) { var k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (k) { e.preventDefault(); choisir(puces[(i + k + puces.length) % puces.length], true); } });
  });
})();
