/* Forfait Intermédiaire : en-tête, statut ouvert/fermé, carte à onglets, visionneuse photo, réservation */
(function () {
  var JOURS = ["dim", "lun", "mar", "mer", "jeu", "ven", "sam"];
  var NOMS = { lun: "lundi", mar: "mardi", mer: "mercredi", jeu: "jeudi", ven: "vendredi", sam: "samedi", dim: "dimanche" };
  var MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  var h = function (t) { var p = t.split(":"); return +p[0] + "h" + (p[1] === "00" ? "" : p[1]); };
  var min = function (t) { var p = t.split(":"); return +p[0] * 60 + +p[1]; };
  var hhmm = function (m) { return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
  var calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---- En-tête : devient opaque dès qu'on quitte la photo d'accueil ---- */
  var entete = $("[data-entete]");
  if (entete && entete.classList.contains("sur-photo")) {
    var maj = function () { entete.classList.toggle("defile", window.scrollY > 40); };
    maj(); window.addEventListener("scroll", maj, { passive: true });
  }

  /* ---- Menu mobile ---- */
  var burger = $(".burger");
  if (burger) burger.addEventListener("click", function () {
    var ouvert = burger.getAttribute("aria-expanded") === "true";
    document.documentElement.style.setProperty("--haut-entete", $(".entete-in").getBoundingClientRect().bottom + "px");
    burger.setAttribute("aria-expanded", String(!ouvert));
    burger.setAttribute("aria-label", ouvert ? "Ouvrir le menu" : "Fermer le menu");
    document.body.classList.toggle("menu-ouvert", !ouvert);
  });
  $$(".nav a").forEach(function (a) { a.addEventListener("click", function () { document.body.classList.remove("menu-ouvert"); if (burger) burger.setAttribute("aria-expanded", "false"); }); });

  /* ---- Horaires : jour en cours + statut ouvert / fermé ---- */
  var table = $("[data-horaires]");
  if (table) {
    var horaires = JSON.parse(table.getAttribute("data-horaires"));
    var now = new Date(), jour = JOURS[now.getDay()], m = now.getHours() * 60 + now.getMinutes();
    $$('[data-jour="' + jour + '"]').forEach(function (tr) { tr.classList.add("aujourdhui"); });
    var texte = "", ouvert = false, plages = horaires[jour] || [];
    for (var i = 0; i < plages.length; i++) {
      if (m >= min(plages[i][0]) && m < min(plages[i][1])) { ouvert = true; texte = "Ouvert, service jusqu'à " + h(plages[i][1]); break; }
      if (m < min(plages[i][0])) { texte = "Fermé pour le moment, ouvre à " + h(plages[i][0]); break; }
    }
    if (!texte) for (var d = 1; d <= 7; d++) {
      var j = JOURS[(now.getDay() + d) % 7];
      if ((horaires[j] || []).length) { texte = "Fermé, ouvre " + (d === 1 ? "demain" : NOMS[j]) + " à " + h(horaires[j][0][0]); break; }
    }
    $$("[data-statut]").forEach(function (el) { el.classList.add(ouvert ? "est-ouvert" : "est-ferme"); $("[data-statut-texte]", el).textContent = texte; });
  }

  /* ---- Carte : onglets accessibles (flèches du clavier), filtre végétarien, allergènes ---- */
  var onglets = $$('[role="tab"]');
  function activer(btn, focus) {
    onglets.forEach(function (o) {
      var actif = o === btn;
      o.setAttribute("aria-selected", String(actif)); o.tabIndex = actif ? 0 : -1;
      document.getElementById(o.getAttribute("aria-controls")).hidden = !actif;
    });
    if (focus) btn.focus();
    history.replaceState(null, "", "#" + btn.getAttribute("aria-controls"));
  }
  onglets.forEach(function (o, i) {
    o.addEventListener("click", function () { activer(o); });
    o.addEventListener("keydown", function (ev) {
      var k = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0;
      if (k) { ev.preventDefault(); activer(onglets[(i + k + onglets.length) % onglets.length], true); }
    });
  });
  if (onglets.length && location.hash) { var cible = $('[aria-controls="' + location.hash.slice(1) + '"]'); if (cible) activer(cible); }
  var filtre = $("[data-filtre]");
  if (filtre) filtre.addEventListener("change", function () {
    $$(".rubrique").forEach(function (r) {
      var visibles = 0;
      $$(".plat", r).forEach(function (p) { var ok = !filtre.checked || p.dataset.tags.split(" ").indexOf(filtre.dataset.filtre) > -1; p.hidden = !ok; if (ok) visibles++; });
      $(".aucun", r).hidden = visibles > 0;
    });
  });
  var allerg = $("[data-allergenes]");
  if (allerg) allerg.addEventListener("change", function () { document.body.classList.toggle("voir-allergenes", allerg.checked); });
  var impr = $("[data-imprimer]");
  if (impr) impr.addEventListener("click", function () { window.print(); });

  /* ---- Visionneuse photo (clavier : Échap, flèches) ---- */
  var vis = $("[data-visionneuse]");
  if (vis) {
    var items = $$(".galerie-item"), idx = 0, dernier = null;
    var montrer = function (i) { idx = (i + items.length) % items.length; var it = items[idx]; $("img", vis).src = it.dataset.grand; $("img", vis).alt = it.dataset.alt; $("figcaption", vis).textContent = it.dataset.alt; };
    var fermer = function () { vis.hidden = true; document.body.classList.remove("vis-ouverte"); if (dernier) dernier.focus(); };
    items.forEach(function (it, i) { it.addEventListener("click", function () { dernier = it; montrer(i); vis.hidden = false; document.body.classList.add("vis-ouverte"); $(".vis-fermer", vis).focus(); }); });
    $(".vis-fermer", vis).addEventListener("click", fermer);
    $(".vis-prec", vis).addEventListener("click", function () { montrer(idx - 1); });
    $(".vis-suiv", vis).addEventListener("click", function () { montrer(idx + 1); });
    vis.addEventListener("click", function (ev) { if (ev.target === vis) fermer(); });
    document.addEventListener("keydown", function (ev) {
      if (vis.hidden) return;
      if (ev.key === "Escape") fermer();
      if (ev.key === "ArrowLeft") montrer(idx - 1);
      if (ev.key === "ArrowRight") montrer(idx + 1);
    });
  }

  /* ---- Réservation : jours fermés refusés, créneaux selon le service, récapitulatif ---- */
  var resa = $(".resa");
  if (resa) {
    var H = JSON.parse(resa.dataset.horaires), pas = +resa.dataset.pas, marge = +resa.dataset.marge;
    var date = $("#date"), heure = $("#heure"), aide = $("[data-aide-date]"), retour = $(".retour", resa);
    var auj = new Date(); auj.setHours(0, 0, 0, 0);
    var iso = function (d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
    var maxD = new Date(auj); maxD.setDate(maxD.getDate() + 90);
    date.min = iso(auj); date.max = iso(maxD);
    var lire = function () { var p = date.value.split("-"); return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]) : null; };
    date.addEventListener("change", function () {
      var d = lire(); heure.innerHTML = ""; heure.disabled = true;
      if (!d) return;
      var j = JOURS[d.getDay()], services = H[j] || [];
      if (!services.length) { aide.textContent = "Le restaurant est fermé le " + NOMS[j] + ". Choisissez un autre jour."; aide.classList.add("erreur"); date.setAttribute("aria-invalid", "true"); heure.innerHTML = "<option value=''>Fermé ce jour-là</option>"; return; }
      aide.classList.remove("erreur"); date.removeAttribute("aria-invalid");
      var estAuj = d.getTime() === auj.getTime(), maintenant = new Date().getHours() * 60 + new Date().getMinutes(), n = 0;
      services.forEach(function (s, k) {
        var g = document.createElement("optgroup"); g.label = min(s[0]) < 15 * 60 ? "Midi" : "Soir";
        for (var t = min(s[0]); t <= min(s[1]) - marge; t += pas) {
          if (estAuj && t < maintenant + 60) continue;
          var o = document.createElement("option"); o.value = hhmm(t); o.textContent = h(hhmm(t)); g.appendChild(o); n++;
        }
        if (g.children.length) heure.appendChild(g);
      });
      if (!n) { heure.innerHTML = "<option value=''>Plus de créneau en ligne aujourd'hui</option>"; aide.textContent = "Pour ce soir, appelez directement le restaurant."; return; }
      heure.disabled = false;
      aide.textContent = "Service du " + NOMS[j] + " : " + services.map(function (s) { return h(s[0]) + " - " + h(s[1]); }).join(" et ") + ".";
    });
    resa.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var invalides = $$("[required]", resa).filter(function (c) {
        var ok = c.value.trim() !== "" && !c.disabled && !(c.id === "date" && c.getAttribute("aria-invalid") === "true");
        if (c.type === "tel") ok = ok && c.value.replace(/\D/g, "").length >= 10;
        if (c.id !== "date") c.setAttribute("aria-invalid", String(!ok));
        return !ok;
      });
      var email = $("#email");
      if (email.value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value)) { email.setAttribute("aria-invalid", "true"); invalides.push(email); } else email.removeAttribute("aria-invalid");
      if (invalides.length) { retour.textContent = "Il manque une information : date, heure, nom ou téléphone (10 chiffres)."; invalides[0].focus(); return; }
      var d = lire(), recap = "Table pour " + $("#couverts").value + " " + (+$("#couverts").value > 1 ? "personnes" : "personne") + ", " + NOMS[JOURS[d.getDay()]] + " " + d.getDate() + " " + MOIS[d.getMonth()] + " à " + h(heure.value) + ".";
      var fini = function () {
        $("[data-recap-nom]").textContent = $("#nom").value.trim();
        $("[data-recap]").textContent = recap;
        $("[data-recap-tel]").textContent = $("#tel").value;
        $("[data-recap-demo]").hidden = resa.dataset.demo !== "oui";
        resa.hidden = true; var c = $(".resa-confirmation"); c.hidden = false; c.focus(); window.scrollTo({ top: c.getBoundingClientRect().top + window.scrollY - 120, behavior: calme ? "auto" : "smooth" });
      };
      if (resa.dataset.demo === "oui") return fini();
      retour.textContent = "Envoi en cours...";
      fetch(resa.action, { method: "POST", body: new FormData(resa), headers: { Accept: "application/json" } })
        .then(function (r) { if (!r.ok) throw 0; fini(); })
        .catch(function () { retour.textContent = "L'envoi n'a pas fonctionné. Appelez-nous, nous prenons la réservation par téléphone."; });
    });
  }

  /* ---- Apparitions discrètes ---- */
  if ("IntersectionObserver" in window && !calme) {
    document.documentElement.classList.add("anim");
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("vu"); io.unobserve(x.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    $$(".apparait").forEach(function (el) { io.observe(el); });
  }
})();
