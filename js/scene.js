/* LUCARNE : la scène du match (deux vues, le ballon, le filet, le gardien, la météo). Les actions sont dans actions.js, les célébrations dans fetes.js. */
'use strict';

const douceur = { sort: t => 1 - (1 - t) ** 3, entre: t => t * t, va: t => t * t * (3 - 2 * t), rebond: t => Math.abs(Math.sin(t * Math.PI * 2.5)) * (1 - t) };
const borne = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;

/** taille d'un pixel du jeu pour cet écran : un nombre pair de pixels physiques, pour que chaque petit pixel tombe juste */
function taillePixel(cssW, cible = 192) { const dpr = window.devicePixelRatio || 1; return Math.max(1, Math.round(cssW * dpr / cible / FIN)) * FIN / dpr; }

/* ---------- le ballon : une vraie boule qui roule ---------- */
const OR_ = (1 + Math.sqrt(5)) / 2, NORM = Math.hypot(1, OR_), ICO = []; for (const a of [-1, 1]) for (const b of [-OR_, OR_]) ICO.push([0, a / NORM, b / NORM], [a / NORM, b / NORM, 0], [b / NORM, 0, a / NORM]);
/** motifs : reçoivent un point de la sphère, renvoient le numéro de la couleur */
const PEAU_BALLON = {
  braise: (x, y, z) => { const a = Math.sin(x * 4.2 + Math.sin(z * 3.6) * 1.3) + Math.sin(y * 4.6 + Math.sin(x * 3.1) * 1.4) + Math.sin(z * 4.4 + y * 2.3); return Math.abs(a) < .2 ? 2 : Math.abs(a) < .52 ? 1 : 0; },
  pentagones: (x, y, z) => { let m = -1, n = -1; for (const p of ICO) { const d = x * p[0] + y * p[1] + z * p[2]; if (d > m) { n = m; m = d; } else if (d > n) n = d; } return m > .93 ? 1 : m - n < .035 && m < .9 ? 2 : 0; },
  etoiles: (x, y, z) => { let m = -1; for (const p of ICO) m = Math.max(m, x * p[0] + y * p[1] + z * p[2]); return m > .955 ? 1 : 0; },
  bandes: (x, y, z) => Math.abs(y) < .16 || Math.abs(x * .5 + z * .87) < .13 || Math.abs(x * .5 - z * .87) < .13 ? 1 : 0,
  plage: (x, y, z) => Math.abs(y) > .93 ? 0 : ((Math.floor((Math.atan2(z, x) / Math.PI + 1) * 3) % 3) + 3) % 3,
  planete: (x, y, z) => Math.sin(x * 4.2 + Math.sin(z * 3.1) * 1.4) + Math.sin(y * 3.6 + x * 2 + 1) > .55 ? 1 : Math.abs(y) > .9 ? 2 : 0,
  lune: (x, y, z) => { for (const [a, b, c, r] of [[.6, .5, .62, .93], [-.7, .2, .68, .95], [.1, -.75, .65, .9], [-.3, .7, -.65, .92], [.8, -.3, -.5, .94], [-.6, -.5, -.6, .9], [.1, .1, -.99, .95], [.2, .1, .97, .975]]) if (x * a + y * b + z * c > r) return 1; return 0; },
  flammes: (x, y, z) => { const a = y + Math.sin(Math.atan2(z, x) * 5) * .22; return a > .25 ? 0 : a > -.3 ? 2 : 1; },
  damier: (x, y, z) => ((Math.floor((Math.atan2(z, x) / Math.PI + 1) * 4) + Math.floor((y + 1) * 3)) % 2 + 2) % 2,
  disque: (x, y, z) => { const q = Math.hypot(x, y); return Math.abs(z) < .2 ? 0 : q < .34 ? 1 : (q * 9) % 1 < .3 ? 2 : 0; },
  code: (x, y, z) => { const c = Math.floor((y + 1) * 4.5), a = (Math.atan2(z, x) / Math.PI + 1) * (c === 0 || c === 8 ? 4 : 9), i = Math.floor(a), f = a - i, g = ((y + 1) * 4.5) % 1; return g > .28 && g < .78 && graineCase(i + 5, c + 9) < .74 && f < (graineCase(i, c) < .4 ? .42 : .78) ? 1 : 0; },
  vitrail: (x, y, z) => { let m = -1, n = -1, i = 0; ICO.forEach((p, k) => { const d = x * p[0] + y * p[1] + z * p[2]; if (d > m) { n = m; m = d; i = k; } else if (d > n) n = d; }); return m - n < .07 ? 0 : 1 + i % 6; },
  fleche: (x, y, z) => { const l = Math.atan2(z, x), a = Math.abs(y); return (l > -2.7 && l < 1.1 && a < .15) || (l >= 1 && l < 2.3 && a < (2.3 - l) * .42) ? 1 : Math.abs(a - .74) < .05 ? 2 : 0; },
  mosaique: (x, y, z) => { let m = -1, q = ICO[0]; for (const p of ICO) { const d = x * p[0] + y * p[1] + z * p[2]; if (d > m) { m = d; q = p; } } const h = Math.hypot(q[0], q[2]) || 1, u = (x * -q[2] + z * q[0]) / h, v = y * h - q[1] * (x * q[0] + z * q[2]) / h, a = Math.abs(u), b = Math.abs(v); return m > 0 && Math.max(a, b) < .1 ? 2 : m > 0 && (Math.max(a, b) < .26 || a + b < .37) ? 1 : 0; },
  signes: (x, y, z) => { const c = Math.floor((Math.atan2(z, x) / Math.PI + 1) * 3), a = ((Math.atan2(z, x) / Math.PI + 1) * 3) % 1 - .5, b = y; if (Math.abs(b) > .62) return 0; const p = c % 2; return Math.abs(b) < .11 && Math.abs(a) < .3 ? 1 + p : !p && Math.abs(a) < .1 && Math.abs(b) < .34 ? 1 : 0; },
  sixcoupes: (x, y, z) => { if (Math.abs(y) > .86) return 0; const a = ((Math.atan2(z, x) / Math.PI + 1) * 3 + (y + 1) * .7) % 6, i = Math.floor(a), f = a - i; return f < .14 ? 0 : 1 + i; },
  inconnue: (x, y, z) => { const a = Math.abs(x), b = Math.abs(y); return Math.abs(z) > .3 && Math.abs(a - b * .85) < .13 && b < .62 ? 1 : Math.abs(z) < .09 ? 2 : 0; },
  quadrille: (x, y, z) => { const a = Math.atan2(x, z) / 3.1416 * 6 + 12, b = Math.asin(Math.max(-1, Math.min(1, y))) / 1.5708 * 3 + 9, m = v => Math.abs(((v + .5) % 1) - .5); return m(a / 3) < .035 || m(b / 3) < .05 ? 1 : m(a) < .075 && Math.abs(y) < .92 || m(b) < .075 ? 2 : 0; },
  constell: (x, y, z) => { const c = Math.floor((Math.atan2(z, x) / Math.PI + 1) * 3), a = ((Math.atan2(z, x) / Math.PI + 1) * 3) % 1, P = [[.12, .3], [.36, -.3], [.6, .2], [.86, -.34]], e = Math.sqrt(Math.max(.1, 1 - y * y)); for (const [u, v] of P) { const p = Math.abs(a - u) * e * 1.05, q = Math.abs(y - v); if (p + q < .11 || p < .025 && q < .19 || q < .025 && p < .19) return 1; } for (let i = 0; i < 3; i++) { const [u0, v0] = P[i], [u1, v1] = P[i + 1], t = (a - u0) / (u1 - u0); if (t > 0 && t < 1 && Math.abs(y - v0 - (v1 - v0) * t) < .035) return 2; } return 0; },
  spirale: (x, y, z) => { const q = Math.hypot(x, y), t = Math.atan2(y, x * Math.sign(z || 1)) / 6.2832; return ((q * 3.1 - t) % 1 + 1) % 1 < .34 ? 1 : 0; },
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

/** des jets de flammes en carrés : P : [[x, y du pied], …], h : hauteur, t : secondes */
function jetsFlammes(g, P, h, t, k = 1) {
  const F = FIN, C = ['#c8302c', '#ff7a2c', '#ffc04a', '#fff3b0']; P.forEach(([x, y], n) => { const N = h > 60 ? 120 : 46; for (let i = 0; i < N; i++) { const u = (t * 1.9 + i * .618 + n * .37) % 1, b = graineCase(i, n + 3) - .5, e = 1 - u, l = h * .2 * Math.sin(Math.PI * Math.min(1, u * 1.25 + .12)), s = Math.max(2, Math.round((Math.min(h * .13, 7) * e + .6) * F)); g.globalAlpha = Math.min(1, e * 2.4) * k; g.fillStyle = C[u < .22 ? 3 : u < .45 ? 2 : u < .72 ? 1 : 0]; g.fillRect(Math.round((x + b * l * 2 + Math.sin(t * 7 + i) * u * 1.4) * F - s / 2), Math.round((y - u * h * (.72 + .5 * graineCase(i, 9))) * F - s / 2), s, s); } }); g.globalAlpha = 1;
}
/** ce que figure() attend pour dessiner le joueur */
const optsJoueur = J => ({ tenue: J.tenue, peau: J.peau, coiffe: J.coiffe, num: J.num, nom: J.nom, barbe: J.barbe, accs: J.accs, brassard: J.brassard, bracelet: J.bracelet, toge: J.tenue.toge });

/** un contexte de dessin qui ne dessine rien : sert à préparer les images d'une action à l'avance */
const RIEN = new Proxy({}, { get: (o, k) => k === 'canvas' ? { width: 1, height: 1 } : k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {}, set: () => true });
/** valeur qui passe par des étapes : [[temps, valeur, courbe], ...] ; une valeur peut être une liste de nombres */
function suit(e, L) { if (e <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (e < L[i][0]) { const [a, u] = L[i - 1], [b, v, f] = L[i], t = (f || (x => x))((e - a) / (b - a)); return Array.isArray(u) ? u.map((x, k) => x + (v[k] - x) * t) : u + (v - u) * t; } return L[L.length - 1][1]; }

class Scene {
  constructor(toile) { this.t = toile; this.g = toile.getContext('2d'); this.temps = 0; this.etat = 'attente'; this.ballonCol = ['#fffdf5', '#2a3040']; this.dernier = 0; this.actif = false; this.fete = 'saut'; this.pluie = []; this.L = []; }

  /** prépare un match. roles : { moi, goal, goalAmi, adv0…, ami0… } : ce que figure() attend pour chacun */
  prepare(niv, roles, cssW, cssH, basCss = 168) {
    const px = taillePixel(cssW), W = Math.ceil(cssW / px), H = Math.ceil(cssH / px), J = roles.moi;
    this.px = px; this.W = W; this.H = H; this.niv = niv; this.joueur = J; this.t.width = W * FIN; this.t.height = H * FIN; this.t.style.width = W * px + 'px'; this.t.style.height = H * px + 'px'; this.g.imageSmoothingEnabled = false;
    const yg = Math.round(H - basCss / px), lb = Math.min(W - 14, 182), x0 = Math.round((W - lb) / 2), hb = Math.round(lb * .4);
    this.yg = yg; this.yb = yg - 9; this.cx = W / 2; this.but = { x0, x1: x0 + lb, yt: yg - hb, l: lb, h: hb };
    this.stade = peintStade(niv, W, H, yg, { c1: J.tenue.c1, c2: J.tenue.c2 }); this.fonds = [this.stade.image(0, 0).toile(), this.stade.image(1, 0).toile()]; this.fondsExc = null;
    const G = gardienDe(niv); this.roles = { goal: G, ...roles }; this.roles.moiG = { id: 'moiG', ...J, s: 1.04, gants: '#fffdf2', gants2: lumi(J.tenue.c1) > .8 ? '#e0412f' : J.tenue.c1 };
    this.filetFixe = null; this.cache = new Map(); this.meteo = null; clearTimeout(this.avance); this.situe(this.id || 'penalty', this.base || {}); return this;
  }
  excite() { if (!this.fondsExc) this.fondsExc = [this.stade.image(2, .55).toile(), this.stade.image(3, .75).toile()]; return this.fondsExc; }

  /* ---------- une action : on l'installe, puis on la joue ---------- */
  /** o : { cote, amis, adv } ; ce qui n'est pas donné est tiré au sort une fois pour toutes */
  situe(id, o = {}) {
    this.id = id; this.A = ACTIONS[id]; this.base = { cote: Math.random() < .5 ? -1 : 1, r: Array.from({ length: 8 }, Math.random), ...o }; this.X = this.contexte(1); this.etat = 'attente'; this.debut = this.temps; this.pluie = []; this.geste = null; return this;
  }
  /** tout ce qu'une action doit savoir. bon : bonne réponse ; z : zone choisie ; zb : la zone où va vraiment le ballon */
  contexte(bon, o = {}) {
    const X = { ...this.base, bon: !!bon, ...o }, r = X.r, A = this.A; if (!X.z) X.z = (r[0] < .66 ? 'H' : 'B') + (r[1] < .5 ? 'G' : 'D'); if (!X.zb) X.zb = X.z; X.sg = X.z[1] === 'G' ? -1 : 1; X.sb = X.zb[1] === 'G' ? -1 : 1; X.haut = X.zb[0] === 'H';
    X.c = this.zone(X.zb); X.a0 = r[2] * 6; X.issue = X.issue || (r[3] < .46 ? 'arret' : r[3] < .78 || !X.haut ? 'poteau' : 'dehors');
    X.but = A.c === 'att' ? X.bon : A.c === 'def' && !X.bon; // le ballon finit-il dans le but ?
    if (A.vue !== 'B' && !X.but && A.c === 'att') { const b = this.but; if (X.issue === 'poteau') X.c = [X.sb < 0 ? b.x0 + .5 : b.x1 - .5, b.yt + (X.haut ? 16 : b.h - 18)]; if (X.issue === 'dehors') X.c = [X.c[0], b.yt - 13]; }
    X.T = { TF: .95, VOL: .4, ...A.T }; if (A.prep) A.prep(this, X); X.T.TA = X.T.TA || X.T.TF + X.T.VOL; X.T.TR = X.T.TR || X.T.TA; X.T.TG = X.T.TG || X.T.TF;
    const F = FETES[this.fete] || FETES.saut; X.T.fin = A.c === 'fin' ? 1e9 : X.T.TR + (X.bon ? (A.c === 'att' ? Math.max(1.7, F.d) : 1.25) : .95); return X;
  }
  /** joue l'action jusqu'au bout. sons : { nom: fonction } ; promesse tenue à la fin */
  joue(bon, o = {}, sons = {}) { this.X = this.contexte(bon, o); this.sons = sons; this.faits = {}; this.etat = 'jeu'; this.debut = this.temps; this.geste = null; return new Promise(ok => { this.fini = ok; }); }
  /** le joueur touche l'écran : au bon moment, c'est un geste parfait ; après le but, on abrège la célébration */
  tape() {
    if (this.etat !== 'jeu' || this.A.c === 'fin') return; const T = this.X.T, e = this.temps - this.debut;
    if (e < T.TG + .3 && !this.geste && !window.__calme) { const d = Math.abs(e - T.TG); this.geste = { n: d < .085 ? 2 : d < .18 ? 1 : 0, e }; if (this.surGeste) this.surGeste(this.geste.n); return; }
    if (this.fini && e > T.TR + .45) { const f = this.fini; this.fini = null; f(); }
  }
  /** dessine à l'avance, un peu à la fois, ce que l'action demandera */
  chauffe() {
    clearTimeout(this.avance); const L = [], vus = new Set(), g = this.g; this.taches = (cle, o) => { if (!vus.has(cle) && !this.cache.has(cle)) { vus.add(cle); L.push([cle, o]); } };
    this.g = RIEN; const X0 = this.X; for (const X of [this.contexte(1), this.contexte(0)]) { this.X = X; for (let e = 0; e < Math.min(4, X.T.fin) + .02; e += 1 / 24) { this.L = []; this.A.f(this, e, X, e); for (const l of this.L) l[1](); } } this.X = X0; this.g = g; this.taches = null; this.L = []; this.choc = null;
    const f = () => { if (!this.actif || this.etat === 'jeu') { if (this.actif) this.avance = setTimeout(f, 400); return; } if (!this.fondsExc) this.excite(); else { const k = L.shift(); if (!k) return; if (!this.cache.has(k[0])) this.perso(k[0], k[1]); } this.avance = setTimeout(f, 22); }; this.avance = setTimeout(f, 350);
  }

  /* ---------- repères ---------- */
  /** centre d'une zone du but, en pixels du jeu */
  zone(z) { const b = this.but, X = { G: b.x0 + b.l * .14, D: b.x1 - b.l * .14, C: (b.x0 + b.x1) / 2 }, Y = { H: b.yt + b.h * .24, B: b.yt + b.h * .8, M: b.yt + b.h * .5 }; return [X[z[1]], Y[z[0]]]; }
  /** vue du but : taille d'un personnage selon la hauteur de ses pieds */
  ech(y) { return Math.max(.9, 1 + .25 * (y - this.yg) / 62); }
  /** vue de la course : distance z (1 : juste devant), écart X ; renvoie [x, y, échelle] */
  loin(z, X = 0) { const yh = this.yb - 6; return [this.cx + X / z, yh + (this.yg + 66 - yh) / z, 1.3 / z]; }

  /* ---------- images ---------- */
  memo(cle, f) { let v = this.cache.get(cle); if (!v) { v = f(); this.cache.set(cle, v); if (this.cache.size > 260) this.cache.delete(this.cache.keys().next().value); } return v; }
  perso(cle, o) { if (this.taches) { this.taches(cle, o); return { c: { lw: 1, lh: 1 }, ox: 0, oy: 0 }; } return this.memo(cle, () => { const f = figure(o); return { c: f.b.toile(), ox: f.ox, oy: f.oy }; }); }
  /** colle une image, en coordonnées du jeu, sur la grille des petits pixels */
  im(c, x, y) { this.g.drawImage(c, Math.round(x * FIN), Math.round(y * FIN)); }
  pose(f, x, y) { this.im(f.c, x - f.ox, y - f.oy); }
  ombre(x, y, r) { if (this.taches) return; r = Math.max(1.5, r); const o = this.memo('omb' + Math.round(r), () => { const b = new Buf(Math.ceil(r * 2) + 2, Math.ceil(r * .6) + 2); b.ell(b.w / 2, b.h / 2, r, r * .26, '#0e1a22'); return { c: b.toile() }; }); this.g.globalAlpha = .34; this.im(o.c, x - o.c.lw / 2, y - o.c.lh / 2); this.g.globalAlpha = 1; }
  /** ajoute un personnage à l'image. p : nom d'une posture, ou posture (avec o.cle) ; o : s, dos, hum, ang, tour, yeux, z (profondeur), sol (hauteur du sol), nom (étiquette) */
  j(role, p, x, y, o = {}) {
    const R = this.roles[role] || this.roles.adv0, s = Math.max(.25, Math.round((o.s || this.ech(o.sol || y)) * (R.s || 1) * 12) / 12), a = o.ang ? Math.round(o.ang * 6) / 6 : 0, P = typeof p === 'string' ? POSES[p] : p, hum = o.hum || R.humeur || '';
    const cle = (R.id || role) + (typeof p === 'string' ? p : o.cle) + s + (o.dos ? 'd' : '') + a + hum + (o.tour || 0) + (o.yeux || ''), sol = o.sol || y, grand = a || o.large;
    this.L.push([o.z ?? sol, () => { if (!o.sansOmbre) this.ombre(x, sol, (o.plat ? 19 : 10.5) * s); this.pose(this.perso(cle, { ...R, s, dos: o.dos, humeur: hum, tour: o.tour, yeux: o.yeux, pose: a ? tournePose(P, a) : P, large: grand ? 132 : 82, haut: grand ? 98 : 76 }), x, y); if (o.nom) this.etiquette(o.nom, x, y - 50 * s, o.col); }]);
  }
  /** une petite étiquette au-dessus d'un joueur, comme dans un jeu de foot */
  etiquette(t, x, y, col = '#fffdf2') { if (this.taches) return; const e = this.memo('eti' + t + col, () => { const m = sansAccent(t), P_ = { ...CH35, ...AL }, w = largeurEn(m, P_), b = new Buf(Math.ceil(w / FIN) + 6, 8); b.rect(0, 0, b.w, 6.5, '#161226'); ecrisFin(b, m, 6, 4, 1, col, P_); b.rect(b.w / 2 - 1.5, 6.5, 3, .5, '#161226'); b.rect(b.w / 2 - .5, 7, 1, .5, '#161226'); return { c: b.toile() }; }); this.im(e.c, Math.max(1, Math.min(this.W - e.c.lw - 1, x - e.c.lw / 2)), y - 8); }
  /** le ballon. z : profondeur ; sol : hauteur de l'ombre */
  b(p, z) { this.pb = p; this.L.push([z ?? p.sol ?? p.y, () => this.ballon(p)]); }
  ballon(p) {
    if (this.taches) return; if (p.sol) this.ombre(p.x, p.sol, p.r + 1.5);
    const r = Math.max(.75, Math.round(p.r * 4) / 4), ai = ((Math.round((p.a || 0) / .3) % 21) + 21) % 21, f = this.memo('bal' + r + '_' + ai, () => { const n = Math.ceil(r * 2) + 4, b = new Buf(n, n); dessineBallon(b, n / 2, n / 2, r, ai * .3, this.ballonCol); return { c: b.toile() }; });
    this.im(f.c, p.x - f.c.lw / 2, p.y - f.c.lh / 2);
  }
  /** la traînée d'un ballon frappé : positions passées, de la plus vieille à la plus récente */
  traine(L, col = '#ffffff') { this.L.push([this.yg + 1, () => { if (this.taches) return; const g = this.g; L.forEach((q, i) => { g.globalAlpha = .08 + .32 * (i + 1) / L.length; g.fillStyle = Array.isArray(col) ? col[i % col.length] : col; g.beginPath(); g.arc(q.x * FIN, q.y * FIN, Math.max(1, q.r * (.45 + .5 * (i + 1) / L.length) * FIN), 0, 6.3); g.fill(); }); g.globalAlpha = 1; }]); }
  /** des petits morceaux qui volent : herbe, étincelles. q : secondes depuis l'impact */
  mottes(x, y, q, col, n = 7, k = 1) { if (q < 0 || q > .5) return; this.L.push([y + 1, () => { if (this.taches) return; for (let i = 0; i < n; i++) { const a = -2.75 + i * 2.35 / (n - 1), d = (30 + (i * 13) % 22) * k; this.g.fillStyle = col ? col[i % col.length] : i % 2 ? STADES[this.niv].motte || '#7fbf5a' : '#6a4a2c'; this.g.fillRect(Math.round((x + Math.cos(a) * d * q) * FIN), Math.round((y + Math.sin(a) * d * 1.5 * q + 130 * q * q) * FIN), 3, 3); } }]); }

  /* ---------- le but ---------- */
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
    const { x0, x1, yt } = this.but, yg = this.yg, base = STADES[this.niv].base || this.niv, bois = base === 1 ? '#e8ecea' : base === 5 ? '#e9b84c' : base === 7 ? '#ffd23e' : base === 9 ? '#d9b45a' : base === 10 ? '#ff9ad0' : '#fbfaf2', r = rampe(bois, 'm'), rr = rampe('#d8493a', 'm'), raye = base === 1;
    const po = x => { B.rect(x - .5, yt - 1, 4, yg - yt + 2.5, '#161226'); for (let i = 0; i < 6; i++) for (let y = yt - .5; y < yg + 1; y += .5) { const R = raye && ((y - yt) % 16) >= 8 && y < yg - 6 ? rr : r; B.rect(x + i / 2, y, .5, .5, R[[3, 4, 2, 2, 1, 1][i]]); } };
    B.rect(x0 - 1.5, yt - 1.5, x1 - x0 + 3, 4, '#161226'); po(x0 - 1); po(x1 - 2);
    for (let i = 0; i < 6; i++) for (let x = x0 - 1; x < x1 + 1; x += .5) { const R = raye && ((x - x0) % 24) >= 10 && ((x - x0) % 24) < 22 ? rr : r; B.rect(x, yt - 1 + i / 2, .5, .5, R[[4, 3, 2, 2, 1, 0][i]]); }
  }
  filet(e) {
    const g = this.g, c = this.choc, q = c ? e - c[2] : -1, k = q > 0 ? Math.exp(-q * 3.4) * Math.cos(q * 13) * (c[3] || 1) : 0;
    if (Math.abs(k) > .04) { const b = this._bf && this._bf.w === this.W && this._bf.h === this.H ? this._bf : (this._bf = new Buf(this.W, this.H)); b.vide(); this.dessineFilet(b, { x: c[0], y: c[1], k }); this._tf = b.toile(this._tf); g.globalAlpha = .72; g.drawImage(this._tf, 0, 0); g.globalAlpha = 1; }
    else { if (!this.filetFixe) { const b = new Buf(this.W, this.H); this.dessineFilet(b); this.filetFixe = b.toile(); } g.globalAlpha = .58; g.drawImage(this.filetFixe, 0, 0); g.globalAlpha = 1; }
  }
  /** la course d'un ballon frappé vers le but. o : p0 départ [x, y], c cible, TF, TA, arc (hauteur), courbe, but, issue, sg, tremble */
  trajet(e, o) {
    const { p0, c, TF, TA, sg = 1 } = o, yg = this.yg, sol0 = o.sol0 ?? p0[1] + 4; if (e < TF) return { x: p0[0], y: p0[1], r: o.r0 || 4.6, a: .6, sol: sol0 };
    const u = borne((e - TF) / (TA - TF)), r0 = o.r0 || 4.6, a = (o.a0 || 0) + (e - TF) * (o.spin || 17); let x = p0[0] + (c[0] - p0[0]) * u + Math.sin(u * Math.PI) * (o.courbe || 0) + (o.tremble ? Math.sin(u * 15) * o.tremble * (1 - u) : 0), y = p0[1] + (c[1] - p0[1]) * u - Math.sin(u * Math.PI) * (o.arc ?? 8), r = r0 + (2.7 - r0) * u, sol = sol0 + (yg - 2 - sol0) * u, z = sol0 + (yg + 2 - sol0) * u;
    if (u >= 1) {
      const q = e - TA, bas = yg - 6;
      if (o.but) { const h = bas - c[1], tc = Math.sqrt(Math.max(.01, h) / 210); y = q < tc ? c[1] + 210 * q * q : bas - Math.abs(Math.sin((q - tc) * 9)) * 7 * Math.exp(-(q - tc) * 4); x = c[0] - sg * Math.min(6, q * 9); r = 2.7; sol = bas + 3; z = yg - .5; }
      else if (o.issue === 'arret') { x = c[0]; y = c[1]; if (o.mains) [x, y] = o.mains; r = 2.8; sol = null; z = yg + 2; }
      else if (o.issue === 'claquette') { x = c[0] + sg * q * 60; y = c[1] - 40 * q + 90 * q * q; r = 2.8 + q * 1.2; sol = null; z = yg + 3; if (y > yg + 4) y = yg + 4 - Math.abs(Math.sin(q * 9)) * 5; }
      else if (o.issue === 'poteau') { x = c[0] + sg * q * -46; y = c[1] + 130 * q * q - q * 34; r = 2.8 + q * 1.5; sol = yg + 6 + q * 14; if (y > sol) y = sol - Math.abs(Math.sin(q * 9)) * 6; z = sol; }
      else { x = c[0] + sg * q * 22; y = c[1] - q * 58; r = Math.max(1.4, 2.8 - q * 1.5); sol = null; z = yg - 2; }
    }
    return { x, y, r, a: u >= 1 && o.issue === 'arret' && !o.but ? o.a0 || 0 : a, sol, z, u };
  }
  /** un ballon frappé, avec sa traînée et le filet qui bouge */
  frappe(e, o) { const p = this.trajet(e, o); if (e > o.TF + .03 && e < o.TA) this.traine([4, 3, 2, 1].map(i => this.trajet(Math.max(o.TF, e - i * .024), o)), o.feu); if (o.but && e > o.TA) this.choc = [o.c[0], o.c[1], o.TA, o.force || 1]; this.b(p, p.z); return p; }

  /* ---------- le gardien ---------- */
  /** le gardien couché dans l'air : ang, k (0 debout, 1 étiré) */
  corps(role, ang, k, x, y, o = {}) { const HB = -POSES.etire.hip[1], q = Math.round(ang * 12) / 12, kk = Math.round(k * 5) / 5, R = this.roles[role], s = (R.s || 1) * (o.s || 1), cle = (R.id || role) + 'gp' + Math.round(q * 12) + '_' + Math.round(kk * 5) + (o.s || ''); this.L.push([o.z ?? this.yg + 1, () => { this.ombre(x, o.sol || this.yb + 9, 15); this.pose(this.perso(cle, { ...R, s, pose: tournePose({ ...melangePose(POSES.garde2, POSES.etire, kk), hip: [0, -HB] }, q), large: 132, haut: 90 }), x, y); }]); }
  /** un gardien sur sa ligne qui plonge. o : TF, TA, d (côté : -1 ou 1), cible [x, y] de ses mains, x départ, tot (il part plus tôt). Renvoie la place de ses mains */
  plonge(role, e, t, o) {
    const G = this.roles[role], gs = G.s || 1, yb = this.yg - 1, HB = -POSES.etire.hip[1], { TF, TA, d } = o, cx = o.x ?? this.cx, deb = TF - .1 - (o.tot || 0);
    if (!o.cible || e < deb) { const u = Math.round((.5 - .5 * Math.cos(t * (e > 0 ? 12 : 5))) * 4) / 4, x = cx + (e > 0 ? 0 : Math.sin(t * .9) * 3); this.j(role, melangePose(POSES.garde, POSES.garde2, u), x, yb, { cle: 'g' + u, s: 1, z: this.yg + 1, nom: o.nom, col: o.col, hum: o.hum }); return null; }
    const k = borne((e - deb) / (TA - deb - .04)), [tx, ty] = o.cible, haut = ty < yb - 34, angF = d * (haut ? 1.02 : 1.5), E_ = POSES.etire, L = (E_.hip[1] - E_.mG[1]) * gs, hx = tx - Math.sin(angF) * L, hy = ty + Math.cos(angF) * L, q = e - TA; let ang, X, Y, kp = 1;
    if (q < 0) { const u = douceur.sort(k); ang = angF * u; X = cx + (hx - cx) * u; Y = (yb - HB * gs) + (hy - (yb - HB * gs)) * u; kp = borne(u * 1.5); }
    else { const tomb = borne(q / .34), sol = yb - 6.5 * gs; ang = angF + (d * 1.57 - angF) * tomb; X = hx + d * Math.min(3, q * 14); Y = hy + (Math.max(hy, sol) - hy) * douceur.entre(tomb); }
    if (o.leve && q > .55) { const u = q - .55; this.j(role, u < .12 ? 'genoux' : pasDe(u, .2, ['poing', 'joie2']), X - d * Math.min(14, u * 40), yb + Math.min(8, u * 26), { hum: 'crie', z: this.yg + 2, nom: o.nom, col: o.col }); return null; }
    this.corps(role, ang, kp, X, Y + HB * gs); const A = tournePose({ ...E_, hip: [0, -HB] }, ang); return [X + (A.mG[0] + A.mD[0]) / 2 * gs + d * 2, Y + HB * gs + (A.mG[1] + A.mD[1]) / 2 * gs];
  }
  /** où plonge le gardien adverse selon l'issue d'un tir */
  coteGardien(X) { const { cx, but } = this, yb = this.yg - 1, court = X.but && X.r[4] > .62, d = X.but ? (court ? X.sb : -X.sb) : X.sb, c = X.c; return { d, cible: court ? [c[0] - X.sb * 13, c[1] + (X.haut ? 13 : -10)] : !X.but && X.issue === 'arret' ? c : [cx + d * but.l * .33, X.haut && !X.but ? but.yt + 18 : yb - 14] }; }

  /* ---------- la vue de la course : le sol défile ---------- */
  sol3(dist) {
    const g = this.g, S = STADES[this.niv], base = S.base || this.niv, W = this.W * FIN, H = this.H * FIN, yh = (this.yb - 6) * FIN, C = (this.yg + 66) * FIN - yh, y0 = this.yb * FIN, p1 = S.pelouse[0], p2 = base === 1 ? melangeH(S.pelouse[0], S.pelouse[1], .7) : S.pelouse[1];
    g.fillStyle = p1; g.fillRect(0, y0, W, H - y0); g.fillStyle = p2; let deb = y0, par = -1; for (let Y = y0; Y <= H; Y++) { const z = C / (Y + .5 - yh), k = Y === H ? -2 : Math.floor((z + dist) / 1.05) & 1; if (k !== par) { if (par === 1) g.fillRect(0, deb, W, Y - deb); deb = Y; par = k; } }
    // touffes et lignes de côté, pour sentir la vitesse
    const T = this.touffes || (this.touffes = Array.from({ length: 90 }, (_, i) => [((i * 97) % 200) / 200 * 520 - 260, ((i * 61) % 90) / 90 * 6])); for (let i = 0; i < T.length; i++) { const z = 6.6 - ((6.6 - T[i][1] + dist) % 6); if (z < .62) continue; const x = this.cx * FIN + T[i][0] * FIN / z, y = yh + C / z; if (x < 0 || x > W || y < y0) continue; g.fillStyle = i % 2 ? melangeH(p1, '#141c2b', .2) : melangeH(p1, '#fffdf2', .2); const k = Math.max(1, Math.round(3.4 / z)); g.fillRect(Math.round(x), Math.round(y - k), Math.max(1, Math.round(1.6 / z)), k); }
    g.fillStyle = S.craie; for (const s of [-1, 1]) for (let Y = y0; Y < H; Y += 1) { const z = C / (Y - yh), x = this.cx * FIN + s * 215 * FIN / z; if (x > -4 && x < W + 4) g.fillRect(Math.round(x), Y, Math.max(1, Math.round(3.4 / z)), 1); }
  }
  /** une ligne tracée en travers, à la distance z */
  ligne3(z, X0 = -215, X1 = 215) { if (z < .7) return; this.L.push([-z - 90, () => { if (this.taches) return; const [x0, y] = this.loin(z, X0), [x1] = this.loin(z, X1); this.g.fillStyle = STADES[this.niv].craie; this.g.fillRect(Math.round(x0 * FIN), Math.round(y * FIN), Math.round((x1 - x0) * FIN), Math.max(1, Math.round(4 / z))); }]); }
  /** le but au loin. imp : [X, hauteur, force] où le filet est touché */
  but3(z, imp) { this.L.push([-z + .02, () => { if (this.taches) return; const g = this.g, [x, y] = this.loin(z), w = 122 / z, h = 98 / z, F = FIN, ep = Math.max(2, Math.round(6 / z)), R = (a, b, c, d) => g.fillRect(Math.round(a * F), Math.round(b * F), Math.max(1, Math.round(c * F)), Math.max(1, Math.round(d * F)));
    g.globalAlpha = .5; g.fillStyle = '#f6f9f4'; const n = Math.max(6, Math.round(w / 3)), m = Math.max(4, Math.round(h / 3.4)); for (let i = 1; i < n; i++) { const u = i / n * 2 - 1, d = imp ? Math.exp(-((u * w - imp[0] / z) ** 2) / (60 / z)) * imp[2] * 3 : 0; R(x + u * w, y - h + 1 - d, .5, h - 1); } for (let j = 1; j < m; j++) R(x - w, y - h * j / m, w * 2, .5); g.globalAlpha = 1;
    for (const [c, k] of [['#161226', 1], ['#fbfaf2', 0]]) { g.fillStyle = c; const a = (x - w) * F | 0, b = (x + w) * F | 0, t = (y - h) * F | 0, s = y * F | 0; g.fillRect(a - k, t - k, ep + 2 * k, s - t + 2 * k); g.fillRect(b - ep - k, t - k, ep + 2 * k, s - t + 2 * k); g.fillRect(a - k, t - k, b - a + 2 * k, ep + 2 * k); } }]); }
  /** un personnage dans la vue de la course */
  j3(role, p, z, X, o = {}) { const [x, y, s] = this.loin(z, X); this.j(role, p, x, y + (o.dy || 0) * s, { ...o, s, sol: y, z: o.prof ?? -z }); }
  b3(z, X, h = 0, a = 0, prof) { const [x, y] = this.loin(z, X), r = 4.9 / z; this.b({ x, y: y - r - h / z, r, a, sol: y }, prof ?? -z + .03); }

  /* ---------- la célébration du buteur ---------- */
  fetee(q, x, y, s, z) { const F = FETES[this.fete] || FETES.saut; if (!this.taches && F.sons) for (const [t, n] of F.sons) if (q > t && !this.faits['f' + n + t]) { this.faits['f' + n + t] = 1; if (typeof Son !== 'undefined') Son.joue(n); } this.L.push([z ?? y + .2, () => dessineFete(F(q), q, { g: this.g, x, y, s, j: this.roles.moi, amis: [this.roles.ami0, this.roles.ami1].filter(Boolean), W: this.W, ballon: this.ballonCol, motte: STADES[this.niv].motte, im: (c, o) => this.perso('f' + s + c, { ...o, s }), prop: (c, f) => this.taches ? { c: { lw: 1, lh: 1 }, ox: 0, oy: 0 } : this.memo('p' + c, f) })]); }

  /* ---------- une image ---------- */
  /** t : secondes depuis le début du jeu */
  rend(t) {
    this.temps = t; const g = this.g, { W, H, X, A } = this, jeu = this.etat === 'jeu', e = jeu ? t - this.debut : -1, T = X.T, rev = jeu && e > T.TR, fete = rev && X.bon, oh = rev && !X.bon && e < T.TR + .6, dt = Math.min(.05, t - (this._tp || t));
    const fd = fete || oh ? this.excite()[Math.floor(t * 9) % 2] : this.fonds[Math.floor(t * 1.6) % 2]; let sx = 0, sy = 0; const tc = T.TC || T.TA; if (jeu && !window.__calme && e > tc && e < tc + .28 && !(X.issue === 'dehors' && !X.but)) { const k = (1 - (e - tc) / .28) * (A.force || 2.4) * FIN; sx = Math.round(Math.sin(e * 90) * k); sy = Math.round(Math.cos(e * 70) * k); }
    g.setTransform(1, 0, 0, 1, 0, 0); if (sx || sy) g.drawImage(fd, 0, 0); g.drawImage(fd, sx, sy); g.setTransform(1, 0, 0, 1, sx, sy);
    this.L = []; this.choc = null; this.pb = null; this.dist = 0; A.f(this, e, X, t); if (A.vue === 'B') this.sol3(this.dist); else if (!A.vue) this.L.push([this.yg - 1, () => this.filet(e)], [this.yg, () => { const p = this.memo('poteaux', () => { const b = new Buf(W, H); this.dessinePoteaux(b); return { c: b.toile() }; }); g.drawImage(p.c, 0, 0); }]);
    this.L.sort((a, b) => a[0] - b[0]); for (const l of this.L) l[1]();
    if (jeu && !window.__calme && A.c !== 'fin') this.anneau(e, T);
    if (fete) { if (!this.faits.conf) { this.faits.conf = 1; const n = A.pluie ? 110 : A.c === 'att' ? 64 : 22; for (let i = 0; i < n; i++) this.pluie.push({ x: this.cx + (Math.random() - .5) * W, y: this.but.yt - 60 - Math.random() * 90, vx: (Math.random() - .5) * 18, vy: 34 + Math.random() * 40, c: [this.joueur.tenue.c1, this.joueur.tenue.c2, '#f6c945', '#e0412f', '#fffdf2'][i % 5], p: Math.random() * 6 }); } for (const p of this.pluie) { if (A.pluie && p.y > H) { p.y = -8; p.x = Math.random() * W; } p.x += (p.vx + Math.sin(t * 5 + p.p) * 14) * dt; p.y += p.vy * dt; g.fillStyle = p.c; const w = Math.abs(Math.sin(t * 9 + p.p)) * 3 + 1; g.fillRect(Math.round(p.x * FIN), Math.round(p.y * FIN), Math.round(w), 3); } }
    if (STADES[this.niv].meteo) this.dessineMeteo(t, dt); this._tp = t;
    if (jeu) { for (const [q, n] of [...(T.sons || [[.02, 'elan'], [T.TF, 'frappe']]), [T.TR, X.bon ? 'bien' : 'mal']]) if (e > q && !this.faits[n + q]) { this.faits[n + q] = 1; if (this.sons[n]) this.sons[n](X); } if (e > T.fin && this.fini) { const f = this.fini; this.fini = null; f(); } }
  }
  /** les deux cercles du geste : le grand rétrécit, on touche quand il rejoint le petit */
  anneau(e, T) {
    const G = this.geste, p = this.pb; if (!p || !this.anneaux) return; const g = this.g, D = .8, R0 = Math.max(8, p.r + 5), rond = (r, c, ep) => { g.fillStyle = c; const n = Math.max(20, Math.round(r * 2.4)); for (let i = 0; i < n; i++) { const a = i / n * 6.283; g.fillRect(Math.round((p.x + Math.cos(a) * r) * FIN) - 1, Math.round((p.y + Math.sin(a) * r) * FIN) - 1, ep, ep); } };
    if (!G && e > T.TG - D && e < T.TG + .12) { const u = (T.TG - e) / D, pres = Math.abs(e - T.TG) < .1; g.globalAlpha = .55; rond(R0, '#fffdf2', 2); g.globalAlpha = 1; rond(R0 + Math.max(0, u) * 30, pres ? '#ffd23e' : '#fffdf2', 3); }
    if (G && e - G.e < .4) { const q = (e - G.e) / .4; g.globalAlpha = 1 - q; rond(R0 + q * 16, ['#c3ccd6', '#8fe0b0', '#ffd23e'][G.n], 4); g.globalAlpha = 1; if (G.n === 2) for (let i = 0; i < 8; i++) { const a = i * .785, r = (R0 + 4 + q * 22) * FIN; g.fillStyle = '#ffd23e'; g.fillRect(Math.round(p.x * FIN + Math.cos(a) * r) - 2, Math.round(p.y * FIN + Math.sin(a) * r) - 2, 4, 4); } }
    if (G && G.n && e - G.e < .9) { const m = motGros(G.n === 2 ? 'PARFAIT !' : 'BIEN !', G.n === 2 ? '#ffd23e' : '#8fe0b0', 2); this.im(m, Math.max(2, Math.min(this.W - m.lw - 2, p.x - m.lw / 2)), Math.max(this.but.yt * .5, p.y - 34 - (e - G.e) * 16)); }
  }
  /** un éclair au loin, de temps en temps : le ciel s'allume, jamais au moment du geste, et pas quand le téléphone demande moins d'animations */
  eclair(t) {
    if (window.__calme) return; const n = Math.floor(t / 6.5), u = t - n * 6.5 - 2 - graineCase(n, 7) * 3; if (u < 0 || u > .62 || (this.etat === 'jeu' && this.X && t - this.debut < this.X.T.TR + .3)) return;
    const g = this.g, F = FIN, x0 = (.12 + graineCase(n, 3) * .76) * this.W, y1 = this.but.yt - 18, a = u < .09 ? 1 : u < .2 ? .35 : u < .28 ? .8 : 1 - (u - .28) / .34; g.globalAlpha = a * .2; g.fillStyle = '#dfe9ff'; g.fillRect(0, 0, this.W * F, (this.yg - 9) * F);
    if (u < .3) { g.globalAlpha = a; let x = x0, y = 0, i = 0; const P = [[x, y]]; while (y < y1 && i < 14) { y += 6 + graineCase(n, i + 20) * 12; x += (graineCase(n, i + 50) - .5) * 20; P.push([x, y]); i++; } for (const [w, c] of [[4, 'rgba(160,190,255,.45)'], [2, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); P.forEach(([p, q], k) => (k ? g.lineTo : g.moveTo).call(g, Math.round(p * F), Math.round(q * F))); g.stroke(); } if (!this.tonne || this.tonne !== n) { this.tonne = n; if (typeof Son !== 'undefined') setTimeout(() => Son.joue('boum', .28), 420); } }
    g.globalAlpha = 1;
  }
  /** des braises qui montent de la pelouse, et deux jets de flammes derrière le but */
  braises(t, dt) {
    const g = this.g, F = FIN, W = this.W * F, H = this.H * F; if (!this.meteo) this.meteo = Array.from({ length: 70 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: .5 + Math.random(), p: Math.random() * 6 })); if (window.__calme) dt = 0;
    jetsFlammes(g, [[this.but.x0 - 24, this.yg - 7], [this.but.x1 + 24, this.yg - 7]], 34, window.__calme ? 1 : t);
    for (const p of this.meteo) { p.y -= p.v * 46 * dt; p.x += Math.sin(t * 1.7 + p.p) * 16 * dt; if (p.y < -6) { p.y = H + 4; p.x = Math.random() * W; } g.globalAlpha = .35 + .55 * Math.abs(Math.sin(t * 2.3 + p.p)); g.fillStyle = p.v > 1.1 ? '#ffe07a' : p.v > .8 ? '#ff9a3c' : '#e0512f'; const s = p.v > 1 ? 3 : 2; g.fillRect(p.x | 0, p.y | 0, s, s); } g.globalAlpha = 1;
  }
  /** un feu d'artifice derrière la tribune : trois fusées qui se relaient, toujours les mêmes pour un même instant */
  artifices(t) {
    if (window.__calme) return; const g = this.g, F = FIN, W = this.W, bas = this.yb - 106, haut = 16; if (bas < haut + 26) return;
    for (let k = 0; k < 3; k++) {
      const D = 3.3, q = t / D + k * .37, n = Math.floor(q), u = (q - n) * D, z = j => graineCase(n * 3 + k + 11, j), x = (.1 + z(1) * .8) * W, y = haut + z(2) * (bas - haut - 24), [c, d] = [['#ff7a5c', '#ffd23e'], ['#7ff0e0', '#fffdf2'], ['#ffd23e', '#ff9ec2'], ['#b98af4', '#ff9ec2'], ['#8fe0b0', '#fffdf2']][Math.floor(z(3) * 5)];
      if (u < .6) { const v = 1 - (1 - u / .6) ** 2, Y = bas + (y - bas) * v; g.fillStyle = '#ffe9a8'; for (let i = 0; i < 4; i++) { if (Y + i * 3 > bas) break; g.globalAlpha = .85 - i * .2; g.fillRect(Math.round(x * F), Math.round((Y + i * 3) * F), 2, 4); } }
      else if (u < 2.3) { const v = (u - .6) / 1.7, R = (17 + z(4) * 15) * (1 - (1 - v) ** 3), a = 1 - v ** 2.4; for (let i = 0; i < 20; i++) { const an = i * .314 + z(5), l = R * (.8 + .2 * graineCase(i, n)); for (let j = 0; j < 3; j++) { const w = l * (1 - j * .17), X = x + Math.cos(an) * w, Y = y + Math.sin(an) * w + v * v * 9; if (Y > bas) continue; g.globalAlpha = a * (1 - j * .32); g.fillStyle = j ? d : v < .3 ? '#ffffff' : c; g.fillRect(Math.round(X * F), Math.round(Y * F), j ? 2 : 3, j ? 2 : 3); } } }
    } g.globalAlpha = 1;
  }
  /** les projecteurs d'un concert : quatre faisceaux qui balaient le ciel, deux ronds de lumière sur la pelouse */
  faisceaux(t) {
    if (window.__calme) t = 2; const g = this.g, F = FIN, W = this.W * F, y0 = (this.yb - 100) * F, L = y0 + 20;
    [[.1, '#c86af0', .55, 0], [.36, '#3fd0e8', .42, 2.1], [.64, '#ff5aa8', .48, 4], [.9, '#7ff0e0', .38, 1.2]].forEach(([u, c, v, p]) => { const x = u * W, a = Math.sin(t * v + p) * .5; g.fillStyle = c; for (const [l, o] of [[.085, .13], [.04, .16]]) { g.globalAlpha = o; g.beginPath(); g.moveTo(x - 3, y0); g.lineTo(x + Math.tan(a - l) * L, y0 - L); g.lineTo(x + Math.tan(a + l) * L, y0 - L); g.lineTo(x + 3, y0); g.fill(); } });
    [['#c86af0', .5, 0], ['#3fd0e8', .37, 3]].forEach(([c, v, p]) => { g.globalAlpha = .13; g.fillStyle = c; g.beginPath(); g.ellipse((.5 + Math.sin(t * v + p) * .36) * W, (this.yg + 44 + Math.cos(t * v * .7 + p) * 20) * F, 34 * F, 11 * F, 0, 0, 6.3); g.fill(); }); g.globalAlpha = 1;
  }
  /** les lasers : des lignes droites qui balaient le ciel, toutes parallèles dans un même éventail */
  lasers(t) {
    if (window.__calme) t = 1.4; const g = this.g, F = FIN, W = this.W * F, y0 = (this.yb - 104) * F, L = y0 + 30; g.lineWidth = 2;
    [[.08, '#5fffb0', .5, 0], [.92, '#ff6ad0', .44, 1.9], [.5, '#6fd4ff', .36, 3.6]].forEach(([u, c, v, p]) => { const a = Math.sin(t * v + p) * .62; g.strokeStyle = c; for (let i = -3; i <= 3; i++) for (const [e, o] of [[6, .1], [2, .55]]) { g.lineWidth = e; g.globalAlpha = o; const x = u * W + i * 11; g.beginPath(); g.moveTo(Math.round(x), y0); g.lineTo(Math.round(x + Math.tan(a) * L), y0 - L); g.stroke(); } });
    g.globalAlpha = 1;
  }
  /** le brouillard : des nappes qui glissent lentement devant la tribune et sur la pelouse */
  brume(t) {
    const g = this.g, F = FIN, W = this.W, u = window.__calme ? 3 : t; g.fillStyle = '#e9f0f3'; for (let i = 0; i < 11; i++) { const y = this.stade.yb - 84 + i * 19 + Math.sin(u * .3 + i) * 3, l = 70 + (i * 37) % 50, x = ((u * (5 + i % 4 * 2) * (i % 2 ? 1 : -1) + i * 61) % (W + l * 2) + W + l * 2) % (W + l * 2) - l, e = 5 + i % 3 * 2; for (const [k, o] of [[1, .07], [.74, .08], [.46, .08]]) { g.globalAlpha = o; g.beginPath(); g.ellipse(x * F, y * F, l * k * F, e * k * F, 0, 0, 6.3); g.fill(); } } g.globalAlpha = 1;
  }
  /** les constellations : des points qui s'allument l'un après l'autre, puis les lignes qui les relient */
  constellations(t) {
    const g = this.g, F = FIN, W = this.W, haut = this.yb - 116, u = window.__calme ? 5 : t % 13; if (haut < 40) return; CONSTELL.forEach((P, k) => { const q = u - k * .8, pt = ([x, y]) => [x * W * F, (y / 64 * Math.max(20, haut - 14) + 8) * F]; g.globalAlpha = Math.min(1, Math.max(0, 12.4 - u) * 2) * .75; g.strokeStyle = '#bcd4ff'; g.lineWidth = 2; for (let i = 1; i < P.length; i++) { const z = Math.max(0, Math.min(1, (q - i * .55) * 2)); if (!z) continue; const a = pt(P[i - 1]), b = pt(P[i]); g.beginPath(); g.moveTo(...a); g.lineTo(a[0] + (b[0] - a[0]) * z, a[1] + (b[1] - a[1]) * z); g.stroke(); } P.forEach((p, i) => { if (q < i * .55 - .1) return; const [x, y] = pt(p).map(Math.round), s = Math.sin(t * 3 + i * 2 + k) > .4 ? 1 : 0; g.fillStyle = '#ffffff'; g.fillRect(x - 2, y - 2, 4, 4); g.fillRect(x - 5 - s, y - .5, 10 + s * 2, 1); g.fillRect(x - .5, y - 5 - s, 1, 10 + s * 2); }); }); g.globalAlpha = 1;
  }
  /** le vent de sable : des filets qui passent de gauche à droite, par rafales */
  ventDeSable(t, dt) {
    const g = this.g, W = this.W * FIN, H = this.H * FIN; if (!this.meteo) this.meteo = Array.from({ length: 74 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: .5 + Math.random() * .8, p: Math.random() * 6, c: ['#ffeec4', '#f2cf94', '#d9a765'][(Math.random() * 3) | 0] }));
    if (window.__calme) dt = 0; const raf = .75 + .45 * Math.sin(t * .7) + .2 * Math.sin(t * 2.3); for (const p of this.meteo) { p.x += p.v * 330 * raf * dt; p.y += Math.sin(t * 1.8 + p.p) * 16 * dt; if (p.x > W + 60) { p.x = -60 - Math.random() * 40; p.y = Math.random() * H; } const L = Math.round(p.v * 34 * raf); g.globalAlpha = .16 + p.v * .22; g.fillStyle = p.c; g.fillRect(p.x | 0, p.y | 0, L, 2); if (p.v > .9) g.fillRect((p.x + L * .4) | 0, (p.y + 3) | 0, L >> 1, 1); }
    g.globalAlpha = 1;
  }
  /** les aurores : des rideaux de lumière qui ondulent dans le ciel */
  aurores(t) {
    const g = this.g, W = this.W * FIN, y0 = (this.stade.yb - 66) * FIN, u = window.__calme ? 0 : t; for (let x = 0; x < W; x += 6) { const q = x / FIN, k = Math.sin(q * .09 + u * .5 + Math.sin(q * .03 - u * .23) * 2.4); if (k < .1) continue; const b = y0 - (46 + 13 * Math.sin(q * .021 + .4 + u * .11)) * FIN, h = (30 + 34 * k) * FIN; g.fillStyle = '#7dffb4'; g.globalAlpha = .2 * k; g.fillRect(x, (b - h * .34) | 0, 6, (h * .34) | 0); g.fillStyle = '#5fe0d0'; g.globalAlpha = .13 * k; g.fillRect(x, (b - h * .7) | 0, 6, (h * .36) | 0); g.fillStyle = '#a07af0'; g.globalAlpha = .08 * k; g.fillRect(x, (b - h) | 0, 6, (h * .3) | 0); }
    g.globalAlpha = 1;
  }
  /** les confettis de la parade : ils tombent en tournant */
  confettisDuCiel(t, dt) {
    const g = this.g, W = this.W * FIN, H = this.H * FIN; if (!this.meteo) this.meteo = Array.from({ length: 58 }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, v: 34 + Math.random() * 46, p: Math.random() * 6.28, c: ['#fffdf2', '#ffd23e', '#e0412f', '#4fb3e8', '#6cc067'][i % 5] }));
    if (window.__calme) dt = 0; for (const p of this.meteo) { p.y += p.v * dt; p.x += Math.sin(t * 1.6 + p.p) * 18 * dt; if (p.y > H + 6) { p.y = -8; p.x = Math.random() * W; } const w = Math.max(1, Math.round(Math.abs(Math.sin(t * 3.2 + p.p)) * 6)); g.fillStyle = p.c; g.fillRect((p.x - w / 2) | 0, p.y | 0, w, 4); }
  }
  /** les fumées des tribunes : vertes à gauche, rouges à droite, elles montent sans jamais passer devant le but */
  fumees(t) {
    const g = this.g, W = this.W, B = this.but, yb = this.stade.yb, u = window.__calme ? 1.7 : t; for (let i = 0; i < 26; i++) { const g_ = i % 2, q = (u * .13 + i * .0773) % 1, x = (g_ ? 1 - .09 * ((i >> 1) % 3) : .09 * ((i >> 1) % 3)) * W + Math.sin(u * .7 + i) * 5 + (g_ ? -1 : 1) * q * 14, y = yb - 24 - q * 96, r = 6 + q * 15; if (x + r > B.x0 && x - r < B.x1 && y + r > B.yt - 4) continue; g.globalAlpha = .2 * Math.min(1, q * 6) * (1 - q); g.fillStyle = g_ ? '#ff5a4a' : '#4fe08a'; for (const [a, b, k] of [[0, 0, 1], [-.5, .25, .7], [.55, .2, .7], [.1, -.5, .75]]) { const R = r * k; for (let j = -3; j <= 3; j++) { const h = R / 3.5, l = Math.sqrt(Math.max(0, 1 - (j / 3.5) ** 2)) * R; g.fillRect(((x + a * r - l) * FIN) | 0, ((y + b * r + j * h) * FIN) | 0, (l * 2 * FIN) | 0, Math.ceil(h * FIN)); } } }
    g.globalAlpha = 1;
  }
  /** les lumières des téléphones, dans les tribunes : elles s'allument et s'éteignent */
  lumieres(t) {
    const g = this.g, W = this.W * FIN, yb = this.stade.yb * FIN, B = this.but; if (!this.meteo) this.meteo = Array.from({ length: 96 }, () => ({ x: Math.random() * W, y: yb - (6 + Math.random() * 96) * FIN, p: Math.random() * 6.28, v: .8 + Math.random() * 1.6 })).filter(p => p.x < (B.x0 - 8) * FIN || p.x > (B.x1 + 8) * FIN || p.y < (B.yt - 12) * FIN);
    const u = window.__calme ? 0 : t; for (const p of this.meteo) { const a = .5 + .5 * Math.sin(u * p.v + p.p); if (a < .35) continue; const x = p.x | 0, y = p.y | 0; g.globalAlpha = a; g.fillStyle = '#ffffff'; g.fillRect(x, y, 2, 2); g.globalAlpha = a * .3; g.fillRect(x - 2, y, 6, 2); g.fillRect(x, y - 2, 2, 6); }
    g.globalAlpha = 1;
  }
  /** les feuilles d'automne : elles tournent en tombant */
  feuilles(t, dt) {
    const g = this.g, W = this.W * FIN, H = this.H * FIN; if (!this.meteo) this.meteo = Array.from({ length: 24 }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, v: .6 + Math.random() * .6, p: Math.random() * 6, c: ['#e07a2c', '#f0b43c', '#c2452a', '#a8641c'][i % 4] }));
    if (window.__calme) dt = 0; for (const p of this.meteo) { p.y += p.v * 46 * dt; p.x += (Math.sin(t * 1.5 + p.p) * 42 - 14) * dt; const w = 2 + Math.round(Math.abs(Math.sin(t * 2.6 + p.p)) * 7), h = 3 + Math.round(Math.abs(Math.cos(t * 2.6 + p.p)) * 4), x = Math.round(p.x), y = Math.round(p.y); g.fillStyle = p.c; g.fillRect(x - (w >> 1), y, w, h); g.fillStyle = '#6b3a14'; g.fillRect(x, y + (h >> 1), Math.max(1, w >> 1), 1); if (p.y > H) { p.y = -8; p.x = Math.random() * W * 1.1; } if (p.x < -8) p.x += W + 12; if (p.x > W + 60) p.x -= W + 60; }
  }
  /** la pluie, la neige : quelques traits qui tombent devant tout le reste */
  dessineMeteo(t, dt) {
    const m = STADES[this.niv].meteo; if (m === 'artifice') return this.artifices(t); if (m === 'faisceaux') return this.faisceaux(t); if (m === 'lasers') return this.lasers(t); if (m === 'brume') return this.brume(t); if (m === 'etoiles') return this.constellations(t); if (m === 'feuilles') return this.feuilles(t, dt); if (m === 'sable') return this.ventDeSable(t, dt); if (m === 'lumieres') return this.lumieres(t); if (m === 'aurore') return this.aurores(t); if (m === 'confettis') return this.confettisDuCiel(t, dt); if (m === 'fumees') return this.fumees(t); if (m === 'braises') return this.braises(t, dt);
    const g = this.g, W = this.W * FIN, H = this.H * FIN, neige = m === 'neige'; if (m === 'orage') this.eclair(t); if (!this.meteo) this.meteo = Array.from({ length: neige ? 90 : 110 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: .6 + Math.random() * .6, p: Math.random() * 6 }));
    if (window.__calme) dt = 0; g.fillStyle = neige ? '#ffffff' : '#cfe4f2'; for (const p of this.meteo) { if (neige) { p.y += p.v * 62 * dt; p.x += (Math.sin(t * 1.3 + p.p) * 20 + 6) * dt; g.globalAlpha = .55 + p.v * .35; const s = p.v > .95 ? 3 : 2; g.fillRect(p.x | 0, p.y | 0, s, s); } else { p.y += p.v * 860 * dt; p.x -= p.v * 130 * dt; g.globalAlpha = .2 + p.v * .22; const L = Math.round(p.v * 15); for (let i = 0; i < 3; i++) g.fillRect(Math.round(p.x) - i, Math.round(p.y) + i * L / 3 | 0, 1, Math.ceil(L / 3)); } if (p.y > H) { p.y = -10; p.x = Math.random() * W * 1.15; } if (p.x < -4) p.x += W + 8; if (p.x > W + 60) p.x -= W + 60; } g.globalAlpha = 1;
  }
  /** boucle d'affichage : lente au repos, fluide pendant l'action */
  demarre() { if (this.actif) return; this.actif = true; const b = ms => { if (!this.actif) return; requestAnimationFrame(b); const pas = this.etat === 'jeu' ? (this.A.c === 'fin' ? 30 : 15) : this.A.vue ? 40 : STADES[this.niv].meteo ? 32 : 70; if (ms - this.dernier < pas) return; this.dernier = ms; this.rend(ms / 1000); }; requestAnimationFrame(ms => { this.debut = ms / 1000; b(ms); }); }
  arrete() { this.actif = false; clearTimeout(this.avance); }
}
const _mh = new Map(); /** mélange de deux couleurs, rendu en '#rrggbb' */
const melangeH = (a, b, t) => { const k = a + b + t; let v = _mh.get(k); if (!v) { const n = melange(a, b, t); v = '#' + [n & 255, (n >> 8) & 255, (n >> 16) & 255].map(x => x.toString(16).padStart(2, '0')).join(''); _mh.set(k, v); } return v; };

/* ---------- un personnage animé posé dans une page (vestiaire, résultat) ---------- */
class Vedette {
  /** W, H en pixels du jeu ; s : échelle ; o.y : ligne des pieds ; o.amis : coéquipiers pour les célébrations à plusieurs */
  constructor(W, H, s, joueur, o = {}) { this.t = document.createElement('canvas'); this.t.width = W * FIN; this.t.height = H * FIN; this.t.lw = W; this.t.lh = H; this.g = this.t.getContext('2d'); this.g.imageSmoothingEnabled = false; this.W = W; this.H = H; this.s = s; this.j = joueur; this.o = o; this.cache = new Map(); this.d0 = performance.now(); this.mode = o.mode || 'repos'; this.actif = true; this.av = 0; const b = ms => { if (!this.actif || !(this.t.isConnected || ms - this.d0 < 3000)) return; requestAnimationFrame(b); if (ms - this.av < (this.mode === 'repos' ? 90 : 33)) return; this.av = ms; this.rend(ms); }; requestAnimationFrame(b); this.rend(this.d0); }
  memo(cle, f) { let v = this.cache.get(cle); if (!v) { v = f(); this.cache.set(cle, v); if (this.cache.size > 90) this.cache.delete(this.cache.keys().next().value); } return v; }
  image(cle, o) { return this.memo(cle, () => { const f = figure({ ...optsJoueur(this.j), large: 84, haut: 84, ...o, s: this.s }); return { c: f.b.toile(), ox: f.ox, oy: f.oy }; }); }
  joue(mode) { this.mode = mode; this.d0 = performance.now(); this.faits = {}; }
  /** change de tenue, de coupe, de ballon… */
  porte(joueur, o = {}) { this.j = joueur; Object.assign(this.o, o); this.cache.clear(); this.rend(performance.now()); }
  rend(ms) {
    const g = this.g, q = Math.max(0, ms - this.d0) / 1000, s = this.s, cx = this.W / 2, y = this.o.y || this.H - 4; g.clearRect(0, 0, this.t.width, this.t.height);
    if (this.o.ballon) { const r = 4.7 * s, bx = cx + 19 * s, by = y - r + 1.5 * s, n = Math.ceil(r * 2) + 4, c = this.memo('b' + JSON.stringify(this.o.ballon), () => { const b = new Buf(n, n); dessineBallon(b, n / 2, n / 2, r, .5, this.o.ballon); return { c: b.toile() }; }); g.globalAlpha = .3; g.fillStyle = '#0e1a22'; g.beginPath(); g.ellipse(bx * FIN, (by + r) * FIN, r * 1.2 * FIN, r * .34 * FIN, 0, 0, 6.3); g.fill(); g.globalAlpha = 1; g.drawImage(c.c, Math.round((bx - n / 2) * FIN), Math.round((by - n / 2) * FIN)); }
    if (this.o.groupe) { const L = this.o.groupe, n = L.length + 1, e = Math.min(27, (this.W - 8) / s / n); [...L.slice(0, 1), null, ...L.slice(1)].forEach((a, i) => { const x = cx + (i - (n - 1) / 2) * e * s, ph = i * 1.7, u = window.__calme ? 0 : Math.round((.5 - .5 * Math.cos(q * 2.2 + ph)) * 2) / 2, A = POSES[a ? 'bras' : 'hanches'], f = this.image('gr' + (a ? a.id : 'moi') + u, { ...(a || {}), humeur: a ? '' : 'content', pose: { ...A, cou: [A.cou[0], A.cou[1] + u * .5], tete: [A.tete[0], A.tete[1] + u * .6] } }); g.globalAlpha = .3; g.fillStyle = '#0e1a22'; g.beginPath(); g.ellipse(x * FIN, y * FIN, 11 * s * FIN, 3 * s * FIN, 0, 0, 6.3); g.fill(); g.globalAlpha = 1; g.drawImage(f.c, Math.round((x - f.ox) * FIN), Math.round((y - f.oy) * FIN)); }); return; }
    if (this.mode === 'repos') { const u = window.__calme ? 0 : Math.round((.5 - .5 * Math.cos(q * 2.2)) * 3) / 3, n = this.o.pose || (this.o.dos ? 'debout' : 'hanches'), A = POSES[n], f = this.image(n + u + (this.o.dos ? 'd' : ''), { dos: this.o.dos, humeur: this.o.humeur || '', pose: { ...A, cou: [A.cou[0], A.cou[1] + u * .4], tete: [A.tete[0], A.tete[1] + u * .5], cG: [A.cG[0], A.cG[1] + u * .3], cD: [A.cD[0], A.cD[1] + u * .3] } }); if (!this.o.sansOmbre) { g.globalAlpha = .3; g.fillStyle = '#0e1a22'; g.beginPath(); g.ellipse(cx * FIN, y * FIN, 12.5 * s * FIN, 3.4 * s * FIN, 0, 0, 6.3); g.fill(); g.globalAlpha = 1; } g.drawImage(f.c, Math.round((cx - f.ox) * FIN), Math.round((y - f.oy) * FIN)); return; }
    const F = FETES[this.mode] || FETES.saut, D = F.boucle || F.d + .7, c = window.__calme ? F.d * .85 : q % D; if (this.o.sons && q < D && F.sons) for (const [t, n] of F.sons) if (q > t && !(this.faits || (this.faits = {}))[n + t]) { this.faits[n + t] = 1; Son.joue(n, .7); } dessineFete(F(c), c, { g, x: cx, y, s, j: optsJoueur(this.j), amis: this.o.amis, W: this.W, ballon: this.o.balle, im: (k, o) => this.image('f' + k, o), prop: (k, f) => this.memo('p' + k, f) });
  }
  arrete() { this.actif = false; }
}
(window.LV = window.LV || []).push(12);
