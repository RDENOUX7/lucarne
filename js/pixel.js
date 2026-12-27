/* LUCARNE : bibliothèque de dessin au pixel (tout est dessiné par le code, aucune image importée) */
'use strict';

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
  a = K(a); b = K(b);
  const f = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (0xff000000 | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0;
}
const plusSombre = (c, t = .28) => melange(c, '#141c2b', t);
const plusClair = (c, t = .28) => melange(c, '#fffdf2', t);
const lumi = c => { c = K(c); return ((c & 255) * .3 + ((c >> 8) & 255) * .59 + ((c >> 16) & 255) * .11) / 255; };

/* ---------- hasard reproductible ---------- */
function graine(s) { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/* ---------- tampon de pixels ---------- */
class Buf {
  constructor(w, h) { this.w = w | 0; this.h = h | 0; this.d = new Uint32Array(this.w * this.h); }
  vide(c = 0) { this.d.fill(c ? K(c) : 0); return this; }
  p(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  lit(x, y) { x |= 0; y |= 0; return (x >= 0 && y >= 0 && x < this.w && y < this.h) ? this.d[y * this.w + x] : 0; }
  /** pixel semi-transparent */
  m(x, y, c, a) { const o = this.lit(x, y); if (o) this.p(x, y, melange(o, c, a)); else if (a > .5) this.p(x, y, K(c)); }
  rect(x, y, w, h, c) {
    c = K(c); x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    const x1 = Math.min(this.w, x + w), y1 = Math.min(this.h, y + h);
    for (let j = Math.max(0, y); j < y1; j++) this.d.fill(c, j * this.w + Math.max(0, x), j * this.w + Math.max(Math.max(0, x), x1));
    return this;
  }
  cadre(x, y, w, h, c) { this.rect(x, y, w, 1, c); this.rect(x, y + h - 1, w, 1, c); this.rect(x, y, 1, h, c); this.rect(x + w - 1, y, 1, h, c); return this; }
  ell(cx, cy, rx, ry, c) {
    const f = typeof c === 'function'; if (!f) c = K(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const a = (x + .5 - cx) / rx, b = (y + .5 - cy) / ry;
      if (a * a + b * b <= 1) { if (f) { const q = c(x, y, a, b); if (q) this.p(x, y, q); } else this.p(x, y, c); }
    }
    return this;
  }
  disc(cx, cy, r, c) { return this.ell(cx, cy, r, r, c); }
  /** trait épais à bouts ronds, de rayon r0 à r1 */
  cap(x0, y0, x1, y1, r0, r1, c) {
    const f = typeof c === 'function'; if (!f) c = K(c);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1e-6;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
      const px = x + .5 - x0, py = y + .5 - y0; let t = (px * dx + py * dy) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = px - t * dx, ey = py - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) { if (f) { const q = c(x, y, t, (ex * dy - ey * dx) / Math.sqrt(l2)); if (q) this.p(x, y, q); } else this.p(x, y, c); }
    }
    return this;
  }
  /** segment fin, un pixel */
  seg(x0, y0, x1, y1, c, a = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; const q = K(c);
    for (let n = 0; n < 2000; n++) {
      if (a >= 1) this.p(x0, y0, q); else this.m(x0, y0, c, a);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; }
    }
    return this;
  }
  /** polygone convexe ou non ; c : couleur ou fonction(x,y) */
  poly(pts, c) {
    const f = typeof c === 'function'; if (!f) c = K(c);
    let a = 1e9, b = -1e9; for (const p of pts) { a = Math.min(a, p[1]); b = Math.max(b, p[1]); }
    for (let y = Math.floor(a); y <= b; y++) {
      const yy = y + .5, xs = [];
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; if ((p[1] <= yy) !== (q[1] <= yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - .5); x + .5 <= xs[i + 1]; x++) { if (f) { const q = c(x, y); if (q) this.p(x, y, q); } else this.p(x, y, c); }
    }
    return this;
  }
  /** dessin en lignes de texte : une lettre par couleur, '.' transparent */
  spr(L, pal, x, y, o = {}) {
    const h = L.length, w = L[0].length;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const ch = L[j][i]; if (ch === '.' || ch === ' ' || ch === undefined) continue;
      const c = pal[ch]; if (c === undefined || c === null) continue;
      let u = o.miroir ? w - 1 - i : i, v = j;
      if (o.rot === 1) { const t = u; u = h - 1 - v; v = t; } else if (o.rot === -1) { const t = u; u = v; v = w - 1 - t; }
      this.p(x + u, y + v, K(c));
    }
    return this;
  }
  /** dégradé tramé vertical entre plusieurs couleurs : [[position 0-1, couleur], ...] */
  degrade(x, y, w, h, st, pas = 1) {
    for (let j = 0; j < h; j++) {
      const t = (j - (j % pas)) / Math.max(1, h - 1); let i = 0; while (i < st.length - 2 && t > st[i + 1][0]) i++;
      const u = (t - st[i][0]) / (st[i + 1][0] - st[i][0]), a = K(st[i][1]), b = K(st[i + 1][1]);
      for (let k = 0; k < w; k++) this.p(x + k, y + j, u * 16 > BAYER[((y + j) & 3) * 4 + ((x + k) & 3)] + .5 ? b : a);
    }
    return this;
  }
  /** halo tramé */
  halo(cx, cy, r, c, force = 1) {
    c = K(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const d = Math.hypot(x + .5 - cx, y + .5 - cy) / r; if (d < 1 && (1 - d) * force * 16 > BAYER[(y & 3) * 4 + (x & 3)] + .5) this.p(x, y, c);
    }
    return this;
  }
  /** contour d'un pixel autour de tout ce qui est dessiné */
  contour(c, diag = false) {
    c = K(c); const { w, h, d } = this, o = d.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (o[i]) continue;
      if ((x > 0 && o[i - 1]) || (x < w - 1 && o[i + 1]) || (y > 0 && o[i - w]) || (y < h - 1 && o[i + w]) ||
        (diag && ((x > 0 && y > 0 && o[i - w - 1]) || (x < w - 1 && y > 0 && o[i - w + 1]) || (x > 0 && y < h - 1 && o[i + w - 1]) || (x < w - 1 && y < h - 1 && o[i + w + 1])))) d[i] = c;
    }
    return this;
  }
  /** colle un autre tampon */
  colle(b, x, y, miroir = false) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < b.h; j++) { const yy = y + j; if (yy < 0 || yy >= this.h) continue; for (let i = 0; i < b.w; i++) { const c = b.d[j * b.w + (miroir ? b.w - 1 - i : i)]; if (c) { const xx = x + i; if (xx >= 0 && xx < this.w) this.d[yy * this.w + xx] = c; } } }
    return this;
  }
  copie() { const b = new Buf(this.w, this.h); b.d.set(this.d); return b; }
  /** toile HTML prête à être dessinée */
  toile(t) {
    const c = t || document.createElement('canvas'); if (c.width !== this.w || c.height !== this.h) { c.width = this.w; c.height = this.h; }
    const g = c.getContext('2d'); const im = new ImageData(new Uint8ClampedArray(this.d.buffer), this.w, this.h); g.putImageData(im, 0, 0); return c;
  }
}

/* ---------- chiffres et lettres 3x5 ---------- */
const CH35 = { 0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '011', '001', '111'], 4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '010', '010', '010'], 8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111'] };
const CH46 = { 0: ['0110', '1001', '1001', '1001', '1001', '0110'], 1: ['0010', '0110', '0010', '0010', '0010', '0111'], 2: ['1110', '0001', '0001', '0110', '1000', '1111'], 3: ['1110', '0001', '0110', '0001', '0001', '1110'], 4: ['1001', '1001', '1111', '0001', '0001', '0001'], 5: ['1111', '1000', '1110', '0001', '0001', '1110'], 6: ['0110', '1000', '1110', '1001', '1001', '0110'], 7: ['1111', '0001', '0010', '0010', '0100', '0100'], 8: ['0110', '1001', '0110', '1001', '1001', '0110'], 9: ['0110', '1001', '1001', '0111', '0001', '0110'] };
function chiffres(B, n, cx, y, c, T = CH35, e = 1) {
  const s = String(n), w = T[1][0].length * e, tot = s.length * (w + e) - e; let x = Math.round(cx - tot / 2);
  for (const k of s) { T[k].forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] === '1') B.rect(x + i * e, y + j * e, e, e, c); }); x += w + e; }
}
