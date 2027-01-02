/* LUCARNE : bibliothèque de dessin au pixel (tout est dessiné par le code, aucune image importée) */
'use strict';

/** finesse : chaque pixel du jeu est découpé en FIN x FIN pixels, pour des formes plus nettes */
const FIN = 2;

/* ---------- couleurs ---------- */
const _cc = new Map();
/** '#rrggbb' vers entier ABGR prêt pour ImageData */
function K(h) {
  if (typeof h === 'number') return h;
  let v = _cc.get(h);
  if (v === undefined) {
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    _cc.set(h, v);
  }
  return v;
}
function melange(a, b, t) {
  a = K(a); b = K(b); const u = 1 - t;
  return (0xff000000 | (Math.round(((a >> 16) & 255) * u + ((b >> 16) & 255) * t) << 16) | (Math.round(((a >> 8) & 255) * u + ((b >> 8) & 255) * t) << 8) | Math.round((a & 255) * u + (b & 255) * t)) >>> 0;
}
const plusSombre = (c, t = .28) => melange(c, '#141c2b', t);
const plusClair = (c, t = .28) => melange(c, '#fffdf2', t);
const lumi = c => { c = K(c); return ((c & 255) * .3 + ((c >> 8) & 255) * .59 + ((c >> 16) & 255) * .11) / 255; };

/* ---------- hasard reproductible ---------- */
function graine(s) { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/* ---------- tampon de pixels ----------
   w, h : taille en pixels du jeu ; e : finesse. Toutes les coordonnées sont en pixels du jeu (décimales permises). */
class Buf {
  constructor(w, h, e = FIN) { this.w = w | 0; this.h = h | 0; this.e = e; this.W = this.w * e; this.H = this.h * e; this.d = new Uint32Array(this.W * this.H); }
  vide(c = 0) { this.d.fill(c ? K(c) : 0); return this; }
  /** un petit pixel, en coordonnées fines */
  f(X, Y, c) { if (X >= 0 && Y >= 0 && X < this.W && Y < this.H) this.d[Y * this.W + X] = c; }
  /** un pixel du jeu */
  p(x, y, c) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const e = this.e, W = this.W; for (let j = y * e; j < y * e + e; j++) for (let i = x * e; i < x * e + e; i++) this.d[j * W + i] = c; }
  lit(x, y) { const X = Math.floor(x * this.e), Y = Math.floor(y * this.e); return (X >= 0 && Y >= 0 && X < this.W && Y < this.H) ? this.d[Y * this.W + X] : 0; }
  /** pixel du jeu semi-transparent */
  m(x, y, c, a) { const o = this.lit(x | 0, y | 0); if (o) this.p(x, y, melange(o, c, a)); else if (a > .5) this.p(x, y, K(c)); }
  rect(x, y, w, h, c) {
    c = K(c); const e = this.e, X = Math.round(x * e), Y = Math.round(y * e), X0 = Math.max(0, X), X1 = Math.min(this.W, X + Math.round(w * e)), Y1 = Math.min(this.H, Y + Math.round(h * e));
    if (X1 > X0) for (let j = Math.max(0, Y); j < Y1; j++) this.d.fill(c, j * this.W + X0, j * this.W + X1);
    return this;
  }
  cadre(x, y, w, h, c) { this.rect(x, y, w, 1, c); this.rect(x, y + h - 1, w, 1, c); this.rect(x, y, 1, h, c); this.rect(x + w - 1, y, 1, h, c); return this; }
  /** ellipse ; c : couleur ou fonction (a, b) des coordonnées de -1 à 1 */
  ell(cx, cy, rx, ry, c) {
    const f = typeof c === 'function', e = this.e; if (!f) c = K(c);
    const X0 = Math.max(0, Math.floor((cx - rx) * e)), X1 = Math.min(this.W - 1, Math.ceil((cx + rx) * e)), Y1 = Math.min(this.H - 1, Math.ceil((cy + ry) * e));
    for (let Y = Math.max(0, Math.floor((cy - ry) * e)); Y <= Y1; Y++) { const b = ((Y + .5) / e - cy) / ry, b2 = b * b; if (b2 > 1) continue; for (let X = X0; X <= X1; X++) { const a = ((X + .5) / e - cx) / rx; if (a * a + b2 <= 1) { if (f) { const q = c(a, b, X, Y); if (q) this.d[Y * this.W + X] = q; } else this.d[Y * this.W + X] = c; } } }
    return this;
  }
  disc(cx, cy, r, c) { return this.ell(cx, cy, r, r, c); }
  /** trait épais à bouts ronds, de rayon r0 à r1 */
  cap(x0, y0, x1, y1, r0, r1, c) {
    c = K(c); const e = this.e, R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1e-6;
    const X0 = Math.max(0, Math.floor((Math.min(x0, x1) - R) * e)), X1 = Math.min(this.W - 1, Math.ceil((Math.max(x0, x1) + R) * e)), Y1 = Math.min(this.H - 1, Math.ceil((Math.max(y0, y1) + R) * e));
    for (let Y = Math.max(0, Math.floor((Math.min(y0, y1) - R) * e)); Y <= Y1; Y++) for (let X = X0; X <= X1; X++) {
      const px = (X + .5) / e - x0, py = (Y + .5) / e - y0; let t = (px * dx + py * dy) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = px - t * dx, ey = py - t * dy, r = r0 + (r1 - r0) * t; if (ex * ex + ey * ey <= r * r) this.d[Y * this.W + X] = c;
    }
    return this;
  }
  /** segment ; ep : épaisseur en petits pixels (par défaut, un pixel du jeu) */
  seg(x0, y0, x1, y1, c, a = 1, ep = this.e) {
    const e = this.e; let X0 = Math.round(x0 * e), Y0 = Math.round(y0 * e); const X1 = Math.round(x1 * e), Y1 = Math.round(y1 * e), q = K(c), W = this.W;
    const dx = Math.abs(X1 - X0), dy = -Math.abs(Y1 - Y0), sx = X0 < X1 ? 1 : -1, sy = Y0 < Y1 ? 1 : -1, plat = dx > -dy; let er = dx + dy;
    for (let n = 0; n < 8000; n++) {
      for (let i = 0; i < ep; i++) { const X = plat ? X0 : X0 + i, Y = plat ? Y0 + i : Y0; if (X >= 0 && Y >= 0 && X < W && Y < this.H) { const k = Y * W + X; if (a >= 1) this.d[k] = q; else if (this.d[k]) this.d[k] = melange(this.d[k], q, a); else if (a > .5) this.d[k] = q; } }
      if (X0 === X1 && Y0 === Y1) break;
      const e2 = 2 * er; if (e2 >= dy) { er += dy; X0 += sx; } if (e2 <= dx) { er += dx; Y0 += sy; }
    }
    return this;
  }
  /** polygone convexe ou non ; c : couleur ou fonction (x, y, X, Y) */
  poly(pts, c) {
    const f = typeof c === 'function', e = this.e; if (!f) c = K(c);
    let a = 1e9, b = -1e9; for (const p of pts) { a = Math.min(a, p[1]); b = Math.max(b, p[1]); }
    for (let Y = Math.max(0, Math.floor(a * e)); Y <= Math.min(this.H - 1, b * e); Y++) {
      const yy = (Y + .5) / e, xs = [];
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; if ((p[1] <= yy) !== (q[1] <= yy)) xs.push((p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0])) * e); }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let X = Math.max(0, Math.ceil(xs[i] - .5)); X + .5 <= xs[i + 1] && X < this.W; X++) { if (f) { const q = c(X / e, Y / e, X, Y); if (q) this.d[Y * this.W + X] = q; } else this.d[Y * this.W + X] = c; }
    }
    return this;
  }
  /** dessin en lignes de texte : une lettre par couleur, '.' transparent */
  spr(L, pal, x, y, o = {}) {
    const h = L.length, w = L[0].length;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const ch = L[j][i]; if (ch === '.' || ch === ' ' || ch === undefined) continue;
      const c = pal[ch]; if (c === undefined || c === null) continue;
      this.p(x + (o.miroir ? w - 1 - i : i), y + j, K(c));
    }
    return this;
  }
  /** dégradé tramé vertical entre plusieurs couleurs : [[position 0-1, couleur], ...] */
  degrade(x, y, w, h, st) {
    const e = this.e, X0 = Math.max(0, Math.round(x * e)), X1 = Math.min(this.W, Math.round((x + w) * e)), Y0 = Math.round(y * e), n = Math.round(h * e);
    for (let j = 0; j < n; j++) {
      const Y = Y0 + j; if (Y < 0 || Y >= this.H) continue; const t = j / Math.max(1, n - 1); let i = 0; while (i < st.length - 2 && t > st[i + 1][0]) i++;
      const u = (t - st[i][0]) / (st[i + 1][0] - st[i][0]) * 5, k = Math.min(4, Math.floor(u)), v = (u - k) * 16, a = melange(st[i][1], st[i + 1][1], k / 5), b = melange(st[i][1], st[i + 1][1], (k + 1) / 5);
      for (let X = X0; X < X1; X++) this.d[Y * this.W + X] = v > BAYER[(Y & 3) * 4 + (X & 3)] + .5 ? b : a;
    }
    return this;
  }
  /** halo de lumière : tramé, ou fondu dans ce qui est déjà peint */
  halo(cx, cy, r, c, force = 1, fondu = 0) {
    c = K(c); const e = this.e, X1 = Math.min(this.W - 1, Math.ceil((cx + r) * e)), Y1 = Math.min(this.H - 1, Math.ceil((cy + r) * e));
    for (let Y = Math.max(0, Math.floor((cy - r) * e)); Y <= Y1; Y++) for (let X = Math.max(0, Math.floor((cx - r) * e)); X <= X1; X++) {
      const d = Math.hypot((X + .5) / e - cx, (Y + .5) / e - cy) / r; if (d >= 1) continue; const k = Y * this.W + X;
      if (fondu) { if (this.d[k]) this.d[k] = melange(this.d[k], c, Math.min(1, Math.floor((1 - d) * (1 - d) * force * 7 + BAYER[(Y & 3) * 4 + (X & 3)] / 16) / 7)); } else if ((1 - d) * force * 16 > BAYER[(Y & 3) * 4 + (X & 3)] + .5) this.d[k] = c;
    }
    return this;
  }
  /** contour autour de tout ce qui est dessiné, large de n petits pixels */
  contour(c, n = 1) {
    c = K(c); const { W, H, d } = this;
    for (let t = 0; t < n; t++) { const o = d.slice(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (o[i]) continue; if ((x > 0 && o[i - 1]) || (x < W - 1 && o[i + 1]) || (y > 0 && o[i - W]) || (y < H - 1 && o[i + W])) d[i] = c; } }
    return this;
  }
  /** colle un autre tampon de même finesse */
  colle(b, x, y, miroir = false) {
    const X = Math.round(x * this.e), Y = Math.round(y * this.e);
    for (let j = 0; j < b.H; j++) { const yy = Y + j; if (yy < 0 || yy >= this.H) continue; for (let i = 0; i < b.W; i++) { const c = b.d[j * b.W + (miroir ? b.W - 1 - i : i)]; if (c) { const xx = X + i; if (xx >= 0 && xx < this.W) this.d[yy * this.W + xx] = c; } } }
    return this;
  }
  /** découpe un morceau */
  coupe(x, y, w, h) { const b = new Buf(w, h, this.e), X = Math.round(x * this.e), Y = Math.round(y * this.e); for (let j = 0; j < b.H; j++) for (let i = 0; i < b.W; i++) { const xx = X + i, yy = Y + j; if (xx >= 0 && yy >= 0 && xx < this.W && yy < this.H) b.d[j * b.W + i] = this.d[yy * this.W + xx]; } return b; }
  copie() { const b = new Buf(this.w, this.h, this.e); b.d.set(this.d); return b; }
  /** toile HTML ; sa taille en pixels du jeu est rangée dans lw et lh */
  toile(t) {
    const c = t || document.createElement('canvas'); if (c.width !== this.W || c.height !== this.H) { c.width = this.W; c.height = this.H; }
    c.lw = this.w; c.lh = this.h; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(this.d.buffer), this.W, this.H), 0, 0); return c;
  }
}

/* ---------- chiffres et lettres 3x5 ---------- */
const CH35 = { 0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '011', '001', '111'], 4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '010', '010', '010'], 8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111'] };
/* chiffres de maillot, 7 x 10 */
const CHM = { 0: ['.#####.', '#######', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '#######', '.#####.'], 1: ['..###..', '.####..', '#####..', '..###..', '..###..', '..###..', '..###..', '..###..', '#######', '#######'], 2: ['.#####.', '#######', '##...##', '.....##', '...####', '.#####.', '####...', '###....', '#######', '#######'], 3: ['######.', '#######', '.....##', '.....##', '..####.', '..#####', '.....##', '.....##', '#######', '######.'], 4: ['...###.', '..####.', '.##.##.', '##..##.', '##..##.', '#######', '#######', '....##.', '....##.', '....##.'], 5: ['#######', '#######', '##.....', '######.', '#######', '.....##', '.....##', '##...##', '#######', '.#####.'], 6: ['.#####.', '#######', '##.....', '##.....', '######.', '#######', '##...##', '##...##', '#######', '.#####.'], 7: ['#######', '#######', '.....##', '....##.', '....##.', '...##..', '...##..', '..##...', '..##...', '..##...'], 8: ['.#####.', '#######', '##...##', '##...##', '.#####.', '#######', '##...##', '##...##', '#######', '.#####.'], 9: ['.#####.', '#######', '##...##', '##...##', '#######', '.######', '.....##', '.....##', '#######', '.#####.'] };
function chiffres(B, n, cx, y, c, T = CH35, e = 1) {
  const s = String(n), w = T[1][0].length * e, tot = s.length * (w + e) - e; let x = cx - tot / 2; x = Math.round(x * B.e) / B.e;
  for (const k of s) { T[k].forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] === '1' || l[i] === '#') B.rect(x + i * e, y + j * e, e, e, c); }); x += w + e; }
}

/* lettres 5 x 7, pour les noms sur les maillots */
const L57 = Object.fromEntries(Object.entries({ 'A': '01110 10001 10001 11111 10001 10001 10001', 'B': '11110 10001 10001 11110 10001 10001 11110', 'C': '01111 10000 10000 10000 10000 10000 01111', 'D': '11110 10001 10001 10001 10001 10001 11110', 'E': '11111 10000 10000 11110 10000 10000 11111', 'F': '11111 10000 10000 11110 10000 10000 10000', 'G': '01111 10000 10000 10011 10001 10001 01111', 'H': '10001 10001 10001 11111 10001 10001 10001', 'I': '111 010 010 010 010 010 111', 'J': '00111 00010 00010 00010 00010 10010 01100', 'K': '10001 10010 10100 11000 10100 10010 10001', 'L': '10000 10000 10000 10000 10000 10000 11111', 'M': '10001 11011 10101 10101 10001 10001 10001', 'N': '10001 11001 11001 10101 10011 10011 10001', 'O': '01110 10001 10001 10001 10001 10001 01110', 'P': '11110 10001 10001 11110 10000 10000 10000', 'Q': '01110 10001 10001 10001 10101 10010 01101', 'R': '11110 10001 10001 11110 10100 10010 10001', 'S': '01111 10000 10000 01110 00001 00001 11110', 'T': '11111 00100 00100 00100 00100 00100 00100', 'U': '10001 10001 10001 10001 10001 10001 01110', 'V': '10001 10001 10001 10001 01010 01010 00100', 'W': '10001 10001 10001 10101 10101 11011 10001', 'X': '10001 10001 01010 00100 01010 10001 10001', 'Y': '10001 10001 01010 00100 00100 00100 00100', 'Z': '11111 00001 00010 00100 01000 10000 11111', ' ': '000 000 000 000 000 000 000', '.': '0 0 0 0 0 0 1', '-': '000 000 000 111 000 000 000', '0': '01110 10001 10011 10101 11001 10001 01110', '1': '00100 01100 00100 00100 00100 00100 01110', '2': '01110 10001 00001 00110 01000 10000 11111', '3': '11110 00001 00001 01110 00001 00001 11110', '4': '00010 00110 01010 10010 11111 00010 00010', '5': '11111 10000 11110 00001 00001 10001 01110', '6': '01110 10000 10000 11110 10001 10001 01110', '7': '11111 00001 00010 00100 01000 01000 01000', '8': '01110 10001 10001 01110 10001 10001 01110', '9': '01110 10001 10001 01111 00001 00001 01110' }).map(([k, v]) => [k, v.split(' ')]));
const L57P = { ...L57, '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'], '<': ['00001', '00010', '00100', '01000', '00100', '00010', '00001'], '>': ['10000', '01000', '00100', '00010', '00100', '01000', '10000'], '?': ['01110', '10001', '00001', '00110', '00100', '00000', '00100'], '!': ['1', '1', '1', '1', '1', '0', '1'], '=': ['0000', '0000', '1111', '0000', '1111', '0000', '0000'], 'x': ['00000', '00000', '10001', '01010', '00100', '01010', '10001'] };
/** largeur d'un mot dans une police donnée, puis écriture en petits pixels (c : taille d'un point) */
const largeurEn = (m, P) => [...m].reduce((s, k) => s + (P[k] || P[' '])[0].length + 1, -1);
function ecrisFin(B, m, X, Y, c, col, P, seul) { col = K(col); for (const k of m) { const G = P[k] || P[' ']; G.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] === '1') for (let a = 0; a < c; a++) for (let b = 0; b < c; b++) { const x = X + i * c + a, y = Y + j * c + b; if (!seul || (x >= 0 && y >= 0 && x < B.W && y < B.H && B.d[y * B.W + x])) B.f(x, y, col); } }); X += (G[0].length + 1) * c; } }
(window.LV = window.LV || []).push(12);
