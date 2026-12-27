/* LUCARNE : la scène du match (but, gardien, tireur, ballon, fêtes de but, météo) */
'use strict';

const douceur = { sort: t => 1 - (1 - t) ** 3, entre: t => t * t, va: t => t * t * (3 - 2 * t), rebond: t => Math.abs(Math.sin(t * Math.PI * 2.5)) * (1 - t) };
const borne = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;

/** taille d'un pixel du jeu pour cet écran : un nombre pair de pixels physiques, pour que chaque petit pixel tombe juste */
function taillePixel(cssW, cible = 192) { const dpr = window.devicePixelRatio || 1; return Math.max(1, Math.round(cssW * dpr / cible / FIN)) * FIN / dpr; }

/* ---------- le ballon : une vraie boule qui roule ---------- */
const OR_ = (1 + Math.sqrt(5)) / 2, NORM = Math.hypot(1, OR_), ICO = []; for (const a of [-1, 1]) for (const b of [-OR_, OR_]) ICO.push([0, a / NORM, b / NORM], [a / NORM, b / NORM, 0], [b / NORM, 0, a / NORM]);
/** motifs : reçoivent un point de la sphère, renvoient le numéro de la couleur */
const PEAU_BALLON = {
  pentagones: (x, y, z) => { let m = -1, n = -1; for (const p of ICO) { const d = x * p[0] + y * p[1] + z * p[2]; if (d > m) { n = m; m = d; } else if (d > n) n = d; } return m > .93 ? 1 : m - n < .035 && m < .9 ? 2 : 0; },
  etoiles: (x, y, z) => { let m = -1; for (const p of ICO) m = Math.max(m, x * p[0] + y * p[1] + z * p[2]); return m > .955 ? 1 : 0; },
  bandes: (x, y, z) => Math.abs(y) < .16 || Math.abs(x * .5 + z * .87) < .13 || Math.abs(x * .5 - z * .87) < .13 ? 1 : 0,
  plage: (x, y, z) => Math.abs(y) > .93 ? 0 : ((Math.floor((Math.atan2(z, x) / Math.PI + 1) * 3) % 3) + 3) % 3,
  planete: (x, y, z) => Math.sin(x * 4.2 + Math.sin(z * 3.1) * 1.4) + Math.sin(y * 3.6 + x * 2 + 1) > .55 ? 1 : Math.abs(y) > .9 ? 2 : 0,
  lune: (x, y, z) => { for (const [a, b, c, r] of [[.6, .5, .62, .93], [-.7, .2, .68, .95], [.1, -.75, .65, .9], [-.3, .7, -.65, .92], [.8, -.3, -.5, .94], [-.6, -.5, -.6, .9], [.1, .1, -.99, .95], [.2, .1, .97, .975]]) if (x * a + y * b + z * c > r) return 1; return 0; },
  flammes: (x, y, z) => { const a = y + Math.sin(Math.atan2(z, x) * 5) * .22; return a > .25 ? 0 : a > -.3 ? 2 : 1; },
  damier: (x, y, z) => ((Math.floor((Math.atan2(z, x) / Math.PI + 1) * 4) + Math.floor((y + 1) * 3)) % 2 + 2) % 2,
  racine: (x, y, z) => { for (const s of [1, -1]) { const a = x * s, b = y; if (z * s > .2) { const q = (x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((a - x0) * dx + (b - y0) * dy) / (dx * dx + dy * dy))); return Math.hypot(a - x0 - t * dx, b - y0 - t * dy); }; if (Math.min(q(-.62, .05, -.42, -.02), q(-.42, -.02, -.18, .5), q(-.18, .5, .06, -.45), q(.06, -.45, .66, -.45)) < .085) return 1; } } return 0; }
};
/** ballon : centre, rayon en pixels du jeu, angle, couleurs {c: [..], m: motif} (ou une simple liste de couleurs) */
function dessineBallon(B, x, y, r, a, col = ['#fffdf5', '#2a3040']) {
  const C = Array.isArray(col) ? { c: col, m: 'pentagones' } : col, f = PEAU_BALLON[C.m || 'pentagones'], e = B.e, R = C.c.map(c => rampe(c, 'm')), mat = rampe(C.c[2] || melange(C.c[0], C.c[1], .3), 'm'); if (R.length < 3) R[2] = mat;
  const cx = x * e, cy = y * e, rr = r * e, bord = rr + (r > 2 ? 1.2 : .9), ca = Math.cos(a), sa = Math.sin(a), encre = K('#161226');
  for (let Y = Math.floor(cy - bord); Y <= cy + bord; Y++) for (let X = Math.floor(cx - bord); X <= cx + bord; X++) {
    const px = (X + .5 - cx) / rr, py = (Y + .5 - cy) / rr, d2 = px * px + py * py; if (d2 > 1) { if ((X + .5 - cx) ** 2 + (Y + .5 - cy) ** 2 < bord * bord) B.f(X, Y, encre); continue; }
    const pz = Math.sqrt(1 - d2), l = px * LX + py * LY + pz * LZ, y1 = py * ca - pz * sa, z1 = py * sa + pz * ca, x2 = px * .83 + z1 * .55, z2 = -px * .55 + z1 * .83, k = f(x2, y1, z2);
    B.f(X, Y, r < 2 ? R[k === 1 ? 1 : 0][l < .3 ? 1 : 2] : tonB(R[k], l + .06));
  }
}

/* ---------- les fêtes de but : q = secondes depuis le but ; renvoie la posture et le déplacement (en unités) ---------- */
const pasDe = (q, d, L) => L[Math.floor(q / d) % L.length];
const FETES = {
  saut: q => ({ p: pasDe(q, .16, ['joie', 'joie2']), dy: -Math.abs(Math.sin(q * 9)) * 5.4 }),
  glissade: q => ({ p: q < .22 ? 'joie2' : 'glisse', dx: 24 * douceur.sort(borne((q - .22) / 1)) - 6, herbe: q > .22 && q < .9 }),
  avion: q => ({ p: pasDe(q, .17, ['avion1', 'avion2']), dx: Math.sin(q * 3.1) * 13, dy: -Math.abs(Math.sin(q * 18.5)) * 1.2 }),
  salto: q => { const c = q % 1.7; if (c < .14) return { p: 'danse3' }; const t = borne((c - .14) / .66); return t < 1 ? { p: t < .16 || t > .88 ? 'joie' : 'boule', dy: -Math.sin(Math.PI * t) * 25, ang: -6.283 * douceur.va(t) } : { p: 'joie2', dy: c < .95 ? 1 : 0 }; },
  silence: q => ({ p: 'silence', dx: Math.sin(q * 2.4) * .8 }),
  oreille: q => ({ p: 'oreille', dx: Math.sin(q * 3) * 1.6 }),
  muscles: q => ({ p: pasDe(q, .28, ['muscles', 'muscles2']) }),
  patron: q => ({ p: 'bras', dy: Math.abs(Math.sin(q * 3.4)) * .7 }),
  danse: q => ({ p: pasDe(q, .15, ['danse1', 'danse3', 'danse2', 'danse3']) }),
  robot: q => ({ p: pasDe(q, .26, ['robot1', 'robot2']) }),
  freestyle: q => ({ p: pasDe(q, .19, ['micro1', 'micro2']) }),
  dj: q => ({ p: pasDe(q, .17, ['dj1', 'dj2']) }),
  coeur: q => ({ p: 'coeur', dy: Math.abs(Math.sin(q * 5)) * .9, coeurs: 1 })
};

/** ce que figure() attend pour dessiner le joueur */
const optsJoueur = J => ({ tenue: J.tenue, peau: J.peau, coiffe: J.coiffe, num: J.num, nom: J.nom, barbe: J.barbe, accs: J.accs, brassard: J.brassard, bracelet: J.bracelet, toge: J.tenue.toge });

class Scene {
  constructor(toile) { this.t = toile; this.g = toile.getContext('2d'); this.temps = 0; this.etat = 'attente'; this.pluie = []; this.ballonCol = ['#fffdf5', '#2a3040']; this.marche = false; this.dernier = 0; this.actif = false; this.fete = 'saut'; }

  /** prépare un match. joueur : {peau, coiffe, tenue, num, nom...} */
  prepare(niv, joueur, cssW, cssH, basCss = 168) {
    const px = taillePixel(cssW), W = Math.ceil(cssW / px), H = Math.ceil(cssH / px);
    this.px = px; this.W = W; this.H = H; this.niv = niv; this.joueur = joueur; this.t.width = W * FIN; this.t.height = H * FIN; this.t.style.width = W * px + 'px'; this.t.style.height = H * px + 'px'; this.g.imageSmoothingEnabled = false;
    const yg = Math.round(H - basCss / px), lb = Math.min(W - 14, 182), x0 = Math.round((W - lb) / 2), hb = Math.round(lb * .4);
    this.yg = yg; this.but = { x0, x1: x0 + lb, yt: yg - hb, l: lb, h: hb };
    this.stade = peintStade(niv, W, H, yg, { c1: joueur.tenue.c1, c2: joueur.tenue.c2 });
    this.fonds = [this.stade.image(0, 0).toile(), this.stade.image(1, 0).toile()]; this.fondsExc = null;
    this.gardien = gardienDe(niv); this.filetFixe = null; this.cache = new Map(); this.meteo = null; this.remet(); clearTimeout(this.avance);
    return this;
  }
  excite() { if (!this.fondsExc) this.fondsExc = [this.stade.image(2, .55).toile(), this.stade.image(3, .75).toile()]; return this.fondsExc; }
  remet() { this.etat = 'attente'; this.debut = this.temps; this.tir = null; this.pluie = []; this.sale = true; }
  /** dessine à l'avance, un peu à la fois, ce que le prochain tir demandera */
  chauffe() {
    clearTimeout(this.avance); const L = [() => this.excite()], cx = this.W / 2, HB = -POSES.etire.hip[1];
    for (const p of ['course1', 'course2', 'arme', 'frappe', 'suivi', 'decu']) L.push(() => this.tireur(p, p !== 'decu'));
    for (const q of [0, .2, .4, .6, .8, 1]) L.push(() => { const F = FETES[this.fete] || FETES.saut, r = F(q); if (!r.ang) this.tireur(r.p, false, 'content'); });
    for (const haut of [1, 0]) for (const d of [-1, 1]) for (let i = 0; i <= 9; i++) L.push(() => { const u = douceur.sort(i / 9), a = d * (haut ? 1.02 : 1.5) * u; this.plongeon(a, borne(u * 1.5), HB); });
    const f = () => { if (!this.actif || this.etat === 'tir') { if (this.actif) this.avance = setTimeout(f, 400); return; } const k = L.shift(); if (k) { k(); this.avance = setTimeout(f, 24); } }; this.avance = setTimeout(f, 500); void cx;
  }

  /** centre d'une zone du but, en pixels du jeu */
  zone(z) { const b = this.but, X = { G: b.x0 + b.l * .14, D: b.x1 - b.l * .14, C: (b.x0 + b.x1) / 2 }, Y = { H: b.yt + b.h * .24, B: b.yt + b.h * .8 }; return [X[z[1]], Y[z[0]]]; }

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
  /** abrège la fête */
  passe() { const e = this.temps - this.debut; if (this.etat === 'tir' && this.fini && e > 1.35) { const f = this.fini; this.fini = null; f(this.tir.issue); } }

  dessineFilet(B, imp) {
    const { x0, x1, yt } = this.but, yg = this.yg, i0 = x0 + 10, i1 = x1 - 10, h0 = yt + 7, h1 = yg - 7, c = '#f6f9f4';
    const dev = (x, y) => { if (!imp) return [x, y]; const dx = imp.x - x, dy = imp.y - y, k = Math.exp(-(dx * dx + dy * dy) / (2 * 15 * 15)) * imp.k; return [x + dx * k * .62, y + dy * k * .62 + (imp.k * 2.2) * Math.exp(-(dx * dx + dy * dy) / 1800)]; };
    const lig = (ax, ay, bx, by, n) => { let [px, py] = dev(ax, ay); for (let i = 1; i <= n; i++) { const [qx, qy] = dev(ax + (bx - ax) * i / n, ay + (by - ay) * i / n); B.seg(px, py, qx, qy, c, 1, 1); px = qx; py = qy; } };
    const nv = Math.round((i1 - i0) / 5), nh = Math.round((h1 - h0) / 4.5), m = imp ? 9 : 1;
    for (let i = 0; i <= nv; i++) { const u = i / nv; lig(i0 + (i1 - i0) * u, h0, i0 + (i1 - i0) * u, h1, m); lig(x0 + 2 + (x1 - x0 - 4) * u, yt + 2, i0 + (i1 - i0) * u, h0, 1); }
    for (let j = 0; j <= nh; j++) { const v = j / nh; lig(i0, h0 + (h1 - h0) * v, i1, h0 + (h1 - h0) * v, imp ? 26 : 1); lig(x0 + 2, yt + 2 + (yg - yt - 3) * v, i0, h0 + (h1 - h0) * v, 1); lig(x1 - 2, yt + 2 + (yg - yt - 3) * v, i1, h0 + (h1 - h0) * v, 1); }
    lig(x0 + 4.6, yt + 4, x0 + 4.6, yg - 3, 1); lig(x0 + 7.3, yt + 5.6, x0 + 7.3, yg - 5, 1); lig(x1 - 4.6, yt + 4, x1 - 4.6, yg - 3, 1); lig(x1 - 7.3, yt + 5.6, x1 - 7.3, yg - 5, 1);
  }
  dessinePoteaux(B) {
    const { x0, x1, yt } = this.but, yg = this.yg, base = STADES[this.niv].base || this.niv, bois = base === 1 ? '#e8ecea' : base === 5 ? '#e9b84c' : '#fbfaf2', r = rampe(bois, 'm'), rr = rampe('#d8493a', 'm'), raye = base === 1;
    const po = x => { B.rect(x - .5, yt - 1, 4, yg - yt + 2.5, '#161226'); for (let i = 0; i < 6; i++) for (let y = yt - .5; y < yg + 1; y += .5) { const R = raye && ((y - yt) % 16) >= 8 && y < yg - 6 ? rr : r; B.rect(x + i / 2, y, .5, .5, R[[3, 4, 2, 2, 1, 1][i]]); } };
    B.rect(x0 - 1.5, yt - 1.5, x1 - x0 + 3, 4, '#161226'); po(x0 - 1); po(x1 - 2);
    for (let i = 0; i < 6; i++) for (let x = x0 - 1; x < x1 + 1; x += .5) { const R = raye && ((x - x0) % 24) >= 10 && ((x - x0) % 24) < 22 ? rr : r; B.rect(x, yt - 1 + i / 2, .5, .5, R[[4, 3, 2, 2, 1, 0][i]]); }
  }
  memo(cle, f) { let v = this.cache.get(cle); if (!v) { v = f(); this.cache.set(cle, v); if (this.cache.size > 220) this.cache.delete(this.cache.keys().next().value); } return v; }
  perso(cle, o) { return this.memo(cle, () => { const f = figure(o); return { c: f.b.toile(), ox: f.ox, oy: f.oy }; }); }
  /** colle une image, en coordonnées du jeu, sur la grille des petits pixels */
  im(c, x, y) { this.g.drawImage(c, Math.round(x * FIN), Math.round(y * FIN)); }
  pose(f, x, y) { this.im(f.c, x - f.ox, y - f.oy); }
  ombre(x, y, r) { const o = this.memo('omb' + Math.round(r), () => { const b = new Buf(Math.ceil(r * 2) + 2, Math.ceil(r * .6) + 2); b.ell(b.w / 2, b.h / 2, r, r * .26, '#0e1a22'); return { c: b.toile() }; }); this.g.globalAlpha = .34; this.im(o.c, x - o.c.lw / 2, y - o.c.lh / 2); this.g.globalAlpha = 1; }

  /** une image. t : secondes depuis le début du jeu */
  rend(t) {
    this.temps = t; const g = this.g, { W, H, but, yg } = this, e = t - this.debut, T = this.tir, enTir = this.etat === 'tir' && T, cx = (but.x0 + but.x1) / 2;
    const TF = .62, VOL = .40, TA = TF + VOL; // frappe, durée de vol, arrivée
    const faire = (n, f) => { if (T && !T.faits[n]) { T.faits[n] = 1; f && f(); } };
    // foule
    const fete = enTir && T.issue === 'but' && e > TA, oh = enTir && T.issue !== 'but' && e > TA && e < TA + .5;
    let fd; if (fete || oh) fd = this.excite()[Math.floor(t * 9) % 2]; else fd = this.fonds[Math.floor(t * 1.6) % 2];
    g.setTransform(1, 0, 0, 1, 0, 0); let sx = 0, sy = 0; if (enTir && e > TA && e < TA + .28 && T.issue !== 'dehors') { const k = (1 - (e - TA) / .28) * 2.4 * FIN; sx = Math.round(Math.sin(e * 90) * k); sy = Math.round(Math.cos(e * 70) * k); }
    if (window.__calme) sx = sy = 0;
    if (sx || sy) g.drawImage(fd, 0, 0); g.drawImage(fd, sx, sy); g.setTransform(1, 0, 0, 1, sx, sy);
    // filet
    const impact = enTir && T.issue === 'but' && e > TA ? Math.exp(-(e - TA) * 3.4) * Math.cos((e - TA) * 13) : 0;
    if (impact && Math.abs(impact) > .04) { const b = this._bf || (this._bf = new Buf(W, H)); if (b.w !== W || b.h !== H) { this._bf = null; } else { b.vide(); this.dessineFilet(b, { x: T.c[0], y: T.c[1], k: impact }); this._tf = b.toile(this._tf); g.globalAlpha = .72; g.drawImage(this._tf, 0, 0); g.globalAlpha = 1; } }
    else { if (!this.filetFixe) { const b = new Buf(W, H); this.dessineFilet(b); this.filetFixe = b.toile(); } g.globalAlpha = .58; g.drawImage(this.filetFixe, 0, 0); g.globalAlpha = 1; }
    // ballon dans le filet : derrière le gardien
    const pos = this.positionBallon(e, TF, VOL, cx); const dansFilet = enTir && T.issue === 'but' && e > TA;
    if (dansFilet) this.ballon(pos);
    // poteaux
    const pt = this.memo('poteaux', () => { const b = new Buf(W, H); this.dessinePoteaux(b); return { c: b.toile() }; });
    if (!dansFilet && enTir && T.issue === 'dehors' && e > TF + VOL * .8) this.ballon(pos);
    g.drawImage(pt.c, 0, 0);
    this.dessineGardien(e, t, TF, TA, cx);
    // la traînée, puis le ballon devant
    if (enTir && e > TF + .03 && e < TA) for (let i = 4; i > 0; i--) { const q = this.positionBallon(Math.max(TF, e - i * .022), TF, VOL, cx); g.globalAlpha = .1 + .07 * (4 - i); g.fillStyle = '#ffffff'; const r = q.r * (1 - i * .13) * FIN; g.beginPath(); g.arc(q.x * FIN, q.y * FIN, Math.max(1, r), 0, 6.3); g.fill(); g.globalAlpha = 1; }
    if (!dansFilet && !(enTir && T.issue === 'dehors' && e > TF + VOL * .8)) this.ballon(pos);
    this.dessineTireur(e, t, TF, TA, cx);
    // mottes d'herbe à la frappe, étincelles à l'impact
    if (enTir && e > TF && e < TF + .45) { const q = e - TF; for (let i = 0; i < 7; i++) { const a = -2.6 + i * .32, d = 30 + i * 5; g.fillStyle = i % 2 ? STADES[this.niv].motte || '#7fbf5a' : '#6a4a2c'; g.fillRect(Math.round((cx + Math.cos(a) * d * q) * FIN), Math.round((yg + 50 + Math.sin(a) * d * 1.5 * q + 130 * q * q) * FIN), 3, 3); } }
    // confettis
    const dt = Math.min(.05, t - (this._tp || t));
    if (fete) { faire('conf', () => { for (let i = 0; i < 64; i++) this.pluie.push({ x: cx + (Math.random() - .5) * W, y: but.yt - 60 - Math.random() * 90, vx: (Math.random() - .5) * 18, vy: 34 + Math.random() * 40, c: [this.joueur.tenue.c1, this.joueur.tenue.c2, '#f6c945', '#e0412f', '#fffdf2'][i % 5], p: Math.random() * 6 }); }); for (const p of this.pluie) { p.x += (p.vx + Math.sin(t * 5 + p.p) * 14) * dt; p.y += p.vy * dt; g.fillStyle = p.c; const w = Math.abs(Math.sin(t * 9 + p.p)) * 3 + 1; g.fillRect(Math.round(p.x * FIN), Math.round(p.y * FIN), Math.round(w), 3); } }
    if (STADES[this.niv].meteo) this.dessineMeteo(t, dt);
    this._tp = t;
    // sons et fin
    if (enTir) {
      if (e > .02) faire('pas', T.sons.elan); if (e > TF) faire('frappe', T.sons.frappe);
      if (e > TA) faire('arrivee', T.sons[T.issue]);
      if (e > TA + (T.issue === 'but' ? 1.62 : .95)) { if (this.fini) { const f = this.fini; this.fini = null; f(T.issue); } }
    }
  }
  /** la pluie, la neige : quelques traits qui tombent devant tout le reste */
  dessineMeteo(t, dt) {
    const m = STADES[this.niv].meteo, g = this.g, W = this.W * FIN, H = this.H * FIN, neige = m === 'neige'; if (!this.meteo) this.meteo = Array.from({ length: neige ? 90 : 110 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: .6 + Math.random() * .6, p: Math.random() * 6 }));
    if (window.__calme) dt = 0; g.fillStyle = neige ? '#ffffff' : '#cfe4f2'; for (const p of this.meteo) { if (neige) { p.y += p.v * 62 * dt; p.x += (Math.sin(t * 1.3 + p.p) * 20 + 6) * dt; g.globalAlpha = .55 + p.v * .35; const s = p.v > .95 ? 3 : 2; g.fillRect(p.x | 0, p.y | 0, s, s); } else { p.y += p.v * 860 * dt; p.x -= p.v * 130 * dt; g.globalAlpha = .2 + p.v * .22; const L = Math.round(p.v * 15); for (let i = 0; i < 3; i++) g.fillRect(Math.round(p.x) - i, Math.round(p.y) + i * L / 3 | 0, 1, Math.ceil(L / 3)); } if (p.y > H) { p.y = -10; p.x = Math.random() * W * 1.15; } if (p.x < -4) p.x += W + 8; if (p.x > W + 60) p.x -= W + 60; } g.globalAlpha = 1;
  }
  positionBallon(e, TF, VOL, cx) {
    const p0 = [cx, this.yg + 46], T = this.tir, enTir = this.etat === 'tir' && T; if (!enTir || e < TF) return { x: p0[0], y: p0[1], r: 4.6, a: .6, sol: p0[1] + 4 };
    const k = borne((e - TF) / VOL), c = T.c, u = k; let x = p0[0] + (c[0] - p0[0]) * u, y = p0[1] + (c[1] - p0[1]) * u - Math.sin(u * Math.PI) * (T.haut ? 13 : 4), r = 4.6 - 1.9 * u; const a = T.a0 + (e - TF) * 17; let sol = p0[1] + 4 + (this.yg - 2 - p0[1]) * u;
    if (k >= 1) {
      const q = e - TF - VOL, bas = this.yg - 6;
      if (T.issue === 'but') { const h = bas - c[1], tc = Math.sqrt(Math.max(.01, h) / 210); y = q < tc ? c[1] + 210 * q * q : bas - Math.abs(Math.sin((q - tc) * 9)) * 7 * Math.exp(-(q - tc) * 4); x = c[0] - T.sg * Math.min(6, q * 9); r = 2.7; sol = bas + 3; }
      else if (T.issue === 'arret') { x = c[0]; y = c[1]; const d = this.mainGardien; if (d) { x = d[0]; y = d[1]; } r = 2.8; sol = null; }
      else if (T.issue === 'poteau') { x = c[0] - T.sg * q * -46; y = c[1] + 130 * q * q - q * 34; r = 2.8 + q * 1.5; sol = this.yg + 6 + q * 14; if (y > sol) y = sol - Math.abs(Math.sin(q * 9)) * 6; }
      else { x = c[0] + T.sg * q * 22; y = c[1] - q * 58; r = Math.max(1.4, 2.8 - q * 1.5); sol = null; }
    }
    return { x, y, r, a: k >= 1 && T.issue === 'arret' ? T.a0 : a, sol };
  }
  ballon(p) {
    if (p.sol) this.ombre(p.x, p.sol, p.r + 1.5);
    const r = Math.round(p.r * 4) / 4, ai = ((Math.round(p.a / .3) % 21) + 21) % 21, f = this.memo('bal' + r + '_' + ai, () => { const n = Math.ceil(r * 2) + 4, b = new Buf(n, n); dessineBallon(b, n / 2, n / 2, r, ai * .3, this.ballonCol); return { c: b.toile() }; });
    this.im(f.c, p.x - f.c.lw / 2, p.y - f.c.lh / 2);
  }
  optsGardien() { const G = this.gardien; return { s: G.s, tenue: G.tenue, peau: G.peau, coiffe: G.coiffe, gants: G.gants, gants2: G.gants2, accs: G.accs, barbe: G.barbe, barbeLongue: G.barbeLongue, humeur: G.humeur, toge: G.toge, carrure: G.carrure, ventre: G.ventre }; }
  /** le gardien couché dans l'air : ang, k (0 debout, 1 étiré), HB hauteur du bassin */
  plongeon(ang, k, HB, tombe = '') { const q = Math.round(ang * 12) / 12, kk = Math.round(k * 5) / 5, A = tournePose({ ...melangePose(POSES.garde2, POSES.etire, kk), hip: [0, -HB] }, q); return this.perso('gp' + Math.round(q * 12) + '_' + Math.round(kk * 5) + tombe, { ...this.optsGardien(), pose: A, large: 132, haut: 90 }); }
  dessineGardien(e, t, TF, TA, cx) {
    const G = this.gardien, T = this.tir, enTir = this.etat === 'tir' && T, yb = this.yg - 1, HB = -POSES.etire.hip[1];
    this.mainGardien = null;
    if (!enTir || e < TF - .1) { const u = Math.round((.5 - .5 * Math.cos(t * (enTir ? 12 : 5))) * 4) / 4, f = this.perso('g' + u, { ...this.optsGardien(), pose: melangePose(POSES.garde, POSES.garde2, u), large: 62, haut: 68 }); this.ombre(cx, yb, 13); this.pose(f, cx + (enTir ? 0 : Math.sin(t * .9) * 3), yb); return; }
    const d = T.plonge, but = T.issue === 'but', k = borne((e - TF + .1) / (TA - TF + .06)), cible = T.court ? [T.c[0] - T.sg * 13, T.c[1] + (T.haut ? 13 : -10)] : (T.issue === 'arret' ? T.c : [cx + d * this.but.l * .33, T.haut && !but ? this.but.yt + 18 : yb - 14]);
    const haut = cible[1] < yb - 34, angF = d * (haut ? 1.02 : 1.5), E_ = POSES.etire;
    // la main atteint la cible à l'arrivée du ballon
    const L = (E_.hip[1] - E_.mG[1]) * G.s, hx = cible[0] - Math.sin(angF) * L, hy = cible[1] + Math.cos(angF) * L; // position du bassin
    const q = e - TA; let ang, X, Y, kp = 1;
    if (q < 0) { const u = douceur.sort(k); ang = angF * u; X = cx + (hx - cx) * u; Y = (yb - HB * G.s) + (hy - (yb - HB * G.s)) * u; kp = borne(u * 1.5); }
    else { const tomb = borne(q / .34), sol = yb - 6.5 * G.s; ang = angF + (d * 1.57 - angF) * tomb; X = hx + d * Math.min(3, q * 14); Y = hy + (Math.max(hy, sol) - hy) * douceur.entre(tomb); }
    const f = this.plongeon(ang, kp, HB); this.ombre(X, yb + 1, 15); this.pose(f, X, Y + HB * G.s);
    if (T.issue === 'arret' && q >= -.02) { const A = tournePose({ ...E_, hip: [0, -HB] }, ang), mg = A.mG, md = A.mD; this.mainGardien = [X + (mg[0] + md[0]) / 2 * G.s + d * 2, Y + HB * G.s + (mg[1] + md[1]) / 2 * G.s]; }
  }
  tireur(P, dos, humeur, pose, cle = '') { return this.perso('t' + P + dos + (humeur || '') + cle, { ...optsJoueur(this.joueur), s: 1.25, haut: 80, large: 78, dos, humeur, pose: pose || POSES[P] }); }
  dessineTireur(e, t, TF, TA, cx) {
    const T = this.tir, enTir = this.etat === 'tir' && T, s = 1.25, sol = this.yg + 62, dep = [cx - 44, sol + 13], arr = [cx - 11, sol - 9]; let P, x, y;
    if (!enTir) { [x, y] = dep; const u = Math.round((.5 - .5 * Math.cos(t * 2.4)) * 3) / 3, A = POSES.hanches, f = this.tireur('h' + u, true, '', { ...A, cou: [A.cou[0], A.cou[1] + u * .5], tete: [A.tete[0], A.tete[1] + u * .6], cG: [A.cG[0] - u * .25, A.cG[1] + u * .5], cD: [A.cD[0] + u * .25, A.cD[1] + u * .5] }); this.ombre(x, y, 13); this.pose(f, x, y); return; }
    if (e < TF - .1) { const u = borne(e / (TF - .1)); P = Math.floor(e * 11) % 2 ? 'course1' : 'course2'; x = dep[0] + (arr[0] - dep[0]) * u; y = dep[1] + (arr[1] - dep[1]) * u - (Math.floor(e * 11) % 2); }
    else if (e < TF - .01) { P = 'arme'; [x, y] = arr; } else if (e < TF + .07) { P = 'frappe'; x = arr[0] + 1; y = arr[1]; } else if (e < TA + .05) { P = 'suivi'; x = arr[0] + 2; y = arr[1] - 1; }
    else if (T.issue === 'but') { const q = e - TA; return this.fetee(q, arr[0] - 4, arr[1] + 2, s); }
    else { P = 'decu'; [x, y] = arr; }
    this.ombre(x, arr[1] + 1, 13); this.pose(this.tireur(P, P !== 'decu'), x, y);
  }
  fetee(q, x, y, s) {
    const F = FETES[this.fete] || FETES.saut, r = F(q), X = x + (r.dx || 0) * s, Y = y + (r.dy || 0) * s; let pose, cle = '';
    if (r.ang) { const a = Math.round(r.ang * 3) / 3; pose = tournePose(POSES[r.p], a); cle = 'a' + a; } this.ombre(X, y, r.dy < -8 ? 9 : 13); this.pose(this.tireur(r.p, false, 'content', pose, cle), X, Y);
    if (r.herbe) for (let i = 0; i < 6; i++) { this.g.fillStyle = i % 2 ? '#8fd066' : '#5a3f28'; const a = (q * 7 + i * 1.7) % 1; this.g.fillRect(Math.round((X - 8 - i * 3 - a * 8) * FIN), Math.round((y - a * 9) * FIN), 3, 3); }
    if (r.coeurs) for (let i = 0; i < 3; i++) { const a = (q * .8 + i / 3) % 1; const c = this.memo('ptcoeur', () => { const b = new Buf(6, 6); b.spr(['.R.R.', 'RRRRR', 'RRRRR', '.RRR.', '..R..'], { R: '#e0412f' }, 0, 0); b.contour('#161226'); return { c: b.toile() }; }); this.g.globalAlpha = 1 - a; this.im(c.c, X - 12 + i * 11, Y - 58 * s - a * 18); this.g.globalAlpha = 1; }
  }
  /** boucle d'affichage : lente au repos, fluide pendant l'action */
  demarre() { if (this.actif) return; this.actif = true; const b = ms => { if (!this.actif) return; requestAnimationFrame(b); const pas = this.etat === 'tir' ? 15 : STADES[this.niv].meteo ? 32 : 70; if (ms - this.dernier < pas) return; this.dernier = ms; this.rend(ms / 1000); }; requestAnimationFrame(ms => { this.debut = ms / 1000; b(ms); }); }
  arrete() { this.actif = false; clearTimeout(this.avance); }
}

/* ---------- un personnage animé posé dans une page (vestiaire, résultat) ---------- */
class Vedette {
  /** W, H en pixels du jeu ; s : échelle ; y : ligne des pieds */
  constructor(W, H, s, joueur, o = {}) { this.t = document.createElement('canvas'); this.t.width = W * FIN; this.t.height = H * FIN; this.t.lw = W; this.t.lh = H; this.g = this.t.getContext('2d'); this.W = W; this.H = H; this.s = s; this.j = joueur; this.o = o; this.cache = new Map(); this.d0 = performance.now(); this.mode = o.mode || 'repos'; this.actif = true; this.av = 0; const b = ms => { if (!this.actif || !(this.t.isConnected || ms - this.d0 < 3000)) return; requestAnimationFrame(b); if (ms - this.av < (this.mode === 'repos' ? 90 : 33)) return; this.av = ms; this.rend(ms); }; requestAnimationFrame(b); this.rend(this.d0); }
  image(cle, o) { let v = this.cache.get(cle); if (!v) { const f = figure({ ...optsJoueur(this.j), s: this.s, large: 84, haut: 84, ...o }); v = { c: f.b.toile(), ox: f.ox, oy: f.oy }; this.cache.set(cle, v); if (this.cache.size > 60) this.cache.delete(this.cache.keys().next().value); } return v; }
  joue(mode) { this.mode = mode; this.d0 = performance.now(); }
  /** change de tenue, de coupe, de ballon… */
  porte(joueur, o = {}) { this.j = joueur; Object.assign(this.o, o); this.cache.clear(); this.rend(performance.now()); }
  rend(ms) {
    const g = this.g, q = Math.max(0, ms - this.d0) / 1000, s = this.s, cx = this.W / 2, y = this.o.y || this.H - 4; g.clearRect(0, 0, this.t.width, this.t.height); let f, x = cx, Y = y, humeur = this.o.humeur || '';
    if (this.mode === 'repos') { const u = window.__calme ? 0 : Math.round((.5 - .5 * Math.cos(q * 2.2)) * 3) / 3, n = this.o.pose || (this.o.dos ? 'debout' : 'hanches'), A = POSES[n]; f = this.image(n + u + (this.o.dos ? 'd' : ''), { dos: this.o.dos, humeur, pose: { ...A, cou: [A.cou[0], A.cou[1] + u * .4], tete: [A.tete[0], A.tete[1] + u * .5], cG: [A.cG[0], A.cG[1] + u * .3], cD: [A.cD[0], A.cD[1] + u * .3] } }); }
    else { const F = FETES[this.mode] || FETES.saut, r = F(q % (this.mode === 'glissade' ? 2 : 1000)); let pose = POSES[r.p], cle = r.p; if (r.ang) { const a = Math.round(r.ang * 3) / 3; pose = tournePose(pose, a); cle += a; } x += (r.dx || 0) * s * .8; Y += (r.dy || 0) * s * .8; f = this.image('f' + cle, { pose, humeur: 'content' }); }
    if (this.o.ballon) { const r = 4.7 * s, bx = cx + 19 * s, by = y - r + 1.5 * s, k = JSON.stringify(this.o.ballon), n = Math.ceil(r * 2) + 4; let c = this.cache.get('b' + k); if (!c) { const b = new Buf(n, n); dessineBallon(b, n / 2, n / 2, r, .5, this.o.ballon); c = { c: b.toile() }; this.cache.set('b' + k, c); } g.globalAlpha = .3; g.fillStyle = '#0e1a22'; g.beginPath(); g.ellipse(bx * FIN, (by + r) * FIN, r * 1.2 * FIN, r * .34 * FIN, 0, 0, 6.3); g.fill(); g.globalAlpha = 1; g.drawImage(c.c, Math.round((bx - n / 2) * FIN), Math.round((by - n / 2) * FIN)); }
    if (!this.o.sansOmbre) { g.globalAlpha = .3; g.fillStyle = '#0e1a22'; g.beginPath(); g.ellipse(x * FIN, y * FIN, 12.5 * s * FIN, 3.4 * s * FIN, 0, 0, 6.3); g.fill(); g.globalAlpha = 1; } g.drawImage(f.c, Math.round((x - f.ox) * FIN), Math.round((Y - f.oy) * FIN));
  }
  arrete() { this.actif = false; }
}
(window.LV = window.LV || []).push(2);
