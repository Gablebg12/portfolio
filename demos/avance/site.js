/* Forfait Avancé : menu plein écran, statut, prochain créneau, galerie, filtres,
   réservation pas à pas (créneaux calculés), carte cadeau avec aperçu, apparitions discrètes */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var D = JSON.parse(($("#donnees") || { textContent: "{}" }).textContent);
  var JOURS = ["dim", "lun", "mar", "mer", "jeu", "ven", "sam"];
  var NOMS = { lun: "lundi", mar: "mardi", mer: "mercredi", jeu: "jeudi", ven: "vendredi", sam: "samedi", dim: "dimanche" };
  var COURT = { lun: "lun.", mar: "mar.", mer: "mer.", jeu: "jeu.", ven: "ven.", sam: "sam.", dim: "dim." };
  var MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  var calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var min = function (t) { var p = t.split(":"); return +p[0] * 60 + +p[1]; };
  var hh = function (m) { return Math.floor(m / 60) + "h" + (m % 60 ? String(m % 60).padStart(2, "0") : ""); };
  var duree = function (m) { return m < 60 ? m + " min" : Math.floor(m / 60) + " h" + (m % 60 ? " " + String(m % 60).padStart(2, "0") : ""); };
  var jourTexte = function (d) { return NOMS[JOURS[d.getDay()]] + " " + d.getDate() + " " + MOIS[d.getMonth()]; };
  document.documentElement.classList.add("js");

  /* ---- Menu plein écran (Échap pour fermer, focus rendu au bouton) ---- */
  var btnMenu = $(".btn-menu"), menu = $("#menu-plein");
  function basculer(ouvrir) {
    btnMenu.setAttribute("aria-expanded", String(ouvrir));
    $("span", btnMenu).textContent = ouvrir ? "Fermer" : "Menu";
    document.documentElement.style.setProperty("--haut-entete", $(".entete").getBoundingClientRect().bottom + "px");
    menu.hidden = !ouvrir;
    document.body.classList.toggle("menu-ouvert", ouvrir);
    if (ouvrir) { var a = $("a", menu); if (a) a.focus(); } else btnMenu.focus();
  }
  if (btnMenu) {
    btnMenu.addEventListener("click", function () { basculer(menu.hidden); });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && !menu.hidden) basculer(false); });
  }

  /* ---- Horaires : jour en cours et statut ---- */
  if (D.horaires) {
    var now = new Date(), j = JOURS[now.getDay()], m = now.getHours() * 60 + now.getMinutes(), texte = "", ouvert = false;
    $$('[data-jour="' + j + '"]').forEach(function (tr) { tr.classList.add("aujourdhui"); });
    (D.horaires[j] || []).some(function (p) {
      if (m >= min(p[0]) && m < min(p[1])) { ouvert = true; texte = "Ouvert jusqu'à " + hh(min(p[1])); return true; }
      if (m < min(p[0])) { texte = "Ouvre aujourd'hui à " + hh(min(p[0])); return true; }
    });
    if (!texte) for (var d = 1; d <= 7; d++) {
      var jj = JOURS[(now.getDay() + d) % 7];
      if ((D.horaires[jj] || []).length) { texte = "Fermé, ouvre " + (d === 1 ? "demain" : NOMS[jj]) + " à " + hh(min(D.horaires[jj][0][0])); break; }
    }
    $$("[data-statut]").forEach(function (el) { el.classList.add(ouvert ? "est-ouvert" : "est-ferme"); $("[data-statut-texte]", el).textContent = texte; });
  }

  /* ---- Moteur de disponibilités ----
     Sur le vrai site, les rendez-vous déjà pris viendraient de l'agenda du salon.
     Ici, des créneaux occupés sont simulés de façon stable (même date = mêmes créneaux). */
  function graine(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
  function cle(d) { return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function occupe(d, membre) {
    var r = graine(cle(d) + membre), plages = D.horaires[JOURS[d.getDay()]] || [], blocs = [];
    plages.forEach(function (p) {
      var a = min(p[0]), b = min(p[1]), n = 2 + Math.floor(r() * 3);
      for (var i = 0; i < n; i++) { var debut = a + Math.floor(r() * ((b - a) / 15)) * 15, long = [45, 60, 90, 120][Math.floor(r() * 4)]; blocs.push([debut, debut + long]); }
    });
    return blocs;
  }
  function creneaux(d, dureeMin, membres) {
    var j = JOURS[d.getDay()], plages = D.horaires[j] || [], res = [], vus = {};
    var aujourdHui = cle(d) === cle(new Date()), limite = new Date().getHours() * 60 + new Date().getMinutes() + 120;
    membres.forEach(function (mb) {
      if (mb.jours.indexOf(j) < 0) return;
      var occ = occupe(d, mb.id);
      plages.forEach(function (p) {
        for (var t = min(p[0]); t + dureeMin <= min(p[1]); t += D.pas) {
          if (aujourdHui && t < limite) continue;
          var libre = occ.every(function (o) { return t + dureeMin <= o[0] || t >= o[1]; });
          if (libre && !vus[t]) { vus[t] = mb.id; res.push({ t: t, avec: mb.id }); }
        }
      });
    });
    return res.sort(function (a, b) { return a.t - b.t; });
  }
  function jourSuivant(i) { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return d; }

  /* ---- Accueil : prochain créneau libre pour une coupe ---- */
  var prochain = $("[data-prochain]");
  if (prochain && D.equipe) {
    for (var i = 0; i < 14; i++) {
      var dj = jourSuivant(i), c = creneaux(dj, 45, D.equipe);
      if (c.length) { $("[data-prochain-texte]").textContent = (i === 0 ? "aujourd'hui" : i === 1 ? "demain" : jourTexte(dj)) + " à " + hh(c[0].t); prochain.hidden = false; break; }
    }
  }

  /* ---- Galerie : défilement horizontal, flèches et compteur ---- */
  var gal = $("[data-galerie]");
  if (gal) {
    var figs = $$("figure", gal), compteur = $("[data-galerie-compteur]");
    var pad = function (n) { return String(n).padStart(2, "0"); };
    var actuelle = function () { var g = gal.getBoundingClientRect().left, best = 0, dist = 1e9; figs.forEach(function (f, i) { var x = Math.abs(f.getBoundingClientRect().left - g - parseFloat(getComputedStyle(gal).paddingLeft)); if (x < dist) { dist = x; best = i; } }); return best; };
    var aller = function (i) { i = Math.max(0, Math.min(figs.length - 1, i)); gal.scrollTo({ left: figs[i].offsetLeft - figs[0].offsetLeft, behavior: calme ? "auto" : "smooth" }); };
    gal.addEventListener("scroll", function () { compteur.textContent = pad(actuelle() + 1) + " / " + pad(figs.length); }, { passive: true });
    $("[data-galerie-prec]").addEventListener("click", function () { aller(actuelle() - 1); });
    $("[data-galerie-suiv]").addEventListener("click", function () { aller(actuelle() + 1); });
  }

  /* ---- Prestations : filtre par catégorie ---- */
  var filtres = $$("[data-cat]");
  filtres.forEach(function (b) {
    b.addEventListener("click", function () {
      filtres.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      $$("[data-categorie]").forEach(function (k) { k.hidden = b.dataset.cat !== "tout" && k.dataset.categorie !== b.dataset.cat; });
    });
  });

  /* ---- Réservation pas à pas ---- */
  var R = $("[data-resa]");
  if (R) {
    var form = $(".resa-form", R), etape = 1, choixJour = null, choixHeure = null;
    var P = {}; D.prestations.forEach(function (p) { P[p.id] = p; });
    var M = {}; D.equipe.forEach(function (x) { M[x.id] = x; });
    var val = function (n) { var el = form.querySelector('[name="' + n + '"]:checked'); return el ? el.value : ""; };
    var erreur = $(".resa-erreur", R);
    var params = new URLSearchParams(location.search);
    if (params.get("prestation") && P[params.get("prestation")]) form.querySelector('[name="prestation"][value="' + params.get("prestation") + '"]').checked = true;
    if (params.get("avec") && (M[params.get("avec")] || params.get("avec") === "indifferent")) form.querySelector('[name="avec"][value="' + params.get("avec") + '"]').checked = true;

    var total = function () {
      var p = P[val("prestation")]; if (!p) return null;
      var plus = form.massage.checked && p.id !== "massage";
      return { p: p, duree: p.duree + (plus ? 25 : 0), prix: p.prix + (plus ? 28 : 0), des: p.des };
    };
    var membresPossibles = function () {
      var t = total(); if (!t) return D.equipe;
      return D.equipe.filter(function (x) { return x.cats.indexOf(t.p.cat) > -1; });
    };
    function majRecap() {
      var t = total();
      $('[data-recap="prestation"]').textContent = t ? t.p.nom + (form.massage.checked && t.p.id !== "massage" ? " + massage" : "") : "À choisir";
      $('[data-recap="duree"]').textContent = t ? duree(t.duree) : "-";
      $('[data-recap="prix"]').textContent = t ? (t.des ? "dès " : "") + (t.prix ? t.prix + " €" : "Offert") : "-";
      var a = val("avec");
      $('[data-recap="avec"]').textContent = !a ? "-" : a === "indifferent" ? (choixHeure ? M[choixHeure.avec].nom + " (sans préférence)" : "Sans préférence") : M[a].nom;
      $('[data-recap="date"]').textContent = choixJour && choixHeure ? jourTexte(choixJour) + " à " + hh(choixHeure.t) : "-";
      // coiffeurs qui ne font pas la prestation choisie
      var ok = membresPossibles().map(function (x) { return x.id; });
      $$("[data-membre]").forEach(function (l) {
        var dispo = ok.indexOf(l.dataset.membre) > -1, inp = $("input", l);
        inp.disabled = !dispo; l.classList.toggle("indispo", !dispo); $(".choix-absent", l).hidden = dispo;
        if (!dispo && inp.checked) inp.checked = false;
      });
    }
    function dessinerJours() {
      var zone = $("[data-jours]"); zone.innerHTML = "";
      var t = total(), a = val("avec"), membres = a === "indifferent" ? membresPossibles() : [M[a]];
      for (var i = 0; i < D.jours; i++) {
        var d = jourSuivant(i), n = creneaux(d, t.duree, membres).length, ferme = !(D.horaires[JOURS[d.getDay()]] || []).length || !membres.some(function (x) { return x.jours.indexOf(JOURS[d.getDay()]) > -1; });
        var b = document.createElement("button");
        b.type = "button"; b.className = "jour"; b.setAttribute("role", "option"); b.disabled = !n;
        b.setAttribute("aria-selected", String(!!choixJour && cle(choixJour) === cle(d)));
        b.innerHTML = "<small>" + COURT[JOURS[d.getDay()]] + "</small><strong>" + d.getDate() + "</strong><small>" + (n ? n + " créneau" + (n > 1 ? "x" : "") : ferme ? "fermé" : "complet") + "</small>";
        b.setAttribute("aria-label", jourTexte(d) + (n ? ", " + n + " créneaux libres" : ferme ? ", fermé" : ", complet"));
        (function (dd) { b.addEventListener("click", function () { choixJour = dd; choixHeure = null; dessinerJours(); dessinerHeures(); majRecap(); }); })(d);
        zone.appendChild(b);
      }
      if (!choixJour) { var premier = $(".jour:not([disabled])", zone); if (premier) premier.click(); }
    }
    function dessinerHeures() {
      var zone = $("[data-creneaux]"); zone.innerHTML = "";
      if (!choixJour) return;
      var t = total(), a = val("avec"), membres = a === "indifferent" ? membresPossibles() : [M[a]];
      var liste = creneaux(choixJour, t.duree, membres);
      var titre = document.createElement("p"); titre.className = "creneaux-titre"; titre.textContent = jourTexte(choixJour).replace(/^./, function (x) { return x.toUpperCase(); }); zone.appendChild(titre);
      [["Matin", 0, 720], ["Après-midi", 720, 1080], ["Soirée", 1080, 1440]].forEach(function (g) {
        var items = liste.filter(function (c) { return c.t >= g[1] && c.t < g[2]; }); if (!items.length) return;
        var bloc = document.createElement("div"); bloc.className = "creneaux-groupe";
        bloc.innerHTML = "<p>" + g[0] + "</p>";
        var grille = document.createElement("div"); grille.className = "creneaux-grille";
        items.forEach(function (c) {
          var b = document.createElement("button"); b.type = "button"; b.className = "heure"; b.textContent = hh(c.t);
          b.setAttribute("aria-pressed", String(!!choixHeure && choixHeure.t === c.t));
          b.addEventListener("click", function () { choixHeure = c; $$(".heure", zone).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); majRecap(); erreur.textContent = ""; });
          grille.appendChild(b);
        });
        bloc.appendChild(grille); zone.appendChild(bloc);
      });
    }
    function verifier(n) {
      if (n === 1 && !val("prestation")) return "Choisissez une prestation.";
      if (n === 2 && !val("avec")) return "Choisissez un coiffeur, ou « Sans préférence ».";
      if (n === 3 && !choixHeure) return "Choisissez une heure.";
      if (n === 4) {
        var manque = $$("[required]", $('[data-etape="4"]')).filter(function (c) {
          var ok = c.value.trim() !== "";
          if (c.type === "tel") ok = c.value.replace(/\D/g, "").length >= 10;
          if (c.type === "email") ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.value);
          c.setAttribute("aria-invalid", String(!ok)); return !ok;
        });
        if (manque.length) { manque[0].focus(); return "Vérifiez votre nom, votre téléphone (10 chiffres) et votre e-mail."; }
      }
      return "";
    }
    function aller(n) {
      etape = n;
      $$(".etape", R).forEach(function (f) { f.hidden = +f.dataset.etape !== n; });
      $$("[data-etape-ind]", R).forEach(function (li) {
        var k = +li.dataset.etapeInd;
        if (k === n) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
        li.classList.toggle("fait", k < n);
      });
      $("[data-retour]").hidden = n === 1;
      $("[data-suivant]").hidden = n === 4;
      $("[data-valider]").hidden = n !== 4;
      erreur.textContent = "";
      if (n === 3) { dessinerJours(); dessinerHeures(); }
      var top = R.getBoundingClientRect().top + window.scrollY - 90;
      if (window.scrollY > top) window.scrollTo({ top: top, behavior: calme ? "auto" : "smooth" });
      var leg = $('[data-etape="' + n + '"] legend'); if (leg) { leg.tabIndex = -1; leg.focus({ preventScroll: true }); }
    }
    form.addEventListener("change", function (ev) {
      if (ev.target.name === "prestation" || ev.target.name === "massage" || ev.target.name === "avec") { choixJour = null; choixHeure = null; }
      majRecap(); erreur.textContent = "";
    });
    $("[data-suivant]").addEventListener("click", function () { var e = verifier(etape); if (e) { erreur.textContent = e; return; } aller(etape + 1); });
    $("[data-retour]").addEventListener("click", function () { aller(etape - 1); });
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var e = verifier(4); if (e) { erreur.textContent = e; return; }
      var t = total(), avec = M[choixHeure.avec].nom;
      var fini = function () {
        $("[data-fin-nom]").textContent = form.nom.value.trim().split(" ")[0];
        $("[data-fin-recap]").textContent = t.p.nom + " avec " + avec + ", " + jourTexte(choixJour) + " à " + hh(choixHeure.t) + " (" + duree(t.duree) + ").";
        $("[data-fin-tel]").textContent = form.telephone.value;
        $("[data-fin-demo]").hidden = !!D.action;
        $(".resa-etapes", R).hidden = true; $(".resa-grille", R).hidden = true;
        var fin = $(".resa-fin", R); fin.hidden = false; fin.focus();
        window.scrollTo({ top: R.getBoundingClientRect().top + window.scrollY - 100, behavior: calme ? "auto" : "smooth" });
      };
      if (!D.action) return fini();
      var fd = new FormData(form); fd.append("date", cle(choixJour)); fd.append("heure", hh(choixHeure.t)); fd.append("coiffeur", avec);
      fetch(D.action, { method: "POST", body: fd, headers: { Accept: "application/json" } })
        .then(function (r) { if (!r.ok) throw 0; fini(); })
        .catch(function () { erreur.textContent = "L'envoi n'a pas fonctionné. Appelez le salon au " + D.salon.telephone + "."; });
    });
    // fichier agenda (.ics) pour ajouter le rendez-vous à son téléphone
    $("[data-ics]").addEventListener("click", function () {
      var t = total(), d = new Date(choixJour); d.setMinutes(choixHeure.t);
      var f = new Date(d.getTime() + t.duree * 60000);
      var z = function (x) { return x.getFullYear() + String(x.getMonth() + 1).padStart(2, "0") + String(x.getDate()).padStart(2, "0") + "T" + String(x.getHours()).padStart(2, "0") + String(x.getMinutes()).padStart(2, "0") + "00"; };
      var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//" + D.salon.nom + "//FR", "BEGIN:VEVENT", "UID:" + Date.now() + "@salon", "DTSTAMP:" + z(new Date()), "DTSTART:" + z(d), "DTEND:" + z(f),
        "SUMMARY:" + t.p.nom + " (" + D.salon.nom + ")", "LOCATION:" + D.salon.adresse, "DESCRIPTION:Avec " + M[choixHeure.avec].nom + ". Pour modifier : " + D.salon.telephone, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "rendez-vous-salon.ics"; document.body.appendChild(a); a.click(); a.remove();
    });
    majRecap();
    aller(val("prestation") ? (val("avec") ? 3 : 2) : 1);
  }

  /* ---- Carte cadeau : aperçu en direct ---- */
  var C = $("[data-cadeau]");
  if (C) {
    var cf = $(".cadeau-form", C), libre = $("[data-libre]", C);
    var majCarte = function () {
      var m = (cf.querySelector('[name="montant"]:checked') || {}).value, sel = cf.prestation, opt = sel.options[sel.selectedIndex];
      libre.hidden = m !== "libre";
      var valeur = sel.value ? opt.textContent.replace(/\s*\(.*\)$/, "") : (m === "libre" ? (cf.querySelector("#libre").value || "...") + " €" : m + " €");
      $("[data-ca-valeur]").textContent = valeur;
      $("[data-ca-valeur]").classList.toggle("ca-texte", !!sel.value);
      $("[data-ca-pour]").textContent = cf.pour.value.trim() || "Camille";
      $("[data-ca-de]").textContent = cf.de.value.trim() || "Léa";
      $("[data-ca-mot]").textContent = cf.message.value.trim() || "Joyeux anniversaire !";
    };
    cf.addEventListener("input", majCarte); cf.addEventListener("change", majCarte); majCarte();
    cf.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var err = $(".resa-erreur", C), manque = $$("[required]", cf).filter(function (c) {
        var ok = c.value.trim() !== "";
        if (c.type === "email") ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.value);
        if (c.type === "tel") ok = c.value.replace(/\D/g, "").length >= 10;
        c.setAttribute("aria-invalid", String(!ok)); return !ok;
      });
      var m = (cf.querySelector('[name="montant"]:checked') || {}).value, l = +cf.querySelector("#libre").value;
      if (m === "libre" && !cf.prestation.value && !(l >= 20 && l <= 500)) { manque.push(cf.querySelector("#libre")); }
      if (manque.length) { err.textContent = "Il manque une information (prénoms, e-mail, téléphone ou montant entre 20 et 500 €)."; manque[0].focus(); return; }
      err.textContent = "";
      var ok = $(".cadeau-ok", C); ok.hidden = false;
      ok.textContent = (D.action ? "Merci ! " : "Démonstration : ") + "le salon vous enverrait un lien de paiement par e-mail, puis la carte pour " + cf.pour.value.trim() + ".";
    });
  }

  /* ---- Apparitions discrètes ---- */
  if ("IntersectionObserver" in window && !calme) {
    document.documentElement.classList.add("anim");
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("vu"); io.unobserve(x.target); } }); }, { rootMargin: "0px 0px -10% 0px" });
    $$(".apparait").forEach(function (el) { io.observe(el); });
  }
})();
