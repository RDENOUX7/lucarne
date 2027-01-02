/* LUCARNE : le meneur de jeu. Le terrain vu du dessus, avec des carreaux : on pose le doigt sur le ballon, on tire une flèche, et le ballon suit exactement cette flèche.
   Une question 'vec' : G : { w, h : le nombre de carreaux, A : [x, y] le départ, F : les flèches déjà dessinées [{ a, b, c, n }], P : les points [[x, y, lettre]], Y : une figure à relier [[x, y], …], amis : [[x, y], …] } ; r : [dx, dy].
   Les x vont vers la droite, les y vers le haut. Une flèche s'accroche toujours aux carreaux : l'adresse ne compte pas. */
'use strict';

const COUL_F = ['#ffd23e', '#ff9ad0', '#8fe8ff', '#8ff07a', '#ff6b57'];
/** une flèche, pleine, avec son contour */
function flecheB(B, x0, y0, x1, y1, c, r = 1.5) {
  const d = Math.hypot(x1 - x0, y1 - y0); if (d < .5) return; const ux = (x1 - x0) / d, uy = (y1 - y0) / d, t = Math.min(8, d * .55), l = t * .56, bx = x1 - ux * t * .9, by = y1 - uy * t * .9;
  for (const [q, g] of [['#161226', .9], [c, 0]]) { B.cap(x0, y0, bx, by, r + g, r + g, q); B.poly([[x1 + ux * g * 1.7, y1 + uy * g * 1.7], [bx - uy * (l + g * 1.5) - ux * g, by + ux * (l + g * 1.5) - uy * g], [bx + uy * (l + g * 1.5) - ux * g, by - ux * (l + g * 1.5) - uy * g]], q); }
}
/** où écrire une lettre : du côté où il n'y a ni flèche ni côté de la figure */
function placeLettre([x, y], G) {
  const L = []; for (const f of G.F || []) { if (f.a[0] === x && f.a[1] === y) L.push([f.b[0] - x, f.b[1] - y]); if (f.b[0] === x && f.b[1] === y) L.push([f.a[0] - x, f.a[1] - y]); } const Y = G.Y || []; Y.forEach((p, i) => { if (p[0] === x && p[1] === y) for (const q of [Y[(i + 1) % Y.length], Y[(i + Y.length - 1) % Y.length]]) L.push([q[0] - x, q[1] - y]); });
  let mieux = [0, 1], m = -9; for (const a of [90, 45, 135, 0, 180, -45, -135, -90]) { const d = [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)], px = x + d[0], py = y + d[1]; let s = L.length ? Math.min(...L.map(v => 1 - (v[0] * d[0] + v[1] * d[1]) / (Math.hypot(...v) || 1))) : 1; if (px < -.1 || px > G.w + .1) s -= 1.5; if (py < -.1 || py > G.h + .1) s -= .5; if (G.A && x === G.A[0] && y === G.A[1] && d[1] > .3) s -= 1; /* au-dessus du ballon, il y a le joueur */ for (const p of G.P || []) if (Math.abs(p[0] - px) < .6 && Math.abs(p[1] - py) < .6) s -= 1.2; if (s > m + .05) { m = s; mieux = d; } } return mieux;
}
/** une lettre claire, cerclée de sombre : elle se lit sur la pelouse */
function lettreB(B, t, x, y, c = '#fffdf2') { t = String(t); const X = Math.round((x - mesureDsn(t) / 2) * B.e), Y = Math.round((y - 1.75) * B.e); for (const [a, b] of [[-1, 0], [2, 0], [0, -1], [0, 1], [-1, -1], [2, 1], [-1, 1], [2, -1], [1, 1], [1, -1]]) ecrisFin(B, t, X + a, Y + b, B.e, '#161226', DSN); ecrisFin(B, t, X, Y, B.e, c, DSN); ecrisFin(B, t, X + 1, Y, B.e, c, DSN); }
/** où écrire le nom d'une flèche : à côté de son milieu, dans le cadre, loin du joueur, des autres noms et des autres flèches */
function placeNom(f, G, X, Y, [x0, y0, x1, y1], noms) {
  const dx = f.b[0] - f.a[0], dy = f.b[1] - f.a[1], d = Math.hypot(dx, dy), s = dx >= 0 ? 1 : -1, vec = /‹|^[a-z]$/.test(String(f.n)), hx = 5, hy = vec ? 9 : 5, xa = G.A && X(G.A[0]), ya = G.A && Y(G.A[1]);
  let mieux = null, m = 1e9; for (const [k, [t, c, e]] of [[.5, 1, 9.4], [.5, -1, 9.4], [.72, 1, 9.4], [.72, -1, 9.4], [.3, 1, 9.4], [.3, -1, 9.4], [.95, 1, 9.4], [.95, -1, 9.4], [1, 0, 0]].entries()) {
    let x = X(f.a[0] + dx * t) - c * s * dy / d * e, y = Y(f.a[1] + dy * t) - c * s * dx / d * e, p = k * .6; if (!c) { x += dx / d * 8; y -= dy / d * 8; }
    if (x < x0 + hx || x > x1 - hx || y < y0 + hy || y > y1 - 5) p += 20; if (G.A && Math.abs(x - xa) < 18 && y > ya - 40 && y < ya + 5) p += 12; for (const q of noms) if (Math.abs(q[0] - x) < 11 && Math.abs(q[1] - y) < 13) p += 14;
    for (const q of G.F) for (let u = 0; u <= 1; u += .04) if (Math.abs(X(q.a[0] + (q.b[0] - q.a[0]) * u) - x) < hx + 1 && Math.abs(Y(q.a[1] + (q.b[1] - q.a[1]) * u) - (y - (vec ? 2 : 0))) < hy - 1) p += q === f ? .5 : 1;
    if (p < m) { m = p; mieux = [x, y]; }
  } return mieux;
}
/** la pelouse, les carreaux, la figure, les flèches et les points d'un plan ; ox, oy : le coin en bas à gauche, u : la taille d'un carreau */
function dessinePlan(B, G, ox, oy, u, o = {}) {
  const X = x => ox + x * u, Y = y => oy - y * u, g = graine(8), m = o.marge ?? 5, x0 = ox - m, y0 = Y(G.h) - m, l = G.w * u + m * 2, h = G.h * u + m * 2;
  if (o.lettres) o = { ...o, nu: 1, seul: 1 }; if (!o.nu) { B.rect(x0 - 1, y0 - 1, l + 2, h + 2, '#161226'); for (let j = 0; Y(j) > y0; j++) B.rect(x0, Math.max(y0, Y(j + 1)), l, Math.min(u, y0 + h - Math.max(y0, Y(j + 1))) + .5, j % 2 ? '#3f8f4c' : '#479a53'); B.rect(x0, Y(0), l, m, '#479a53'); for (let i = 0; i < l * h / 18; i++) { const x = x0 + g() * l, y = y0 + g() * h, c = B.lit(x, y); if (c) B.rect(x, y, .5, 1, g() < .5 ? plusSombre(c, .1) : plusClair(c, .1)); } }
  if (!o.seul) for (let i = 0; i <= G.w; i++) B.seg(X(i), Y(0), X(i), Y(G.h), '#f4ffe8', .5, 1); if (!o.seul) for (let j = 0; j <= G.h; j++) B.seg(X(0), Y(j), X(G.w), Y(j), '#f4ffe8', .5, 1);
  if (!o.lettres) for (const [L, c] of [[G.Z, G.zb ? '#fffdf2' : '#8fe8ff'], [G.Y, '#fffdf2']]) if (L) for (const [e, k] of [[4, '#161226'], [2, c]]) L.forEach((p, i) => { const q = L[(i + 1) % L.length]; if (!(G.ouvert && i === L.length - 1)) B.seg(X(p[0]), Y(p[1]), X(q[0]), Y(q[1]), k, 1, e); });
  const noms = []; if (!o.lettres) for (const f of G.F || []) { flecheB(B, X(f.a[0]), Y(f.a[1]), X(f.b[0]), Y(f.b[1]), typeof f.c === 'string' ? f.c : COUL_F[f.c || 0], Math.min(1.5, u / 11)); if (f.n) { const [lx, ly] = placeNom(f, G, X, Y, [x0, y0, x0 + l, y0 + h], noms); noms.push([lx, ly]); vecteurB(B, f.n, lx, ly, typeof f.c === 'string' ? f.c : COUL_F[f.c || 0]); } }
  for (const [x, y, t] of G.P || []) { if (!o.lettres) { B.disc(X(x), Y(y), 2.3, '#161226'); B.disc(X(x), Y(y), 1.5, '#fffdf2'); } if (t && !o.points) { const d = placeLettre([x, y], G); const r = G.A && x === G.A[0] && y === G.A[1] && !o.papier ? 1.45 : 1; lettreB(B, t, X(x) + d[0] * 6.4 * r, Y(y) - d[1] * 7.4 * r); } }
}
/** une lettre avec sa petite flèche au-dessus, ou un simple numéro */
function vecteurB(B, n, x, y, c) { lettreB(B, n, x, y, c); if (!/^[a-z]$|^[A-Z]{2}$/.test(n)) return; const l = Math.max(6, mesureDsn(n) + 2), y0 = y - 4.5, f = x + l / 2 + .5; B.rect(x - l / 2 - .5, y0 - .5, l + 1, 1.5, '#161226'); for (const [a, h] of [[2.5, 3.5], [2, 3.5], [1.5, 2.5], [1, 1.5]]) B.rect(f - a, y0 + .25 - h / 2, 1.5, h, '#161226'); B.rect(x - l / 2, y0, l - .5, .5, c); for (const [a, h] of [[2, 2.5], [1.5, 1.5], [1, .5]]) B.rect(f - a, y0 + .25 - h / 2, .5, h, c); }

/** la taille d'un carreau dans une place donnée */
const carreau = (G, W, H) => Math.max(8, Math.min(24, Math.floor(Math.min((W - 14) / G.w, (H - 12) / G.h) * 2) / 2));

/* ---------- le petit plan d'une question ou d'une correction ---------- */
Object.assign(DSN, { 'u': ['00000', '00000', '10001', '10001', '10001', '10011', '01101'], 'v': ['00000', '00000', '10001', '10001', '10001', '01010', '00100'], 'w': ['00000', '00000', '10001', '10101', '10101', '10101', '01010'] });
DESSINS.plan = {
  dit: G => `Un terrain à carreaux.${(G.P || []).filter(p => p[2]).map(p => ` Point ${p[2]} : colonne ${p[0]}, ligne ${p[1]}.`).join('')}${(G.F || []).map(f => ` Flèche${f.n ? ' ' + f.n : ''} : de colonne ${f.a[0]}, ligne ${f.a[1]}, à colonne ${f.b[0]}, ligne ${f.b[1]}.`).join('')}`,
  peint(G, W) { const m = (G.P || []).some(p => p[2]) ? 12 : 5, u = Math.max(7, Math.min(G.grand ? 15 : 13, Math.floor((W - m * 2 - 2) / G.w * 2) / 2)), l = G.w * u, B = new Buf(W, Math.ceil(G.h * u + m * 2 + 2)); dessinePlan(B, G, Math.round((W - l) / 2), G.h * u + m + 1, u, { marge: m, papier: 1 }); return B; }
};

/* ---------- le terrain du meneur de jeu ---------- */
class Meneur {
  /** s : l'écran ; o : la question ; R : les joueurs { moi, ami0, adv0… } ; att : on attaque (une passe) ou on défend (une course) ; ballon : ses couleurs */
  constructor(s, o, R, att, ballon, vert) {
    this.vert = vert && vert.every(c => lumi(c) > .2 && lumi(c) < .62) ? vert : ['#3f8f4c', '#479a53']; this.s = s; this.o = o; this.G = o.G; this.R = R; this.att = att; this.col = ballon; this.v = null; this.etat = 'pose'; this.cache = new Map(); this.vie = true; this.X = { r: Array.from({ length: 8 }, Math.random), ami: R.ami0.dit, copain: R.ami0.dit, adv: R.adv0.dit, adv1: R.adv1.dit, advB: `But ${deQui(R.adv0.dit)}` }; this.geste = null;
    const t = this.t = document.createElement('canvas'); t.className = 'scene plan'; t.tabIndex = 0; t.setAttribute('role', 'application'); t.setAttribute('aria-label', `${DESSINS.plan.dit(o.G)} Le ballon est en colonne ${o.G.A[0]}, ligne ${o.G.A[1]}. Utilise les flèches du clavier pour tracer.`); this.g = t.getContext('2d'); s.prepend(t);
    const ici = e => { const r = t.getBoundingClientRect(), k = r.width / this.W; return [Math.max(0, Math.min(this.G.w, Math.round(((e.clientX - r.left) / k - this.ox) / this.u))), Math.max(0, Math.min(this.G.h, Math.round((this.oy - (e.clientY - r.top) / k) / this.u)))]; };
    for (const n of ['touchstart', 'touchmove']) t.addEventListener(n, e => e.preventDefault(), { passive: false }); // sinon le téléphone croit qu'on fait défiler, et avale le toucher suivant
    t.addEventListener('pointerdown', e => { if (this.etat !== 'pose') return; e.preventDefault(); this.doigt = e.pointerId; try { t.setPointerCapture(e.pointerId); } catch (x) { /* souris déjà relâchée */ } this.montre = 0; this.vise(ici(e)); });
    t.addEventListener('pointermove', e => { if (this.doigt !== e.pointerId || this.etat !== 'pose') return; this.vise(ici(e)); });
    for (const n of ['pointerup', 'pointercancel']) t.addEventListener(n, e => { if (this.doigt === e.pointerId) { this.doigt = null; this.sale = 1; } });
    const b = ms => { if (!this.vie) return; requestAnimationFrame(b); if (ms - (this.av || 0) < 32) return; this.av = ms; this.rend(ms / 1000); }; requestAnimationFrame(b);
  }
  arrete() { this.vie = false; this.t.remove(); }
  /** installe le plan entre deux hauteurs de l'écran, en pixels de la page */
  pose(y0, y1) {
    this.y0 = y0; this.y1 = y1;
    const p = PX(), W = this.W = Math.ceil(LJ() / p), H = this.H = Math.ceil(HJ() / p), a = y0 / p + 13, z = y1 / p - 5, G = this.G, t = this.t; this.p = p; t.width = W * FIN; t.height = H * FIN; t.style.width = W * p + 'px'; t.style.height = H * p + 'px'; this.g.imageSmoothingEnabled = false; this.cache.clear();
    this.u = carreau(G, W, z - a); const h = G.h * this.u; this.ox = Math.round((W - G.w * this.u) / 2); this.oy = Math.round(a + (z - a + h) / 2); this.but = [W / 2, Math.max(y0 / p + 8, this.oy - h - 17)]; this.cote = this.cotes();
    const B = new Buf(W, H), g = graine(5); for (let y = this.oy, j = 0; y > -this.u * 2; y -= this.u, j++) B.rect(0, y - this.u, W, this.u + .5, this.vert[j % 2]); for (let y = this.oy, j = 1; y < H; y += this.u, j++) B.rect(0, y, W, this.u + .5, this.vert[j % 2]);
    for (let i = 0; i < W * H / 15; i++) { const x = g() * W, y = g() * H, c = B.lit(x, y); B.rect(x, y, .5, 1, g() < .5 ? plusSombre(c, .1) : plusClair(c, .1)); }
    { const [bx, by] = this.but, l = Math.min(52, W * .3); B.rect(0, by + 4, W, 1, '#eaf6df'); B.rect(bx - l / 2 - 1, by - 6, l + 2, 11, '#161226'); for (let i = 0; i < l; i += 3) B.rect(bx - l / 2 + i, by - 5, .5, 9, '#9fc4b4'); for (let j = 0; j < 9; j += 3) B.rect(bx - l / 2, by - 5 + j, l, .5, '#9fc4b4'); B.rect(bx - l / 2 - 1, by + 3.4, l + 2, 1.6, '#fffdf2'); B.rect(bx - l / 2 - 1, by - 6, 1.6, 11, '#fffdf2'); B.rect(bx + l / 2 - .6, by - 6, 1.6, 11, '#fffdf2'); } // le but, tout en haut
    dessinePlan(B, { w: G.w, h: G.h }, this.ox, this.oy, this.u, { nu: 1 }); this.fond = B.toile(); const D = new Buf(W, H); dessinePlan(D, G, this.ox, this.oy, this.u, { nu: 1, seul: 1, points: 1 }); this.dessus = D.toile(); const L = new Buf(W, H); dessinePlan(L, G, this.ox, this.oy, this.u, { lettres: 1 }); this.lettres = L.toile(); this.sale = 1;
  }
  /** de quel côté du ballon se tient le joueur : celui où il cache le moins de points et de flèches */
  cotes() {
    const G = this.G, [ax, ay] = G.A, k = 8 / this.u, L = [...(G.P || []).filter(p => p[0] !== ax || p[1] !== ay).map(p => [p[0], p[1], 2])]; for (const f of G.F || []) for (let i = 0; i <= 6; i++) L.push([f.a[0] + (f.b[0] - f.a[0]) * i / 6, f.a[1] + (f.b[1] - f.a[1]) * i / 6, .6]); const l = (G.P || []).find(p => p[0] === ax && p[1] === ay && p[2]); if (l) { const d = placeLettre(l, G); L.push([ax + d[0] * 9.3 / this.u, ay + d[1] * 10.7 / this.u, 3]); } for (const Z of [G.Y, G.Z]) if (Z) Z.forEach((p, i) => { const q = Z[(i + 1) % Z.length]; for (let j = 0; j < 4; j++) L.push([p[0] + (q[0] - p[0]) * j / 4, p[1] + (q[1] - p[1]) * j / 4, .4]); });
    const cache = s => L.reduce((t, [x, y, n]) => t + (Math.abs(x - ax - s * k) < .55 && y - ay > -.35 && y - ay < 1.75 ? n : 0), 0) + ((ax + s * k) * this.u + this.ox < 8 || (ax + s * k) * this.u + this.ox > this.W - 8 ? 4 : 0); return cache(1) < cache(-1) ? 1 : -1;
  }
  pt(x, y) { return [this.ox + x * this.u, this.oy - y * this.u]; }
  /** l'arrivée de la flèche */
  vise([x, y]) { const [a, b] = this.G.A, v = [x - a, y - b]; if (this.v && v[0] === this.v[0] && v[1] === this.v[1]) return; this.v = v[0] || v[1] ? v : null; this.sale = 1; Son.joue('tic', .7); vibre(6); if (this.change) this.change(); }
  touche(k) { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[k]; if (!d || this.etat !== 'pose') return false; const [a, b] = this.G.A, v = this.v || [0, 0]; this.vise([Math.max(0, Math.min(this.G.w, a + v[0] + d[0])), Math.max(0, Math.min(this.G.h, b + v[1] + d[1]))]); return true; }
  /** joue la passe (ou la course) ; même contrat que Scene.joue */
  joue(bon, _, sons = {}) { this.bon = bon; this.X.bon = bon; this.sons = sons; this.etat = 'jeu'; this.t0 = performance.now() / 1000; this.faits = {}; this.T = window.__calme ? { part: .05, va: .12, fin: .2, sort: .5 } : { part: .35, va: .35 + .28 + .06 * Math.hypot(...this.v), fin: 0, sort: 0 }; if (!window.__calme) { this.T.fin = this.T.va + .62; this.T.sort = this.T.fin + (bon ? .85 : 1.25); } return new Promise(ok => { this.fini = ok; }); }
  tape() { if (this.etat === 'jeu' && this.fini && performance.now() / 1000 - this.t0 > this.T.fin + .35) { const f = this.fini; this.fini = null; f(); } }
  perso(cle, o) { let v = this.cache.get(cle); if (!v) { const f = figure(o); v = { c: f.b.toile(), ox: f.ox, oy: f.oy }; this.cache.set(cle, v); } return v; }
  /** un joueur debout à un endroit du plan ; L : la liste à dessiner, du fond vers l'avant */
  met(L, role, x, y, pose = 'debout', o = {}) { const R = this.R[role] || this.R.ami0, s = Math.round(Math.max(.5, Math.min(.84, this.u / 26)) * (R.s || 1) * (o.s || 1) * 12) / 12; L.push([y + (o.z || 0), () => { const g = this.g; g.fillStyle = 'rgba(8,30,16,.4)'; g.beginPath(); g.ellipse(x * FIN, y * FIN, 8 * s * FIN, 2.6 * s * FIN, 0, 0, 6.3); g.fill(); const f = this.perso((R.id || role) + pose + s + (o.dos ? 'd' : '') + (o.h || '') + (o.r || 0), { ...R, s, pose: POSES[pose], dos: o.dos, tour: o.r || 0, humeur: o.h || R.humeur || '', large: 74, haut: 74 }); g.drawImage(f.c, Math.round((x - f.ox) * FIN), Math.round((y - f.oy - (o.saut || 0)) * FIN)); }]); }
  fleche(cle, a, b, c) { let v = this.cache.get(cle); if (!v) { const B = new Buf(this.W, this.H); flecheB(B, ...a, ...b, c, Math.min(1.8, this.u / 10)); v = B.toile(); this.cache.set(cle, v); } this.g.drawImage(v, 0, 0); }
  balle(x, y, a, r = 3.4) { const k = Math.floor(a * 2) % 13, v = this.perso2('bal' + k + r, () => { const q = new Buf(10, 10); dessineBallon(q, 5, 5, r, k / 2, this.col); return q; }); this.g.drawImage(v, Math.round((x - 5) * FIN), Math.round((y - 5) * FIN)); }
  perso2(k, f) { let v = this.cache.get(k); if (!v) { v = f().toile(); this.cache.set(k, v); } return v; }
  rond(x, y, r, c, e = 1.2, o = 1) { const g = this.g; g.globalAlpha = o; g.strokeStyle = '#161226'; g.lineWidth = (e + 1.4) * FIN; g.beginPath(); g.arc(x * FIN, y * FIN, r * FIN, 0, 6.3); g.stroke(); g.strokeStyle = c; g.lineWidth = e * FIN; g.beginPath(); g.arc(x * FIN, y * FIN, r * FIN, 0, 6.3); g.stroke(); g.globalAlpha = 1; }
  rend(t) {
    if (!this.fond) return; const g = this.g, G = this.G, [ax, ay] = this.pt(...G.A), calme = window.__calme, e = this.etat === 'jeu' ? t - this.t0 : -1, v = this.v, V = v && this.pt(G.A[0] + v[0], G.A[1] + v[1]), B_ = this.pt(G.A[0] + this.o.r[0], G.A[1] + this.o.r[1]), att = this.att, L = []; g.drawImage(this.fond, 0, 0);
    const amis = G.amis || [], poseA = (i, x, y) => this.met(L, 'ami' + i % 3, x, y, calme || Math.floor(t * 1.6 + i * .7) % 3 ? 'debout' : 'leve1', { z: -.1 }); // ils lèvent la main pour demander le ballon
    if (e < 0) { // on pose la flèche
      g.drawImage(this.dessus, 0, 0); amis.forEach(([x, y], i) => { const q = this.pt(x, y); this.rond(q[0], q[1], 4, '#fffdf2', .8); poseA(i, q[0] + (G.decale ?? 0), q[1] + 1); });
      if (v) { this.fleche('f' + v.join(), [ax, ay], V, COUL_F[2]); if (this.doigt != null) { const r = 9 + (calme ? 0 : Math.sin(t * 9)); this.rond(V[0], V[1], r, '#8fe8ff'); g.fillStyle = '#8fe8ff'; for (const [x, y] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) g.fillRect(Math.round((V[0] + x * (r + 4) - .75) * FIN), Math.round((V[1] + y * (r + 4) - .75) * FIN), 3, 3); } }
      const c = this.cote; this.met(L, 'moi', ax + c * 8, ay + 2, 'debout', { r: -c * .5 }); L.sort((a, b) => a[0] - b[0]).forEach(l => l[1]()); g.drawImage(this.lettres, 0, 0); if (att) this.balle(ax, ay, .6); else this.rond(ax, ay, 3, '#8fe8ff', 1);
      if (!v && !calme) { const k = (t * .8) % 1; this.rond(ax, ay, 5 + k * 8, '#ffd23e', 1, 1 - k); }
      if (this.montre && !v) { const k = (t * .55) % 1.35, u = Math.min(1, k / .8), d = doux(u), x = ax + (B_[0] - ax) * d, y = ay + (B_[1] - ay) * d; if (u > .04) { g.globalAlpha = .75; g.strokeStyle = '#8fe8ff'; g.lineWidth = 3 * FIN; g.beginPath(); g.moveTo(ax * FIN, ay * FIN); g.lineTo(x * FIN, y * FIN); g.stroke(); g.globalAlpha = 1; } const m = this.perso2('main', () => { const q = new Buf(16, 20); q.cap(6, 4, 6, 12, 2.4, 2.4, '#fffdf2'); q.cap(5, 11, 12, 14, 4, 4, '#fffdf2'); q.cap(6, 14, 11, 17, 3.4, 3, '#fffdf2'); q.contour('#161226', 2); return q; }); g.drawImage(m, Math.round((x - 6) * FIN), Math.round((y - 2) * FIN)); } // la main de Gégé montre le geste
      return;
    }
    // la passe est partie
    const T = this.T, fait = (n, quand) => { if (e >= quand && !this.faits[n]) { this.faits[n] = 1; const f = this.sons[n]; if (f) f(); } }, k = Math.max(0, Math.min(1, (e - T.part) / (T.va - T.part))), bon = this.bon, c = this.cote, x = ax + (V[0] - ax) * k, y = ay + (V[1] - ay) * k; g.globalAlpha = .6; g.drawImage(this.dessus, 0, 0); g.drawImage(this.lettres, 0, 0); g.globalAlpha = 1;
    fait(att ? 'passe' : 'elan', T.part); if (e > T.fin) fait(bon ? 'bien' : 'mal', T.fin); if (bon && att) fait('frappe', T.va + .1);
    this.fleche('f' + v.join() + (bon ? 'o' : e > T.va ? 'n' : ''), [ax, ay], V, bon ? COUL_F[3] : e > T.va ? COUL_F[4] : COUL_F[2]); if (!bon && e > T.fin) { const q = doux(Math.min(1, (e - T.fin) / .45)); if (q > .15) this.fleche('b' + Math.round(q * 8), [ax, ay], [ax + (B_[0] - ax) * Math.round(q * 8) / 8, ay + (B_[1] - ay) * Math.round(q * 8) / 8], COUL_F[3]); }
    const entre = (role, P, deb, pose, o = {}) => { const de = [P[0] < this.W / 2 ? -14 : this.W + 14, P[1] - 12], u = doux(Math.max(0, Math.min(1, (e - deb) / (T.va - deb)))), va = u < 1; this.met(L, role, de[0] + (P[0] - de[0]) * u, de[1] + (P[1] + 2 - de[1]) * u, va ? (Math.floor(t * 9) % 2 ? 'course1' : 'course2') : pose, { ...o, r: va ? Math.sign(P[0] - de[0]) * .9 : 0 }); };
    amis.forEach(([a, b], i) => { const q = this.pt(a, b), ici = q[0] === V[0] && q[1] === V[1]; if (!(ici && bon)) poseA(i, q[0], q[1] + 1); });
    if (att) {
      const tir = Math.max(0, Math.min(1, (e - T.va - .12) / (T.fin - T.va - .12))), gb = [this.but[0] + 12 * (this.X.r[0] < .5 ? -1 : 1), this.but[1]]; this.met(L, 'moi', ax + c * 8, ay + 2, e < T.part ? 'arme' : e < T.part + .25 ? 'frappe' : bon && e > T.fin ? 'joie2' : !bon && e > T.fin ? 'decu' : 'debout', { h: bon && e > T.fin ? 'content' : '', saut: bon && e > T.fin && !calme ? Math.abs(Math.sin(t * 7)) * 3 : 0 });
      if (bon) { if (amis.length) this.met(L, 'ami0', V[0] - 6, V[1] + 2, tir > 0 && tir < 1 ? 'frappe' : tir >= 1 ? 'joie' : 'debout', { h: tir >= 1 ? 'content' : '', saut: tir >= 1 && !calme ? Math.abs(Math.sin(t * 7 + 1)) * 3 : 0 }); else entre('ami0', [V[0] - 6, V[1]], T.part - .1, tir > 0 && tir < 1 ? 'frappe' : tir >= 1 ? 'joie' : 'debout', { h: tir >= 1 ? 'content' : '' }); } else entre('adv0', [V[0] + 5, V[1]], T.part, e > T.fin ? 'hanches' : 'debout', { h: 'mechant' });
      L.sort((a, b) => a[0] - b[0]).forEach(l => l[1]()); if (bon && tir > 0) { const q = tir; this.balle(V[0] + (gb[0] - V[0]) * q, V[1] + (gb[1] - V[1]) * q - Math.sin(q * Math.PI) * 10, t * 9); } else this.balle(x, y, e < T.part ? .6 : t * (k < 1 ? 9 : 0) + .6);
    } else {
      // la passe de l'adversaire arrive au bon endroit : y est-on ?
      const de = [B_[0] < this.W / 2 ? this.W + 10 : -10, B_[1] - this.u * 1.2], q = doux(k), va = k < 1; this.met(L, 'moi', x, y + 2, va && k > 0 ? (Math.floor(t * 9) % 2 ? 'course1' : 'course2') : bon && e > T.fin ? 'poing' : !bon && e > T.fin ? 'decu' : 'debout', { h: bon && e > T.fin ? 'content' : '', r: va ? Math.sign(V[0] - ax) * .9 : 0 }); if (!bon) entre('adv0', [B_[0] + 6, B_[1]], T.part, e > T.fin ? 'joie' : 'debout', { h: e > T.fin ? 'content' : 'mechant' });
      L.sort((a, b) => a[0] - b[0]).forEach(l => l[1]()); const tir = bon ? 0 : Math.max(0, Math.min(1, (e - T.va - .1) / (T.fin - T.va))); if (tir > 0 && tir < 1) this.balle(B_[0], B_[1] + (this.H + 10 - B_[1]) * tir, t * 9); else if (tir < 1) this.balle(de[0] + (B_[0] + (bon ? 5 : 0) - de[0]) * q, de[1] + (B_[1] - de[1]) * q, t * (va ? 9 : 0));
    }
    if (e > T.sort && this.fini) { const f = this.fini; this.fini = null; f(); }
  }
}

/* ---------- les actions du meneur de jeu : la même règle que les autres, la bonne réponse décide de tout ---------- */
Object.assign(ACTIONS, {
  tracee: { c: 'att', q: 'vec', pl: 1, ic: 'copain', nom: X => `Passe à ${X.ami}`, nom2: () => 'Passe à tracer', bt: 'Passe !', dit: ['Dans la course !', 'Passe au millimètre !'], perdu: ['Interceptée !', 'La passe est interceptée'] },
  ouverture: { c: 'att', q: 'vec', pl: 1, ic: 'copain', nom: X => `Ouverture pour ${X.ami}`, nom2: () => 'L’ouverture', bt: 'Passe !', dit: ['Quelle ouverture !', 'Il est seul, et il marque !'], perdu: ['Mal visé !', 'L’ouverture est coupée'] },
  profondeur: { c: 'att', q: 'vec', pl: 1, ic: 'copain', nom: X => `${X.ami} part en profondeur`, nom2: () => 'En profondeur', bt: 'Passe !', dit: ['La passe qui tue !', 'Personne ne l’a vue venir !'], perdu: ['Interceptée !', 'La défense a coupé la passe'] },
  couverture: { c: 'def', q: 'vec', pl: 1, ic: 'chaussure', st: 'tac', nom: X => `Coupe la passe ${deQui(X.adv)}`, nom2: () => 'Coupe la passe', bt: 'J’y cours', dit: ['Ballon volé !', 'Tu avais deviné !'] },
  repli: { c: 'def', q: 'vec', pl: 1, ic: 'chaussure', st: 'tac', nom: X => `Replie-toi devant ${X.adv}`, nom2: () => 'Le repli', bt: 'J’y cours', dit: ['Bien placé !', 'Ils ne passent pas !'] },
  marquage: { c: 'def', q: 'vec', pl: 1, ic: 'chaussure', st: 'tac', nom: X => `${X.adv1} se démarque : suis-le`, nom2: () => 'Le marquage', bt: 'J’y cours', dit: ['Il ne t’a pas échappé !', 'Collé à lui !'] }
});
PAS.push('tracee', 'ouverture', 'profondeur'); TAC.push('couverture', 'repli', 'marquage');

/** la même question, quand on défend : on ne part plus du ballon, mais de sa place */
const enDefense = o => { const d = t => typeof t === 'string' ? t.replace('Trace la passe', 'Trace ta course').replace(/depuis le ballon/g, 'depuis ta place').replace(/Depuis le ballon/g, 'Depuis ma place').replace('Je pars du ballon', 'Je pars de ma place').replace('ton doigt sur le ballon', 'ton doigt sur le rond bleu') : t; return { ...o, q: d(o.q), h: d(o.h), x: o.x.map(d), o: d(o.o), err: (x, y) => d((o.err && o.err(x, y)) || pourquoiVec(o.r, [x, y])) }; };
/** la correction dessinée : sa flèche en rouge, la bonne en vert */
const planCorrige = (o, v) => { const a = o.G.A, b = [a[0] + o.r[0], a[1] + o.r[1]], f = v && (v[0] !== o.r[0] || v[1] !== o.r[1]); return { ...o.G, k: 'plan', ...(o.YC ? { Y: o.YC, ouvert: 0 } : {}), P: [...(o.PC || []), ...((o.nom && !(o.G.P || []).some(p => p[0] === b[0] && p[1] === b[1]) ? [...(o.G.P || []), [...b, o.nom]] : o.G.P) || [])], F: [...(o.FC || o.G.F || []), ...(f ? [{ a, b: [a[0] + v[0], a[1] + v[1]], c: COUL_F[4] }] : []), { a, b, c: COUL_F[3] }] }; };

/* ---------- Gégé montre le geste, une seule fois, sans enjeu ---------- */
/** rend une promesse, tenue quand le joueur a réussi sa passe d'essai (ou a passé) */
function essaiPasse(R, ballon) {
  return new Promise(ok => {
    const G = { w: 7, h: 6, A: [1, 1], amis: [[5, 4]] }, o = { t: 'vec', G, r: [4, 3] }, d = document.createElement('div'); d.className = 'pardessus visite essai'; boite.append(d); let P = null, fini = false; const fin = fait => { if (fini) return; fini = true; if (P) P.arrete(); d.remove(); ok(fait === 1); }; d.fin = fin;
    const dit = (t, b) => { d.querySelectorAll('.dit').forEach(x => x.remove()); const p = document.createElement('div'); p.className = 'dit'; p.innerHTML = `<div class="pan">${teteGege()}<div><b>Tonton Gégé</b><p>${t}</p></div></div>${b}`; d.append(typo(p)); }, passer = bouton('Passer', 'nu petit', 'data-non');
    const pose = () => { if (P) P.arrete(); d.meneur = P = new Meneur(d, o, R, true, ballon); P.montre = 1; P.change = () => { const b = $('[data-tir]', d); if (b) b.disabled = !P.v; }; place(); }, place = () => { const b = $('.dit', d); P.pose(70, HJ() - b.offsetHeight - 24); }; d.redim = place;
    dit('Nouveau geste ! Pose ton doigt sur le ballon, et fais-le glisser jusqu’à ton joueur. C’est un essai : ça ne compte pas.', `<div class="rang">${passer}${bouton('Passe !', 'or', 'data-tir disabled')}</div>`); pose();
    d.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b || b.disabled) return; Son.joue('touche'); if ('non' in b.dataset || 'oui' in b.dataset) return fin(1);
      if ('tir' in b.dataset) { b.disabled = true; const bon = P.v[0] === 4 && P.v[1] === 3; await P.joue(bon, 0, { passe: () => Son.joue('passe'), frappe: () => Son.joue('frappe'), bien: () => Son.joue('but'), mal: () => Son.joue('arret') }); if (fini) return; if (bon) dit('Voilà, c’est ça ! La flèche s’accroche toute seule aux carreaux. Tu peux la corriger tant que tu n’as pas validé.', bouton('C’est compris', 'or grand', 'data-oui')); else { dit('Pas tout à fait. La flèche doit arriver aux pieds de ton joueur. Réessaie !', `<div class="rang">${passer}${bouton('Passe !', 'or', 'data-tir disabled')}</div>`); pose(); } }
    });
  });
}
(window.LV = window.LV || []).push(11);
