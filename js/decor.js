/* LUCARNE : le logo et les décors des menus */
'use strict';

const LOGO = {
  L: [20, [[0, 0], [7, 0], [7, 23], [20, 23], [20, 30], [0, 30]]],
  U: [22, [[0, 0], [7, 0], [7, 21], [9, 23], [13, 23], [15, 21], [15, 0], [22, 0], [22, 25], [17, 30], [5, 30], [0, 25]]],
  C: [22, [[5, 0], [17, 0], [22, 5], [22, 11], [15, 11], [15, 9], [13, 7], [9, 7], [7, 9], [7, 21], [9, 23], [13, 23], [15, 21], [15, 19], [22, 19], [22, 25], [17, 30], [5, 30], [0, 25], [0, 5]]],
  A: [22, [[5, 0], [17, 0], [22, 5], [22, 30], [15, 30], [15, 21], [7, 21], [7, 30], [0, 30], [0, 5]], [[7, 9], [9, 7], [13, 7], [15, 9], [15, 15], [7, 15]]],
  R: [23, [[0, 0], [17, 0], [22, 5], [22, 14], [18, 18], [23, 30], [15, 30], [11, 20], [7, 20], [7, 30], [0, 30]], [[7, 7], [13, 7], [15, 9], [15, 12], [13, 14], [7, 14]]],
  N: [22, [[0, 0], [7, 0], [15, 16], [15, 0], [22, 0], [22, 30], [15, 30], [7, 14], [7, 30], [0, 30]]],
  E: [20, [[0, 0], [20, 0], [20, 7], [7, 7], [7, 12], [17, 12], [17, 18], [7, 18], [7, 23], [20, 23], [20, 30], [0, 30]]]
};
/** le logo : le mot sous la barre, le ballon dans la lucarne. e : échelle (1 = 178 pixels de large) */
function peintLogo(e = 1, ballon = true) {
  const mots = 'LUCARNE', ec = 2 * e, tot = [...mots].reduce((s, l) => s + LOGO[l][0] * e + ec, 0) - ec, W = Math.ceil(tot + 24 * e), H = Math.ceil(58 * e), M = new Buf(W, H), B = new Buf(W, H), inc = .1;
  let x = 6 * e; const y0 = 15 * e, V = p => [x + p[0] * e + (30 - p[1]) * e * inc, y0 + p[1] * e];
  for (const l of mots) { const [w, ext, trou] = LOGO[l]; M.poly(ext.map(V), '#ffffff'); if (trou) M.poly(trou.map(V), () => 0x01000000); x += w * e + ec; }
  for (let i = 0; i < M.d.length; i++) if (M.d[i] === 0x01000000) M.d[i] = 0;
  // filet derrière les lettres
  const xp = Math.round(W - 8 * e), yb = Math.round(5 * e), ep = Math.max(2, Math.round(4 * e));
  for (let i = 4 * e; i < W - 8 * e; i += 7 * e) B.seg(i, yb + ep, i, H - 4 * e, '#fffdf2', .3); for (let j = yb + 7 * e; j < H - 3 * e; j += 7 * e) B.seg(3 * e, j, xp, j, '#fffdf2', .3); for (let i = 0; i < B.d.length; i++) if (B.d[i]) B.d[i] = (B.d[i] & 0xffffff) | 0x60000000;
  // lettres : ombre portée, contour, deux tons
  const L = new Buf(W, H), prof = Math.max(2, Math.round(3 * e)), ct = Math.max(1, Math.round(e)); const dans = (a, b) => a >= 0 && b >= 0 && a < W && b < H && M.d[b * W + a];
  for (let y = 0; y < H; y++) for (let a = 0; a < W; a++) if (dans(a, y)) for (let k = 0; k <= prof; k++) for (let i = -ct; i <= ct; i++) for (let j = -ct; j <= ct; j++) L.p(a + i, y + j + k, K(ENCRE));
  for (let y = 0; y < H; y++) for (let a = 0; a < W; a++) if (dans(a, y)) { const v = (y - y0) / (30 * e); let c = v < .5 ? '#fffdf2' : '#ffd23e'; if (!dans(a, y - 1)) c = v < .5 ? '#ffffff' : '#ffeaa0'; else if (!dans(a, y + 1) || !dans(a + 1, y)) c = v < .5 ? '#c9dbe6' : '#e39a22'; else if (v >= .5 && v < .5 + 1.2 / (30 * e)) c = '#fff3bf'; L.p(a, y, K(c)); }
  // la barre et le poteau
  const bois = (a, b, w, h) => { L.rect(a - ct, b - ct, w + 2 * ct, h + 2 * ct, ENCRE); }, plein = (a, b, w, h, s) => { L.rect(a, b, w, h, '#fffef6'); if (s) L.rect(a, b + h - Math.max(1, Math.round(e)), w, Math.max(1, Math.round(e)), '#c3ccd0'); else L.rect(a + w - Math.max(1, Math.round(e)), b, Math.max(1, Math.round(e)), h, '#c3ccd0'); };
  bois(2 * e, yb, xp - 2 * e + ep, ep); bois(xp, yb, ep, H - yb - 3 * e); plein(2 * e, yb, xp - 2 * e + ep, ep, 1); plein(xp, yb, ep, H - yb - 3 * e, 0);
  B.colle(L, 0, 0); if (ballon) dessineBallon(B, xp - 8.4 * e, yb + ep + 7.6 * e, 7 * e, .5);
  return B;
}

/* ---------- petits fonds pour les menus ---------- */
const FONDS = {
  /** tribune en haut, pelouse en bas */
  tribune(W, H, kit, yh = Math.round(H * .4)) {
    const B = new Buf(W, H), g = graine(23); B.rect(0, 0, W, yh, '#2a3550');
    foule(B, 0, W, -4, Math.ceil((yh - 8) / 5) + 1, graine(8), { plein: .97, allee: 46, tenues: [kit.c1, kit.c2, kit.c1, kit.c2, '#f4efe0', '#2c3444', '#e0412f'], gradin: ['#6f7a8a', '#5f6a7a'], fonce: .62, nuit: '#1a2340', idx: 0, exc: 0 });
    B.rect(0, yh - 9, W, 9, '#1a2233'); panneaux(B, W, yh - 9, 9, [['LUCARNE', '#1a2233', '#ffd23e'], ['RADIO LUCARNE', '#e0412f', '#fffdf2'], ['GARAGE MARTINEZ', '#2b5fd9', '#fffdf2'], ['BUVETTE', '#fffdf2', '#1a2233']], graine(4));
    for (let y = yh, k = 0; y < H; k++) { const h = 12 + k * 5; B.rect(0, y, W, h, k % 2 ? '#3f8f45' : '#48a04e'); y += h; }
    for (let i = 0; i < W * (H - yh) / 34; i++) { const x = g() * W, y = yh + g() * (H - yh), c = B.lit(x, y); B.rect(x, y, 1, y > yh + 60 ? 2 : 1, g() < .5 ? plusSombre(c, .1) : plusClair(c, .1)); }
    B.rect(0, yh + 5, W, 1, '#e9efdc'); return B;
  },
  /** le vestiaire : carrelage, casiers en bois, banc */
  vestiaire(W, H, kit, ys = Math.round(H * .56)) {
    const B = new Buf(W, H), g = graine(12); ys = Math.round(ys); B.rect(0, 0, W, H, '#dfe6dd');
    for (let y = 0, r = 0; y < ys; y += 9, r++) { for (let x = -(r % 2) * 7; x < W; x += 14) { const c = g(); B.rect(x, y, 13, 8, c < .1 ? '#d2dcd4' : c < .2 ? '#e8ede4' : '#dfe6dd'); } B.rect(0, y + 8, W, 1, '#bccabf'); for (let x = -(r % 2) * 7 + 13; x < W; x += 14) B.rect(x, y, 1, 8, '#bccabf'); }
    B.rect(0, 26, W, 4, kit.c2); B.rect(0, 31, W, 1, kit.c1 === '#fbfbf4' ? '#8fb0bd' : kit.c1);
    const cw = 46; for (let x = Math.round(W / 2 - cw * 2.5), i = 0; x < W; x += cw, i++) { const y = ys - 92; B.rect(x, y, cw - 3, 92, '#7a4a24'); B.rect(x + 1, y + 1, cw - 5, 90, '#a86f3c'); B.rect(x + 4, y + 13, cw - 11, 62, '#5b3820'); B.rect(x + 4, y + 13, cw - 11, 3, '#432815'); B.rect(x + 3, y + 3, cw - 9, 8, '#c98f55'); chiffres(B, [7, 4, 10, 9, 1, 11, 8][i % 7], x + (cw - 3) / 2, y + 5, '#5b3820');
      B.rect(x + 9, y + 18, 1, 3, '#d9cca6'); B.rect(x + cw - 14, y + 18, 1, 3, '#d9cca6'); if (i === 2) { B.rect(x + 4, y + 72, cw - 11, 3, '#432815'); } else if (i % 2 === 0) { const c = i ? '#fbfbf4' === kit.c1 ? kit.c1 : kit.c1 : kit.c2; B.poly([[x + 9, y + 21], [x + cw - 13, y + 21], [x + cw - 9, y + 30], [x + cw - 14, y + 32], [x + cw - 15, y + 52], [x + 10, y + 52], [x + 9, y + 32], [x + 4, y + 30]], c); B.poly([[x + cw - 19, y + 21], [x + cw - 13, y + 21], [x + cw - 9, y + 30], [x + cw - 14, y + 32], [x + cw - 15, y + 52], [x + cw - 19, y + 52]], plusSombre(c, .2)); } else { B.disc(x + cw / 2 - 2, y + 66, 7, ENCRE); dessineBallon(B, x + cw / 2 - 2, y + 66, 6, i); }
      B.rect(x + 1, y + 77, cw - 5, 2, '#7a4a24'); B.rect(x + 4, y + 82, cw - 11, 6, '#8a5a2f'); }
    B.rect(0, ys, W, H - ys, '#8d99a0'); for (let y = ys, r = 0; y < H; r++) { const h = 7 + r * 3; for (let x = -((r * 13) % 24); x < W; x += 24 + r * 4) B.rect(x, y, 1, h, '#7c8890'); B.rect(0, y + h - 1, W, 1, '#7c8890'); y += h; }
    B.rect(0, ys, W, 3, '#66727b'); return B;
  },
  /** la salle des trophées : mur sombre et étagères, posées par pas de `pas` pixels à partir de y0 */
  trophees(W, H, y0, pas, n) {
    const B = new Buf(W, H), g = graine(31); B.rect(0, 0, W, H, '#33406180'.slice(0, 7)); for (let x = 0; x < W; x += 12) { B.rect(x, 0, 6, H, '#2e3a59'); } for (let i = 0; i < W * H / 60; i++) { const x = g() * W, y = g() * H; B.rect(x, y, 1, 1, plusClair(B.lit(x, y), .06)); }
    for (let i = 0; i < n; i++) { const y = y0 + i * pas; B.rect(6, y + 4, W - 12, 4, '#1c2540'); B.rect(4, y, W - 8, 5, '#7a4a24'); B.rect(4, y, W - 8, 2, '#b0713a'); B.rect(4, y + 5, W - 8, 1, ENCRE); for (const x of [16, W - 22]) B.poly([[x, y + 5], [x + 6, y + 5], [x, y + 13]], '#5b3820'); }
    return B;
  },
  /** le tableau du coach : ardoise verte, craie, tactique */
  tableau(W, H) {
    const B = new Buf(W, H), g = graine(77); B.rect(0, 0, W, H, '#7a4a24'); B.rect(3, 3, W - 6, H - 6, '#2f5746'); B.rect(3, 3, W - 6, 2, '#24463a'); for (let i = 0; i < W * H / 16; i++) { const x = 4 + g() * (W - 9), y = 5 + g() * (H - 12); B.m(x, y, g() < .5 ? '#3d6a57' : '#294d3e', .8); }
    const c = '#dfe8d8', o = (x, y) => { for (let a = 0; a < 6.3; a += .22) B.m(x + Math.cos(a) * 5, y + Math.sin(a) * 5, c, .42); }, k = (x, y) => { B.seg(x - 4, y - 4, x + 4, y + 4, '#ffd9a0', .42); B.seg(x + 4, y - 4, x - 4, y + 4, '#ffd9a0', .42); };
    for (let i = 0; i < Math.ceil(H / 150); i++) { const y = i * 150; o(22, y + 60); o(W - 30, y + 96); o(46, y + 128); k(W - 24, y + 44); k(W * .5, y + 84); for (let t = 0; t < 1; t += .05) if (Math.floor(t * 20) % 2) { const x = 28 + t * (W - 66), Y = y + 58 + t * 34 - Math.sin(t * 3.1) * 16; B.m(x, Y, c, .42); B.m(x + 1, Y, c, .42); } }
    return B;
  },
  /** la table où on rédige : bois clair */
  table(W, H) { const B = new Buf(W, H), g = graine(5); for (let y = 0, r = 0; y < H; y += 22, r++) { B.rect(0, y, W, 22, r % 2 ? '#b9804c' : '#c18a55'); B.rect(0, y + 21, W, 1, '#8a5a2f'); for (let i = 0; i < 9; i++) B.rect(g() * W, y + 2 + g() * 17, 8 + g() * 30, 1, '#ad7541'); const x = g() * W; B.rect(x, y, 1, 21, '#8a5a2f'); } return B; },
  /** tribune de nuit, pour regarder la vidéo */
  nuit(W, H, kit) { const B = new Buf(W, H); B.rect(0, 0, W, H, '#151b30'); foule(B, 0, W, Math.round(H * .5), Math.ceil(H * .5 / 7) + 1, graine(3), { pas: 7, hp: 7, plein: .96, allee: 63, tenues: [kit.c1, kit.c2, '#f4efe0', '#2c3444'], gradin: ['#2b3350', '#232a45'], fonce: .97, nuit: '#151b30', idx: 0, exc: 0 }); return B; }
};
/** un petit stade pour les billets, 46 x 44 */
function vignetteStade(n, kit, w = 46, h = 44) {
  const B = new Buf(w, h), y = h - 15, g = graine(n * 77), gens = (x0, x1, y0, r, T, f = 0) => { for (let j = 0; j < r; j++) for (let x = x0 + (j % 2); x < x1 - 1; x += 3) { if (g() < .06) continue; const t = T[(g() * T.length) | 0], p = TONS[(g() * 6) | 0]; B.rect(x, y0 + j * 3 + 1, 2, 2, f ? melange(t, '#141c3b', f) : t); B.rect(x, y0 + j * 3, 2, 1, f ? melange(p, '#141c3b', f) : p); } };
  B.degrade(0, 0, w, y, { 1: [[0, '#8fd0ee'], [1, '#f6ecd0']], 2: [[0, '#3fa2e0'], [1, '#c3e8f3']], 3: [[0, '#463a78'], [.5, '#d8606e'], [1, '#fbd27c']], 4: [[0, '#0b1030'], [1, '#2a2a5e']], 5: [[0, '#4a68a5'], [.6, '#f0b487'], [1, '#fdeab4']] }[n]);
  const T = [kit.c1, kit.c2, kit.c1, kit.c2, '#f4efe0', '#e0412f'];
  if (n === 1) { for (const [x, a, k, c] of [[0, 10, 22, '#cfd6d2'], [11, 8, 15, '#dcc9ad'], [31, 7, 25, '#d6d3c6'], [38, 9, 17, '#d9bfa3']]) { B.rect(x, y - k, a, k, c); for (let j = y - k + 2; j < y - 9; j += 3) for (let i = x + 1; i < x + a - 1; i += 3) B.rect(i, j, 1, 2, '#8ba3af'); } B.disc(24, y - 7, 5, '#5f9f57'); B.disc(19, y - 5, 4, '#6fae5e'); for (let x = 0; x < w; x += 3) B.rect(x, y - 9, 1, 9, '#5c7b86'); B.rect(0, y - 10, w, 1, '#86a7ae'); B.rect(0, y - 5, w, 1, '#6f929c'); }
  if (n === 2) { B.disc(10, 7, 3, '#ffffff'); B.disc(14, 6, 4, '#ffffff'); B.disc(18, 8, 3, '#ffffff'); B.ell(6, y, 14, 8, '#7fbb98'); B.ell(42, y, 14, 9, '#8cc3a1'); B.rect(4, y - 16, 4, 16, '#e9dcc2'); B.poly([[3, y - 16], [6, y - 23], [9, y - 16]], '#5c6f86'); B.rect(12, y - 13, 24, 13, '#4a5563'); gens(13, 35, y - 10, 3, ['#e0412f', '#f4efe0', kit.c1, kit.c2, '#ffd23e']); B.rect(10, y - 14, 28, 3, '#d8493a'); for (let x = 12; x < 37; x += 5) B.rect(x, y - 14, 2, 2, '#f4efe0'); }
  if (n === 3) { B.rect(0, y - 20, w, 20, '#5f6a7a'); gens(0, w, y - 18, 6, T, .16); B.rect(0, y - 23, w, 4, '#2c2547'); B.rect(0, y - 23, w, 1, '#f6b56a'); for (const x of [5, 32]) { B.rect(x + 4, y - 26, 1, 4, '#2c2547'); for (let i = 0; i < 3; i++) B.rect(x + i * 3, y - 29, 2, 3, '#fffbe0'); } }
  if (n === 4) { for (let i = 0; i < 9; i++) B.p(g() * w, g() * 9, K('#cfd6ff')); B.rect(0, y - 25, w, 25, '#232a45'); gens(0, w, y - 24, 8, [kit.c1, kit.c2, kit.c1, kit.c2, '#f4efe0'], .42); for (const x of [8, 37]) { B.halo(x, y - 9, 8, '#ff6a4a', .9); B.disc(x, y - 7, 1.6, '#fff3c4'); } for (const x of [4, 33]) for (let i = 0; i < 3; i++) B.rect(x + i * 3, y - 28, 2, 2, '#e9efff'); }
  if (n === 5) { B.rect(0, y - 11, w, 6, '#4f86a8'); B.rect(33, y - 13, 7, 9, '#efdcb4'); B.rect(34, y - 20, 5, 7, '#f3e3bf'); B.rect(35, y - 24, 3, 4, '#efdcb4'); B.halo(36.5, y - 26, 5, '#fff0a8', .9); B.rect(36, y - 26, 1, 2, '#ff9a3c'); B.rect(0, y - 6, w, 6, '#e7d7b0'); gens(0, w, y - 6, 2, ['#f7f1de', '#d98a5b', '#7fa8c4', '#e8c56a']); for (const x of [2, 24]) { B.rect(x, y - 25, 6, 25, '#f2e6c8'); B.rect(x + 4, y - 25, 2, 25, '#cdbb90'); B.rect(x + 1, y - 23, 1, 22, '#dccda5'); B.rect(x - 1, y - 27, 8, 3, '#fff8e6'); } }
  const [a, b] = STADES[n].pelouse; B.rect(0, y, w, h - y, a); B.rect(0, y + 4, w, 4, b); B.rect(0, y + 11, w, 4, b); B.rect(0, y + 1, w, 1, STADES[n].craie); B.rect(0, y + 9, w, 1, STADES[n].craie);
  for (let x = 15; x < 32; x += 2) B.m(x, y - 4, '#ffffff', .5); B.rect(12, y - 10, 22, 2, ENCRE); B.rect(12, y - 10, 3, 13, ENCRE); B.rect(31, y - 10, 3, 13, ENCRE); B.rect(13, y - 9, 20, 1, '#fffef6'); B.rect(13, y - 9, 1, 11, '#fffef6'); B.rect(32, y - 9, 1, 11, '#fffef6'); B.spr(['.KK.', 'KWWK', 'KWKK', '.KK.'], { K: ENCRE, W: '#fffef6' }, 21, y + 8);
  return B;
}
