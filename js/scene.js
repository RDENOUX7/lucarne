/* LUCARNE : la scène du match (but, gardien, tireur, ballon) */
'use strict';

const douceur = { sort: t => 1 - (1 - t) ** 3, entre: t => t * t, va: t => t * t * (3 - 2 * t), rebond: t => Math.abs(Math.sin(t * Math.PI * 2.5)) * (1 - t) };
const borne = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;

/** taille d'un pixel du jeu pour cet écran : toujours un nombre entier de pixels physiques */
function taillePixel(cssW, cible = 192) { const dpr = window.devicePixelRatio || 1; return Math.max(1, Math.round(cssW * dpr / cible)) / dpr; }

/** ballon : rayon en pixels, angle, couleurs */
function dessineBallon(B, x, y, r, a, col = ['#fffdf5', '#2a3040']) {
  B.disc(x, y, r + 1, ENCRE); B.disc(x, y, r, plusSombre(col[0], .16)); B.disc(x - r * .12, y - r * .14, r * .88, col[0]);
  if (r >= 2.4) { const p = r > 4 ? r * .32 : .9; B.disc(x + Math.cos(a) * r * .12, y + Math.sin(a) * r * .12, p, col[1]); for (let i = 0; i < 5; i++) { const b = a + i * 1.2566; const X = x + Math.cos(b) * r * .82, Y = y + Math.sin(b) * r * .82; if (Math.hypot(X - x, Y - y) < r) B.disc(X, Y, p * .72, col[1]); } }
  else B.p(x, y, K(col[1]));
}

class Scene {
  constructor(toile) { this.t = toile; this.g = toile.getContext('2d'); this.temps = 0; this.etat = 'attente'; this.pluie = []; this.ballonCol = ['#fffdf5', '#2a3040']; this.marche = false; this.dernier = 0; this.actif = false; }

  /** prépare un match. joueur : {peau, coiffe, tenue, num} */
  prepare(niv, joueur, cssW, cssH, basCss = 168) {
    const px = taillePixel(cssW), W = Math.ceil(cssW / px), H = Math.ceil(cssH / px);
    this.px = px; this.W = W; this.H = H; this.niv = niv; this.joueur = joueur; this.t.width = W; this.t.height = H; this.t.style.width = W * px + 'px'; this.t.style.height = H * px + 'px'; this.g.imageSmoothingEnabled = false;
    const yg = Math.round(H - basCss / px), lb = Math.min(W - 14, 182), x0 = Math.round((W - lb) / 2), hb = Math.round(lb * .4);
    this.yg = yg; this.but = { x0, x1: x0 + lb, yt: yg - hb, l: lb, h: hb };
    this.stade = peintStade(niv, W, H, yg, { c1: joueur.tenue.c1, c2: joueur.tenue.c2 });
    this.fonds = [this.stade.image(0, 0).toile(), this.stade.image(1, 0).toile()]; this.fondsExc = null;
    this.gardien = GARDIENS[this.stade.S.gardien]; this.filetFixe = null; this.cache = new Map(); this.remet();
    return this;
  }
  excite() { if (!this.fondsExc) this.fondsExc = [this.stade.image(2, .55).toile(), this.stade.image(3, .75).toile()]; return this.fondsExc; }
  remet() { this.etat = 'attente'; this.debut = this.temps; this.tir = null; this.pluie = []; this.secousse = 0; this.sale = true; }

  /** centre d'une zone du but, en pixels du jeu */
  zone(z) { const b = this.but, X = { G: b.x0 + b.l * .14, D: b.x1 - b.l * .14, C: (b.x0 + b.x1) / 2 }, Y = { H: b.yt + b.h * .24, B: b.yt + b.h * .8 }; return [X[z[1]], Y[z[0]]]; }
  zoneCss(z) { const [x, y] = this.zone(z); return [x * this.px, y * this.px]; }

  /** lance le tir. issue : 'but' | 'arret' | 'poteau' | 'dehors' ; promesse tenue à la fin de l'action */
  tire(z, issue, sons = {}) {
    let c = this.zone(z); const b = this.but, sg = z[1] === 'G' ? -1 : 1;
    if (issue === 'poteau') c = [sg < 0 ? b.x0 + .5 : b.x1 - .5, b.yt + (z[0] === 'H' ? 16 : b.h - 18)];
    if (issue === 'dehors') c = [c[0], b.yt - 13];
    const autre = Math.random() < .62; // sur un but, le gardien part souvent du mauvais côté
    this.tir = { z, issue, c, sg, plonge: issue === 'but' ? (autre ? -sg : sg) : sg, haut: z[0] === 'H', court: issue === 'but' && !autre, sons, faits: {}, a0: Math.random() * 6 };
    this.etat = 'tir'; this.debut = this.temps;
    return new Promise(ok => { this.fini = ok; });
  }

  dessineFilet(B, imp) {
    const { x0, x1, yt } = this.but, yg = this.yg, i0 = x0 + 10, i1 = x1 - 10, h0 = yt + 7, h1 = yg - 7, c = '#f2f5ee';
    const dev = (x, y) => { if (!imp) return [x, y]; const dx = imp.x - x, dy = imp.y - y, k = Math.exp(-(dx * dx + dy * dy) / (2 * 15 * 15)) * imp.k; return [x + dx * k * .62, y + dy * k * .62 + (imp.k * 2.2) * Math.exp(-(dx * dx + dy * dy) / 1800)]; };
    const lig = (ax, ay, bx, by, n) => { let [px, py] = dev(ax, ay); for (let i = 1; i <= n; i++) { const [qx, qy] = dev(ax + (bx - ax) * i / n, ay + (by - ay) * i / n); B.seg(px, py, qx, qy, c); px = qx; py = qy; } };
    const nv = Math.round((i1 - i0) / 7), nh = Math.round((h1 - h0) / 6), m = imp ? 9 : 1;
    for (let i = 0; i <= nv; i++) { const u = i / nv; lig(i0 + (i1 - i0) * u, h0, i0 + (i1 - i0) * u, h1, m); lig(x0 + 2 + (x1 - x0 - 4) * u, yt + 2, i0 + (i1 - i0) * u, h0, 1); }
    for (let j = 0; j <= nh; j++) { const v = j / nh; lig(i0, h0 + (h1 - h0) * v, i1, h0 + (h1 - h0) * v, imp ? 26 : 1); lig(x0 + 2, yt + 2 + (yg - yt - 3) * v, i0, h0 + (h1 - h0) * v, 1); lig(x1 - 2, yt + 2 + (yg - yt - 3) * v, i1, h0 + (h1 - h0) * v, 1); }
    lig(x0 + 6, yt + 5, x0 + 6, yg - 4, 1); lig(x1 - 6, yt + 5, x1 - 6, yg - 4, 1);
  }
  dessinePoteaux(B) {
    const { x0, x1, yt } = this.but, yg = this.yg, bois = { 1: ['#e8ecea', '#a9b4b6'], 5: ['#e9b84c', '#a97a26'] }[this.niv] || ['#fffef6', '#c3ccd0'];
    const po = x => { B.rect(x - 1, yt - 1, 5, yg - yt + 3, ENCRE); B.rect(x, yt, 3, yg - yt + 1, bois[0]); B.rect(x + 2, yt, 1, yg - yt + 1, bois[1]); if (this.niv === 1) for (let y = yt + 8; y < yg - 6; y += 16) { B.rect(x, y, 3, 8, '#d8493a'); B.rect(x + 2, y, 1, 8, '#a8352b'); } };
    B.rect(x0 - 2, yt - 2, x1 - x0 + 4, 5, ENCRE); po(x0 - 1); po(x1 - 2); B.rect(x0 - 1, yt - 1, x1 - x0 + 2, 3, bois[0]); B.rect(x0 - 1, yt + 1, x1 - x0 + 2, 1, bois[1]);
    if (this.niv === 1) for (let x = x0 + 10; x < x1 - 8; x += 24) { B.rect(x, yt - 1, 12, 3, '#d8493a'); B.rect(x, yt + 1, 12, 1, '#a8352b'); }
  }
  memo(cle, f) { let v = this.cache.get(cle); if (!v) { v = f(); this.cache.set(cle, v); if (this.cache.size > 160) this.cache.delete(this.cache.keys().next().value); } return v; }
  perso(cle, o) { return this.memo(cle, () => { const f = figure(o); return { c: f.b.toile(), ox: f.ox, oy: f.oy }; }); }
  pose(f, x, y) { this.g.drawImage(f.c, Math.round(x - f.ox), Math.round(y - f.oy)); }
  ombre(x, y, r) { const o = this.memo('omb' + Math.round(r), () => { const b = new Buf(Math.ceil(r * 2) + 2, Math.ceil(r * .6) + 2); b.ell(b.w / 2, b.h / 2, r, r * .28, '#1a2233'); return { c: b.toile() }; }); this.g.globalAlpha = .28; this.g.drawImage(o.c, Math.round(x - o.c.width / 2), Math.round(y - o.c.height / 2)); this.g.globalAlpha = 1; }

  /** une image. t : secondes depuis le début du jeu */
  rend(t) {
    this.temps = t; const g = this.g, { W, H, but, yg } = this, e = t - this.debut, T = this.tir, enTir = this.etat === 'tir' && T, cx = (but.x0 + but.x1) / 2;
    const TF = .62, VOL = .40, TA = TF + VOL; // frappe, durée de vol, arrivée
    const faire = (n, f) => { if (T && !T.faits[n]) { T.faits[n] = 1; f && f(); } };
    // foule
    const fete = enTir && T.issue === 'but' && e > TA, oh = enTir && T.issue !== 'but' && e > TA && e < TA + .5;
    let fd; if (fete || oh) fd = this.excite()[Math.floor(t * 9) % 2]; else fd = this.fonds[Math.floor(t * 1.6) % 2];
    g.setTransform(1, 0, 0, 1, 0, 0); let sx = 0, sy = 0; if (enTir && e > TA && e < TA + .28 && T.issue !== 'dehors') { const k = (1 - (e - TA) / .28) * 2.4; sx = Math.round(Math.sin(e * 90) * k); sy = Math.round(Math.cos(e * 70) * k); }
    if (window.__calme) sx = sy = 0;
    g.drawImage(fd, sx, sy); if (sx > 0) g.drawImage(fd, 0, 0, 1, H, 0, 0, sx, H); g.setTransform(1, 0, 0, 1, sx, sy);
    // filet
    const impact = enTir && T.issue === 'but' && e > TA ? Math.exp(-(e - TA) * 3.4) * Math.cos((e - TA) * 13) : 0;
    if (impact && Math.abs(impact) > .04) { const b = new Buf(W, H); this.dessineFilet(b, { x: T.c[0], y: T.c[1], k: impact }); this._tf = b.toile(this._tf); g.globalAlpha = .62; g.drawImage(this._tf, 0, 0); g.globalAlpha = 1; }
    else { if (!this.filetFixe) { const b = new Buf(W, H); this.dessineFilet(b); this.filetFixe = b.toile(); } g.globalAlpha = .5; g.drawImage(this.filetFixe, 0, 0); g.globalAlpha = 1; }
    // ballon dans le filet : derrière le gardien
    const pos = this.positionBallon(e, TF, VOL, cx); const dansFilet = enTir && T.issue === 'but' && e > TA;
    if (dansFilet) this.ballon(pos);
    // poteaux
    const pt = this.memo('poteaux', () => { const b = new Buf(W, H); this.dessinePoteaux(b); return { c: b.toile() }; }); 
    if (!dansFilet && enTir && T.issue === 'dehors' && e > TF + VOL * .8) this.ballon(pos);
    g.drawImage(pt.c, 0, 0);
    // gardien
    this.dessineGardien(e, t, TF, TA, cx);
    // ballon devant
    if (!dansFilet && !(enTir && T.issue === 'dehors' && e > TF + VOL * .8)) this.ballon(pos);
    // tireur
    this.dessineTireur(e, t, TF, TA, cx);
    // confettis
    if (fete) { faire('conf', () => { for (let i = 0; i < 46; i++) this.pluie.push({ x: cx + (Math.random() - .5) * W, y: but.yt - 60 - Math.random() * 90, vx: (Math.random() - .5) * 18, vy: 34 + Math.random() * 40, c: [this.joueur.tenue.c1, this.joueur.tenue.c2, '#f6c945', '#e0412f', '#fffdf2'][i % 5], p: Math.random() * 6 }); }); const dt = Math.min(.05, t - (this._tp || t)); for (const p of this.pluie) { p.x += (p.vx + Math.sin(t * 5 + p.p) * 14) * dt; p.y += p.vy * dt; g.fillStyle = typeof p.c === 'string' ? p.c : '#fff'; const w = Math.sin(t * 9 + p.p) > 0 ? 2 : 1; g.fillRect(Math.round(p.x), Math.round(p.y), w, 2); } }
    this._tp = t;
    // sons et fin
    if (enTir) {
      if (e > .02) faire('pas', T.sons.elan); if (e > TF) faire('frappe', T.sons.frappe);
      if (e > TA) faire('arrivee', T.sons[T.issue]);
      if (e > TA + (T.issue === 'but' ? 1.25 : .95)) { if (this.fini) { const f = this.fini; this.fini = null; f(T.issue); } }
    }
  }
  positionBallon(e, TF, VOL, cx) {
    const p0 = [cx, this.yg + 46], T = this.tir, enTir = this.etat === 'tir' && T; if (!enTir || e < TF) return { x: p0[0], y: p0[1], r: 5, a: .6, sol: p0[1] + 4 };
    const k = borne((e - TF) / VOL), c = T.c, u = k; let x = p0[0] + (c[0] - p0[0]) * u, y = p0[1] + (c[1] - p0[1]) * u - Math.sin(u * Math.PI) * (T.haut ? 13 : 4), r = 5 - 2.1 * u; const a = T.a0 + (e - TF) * 17; let sol = p0[1] + 4 + (this.yg - 2 - p0[1]) * u;
    if (k >= 1) {
      const q = e - TF - VOL, bas = this.yg - 6;
      if (T.issue === 'but') { const h = bas - c[1], tc = Math.sqrt(Math.max(.01, h) / 210); y = q < tc ? c[1] + 210 * q * q : bas - Math.abs(Math.sin((q - tc) * 9)) * 7 * Math.exp(-(q - tc) * 4); x = c[0] - T.sg * Math.min(6, q * 9); r = 2.9; sol = bas + 3; }
      else if (T.issue === 'arret') { x = c[0]; y = c[1]; const d = this.mainGardien; if (d) { x = d[0]; y = d[1]; } r = 3; sol = null; }
      else if (T.issue === 'poteau') { x = c[0] - T.sg * q * -46; y = c[1] + 130 * q * q - q * 34; r = 3 + q * 1.5; sol = this.yg + 6 + q * 14; if (y > sol) y = sol - Math.abs(Math.sin(q * 9)) * 6; }
      else { x = c[0] + T.sg * q * 22; y = c[1] - q * 58; r = Math.max(1.4, 2.9 - q * 1.5); sol = null; }
    }
    return { x, y, r, a: k >= 1 && T.issue === 'arret' ? T.a0 : a, sol };
  }
  ballon(p) {
    if (p.sol) this.ombre(p.x, p.sol, p.r + 1.5);
    const r = Math.round(p.r * 2) / 2, ai = ((Math.round(p.a / .42) % 15) + 15) % 15, f = this.memo('bal' + r + '_' + ai, () => { const n = Math.ceil(r * 2) + 5, b = new Buf(n, n); dessineBallon(b, n / 2, n / 2, r, ai * .42, this.ballonCol); return { c: b.toile() }; });
    this.g.drawImage(f.c, Math.round(p.x - f.c.width / 2), Math.round(p.y - f.c.height / 2));
  }
  dessineGardien(e, t, TF, TA, cx) {
    const G = this.gardien, T = this.tir, enTir = this.etat === 'tir' && T, yb = this.yg - 1, base = { s: G.s, tenue: G.tenue, peau: G.peau, coiffe: G.coiffe, gants: G.gants, casquette: G.casquette, moustache: G.moustache, barbe: G.barbe, barbeLongue: G.barbeLongue, lauriers: G.lauriers, humeur: G.humeur, toge: G.toge };
    this.mainGardien = null;
    if (!enTir || e < TF - .1) { const i = Math.floor((t * (enTir ? 5 : 2.2)) % 2), f = this.perso('g' + i, { ...base, pose: POSES[i ? 'garde2' : 'garde'], large: 60, haut: 64 }); this.ombre(cx, yb, 13); this.pose(f, cx + (enTir ? 0 : Math.round(Math.sin(t * .9) * 3)), yb); return; }
    const d = T.plonge, but = T.issue === 'but', k = borne((e - TF + .1) / (TA - TF + .06)), cible = T.court ? [T.c[0] - T.sg * 13, T.c[1] + (T.haut ? 13 : -10)] : (T.issue === 'arret' ? T.c : [cx + d * this.but.l * .33, T.haut && !but ? this.but.yt + 18 : yb - 14]);
    const haut = cible[1] < yb - 34, angF = d * (haut ? 1.02 : 1.5);
    // la main atteint la cible à l'arrivée du ballon
    const m = POSES.etire, L = 33 * G.s, hx = cible[0] - Math.sin(angF) * L, hy = cible[1] + Math.cos(angF) * L; // position du bassin
    const q = e - TA; let ang, X, Y, P;
    if (q < 0) { const u = douceur.sort(k); ang = angF * u; X = cx + (hx - cx) * u; Y = (yb - 21 * G.s) + (hy - (yb - 21 * G.s)) * u; P = melangePose(POSES.garde2, m, borne(u * 1.5)); }
    else { const tomb = borne(q / .34), sol = yb - 7 * G.s; ang = angF + (d * 1.57 - angF) * tomb; X = hx + d * Math.min(3, q * 14); Y = hy + (Math.max(hy, sol) - hy) * douceur.entre(tomb); P = m; }
    const A = tournePose({ ...P, hip: [0, -21] }, ang); const key = 'gp' + Math.round(ang * 12) + '_' + Math.round(borne(k * 1.5) * 5) + (q >= 0 ? 'f' : ''), f = this.perso(key, { ...base, pose: A, large: 124, haut: 84 });
    this.ombre(X, yb + 1, 15); this.pose(f, X, Y + 21 * G.s);
    if (T.issue === 'arret' && q >= -.02) { const mg = A.mG, md = A.mD; this.mainGardien = [X + (mg[0] + md[0]) / 2 * G.s + d * 2, Y + 21 * G.s + (mg[1] + md[1]) / 2 * G.s]; }
  }
  dessineTireur(e, t, TF, TA, cx) {
    const J = this.joueur, T = this.tir, enTir = this.etat === 'tir' && T, s = 1.3, sol = this.yg + 62, dep = [cx - 44, sol + 13], arr = [cx - 11, sol - 9];
    const o = { s, tenue: J.tenue, peau: J.peau, coiffe: J.coiffe, num: J.num, haut: 72, large: 70 }; let P, x, y, dos = true, extra = {};
    if (!enTir) { P = 'hanches'; [x, y] = dep; const r = Math.sin(t * 2.2) > 0 ? 0 : 1; y += 0; const f = this.perso('th' + r, { ...o, dos: true, pose: r ? { ...POSES.hanches, cou: [0, -35], tete: [0, -41.8], cG: [-11.6, -27.8], cD: [11.6, -27.8] } : POSES.hanches }); this.ombre(x, y, 13); this.pose(f, x, y); return; }
    if (e < TF - .1) { const u = borne(e / (TF - .1)); P = Math.floor(e * 11) % 2 ? 'course1' : 'course2'; x = dep[0] + (arr[0] - dep[0]) * u; y = dep[1] + (arr[1] - dep[1]) * u - (Math.floor(e * 11) % 2); }
    else if (e < TF - .01) { P = 'arme'; [x, y] = arr; } else if (e < TF + .07) { P = 'frappe'; x = arr[0] + 1; y = arr[1]; } else if (e < TA + .05) { P = 'suivi'; x = arr[0] + 2; y = arr[1] - 1; }
    else if (T.issue === 'but') { const q = e - TA; dos = false; extra.humeur = 'content'; P = Math.floor(q * 6) % 2 ? 'joie2' : 'joie'; x = arr[0] - 4; y = arr[1] + 2 - Math.abs(Math.sin(q * 9)) * 7; }
    else { P = 'decu'; [x, y] = arr; }
    const f = this.perso('t' + P + dos, { ...o, ...extra, dos, pose: POSES[P] }); this.ombre(x, arr[1] + 1, 13); this.pose(f, x, y);
  }
  /** boucle d'affichage : lente au repos, fluide pendant l'action */
  demarre() { if (this.actif) return; this.actif = true; const b = ms => { if (!this.actif) return; requestAnimationFrame(b); const pas = this.etat === 'tir' ? 15 : 90; if (ms - this.dernier < pas) return; this.dernier = ms; this.rend(ms / 1000); }; requestAnimationFrame(ms => { this.debut = ms / 1000; b(ms); }); }
  arrete() { this.actif = false; }
}
