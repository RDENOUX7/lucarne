/* LUCARNE : les stades, un par difficulté */
'use strict';

const STADES = [
  null,
  { nom: 'Le city', heure: 'matin', pelouse: ['#d8a171', '#d19867'], craie: '#fff6df', gardien: 'gege' },
  { nom: 'Le municipal', heure: 'aprem', pelouse: ['#5cb35a', '#51a650'], craie: '#fdfbee', gardien: 'bastos' },
  { nom: 'Le grand stade', heure: 'soir', pelouse: ['#4b9c50', '#418f48'], craie: '#fbf3df', gardien: 'igor' },
  { nom: 'Le chaudron', heure: 'nuit', pelouse: ['#3a8a4c', '#317c43'], craie: '#eef4ea', gardien: 'mur' },
  { nom: 'Alexandrie', heure: 'aube', pelouse: ['#6ba85a', '#5f9c50'], craie: '#fffbe9', gardien: 'euclide' }
];

const TONS = ['#f3cfac', '#e6b48a', '#c98f62', '#a56c43', '#7d4d2e', '#56341f'];

/** une tribune remplie ; exc : excitation 0 à 1 ; motif(col, rang) force une couleur */
function foule(B, x0, x1, y0, rangs, g, o) {
  const pas = o.pas || 5, hp = o.hp || 5;
  for (let r = 0; r < rangs; r++) {
    const y = y0 + r * hp, f = o.fonce ? Math.max(0, (rangs - r) / rangs * o.fonce) : 0;
    B.rect(x0, y + 2, x1 - x0, hp, o.gradin ? (r % 2 ? o.gradin[0] : o.gradin[1]) : '#39424f');
    for (let x = x0 + (r % 2 ? 0 : 2) - 2, n = 0; x < x1; x += pas, n++) {
      const a = g(), b = g(), c = g(), d = g(), e = g();
      if (o.allee && ((x - x0 + 300) % o.allee) < 5) { if (r % 2) B.rect(x, y + 3, pas, 1, o.marche || '#8b94a0'); continue; }
      if (a > (o.plein || 1)) continue;
      const dy = (o.exc && e < o.exc) ? -(1 + (d < .5 ? 1 : 0)) : (e < .12 && o.idx % 2 ? -1 : 0);
      let t = o.motif && o.motif(n, r, x, y); if (!t) t = o.tenues[(b * o.tenues.length) | 0];
      let p = TONS[(c * TONS.length) | 0], h = d < .55 ? '#241a1c' : d < .8 ? '#5a3a24' : d < .92 ? '#c79a4b' : t;
      if (f) { t = melange(t, o.nuit || '#141c2b', f); p = melange(p, o.nuit || '#141c2b', f); h = melange(h, o.nuit || '#141c2b', f); }
      B.rect(x, y + dy + 2, 5, 4, t); B.rect(x + 1, y + dy - 1, 3, 3, p); B.rect(x + 1, y + dy - 2, 3, 1, h);
      if (dy && d > .3) { B.p(x, y + dy, K(p)); B.p(x + 4, y + dy, K(p)); B.p(x, y + dy - 1, K(p)); B.p(x + 4, y + dy - 1, K(p)); }
      if (o.tel && e > .93 && ((o.idx + n) % 3 === 0)) B.p(x + 2, y + dy - 3, K('#ffffff'));
    }
  }
}
function nuage(B, x, y, k, a, b) { const E = [[0, 0, 13, 5], [-10, 2, 8, 3.4], [11, 2, 9, 3.6], [-3, -3, 7, 4.6], [5, -2.4, 6, 4]]; for (const [u, v, r, q] of E) B.ell(x + u * k, y + v * k + 1.4, r * k, q * k, b); for (const [u, v, r, q] of E) B.ell(x + u * k - .6, y + v * k, r * k * .94, q * k * .84, a); }
function arbre(B, x, y, h, c, g) { B.rect(x - 1, y - h * .4, 2, h * .4, '#6b4a30'); const r = h * .34; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; B.disc(x + Math.cos(a) * r * .7, y - h * .62 + Math.sin(a) * r * .6, r * .62, plusSombre(c, .2)); } for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + .4; B.disc(x - 1 + Math.cos(a) * r * .6, y - h * .66 + Math.sin(a) * r * .5, r * .5, c); } B.disc(x - r * .4, y - h * .78, r * .35, plusClair(c, .18)); }
/** petit texte dessiné au pixel, pour les panneaux */
const AL = { A: ['010', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'], C: ['011', '100', '100', '100', '011'], D: ['110', '101', '101', '101', '110'], E: ['111', '100', '110', '100', '111'], F: ['111', '100', '110', '100', '100'], G: ['011', '100', '101', '101', '011'], H: ['101', '101', '111', '101', '101'], I: ['1', '1', '1', '1', '1'], J: ['001', '001', '001', '101', '010'], K: ['101', '101', '110', '101', '101'], L: ['100', '100', '100', '100', '111'], M: ['10001', '11011', '10101', '10001', '10001'], N: ['1001', '1101', '1011', '1001', '1001'], O: ['010', '101', '101', '101', '010'], P: ['110', '101', '110', '100', '100'], Q: ['010', '101', '101', '111', '011'], R: ['110', '101', '110', '101', '101'], S: ['011', '100', '010', '001', '110'], T: ['111', '010', '010', '010', '010'], U: ['101', '101', '101', '101', '111'], V: ['101', '101', '101', '101', '010'], W: ['10001', '10001', '10101', '11011', '10001'], X: ['101', '101', '010', '101', '101'], Y: ['101', '101', '010', '010', '010'], Z: ['111', '001', '010', '100', '111'], ' ': ['00', '00', '00', '00', '00'], '.': ['0', '0', '0', '0', '1'], '-': ['00', '00', '11', '00', '00'], '\u0391': ['010', '101', '111', '101', '101'] };
function largeurMot(m) { let w = 0; for (const k of m) w += ((AL[k] || CH35[k])[0].length) + 1; return w - 1; }
function mot(B, m, x, y, c, e = 1) { for (const k of m) { const G = AL[k] || CH35[k]; G.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] === '1') B.rect(x + i * e, y + j * e, e, e, c); }); x += (G[0].length + 1) * e; } }
function panneaux(B, W, y, h, P, g) {
  let x = -((g() * 20) | 0); let i = (g() * P.length) | 0;
  while (x < W) { const [m, a, b] = P[i % P.length], w = largeurMot(m) + 9; B.rect(x, y, w, h, a); B.rect(x, y, w, 1, plusClair(a, .3)); B.rect(x, y + h - 1, w, 1, plusSombre(a, .3)); B.rect(x + w - 1, y, 1, h, ENCRE); mot(B, m, x + 4, y + ((h - 5) >> 1), b); x += w; i++; }
}
function projecteur(B, x, y, n, allume) {
  for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { B.rect(x + i * 5, y + j * 5, 4, 4, '#2a3342'); B.rect(x + i * 5 + 1, y + j * 5 + 1, 2, 2, allume ? '#fffbe0' : '#b8c4cc'); }
}

/**
 * Peint un stade. yg : ligne de but ; but : {x0,x1,yt}
 * renvoie { fond, foules:[calme], foulesExc:[], yf, bouge(g,t) }
 */
function peintStade(niv, W, H, yg, kit, semence = 7) {
  const S = STADES[niv], g = graine(semence * 977 + niv * 131), B = new Buf(W, H), supp = [kit.c1, kit.c2, kit.c1, kit.c2, kit.c1, kit.c2, '#f4efe0', '#2c3444', '#e0412f'];
  const yb = yg - 9; // pied des panneaux publicitaires
  let tribune = null; // {x0,x1,y0,rangs,o}
  const tr = [];
  if (niv === 1) {
    B.degrade(0, 0, W, yb, [[0, '#7cc4ea'], [.5, '#a9dbef'], [.8, '#d8eee6'], [1, '#f6ecd0']]);
    B.disc(W * .8, yb - 120, 9, '#fff7d6'); B.halo(W * .8, yb - 120, 26, '#fff3c4', .55); B.disc(W * .8, yb - 120, 9, '#fffbe6');
    nuage(B, W * .2, yb - 150, 1.1, '#ffffff', '#d6ebf2'); nuage(B, W * .62, yb - 185, .8, '#ffffff', '#cfe7f1'); nuage(B, W * .95, yb - 88, .7, '#ffffff', '#dfeeea'); nuage(B, W * .4, yb - 250, 1.2, '#ffffff', '#c5e2f0');
    const tour = (x, w, h, c, f) => { B.rect(x, yb - h, w, h, c); B.rect(x + w - 3, yb - h, 3, h, plusSombre(c, .12)); B.rect(x, yb - h, w, 2, plusClair(c, .25)); for (let j = yb - h + 5; j < yb - 6; j += 6) for (let i = x + 3; i < x + w - 5; i += 5) { B.rect(i, j, 3, 3, g() < .14 ? '#ffe9a8' : f); if (g() < .2) B.rect(i, j + 3, 3, 1, g() < .5 ? '#e0785a' : '#f7f1dd'); } };
    tour(-6, 34, 92, '#cfd6d2', '#94aab5'); tour(30, 22, 66, '#dcc9ad', '#a08f80'); tour(W - 46, 26, 104, '#d6d3c6', '#96a6b0'); tour(W - 22, 30, 74, '#d9bfa3', '#9b8676'); tour(W * .42, 30, 58, '#c8d3d6', '#8fa5b3');
    for (let i = 0; i < 9; i++) arbre(B, i * W / 8 + g() * 10 - 4, yb + 1, 30 + g() * 12, ['#5f9f57', '#6fae5e', '#4f8f52'][i % 3], g);
    // copains derrière le grillage
    const cop = [[.1, 0, 'boucles', '#d8352f'], [.2, 2, 'degrade', '#2b5fd9'], [.33, 4, 'afro', '#f4efe0'], [.68, 3, 'tresses', '#20202c'], [.8, 1, 'court', '#4fb3e8'], [.92, 5, 'crete', '#f6c945']];
    for (const [a, p, s, c] of cop) { const f = figure({ s: .72, pose: POSES[g() < .5 ? 'debout' : 'bras'], tenue: { c1: c, c2: '#fffdf2', short: '#39424f', bas: '#fffdf2', pieds: '#e0412f', ecusson: c }, peau: p, coiffe: { s, c: p === 1 ? '#7a4a28' : '#23191a' } }); B.colle(f.b, W * a - f.ox, yb + 3 - f.oy); }
    // grillage du city
    for (let x = 1; x < W; x += 4) B.rect(x, yb - 40, 1, 40, '#51717d');
    for (const y of [yb - 41, yb - 22, yb - 3]) { B.rect(0, y, W, 2, '#6f929c'); B.rect(0, y + 2, W, 1, '#3e5a66'); }
    for (let x = 14; x < W; x += 48) { B.rect(x, yb - 44, 3, 46, '#86a7ae'); B.rect(x + 2, yb - 44, 1, 46, '#4b6a75'); }
  } else if (niv === 2) {
    B.degrade(0, 0, W, yb, [[0, '#3fa2e0'], [.45, '#69bdeb'], [1, '#c3e8f3']]);
    nuage(B, W * .16, yb - 120, 1.3, '#ffffff', '#cfe8f4'); nuage(B, W * .8, yb - 158, 1.5, '#ffffff', '#c3e2f2'); nuage(B, W * .55, yb - 220, 1, '#ffffff', '#b9def2'); nuage(B, W * .98, yb - 96, .8, '#ffffff', '#d6edf5'); nuage(B, W * .2, yb - 270, 1.4, '#ffffff', '#aed8f0');
    B.ell(W * .15, yb + 6, 90, 40, '#8cc3a1'); B.ell(W * .85, yb + 10, 110, 52, '#7fbb98'); B.ell(W * .5, yb + 14, 120, 44, '#93c9a2');
    // village
    const mais = (x, w, h, c, t) => { B.rect(x, yb - h, w, h, c); B.poly([[x - 2, yb - h], [x + w / 2, yb - h - w * .42], [x + w + 2, yb - h]], t); B.rect(x + 2, yb - h + 4, 3, 3, '#5b7487'); B.rect(x + w - 5, yb - h + 4, 3, 3, '#5b7487'); };
    mais(4, 18, 26, '#f3e4c8', '#c4553c'); mais(W - 24, 20, 28, '#efe0c9', '#b84b38'); mais(W - 44, 15, 24, '#e6d3b4', '#c4553c');
    { const x = 27; B.rect(x, yb - 52, 10, 52, '#e9dcc2'); B.rect(x + 7, yb - 52, 3, 52, '#cdbd9e'); B.poly([[x - 1, yb - 52], [x + 5, yb - 74], [x + 11, yb - 52]], '#5c6f86'); B.rect(x + 4, yb - 78, 1, 5, ENCRE); B.rect(x + 3, yb - 76, 3, 1, ENCRE); B.disc(x + 5, yb - 44, 2.4, '#fffdf2'); }
    for (let i = 0; i < 12; i++) arbre(B, i * W / 11 + g() * 8 - 4, yb + 1, 20 + g() * 9, ['#3f8d4e', '#4f9e55', '#357f49'][i % 3], g);
    // petite tribune couverte
    const tx = Math.round(W / 2 - 62), tw = 124; B.rect(tx, yb - 44, tw, 44, '#4a5563');
    tr.push({ x0: tx + 3, x1: tx + tw - 3, y0: yb - 33, rangs: 5, o: { plein: .8, tenues: ['#e0412f', '#f4efe0', kit.c1, kit.c2, '#f6c945', '#3f8d4e', '#c9ced6', '#7b5ea7'], gradin: ['#7f8b99', '#6c7886'] } });
    B.avant = b => { b.poly([[tx - 8, yb - 41], [tx - 2, yb - 50], [tx + tw + 2, yb - 50], [tx + tw + 8, yb - 41]], '#d8493a'); b.rect(tx - 8, yb - 41, tw + 16, 2, '#9c2f29'); for (let i = 0; i < tw + 14; i += 8) b.rect(tx - 7 + i, yb - 49, 4, 8, '#f4efe0'); for (const x of [tx + 1, tx + tw / 3 | 0, tx + tw * 2 / 3 | 0, tx + tw - 3]) { b.rect(x, yb - 40, 2, 40, '#dfe5ea'); b.rect(x + 1, yb - 40, 1, 40, '#9aa6b2'); } };
  } else if (niv === 3) {
    B.degrade(0, 0, W, yb, [[0, '#463a78'], [.3, '#8a4c86'], [.55, '#d8606e'], [.78, '#f6995c'], [1, '#fbd27c']]);
    for (let i = 0; i < 5; i++) { const y = yb - 130 - i * 26, x = g() * W; B.rect(x - 30, y, 60 + g() * 30, 1, '#f7b27a'); B.rect(x - 20, y + 2, 44, 1, '#f3a071'); }
    const ht = 86;
    tr.push({ x0: 0, x1: W, y0: yb - ht + 6, rangs: 16, o: { plein: .97, allee: 48, tenues: supp, gradin: ['#6f7a8a', '#5f6a7a'], fonce: .38, nuit: '#3a2c5a' } });
    B.avant = b => {
      // séparation des deux étages, puis toit
      b.rect(0, yb - ht + 42, W, 5, '#e9e2d2'); b.rect(0, yb - ht + 47, W, 2, '#3a3350'); { const m = 'LUCARNE   LUCARNE   LUCARNE   '; let x = 3; while (x < W) { mot(b, 'ALLEZ', x, yb - ht + 42, '#d8493a'); x += 34; } }
      b.poly([[0, yb - ht - 12], [W, yb - ht - 12], [W, yb - ht + 2], [0, yb - ht + 2]], '#2c2547'); b.rect(0, yb - ht - 13, W, 2, '#f6b56a'); for (let x = 0; x < W; x += 9) { b.seg(x, yb - ht + 1, x + 4, yb - ht - 9, '#55487a'); b.seg(x + 4, yb - ht - 9, x + 9, yb - ht + 1, '#55487a'); } b.rect(0, yb - ht + 2, W, 2, '#1d1832');
      for (const x of [W * .1, W * .5 - 12, W * .9 - 25]) projecteur(b, x | 0, yb - ht - 30, 5, 1);
      for (const x of [W * .1 + 12, W * .5, W * .9 - 13]) b.rect(x | 0, yb - ht - 14, 2, 4, '#2c2547');
    };
  } else if (niv === 4) {
    B.degrade(0, 0, W, yb, [[0, '#0b1030'], [.5, '#141b45'], [1, '#2a2a5e']]);
    for (let i = 0; i < 70; i++) B.p(g() * W, g() * (yb - 110), K(g() < .3 ? '#fffbe0' : '#7f8cc0'));
    B.disc(W * .22, yb - 230, 9, '#f2ecd0'); B.disc(W * .22 + 3, yb - 232, 8, '#111741');
    const ht = 110;
    const tif = (n, r) => { const m = Math.floor((n + r) / 4) % 2; return r > 9 ? (m ? kit.c1 : kit.c2) : null; };
    tr.push({ x0: 0, x1: W, y0: yb - ht + 6, rangs: 21, o: { plein: 1, tenues: supp, gradin: ['#2b3350', '#232a45'], fonce: .55, nuit: '#0f1433', tel: 1, motif: tif } });
    B.avant = b => {
      b.rect(0, yb - ht - 6, W, 8, '#1a2040'); b.rect(0, yb - ht - 7, W, 1, '#5a6bb0'); b.rect(0, yb - ht + 2, W, 1, '#0a0e22');
      // bâche
      const bw = Math.min(150, W - 30), bx = (W - bw) >> 1; b.rect(bx, yb - ht + 44, bw, 11, '#f4efe0'); b.rect(bx, yb - ht + 54, bw, 1, '#b9b39f'); const m = 'PERSONNE NE PASSE LE MUR', w = largeurMot(m); mot(b, m, (W - w) >> 1, yb - ht + 47, '#d8352f');
      for (const x of [W * .16, W * .84 - 30]) { b.halo(x + 14, yb - ht - 26, 34, '#c9d4ff', .8); projecteur(b, x | 0, yb - ht - 33, 6, 1); b.rect((x + 13) | 0, yb - ht - 18, 3, 12, '#1a2040'); }
      for (const [x, y] of [[W * .08, yb - 40], [W * .9, yb - 48], [W * .33, yb - 30], [W * .7, yb - 26]]) { b.halo(x, y - 8, 17, '#ff8a5c', .6); b.halo(x, y - 4, 10, '#ff4f3a', .9); b.disc(x, y, 2, '#fff3c4'); }
    };
  } else {
    B.degrade(0, 0, W, yb, [[0, '#24407e'], [.4, '#5b78b0'], [.68, '#e2a27e'], [.86, '#f9cf8d'], [1, '#fdeab4']]);
    for (let i = 0; i < 26; i++) B.p(g() * W, g() * (yb - 190), K('#dfe6ff'));
    // la mer et le phare
    B.rect(0, yb - 66, W, 20, '#4f86a8'); for (let i = 0; i < 40; i++) B.rect(g() * W, yb - 65 + g() * 18, 4 + g() * 8, 1, g() < .5 ? '#7fb2c6' : '#f4cf9a');
    { const x = Math.round(W * .76), y = yb - 52, L = (w, h, yy, c) => { B.rect(x - w / 2, yy - h, w, h, c); B.rect(x + w / 2 - w * .3, yy - h, w * .3, h, plusSombre(c, .16)); B.rect(x - w / 2 - 1, yy - h - 1, w + 2, 2, plusClair(c, .4)); };
      B.ell(x, y + 4, 34, 6, '#a98a63'); L(24, 38, y + 2, '#efdcb4'); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) B.rect(x - 9 + i * 7, y - 30 + j * 8, 2, 4, '#8a7350'); L(16, 22, y - 37, '#f3e3bf'); L(9, 13, y - 60, '#efdcb4'); B.rect(x - 4, y - 80, 2, 7, '#c9b285'); B.rect(x + 2, y - 80, 2, 7, '#c9b285'); B.poly([[x - 6, y - 80], [x, y - 87], [x + 6, y - 80]], '#c4553c'); B.halo(x, y - 77, 16, '#fff0a8', .8); B.disc(x, y - 77, 2.4, '#ffb43c'); }
    const palm = (x, y, h) => { for (let i = 0; i < h; i++) B.rect(x + Math.sin(i / h * 1.6) * 5, y - i, 3, 1, i % 4 ? '#8a6238' : '#6d4b2a'); const tx = x + 6, ty = y - h; for (const a of [-2.9, -2.3, -1.6, -.8, -.2, .4, 2.8]) for (let i = 0; i < 15; i++) { const u = i / 15; B.rect(tx + Math.cos(a) * i, ty + Math.sin(a) * i + u * u * 9, 2, 2, i % 3 ? '#3f8d4e' : '#2f7540'); } };
    palm(14, yb - 40, 46); palm(W * .5, yb - 40, 34);
    const ht = 46; B.rect(0, yb - ht - 2, W, ht + 2, '#e7d7b0');
    tr.push({ x0: 0, x1: W, y0: yb - ht + 6, rangs: 8, o: { plein: .86, allee: 52, marche: '#fff6df', tenues: ['#f7f1de', '#efe2c2', '#f7f1de', '#d98a5b', '#c4553c', '#7fa8c4', '#e8c56a'], gradin: ['#dcc99c', '#ead9b2'] } });
    B.avant = b => { const col = (x) => { const h = 74, y = yb + 2; b.rect(x - 7, y - h - 4, 15, 4, '#f7eed6'); b.rect(x - 8, y - h - 6, 17, 2, '#fff8e6'); b.rect(x - 5, y - h, 11, h, '#f2e6c8'); for (let i = 0; i < 4; i++) b.rect(x - 4 + i * 3, y - h, 1, h, '#cdbb90'); b.rect(x + 4, y - h, 2, h, '#bca878'); b.rect(x - 7, y - 4, 15, 5, '#e6d6ad'); }; col(12); col(W - 13); };
  }
  const poseTribunes = (b, idx, exc) => { for (const q of tr) foule(b, q.x0, q.x1, q.y0, q.rangs, graine(semence + 11), { ...q.o, idx, exc }); };
  // sol
  const [p1, p2] = S.pelouse; B.rect(0, yb, W, H - yb, p1);
  const bandes = [[yb, 9, 1], [yg, 7, 0], [yg + 7, 11, 1], [yg + 18, 16, 0], [yg + 34, 23, 1], [yg + 57, 34, 0], [yg + 91, 60, 1], [yg + 151, 90, 0]];
  if (niv !== 1) { for (const [y, h, k] of bandes) if (k) B.rect(0, y, W, h, p2); }
  { // grain du terrain
    const n = W * (H - yb) / 26; for (let i = 0; i < n; i++) { const x = g() * W, y = yb + g() * (H - yb), l = y > yg + 40 ? 2 : 1; B.rect(x, y, 1, l, g() < .5 ? plusSombre(B.lit(x, y) || p1, .1) : plusClair(B.lit(x, y) || p1, .1)); } }
  if (niv === 1) { for (let i = 0; i < 24; i++) { const x = g() * W, y = yb + 4 + g() * (H - yb); B.ell(x, y, 5 + g() * 16, 1 + g() * 3, g() < .5 ? '#cb9160' : '#dfab7d'); } for (let i = 0; i < 26; i++) { const x = g() * W, y = yb + 2 + g() * 14; B.rect(x, y, 1, 2, '#7fa35a'); B.rect(x + 1, y + 1, 1, 1, '#6a9150'); } }
  else B.ell(W / 2, yg + 5, 46, 4, melange(p1, '#c9a56b', .28));
  // lignes
  const cr = S.craie; B.rect(0, yg, W, 2, cr); B.rect(0, yg + 24, W, 2, cr); B.ell(W / 2, yg + 47, 5, 1.6, cr);
  if (niv === 4) for (let i = 0; i < 60; i++) B.rect(g() * W, yb + 2 + g() * (H - yb), 2, 1, ['#fffdf2', '#f6c945', '#ff8a5c', kit.c2][(g() * 4) | 0]);
  const PUB = [['BOULANGERIE DU STADE', '#f6c945', '#7a2f1f'], ['GARAGE MARTINEZ', '#2b5fd9', '#fffdf2'], ['BUVETTE', '#d8352f', '#fffdf2'], ['RADIO LUCARNE', '#20283a', '#f6c945'], ['PIZZA GINO', '#fffdf2', '#2f8a4a'], ['KEBAB DU CENTRE', '#e8792f', '#fffdf2']];
  const pubs = b => { if (niv >= 2 && niv <= 4) panneaux(b, W, yb - 9, 9, PUB, graine(semence + 3)); if (niv === 5) { b.rect(0, yb - 7, W, 7, '#f2e6c8'); b.rect(0, yb - 7, W, 1, '#fff8e6'); for (let x = 0; x < W; x += 8) { b.rect(x, yb - 5, 6, 1, '#b5653f'); b.rect(x + 5, yb - 5, 1, 3, '#b5653f'); b.rect(x + 2, yb - 3, 4, 1, '#b5653f'); b.rect(x + 2, yb - 3, 1, 2, '#b5653f'); b.rect(x, yb - 2, 3, 1, '#b5653f'); } } };
  const image = (idx, exc) => { const b = B.copie(); if (tr.length) { poseTribunes(b, idx, exc); b.d.set(B.d.subarray(yb * W, Math.min(H, yb + 8) * W), yb * W); } if (B.avant) B.avant(b); pubs(b); return b; };
  return { niv, W, H, yg, yb, image, S };
}
