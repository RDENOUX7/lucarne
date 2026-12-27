/* LUCARNE : les stades, un par difficulté */
'use strict';

const STADES = [
  null,
  { nom: 'Le city', heure: 'matin', pelouse: ['#d8a171', '#d19867'], craie: '#fff6df', gardien: 'gege', motte: '#e6b98c' },
  { nom: 'Le municipal', heure: 'aprem', pelouse: ['#5cb35a', '#51a650'], craie: '#fdfbee', gardien: 'bastos' },
  { nom: 'Le grand stade', heure: 'soir', pelouse: ['#4b9c50', '#418f48'], craie: '#fbf3df', gardien: 'igor' },
  { nom: 'Le chaudron', heure: 'nuit', pelouse: ['#3a8a4c', '#317c43'], craie: '#eef4ea', gardien: 'mur' },
  { nom: 'Alexandrie', heure: 'aube', pelouse: ['#6ba85a', '#5f9c50'], craie: '#fffbe9', gardien: 'euclide' },
  // les mêmes, un autre jour
  { nom: 'Le city, la nuit', base: 1, nuit: 1, pelouse: ['#8a6a78', '#7f6070'], craie: '#e9e2f0', gardien: 'gege', motte: '#a98a92', habit: { accs: [{ id: 'bonnet', c: '#2b5fd9', c2: '#ffd23e' }], tenue: { c1: '#24406e', c2: '#ffd23e', m: 'bande', short: '#2a2f3d', bas: '#2a2f3d', bas2: '#2a2f3d', pieds: '#f4efe0', long: 1, ecusson: '#ffd23e', sponsor: false } } },
  { nom: 'Le municipal, sous la pluie', base: 2, pluie: 1, meteo: 'pluie', pelouse: ['#478f52', '#3e8249'], craie: '#e8f0ec', gardien: 'bastos', habit: { tenue: { c1: '#e8672a', c2: '#20202c', m: 'chevron', short: '#20202c', bas: '#e8672a', bas2: '#20202c', pieds: '#ffd23e', long: 1, ecusson: '#20202c' } } },
  { nom: 'Le grand stade, sous la neige', base: 3, neige: 1, meteo: 'neige', pelouse: ['#dfe8ee', '#cfdde6'], craie: '#e0573c', gardien: 'igor', motte: '#ffffff', habit: { accs: [{ id: 'bonnet', c: '#d8352f', c2: '#fffdf2' }], tenue: { c1: '#24242e', c2: '#7fd0f0', m: 'fines', short: '#24242e', bas: '#24242e', bas2: '#7fd0f0', pieds: '#ffd23e', long: 1, manche: '#24242e', ecusson: '#fffdf2' } } },
  { nom: 'Le chaudron en feu', base: 4, fumee: 1, pelouse: ['#3a7a4c', '#316e43'], craie: '#f4e6da', gardien: 'mur', habit: { tenue: { c1: '#3a3f4c', c2: '#8b94a0', m: 'briques', short: '#20242e', bas: '#3a3f4c', bas2: '#8b94a0', pieds: '#d8352f', long: 1, manche: '#3a3f4c', ecusson: '#ffd23e' } } },
  { nom: 'Crotone', heure: 'crépuscule', base: 6, pelouse: ['#5f9a5c', '#548e52'], craie: '#fff4e2', gardien: 'pythagore' },
  // chapitre 3
  { nom: 'La plage', base: 7, sable: 1, pelouse: ['#efd7a4', '#e9ce97'], craie: '#2b6fc0', gardien: 'gege', motte: '#f7e6bd', habit: { accs: [{ id: 'bob', c: '#fffdf2', c2: '#e0412f' }], tenue: { c1: '#2fa8b8', c2: '#ffe08a', m: 'fleurs', short: '#e0412f', bas: '#eec39a', bas2: '#eec39a', pieds: '#ffd23e', ecusson: false, sponsor: false, col: 'v', c3: '#ffe08a' } } },
  { nom: 'Le port', base: 8, quai: 1, pelouse: ['#c3b195', '#b8a689'], craie: '#fffdf2', gardien: 'bastos', motte: '#d9c9ad', habit: { accs: [{ id: 'bonnet', c: '#1d2f55', c2: '#1d2f55' }], tenue: { c1: '#fbfbf4', c2: '#1d2f55', m: 'cerceaux', short: '#1d2f55', bas: '#fbfbf4', bas2: '#1d2f55', pieds: '#e0412f', long: 1, manche: '#fbfbf4', ecusson: false, sponsor: false } } },
  { nom: 'Le grand stade, sous l’orage', base: 3, orage: 1, pluie: 1, meteo: 'orage', pelouse: ['#35724a', '#2d6641'], craie: '#d7e4ea', gardien: 'igor', habit: { tenue: { c1: '#ffd23e', c2: '#20202c', m: 'eclair', short: '#20202c', bas: '#ffd23e', bas2: '#20202c', pieds: '#fffdf2', long: 1, manche: '#ffd23e', ecusson: '#20202c' } } },
  { nom: 'Le chaudron, soir de tifo', base: 4, tifo: 1, pelouse: ['#3f8f50', '#368246'], craie: '#fbfbf4', gardien: 'mur', habit: { tenue: { c1: '#1f4a5c', c2: '#bfe6ee', m: 'briques', short: '#12303c', bas: '#1f4a5c', bas2: '#bfe6ee', pieds: '#ffd23e', long: 1, manche: '#1f4a5c', ecusson: '#ffd23e' } } },
  { nom: 'Syracuse', heure: 'heure bleue', base: 9, pelouse: ['#6a9a58', '#5d8d4d'], craie: '#fff6e0', gardien: 'archimede' }
];
/** le gardien du jour : le même homme, habillé pour la météo */
const gardienDe = niv => ({ ...GARDIENS[STADES[niv].gardien], ...(STADES[niv].habit || {}) });

const TONS = ['#f3cfac', '#e6b48a', '#c98f62', '#a56c43', '#7d4d2e', '#56341f'];

/** une tribune remplie ; exc : excitation 0 à 1 ; motif(col, rang) force une couleur ; carton : chacun lève un carton de cette couleur */
function foule(B, x0, x1, y0, rangs, g, o) {
  const pas = o.pas || 5, hp = o.hp || 5;
  for (let r = 0; r < rangs; r++) {
    const y = y0 + r * hp, f = o.fonce ? Math.max(0, (rangs - r) / rangs * o.fonce) : 0;
    B.rect(x0, y + 2, x1 - x0, hp, o.gradin ? (r % 2 ? o.gradin[0] : o.gradin[1]) : '#39424f');
    for (let x = x0 + (o.carton || r % 2 ? 0 : 2) - 2, n = 0; x < x1; x += pas, n++) {
      const a = g(), b = g(), c = g(), d = g(), e = g();
      if (o.allee && ((x - x0 + 300) % o.allee) < 5) { if (r % 2) B.rect(x, y + 3, pas, 1, o.marche || '#8b94a0'); continue; }
      if (a > (o.plein || 1)) continue;
      const dy = (o.exc && e < o.exc) ? -(1 + (d < .5 ? 1 : 0)) : (e < .12 && o.idx % 2 ? -1 : 0);
      let t = o.motif && o.motif(n, r, x, y); if (t && o.carton) { t = melange(t, o.nuit || '#141c2b', f * .4); const Y = y - 1.5 + (o.exc && dy ? -1.5 : o.idx % 2 && e < .06 ? -.5 : 0); B.rect(x, y - 2, 5, 7, plusSombre(t, .2)); B.rect(x, Y, 4.5, 4.5, t); continue; } if (!t) t = o.tenues[(b * o.tenues.length) | 0];
      let p = TONS[(c * TONS.length) | 0], h = d < .55 ? '#241a1c' : d < .8 ? '#5a3a24' : d < .92 ? '#c79a4b' : t;
      if (f) { t = melange(t, o.nuit || '#141c2b', f); p = melange(p, o.nuit || '#141c2b', f); h = melange(h, o.nuit || '#141c2b', f); }
      const Yy = y + dy, t2 = melange(t, '#141c2b', .22), p2 = melange(p, '#2a1020', .24);
      B.rect(x + .5, Yy + 1.5, 4, .5, t); B.rect(x, Yy + 2, 5, 4, t); B.rect(x + 3.5, Yy + 2, 1.5, 4, t2); if (d > .62 && d < .8) B.rect(x + 2, Yy + 2, 1, 3, melange(t, '#fffdf2', .5));
      B.rect(x + 1, Yy - .5, 3, 2, p); B.rect(x + 1.5, Yy + 1.5, 2, .5, p2); B.rect(x + 3, Yy, 1, 1.5, p2); B.rect(x + 1.5, Yy - 1.5, 2, .5, h); B.rect(x + 1, Yy - 1, 3, d < .3 ? 1 : .5, h); if (d > .94) B.rect(x + 1, Yy - 1.5, 3, 1.5, t2);
      if (dy && d > .3) { B.rect(x - .5, Yy - 1.5, 1, 4, p); B.rect(x + 4.5, Yy - 1.5, 1, 4, p); if (c > .84) { B.rect(x - .5, Yy - 3, 6, 1.5, o.tenues[(e * 97 | 0) % 2]); B.rect(x + 1.5, Yy - 3, 1.5, 1.5, '#fffdf2'); } }
      if (o.tel && e > .93 && ((o.idx + n) % 3 === 0)) { B.rect(x + 1.5, Yy - 3, 1.5, 1, '#ffffff'); }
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
  if (allume) B.halo(x + n * 2.5, y + 7, n * 5, '#fff3c8', .5, 1);
  for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { B.rect(x + i * 5, y + j * 5, 4, 4, '#2a3342'); B.rect(x + i * 5 + 1, y + j * 5 + 1, 2, 2, allume ? '#fffbe0' : '#b8c4cc'); }
}

/** le tifo : chaque spectateur tient un carton ; r compte les rangs du haut vers le bas */
function tifoDe(m, cols, kit) {
  const lumiere = c => { const v = parseInt(c.slice(1), 16); return ((v >> 16) * .3 + (v >> 8 & 255) * .59 + (v & 255) * .11) / 255; }, C = []; for (const k of m) { const G = L57[k]; for (let i = 0; i < G[0].length; i++) C.push(G.map(l => l[i] === '1')); C.push(null); } C.pop(); const x0 = Math.floor((cols - C.length) / 2), clair = lumiere(kit.c1) > lumiere(kit.c2) ? [kit.c1, kit.c2] : [kit.c2, kit.c1], fond = lumiere(clair[1]) > .62 ? '#1f2a4d' : clair[1], lettre = lumiere(clair[0]) < .5 ? '#fffdf2' : clair[0];
  return (n, r) => { const j = r - 10, c = C[n - x0]; if (r < 8) return r % 2 ? fond : lettre; if (r > 18) return (n >> 1) % 2 ? lettre : fond; return c && j >= 0 && j < 7 && c[j] ? lettre : fond; };
}
/**
 * Peint un stade. yg : ligne de but ; but : {x0,x1,yt}
 * renvoie { fond, foules:[calme], foulesExc:[], yf, bouge(g,t) }
 */
function peintStade(niv, W, H, yg, kit, semence = 7) {
  const S = STADES[niv], base = S.base || niv, g = graine(semence * 977 + base * 131), B = new Buf(W, H), supp = [kit.c1, kit.c2, kit.c1, kit.c2, kit.c1, kit.c2, '#f4efe0', '#2c3444', '#e0412f'];
  const yb = yg - 9; // pied des panneaux publicitaires
  let tribune = null; // {x0,x1,y0,rangs,o}
  const tr = [];
  if (base === 1) {
    const N = S.nuit ? c => melange(c, '#1c2452', .62) : c => c;
    B.degrade(0, 0, W, yb, S.nuit ? [[0, '#0d1236'], [.45, '#1c2258'], [.8, '#3f3a7c'], [1, '#7a5490']] : [[0, '#7cc4ea'], [.5, '#a9dbef'], [.8, '#d8eee6'], [1, '#f6ecd0']]);
    if (S.nuit) { for (let i = 0; i < 90; i++) { const x = g() * W, y = g() * (yb - 90); B.rect(x, y, .5, .5, g() < .3 ? '#fffbe0' : '#8f9ad0'); } B.halo(W * .8, yb - 128, 24, '#5a62a8', .7, 1); B.disc(W * .8, yb - 128, 8, '#f4efd6'); B.disc(W * .8 + 2, yb - 130, 1.6, '#d9d2b4'); B.disc(W * .8 - 3, yb - 125, 1.1, '#d9d2b4'); }
    else { B.disc(W * .8, yb - 120, 9, '#fff7d6'); B.halo(W * .8, yb - 120, 26, '#fff3c4', .55); B.disc(W * .8, yb - 120, 9, '#fffbe6'); }
    for (const [x, y, k, b_] of [[.2, 150, 1.1, '#d6ebf2'], [.62, 185, .8, '#cfe7f1'], [.95, 88, .7, '#dfeeea'], [.4, 250, 1.2, '#c5e2f0']]) nuage(B, W * x, yb - y, k, S.nuit ? '#2e3570' : '#ffffff', S.nuit ? '#252b62' : b_);
    const tour = (x, w, h, c, f) => { c = N(c); f = N(f); B.rect(x, yb - h, w, h, c); B.rect(x + w - 3, yb - h, 3, h, plusSombre(c, .12)); B.rect(x, yb - h, w, 2, plusClair(c, .25)); for (let j = yb - h + 5; j < yb - 6; j += 6) for (let i = x + 3; i < x + w - 5; i += 5) { B.rect(i, j, 3, 3, g() < (S.nuit ? .42 : .14) ? (g() < .3 ? '#ffc46a' : '#ffe9a8') : f); if (!S.nuit) B.rect(i, j, 3, .5, melange(f, '#1a2233', .3)); if (g() < .2) B.rect(i, j + 3, 3, 1, N(g() < .5 ? '#e0785a' : '#f7f1dd')); } };
    tour(-6, 34, 92, '#cfd6d2', '#94aab5'); tour(30, 22, 66, '#dcc9ad', '#a08f80'); tour(W - 46, 26, 104, '#d6d3c6', '#96a6b0'); tour(W - 22, 30, 74, '#d9bfa3', '#9b8676'); tour(W * .42, 30, 58, '#c8d3d6', '#8fa5b3');
    for (let i = 0; i < 9; i++) arbre(B, i * W / 8 + g() * 10 - 4, yb + 1, 30 + g() * 12, N(['#5f9f57', '#6fae5e', '#4f8f52'][i % 3]), g);
    // copains derrière le grillage
    const cop = [[.1, 0, 'boucles', '#d8352f'], [.2, 2, 'degrade', '#2b5fd9'], [.33, 4, 'afro', '#f4efe0'], [.68, 3, 'tresses', '#20202c'], [.8, 1, 'court', '#4fb3e8'], [.92, 5, 'crete', '#f6c945']];
    for (const [a, p, st, c] of cop) { const f = figure({ s: .68, pose: POSES[g() < .5 ? 'debout' : 'bras'], tenue: { c1: c, c2: '#fffdf2', short: '#39424f', bas: '#fffdf2', pieds: '#e0412f', ecusson: false }, peau: p, coiffe: { s: st, c: p === 1 ? '#7a4a28' : '#23191a' } }); if (S.nuit) for (let i = 0; i < f.b.d.length; i++) if (f.b.d[i]) f.b.d[i] = melange(f.b.d[i], '#1c2452', .42); B.colle(f.b, W * a - f.ox, yb + 3 - f.oy); }
    // grillage du city
    for (let x = -40; x < W + 40; x += 4.5) { B.seg(x, yb - 40, x + 40, yb, N('#5f828e'), .8, 1); B.seg(x + 40, yb - 40, x, yb, N('#5f828e'), .8, 1); }
    for (const y of [yb - 41, yb - 22, yb - 3]) { B.rect(0, y, W, 1.5, N('#86a7b0')); B.rect(0, y, W, .5, N('#b4ccd2')); B.rect(0, y + 1.5, W, .5, N('#3e5a66')); }
    for (let x = 14; x < W; x += 48) { B.rect(x, yb - 44, 3, 46, N('#9ab8bf')); B.rect(x + .5, yb - 44, .5, 46, N('#cfe0e4')); B.rect(x + 2, yb - 44, 1, 46, N('#4b6a75')); }
    if (S.nuit) for (const x of [W * .1, W * .9]) { B.rect(x - 1, yb - 104, 2, 106, '#39406e'); B.rect(x - .5, yb - 104, .5, 106, '#6a74ae'); const d = x < W / 2 ? 1 : -1; B.rect(d > 0 ? x : x - 13, yb - 105, 13, 1.5, '#39406e'); B.halo(x + d * 11, yb - 100, 34, '#ffe9a8', .9, 1); B.rect(x + d * 11 - 4, yb - 104, 8, 2.5, '#fff6d2'); }
  } else if (base === 2) {
    B.degrade(0, 0, W, yb, S.pluie ? [[0, '#5a6b84'], [.5, '#7d8ea3'], [1, '#b6c3cc']] : [[0, '#3fa2e0'], [.45, '#69bdeb'], [1, '#c3e8f3']]);
    const P = S.pluie ? c => melange(c, '#54637a', .42) : c => c;
    for (const [x, y, k, b_] of [[.16, 120, 1.3, '#cfe8f4'], [.8, 158, 1.5, '#c3e2f2'], [.55, 220, 1, '#b9def2'], [.98, 96, .8, '#d6edf5'], [.2, 270, 1.4, '#aed8f0'], ...(S.pluie ? [[.4, 180, 2.2, 0], [.9, 230, 2.4, 0], [0, 210, 2, 0], [.62, 118, 1.7, 0]] : [])]) nuage(B, W * x, yb - y, k, S.pluie ? '#8d9bae' : '#ffffff', S.pluie ? '#76869b' : b_);
    B.ell(W * .15, yb + 6, 90, 40, P('#8cc3a1')); B.ell(W * .85, yb + 10, 110, 52, P('#7fbb98')); B.ell(W * .5, yb + 14, 120, 44, P('#93c9a2'));
    // village
    const mais = (x, w, h, c, t) => { c = P(c); t = P(t); B.rect(x, yb - h, w, h, c); B.rect(x + w - 3, yb - h, 3, h, plusSombre(c, .14)); B.poly([[x - 2, yb - h], [x + w / 2, yb - h - w * .42], [x + w + 2, yb - h]], t); B.rect(x + 2, yb - h + 4, 3, 3, '#5b7487'); B.rect(x + w - 5, yb - h + 4, 3, 3, '#5b7487'); };
    mais(4, 18, 26, '#f3e4c8', '#c4553c'); mais(W - 24, 20, 28, '#efe0c9', '#b84b38'); mais(W - 44, 15, 24, '#e6d3b4', '#c4553c');
    { const x = 27; B.rect(x, yb - 52, 10, 52, '#e9dcc2'); B.rect(x + 7, yb - 52, 3, 52, '#cdbd9e'); B.poly([[x - 1, yb - 52], [x + 5, yb - 74], [x + 11, yb - 52]], '#5c6f86'); B.rect(x + 4, yb - 78, 1, 5, ENCRE); B.rect(x + 3, yb - 76, 3, 1, ENCRE); B.disc(x + 5, yb - 44, 2.4, '#fffdf2'); }
    for (let i = 0; i < 12; i++) arbre(B, i * W / 11 + g() * 8 - 4, yb + 1, 20 + g() * 9, P(['#3f8d4e', '#4f9e55', '#357f49'][i % 3]), g);
    // petite tribune couverte
    const tx = Math.round(W / 2 - 62), tw = 124; B.rect(tx, yb - 44, tw, 44, '#4a5563');
    tr.push({ x0: tx + 3, x1: tx + tw - 3, y0: yb - 33, rangs: 5, o: { plein: .8, tenues: ['#e0412f', '#f4efe0', kit.c1, kit.c2, '#f6c945', '#3f8d4e', '#c9ced6', '#7b5ea7'], gradin: ['#7f8b99', '#6c7886'], parapluie: S.pluie } });
    B.avant = b => { if (S.pluie) { const q = graine(9); for (let i = 0; i < 13; i++) { const x = tx + 6 + q() * (tw - 12), y = yb - 32 + q() * 18, c = ['#e0412f', '#2b5fd9', '#ffd23e', '#20283a', kit.c2][i % 5], ra = rampe(c); b.rect(x - .25, y, .5, 7, '#20283a'); b.ell(x, y, 6, 4.5, (a, z) => z > .05 ? 0 : ra[a < -.4 ? 3 : Math.abs(a - .1) < .06 ? 1 : a > .5 ? 1 : 2]); } } b.poly([[tx - 8, yb - 41], [tx - 2, yb - 50], [tx + tw + 2, yb - 50], [tx + tw + 8, yb - 41]], '#d8493a'); b.rect(tx - 8, yb - 41, tw + 16, 2, '#9c2f29'); for (let i = 0; i < tw + 14; i += 8) b.rect(tx - 7 + i, yb - 49, 4, 8, '#f4efe0'); for (const x of [tx + 1, tx + tw / 3 | 0, tx + tw * 2 / 3 | 0, tx + tw - 3]) { b.rect(x, yb - 40, 2, 40, '#dfe5ea'); b.rect(x + 1, yb - 40, 1, 40, '#9aa6b2'); } };
  } else if (base === 3) {
    B.degrade(0, 0, W, yb, S.orage ? [[0, '#141a2c'], [.4, '#2a3450'], [.75, '#4c5a78'], [1, '#7f8ea2']] : S.neige ? [[0, '#46587e'], [.4, '#7488a8'], [.75, '#a9b8ca'], [1, '#d6dfe6']] : [[0, '#463a78'], [.3, '#8a4c86'], [.55, '#d8606e'], [.78, '#f6995c'], [1, '#fbd27c']]);
    if (S.orage) for (const [x, y, k] of [[.1, 128, 2.2], [.42, 150, 2.6], [.78, 132, 2.4], [1, 168, 2], [.25, 196, 2.8], [.62, 214, 3], [.95, 246, 2.6], [.05, 262, 2.6], [.45, 280, 3]]) nuage(B, W * x, yb - y, k, '#3a4560', '#232c44');
    else if (!S.neige) for (let i = 0; i < 5; i++) { const y = yb - 130 - i * 26, x = g() * W; B.rect(x - 30, y, 60 + g() * 30, 1, '#f7b27a'); B.rect(x - 20, y + 2, 44, 1, '#f3a071'); }
    const ht = 86;
    tr.push({ x0: 0, x1: W, y0: yb - ht + 6, rangs: 16, o: { plein: .97, allee: 48, tenues: supp, gradin: S.neige ? ['#c3ced8', '#aebbc8'] : ['#6f7a8a', '#5f6a7a'], fonce: S.orage ? .5 : .38, nuit: S.neige ? '#4a5a78' : S.orage ? '#1c2540' : '#3a2c5a' } });
    B.avant = b => {
      // séparation des deux étages, puis toit
      b.rect(0, yb - ht + 40, W, 7, '#e9e2d2'); b.rect(0, yb - ht + 47, W, 2, '#3a3350'); { const m = 'LUCARNE   LUCARNE   LUCARNE   '; let x = 3; while (x < W) { mot(b, 'ALLEZ', x, yb - ht + 41, '#d8493a'); x += 34; } }
      b.poly([[0, yb - ht - 12], [W, yb - ht - 12], [W, yb - ht + 2], [0, yb - ht + 2]], '#2c2547'); b.rect(0, yb - ht - 13, W, 2, '#f6b56a'); for (let x = 0; x < W; x += 9) { b.seg(x, yb - ht + 1, x + 4, yb - ht - 9, '#55487a'); b.seg(x + 4, yb - ht - 9, x + 9, yb - ht + 1, '#55487a'); } b.rect(0, yb - ht + 2, W, 2, '#1d1832'); if (S.neige) { const q = graine(3); for (let x = 0; x < W; x += 1) b.rect(x, yb - ht - 16 + Math.sin(x * .2) * .8 + q() * .6, 1, 4.5 - Math.sin(x * .2) * .8, x % 3 ? '#ffffff' : '#eaf1f6'); for (let x = 4; x < W; x += 5 + q() * 7) b.rect(x, yb - ht + 3.5, 1, 1.5 + q() * 4, '#dcecf5'); }
      for (const x of [W * .1, W * .5 - 12, W * .9 - 25]) projecteur(b, x | 0, yb - ht - 30, 5, 1);
      for (const x of [W * .1 + 12, W * .5, W * .9 - 13]) b.rect(x | 0, yb - ht - 14, 2, 4, '#2c2547');
    };
  } else if (base === 4) {
    B.degrade(0, 0, W, yb, [[0, '#0b1030'], [.5, '#141b45'], [1, '#2a2a5e']]);
    for (let i = 0; i < 120; i++) { const x = g() * W, y = g() * (yb - 110), q = g(); B.rect(x, y, q > .93 ? 1 : .5, q > .93 ? 1 : .5, q < .3 ? '#fffbe0' : '#7f8cc0'); }
    B.halo(W * .22, yb - 230, 20, '#3a4590', .8, 1); B.disc(W * .22, yb - 230, 9, '#f2ecd0'); B.disc(W * .22 + 3, yb - 232, 8, '#111741');
    const ht = 110;
    const tif = S.tifo ? tifoDe('ALLEZ', Math.ceil(W / 5) + 1, kit) : (n, r) => { const m = Math.floor((n + r) / 4) % 2; return r > 9 ? (m ? kit.c1 : kit.c2) : null; };
    tr.push({ x0: 0, x1: W, y0: yb - ht + 6, rangs: 21, o: { plein: 1, tenues: supp, gradin: ['#2b3350', '#232a45'], fonce: .55, nuit: '#0f1433', tel: 1, motif: tif, carton: S.tifo } });
    B.avant = b => {
      b.rect(0, yb - ht - 6, W, 8, '#1a2040'); b.rect(0, yb - ht - 7, W, 1, '#5a6bb0'); b.rect(0, yb - ht + 2, W, 1, '#0a0e22');
      // bâche
      const bw = Math.min(150, W - 30), bx = (W - bw) >> 1; b.rect(bx, yb - ht + 25, bw, 11, '#f4efe0'); b.rect(bx, yb - ht + 35, bw, 1, '#b9b39f'); const m = S.fumee ? 'ICI ON NE LACHE RIEN' : S.tifo ? 'CE SOIR ON ECRIT L HISTOIRE' : 'PERSONNE NE PASSE LE MUR', w = largeurMot(m); mot(b, m, (W - w) >> 1, yb - ht + 28, '#d8352f');
      for (const x of [W * .16, W * .84 - 30]) { b.halo(x + 14, yb - ht - 26, 36, '#c9d4ff', 1, 1); projecteur(b, x | 0, yb - ht - 33, 6, 1); b.rect((x + 13) | 0, yb - ht - 18, 3, 12, '#1a2040'); }
      if (S.tifo) for (const [x, y, k, c] of [[.1, 60, 30, '#3f9fe8'], [.9, 58, 30, '#3f9fe8'], [.5, 100, 26, '#7ff0e0']]) b.halo(W * x, yb - y, k * 1.4, c, .55, 1);
      if (S.fumee) for (const [x, y, k] of [[.14, 92, 26], [.3, 78, 30], [.56, 96, 32], [.8, 82, 28], [.95, 100, 24]]) b.halo(W * x, yb - y, k * 1.5, '#e2603a', .8, 1);
      for (const [x, y] of S.fumee ? [[W * .06, yb - 40], [W * .19, yb - 28], [W * .33, yb - 46], [W * .5, yb - 26], [W * .67, yb - 44], [W * .82, yb - 30], [W * .95, yb - 48]] : S.tifo ? [[W * .035, yb - 74], [W * .965, yb - 78]] : [[W * .08, yb - 40], [W * .9, yb - 48], [W * .33, yb - 30], [W * .7, yb - 26]]) { b.halo(x, y - 8, 20, '#ff8a5c', .9, 1); b.halo(x, y - 4, 12, '#ff4f3a', 1.3, 1); b.disc(x, y, 1.6, '#fff3c4'); b.rect(x - .5, y, 1, 4, '#c3ccd6'); }
    };
  } else if (base === 6) {
    B.degrade(0, 0, W, yb, [[0, '#1d1a4a'], [.3, '#4a2f74'], [.55, '#a3487c'], [.75, '#ee7f62'], [.9, '#fbbd6c'], [1, '#fde0a0']]);
    for (let i = 0; i < 60; i++) B.rect(g() * W, g() * (yb - 170), .5, .5, g() < .3 ? '#ffffff' : '#c4b4ec');
    for (let i = 0; i < 6; i++) { const y = yb - 120 - i * 19, x = g() * W, l = 40 + g() * 50; B.ell(x, y, l, 1.6, i % 2 ? '#c25a80' : '#d97a78'); B.ell(x + 8, y - 1, l * .6, 1, '#f3a487'); }
    // la mer, avec le reflet du soleil
    B.halo(W * .24, yb - 66, 44, '#fff0b4', 1.1, 1); B.disc(W * .24, yb - 66, 10, '#fff3c8'); B.degrade(0, yb - 66, W, 26, [[0, '#8a5a98'], [.5, '#4f4a8c'], [1, '#33407a']]);
    for (let i = 0; i < 90; i++) { const y = yb - 65 + g() * 24, k = Math.max(0, 1 - Math.abs(g() - .5) * 2); B.rect(W * .24 - 9 * k + (g() - .5) * 18, y, 2 + g() * 6, .5, g() < .6 ? '#ffe0a0' : '#ffb47a'); B.rect(g() * W, y, 2 + g() * 6, .5, g() < .5 ? '#a87ab0' : '#5f5aa0'); }
    // le cap et son temple
    B.poly([[W * .46, yb - 40], [W * .56, yb - 58], [W * .66, yb - 63], [W + 4, yb - 60], [W + 4, yb - 36], [W * .46, yb - 36]], '#8a5a52'); B.poly([[W * .52, yb - 48], [W * .64, yb - 60], [W + 4, yb - 58], [W + 4, yb - 54], [W * .66, yb - 55], [W * .54, yb - 45]], '#c08a62');
    { const x0 = Math.round(W * .62), w = Math.round(W * .34), y1 = yb - 60, h = 34, n = 6; B.rect(x0 - 4, y1 - 2, w + 8, 3, '#e9c79a'); B.rect(x0 - 2, y1 - 4, w + 4, 2.5, '#f6dcb0'); B.rect(x0 - 2, y1 - h - 10, w + 4, 7, '#f0cfa0'); B.rect(x0 - 2, y1 - h - 10, w + 4, .5, '#fff0cc'); for (let i = 0; i < 9; i++) B.rect(x0 + 1 + i * (w - 2) / 9, y1 - h - 8, 2, 3.5, '#b98262');
      B.poly([[x0 - 5, y1 - h - 10], [x0 + w / 2, y1 - h - 24], [x0 + w + 5, y1 - h - 10]], '#f6dcb0'); B.poly([[x0 + 3, y1 - h - 11], [x0 + w / 2, y1 - h - 21], [x0 + w - 3, y1 - h - 11]], '#c98f6c'); B.disc(x0 + w / 2, y1 - h - 14.4, 2.4, '#f6dcb0');
      for (let i = 0; i < n; i++) { const x = x0 + 2 + i * (w - 8) / (n - 1); for (let a = 0; a < 10; a++) B.rect(x - 2 + a * .5 + (a > 5 ? 0 : 0), y1 - h, .5, h - 3.5, ['#fff0cc', '#fbe4ba', '#f2d2a2', '#fbe4ba', '#e6bf90', '#eecb9a', '#cf9d78', '#d9aa80', '#a87262', '#a87262'][a]); B.rect(x - 3, y1 - h - 3.5, 7, 2, '#fff0cc'); B.rect(x - 2.5, y1 - h - 1.5, 6, 1.5, '#dcb084'); } }
    const olivier = (x, y, h) => { B.poly([[x - 2, y], [x - 1, y - h * .5], [x + 1.4, y - h * .5], [x + 2.4, y]], '#5a4038'); for (const [a, b_, r_] of [[-6, .7, 6], [5, .72, 6.4], [0, .92, 7], [-2, .6, 5], [8, .56, 4.4]]) { B.disc(x + a, y - h * b_, r_, '#3f5a4a'); B.disc(x + a - 1.2, y - h * b_ - 1.4, r_ * .72, '#5f7c5e'); B.disc(x + a - 2, y - h * b_ - 2.4, r_ * .34, '#9aa878'); } }; olivier(W * .5, yb - 40, 26); olivier(14, yb - 38, 34); olivier(W * .37, yb - 38, 20);
    const ht = 44; B.rect(0, yb - ht - 2, W, ht + 2, '#d9b98c');
    tr.push({ x0: 0, x1: W, y0: yb - ht + 6, rangs: 8, o: { plein: .9, allee: 52, marche: '#f3dcb4', tenues: ['#f7f1de', '#efe2c2', '#7a3fa0', '#f7f1de', '#c4553c', '#d98a5b', '#4f6aa8', '#e8c56a'], gradin: ['#c9a678', '#dbbb8e'], fonce: .16, nuit: '#5a3a5e' } });
    B.avant = b => { for (const x of [11, W - 12]) { b.rect(x - 3, yb - 58, 7, 60, '#b98a68'); b.rect(x - 3, yb - 58, 1.5, 60, '#e9c79a'); b.rect(x + 2.5, yb - 58, 1.5, 60, '#8a5f50'); b.rect(x - 5, yb - 61, 11, 3, '#f0cfa0'); b.ell(x + .5, yb - 63, 6.5, 3, '#8a5f50'); b.halo(x + .5, yb - 72, 26, '#ff9a4c', 1, 1); b.poly([[x - 4, yb - 64], [x - 3, yb - 71], [x - 1, yb - 68], [x + .5, yb - 78], [x + 2.4, yb - 69], [x + 4, yb - 72], [x + 5, yb - 64]], '#ff7a2c'); b.poly([[x - 2, yb - 64], [x - 1, yb - 69], [x + .5, yb - 73], [x + 2, yb - 68], [x + 3, yb - 64]], '#ffd23e'); } };
  } else if (base === 7) { // la plage : le large, les parasols, les copains sur leur serviette
    B.degrade(0, 0, W, yb, [[0, '#3fa9e2'], [.5, '#7ccdf0'], [.82, '#c4ebf2'], [1, '#e6f6ee']]);
    B.halo(W * .78, yb - 150, 40, '#fff6c8', .9); B.disc(W * .78, yb - 150, 11, '#fff3b0'); B.disc(W * .78, yb - 150, 9, '#fffbe2');
    for (const [x, y, k, b_] of [[.2, 172, 1.2, '#d3ecf5'], [.5, 214, .9, '#c5e6f3'], [.94, 108, .7, '#d9eff3'], [.06, 262, 1.3, '#b5dff1']]) nuage(B, W * x, yb - y, k, '#ffffff', b_);
    const hm = yb - 62; B.degrade(0, hm, W, 40, [[0, '#2f86b8'], [.4, '#3aa3c4'], [.8, '#6fd0cf'], [1, '#a8e6d8']]); for (let i = 0; i < 90; i++) { const y = hm + 1 + g() * 34, q = (y - hm) / 34; B.rect(g() * W, y, 2 + q * 7 * g(), .5, g() < .6 ? '#d6f4f2' : '#2a7fae'); }
    B.poly([[-4, hm], [W * .1, hm - 9], [W * .22, hm - 5], [W * .33, hm]], '#7fa8a0'); B.poly([[-4, hm], [W * .08, hm - 5], [W * .2, hm]], '#93b8a4'); // une île au loin
    const voile = (x, y, k, c) => { B.poly([[x, y - 13 * k], [x, y - 1], [x + 7 * k, y - 1]], c); B.poly([[x - 1, y - 11 * k], [x - 1, y - 1], [x - 5 * k, y - 1]], '#fffdf2'); B.rect(x - .5, y - 14 * k, .5, 14 * k, '#5a4038'); B.poly([[x - 6 * k, y], [x + 8 * k, y], [x + 5 * k, y + 2.4 * k], [x - 4 * k, y + 2.4 * k]], '#e0412f'); }; voile(W * .56, hm + 6, 1.1, '#ffd23e'); voile(W * .9, hm + 3, .8, '#fffdf2'); voile(W * .4, hm + 2, .6, '#ff9ec2');
    // l'écume, puis le sable
    B.rect(0, yb - 24, W, 26, '#f0dba8'); for (let x = -8; x < W + 8; x += 1) { const y = yb - 24 + Math.sin(x * .09) * 2 + Math.sin(x * .23) * .8; B.rect(x, y - 1.5, 1, 1.5, '#ffffff'); B.rect(x, y, 1, 2.5, '#d9c28e'); }
    const paras = (x, y, r, c1, c2) => { B.rect(x - .5, y - r * 1.5, 1, r * 1.5, '#7a5a3a'); B.ell(x, y + .5, r * .9, 1.6, '#d2ba84'); const ra = rampe(c1), rb = rampe(c2); B.ell(x, y - r * 1.35, r, r * .72, (a, z) => z > .04 ? 0 : (Math.floor((a / Math.max(.2, Math.sqrt(1 - z * z)) + 1) * 3.2) % 2 ? ra : rb)[a < -.35 ? 3 : a > .45 ? 1 : 2]); B.rect(x - .5, y - r * 2.1, 1, 1.5, '#fffdf2'); }, serv = (x, y, c, d) => { B.poly([[x, y], [x + 17, y], [x + 20, y + 4], [x + 2, y + 4]], c); for (let i = 3; i < 16; i += 5) B.poly([[x + i, y], [x + i + 2, y], [x + i + 4, y + 4], [x + i + 2, y + 4]], d); };
    serv(W * .06, yb - 10, '#e0412f', '#fffdf2'); serv(W * .3, yb - 8, '#2b5fd9', '#ffd23e'); serv(W * .63, yb - 9, '#ff9ec2', '#fffdf2'); serv(W * .85, yb - 7, '#4fc06a', '#fffdf2');
    paras(W * .15, yb - 6, 13, '#e0412f', '#fffdf2'); paras(W * .38, yb - 9, 11, '#ffd23e', '#2fa8b8'); paras(W * .72, yb - 8, 13, '#2b5fd9', '#fffdf2'); paras(W * .95, yb - 5, 12, '#ff7a2c', '#ffd23e');
    { const x = Math.round(W * .47), w = 34, h = 25, y = yb - 4; B.rect(x, y - h, w, h, '#c98a4c'); for (let i = 0; i < w; i += 4) B.rect(x + i, y - h, .5, h, '#a86c38'); B.rect(x + 4, y - h + 8, w - 8, 9, '#4a2f1c'); B.rect(x + 2, y - 8, w - 4, 2, '#e8b274'); B.poly([[x - 5, y - h + 1], [x + 4, y - h - 9], [x + w - 4, y - h - 9], [x + w + 5, y - h + 1]], '#e8c56a'); for (let i = 0; i < 30; i++) B.seg(x - 4 + g() * (w + 6), y - h - 1 - g() * 6, x - 5 + g() * (w + 8), y - h + 2, '#c9a24a', 1, 1); mot(B, 'GLACES', x + 6, y - h + 2, '#fffdf2'); B.poly([[x + 27, y - 20], [x + 31, y - 20], [x + 29, y - 13]], '#e8b274'); B.disc(x + 29, y - 21.6, 2.4, '#ff9ec2'); }
    const cop = [[.1, 0, 'long', '#ffd23e', 'assis'], [.33, 4, 'afro', '#e0412f', 'assis'], [.66, 2, 'boucles', '#4fb3e8', 'joie'], [.8, 5, 'tresses', '#fffdf2', 'hanches'], [.9, 1, 'frange', '#ff7a2c', 'assis']];
    for (const [a, p, st, c, po] of cop) { const f = figure({ s: .66, pose: POSES[po], tenue: { c1: c, c2: '#fffdf2', short: c === '#e0412f' ? '#2b5fd9' : '#e0412f', bas: TONS[p], pieds: TONS[p], ecusson: false, sponsor: false }, peau: p, coiffe: { s: st, c: p === 1 ? '#7a4a28' : '#23191a' } }); B.colle(f.b, W * a - f.ox, yb - 2 - f.oy); }
    const palmier = (x, y, h, d) => { for (let i = 0; i < h; i++) { const u = i / h; B.rect(x + Math.sin(u * 1.5) * 9 * d - 1.5, y - i, 4 - u * 1.4, 1, i % 4 ? '#a87a48' : '#80572f'); } const tx = x + 9 * d, ty = y - h; for (const a of [-2.8, -2.2, -1.5, -.9, -.3, .5, 2.6]) for (let i = 0; i < 22; i++) { const u = i / 22, X = tx + Math.cos(a) * i, Y = ty + Math.sin(a) * i * .8 + u * u * 13; B.rect(X, Y, 2.4, 2.4 - u, i % 3 ? '#4fa84a' : '#3a8a3c'); if (i > 4) B.rect(X, Y + 2, .8, 3 * (1 - u) + 1, '#3a8a3c'); } for (const [a, b_] of [[-2, 3], [2.4, 3.6], [.4, 5]]) B.disc(tx + a, ty + b_, 1.8, '#7a4a24'); };
    B.avant = b => { void b; }; palmier(6, yb + 1, 74, 1); palmier(W - 9, yb + 1, 62, -1);
  } else if (base === 8) { // le port : les façades, les mâts, la colline et sa statue dorée
    B.degrade(0, 0, W, yb, [[0, '#3a78c0'], [.45, '#8fc0dc'], [.75, '#f6d9a8'], [1, '#fbe8c4']]);
    for (const [x, y, k, b_] of [[.2, 190, 1.2, '#f3dcc4'], [.7, 230, 1.4, '#d9dfe6'], [.95, 160, .8, '#f0d4b4'], [.45, 268, 1.3, '#bcd4e2']]) nuage(B, W * x, yb - y, k, '#fff8ea', b_);
    // la colline, l'église rayée et la statue
    B.poly([[W * .34, yb - 50], [W * .5, yb - 78], [W * .62, yb - 88], [W * .74, yb - 80], [W * .92, yb - 58], [W + 4, yb - 50], [W + 4, yb - 30], [W * .34, yb - 30]], '#a8a878'); B.poly([[W * .44, yb - 56], [W * .58, yb - 82], [W * .66, yb - 84], [W * .7, yb - 60]], '#bcb888');
    { const x = Math.round(W * .61), y = yb - 86, bande = (x0, y0, w, h) => { for (let j = 0; j < h; j += 2) B.rect(x0, y0 + j, w, 2, (j / 2) % 2 ? '#d9cbb0' : '#f6ecd6'); B.rect(x0 + w - 1.5, y0, 1.5, h, '#b9a98a'); }; bande(x, y - 13, 22, 14); B.ell(x + 15, y - 13, 5.4, 4.4, '#c9bca0'); B.ell(x + 14, y - 14, 4, 3, '#e6dac0'); bande(x - 1, y - 30, 8, 30); B.rect(x + 1, y - 25, 4, 6, '#6b5a4a'); B.rect(x + .5, y - 36, 6, 6, '#f6ecd6'); B.rect(x + 2, y - 40, 3, 4, '#e6dac0'); B.halo(x + 3.5, y - 46, 12, '#fff0a8', .7); B.poly([[x + 1.4, y - 40], [x + 2, y - 48], [x + 5, y - 48], [x + 5.8, y - 40]], '#ffcf3a'); B.disc(x + 3.5, y - 49.4, 1.5, '#ffe27a'); B.rect(x + 1, y - 47, 1.4, 2.6, '#ffe27a'); }
    // les façades du quai
    let fx = -4, i0 = 0; const FA = ['#f0b87a', '#f6d9a0', '#e89a6c', '#f3e2bf', '#e6a88c', '#f0c98a', '#d98f6a']; while (fx < W + 4) { const w = 19 + (g() * 9 | 0), h = 40 + (g() * 15 | 0), c = FA[i0 % FA.length], y = yb - 8 - h; B.rect(fx, y, w, h, c); B.rect(fx + w - 1.5, y, 1.5, h, plusSombre(c, .2)); B.rect(fx - 1, y - 2.5, w + 1.5, 3, '#c4553c'); B.rect(fx - 1, y - 2.5, w + 1.5, 1, '#de7352'); for (let yy = y + 5; yy < yb - 18; yy += 9) for (let xx = fx + 3; xx < fx + w - 4; xx += 6) { const v = ['#5f8f7a', '#4f7aa0', '#8a5a4a'][i0 % 3]; B.rect(xx, yy, 3, 5, '#5a5048'); B.rect(xx - 1, yy, 1, 5, v); B.rect(xx + 3, yy, 1, 5, v); if (g() < .24) B.rect(xx, yy, 3, 5, '#ffe9a8'); } B.rect(fx + 2, yb - 17, w - 5, 9, ['#e0412f', '#2b5fd9', '#3f8d4e', '#ffd23e'][i0 % 4]); for (let k = 0; k < w - 5; k += 4) B.rect(fx + 2 + k, yb - 17, 2, 4, '#fffdf2'); fx += w; i0++; }
    // l'eau, les coques et les mâts
    B.degrade(0, yb - 22, W, 24, [[0, '#2f6a8a'], [1, '#4f94a8']]); for (let i = 0; i < 80; i++) B.rect(g() * W, yb - 21 + g() * 20, 2 + g() * 6, .5, g() < .4 ? '#ffe2ae' : g() < .5 ? '#8fc6cf' : '#255a78');
    const barque = (x, c, h, l = 19) => { const y = yb - 9; B.rect(x + l * .45, y - h, 1, h, '#8a6a4a'); B.rect(x + l * .45, y - h, .5, h, '#d9b88a'); B.seg(x + l * .47, y - h + 2, x + l, y - 2, '#e9e2d2', .8, 1); B.seg(x + l * .45, y - h + 2, x, y - 2, '#e9e2d2', .8, 1); B.rect(x + l * .48, y - 9, l * .42, 1.4, '#fffdf2'); B.poly([[x - 2, y - 4], [x + l + 3, y - 5], [x + l - 1, y + 3], [x + 2, y + 3]], c); B.poly([[x - 2, y - 4], [x + l + 3, y - 5], [x + l + 2.4, y - 3], [x - 1.4, y - 2]], '#fffdf2'); B.rect(x + 3, y + 3, l - 5, .5, '#1f4a62'); }; [['#2b5fd9', 44], ['#e0412f', 36], ['#fbfbf4', 52], ['#ffd23e', 40], ['#3f8d4e', 47], ['#e8792f', 38], ['#1d2f55', 50], ['#4fb3e8', 42]].forEach(([c, h], i) => barque(i * (W - 6) / 7.4 - 8, c, h));
    tr.push({ x0: 0, x1: W, y0: yb - 9, rangs: 1, o: { plein: .8, tenues: ['#e0412f', '#f4efe0', kit.c1, kit.c2, '#f6c945', '#4fb3e8', '#c9ced6', '#ffffff'], gradin: ['#a8977a', '#a8977a'] } });
    B.avant = b => { for (let x = 9; x < W; x += 31) { b.rect(x - 2, yb - 9, 5, 10, '#3a4456'); b.rect(x - 2, yb - 9, 1.5, 10, '#5f6d84'); b.ell(x + .5, yb - 9, 3.6, 1.6, '#6f7d94'); } for (const x of [W * .12, W * .88]) { b.rect(x - 1, yb - 62, 2, 62, '#2a3346'); b.rect(x - .5, yb - 62, .5, 62, '#5f6d84'); b.rect(x - 5, yb - 63, 10, 1.5, '#2a3346'); for (const d of [-5, 3]) { b.halo(x + d + 1, yb - 59, 13, '#ffe9a8', .7, 1); b.rect(x + d, yb - 62, 3, 4, '#fff6d2'); } } };
  } else if (base === 9) { // Syracuse : le théâtre grec, la mer, et l'Etna qui rougeoie
    B.degrade(0, 0, W, yb, [[0, '#0f1f4c'], [.3, '#1f4a7c'], [.55, '#4f86a0'], [.75, '#e0a47c'], [.9, '#f8cf90'], [1, '#fce6b4']]);
    for (let i = 0; i < 70; i++) B.rect(g() * W, g() * (yb - 175), .5, .5, g() < .3 ? '#ffffff' : '#a9c4ec');
    { // l'Etna, sa neige et son panache
      const x = W * .34, y = yb - 48, h = 72; for (let i = 0; i < 16; i++) { const u = i / 16, r = 5 + u * 13; B.disc(x + 2 + u * u * 54 + Math.sin(i * 1.7) * 3, y - h - 5 - u * 40, r, melange('#8a6a78', '#3a5478', u)); } for (let i = 0; i < 9; i++) { const u = i / 9; B.disc(x + 1 + u * u * 22, y - h - 4 - u * 17, 3.4 + u * 4, melange('#ffb070', '#c2788a', u)); }
      B.halo(x + 1, y - h, 24, '#ff7a3c', 1, 1); B.poly([[x - 92, y], [x - 58, y - 22], [x - 30, y - 48], [x - 9, y - h], [x + 10, y - h], [x + 30, y - 50], [x + 62, y - 24], [x + 104, y]], '#4a5a7c'); B.poly([[x + 10, y - h], [x + 30, y - 50], [x + 62, y - 24], [x + 104, y], [x + 20, y], [x + 4, y - h + 6]], '#3a4868');
      B.poly([[x - 9, y - h], [x + 10, y - h], [x + 21, y - 58], [x + 15, y - 55], [x + 10, y - 60], [x + 4, y - 52], [x - 2, y - 59], [x - 8, y - 53], [x - 14, y - 59], [x - 20, y - 57]], '#e6eef6'); B.poly([[x + 3, y - h], [x + 10, y - h], [x + 21, y - 58], [x + 15, y - 55], [x + 10, y - 60]], '#b9cadd'); B.rect(x - 8, y - h - 1, 17, 1.5, '#ffb52e'); for (const [a, b_] of [[-1, 9], [-2, 14], [0, 20], [-1.6, 26]]) B.rect(x + a, y - h + b_ - 8, 1.6, 6, b_ > 18 ? '#e0412f' : '#ff7a2c'); }
    B.degrade(0, yb - 50, W, 14, [[0, '#e0a888'], [.4, '#5f94ac'], [1, '#2f6488']]); for (let i = 0; i < 46; i++) B.rect(g() * W, yb - 49 + g() * 12, 2 + g() * 7, .5, g() < .55 ? '#ffd9a0' : '#8fc0cc');
    // le citronnier, à gauche et à droite
    const citron = (x, y, h) => { B.poly([[x - 1.6, y], [x - .8, y - h * .5], [x + 1, y - h * .5], [x + 1.8, y]], '#6b4a32'); for (const [a, b_, r_] of [[-7, .62, 7], [6, .64, 7], [0, .84, 8.4], [-3, .5, 6], [4, .5, 5.4]]) { B.disc(x + a, y - h * b_, r_, '#2f6a44'); B.disc(x + a - 1.4, y - h * b_ - 1.6, r_ * .7, '#4a9050'); } for (const [a, b_] of [[-8, .56], [-3, .7], [3, .6], [8, .7], [-5, .86], [2, .92], [6, .5], [-1, .5]]) { B.ell(x + a, y - h * b_, 1.9, 1.5, '#ffd23e'); B.rect(x + a - 1, y - h * b_ - 1, 1, .5, '#fff6b8'); } };
    const ht = 40; citron(18, yb - ht + 3, 36); citron(W - 17, yb - ht + 3, 40); citron(W * .7, yb - ht + 2, 26);
    // les gradins de pierre, taillés en arc
    for (let r = 0; r < 9; r++) { const y = yb - ht + r * 5; B.rect(0, y, W, 5, r % 2 ? '#e2d2ac' : '#d6c49a'); B.rect(0, y, W, 1, '#f7ecce'); B.rect(0, y + 4, W, 1, '#b39f76'); }
    tr.push({ x0: 0, x1: W, y0: yb - ht + 5, rangs: 7, o: { plein: .88, allee: 44, marche: '#fbf0d2', tenues: ['#f7f1de', '#efe2c2', '#3f8fd8', '#2f7ac4', '#f7f1de', '#1f9a9a', '#e8c56a', '#c4553c'], gradin: ['#d6c49a', '#e2d2ac'], fonce: .1, nuit: '#3a4868' } });
    B.avant = b => { for (const x of [10, W - 11]) { const h = 66, y = yb + 1; b.rect(x - 5, y - h, 11, h, '#efe2c2'); for (let i = 0; i < 4; i++) b.rect(x - 4 + i * 2.8, y - h, 1, h, '#c9b78c'); b.rect(x + 4, y - h, 2, h, '#ab976c'); b.rect(x - 7, y - h - 3, 15, 3, '#fff6dc'); b.rect(x - 7, y - 4, 15, 5, '#dccaa0'); b.ell(x + .5, y - h - 8, 5.4, 5.4, (a, z) => (rampe('#d9b45a'))[a + z < -.5 ? 4 : a + z < .1 ? 3 : a + z < .7 ? 2 : 1]); b.rect(x - 6.5, y - h - 14, .5, 11, '#bfe6ee'); b.rect(x + 7, y - h - 14, .5, 11, '#bfe6ee'); b.ell(x + .5, y - h - 14, 7, 1.6, (a, z) => a * a + z * z > .72 ? K('#dff6fa') : 0); } }; // la sphère et le cylindre
  } else {
    B.degrade(0, 0, W, yb, [[0, '#24407e'], [.4, '#5b78b0'], [.68, '#e2a27e'], [.86, '#f9cf8d'], [1, '#fdeab4']]);
    for (let i = 0; i < 40; i++) B.rect(g() * W, g() * (yb - 190), .5, .5, '#dfe6ff');
    // la mer et le phare
    B.rect(0, yb - 66, W, 20, '#4f86a8'); for (let i = 0; i < 40; i++) B.rect(g() * W, yb - 65 + g() * 18, 4 + g() * 8, 1, g() < .5 ? '#7fb2c6' : '#f4cf9a');
    { const x = Math.round(W * .76), y = yb - 52, L = (w, h, yy, c) => { B.rect(x - w / 2, yy - h, w, h, c); B.rect(x + w / 2 - w * .3, yy - h, w * .3, h, plusSombre(c, .16)); B.rect(x - w / 2 - 1, yy - h - 1, w + 2, 2, plusClair(c, .4)); };
      B.ell(x, y + 4, 34, 6, '#a98a63'); L(24, 38, y + 2, '#efdcb4'); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) B.rect(x - 9 + i * 7, y - 30 + j * 8, 2, 4, '#8a7350'); L(16, 22, y - 37, '#f3e3bf'); L(9, 13, y - 60, '#efdcb4'); B.rect(x - 4, y - 80, 2, 7, '#c9b285'); B.rect(x + 2, y - 80, 2, 7, '#c9b285'); B.poly([[x - 6, y - 80], [x, y - 87], [x + 6, y - 80]], '#c4553c'); B.halo(x, y - 77, 22, '#fff0a8', 1.1, 1); B.disc(x, y - 77, 2.4, '#ffb43c'); }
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
  if (base !== 1) { for (const [y, h, k] of bandes) if (k) B.rect(0, y, W, h, p2); }
  { // grain du terrain
    const n = W * (H - yb) / 7; for (let i = 0; i < n; i++) { const x = g() * W, y = yb + g() * (H - yb), z = (y - yb) / (H - yb), l = base === 1 || S.neige || S.sable || S.quai ? .5 : .5 + z * 2, q = B.lit(x, y) || p1; B.rect(x, y, .5, l, g() < .5 ? plusSombre(q, .1 + z * .06) : plusClair(q, .1 + z * .05)); if (z > .3 && base !== 1 && !S.neige && !S.sable && !S.quai && g() < .35) B.rect(x + .5, y + .5, .5, l * .7, plusSombre(q, .16)); } }
  if (base === 1) { const [q1, q2] = S.nuit ? ['#79596b', '#94757f'] : ['#cb9160', '#dfab7d']; for (let i = 0; i < 24; i++) { const x = g() * W, y = yb + 4 + g() * (H - yb); B.ell(x, y, 5 + g() * 16, 1 + g() * 3, g() < .5 ? q1 : q2); } for (let i = 0; i < 26; i++) { const x = g() * W, y = yb + 2 + g() * 14; B.rect(x, y, 1, 2, '#7fa35a'); B.rect(x + 1, y + 1, 1, 1, '#6a9150'); } }
  else if (S.sable) { // des traces de pas, des coquillages, un seau oublié
    for (let i = 0; i < 44; i++) { const x = g() * W, y = yb + 4 + g() * (H - yb), k = 1.4 + (y - yb) / (H - yb) * 2.6; B.ell(x, y, k * 1.5, k * .62, '#d8ba80'); B.ell(x, y - .5, k * 1.2, k * .4, '#c9a86c'); } for (let i = 0; i < 13; i++) { const x = g() * W, y = yg + 10 + g() * (H - yg), c = ['#fffaf0', '#f6b8a4', '#ffe0a0'][i % 3]; B.ell(x, y, 2, 1.4, c); B.rect(x - 1, y - .5, .5, 1.5, '#d99a84'); B.rect(x + .5, y - .5, .5, 1.5, '#d99a84'); }
    { const x = W * .1, y = yg + 60; B.poly([[x - 5, y - 9], [x + 5, y - 9], [x + 3.6, y], [x - 3.6, y]], '#e0412f'); B.rect(x - 5, y - 9, 10, 1.5, '#ff7a5c'); B.seg(x - 5, y - 9, x, y - 15, '#fffdf2'); B.seg(x + 5, y - 9, x, y - 15, '#fffdf2'); B.ell(x + 11, y - 1, 5, 3, '#e6ca90'); B.ell(x + 11, y - 2, 4, 2.4, '#f7e6bd'); }
    const etoile = (x, y, r) => { const P = []; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - 1.4, q = i % 2 ? r * .44 : r; P.push([x + Math.cos(a) * q, y + Math.sin(a) * q * .62]); } B.poly(P, '#f0813c'); B.disc(x, y, r * .22, '#ffb27a'); }; etoile(W * .87, yg + 70, 7); etoile(W * .24, yg + 118, 5); }
  else if (S.quai) { // de grandes dalles
    for (const [y, k] of [[yb + 6, .3], [yg + 7, .4], [yg + 18, .5], [yg + 34, .7], [yg + 57, .9], [yg + 91, 1.2], [yg + 151, 1.6]]) { B.rect(0, y, W, .5 + k, '#9c8b6f'); B.rect(0, y + .5 + k, W, .5, '#d9c9ad'); } for (let i = -9; i <= 9; i++) B.seg(W / 2 + i * 15, yb, W / 2 + i * 62, H, '#a5947a', 1, 1); for (let i = 0; i < 12; i++) { const x = g() * W, y = yg + 12 + g() * (H - yg), k = 5 + g() * 10; B.ell(x, y, k, k * .16, '#ad9c80'); } }
  else B.ell(W / 2, yg + 5, 46, 4, melange(p1, S.neige ? '#7fa06a' : '#c9a56b', S.neige ? .5 : .28));
  if (S.neige) for (let i = 0; i < 26; i++) { const x = g() * W, y = yb + 6 + g() * (H - yb), k = 2 + g() * 7; B.ell(x, y, k, k * .24, g() < .5 ? '#a9c29a' : '#bcd0b4'); }
  if (S.pluie) for (let i = 0; i < 16; i++) { const x = g() * W, y = yg + 8 + g() * (H - yg), k = 6 + g() * 15; B.ell(x, y, k, k * .15, '#5f8f80'); B.ell(x - k * .1, y - .4, k * .8, k * .08, '#9fc0c4'); }
  if (S.nuit) for (const x of [W * .22, W * .78]) B.halo(x, yg + 34, 70, '#ffe2a8', .55, 1);
  // lignes
  const cr = S.craie; B.rect(0, yg, W, 2, cr); B.rect(0, yg + 24, W, 2, cr); B.ell(W / 2, yg + 47, 5, 1.6, cr); { const k = graine(77); for (let i = 0; i < W * 1.2; i++) { const y = k() < .5 ? yg : yg + 24; B.rect(k() * W, y + k() * 1.6, .5, .5, melange(cr, p1, .4)); } }
  if (S.tifo) for (let i = 0; i < 90; i++) { const x = g() * W, y = yb + 2 + g() * (H - yb); B.rect(x, y, 2 + g() * 4, .5, ['#fffdf2', kit.c1, kit.c2][(g() * 3) | 0]); }
  if (base === 4) for (let i = 0; i < 60; i++) B.rect(g() * W, yb + 2 + g() * (H - yb), 2, 1, ['#fffdf2', '#f6c945', '#ff8a5c', kit.c2][(g() * 4) | 0]);
  const PUB = [['BOULANGERIE DU STADE', '#f6c945', '#7a2f1f'], ['GARAGE MARTINEZ', '#2b5fd9', '#fffdf2'], ['BUVETTE', '#d8352f', '#fffdf2'], ['RADIO LUCARNE', '#20283a', '#f6c945'], ['PIZZA GINO', '#fffdf2', '#2f8a4a'], ['KEBAB DU CENTRE', '#e8792f', '#fffdf2']];
  const pubs = b => { if (base >= 2 && base <= 4) panneaux(b, W, yb - 9, 9, PUB, graine(semence + 3)); if (base === 7) { for (let x = -3; x < W; x += 9) { b.poly([[x, yb - 6], [x + 7, yb - 6], [x + 3.5, yb - .5]], ['#e0412f', '#ffd23e', '#2fa8b8', '#fffdf2'][((x + 3) / 9) % 4 | 0]); } b.rect(0, yb - 6.5, W, 1, '#8a6a48'); for (let x = 20; x < W; x += 46) { b.rect(x, yb - 9, 2, 11, '#8a6a48'); b.rect(x, yb - 9, 1, 11, '#c9a27a'); } } if (base === 8) panneaux(b, W, yb - 8, 8, [['CRIEE AUX POISSONS', '#1d2f55', '#fffdf2'], ['NAVETTES', '#ffd23e', '#1a2233'], ['BAR DE LA MARINE', '#d8352f', '#fffdf2'], ['RADIO LUCARNE', '#20283a', '#f6c945'], ['PIZZA GINO', '#fffdf2', '#2f8a4a']], graine(semence + 3)); if (base === 5 || base === 6 || base === 9) { b.rect(0, yb - 7, W, 7, base === 6 ? '#e6c9a0' : base === 9 ? '#e9f1ee' : '#f2e6c8'); b.rect(0, yb - 7, W, 1, '#fff8e6'); for (let x = 0; x < W; x += 8) { b.rect(x, yb - 5, 6, 1, '#b5653f'); b.rect(x + 5, yb - 5, 1, 3, '#b5653f'); b.rect(x + 2, yb - 3, 4, 1, '#b5653f'); b.rect(x + 2, yb - 3, 1, 2, '#b5653f'); b.rect(x, yb - 2, 3, 1, '#b5653f'); } } };
  const image = (idx, exc) => { const b = B.copie(); if (tr.length) { poseTribunes(b, idx, exc); { const e = b.e, i0 = yb * e * b.W; b.d.set(B.d.subarray(i0, Math.min(b.H, (yb + 8) * e) * b.W), i0); } } if (B.avant) B.avant(b); pubs(b); return b; };
  return { niv, W, H, yg, yb, image, S };
}
(window.LV = window.LV || []).push(4);
