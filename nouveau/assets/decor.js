/* Le décor : des images calculées sous Blender (Cycles), une par lumière (nuit, lampe, écran), additionnées ici en direct.
   Allumer la lampe ou l'écran change donc vraiment l'éclairage de la pièce. Toutes les mesures sont en centimètres.
   La caméra a trois positions : « off » (écran éteint : on voit toute la pièce, étagère comprise), « bureau » (accueil : on a zoomé sur l'écran, l'étagère est sortie de l'image) et « plein » (un dossier est ouvert, l'écran remplit tout).
   La place de chaque objet, [x, y, largeur, hauteur], est écrite par arranger.py (Blender) dans zones_large.json. */
const D = "media/decor/", CALME = matchMedia("(prefers-reduced-motion: reduce)").matches;
const PLANS = {
  pc: { dalle: [-29.9, 6.6, 59.8, 33.6], coin: .35, main: [8, -84, 104, 94], teinte: [.42, .6, 1], lum: { off: [1.7, 0, 0], on: [1, 1, 1] },
    fond: [-122, -46, 244, 118], pres: [-58, -16, 116, 64], images: { fond: "fond", pres: "pres", main: "main" }, nuit: "fond_nuit.jpg", jour: "fond.jpg",
    objets: { maison: [-32.4, 51.2, 17.9, 9.7], longere: [14, 50.6, 17.7, 6.7], spiderman: [41.2, 30.5, 9.7, 21.4], gants: [-50.2, 19.9, 9.4, 11.5], voiture: [-50.8, -4.1, 16.5, 12.9], clap: [-7.8, 51.7, 13.3, 15], cube: [43.8, 0.1, 7.1, 7.7], echecs: [38.4, -4.1, 6.4, 13.2], luffy: [32.7, 2.6, 7.8, 16], ballon: [-43, 6.2, 11.5, 12.1], lampe: [-52.4, 42, 16.5, 18.8] } },
  tel: { dalle: [-3.5, -7.585, 7, 15.17], coin: .8, teinte: [.5, .66, 1], lum: { off: [1.7, 0, 0], on: [1, 1, .8] }, fond: [-12, -20, 24, 40], images: { fond: "table" }, nuit: "table_nuit.jpg", jour: "table.jpg", objets: {} }
};
const SOMMET = "#version 300 es\nin vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
const PIXEL = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform vec4 vue,zf,zp,zm,halo; uniform vec3 k,teinte; uniform float ap,hf; uniform bool aPres,aMain;
uniform sampler2D f0,f1,f2,p0,p1,p2,m0,m1,m2;
vec3 lin(vec3 c){vec3 q=pow(c,vec3(2.2));return q/max(1.-q,.002);}
vec2 uv(vec4 z,vec2 c){return (c-z.xy)/z.zw;}
void main(){
  vec2 c=vue.xy+v*vue.zw,u=uv(zf,c); vec3 a=lin(texture(f0,u).rgb),b=lin(texture(f1,u).rgb),e=lin(texture(f2,u).rgb);
  if(aPres){ vec2 q=uv(zp,c); vec2 d=smoothstep(0.,.08,q)*smoothstep(0.,.08,1.-q); float w=d.x*d.y*ap; if(w>.001){a=mix(a,lin(texture(p0,q).rgb),w);b=mix(b,lin(texture(p1,q).rgb),w);e=mix(e,lin(texture(p2,q).rgb),w);} }
  if(aMain){ vec2 q=uv(zm,c); if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.){ vec4 x=texture(m0,q),y=texture(m1,q),z=texture(m2,q); a=a*(1.-x.a)+lin(x.rgb)*x.a; b=b*(1.-y.a)+lin(y.rgb)*y.a; e=e*(1.-z.a)+lin(z.rgb)*z.a; } }
  vec3 s=a*k.x+b*k.y+e*k.z*teinte; vec2 hq=(c-halo.xy)*halo.zw; s*=1.+hf*exp(-dot(hq,hq)*1.6); s=(s*(2.51*s+.03))/(s*(2.43*s+.59)+.14); s=clamp(s,0.,1.); s=mix(12.92*s,1.055*pow(s,vec3(1./2.4))-.055,step(.0031308,s));
  o=vec4(s+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1.);
}`;
const charger = async f => createImageBitmap(await (await fetch(D + f + ".webp")).blob(), { imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" });
const doux = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;

export function creerDecor({ genre, canvas, bas, doigt, surCadre }) {
  const P = PLANS[genre], tel = genre === "tel", [dx, dy, dw, dh] = P.dalle;
  let L = innerWidth, H = innerHeight, etat = "off", gl = null, prog, U = {}, sale = true;
  bas.src = D + P.nuit;

  /* ---------- la caméra : px par cm et point visé pour chaque position ---------- */
  function camera(e) {
    const cx = dx + dw / 2, cy = dy + dh / 2;
    if (tel) {
      if (L > H && e !== "off") e = "plein";                              // téléphone couché : pas de décor, l'interface prend tout
      const p = e === "plein" ? Math.max(L / dw, H / dh) * 1.12 : e === "bureau" ? Math.min(L * .81 / dw, H * .89 / dh) : Math.min(L / 16.5, H / 27);      // éteint : 16,5 cm de large, tous les objets de la table tiennent sur n'importe quel téléphone
      return { p: Math.max(p, L / 24, H / 40), cx, cy };
    }
    if (e === "plein") return { p: Math.max(L / dw, H / dh) * 1.01, cx, cy };
    if (e === "off") { const p = Math.max(Math.min(H / 90, L / 106), L / 244, H / 118), v = H / p; return { p, cx, cy: Math.max(-46 + v / 2, 69 - v / 2) }; }   // de l'étagère (69 cm) au clavier
    const mini = Math.min(740, L * .92) / dw, part = Math.max(.63, Math.min(.72, .63 + (840 - H) * .0006));      // l'écran ne descend pas sous 740 px de large, pour rester lisible
    const p = Math.min(Math.max(mini, Math.min(H * part / dh, L / 104.5), L / 243, H / 117), H / 37.5), v = H / p;
    return { p, cx, cy: Math.max(-46 + v / 2, Math.max(41.6, Math.min(45.8, 3 + v)) - v / 2) };   // 45,8 cm : juste sous l'étagère ; fenêtre basse : on garde d'abord l'écran entier
  }
  function rect(e) {                                                      // où tombe la dalle à l'écran, en pixels
    if (e === "plein" || (tel && L > H && e === "bureau")) return { x: 0, y: 0, w: L, h: H, r: 0 };
    const c = camera(e); return { x: (dx - c.cx) * c.p + L / 2, y: H / 2 - (dy + dh - c.cy) * c.p, w: dw * c.p, h: dh * c.p, r: P.coin * c.p };
  }
  let cam = camera("off"), cad = rect("off"), de = null, vers = null, t0 = 0, duree = 700, fini = null;
  const lum = [...P.lum.off], but = [...P.lum.off]; let lampe = false, allume = false;

  /* ---------- WebGL : facultatif. Sans lui, l'image fixe en dessous suffit ---------- */
  async function demarrer() {
    gl = canvas.getContext("webgl2", { alpha: true, antialias: false, powerPreference: "high-performance" }); if (!gl) return;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
        prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, SOMMET)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, PIXEL)); gl.linkProgram(prog); gl.useProgram(prog);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const lp = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    const max = gl.getParameter(gl.MAX_TEXTURE_SIZE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    const noms = Object.values(P.images).flatMap(n => ["nuit", "lampe", "ecran"].map(g => `${n}_${g}`)), place = Object.keys(P.images).flatMap(z => [0, 1, 2].map(i => z[0] + i));
    for (const n of ["vue", "zf", "zp", "zm", "k", "teinte", "ap", "aPres", "aMain", "halo", "hf"]) U[n] = gl.getUniformLocation(prog, n);
    gl.uniform1i(U.aPres, P.pres ? 1 : 0); gl.uniform1i(U.aMain, P.main ? 1 : 0); gl.uniform3fv(U.teinte, P.teinte); gl.uniform4fv(U.zf, P.fond); if (P.pres) gl.uniform4fv(U.zp, P.pres);
    ["f0", "f1", "f2", "p0", "p1", "p2", "m0", "m1", "m2"].forEach((n, i) => { gl.uniform1i(gl.getUniformLocation(prog, n), i); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); });
    canvas.addEventListener("webglcontextlost", () => { gl = null; canvas.style.opacity = 0; });
    const imgs = await Promise.all(noms.map(charger)); if (!gl) return;
    imgs.forEach((im, i) => { if (Math.max(im.width, im.height) > max) return; gl.activeTexture(gl.TEXTURE0 + ["f0", "f1", "f2", "p0", "p1", "p2", "m0", "m1", "m2"].indexOf(place[i])); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); im.close?.();
      for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v); gl.generateMipmap(gl.TEXTURE_2D); });
    sale = true; canvas.style.opacity = 1; reveiller();
  }

  /* ---------- la main sur la souris (ordinateur) : elle suit le curseur ---------- */
  const m = { x: 0, y: 1.5, z: 0 }, mb = { x: 0, y: 1.5, z: 0 };
  /* ---------- la main (téléphone) : toujours là, posée au bord de l'écran ; elle vient appuyer sur ce qu'on touche, puis se remet en place ---------- */
  const TIP = [3.7 / 18, 3.9 / 27], fd = { x: 0, y: 0, z: 1 }; let geste = null, ombre = null;
  const repos = () => { const e = Math.min(1, Math.max(0, (.81 - cad.w / L) / .38)), f = Math.min(1, Math.max(0, (cad.w / L - .84) / .16)); return { x: cad.x + cad.w * (.985 + .215 * e + .005 * f), y: cad.y + cad.h * (.79 - .22 * e - .05 * f) }; };   // éteint : posée à droite du téléphone, sans cacher les objets ; accueil : au bord ; dans une page : juste le bout du doigt
  function poserDoigt(t) {
    if (!tel || !ombre) return false; const r = repos(); let bouge = false;
    if (!geste) { fd.x = r.x; fd.y = r.y; fd.z = 1; }
    else { const g = geste, d = t - g.t0; bouge = true;
      if (d < g.aller) { const e = doux(Math.max(0, d) / g.aller); fd.x = g.de.x + (g.x - g.de.x) * e; fd.y = g.de.y + (g.y - g.de.y) * e; fd.z = g.de.z * (1 - e) + Math.sin(e * Math.PI) * .3; }
      else if (d < g.aller + 130) { fd.x = g.x; fd.y = g.y; fd.z = 0; }
      else { const f = Math.min(1, (d - g.aller - 130) / 460), e = doux(f); fd.x = g.x + (r.x - g.x) * e; fd.y = g.y + (r.y - g.y) * e; fd.z = e + Math.sin(e * Math.PI) * .25; if (f === 1) geste = null; } }
    const p = Math.min(cam.p, camera("bureau").p), w = 18 * p, s = 1 + fd.z * .05, o = `translate(${fd.x - w * TIP[0]}px,${fd.y - w * 1.5 * TIP[1]}px) scale(${s})`;      // deux images superposées : la main de nuit dessous, celle de jour par-dessus quand la lampe s'allume
    for (const e of [ombre, doigt]) { e.style.width = w + "px"; e.style.transform = o; e.style.transformOrigin = `${TIP[0] * 100}% ${TIP[1] * 100}%`; } doigt.style.opacity = Math.min(1, lum[1]).toFixed(3); ombre.style.filter = `drop-shadow(${-3 - fd.z * 10}px ${5 + fd.z * 14}px ${5 + fd.z * 12}px rgba(6,8,16,${.42 - fd.z * .14}))`; return bouge;
  }

  /* ---------- l'objet survolé s'éclaire ---------- */
  const halo = { z: [0, 0, 1, 1], f: 0, but: 0 };

  /* ---------- une image ---------- */
  let avant = 0, eveil = 0; const reveiller = (ms = 200) => { eveil = Math.max(eveil, performance.now() + ms); };
  function placerBas() { const [fx, fy, fw, fh] = P.fond, w = fw * cam.p, h = fh * cam.p; bas.style.width = w + "px"; bas.style.height = h + "px"; bas.style.transform = `translate(${(fx - cam.cx) * cam.p + L / 2}px,${H / 2 - (fy + fh - cam.cy) * cam.p}px)`; }
  function image(t) {
    requestAnimationFrame(image); if (document.hidden || (!sale && !de && t > eveil)) return; const dt = Math.min(.05, (t - avant) / 1000 || .016); avant = t; let bouge = sale; sale = false;
    if (de) { const f = Math.min(1, (t - t0) / duree), e = doux(f), l = Math.exp(Math.log(de.cam.p) + (Math.log(vers.cam.p) - Math.log(de.cam.p)) * e), q = Math.abs(vers.cam.p - de.cam.p) < .01 ? e : (1 / de.cam.p - 1 / l) / (1 / de.cam.p - 1 / vers.cam.p);
      cam = { p: l, cx: de.cam.cx + (vers.cam.cx - de.cam.cx) * q, cy: de.cam.cy + (vers.cam.cy - de.cam.cy) * q };
      for (const c in cad) cad[c] = de.cad[c] + (vers.cad[c] - de.cad[c]) * (c === "r" ? e : Math.min(1, Math.max(0, q)));
      surCadre(cad, f); bouge = true; if (f === 1) { de = null; const x = fini; fini = null; x?.(); } }
    const k = v => CALME ? 1 : 1 - Math.exp(-dt * v); for (let i = 0; i < 3; i++) { const d = but[i] - lum[i]; if (Math.abs(d) > .002) { lum[i] += d * k(i === 2 ? 9 : 6); bouge = true; } else lum[i] = but[i]; }
    if (P.main) for (const c in m) { const d = mb[c] - m[c]; if (Math.abs(d) > .004) { m[c] += d * k(c === "z" ? 26 : 13); bouge = true; } }
    if (Math.abs(halo.but - halo.f) > .004) { halo.f += (halo.but - halo.f) * k(10); bouge = true; } else halo.f = halo.but;
    if (poserDoigt(t)) bouge = true; if (bouge) reveiller(); placerBas();
    if (gl && prog) { const pr = Math.min(devicePixelRatio || 1, tel ? 2 : 1.5), w = Math.round(L * pr), h = Math.round(H * pr); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      gl.uniform4f(U.vue, cam.cx - L / cam.p / 2, cam.cy - H / cam.p / 2, L / cam.p, H / cam.p); gl.uniform3f(U.k, ...lum); if (P.pres) gl.uniform1f(U.ap, Math.min(1, Math.max(0, (cam.p - 8.5) / 3))); gl.uniform4f(U.halo, ...halo.z); gl.uniform1f(U.hf, halo.f);
      if (P.main) { const [a, b, c, d] = P.main, s = 1 - m.y * .006 - m.z * .004; gl.uniform4f(U.zm, a + m.x + c * (1 - s) * .35, b + m.y - m.z * .12 + d * (1 - s) * .8, c * s, d * s); } gl.drawArrays(gl.TRIANGLES, 0, 3); }
  }
  function aller(e, direct) {
    etat = e; const c = { cam: camera(e), cad: rect(e) }; fini?.(); fini = null;
    if (direct || CALME) { de = null; cam = c.cam; cad = { ...c.cad }; surCadre(cad, 1); sale = true; reveiller(); return Promise.resolve(); }
    de = { cam: { ...cam }, cad: { ...cad } }; vers = c; t0 = performance.now(); duree = e === "off" ? 700 : 760; reveiller(900); return new Promise(ok => { fini = ok; });
  }
  const lumieres = () => { but[0] = lampe ? 1 : allume ? 1.35 : P.lum.off[0]; but[1] = lampe ? P.lum.on[1] : 0; but[2] = allume ? P.lum.on[2] : 0; reveiller(); };
  addEventListener("resize", () => { L = innerWidth; H = innerHeight; aller(etat, true); });
  document.addEventListener("visibilitychange", () => { sale = true; reveiller(); });
  if (tel && doigt) { ombre = doigt.cloneNode(); ombre.id = "doigt_nuit"; doigt.before(ombre); ombre.src = D + "doigt_nuit.webp"; doigt.src = D + "doigt.webp"; ombre.hidden = doigt.hidden = false; }
  requestAnimationFrame(image); demarrer().catch(e => { console.warn("décor 3D indisponible", e); gl = null; bas.style.opacity = 1; });
  return {
    aller, rect, get etat() { return etat; },
    zone: (x, y, w, h) => ({ x: (x - cam.cx) * cam.p + L / 2, y: H / 2 - (y + h - cam.cy) * cam.p, w: w * cam.p, h: h * cam.p }),
    objets: () => P.objets,
    eclairer(n) { const z = P.objets[n]; halo.but = z ? (allume ? .75 : 2.2) : 0; if (z) halo.z = [z[0] + z[2] / 2, z[1] + z[3] / 2, 1 / (z[2] * .62 + 1), 1 / (z[3] * .62 + 1)]; reveiller(); },
    allumer(oui, direct) { allume = lampe = oui; lumieres(); if (direct) { lum.splice(0, 3, ...but); sale = true; } if (!gl) bas.src = D + (oui ? P.jour : P.nuit); },
    lampe() { lampe = !lampe; lumieres(); },
    curseur(x, y) { if (tel || etat === "plein") return; mb.x = (x / L - .5) * 8 - 1; mb.y = -(y / H - .5) * 4 + 1.5; reveiller(); },
    clic(oui) { mb.z = oui ? 1 : 0; reveiller(); },
    toucher(x, y) { if (!tel || CALME || L > H) return Promise.resolve(); const d = Math.hypot(x - fd.x, y - fd.y), g = Math.min(300, 150 + d * .26); geste = { x, y, de: { ...fd }, t0: performance.now(), aller: g }; reveiller(); return new Promise(ok => setTimeout(ok, g + 30)); }
  };
}
