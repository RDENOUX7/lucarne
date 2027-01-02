/* LUCARNE, saison 2 : le stade de la finale de Chartres, la nuit où la cathédrale s'illumine ; les lignes effacées ; le plan du terrain et le carnet d'enquête.
   Tout est dessiné ici ; stades.js et cinema.js s'en servent. */
'use strict';

const VITRAIL = ['#3f5cff', '#ff4fb4', '#ffc23e', '#2fd6c6', '#8a4fff', '#4fd66a'];
/** la cathédrale éclairée par un spectacle de lumières : des couleurs de vitrail qui partent de la grande rose */
function cathedraleLumieres(k) {
  const C = new Buf(Math.ceil(78 * k) + 6, Math.ceil(74 * k) + 4), x = Math.round(18 * k) + 2, y = C.h - 1; cathedrale(C, x, y, k); const e = C.e, cx = x * e, cy = (y - 23 * k) * e;
  for (let j = 0; j < C.H; j++) for (let i = 0; i < C.W; i++) { const q = j * C.W + i, c = C.d[q]; if (!c) continue; const dx = (i - cx) / e / k, dy = (j - cy) / e / k, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), n = Math.floor((a / Math.PI * 6 + 12 + (Math.floor(d / 7) % 2) * .5)) + Math.floor(d / 7), bord = Math.abs(d % 7 - .2) < .36 || Math.abs(((a / Math.PI * 6 + 12 + (Math.floor(d / 7) % 2) * .5) % 1) - .5) > .5 - .5 / Math.max(2, d); C.d[q] = melange(melange(c, '#1c1a4c', .3), bord ? '#1a1448' : VITRAIL[((n % 6) + 6) % 6], bord ? .35 : .46); }
  C.disc(x, y - 23 * k, 4.4 * k, '#1a1448'); for (let r = 3; r > 0; r--) for (let i = 0; i < 12; i++) { const a = i * .5236 + r * .26; C.disc(x + Math.cos(a) * r * 1.25 * k, y - 23 * k + Math.sin(a) * r * 1.25 * k, .62 * k, VITRAIL[(i + r) % 6]); } C.disc(x, y - 23 * k, .8 * k, '#fff6d0'); // la rose, comme un vrai vitrail
  return { C, x, y };
}
/** le stade de Chartres ; rend les tribunes */
function peintChartres(B, W, yb, g, kit) {
  B.degrade(0, 0, W, yb, [[0, '#0b0f36'], [.45, '#1c2160'], [.78, '#4a3a86'], [1, '#8a5a96']]); for (let i = 0; i < 120; i++) { const q = g(); B.rect(g() * W, g() * (yb - 50), q > .94 ? 1 : .5, q > .94 ? 1 : .5, q < .4 ? '#fff6cf' : '#9fb0f0'); }
  const y0 = yb - 27, k = Math.max(.95, Math.min(1.75, (yb - 44) / 80)), { C, x, y } = cathedraleLumieres(k), X = Math.round(W * .5 - 21 * k);
  for (const [a, c] of [[-.34, '#5a7aff'], [-.16, '#ff6ac0'], [.12, '#ffd06a'], [.3, '#4fe0d0']]) for (let j = 0; j < yb - 30; j++) { const t = j / (yb - 30), l = 3 + t * 15, xm = W * .5 + Math.tan(a * 1.5) * j; for (let q = -l; q < l; q += .5) { const o = B.lit(xm + q, y0 - j); if (o) B.rect(xm + q, y0 - j, .5, 1, melange(o, c, .17 * (1 - t) * (1 - Math.abs(q) / l))); } } // les faisceaux de lumière
  B.halo(W * .5, y0 - 34 * k, 78 * k, '#a08aff', .55, 1);
  for (let i = 0; i < 15; i++) { const xm = W * (i + .2 + g() * .5) / 15 - 4, w = 9 + g() * 7, h = 9 + g() * 10, c = ['#4a4684', '#5a4a80', '#3f4a84'][i % 3]; B.rect(xm, y0 - h, w, h + 2, c); B.rect(xm + w - 2, y0 - h, 2, h + 2, plusSombre(c, .2)); B.poly([[xm - 1.4, y0 - h], [xm + w / 2, y0 - h - w * .6], [xm + w + 1.4, y0 - h]], i % 2 ? '#2f2a5c' : '#3a2f62'); for (let a = 1.8; a < w - 2.4; a += 3.6) for (const b of [.78, .38]) if (g() < .62) B.rect(xm + a, y0 - h * b, 1.6, 2, g() < .8 ? '#ffd98a' : '#8fe8ff'); } // la vieille ville
  B.colle(C, X - x, y0 + 1 - y); for (let i = 0; i < 9; i++) { const xm = W * .5 - 46 * k + i * 11.5 * k + g() * 3, h = 6 + g() * 5; B.rect(xm, y0 - h, 8, h + 2, '#3a3568'); B.poly([[xm - 1, y0 - h], [xm + 4, y0 - h - 5], [xm + 9, y0 - h]], '#262250'); if (g() < .8) B.rect(xm + 3, y0 - h + 2.4, 1.6, 2, '#ffd98a'); } // les maisons au pied de la façade
  { const h = 11; B.degrade(0, y0, W, h, [[0, '#3f4a94'], [1, '#1a1c50']]); const q = graine(23); for (let i = 0; i < 190; i++) { const yy = y0 + .5 + q() * (h - 1), xx = q() * W, pr = Math.abs(xx - W * .5) < 60 * k; B.rect(xx, yy, 2 + q() * 6, .5, pr ? VITRAIL[Math.floor(q() * 6)] : q() < .5 ? '#6a74c0' : '#ffd98a'); } } // l'Eure et ses reflets
  for (const xm of [W * .13, W * .87]) { B.rect(xm - 17, y0 + 1, 34, 3, '#8a82b4'); B.rect(xm - 17, y0 + .4, 34, .8, '#c9c0e8'); for (const d of [-9, 9]) { B.rect(xm + d - 7.4, y0 + 3, 14.8, 7.5, '#7a72a6'); for (let q = -5; q < 5; q += .5) B.rect(xm + d + q, y0 + 10.6 - Math.sqrt(25 - q * q) * 1.1, .5, Math.sqrt(25 - q * q) * 1.1, '#20235a'); } } // deux petits ponts de pierre
  const ht = 17; B.rect(0, yb - ht, W, ht + 1, '#6c6290'); B.rect(0, yb - ht, W, 1, '#b8aee0');
  return [{ x0: 0, x1: W, y0: yb - ht + 1, rangs: 3, o: { plein: .93, allee: 48, marche: '#b8aee0', tenues: ['#3f5cff', '#fffdf2', '#ffc23e', '#ff4fb4', '#2fd6c6', kit.c1, kit.c2, '#fffdf2', '#8a4fff'], gradin: ['#5a5080', '#665c8e'], fonce: .2, nuit: '#1a1a4c', tel: 1 } }];
}
/** devant la tribune : deux lampadaires, et deux grandes bannières avec une flèche */
function devantChartres(b, W, yb) {
  for (const x of [10, W - 11]) { const h = 62, y = yb + 1, d = x < W / 2 ? 1 : -1; b.rect(x - 1.4, y - h, 3, h, '#2a2858'); b.rect(x - 1.4, y - h, .8, h, '#7a78b4'); b.rect(x - 4, y - 4, 8.4, 5, '#2a2858'); b.rect(x - 4, y - 4, 8.4, 1, '#7a78b4'); b.halo(x, y - h - 4, 24, '#ffd98a', .95, 1); b.disc(x + .2, y - h - 4, 3.6, '#2a2858'); b.disc(x + .2, y - h - 4, 2.7, '#fff3c4'); const X = d > 0 ? x + 2.4 : x - 15.4; b.rect(d > 0 ? x : x - 16, y - h + 8, 17, 1.4, '#2a2858'); b.rect(X, y - h + 9, 13, 25, '#24348c'); b.rect(X, y - h + 9, 13, 1.6, '#ffc23e'); b.poly([[X, y - h + 34], [X + 6.5, y - h + 30], [X + 13, y - h + 34], [X + 13, y - h + 33], [X + 13, y - h + 38], [X + 6.5, y - h + 34], [X, y - h + 38]], '#24348c'); b.cap(X + 3.4, y - h + 28, X + 8.4, y - h + 18.6, 1, 1, '#fffdf2'); b.poly([[X + 10.4, y - h + 14.6], [X + 10.6, y - h + 21.4], [X + 5, y - h + 17.6]], '#fffdf2'); }
}
/** les lignes du terrain dans une scène de l'histoire. etat : 'nu' (effacées), 'trop' (une ligne de plus), ou rien */
function lignesSol(B, W, yg, etat, cr) {
  const cx = W / 2, T = (x0, y0, x1, y1, c, ep = 3) => B.seg(x0, y0, x1, y1, c, 1, ep), g = graine(41);
  if (etat === 'nu') { for (const y of [yg, yg + 24]) for (let i = 0; i < W * .5; i++) { const x = g() * W, o = B.lit(x, y + 1); if (o) B.rect(x, y + g() * 2, 2, .5, melange(o, '#fffdf2', .16)); } return; } // il n'en reste que quelques traces
  T(cx - 64, yg + 1, cx - 92, yg + 42, cr); T(cx + 64, yg + 1, cx + 92, yg + 42, cr); T(cx - 92, yg + 42, cx + 92, yg + 42, cr); for (let a = .25; a < 2.9; a += .012) B.rect(cx + Math.cos(a) * 30, yg + 43 + Math.sin(a) * 9, 1.2, 1.2, cr); // la surface et son arc de cercle
  if (etat === 'trop') { const P = [[cx - W * .42, yg + 92], [cx + W * .56, yg + 6]]; for (const [ep, c] of [[11, '#ff9ad0'], [7, '#ffffff']]) B.seg(...P[0], ...P[1], c, 1, ep); for (let i = 0; i < 40; i++) { const u = g(), x = P[0][0] + (P[1][0] - P[0][0]) * u, y = P[0][1] + (P[1][1] - P[0][1]) * u; B.rect(x + (g() - .5) * 7, y + (g() - .5) * 7, 1, 1, '#ffe0f2'); } }
}
/** le plan du terrain de Michel Chasles, vu d'en haut, à l'encre sur un vieux papier */
function peintPlanTerrain() {
  const B = new Buf(150, 104), e = '#3a2f4a', g = graine(3); B.rect(0, 0, 150, 104, '#efe2c0'); for (let i = 0; i < 260; i++) B.rect(g() * 150, g() * 104, 1 + g() * 2, .5, g() < .5 ? '#e2d2a8' : '#f8eed4'); const x0 = 12, y0 = 10, w = 126, h = 84, R = (x, y, a, b) => { B.rect(x, y, a, 1, e); B.rect(x, y + b - 1, a, 1, e); B.rect(x, y, 1, b, e); B.rect(x + a - 1, y, 1, b, e); };
  B.rect(x0, y0, w, h, '#d9dca8'); for (let i = 0; i < 6; i++) if (i % 2) B.rect(x0 + i * 21, y0, 21, h, '#ced39a'); R(x0, y0, w, h); B.rect(x0 + w / 2 - .5, y0, 1, h, e); for (let a = 0; a < 6.283; a += .02) B.rect(x0 + w / 2 + Math.cos(a) * 13, y0 + h / 2 + Math.sin(a) * 13, 1, 1, e); B.disc(x0 + w / 2, y0 + h / 2, 1.2, e);
  for (const d of [0, 1]) { const X = v => d ? x0 + w - v : x0 + v; R(d ? X(22) : X(0), y0 + h / 2 - 25, 22, 50); R(d ? X(8) : X(0), y0 + h / 2 - 12, 8, 24); B.disc(X(15), y0 + h / 2, 1, e); R(d ? X(0) - 1 : X(-4), y0 + h / 2 - 6, 5, 12); for (let a = -.9; a <= .9; a += .03) B.rect(X(15 + Math.cos(a) * 12), y0 + h / 2 + Math.sin(a) * 12, 1, 1, Math.cos(a) * 12 > 7 ? e : 0 || '#d9dca8'); } B.contour(ENCRE, 2); return B;
}
/** la France, en longitudes et latitudes, pour le carnet d'enquête */
const COTE_FR = [[2.4, 51.05], [1.7, 50.9], [1.55, 50.2], [.2, 49.6], [-.2, 49.3], [-1.2, 49.6], [-1.9, 49.7], [-1.5, 48.65], [-2.9, 48.8], [-4.7, 48.5], [-4.4, 48.1], [-4.6, 47.95], [-3, 47.55], [-2.1, 47.2], [-1.8, 46.5], [-1.1, 46], [-1.15, 44.9], [-1.7, 43.35], [-.3, 42.8], [1.6, 42.45], [3.1, 42.45], [3.1, 43.1], [4.1, 43.5], [5.3, 43.3], [6.3, 43.1], [7.5, 43.8], [6.9, 44.4], [7, 45.4], [6.8, 46.3], [6.1, 46.3], [7.1, 47.4], [7.6, 47.7], [8.1, 49], [6.3, 49.5], [4.9, 50.1], [4.1, 50.1], [3.1, 50.7]], CORSE = [[9.4, 43], [9.5, 42.1], [9.2, 41.4], [8.7, 41.8], [8.6, 42.5]];
/** la carte du carnet ; n : combien de lignes ont été trouvées */
function peintCarnet(n) {
  const W = 150, H = 112, B = new Buf(W, H), k = 10.6, X = l => 46 + (l + 1) * k * .7, Y = l => 6 + (51.2 - l) * k, P = L => L.map(([a, b]) => [X(a), Y(b)]), g = graine(9);
  B.rect(0, 0, W, H, '#b9dbe8'); for (let i = 0; i < 90; i++) B.rect(g() * W, g() * H, 3 + g() * 5, .5, '#d3ebf3'); B.poly([[X(-1.7), Y(43.35)], [X(3.1), Y(42.45)], [X(3.3), H], [X(-9), H], [X(-9), Y(43.4)]], '#e6dcc0'); B.poly([[X(2.4), Y(51.05)], [X(3.1), Y(50.7)], [X(6.3), Y(49.5)], [X(8.1), Y(49)], [X(7.6), Y(47.7)], [X(6.1), Y(46.3)], [X(7), Y(45.4)], [X(7.5), Y(43.8)], [X(9), Y(44.3)], [W, Y(43.6)], [W, 0], [X(2.6), 0]], '#e6dcc0');
  B.poly(P(COTE_FR).map(([a, b]) => [a + 1, b + 1.4]), '#8a7a54'); B.poly(P(COTE_FR), '#fbf3dc'); B.poly(P(CORSE), '#fbf3dc'); for (let i = 0; i < 130; i++) { const x = g() * W, y = g() * H; if (B.lit(x, y) === K('#fbf3dc')) B.rect(x, y, 1 + g() * 2, .5, '#efe2bf'); }
  const A = [X(1.49), Y(48.45)], H_ = [X(.7), Y(46.97)], e = '#c2263a'; if (n > 1) { const v = [.64, .768]; for (let d = 5; H_[1] + v[1] * (d + 3.6) < H - 1; d += 6) B.seg(H_[0] + v[0] * d, H_[1] + v[1] * d, H_[0] + v[0] * (d + 3.6), H_[1] + v[1] * (d + 3.6), e, 1, 3); B.disc(H_[0], H_[1], 2.8, ENCRE); B.disc(H_[0], H_[1], 1.9, '#3fd0b0'); const t = 'LA HAYE', w = largeurMot(t); B.rect(H_[0] - w - 7, H_[1] - 4, w + 3, 7.6, '#fffdf2'); mot(B, t, H_[0] - w - 5, H_[1] - 2.6, ENCRE); } if (n) { const v = [.64, .768]; for (let d = 5; A[1] + v[1] * (d + 3.6) < H - 1; d += 6) B.seg(A[0] + v[0] * d, A[1] + v[1] * d, A[0] + v[0] * (d + 3.6), A[1] + v[1] * (d + 3.6), e, 1, 3); /* la ligne sort de la carte : on ne sait pas où elle s'arrête */ const q = [A[0] + v[0] * 20 + 9, A[1] + v[1] * 20 - 9]; ecrisFin(B, '?', Math.round(q[0] * B.e), Math.round(q[1] * B.e), B.e * 2, e, { ...CH35, '?': ['111', '001', '011', '000', '010'] }); }
  B.disc(A[0], A[1], 2.8, ENCRE); B.disc(A[0], A[1], 1.9, '#ffc23e'); { const t = 'CHARTRES', w = largeurMot(t); B.rect(A[0] - w - 7, A[1] - 4, w + 3, 7.6, '#fffdf2'); mot(B, t, A[0] - w - 5, A[1] - 2.6, ENCRE); }
  B.contour(ENCRE, 2); return B;
}
(window.LV = window.LV || []).push(12);
