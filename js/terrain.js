/* LUCARNE : la carte du chapitre (un terrain vu de haut), les icônes, les trophées et la carte du joueur */
'use strict';

const PAL = { K: ENCRE, W: '#fffaea', G: '#4fa84a', g: '#3a8a3e', B: '#4fb3e8', b: '#2b7fb4', Y: '#ffd23e', y: '#d08e1c', R: '#e0412f', r: '#9c2a20', P: '#fbf3dc', p: '#d9cca6', S: '#c3ccd6', s: '#7f8a9b', O: '#b0713a', o: '#7a4a24', N: '#232c42', V: '#6cc067', v: '#3b8a45', M: '#f3cfac' };
const ICONES = {
  flamme: ['......KK......', '.....KRRK.....', '.....KRRRK....', '....KRRRRK....', '....KRRRRRK...', '...KRRYRRRRK..', '..KRRRYYRRRK..', '..KRRYYYYRRRK.', '.KRRRYYYYYRRK.', '.KRRYYWWYYRRK.', '.KRRYYWWWYRRK.', '..KRRYWWWYRK..', '...KRRYYYRK...', '....KKKKKK....'],
  eteinte: ['......KK......', '.....KssK.....', '.....KsssK....', '....KssssK....', '....KsssssK...', '...KssSssssK..', '..KsssSSsssK..', '..KssSSSSsssK.', '.KsssSSSSSssK.', '.KssSSWWSSssK.', '.KssSSWWWSssK.', '..KssSWWWSsK..', '...KssSSSsK...', '....KKKKKK....'],
  casquette: ['....KKKKKK.....', '..KKRRRRRRKK...', '.KRRRWWRRRRRK..', '.KRRWWWWRRRRRK.', 'KRRRWWWWRRRRRK.', 'KRRRRWWRRRRRRK.', 'KRRRRRRRRRRRRK.', 'KrrrrrrrrrrrKKK', 'KKKKKKKKKKKRRRK', '..KMMMMMMMKKKK.', '..KMKMMKMMK....', '..KMMMMMMMK....', '..KMssssMMK....', '...KMMMMMK.....', '....KKKKK......'],
  rem: ['...KK....KK...', '..KWWKKKKWWK..', '.KWWWWWWWWWWK.', 'KWWWWWWWWWWWWK', 'KWWKWVVWVVKWWK', '.KKKWVWWVWKKK.', '..KWVVWVVWK...', '..KWWWWWWWK...', '..KWWWWWWWK...', '..KKKKKKKKK...'],
  terrain: ['KKKKKKKKKKKKKKKK', 'KGGGGGGWWGGGGGGK', 'KgggggGWWggggggK', 'KWWWGGGWWGGGWWWK', 'KggWggWWWWggWggK', 'KGGWGWGWWGWGWGGK', 'KggWgWgWWgWgWggK', 'KGGWGWGWWGWGWGGK', 'KggWggWWWWggWggK', 'KWWWGGGWWGGGWWWK', 'KggggggWWggggggK', 'KGGGGGGWWGGGGGGK', 'KKKKKKKKKKKKKKKK'],
  maillot: ['....KKKKKKKK....', '..KKBKWWWWKBKK..', '.KBBBWKKKKWBBBK.', 'KBBBWWWWWWWWBBBK', 'KBBBWWWWWWWWBBbK', 'KBBKWWWWWWWSKBbK', '.KK.KWWWWWWSK.KK.', '....KWWWWWWSK...', '....KWWWWWWSK...', '....KWWWWWWSK...', '....KWWWWWWSK...', '....KWWWWWSSK...', '....KKKKKKKKK...'],
  coupe: ['...KKKKKKKKKK...', '.KKKYYYYYYYyKKK.', 'KyKKYWYYYYYyKKyK', 'Ky.KYWYYYYYyK.yK', 'Ky.KYWYYYYyyK.yK', '.KyKYWYYYYyyKyK.', '..KKYYYYYYyyKK..', '....KYYYYyyK....', '.....KYYyyK.....', '......KYyK......', '......KYyK......', '.....KYYyyK.....', '....KOOOOooK....', '....KOOOOooK....', '....KKKKKKKK....'],
  coach: ['.....KKKKKK.....', '..KKKKSSSSKKKK..', '..KOOKKKKKKOoK..', '..KOPPPPPPPPoK..', '..KOPRPRPBBPoK..', '..KOPPRPBPPBoK..', '..KOPRPRPBBPoK..', '..KOPPPPPPPPoK..', '..KOPPPPKKKPoK..', '..KOPPPPPKKPoK..', '..KOPKKPKPKPoK..', '..KOPPPKPPPPoK..', '..KOooooooooOK..', '..KKKKKKKKKKKK..'],
  cadenas: ['....KKKK....', '...KSSSSK...', '..KSKKKKsK..', '..KSK..KsK..', '..KSK..KsK..', '.KKKKKKKKKK.', '.KYYYYYYYyK.', '.KYYYKKYYyK.', '.KYYYKKYYyK.', '.KYYYYKYYyK.', '.KYYYYYyyyK.', '.KKKKKKKKKK.'],
  etoile: ['......KK......', '.....KYYK.....', '.....KYYK.....', '....KYYYyK....', 'KKKKKYYYyKKKKK', 'KYYYYYYYYYYYyK', '.KYYYYYYYYYyK.', '..KYYYYYYYyK..', '...KYYYYYyK...', '..KYYYYYYYyK..', '..KYYYKKYYyK..', '.KYYKK..KKYyK.', '.KKK......KKK.'],
  joue: ['KKKKKKKKKKKKKKKK', 'KNNNNNNNNNNNNNNK', 'KNNNNYYNNNNNNNNK', 'KNNNNYYYYNNNNNNK', 'KNNNNYYYYYYNNNNK', 'KNNNNYYYYYYYyNNK', 'KNNNNYYYYYYyNNNK', 'KNNNNYYYYyNNNNNK', 'KNNNNYYyNNNNNNNK', 'KNNNNNNNNNNNNNNK', 'KKKKKKKKKKKKKKKK', '.....KSSSSK.....', '...KKKKKKKKKK...'],
  feuille: ['.KKKKKKKKKK....', '.KWWWWWWWWKK...', '.KWRWWWWWWKPK..', '.KWRWBBBBWKKKK.', '.KWRWWWWWWWWpK.', '.KWRWBBBBBBWpK.', '.KWRWWWWWWWWpK.', '.KWRWBBBBBBWpK.', '.KWRWWWWWWWWpK.', '.KWRWBBBWWWWpK.', '.KWRWWWWWWWWpK.', '.KWRWWWWWWWppK.', '.KKKKKKKKKKKKK.'],
  stylo: ['...........KKK.', '..........KRRrK', '.........KRRRrK', '........KRRRrK.', '.......KRRRrK..', '......KRRRrK...', '.....KRRRrK....', '....KRRRrK.....', '...KSRRrK......', '...KWSrK.......', '..KKWWK........', '..KKKK.........', '..KK...........'],
  sifflet: ['..........KK....', '.........KSSK...', '....KKKKKKKSK...', '..KKRRRRRRRRKKKK', '.KRRRRRRRRRRRRRK', '.KRRKKKRRRRRRRrK', 'KRRKNNNKRRRKKKK.', 'KRRKNNNKRRrK....', 'KRRKNNNKRRrK....', 'KRRRKKKRRRrK....', '.KRRRRRRRrK.....', '..KKRRRrKK......', '....KKKK........'],
  son: ['......K.......', '.....KK..K....', '....KWK...K...', 'KKKKWWK.K..K..', 'KWWWWWK..K.K..', 'KWWWWWK..K.K..', 'KWWWWWK..K.K..', 'KKKKWWK.K..K..', '....KWK...K...', '.....KK..K....', '......K.......'],
  muet: ['......K.......', '.....KK.......', '....KWK.......', 'KKKKWWK.R...R.', 'KWWWWWK..R.R..', 'KWWWWWK...R...', 'KWWWWWK..R.R..', 'KKKKWWK.R...R.', '....KWK.......', '.....KK.......', '......K.......'],
  efface: ['....KKKKKKKKKK', '...KWWWWWWWWWK', '..KWWWKWWWKWWK', '.KWWWWWKWKWWWK', 'KWWWWWWWKWWWWK', '.KWWWWWKWKWWWK', '..KWWWKWWWKWWK', '...KWWWWWWWWWK', '....KKKKKKKKKK'],
  suite: ['.....KK....', '.....KWK...', 'KKKKKKWWK..', 'KWWWWWWWWK.', 'KWWWWWWWWWK', 'KWWWWWWWWK.', 'KKKKKKWWK..', '.....KWK...', '.....KK....'],
  bascule: ['...KKK....', '..KWWWK...', '.KWWWWWK..', 'KWWWWWWWK.', 'KKKKKKKKK.', '..........', 'KKKKKKKKK.', 'KWWWWWWWK.', '.KWWWWWK..', '..KWWWK...', '...KKK....'],
  retour: ['.....KK...', '....KWK...', '...KWWKKKK', '..KWWWWWWK', '.KWWWWWWWK', '..KWWWWWWK', '...KWWKKKK', '....KWK...', '.....KK...'],
  croix: ['.KK...KK.', 'KWWK.KWWK', 'KWWWKWWWK', '.KWWWWWK.', '..KWWWK..', '.KWWWWWK.', 'KWWWKWWWK', 'KWWK.KWWK', '.KK...KK.'],
  piece: ['...KKKKK...', '.KKYYYYYKK.', '.KYWYYYYyK.', 'KYWYKKKYYyK', 'KYWYKYYYYyK', 'KYYYKYYYYyK', 'KYYYKYYYYyK', 'KYYYKKKYYyK', '.KYYYYYYyK.', '.KKyyyyyKK.', '...KKKKK...'],
  chaussure: ['.KKKK...........', '.KRRRKK.........', '.KRRRRRK........', '.KRRRRRRKKK.....', '.KRRRWRRRRRKK...', '.KRRWRRWRRRRRK..', 'KRRRRRWRRWRRRRK.', 'KRRRRRRRWRRRRRRK', 'KrrrrrrrrrrrrrrK', 'KWWWWWWWWWWWWWWK', '.KKWKKKWKKKWKKK.', '..KKK.KKK.KKK...'],
  visage: ['...KKKKKKK...', '..KOOOOOOOK..', '.KOOOOOOOOOK.', '.KOOOOOOOOOK.', '.KOMMMMMMMOK.', 'KKMMMMMMMMMKK', 'KMMKMMMMKMMMK', '.KMKMMMMKMMK.', '.KMMMMMMMMMK.', '.KMMMKKKMMMK.', '..KMMMMMMMK..', '...KKKKKKK...'],
  fete: ['..K......K...', '.KYK.KK.KRK..', '..K.KBBK.K...', '.....KK......', '...KKKKKK.K..', '.KKRRRRRRKKYK', '..KWRRRRRK.K.', '...KRWRRRK...', '...KRRWRRK...', '....KRRWRK...', '....KRRRWK...', '.....KRRRK...', '......KKK....'],
  bouclier: ['KKKKKKKKKKKK', 'KBBBBBBbbbbK', 'KBWWWWWWWWbK', 'KBWBBBBbbWbK', 'KBWBBBBbbWbK', 'KBWBBBBbbWbK', 'KBWWBBBbWWbK', '.KBWWBbWWbK.', '..KBWWWWbK..', '...KBWWbK...', '....KBbK....', '.....KK.....'],
  gant: ['...KKKKKK...', '..KWKWKWKK..', '..KWKWKWKWK.', '..KWKWKWKWK.', 'KKKWWWWWWWK.', 'KWKWWWWWWWK.', 'KWWWBBBBWWK.', '.KWWBBBBWWK.', '.KWWWWWWWK..', '..KWWWWWWK..', '..KRRRRRRK..', '..KKKKKKKK..'],
  copain: ['...KKKK......', '..KooooK.....', '..KoMMMK.KKKK', '..KMKMKK.KWWK', '..KMMMMK.KKKK', '...KMMK..KWWK', '.KKBBBBKKMKKK', 'KBBBBBBBBMK..', 'KBKBBBBKKK...', 'KMKBBBBK.....', '.KKBBBBK.....', '..KNNNNK.....', '..KNKKNK.....', '..KKK.KKK....']
};
const _ic = {};
/** renvoie une image (data:) d'une icône */
function icone(n) { if (_ic[n]) return _ic[n]; const L = ICONES[n] || [''], b = n === 'ballon' ? new Buf(13, 13) : new Buf(Math.max(...L.map(l => l.length)), L.length, 1); if (n === 'ballon') dessineBallon(b, 6.5, 6.5, 5.4, .5); else b.spr(L.map(l => l.padEnd(b.w, '.')), PAL, 0, 0); const c = b.toile(); return _ic[n] = { src: c.toDataURL(), w: b.w, h: b.h }; }
/** e : grossissement, en pixels du jeu */
const imgIcone = (n, e = 1, cl = '') => { const i = icone(n); return `<img class="ic ${cl}" src="${i.src}" style="width:calc(var(--p)*${i.w * e});height:calc(var(--p)*${i.h * e});aspect-ratio:${i.w}/${i.h}" alt="" draggable="false">`; };

/* ---------- la carte du chapitre ---------- */
const THEMES = {
  1: { abords: '#3c8b42', a: '#4fa84a', b: '#5ab554', craie: '#f4f3e2', fonce: .45, nuit: '#1a2340' },
  2: { abords: '#1f5a4c', a: '#2a7a5c', b: '#328a66', craie: '#eef6f0', fonce: .5, nuit: '#0f1836', soir: 1, droite: 1 },
  3: { abords: '#dcbf86', a: '#e4c88e', b: '#ecd3a0', craie: '#2b6fc0', fonce: .4, nuit: '#2a2340', plage: 1 },
  4: { abords: '#2a1a58', a: '#4a358c', b: '#523c98', craie: '#7ff0e0', fonce: .5, nuit: '#1c1240', ville: 1 },
  5: { abords: '#d3a062', a: '#e2b678', b: '#eac389', craie: '#fffaf0', fonce: .4, nuit: '#3a2415', desert: 1 },
  6: { abords: '#7c2c30', a: '#a43f3c', b: '#b04a44', craie: '#fff4e2', fonce: .5, nuit: '#2e1428', londres: 1 },
  7: { abords: '#dcae4c', a: '#55a84c', b: '#61b456', craie: '#fffdf2', fonce: .4, nuit: '#2a3a5a', beauce: 1 }
};
/** les coéquipiers, un par épisode */
const COPAINS = [
  { peau: 4, coiffe: { s: 'tresses', c: '#23191a' } }, { peau: 0, coiffe: { s: 'court', c: '#7a4a28' } }, { peau: 3, coiffe: { s: 'boucles', c: '#23191a' }, accs: [{ id: 'serre', c: '#fffdf2' }] },
  { peau: 1, coiffe: { s: 'long', c: '#d9a441' } }, { peau: 5, coiffe: { s: 'afro', c: '#23191a' } }, { peau: 2, coiffe: { s: 'crete', c: '#23191a' } }, { peau: 0, coiffe: { s: 'frange', c: '#b5531f' } }, { peau: 3, coiffe: { s: 'locks', c: '#23191a' } }
];
class Carte {
  constructor(t) { this.t = t; this.g = t.getContext('2d'); }
  /** noeuds : [{u:-1..1, v:0..1, ep}] en coordonnées du terrain (v = 0 : but adverse) ; boss : gardien de la finale */
  prepare(cssW, cssH, haut, bas, noeuds, etat, joueur, chapitre = 1, boss = 'euclide') {
    const px = taillePixel(cssW), W = Math.ceil(cssW / px), H = Math.ceil(cssH / px), TH = THEMES[chapitre] || THEMES[1]; Object.assign(this, { px, W, H, noeuds, etat, joueur, boss, TH });
    this.t.width = W * FIN; this.t.height = H * FIN; this.t.style.width = W * px + 'px'; this.t.style.height = H * px + 'px'; this.g.imageSmoothingEnabled = false;
    const yt = Math.round(haut / px) + 46, yb = Math.round((cssH - bas) / px) - 8, wt = W * .37, wb = W * .56, cx = W / 2, a = .68; this.yt = yt; this.yb = yb;
    this.P = (u, v) => { const k = v * a / (1 + (a - 1) * v), y = yt + (yb - yt) * k, w = wt + (wb - wt) * k; return [cx + u * w, y, .6 + .42 * k]; };
    const B = new Buf(W, H), g = graine(41), kit = joueur.tenue, P = this.P, cr = TH.craie;
    // tribune du fond et des côtés ; ou le bord de mer
    if (TH.plage) this.merDuFond(B, W, yt); else if (TH.ville) this.villeDuFond(B, W, yt); else if (TH.desert) this.desertDuFond(B, W, yt); else if (TH.londres) this.londresDuFond(B, W, yt); else if (TH.beauce) fondBeauce(B, W, yt, 'SAISON 2'); else { B.rect(0, 0, W, H, '#2a3550'); foule(B, 0, W, -4, Math.ceil((yt - 10) / 5) + 1, graine(5), { plein: .97, allee: 44, tenues: [kit.c1, kit.c2, kit.c1, kit.c2, '#f4efe0', '#2c3444', '#e0412f'], gradin: ['#6f7a8a', '#5f6a7a'], fonce: TH.fonce, nuit: TH.nuit, idx: 0, exc: 0 });
    panneaux(B, W, yt - 17, 9, [['CHAPITRE ' + chapitre, '#e0412f', '#fffdf2'], ['BUVETTE', '#fffdf2', '#1a2233'], ['LUCARNE', '#1a2233', '#ffd23e'], ['GARAGE MARTINEZ', '#2b5fd9', '#fffdf2']], graine(9)); }
    // abords puis terrain tondu en bandes
    B.rect(0, yt - 8, W, H, TH.abords); const n = 9;
    for (let i = 0; i < n; i++) { const v0 = i / n, v1 = (i + 1) / n, A = P(-1, v0), C = P(1, v0), D = P(1, v1), E = P(-1, v1); B.poly([[A[0], A[1]], [C[0], C[1]], [D[0], D[1] + .6], [E[0], E[1] + .6]], i % 2 ? TH.a : TH.b); }
    B.poly([[P(-1, 1)[0], yb - 1], [P(1, 1)[0], yb - 1], [W + 60, H], [-60, H]], TH.a);
    for (let i = 0; i < W * H / 12; i++) { const x = g() * W, y = yt - 8 + g() * (H - yt + 8), c = B.lit(x, y); if (c) B.rect(x, y, .5, .5 + (y > H * .6 ? .5 : 0), g() < .5 ? plusSombre(c, .12) : plusClair(c, .12)); }
    if (TH.ville) { for (const [u, v, r, c] of [[-.7, .1, 60, '#ff5aa8'], [.7, .14, 60, '#7ff0e0'], [0, .5, 90, '#b06af0'], [-.8, .8, 70, '#7ff0e0'], [.8, .86, 76, '#ff5aa8']]) { const p = P(u, v); B.halo(p[0], p[1], r, c, .42, 1); } for (let i = 0; i < 22; i++) { const x = g() * W, y = yt + g() * (H - yt), k = 5 + g() * 14; B.ell(x, y, k, k * .1, i % 2 ? '#6a4fc0' : '#7a5ad0'); } }
    if (TH.soir) { for (const [u, v, r] of [[-.5, .16, 60], [.5, .16, 60], [0, .55, 96], [-.6, .95, 70], [.6, .95, 70]]) { const p = P(u, v); B.halo(p[0], p[1], r, '#d8ffe0', .32, 1); } }
    if (TH.desert) { // des rides de sable, et la grande étoile à huit branches au milieu
      for (let i = 0; i < 70; i++) { const x = g() * W, y = yt + 4 + g() * (H - yt), k = 1 + (y - yt) / (H - yt) * 1.6, l = 6 * k + g() * 7 * k; for (let q = 0; q < l; q += .5) { const d = Math.sin(q / l * 3.14) * .8 * k; B.rect(x + q, y - d, .5, .5, '#cf9d5e'); B.rect(x + q, y - d - .5, .5, .5, '#f6dcae'); } }
      const p = P(0, .5), R = W * .15, q = .44, car = (d, r, c) => B.poly([0, 1, 2, 3].map(i => { const n = d + i * Math.PI / 2; return [p[0] + Math.cos(n) * r, p[1] + Math.sin(n) * r * q]; }), c); for (const [r, c] of [[1, '#1c8a9a'], [.86, '#f2c14e'], [.76, '#14507a'], [.4, '#f2c14e'], [.3, '#1c8a9a']]) { car(0, R * r, c); car(Math.PI / 4, R * r, c); }
      for (let i = 0; i < 8; i++) { const n = i * Math.PI / 4 + Math.PI / 8; B.ell(p[0] + Math.cos(n) * R * 1.12, p[1] + Math.sin(n) * R * 1.12 * q, 1.4, .8, '#c2364a'); }
    }
    if (TH.beauce) { // du blé tout autour ; sur la pelouse, deux flèches égales
      for (let i = 0; i < 620; i++) { const v = -.04 + g() * 1.1, [x0] = P(-1, v), [x1, y] = P(1, v), k = .6 + Math.max(0, v) * .8, d = g() < .5; const x = d ? g() * (x0 - 1) : x1 + 1 + g() * (W - x1); if (x < 0 || x > W) continue; B.rect(x, y - 4 * k, .5, 4 * k, g() < .5 ? '#b97f28' : '#f9e2a0'); B.rect(x - .5, y - 5.4 * k, 1.5, 1.6 * k, '#fbe6a8'); if (g() < .05) B.disc(x, y - 4 * k, 1.1 * k, '#e0332a'); }
      flecheAuSol(B, P, -.42, .6, -.04, .46, '#ffd23e'); flecheAuSol(B, P, .06, .56, .44, .42, '#8fe8ff');
    }
    if (TH.londres) { // un sol de briques rouges ; au milieu, les deux signes de Harriot
      for (let i = 0; i < 26; i++) { const v = i / 26, A = P(-1, v), C = P(1, v); for (let x = A[0] + 1; x < C[0]; x += .5) if (g() < .5) B.rect(x, A[1], .5, .5, '#8c3233'); } for (const [u, v, r, c] of [[-.7, .16, 60, '#ffc48a'], [.7, .2, 60, '#ffc48a'], [0, .6, 90, '#ff9a86']]) { const p = P(u, v); B.halo(p[0], p[1], r, c, .26, 1); }
      const p = P(0, .5), R = W * .15; for (const d of [-1, 1]) for (let q = -1; q <= 1; q += .01) { const x = p[0] + d * R * (.92 - Math.abs(q) * .56), y = p[1] + q * R * .34; B.rect(x - 2, y - .8, 4.4, 2, '#ffd23e'); }
    }
    const L = (a0, a1, b0, b1) => { const m = 10; for (let i = 0; i < m; i++) { const q0 = P(a0 + (b0 - a0) * i / m, a1 + (b1 - a1) * i / m), q1 = P(a0 + (b0 - a0) * (i + 1) / m, a1 + (b1 - a1) * (i + 1) / m); B.seg(q0[0], q0[1], q1[0], q1[1], cr); if (a1 === b1) B.seg(q0[0], q0[1] + 1, q1[0], q1[1] + 1, cr, .5, 1); } };
    L(-1, 0, 1, 0); L(-1, 0, -1, 1); L(1, 0, 1, 1); L(-1, .5, 1, .5); L(-.56, 0, -.56, .2); L(.56, 0, .56, .2); L(-.56, .2, .56, .2); L(-.28, 0, -.28, .08); L(.28, 0, .28, .08); L(-.28, .08, .28, .08); L(-.56, 1, -.56, .84); L(.56, 1, .56, .84); L(-.56, .84, .56, .84);
    const arc = (cu, cv, ru, rv, a0, a1) => { let q; for (let i = 0; i <= 60; i++) { const t = a0 + (a1 - a0) * i / 60, p = P(cu + Math.cos(t) * ru, cv + Math.sin(t) * rv); if (q) B.seg(q[0], q[1], p[0], p[1], cr); q = p; } }; arc(0, .5, .3, .12, 0, 6.283); arc(0, .14, .24, .1, .62, 2.52); { const p = P(0, .5); B.disc(p[0], p[1], 1.6, cr); }
    if (TH.droite) for (let i = -4; i <= 4; i++) { const p = P(i * .225, .5); B.rect(p[0] - .5, p[1] - 3, 1, 7, cr); if (Math.abs(i) !== 0) { const s = String(Math.abs(i)); chiffres(B, s, p[0] + (i < 0 ? 1.5 : .5), p[1] + 6, cr); if (i < 0) B.rect(p[0] - 3, p[1] + 8, 2, 1, cr); } } // la ligne médiane est une droite graduée
    if (TH.ville) { const p = P(0, .5); for (const [r_, c] of [[.36, '#ff5aa8'], [.33, '#ff5aa8']]) for (let i = 0; i < 200; i++) { const a = i / 200 * 6.283, q = P(Math.cos(a) * r_, .5 + Math.sin(a) * r_ * .4); B.rect(q[0], q[1], 1.5, 1, c); } B.disc(p[0], p[1], 1.6, cr); }
    // but adverse
    const by = yt, bw = 27, bh = 22; for (let x = -bw + 3; x < bw - 1; x += 3) B.seg(cx + x, by - bh + 4, cx + x, by - 3, '#eef3ea', .55, 1); for (let y = 4; y < bh - 2; y += 3) B.seg(cx - bw + 3, by - bh + y, cx + bw - 3, by - bh + y, '#eef3ea', .55, 1);
    B.rect(cx - bw - 1, by - bh - 1, bw * 2 + 2, 4, ENCRE); B.rect(cx - bw - 1, by - bh, 4, bh + 2, ENCRE); B.rect(cx + bw - 3, by - bh, 4, bh + 2, ENCRE); B.rect(cx - bw, by - bh, bw * 2, 2, '#fffef6'); B.rect(cx - bw, by - bh, 2, bh + 1, '#fffef6'); B.rect(cx + bw - 2, by - bh, 2, bh + 1, '#fffef6'); B.rect(cx - bw, by - bh + 1.5, bw * 2, .5, '#c3ccd0'); B.rect(cx - bw + 1.5, by - bh + 2, .5, bh - 1, '#c3ccd0'); B.rect(cx + bw - .5, by - bh + 1, .5, bh, '#c3ccd0');
    // passes
    const S = noeuds.map(q => P(q.u, q.v)), dx = noeuds.length > 4 ? 14 : 22; for (let i = 0; i + 1 < S.length; i++) { const A = S[i], D = S[i + 1], fait = etat[i] === 2, mx = (A[0] + D[0]) / 2 + (i % 2 ? -dx : dx), my = (A[1] + D[1]) / 2; let q = null, d = 0; for (let k = 0; k <= 90; k++) { const t = .1 + k / 90 * .76, x = A[0] * (1 - t) ** 2 + 2 * mx * t * (1 - t) + D[0] * t * t, y = A[1] * (1 - t) ** 2 + 2 * my * t * (1 - t) + D[1] * t * t; if (q) { d += Math.hypot(x - q[0], y - q[1]); if (fait || Math.floor(d / 5) % 2 === 0) { B.rect(x - 1, y + 1, 2, 1.5, plusSombre(TH.abords, .3)); B.rect(x - 1, y, 2, 1.5, fait ? '#ffd23e' : '#fffaea'); } if (k === 90) { const an = Math.atan2(y - q[1], x - q[0]); for (const s of [2.5, -2.5]) B.cap(x, y, x + Math.cos(an + s) * 6, y + Math.sin(an + s) * 6, 1, 1, fait ? '#ffd23e' : '#fffaea'); } } q = [x, y]; } }
    this.fond = B.toile(); this.S = S; this.cache = {}; return this;
  }
  /** le fond du chapitre 3 : le ciel, la mer, les parasols et deux palmiers */
  merDuFond(B, W, yt) {
    const h = yt - 31, g = graine(12); B.rect(0, 0, W, yt, '#5bbcec'); B.rect(0, h - 24, W, 24, '#7fd0f4'); B.rect(0, h - 13, W, 13, '#a6e2f8'); B.rect(0, h - 5, W, 5, '#cdf0fb');
    B.disc(W * .8, h - 15, 6.5, '#fff3bf'); B.disc(W * .8, h - 15, 5, '#ffe070'); for (const [x, y] of [[.2, -19], [.54, -24]]) for (const [a, b, r] of [[-7, 1, 3], [-1, -1, 4.6], [6, 1, 3.4]]) B.disc(W * x + a, h + y + b, r, '#ffffff');
    B.rect(0, h, W, 18, '#2c93c4'); B.rect(0, h, W, 1, '#1f78a8'); B.rect(0, h + 9, W, 9, '#3fadd2'); for (let i = 0; i < 46; i++) { const y = h + 2 + g() * 13, x = g() * W; B.rect(x, y, 2 + g() * 5, .5, g() < .5 ? '#8fdcee' : '#d8f6fb'); }
    for (const [x, y, c] of [[.12, 5, '#ff8a3c'], [.33, 3, '#fffdf2'], [.68, 4, '#e0412f']]) { const X = W * x, Y = h + y; B.poly([[X, Y - 9], [X, Y], [X + 5, Y]], c); B.poly([[X - .8, Y - 7], [X - .8, Y], [X - 4, Y]], '#fffdf2'); B.rect(X - 4, Y + .5, 9, 1.5, '#7a4a24'); }
    for (let x = 0; x < W; x += .5) { const y = h + 16 + Math.sin(x * .16) * 1.2 + Math.sin(x * .05) * .8; B.rect(x, y, .5, 20, '#dcbf86'); B.rect(x, y - 1, .5, 1.5, '#f4fdff'); B.rect(x, y + .5, .5, 1.5, '#c9a96e'); }
    for (const [x, c, d] of [[.09, '#e0412f', 0], [.2, '#2b6fc0', 1], [.31, '#ffd23e', 0], [.69, '#3f9d4c', 1], [.8, '#e0412f', 0], [.91, '#2b6fc0', 1]]) { const X = W * x, Y = yt - 9 + d * 1.5; B.rect(X - 9, Y + .5, 18, 2, plusSombre('#dcbf86', .12)); B.rect(X - .5, Y - 9, 1, 10, '#7a4a24'); const P = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; P.push([X - Math.cos(a) * 8, Y - 8 - Math.sin(a) * 5.4]); } B.poly(P, '#fffdf2'); for (const k of [0, 2]) { const a0 = Math.PI * (k * 2 + .7) / 6, a1 = Math.PI * (k * 2 + 1.9) / 6; B.poly([[X, Y - 13.4], [X - Math.cos(a0) * 8, Y - 8 - Math.sin(a0) * 5.4], [X - Math.cos(a1) * 8, Y - 8 - Math.sin(a1) * 5.4]], c); } B.rect(X - 8, Y - 8.4, 16, .8, plusSombre('#fffdf2', .2)); B.rect(X + 3, Y - 1, 7, 1.5, c); }
    for (const d of [-1, 1]) { const X = d < 0 ? 5 : W - 5, Y = yt - 6; let q = [X, Y]; for (let i = 1; i <= 10; i++) { const p = [X - d * Math.sin(i / 10 * 1.5) * 5, Y - i * 3.7]; B.cap(q[0], q[1], p[0], p[1], 1.9 - i * .07, 1.8 - i * .07, i % 2 ? '#8a5a2f' : '#a8763f'); q = p; } for (const [a, l] of [[-2.9, 15], [-2.3, 14], [-1.55, 11], [-.85, 14], [-.25, 15], [.35, 11], [2.8, 11]]) { let u = q; for (let i = 1; i <= 7; i++) { const t = i / 7, p = [q[0] + Math.cos(a) * l * t, q[1] + Math.sin(a) * l * t + t * t * 8]; B.cap(u[0], u[1], p[0], p[1], 1.9 * (1.15 - t), 1.9 * (1.02 - t), i % 2 ? '#2f8a45' : '#46a858'); u = p; } } B.disc(q[0] - 1, q[1] + 1.4, 1.3, '#7a4a24'); B.disc(q[0] + 1.4, q[1] + 1.8, 1.3, '#5b3820'); }
  }
  /** le fond du chapitre 4 : Miami, le soleil qui tombe derrière les tours et les néons du front de mer */
  villeDuFond(B, W, yt) {
    const h = yt - 25, g = graine(14), cx = W / 2; B.degrade(0, 0, W, h + 1, [[0, '#1c1046'], [.4, '#4a2280'], [.75, '#b0408e'], [1, '#ff9a80']]); for (let i = 0; i < 46; i++) B.rect(g() * W, g() * h * .6, .5, .5, i % 3 ? '#c4b0f4' : '#ffffff');
    const R = 21; B.halo(cx, h - 6, 40, '#ff8ac0', .8, 1); for (let Y = -R; Y < 5; Y += .5) { if (Y > -9 && (Y + 9) % 3 < .9) continue; const l = Math.sqrt(R * R - Y * Y); B.rect(cx - l, h - 5 + Y, l * 2, .5, melange('#ffe88a', '#ff4f9a', (Y + R) / (R + 3))); }
    B.rect(0, h, W, 16, '#3a2478'); for (let i = 0; i < 60; i++) { const y = h + g() * 14; B.rect(cx + (g() - .5) * (50 + (y - h) * 7), y, 2 + g() * 5, .5, i % 2 ? '#ff9ab0' : '#ffcf9a'); B.rect(g() * W, y, 2 + g() * 5, .5, '#6a48b0'); }
    for (const [x, a, k, c, n] of [[-3, 19, 44, '#2a1c58', '#ff5aa8'], [15, 15, 31, '#35246a', '#7ff0e0'], [30, 12, 21, '#2a1c58', '#ffb43c'], [W - 16, 20, 47, '#2a1c58', '#7ff0e0'], [W - 32, 16, 34, '#35246a', '#ff5aa8'], [W - 45, 12, 23, '#2a1c58', '#b06af0']]) { const y = h + 12 - k; B.rect(x, y, a, k, c); B.rect(x + a - 2, y, 2, k, plusSombre(c, .25)); for (let j = y + 4; j < h + 8; j += 4) for (let i = x + 2; i < x + a - 3; i += 3.5) if (g() < .6) B.rect(i, j, 1.5, 2, g() < .55 ? '#ffe9a8' : g() < .5 ? '#7ff0e0' : '#ff9ec2'); B.halo(x + a / 2, y + 1, a * .7, n, .5, 1); B.rect(x, y, a, 1.5, n); }
    const y = yt - 17; B.rect(0, y, W, 9, '#1c1240'); B.rect(0, y, W, 1, '#ff5aa8'); B.rect(0, y + 8, W, 1, '#7ff0e0'); for (const [x, m, c] of [[6, 'CHAPITRE 4', '#ffd23e'], [W - 6 - largeurMot('OCEAN DRIVE'), 'OCEAN DRIVE', '#7ff0e0']]) mot(B, m, x, y + 2, c);
    for (const d of [-1, 1]) { const X = cx + d * W * .29, Y = y + 1; let q = [X, Y]; for (let i = 1; i <= 9; i++) { const p = [X + d * Math.sin(i / 9 * 1.5) * 4, Y - i * 3]; B.cap(q[0], q[1], p[0], p[1], 1.5 - i * .06, 1.4 - i * .06, i % 2 ? '#3a2150' : '#2a1640'); q = p; } for (const [a, l] of [[-2.9, 12], [-2.3, 11], [-1.55, 9], [-.85, 11], [-.25, 12], [.35, 9], [2.8, 9]]) { let u = q; for (let i = 1; i <= 6; i++) { const t = i / 6, p = [q[0] + Math.cos(a) * l * t, q[1] + Math.sin(a) * l * t + t * t * 6]; B.cap(u[0], u[1], p[0], p[1], 1.5 * (1.15 - t), 1.5 * (1.02 - t), i % 2 ? '#1c4a52' : '#2f7a78'); u = p; } } }
  }
  /** le fond du chapitre 5 : une caravane sur la dune, et Bagdad au loin, à l'heure dorée */
  desertDuFond(B, W, yt) {
    const h = yt - 24, g = graine(18); B.degrade(0, 0, W, h + 8, [[0, '#2f6cae'], [.45, '#86b8cc'], [.75, '#f6dfae'], [1, '#ffbf7a']]); B.halo(W * .5, h - 5, 38, '#fff2bc', 1, 1); B.disc(W * .5, h - 5, 7, '#fffbe2'); for (const [x, y, l] of [[.2, 20, 16], [.78, 26, 20], [.5, 31, 12]]) { B.ell(W * x, h - y, l, 1.2, '#f8e8c8'); B.ell(W * x + 4, h - y - .8, l * .6, .8, '#fff8e6'); }
    // la ville au loin, à droite
    const y0 = h + 5, c = '#c98a5c', d = '#a8693f'; for (let i = 0; i < 12; i++) { const x = W * .62 + g() * W * .38, w = 5 + g() * 7, k = 4 + g() * 7; B.rect(x, y0 - k, w, k + 3, i % 2 ? c : '#d99c6a'); B.rect(x + w - 1.4, y0 - k, 1.4, k + 3, d); if (g() < .6) B.rect(x + 1.6, y0 - k + 2, 1, 1.6, '#6b3f26'); }
    for (const [x, r, k, f] of [[.8, 7.4, 13, '#1c8a9a'], [.68, 4, 7, '#d9a03a'], [.92, 4.4, 8, '#d9a03a']]) { const X = W * x, ra = rampe(f); B.rect(X - r - 1, y0 - 8, r * 2 + 2, 11, '#e2aa74'); B.rect(X - r - 1, y0 - 8, r * 2 + 2, 1, '#ffe6b8'); B.rect(X - 1.6, y0 - 4, 3.2, 7, '#6b3f26'); for (let j = 0; j < k; j += .5) { const u = 1 - j / k, l = r * (u < .3 ? .96 : Math.pow(Math.max(0, 1 - ((u - .3) / .7) ** 1.9), .62)); for (let q = -l; q < l; q += .5) { const v = q / r; B.rect(X + q, y0 - 8 - k + j, .5, .5, ra[v < -.6 ? 1 : v < -.1 ? 4 : v < .3 ? 3 : v < .65 ? 2 : 1]); } } B.rect(X - .3, y0 - 8 - k - 3, .7, 3.4, '#f2c14e'); croissant(B, X, y0 - 8 - k - 4.4, 1.6, .8, -.6, 1.2, '#f2c14e'); }
    for (const x of [.735, .865]) { const X = W * x; B.rect(X - 1.4, y0 - 21, 3, 24, '#e2aa74'); B.rect(X + .8, y0 - 21, .8, 24, d); B.rect(X - 2.2, y0 - 17, 4.6, 1.2, '#ffe6b8'); B.poly([[X - 1.6, y0 - 21], [X + .1, y0 - 26], [X + 1.8, y0 - 21]], '#1c8a9a'); }
    // la dune et la caravane, à gauche
    const crete = x => h + 2 - 12 * Math.sin(Math.min(1, (x + 14) / (W * .4)) * 1.57) * (x > W * .26 ? Math.max(0, 1 - (x - W * .26) / (W * .42)) ** 1.3 : 1); for (let x = 0; x < W; x += .5) { const y = crete(x); B.rect(x, y, .5, yt - y, x < W * .25 ? '#eebc7c' : '#dca468'); B.rect(x, y, .5, .8, '#fff2cc'); }
    for (let i = 0; i < 4; i++) { const x = 9 + i * W * .072, y = crete(x + 3) + .5, k = '#7a4a34'; B.ell(x + 3, y - 4, 2.6, 1.3, k); B.disc(x + 3.1, y - 5.6, 1.2, k); for (const q of [1.2, 2.2, 4, 5]) B.rect(x + q, y - 3.4, .6, 3.6, k); B.cap(x + 5.2, y - 4.4, x + 6.6, y - 7, .5, .5, k); B.rect(x + 6.2, y - 7.6, 1.6, .9, k); B.rect(x + 2, y - 6, 2.2, .8, i % 2 ? '#e0412f' : '#2f6fc4'); }
    for (const [x, k, s] of [[.44, 15, 1], [.485, 11, -1], [.03, 19, 1]]) { const X = W * x, Y = yt - 12; for (let i = 0; i < k; i++) B.rect(X + Math.sin(i / k * 1.5) * 3 * s - .8, Y - i, 1.8, 1, i % 3 ? '#8a5f3a' : '#6d4629'); for (const a of [-2.9, -2.2, -1.5, -.8, -.2, .5, 2.7]) for (let i = 0; i < 8; i++) { const u = i / 8; B.rect(X + 3 * s + Math.cos(a) * i, Y - k + Math.sin(a) * i * .8 + u * u * 5, 1.5, 1.2, i % 3 ? '#4f8a45' : '#3a7038'); } }
    // le muret de briques et sa frise d'étoiles
    const y = yt - 15; B.rect(0, y, W, 9, '#14507a'); B.rect(0, y, W, 1, '#f2d39a'); B.rect(0, y + 8, W, 1.2, '#f2d39a'); const m = 'CHAPITRE 5', l = largeurMot(m) + 8; for (let x = 2; x < W; x += 9) { if (x < l + 2) continue; B.rect(x + 1, y + 2.6, 4, 4, '#f2c14e'); B.poly([[x + 3, y + 1.6], [x + 6, y + 4.6], [x + 3, y + 7.6], [x, y + 4.6]], '#f2c14e'); B.rect(x + 2, y + 3.6, 2, 2, '#1c8a9a'); B.rect(x + 7, y + 4, 1, 1, '#7fe0e0'); } mot(B, m, 5, y + 2, '#ffd98a');
  }
  /** le fond du chapitre 6 : Londres au crépuscule, la Tamise, l'horloge, la grande roue et le pont */
  londresDuFond(B, W, yt, m = 'CHAPITRE 6') {
    const h = yt - 24, g = graine(26); B.degrade(0, 0, W, h + 8, [[0, '#1a2458'], [.4, '#4a4488'], [.72, '#c4708e'], [.9, '#ffab84'], [1, '#ffd29a']]); for (let i = 0; i < 40; i++) B.rect(g() * W, g() * h * .5, .5, .5, i % 3 ? '#b8bcf0' : '#ffffff');
    B.halo(W * .5, h - 31, 18, '#e8e4ff', .7, 1); B.disc(W * .5, h - 31, 5.4, '#fff8e0'); B.disc(W * .5 - 1.6, h - 32.4, 1.2, '#d9d0bc'); B.disc(W * .5 + 1.8, h - 29.6, 1.5, '#d9d0bc'); for (const [x, y, l] of [[.16, 26, 17], [.8, 33, 19], [.62, 21, 12]]) { B.ell(W * x, h - y, l, 1.3, '#e08aa0'); B.ell(W * x + 4, h - y - .8, l * .6, .8, '#ffb8a8'); }
    const y0 = h + 6, s1 = '#4a3f72', s2 = '#5c4c80'; for (let i = 0; i < 22; i++) { const x = g() * W, w = 5 + g() * 8, k = 5 + g() * 10; B.rect(x, y0 - k, w, k, i % 2 ? s1 : s2); for (let j = 2; j < k - 1; j += 3) if (g() < .55) B.rect(x + 1 + g() * (w - 3), y0 - k + j, 1, 1, '#ffd98a'); }
    { const x = W * .3, y = y0 - 16, r = 14; for (let i = 0; i < 200; i++) { const a = i / 200 * 6.283; B.rect(x + Math.cos(a) * r, y + Math.sin(a) * r, 1, 1, '#f0e4f4'); } for (let i = 0; i < 12; i++) { const a = i * .5236; B.seg(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, '#a890b8', .7, 1); B.disc(x + Math.cos(a) * (r + .6), y + Math.sin(a) * (r + .6), 1.2, i % 2 ? '#ffd23e' : '#ff8a9a'); } B.seg(x, y, x - 7, y0, '#d8c8e0', 1, 2); B.seg(x, y, x + 7, y0, '#d8c8e0', 1, 2); B.disc(x, y, 1.5, '#ffffff'); }
    { const x = Math.round(W * .115), c = '#d9a066', q = '#a8704a'; B.rect(x - 4, y0 - 34, 8, 34, c); B.rect(x + 2, y0 - 34, 2, 34, q); B.rect(x - 4, y0 - 34, .8, 34, '#ffd9a0'); for (let j = 4; j < 22; j += 3) for (const i of [-2.6, -.4, 1.6]) B.rect(x + i, y0 - j - 1, .8, 2, q); B.rect(x - 5, y0 - 36, 10, 2, '#ffe2b0'); B.disc(x, y0 - 30, 3.2, '#20283a'); B.disc(x, y0 - 30, 2.7, '#fffbe2'); B.rect(x - .25, y0 - 32, .5, 2.2, '#20283a'); B.rect(x, y0 - 30.2, 1.6, .5, '#20283a'); B.poly([[x - 4.4, y0 - 36], [x, y0 - 48], [x + 4.4, y0 - 36]], '#4a5f72'); B.poly([[x, y0 - 48], [x + 4.4, y0 - 36], [x + 1, y0 - 36]], '#34465a'); B.rect(x - .3, y0 - 51, .6, 4, '#ffd23e'); B.rect(x + 4, y0 - 11, 26, 11, c); B.rect(x + 4, y0 - 11, 26, .8, '#ffe2b0'); for (let i = 6; i < 29; i += 3) { B.rect(x + i, y0 - 8, 1.2, 4, '#ffe9a8'); B.rect(x + i - .5, y0 - 13, .8, 2, c); } } // la tour de l'horloge
    { const xs = [W * .72, W * .9], c = '#c9b4c8', q = '#8f7a9c'; B.rect(W * .6, y0 - 5, W * .4 + 4, 2, '#7fb4d8'); B.rect(W * .6, y0 - 3.4, W * .4 + 4, 1.2, '#ffffff'); for (const X of xs) { B.rect(X - 4, y0 - 26, 8, 28, c); B.rect(X + 1.6, y0 - 26, 2.4, 28, q); B.rect(X - 4, y0 - 26, .8, 28, '#ffeef4'); for (const j of [21, 14]) { B.rect(X - 1.8, y0 - j, 1.2, 3, '#ffe08a'); B.rect(X + .6, y0 - j, 1.2, 3, '#ffe08a'); } B.poly([[X - 4.6, y0 - 26], [X, y0 - 36], [X + 4.6, y0 - 26]], '#5a6a94'); for (const d of [-3.8, 3.8]) B.poly([[X + d - 1, y0 - 26], [X + d, y0 - 31], [X + d + 1, y0 - 26]], '#7a88b0'); B.rect(X - .3, y0 - 39, .6, 4, '#ffd23e'); } for (const k of [20, 17.4]) B.rect(xs[0] + 4, y0 - k, xs[1] - xs[0] - 8, 1, '#7fb4d8'); for (let x = xs[0] + 4; x < xs[1] - 4; x += 3) B.seg(x, y0 - 19, x + 3, y0 - 17.4, '#7fb4d8', 1, 1); for (const [X, d] of [[xs[0] - 4, -1], [xs[1] + 4, 1]]) for (let u = 0; u < 1; u += .01) B.rect(X + d * u * W * .11, y0 - 21 + 16 * Math.sqrt(u) , .6, .8, '#7fb4d8'); } // le pont à bascule
    B.rect(0, y0, W, 8, '#3a3a78'); for (let i = 0; i < 60; i++) { const y = y0 + g() * 7; B.rect(g() * W, y, 2 + g() * 6, .5, g() < .5 ? '#ffb48a' : '#7a6ab0'); } for (let i = 0; i < 16; i++) B.rect(W * .5 + (g() - .5) * 14, y0 + g() * 7, 3, .5, '#fff4d8');
    // le quai, un bus à étage et des lampadaires
    const y = yt - 15; B.rect(0, y - 2, W, 3, '#8a7a8c'); B.rect(0, y - 2, W, .6, '#d0bccc'); { const x = W * .52; B.rect(x, y - 13, 24, 11.4, '#d8232f'); B.rect(x, y - 13, 24, 1, '#ff7a74'); for (const j of [11.4, 6.6]) for (let i = 1.4; i < 22; i += 4.2) B.rect(x + i, y - j, 3.2, 2.6, '#ffe9a8'); B.rect(x, y - 8, 24, .8, '#ffffff'); for (const i of [5, 18]) { B.disc(x + i, y - 1.8, 2, '#161226'); B.disc(x + i, y - 1.8, .9, '#c3ccd6'); } }
    for (const x of [.03, .24, .44, .68, .97]) { const X = W * x; B.rect(X - .5, y - 13, 1, 13, '#20283a'); B.halo(X, y - 14, 8, '#ffd98a', .9, 1); B.rect(X - 1.2, y - 15.6, 2.4, 3, '#fff3c4'); B.rect(X - 1.6, y - 16.2, 3.2, .8, '#20283a'); }
    B.rect(0, y, W, 9, '#20284e'); B.rect(0, y, W, 1, '#ffd98a'); B.rect(0, y + 8, W, 1.2, '#ffd98a'); const l = largeurMot(m) + 8; for (let x = l + 6, i = 0; x < W - 4; x += 11, i++) for (let q = 0; q < 2.6; q += .5) { const X = i % 2 ? x + q * 1.5 : x + 4 - q * 1.5; B.rect(X, y + 2.2 + q * .9, 1.2, .8, i % 2 ? '#ff8a9a' : '#7fe0e0'); B.rect(X, y + 6.4 - q * .9, 1.2, .8, i % 2 ? '#ff8a9a' : '#7fe0e0'); } mot(B, m, 5, y + 2, '#ffd98a');
  }
  pos(i) { const p = this.S[i]; return [p[0] * this.px, p[1] * this.px, p[2]]; }
  sprite(cle, o) { if (!this.cache[cle]) { const f = figure(o); this.cache[cle] = { c: f.b.toile(), ox: f.ox, oy: f.oy }; } return this.cache[cle]; }
  im(c, x, y) { this.g.drawImage(c, Math.round(x * FIN), Math.round(y * FIN)); }
  ombre(x, y, w) { const g = this.g; g.globalAlpha = .3; g.fillStyle = '#0e1a22'; g.beginPath(); g.ellipse(x * FIN, y * FIN, w * FIN, w * .3 * FIN, 0, 0, 6.3); g.fill(); g.globalAlpha = 1; }
  rend(t) {
    const g = this.g, J = this.joueur, { S, etat } = this; if (!S) return; g.drawImage(this.fond, 0, 0);
    // gardien de la finale
    if (this.boss) { const E = GARDIENS[this.boss], u = Math.round((.5 - .5 * Math.cos(t * 4)) * 3) / 3, e = this.sprite('eu' + u, { ...E, s: .5, pose: melangePose(POSES.garde, POSES.garde2, u) }); this.ombre(this.W / 2 + Math.sin(t) * 4, this.yt, 7); this.im(e.c, this.W / 2 - e.ox + Math.sin(t) * 4, this.yt - e.oy); }
    S.forEach((p, i) => {
      if (this.noeuds[i].finale) return; const ici = i === this.courant, m = COPAINS[((this.noeuds[i].ep || this.noeuds[i].n) - 1) % COPAINS.length], s = Math.max(.62, p[2]) * (S.length > 4 ? .7 : .78), P = etat[i] === 0 ? 'bras' : ici ? 'hanches' : 'debout', w = ici ? Math.round((.5 - .5 * Math.cos(t * 2.6)) * 2) / 2 : 0, A = POSES[P];
      const f = this.sprite(i + P + w + (ici ? 'J' : '') + etat[i], { s, pose: { ...A, cou: [A.cou[0], A.cou[1] + w * .8], tete: [A.tete[0], A.tete[1] + w * .9] }, ...(etat[i] === 0 ? { tenue: { c1: '#9aa4b0', c2: '#7f8a97', m: 'uni', short: '#8a94a1', bas: '#9aa4b0', pieds: '#5d6775', ecusson: false, sponsor: false }, peau: '#a3a7ad', coiffe: { s: m.coiffe.s, c: '#59616d' } } : ici ? { ...optsJoueur(J) } : { ...m, tenue: J.tenue.toge ? tenueDe('domicile') : J.tenue }), humeur: etat[i] === 2 ? 'content' : '' });
      this.ombre(p[0], p[1], 9 * s); this.im(f.c, p[0] - f.ox, p[1] - f.oy + .5);
    });
    if (this.courant !== undefined) { const p = S[this.courant], fin = this.noeuds[this.courant].finale, b = Math.abs(Math.sin(t * 4)) * 7, k = Math.floor(t * 9) % 21, c = this.sprite2('b' + k, () => { const q = new Buf(12, 12); dessineBallon(q, 6, 6, 3.6, k * .3, this.ballonCol || undefined); return q; }); const x = p[0] + (fin ? 0 : 14 * p[2]), y = p[1] + (fin ? 26 : 0); this.ombre(x, y + 1, 3.5); this.im(c, x - 6, y - 9 - b); }
  }
  sprite2(cle, f) { return this.cache[cle] || (this.cache[cle] = f().toile()); }
  demarre() { if (this.actif) return; this.actif = true; let d = 0; const b = ms => { if (!this.actif) return; requestAnimationFrame(b); if (ms - d < 50) return; d = ms; this.rend(ms / 1000); }; requestAnimationFrame(b); }
  arrete() { this.actif = false; }
}

/* ---------- trophées, 26 x 26 ---------- */
const TROPHEES = [
  { id: 'debut', nom: 'Coup d’envoi', t: 'Termine ton premier match.' },
  { id: 'cinq', nom: 'Sans-faute', t: 'Réussis les 5 actions au niveau Moyen ou plus.' },
  { id: 'remontada', nom: 'Remontada', t: 'Rate ta première action, et gagne quand même le match.' },
  { id: 'tetu', nom: 'Têtu', t: 'Perds un match, puis reviens le gagner.' },
  { id: 'aveugle', nom: 'Sans filet', t: 'Gagne un match Difficile sans demander d’indice.' },
  { id: 'serie', nom: 'Série de 15', t: 'Réussis 15 actions d’affilée.' },
  { id: 'elephant', nom: 'Mémoire d’éléphant', t: 'Cinq fois : un match retour à 3 sur 3, ou un défi du jour sans faute.' },
  { id: 'jours', nom: 'Toujours là', t: 'Joue 5 jours différents.' },
  { id: 'stylo', nom: 'Stylo rouge', t: 'Fais valider ta première copie.' },
  { id: 'cqfd', nom: 'CQFD', t: 'Fais valider la copie de démonstration de l’épisode 2.' },
  { id: 'mur', nom: 'Le Mur est tombé', t: 'Gagne un match au niveau Légende.' },
  { id: 'lucarne', nom: 'Pleine lucarne', t: 'Réussis les 5 actions au niveau Légende.' },
  { id: 'euclide', nom: 'Euclide battu', t: 'Gagne la finale à Alexandrie.' },
  { id: 'platine', nom: 'Platine', t: 'Termine le chapitre 1 à 100 %.' },
  // deuxième étagère
  { id: 'cent', nom: 'Centenaire', t: 'Réussis 100 actions en tout.' },
  { id: 'serieb', nom: 'Série de 25', t: 'Réussis 25 actions d’affilée.' },
  { id: 'fidele', nom: 'Pilier du club', t: 'Joue 15 jours différents.' },
  { id: 'meteo', nom: 'Tout-terrain', t: 'Gagne un match de nuit, un sous la pluie et un sous la neige.' },
  { id: 'legendes', nom: 'Trois légendes', t: 'Gagne le niveau Légende de trois épisodes.' },
  { id: 'dixdix', nom: 'Dix sur dix', t: 'Réussis les 10 actions d’une finale.' },
  { id: 'plume', nom: 'Belle plume', t: 'Fais valider cinq copies.' },
  { id: 'sherlock', nom: 'Sherlock', t: 'Fais valider la copie de l’épisode 5, celle de l’enquête √2.' },
  { id: 'dandy', nom: 'Dandy', t: 'Réunis 25 objets au vestiaire.' },
  { id: 'transfert', nom: 'Gros transfert', t: 'Achète un objet à 80 pièces ou plus.' },
  { id: 'collection', nom: 'Collectionneur', t: 'Réunis 60 objets au vestiaire.' },
  { id: 'forteresse', nom: 'Roi de la neige', t: 'Gagne les cinq matchs Difficile du chapitre 2.' },
  { id: 'pythagore', nom: 'Pythagore battu', t: 'Gagne la finale à Crotone.' },
  { id: 'platineb', nom: 'Double platine', t: 'Termine le chapitre 2 à 100 %.' },
  // troisième étagère
  { id: 'passeur', nom: 'Passeur décisif', t: 'Réussis 10 passes décisives.' },
  { id: 'mains', nom: 'Mains fermes', t: 'Fais 15 arrêts.' },
  { id: 'verrou', nom: 'Le verrou', t: 'Gagne 3 matchs sans prendre de but.' },
  { id: 'acrobate', nom: 'Acrobate', t: 'Marque un but sur un retourné.' },
  { id: 'metronome', nom: 'Métronome', t: 'Réussis 25 gestes parfaits.' },
  { id: 'invincible', nom: 'Invincible', t: 'Gagne 5 matchs d’affilée.' },
  { id: 'tour', nom: 'Tour d’Europe', t: 'Bats 6 équipes différentes.' },
  { id: 'monde', nom: 'Tour du monde', t: 'Bats toutes les équipes au moins une fois.' },
  { id: 'sangfroid', nom: 'Sang-froid', t: 'Gagne une finale aux tirs au but.' },
  { id: 'revanche', nom: 'La revanche', t: 'Perds une finale, puis reviens la gagner.' },
  { id: 'coupes', nom: 'Deux coupes', t: 'Gagne les finales des chapitres 1 et 2.' },
  { id: 'galactique', nom: 'Galactique', t: 'Recrute 10 joueurs.' },
  { id: 'fetard', nom: 'Chorégraphe', t: 'Réunis 20 célébrations.' },
  { id: 'piecerare', nom: 'Pièces rares', t: 'Possède 3 objets légendaires.' },
  // quatrième étagère
  { id: 'puissance', nom: 'Trois puissance cinq', t: 'Réussis 243 actions en tout : 243 = 3 × 3 × 3 × 3 × 3.' },
  { id: 'vacances', nom: 'Grandes vacances', t: 'Gagne un match à la plage, un au port et un sous l’orage.' },
  { id: 'artiste', nom: 'Artiste', t: 'Réussis une talonnade, un coup du foulard et un petit pont.' },
  { id: 'seriec', nom: 'Série de 40', t: 'Réussis 40 actions d’affilée.' },
  { id: 'muraille', nom: 'La muraille', t: 'Fais 40 arrêts.' },
  { id: 'chef', nom: 'Chef d’orchestre', t: 'Réussis 40 passes décisives.' },
  { id: 'mois', nom: 'Un mois de foot', t: 'Joue 30 jours différents.' },
  { id: 'ecrivain', nom: 'Écrivain', t: 'Fais valider dix copies.' },
  { id: 'preuve', nom: 'C’est prouvé', t: 'Fais valider la copie de l’épisode 11, avec la preuve sur les racines.' },
  { id: 'legendesb', nom: 'Six légendes', t: 'Gagne le niveau Légende de six épisodes.' },
  { id: 'paratonnerre', nom: 'Paratonnerre', t: 'Gagne les quatre matchs Difficile du chapitre 3, sous l’orage.' },
  { id: 'trios', nom: 'Trois coupes', t: 'Gagne les finales des chapitres 1, 2 et 3.' },
  { id: 'archimede', nom: 'Archimède battu', t: 'Gagne la finale à Syracuse.' },
  { id: 'platinec', nom: 'Triple platine', t: 'Termine le chapitre 3 à 100 %.' },
  // cinquième étagère
  { id: 'carre', nom: 'Carré parfait', t: 'Réussis 400 actions en tout : 400 = 20².' },
  { id: 'affiche', nom: 'Grande tournée', t: 'Gagne un match sur le toit, un au parc en automne et un soir de feu d’artifice.' },
  { id: 'showman', nom: 'Showman', t: 'Réussis une roulette, un sombrero et un corner direct.' },
  { id: 'seried', nom: 'Série de 60', t: 'Réussis 60 actions d’affilée.' },
  { id: 'rempart', nom: 'Infranchissable', t: 'Fais 80 arrêts.' },
  { id: 'maestro', nom: 'Maestro', t: 'Réussis 80 passes décisives.' },
  { id: 'abonne', nom: 'Abonné', t: 'Joue 45 jours différents.' },
  { id: 'romancier', nom: 'Romancier', t: 'Fais valider quinze copies.' },
  { id: 'isole', nom: 'Tout seul', t: 'Fais valider la copie de l’épisode 17, celle où la lettre reste seule.' },
  { id: 'legendesc', nom: 'Dix légendes', t: 'Gagne le niveau Légende de dix épisodes.' },
  { id: 'artificier', nom: 'Artificier', t: 'Gagne les cinq matchs Difficile du chapitre 4, un soir de feu d’artifice.' },
  { id: 'quatuor', nom: 'Quatre coupes', t: 'Gagne les finales des chapitres 1 à 4.' },
  { id: 'viete', nom: 'Viète battu', t: 'Gagne la finale à Tours.' },
  { id: 'platined', nom: 'Quadruple platine', t: 'Termine le chapitre 4 à 100 %.' },
  // sixième étagère
  { id: 'vingtcinq', nom: 'Vingt-cinq au carré', t: 'Réussis 625 actions en tout : 625 = 25².' },
  { id: 'caravane', nom: 'La caravane', t: 'Gagne un match dans les dunes, un au village et un sous le vent de sable.' },
  { id: 'magicien', nom: 'Magicien', t: 'Réussis une feinte de frappe, un tir du milieu du terrain et un grand pont.' },
  { id: 'seriee', nom: 'Série de 80', t: 'Réussis 80 actions d’affilée.' },
  { id: 'araignee', nom: 'L’araignée', t: 'Fais 130 arrêts.' },
  { id: 'meneur', nom: 'Meneur de jeu', t: 'Réussis 130 passes décisives.' },
  { id: 'monument', nom: 'Monument du club', t: 'Joue 60 jours différents.' },
  { id: 'bibliotheque', nom: 'La bibliothèque', t: 'Fais valider vingt copies.' },
  { id: 'traducteur', nom: 'Traducteur', t: 'Fais valider la copie de l’épisode 22, celle où l’histoire devient une équation.' },
  { id: 'legendesd', nom: 'Quinze légendes', t: 'Gagne le niveau Légende de quinze épisodes.' },
  { id: 'sirocco', nom: 'Sirocco', t: 'Gagne les cinq matchs Difficile du chapitre 5, sous le vent de sable.' },
  { id: 'cinqcoupes', nom: 'Cinq coupes', t: 'Gagne les finales des chapitres 1 à 5.' },
  { id: 'khwarizmi', nom: 'Al-Khwarizmi battu', t: 'Gagne la finale à Bagdad.' },
  { id: 'platinee', nom: 'Quintuple platine', t: 'Termine le chapitre 5 à 100 %.' },
  // septième étagère
  { id: 'sixpuissance', nom: 'Trois puissance six', t: 'Réussis 729 actions en tout : 729 = 3⁶.' },
  { id: 'postale', nom: 'Cartes postales', t: 'Gagne un match à Rio, un sous les aurores et un le jour de la parade.' },
  { id: 'renard', nom: 'Rusé comme un renard', t: 'Réussis un élastique, un penalty à deux et un but de ton gardien.' },
  { id: 'drapeau', nom: 'Drapeau levé', t: 'Réussis cinq pièges du hors-jeu.' },
  { id: 'serief', nom: 'Série de 100', t: 'Réussis 100 actions d’affilée.' },
  { id: 'barricade', nom: 'La barricade', t: 'Fais 180 arrêts.' },
  { id: 'orchestre', nom: 'Chef d’orchestre', t: 'Réussis 180 passes décisives.' },
  { id: 'fidelite', nom: 'Soixante-quinze jours', t: 'Joue 75 jours différents.' },
  { id: 'encyclo', nom: 'L’encyclopédie', t: 'Fais valider vingt-cinq copies.' },
  { id: 'legendese', nom: 'Vingt légendes', t: 'Gagne le niveau Légende de vingt épisodes.' },
  { id: 'voltige', nom: 'Haute voltige', t: 'Gagne les quatre matchs Difficile du chapitre 6, le jour de la parade.' },
  { id: 'harriot', nom: 'Harriot battu', t: 'Gagne la finale à Londres.' },
  { id: 'sixcoupes', nom: 'Champion de la saison', t: 'Gagne les finales des chapitres 1 à 6.' },
  { id: 'platinef', nom: 'Sextuple platine', t: 'Termine le chapitre 6 à 100 %.' },
  // avec la flamme
  { id: 'flammea', nom: 'L’étincelle', t: 'Garde ta flamme 3 jours.' }, { id: 'flammeb', nom: 'La braise', t: 'Garde ta flamme 7 jours.' }, { id: 'flammec', nom: 'Le feu', t: 'Garde ta flamme 14 jours.' }, { id: 'flammed', nom: 'La fournaise', t: 'Garde ta flamme 30 jours.' },
  { id: 'flammee', nom: 'Le volcan', t: 'Garde ta flamme 60 jours.' }, { id: 'flammef', nom: 'Le soleil', t: 'Garde ta flamme 100 jours.' }, { id: 'defia', nom: 'Réveil musculaire', t: 'Termine 10 défis du jour.' }, { id: 'defib', nom: 'Réglé comme une horloge', t: 'Termine 50 défis du jour.' },
  { id: 'cinqcinq', nom: 'Cinq sur cinq', t: 'Réussis 5 défis du jour sans faute.' }, { id: 'dimanche', nom: 'Le match du dimanche', t: 'Gagne 4 matchs du dimanche.' }, { id: 'retoura', nom: 'Match retour', t: 'Bats 5 anciennes erreurs.' }, { id: 'retourb', nom: 'La gomme', t: 'Bats 25 anciennes erreurs.' },
  { id: 'retourc', nom: 'Plus jamais', t: 'Bats 60 anciennes erreurs.' }, { id: 'ami', nom: 'Entre amis', t: 'Gagne un match amical.' },
  // l'histoire
  { id: 'histoire', nom: 'La lettre', t: 'Découvre le début de l’histoire.' }, { id: 'sixmots', nom: 'Le message', t: 'Retrouve les six mots cachés sur les copies.' }, { id: 'nuit', nom: 'Jusqu’au bout', t: 'Gagne le match de nuit.' }, { id: 'fissure', nom: 'Masque fissuré', t: 'Bats 15 anciennes erreurs.' },
  // saison 2, chapitre 1
  { id: 'enquete', nom: 'Le dossier est ouvert', t: 'Découvre le début de l’enquête de la saison 2.' }, { id: 'traceur', nom: 'Bien tracé', t: 'Réussis 20 actions où tu traces une flèche.' }, { id: 'geometre', nom: 'Le géomètre', t: 'Réussis 60 actions où tu traces une flèche.' }, { id: 'beauce', nom: 'Le tour de la plaine', t: 'Gagne un match dans les blés, un le jour des montgolfières et un sous l’arc-en-ciel.' },
  { id: 'averse', nom: 'Après la pluie', t: 'Gagne les trois matchs Difficile du chapitre 1 de la saison 2.' }, { id: 'laser', nom: 'Visée laser', t: 'Gagne les trois matchs Légende du chapitre 1 de la saison 2.' }, { id: 'preuves', nom: 'Preuves à l’appui', t: 'Fais valider les copies des épisodes 27, 28 et 29.' }, { id: 'chasles', nom: 'Chasles battu', t: 'Gagne la finale à Chartres.' },
  { id: 'indice', nom: 'Le premier indice', t: 'Découvre la ligne en trop, après la finale de Chartres.' }, { id: 'platineg', nom: 'Platine de Chartres', t: 'Termine le chapitre 1 de la saison 2 à 100 %.' }
];
function peintTrophee(id, ok) {
  const B = new Buf(28, 28), or = ['#ffd23e', '#d08e1c', '#fff3bf'], ar = ['#dfe6ee', '#9aa7b6', '#ffffff'], socle = () => { B.rect(7, 23, 14, 3, '#7a4a24'); B.rect(7, 23, 14, 1, '#b0713a'); };
  const D = {
    debut: () => { B.spr(ICONES.sifflet, PAL, 6, 8); },
    cinq: () => { B.disc(14, 12, 9, or[1]); B.disc(13.5, 11.5, 8, or[0]); mot(B, '5-5', 9, 9, ENCRE); B.poly([[9, 18], [13, 20], [10, 27], [6, 25]], '#e0412f'); B.poly([[19, 18], [15, 20], [18, 27], [22, 25]], '#e0412f'); },
    remontada: () => { B.poly([[3, 21], [9, 21], [9, 15], [15, 15], [15, 10], [19, 10], [19, 4], [25, 11], [22, 11], [22, 14], [18, 14], [18, 19], [12, 19], [12, 25], [3, 25]], '#e0412f'); B.poly([[4, 22], [10, 22], [10, 16], [16, 16], [16, 11], [20, 11], [20, 7], [23, 10], [21, 10], [21, 13], [17, 13], [17, 18], [11, 18], [11, 24], [4, 24]], '#ff7a5c'); },
    tetu: () => { B.poly([[4, 8], [13, 8], [14, 14], [24, 17], [25, 22], [4, 22]], '#20283a'); B.rect(5, 9, 7, 3, '#e0412f'); B.poly([[5, 13], [13, 13], [14, 16], [22, 18], [23, 21], [5, 21]], '#3c4a68'); for (let i = 0; i < 4; i++) B.rect(6 + i * 5, 23, 2, 2, '#c3ccd6'); B.rect(13, 14, 5, 1, '#fffaea'); B.rect(14, 16, 5, 1, '#fffaea'); },
    aveugle: () => { B.poly([[3, 8], [13, 10], [13, 24], [3, 22]], '#2b5fd9'); B.poly([[24, 8], [14, 10], [14, 24], [24, 22]], '#1f479f'); B.rect(5, 12, 6, 1, '#fffaea'); B.rect(5, 15, 6, 1, '#fffaea'); B.cap(5, 25, 23, 5, 2, 2, ENCRE); B.cap(5, 25, 23, 5, 1.2, 1.2, '#e0412f'); },
    serie: () => { B.poly([[14, 1], [19, 9], [23, 14], [22, 22], [14, 26], [6, 22], [5, 14], [9, 10], [10, 14], [13, 8]], '#e0412f'); B.poly([[14, 9], [18, 14], [19, 20], [14, 25], [9, 20], [10, 15], [12, 17]], '#ffb43c'); mot(B, '15', 11, 17, ENCRE); },
    elephant: () => { B.ell(16, 13, 9, 7, '#8d97a6'); B.ell(8, 12, 5.4, 5.6, '#a3adbb'); B.ell(11, 12, 3.4, 5, '#7d8796'); B.cap(5, 14, 3, 23, 2, 1.2, '#a3adbb'); B.rect(10, 18, 4, 7, '#7d8796'); B.rect(18, 18, 4, 7, '#8d97a6'); B.rect(6, 10, 2, 2, ENCRE); B.rect(6, 16, 3, 1, '#fffaea'); },
    jours: () => { B.rect(4, 5, 20, 20, '#fffaea'); B.rect(4, 5, 20, 6, '#e0412f'); B.rect(8, 3, 2, 5, ENCRE); B.rect(18, 3, 2, 5, ENCRE); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) B.rect(6 + i * 4 + (i > 1 ? 1 : 0), 13 + j * 4, 3, 3, j * 4 + i < 5 ? '#4fa84a' : '#d9cca6'); },
    stylo: () => { B.spr(ICONES.stylo, PAL, 5, 2); B.rect(5, 21, 18, 2, '#e0412f'); B.rect(8, 24, 12, 1, '#e0412f'); },
    cqfd: () => { B.rect(5, 6, 18, 17, '#fbf3dc'); B.ell(14, 5, 11, 2.6, '#d9cca6'); B.ell(14, 24, 11, 2.6, '#d9cca6'); mot(B, 'CQFD', 7, 12, '#9c2a20'); B.rect(8, 9, 12, 1, '#b9ab84'); B.rect(8, 19, 12, 1, '#b9ab84'); },
    mur: () => { for (let j = 0; j < 6; j++) for (let i = -1; i < 4; i++) { const x = 2 + i * 7 + (j % 2 ? 3 : 0), y = 5 + j * 3; if (j < 4 && x > 8 && x < 17) continue; B.rect(Math.max(2, x), y, Math.min(6, 26 - x), 2, j % 2 ? '#b5482f' : '#c95a3c'); } dessineBallon(B, 14, 11, 4.4, .4); B.rect(2, 23, 24, 2, '#8f7a68'); },
    lucarne: () => { B.rect(2, 5, 24, 3, '#fffaea'); B.rect(2, 5, 3, 20, '#fffaea'); B.rect(23, 5, 3, 20, '#fffaea'); for (let i = 0; i < 5; i++) B.rect(7 + i * 4, 8, 1, 15, '#c3ccd6'); for (let i = 0; i < 4; i++) B.rect(5, 10 + i * 4, 18, 1, '#c3ccd6'); dessineBallon(B, 18.5, 12, 4.4, .4, ['#ffd23e', ENCRE]); },
    euclide: () => { for (let i = 0; i < 8; i++) { const a = .5 + i * .3; for (const s of [-1, 1]) B.ell(14 + s * Math.sin(a) * 10, 15 + Math.cos(a) * -9.5 + 1, 2.4, 1.6, i % 2 ? '#5fae4a' : '#3b8a45'); } mot(B, 'QED', 9, 12, or[0]); B.rect(11, 25, 6, 2, or[1]); },
    platine: () => { B.poly([[6, 3], [22, 3], [21, 13], [16, 18], [12, 18], [7, 13]], ar[1]); B.poly([[7, 4], [20, 4], [19, 13], [15, 17], [12, 17], [8, 13]], ar[0]); B.rect(9, 5, 2, 8, ar[2]); B.rect(12, 18, 4, 4, ar[1]); B.ell(5, 7, 3.4, 4, ar[1]); B.ell(5, 7, 1.8, 2.4, 0 || '#4fb3e8'); B.ell(23, 7, 3.4, 4, ar[1]); B.ell(23, 7, 1.8, 2.4, '#4fb3e8'); mot(B, '100', 9, 7, '#2b5fd9'); socle(); }
  };
  Object.assign(D, {
    histoire: () => { B.rect(3, 7, 22, 15, '#cbbf9f'); B.rect(3, 7, 22, 14, '#fbf3dc'); B.poly([[3, 7], [14, 16], [25, 7]], '#e6d9b8'); B.seg(3, 7, 14, 16, '#a89a74'); B.seg(25, 7, 14, 16, '#a89a74'); B.disc(14, 15, 3.6, '#9c2a20'); B.disc(13.6, 14.6, 2.6, '#d8352f'); },
    sixmots: () => { for (let i = 0; i < 6; i++) { const x = 2 + (i % 3) * 8.4, y = 5 + (i / 3 | 0) * 10; B.rect(x, y, 7.4, 8, ['#ffd23e', '#fbf3dc'][(i + (i / 3 | 0)) % 2]); B.rect(x + 1.4, y + 2.4, 4.6, 1, '#33406e'); B.rect(x + 1.4, y + 4.8, 3, 1, '#33406e'); } },
    nuit: () => { B.disc(14, 13, 12, '#14163a'); croissant(B, 19, 8, 4, 2, -1, 3.6, '#f4ecd0'); for (const [x, y] of [[6, 7], [10, 4], [5, 13]]) B.rect(x, y, 1, 1, '#fff6cf'); B.poly([[10, 3], [12, 3], [20, 25], [4, 25]], '#4a4a7a'); B.ell(12, 25, 9, 2, '#ffe9b0'); dessineBallon(B, 13, 20, 4.6, .5, ['#2a2436', '#b06af0']); },
    fissure: () => { B.ell(14, 14, 9.4, 11.6, '#16142a'); B.ell(13.7, 13.6, 8.2, 10.4, '#3a3558'); for (const d of [-1, 1]) B.ell(14 + d * 3.8, 12, 2.5, 1.4, '#b06af0'); for (const d of [-1, 1]) B.ell(14 + d * 3.8, 12, 1.4, .7, '#fbf0ff'); B.seg(17, 3, 14.6, 8, '#f0dcff', 1, 2); B.seg(14.6, 8, 17.4, 15, '#f0dcff', 1, 2); B.seg(17.4, 15, 13, 24, '#f0dcff', 1, 2); B.seg(17.4, 15, 22, 18, '#f0dcff', 1, 1); }
  });
  const flamme = (a, b) => { B.poly([[14, 1], [19, 9], [23, 14], [22, 22], [14, 26], [6, 22], [5, 14], [9, 10], [10, 14], [13, 8]], a); B.poly([[14, 9], [18, 14], [19, 20], [14, 25], [9, 20], [10, 15], [12, 17]], b); }, etoile = (x, y, r, c, d) => { const P = (k, q) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, u = (i % 2 ? .45 : 1) * k; return [x + q + Math.cos(a) * u, y + q + Math.sin(a) * u]; }); B.poly(P(r, 0), d); B.poly(P(r * .8, -.3), c); };
  Object.assign(D, {
    cent: () => { dessineBallon(B, 14, 11, 9, .5); B.rect(3, 17, 22, 8, '#e0412f'); B.rect(3, 17, 22, 1, '#ff7a5c'); mot(B, '100', 9, 19, '#fffaea'); },
    serieb: () => { flamme('#2b5fd9', '#8fd8f8'); mot(B, '25', 11, 17, ENCRE); },
    fidele: () => { B.rect(6, 3, 18, 20, '#d9cca6'); B.rect(5, 4, 18, 20, '#eee3c4'); B.rect(4, 5, 18, 20, '#fffaea'); B.rect(4, 5, 18, 6, '#2b7fb4'); B.rect(8, 3, 2, 5, ENCRE); B.rect(16, 3, 2, 5, ENCRE); mot(B, '15', 7, 13, ENCRE, 1.5); etoile(21, 21, 6, or[0], or[1]); },
    meteo: () => { B.disc(20, 8, 6, '#ffe9a0'); B.disc(17.6, 6.6, 5, '#2b3a66'); for (const [x, y, q] of [[9, 13, 5], [15, 11, 6], [20, 14, 4.6]]) B.disc(x, y, q, '#c3ccd6'); for (const [x, y, q] of [[8.6, 12.4, 4], [14.6, 10.2, 5]]) B.disc(x, y, q, '#f4f8fb'); B.rect(6, 14, 17, 4, '#c3ccd6'); for (let i = 0; i < 3; i++) B.cap(8 + i * 5, 20, 6.6 + i * 5, 25, .9, .9, '#4fb3e8'); B.rect(20, 20, 2, 2, '#ffffff'); B.rect(22, 23, 2, 2, '#ffffff'); B.rect(18, 24, 2, 2, '#ffffff'); },
    legendes: () => { etoile(8, 16, 7, or[0], or[1]); etoile(20, 16, 7, or[0], or[1]); etoile(14, 10, 9, '#ff7a5c', '#b5281c'); },
    dixdix: () => { for (let i = 0; i < 8; i++) { const a = .5 + i * .3; for (const u of [-1, 1]) B.ell(14 + u * Math.sin(a) * 10.4, 14 + Math.cos(a) * -9.6 + 1, 2.4, 1.6, i % 2 ? or[0] : or[1]); } B.disc(14, 14, 7.4, '#e0412f'); B.disc(13.6, 13.6, 6.4, '#ff5a44'); mot(B, '10', 9.5, 10.4, '#fffaea', 1.4); },
    plume: () => { B.poly([[24, 2], [25, 9], [20, 16], [12, 20], [8, 19], [9, 14], [15, 7]], '#2b7fb4'); B.poly([[23.4, 3], [21, 10], [15, 15], [9.6, 18], [10, 14.4], [15.6, 8]], '#7cc9f2'); B.seg(23, 4, 6, 24, '#fffaea', 1, 1); B.rect(3, 24, 14, 1.5, '#e0412f'); },
    sherlock: () => { B.cap(17, 17, 24, 24, 2.4, 2.4, '#7a4a24'); B.cap(17.4, 16.6, 23.4, 22.8, 1, 1, '#c08850'); B.disc(11.5, 11.5, 9.4, or[1]); B.disc(11.5, 11.5, 7.6, '#bfe6f4'); B.disc(9.6, 9.2, 2.6, '#ffffff'); B.seg(7, 13, 8.6, 12.4, ENCRE); B.seg(8.6, 12.4, 10.4, 16, ENCRE); B.seg(10.4, 16, 12.4, 8.6, ENCRE); B.seg(12.4, 8.6, 16, 8.6, ENCRE); },
    dandy: () => { B.ell(14, 15, 12, 3.4, '#20283a'); B.rect(7, 2, 14, 13, '#20283a'); B.ell(14, 2.6, 7, 1.8, '#3c4a68'); B.rect(7, 10, 14, 3, '#e0412f'); B.rect(9, 4, 2, 6, '#4a5a7c'); B.poly([[14, 22], [6, 18.6], [6, 25.4]], '#8a4fd0'); B.poly([[14, 22], [22, 18.6], [22, 25.4]], '#8a4fd0'); B.disc(14, 22, 2, '#b78af0'); },
    transfert: () => { B.rect(10, 5, 8, 4, '#5b3820'); B.rect(12, 6.5, 4, 2.5, '#fffaea'); B.rect(3, 8, 22, 16, '#8a5a2f'); B.rect(3, 8, 22, 2, '#b0713a'); B.rect(3, 15, 22, 1.5, '#5b3820'); B.disc(20, 20, 5.4, or[1]); B.disc(19.6, 19.6, 4.4, or[0]); mot(B, 'C', 18, 17.4, '#7a4a12'); },
    collection: () => { B.rect(4, 12, 20, 12, '#7a4a24'); B.rect(4, 12, 20, 2, '#b0713a'); B.ell(14, 12, 10, 7, '#5b3820'); B.ell(14, 11.4, 8.6, 5.4, '#2a1c14'); B.disc(9, 10, 3, or[0]); B.disc(14, 8.4, 3.2, '#e0412f'); B.disc(19, 10, 3, '#4fb3e8'); B.rect(4, 12, 20, 12, '#8a5a2f'); B.rect(4, 12, 20, 1.5, '#c08850'); B.rect(11.5, 14, 5, 6, or[0]); B.rect(13.2, 16, 1.6, 3, '#5b3820'); },
    forteresse: () => { B.ell(14, 25, 12, 2.6, '#cfdde6'); B.disc(14, 19.5, 6.6, '#eef4f8'); B.disc(14, 9.4, 5, '#ffffff'); B.rect(9, 13, 10, 2.4, '#e0412f'); B.rect(16, 14, 2.6, 5.4, '#e0412f'); B.rect(12, 8, 1.4, 1.6, ENCRE); B.rect(15.6, 8, 1.4, 1.6, ENCRE); B.poly([[14, 10], [20, 11], [14, 12]], '#ff8a3c'); B.poly([[9, 5.4], [9, 1], [11.6, 3.2], [14, .4], [16.4, 3.2], [19, 1], [19, 5.4]], or[0]); B.rect(13.4, 18, 1.4, 1.4, ENCRE); B.rect(13.4, 21, 1.4, 1.4, ENCRE); },
    pythagore: () => { B.poly([[8, 19], [20, 19], [8, 10]], or[0]); B.rect(8, 19, 12, 7.4, '#e0412f'); B.rect(1.4, 10, 6.6, 9, '#4fb3e8'); B.poly([[8, 10], [20, 19], [26.4, 10.6], [14.4, 1.6]], '#8a4fd0'); B.rect(8, 16.4, 2.6, 2.6, '#7a4a12'); B.rect(8.6, 17, 1.4, 1.4, or[2]); },
    platineb: () => { D.platine(); B.disc(22, 21, 5.4, ar[1]); B.disc(21.6, 20.6, 4.4, '#8fd0ee'); mot(B, '2', 20.2, 18.2, '#1c3a78'); }
  });
  const mini = (x, y, c1, c2) => { B.poly([[x - 5, y], [x + 5, y], [x + 4, y + 5], [x + 1.4, y + 8], [x - 1.4, y + 8], [x - 4, y + 5]], c1); B.rect(x - 3.4, y + 1, 1.4, 4, c2); B.rect(x - 1, y + 8, 2, 3, c1); B.rect(x - 3, y + 11, 6, 2, '#7a4a24'); };
  Object.assign(D, {
    passeur: () => { B.spr(ICONES.chaussure, PAL, 1, 12); B.poly([[9, 8], [19, 8], [19, 4], [26, 9.6], [19, 15], [19, 11.4], [9, 11.4]], or[0]); dessineBallon(B, 5.4, 7, 3.8, .5); },
    mains: () => { for (const [x, d] of [[9, 1], [19.4, -1]]) { B.rect(x - 4, 9, 8, 11, '#fffaea'); for (let i = 0; i < 4; i++) B.rect(x - 4 + i * 2.1, 5 + Math.abs(i - 1.5) * 1.2, 1.7, 6, '#fffaea'); B.rect(x + (d > 0 ? 3.4 : -5.4), 11, 2, 5, '#fffaea'); B.rect(x - 4, 20, 8, 3.6, '#e0412f'); B.rect(x - 2.6, 12, 5.2, 5, '#4fb3e8'); } },
    verrou: () => { B.poly([[4, 3], [24, 3], [24, 14], [14, 26], [4, 14]], '#2b5fd9'); B.poly([[6, 5], [14, 5], [14, 23], [6, 13]], '#4f86f0'); B.spr(ICONES.cadenas, PAL, 8, 6); },
    acrobate: () => { B.cap(10, 24, 17, 14, 2.6, 2.4, '#fffaea'); B.disc(8.4, 25, 0.1, ENCRE); B.disc(8, 23.6, 3, '#c98f62'); B.cap(17, 14, 15, 7, 1.7, 1.4, '#c98f62'); B.cap(17, 14, 23, 9, 1.7, 1.4, '#c98f62'); B.cap(11, 21, 19, 24, 1.3, 1.1, '#c98f62'); B.rect(14, 4.6, 3, 2.4, '#e0412f'); dessineBallon(B, 8.4, 6, 4.2, .5); },
    metronome: () => { B.rect(12, 1, 4, 4, ar[1]); B.disc(14, 15, 10.6, ar[1]); B.disc(13.6, 14.6, 9.4, ar[0]); B.disc(13.6, 14.6, 7.6, '#fffaea'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; B.rect(13.4 + Math.cos(a) * 6.4 - .5, 14.4 + Math.sin(a) * 6.4 - .5, 1, 1, ENCRE); } B.cap(13.6, 14.6, 13.6, 9.6, .7, .5, ENCRE); B.cap(13.6, 14.6, 17.6, 12, .8, .5, '#e0412f'); },
    invincible: () => { B.poly([[4, 3], [24, 3], [24, 14], [14, 26], [4, 14]], or[1]); B.poly([[6, 5], [22, 5], [22, 13], [14, 23], [6, 13]], or[0]); ecrisFin(B, '5', 23, 14, 2, ENCRE, L57); },
    tour: () => { B.rect(3, 5, 22, 18, '#8fd0ee'); B.poly([[5, 9], [11, 6], [16, 8], [21, 7], [23, 13], [19, 18], [13, 21], [9, 17], [6, 16]], '#5fae4a'); for (const [x, y] of [[9, 11], [15, 10], [19, 13], [12, 16], [17, 16], [8, 14]]) { B.disc(x, y, 1.3, '#e0412f'); } B.rect(3, 5, 22, 1.4, '#fffaea'); B.rect(3, 21.6, 22, 1.4, '#fffaea'); },
    monde: () => { B.disc(14, 13, 10.4, '#2b7fd0'); B.disc(13.2, 12.2, 9, '#4f9ff0'); B.poly([[8, 6], [13, 5], [14, 10], [10, 13], [6, 11]], '#5fae4a'); B.poly([[15, 13], [21, 11], [22, 16], [17, 21], [14, 18]], '#5fae4a'); B.disc(10, 9, 1.8, '#8fd68a'); B.rect(7, 24, 14, 2.4, or[1]); B.rect(12.6, 22.6, 3, 2, or[0]); },
    sangfroid: () => { B.poly([[4, 9], [14, 4], [24, 9], [24, 20], [14, 26], [4, 20]], '#8fd8f8'); B.poly([[4, 9], [14, 13.6], [14, 26], [4, 20]], '#bfeafb'); B.poly([[4, 9], [14, 4], [24, 9], [14, 13.6]], '#e8faff'); dessineBallon(B, 14, 16, 5, .5); B.rect(6.4, 11.6, 1.4, 6, '#ffffff'); },
    revanche: () => { for (let i = 0; i < 40; i++) { const a = .6 + i / 40 * 4.9; B.disc(14 + Math.cos(a) * 9.6, 14 + Math.sin(a) * 9.6, 2, '#e0412f'); } B.poly([[17, 1], [25, 5.6], [17.4, 10.6]], '#e0412f'); mini(14, 9, or[0], or[2]); },
    coupes: () => { mini(8.4, 6, or[0], or[2]); mini(19.6, 6, '#b78af0', '#e8d8ff'); B.rect(3, 19, 22, 4, '#7a4a24'); B.rect(3, 19, 22, 1.2, '#b0713a'); B.rect(5, 23, 18, 2.4, '#5b3820'); },
    galactique: () => { B.disc(14, 14, 12, '#20264a'); for (const [x, y] of [[6, 9], [21, 7], [23, 17], [7, 20], [14, 4.6]]) B.rect(x, y, 1, 1, '#ffffff'); B.poly([[8, 9], [12, 8], [16, 8], [20, 9], [23, 13], [20, 15], [19.4, 13.6], [19.4, 22], [8.6, 22], [8.6, 13.6], [8, 15], [5, 13]], '#fffaea'); etoile(14, 15.4, 4.4, or[0], or[1]); },
    fetard: () => { B.poly([[4, 25], [8, 10], [18, 20]], '#8a4fd0'); B.poly([[6, 18], [7.6, 12], [15, 19.6], [11, 21.6]], or[0]); for (const [x, y, c] of [[13, 5, '#e0412f'], [19, 8, '#4fb3e8'], [22, 14, or[0]], [16, 12, '#6cc067'], [23, 4, '#ff9ec2'], [10, 3, '#4fb3e8'], [25, 9, '#e0412f']]) B.rect(x, y, 2.4, 2.4, c); B.seg(14, 9, 18, 3, '#6cc067'); B.seg(19, 17, 25, 19, '#e0412f'); },
    piecerare: () => { B.poly([[8, 5], [20, 5], [26, 12], [14, 26], [2, 12]], '#ff9a2e'); B.poly([[8, 5], [14, 12], [2, 12]], '#ffd88a'); B.poly([[20, 5], [26, 12], [14, 12]], '#e0701c'); B.poly([[8, 5], [20, 5], [14, 12]], '#fff0c4'); B.poly([[2, 12], [14, 12], [14, 26]], '#ffb84a'); }
  });
  Object.assign(D, {
    puissance: () => { B.disc(12, 15, 10.4, '#8a4fd0'); B.disc(11.6, 14.6, 9.2, '#a870ea'); mot(B, '3', 8, 10, '#fffaea', 2.2); B.disc(21.4, 7.4, 5.6, or[1]); B.disc(21, 7, 4.6, or[0]); mot(B, '5', 19.2, 3.8, ENCRE, 1.3); },
    vacances: () => { B.disc(21.5, 6.5, 4.6, or[0]); B.ell(14, 24, 12.4, 3, '#e9cf98'); B.cap(13, 24, 11, 8, .8, .8, '#7a5a3a'); const c = ['#e0412f', '#fffaea']; for (let i = 0; i < 6; i++) B.poly([[10.8, 3.4], [2 + i * 3.1, 13 - Math.sin(i / 6 * 3.14) * 2.4], [2 + (i + 1) * 3.1, 13 - Math.sin((i + 1) / 6 * 3.14) * 2.4]], c[i % 2]); B.disc(10.8, 3.2, 1, or[0]); dessineBallon(B, 21, 21, 3.8, .5, ['#fbfbf4', '#e0412f', '#4fb3e8']); },
    artiste: () => { B.ell(13, 14, 11.6, 9.8, '#c08850'); B.ell(12.6, 13.4, 10.6, 8.8, '#e0b074'); B.ell(17.4, 17.4, 2.4, 2, ENCRE); for (const [x, y, c] of [[6.4, 11, '#e0412f'], [10.4, 7.6, or[0]], [15.6, 7.4, '#6cc067'], [20, 11, '#4fb3e8'], [7.6, 16.6, '#8a4fd0']]) B.disc(x, y, 2, c); B.cap(25.4, 3, 16.4, 21, .9, .9, '#7a4a24'); B.cap(16.4, 21, 14.6, 25, 1.6, .5, '#2b5fd9'); },
    seriec: () => { flamme('#8a4fd0', '#ff9ec2'); mot(B, '40', 10.4, 17, ENCRE); },
    muraille: () => { for (let j = 0; j < 7; j++) for (let i = -1; i < 4; i++) { const x = 2 + i * 7 + (j % 2 ? 3 : 0); B.rect(Math.max(2, x), 4 + j * 3, Math.min(6, 26 - x), 2, j % 2 ? '#8b94a0' : '#a9b4c0'); } for (const x of [9, 19]) { B.rect(x - 3.4, 11, 6.8, 9, '#fffaea'); for (let i = 0; i < 3; i++) B.rect(x - 3.4 + i * 2.4, 7.6 + (i === 1 ? -1 : 0), 1.9, 5, '#fffaea'); B.rect(x - 3.4, 20, 6.8, 3, '#e0412f'); B.rect(x - 2.2, 13.4, 4.4, 4, '#4fb3e8'); } },
    chef: () => { B.rect(3, 20, 22, 5, '#7a4a24'); B.rect(3, 20, 22, 1.2, '#b0713a'); B.poly([[5, 19], [23, 19], [21, 9], [7, 9]], '#20283a'); B.poly([[7, 17.6], [14, 17], [14, 10.4], [8.4, 10.6]], '#fffaea'); B.poly([[21, 17.6], [14, 17], [14, 10.4], [19.6, 10.6]], '#efe6cc'); for (let i = 0; i < 3; i++) { B.rect(9, 12 + i * 1.8, 4, .5, ENCRE); B.rect(15.4, 12 + i * 1.8, 4, .5, ENCRE); } B.cap(16, 11, 25.4, 1.6, .9, .6, '#fffaea'); B.disc(15.6, 11.4, 1.6, or[1]); dessineBallon(B, 6, 5, 3.6, .5); },
    mois: () => { B.rect(4, 5, 20, 20, '#fffaea'); B.rect(4, 5, 20, 6, '#8a4fd0'); B.rect(8, 3, 2, 5, ENCRE); B.rect(18, 3, 2, 5, ENCRE); mot(B, '30', 7, 13, ENCRE, 2); },
    ecrivain: () => { B.rect(3, 8, 16, 17, '#d9cca6'); B.rect(4.4, 6.6, 16, 17, '#eee3c4'); B.rect(6, 5, 16, 17, '#fffaea'); for (let i = 0; i < 5; i++) B.rect(8, 8 + i * 2.6, 8 + (i % 2) * 3, .8, '#9fb4cc'); B.cap(25.4, 3, 17, 18, 1.6, 1.4, '#e0412f'); B.poly([[15.6, 17.4], [18.4, 18.8], [15.4, 21.6]], '#f3d9a8'); B.disc(6.4, 21.6, 5, or[1]); B.disc(6, 21.2, 4, or[0]); mot(B, '10', 3.2, 18.8, ENCRE, .9); },
    preuve: () => { B.rect(1.6, 4, 25, 19, '#7a4a24'); B.rect(3, 5.4, 22.2, 16, '#2f5746'); for (const [a, b_, c, d] of [[5, 14.4, 7, 13.2], [7, 13.2, 9.6, 18.8], [9.6, 18.8, 12.6, 8], [12.6, 8, 23, 8]]) B.cap(a, b_, c, d, .8, .8, '#fffaea'); mot(B, 'AB', 14.4, 11, '#ffd23e', 1.4); B.rect(6, 23, 7, 1.6, '#fffaea'); },
    legendesb: () => { for (let i = 0; i < 6; i++) { const a = -1.571 + i * 1.047; etoile(14 + Math.cos(a) * 8.6, 13.6 + Math.sin(a) * 8.6, 4.6, or[0], or[1]); } B.disc(14, 13.8, 4, '#b5281c'); B.disc(13.7, 13.5, 3.2, '#ff5a44'); },
    paratonnerre: () => { for (const [x, y, q] of [[7, 8, 5], [13.6, 6, 6], [20.6, 8.4, 5]]) B.disc(x, y, q, '#5f6d84'); B.rect(4, 9, 20, 4, '#5f6d84'); for (const [x, y, q] of [[7, 7, 3.6], [13.4, 5, 4.6]]) B.disc(x, y, q, '#8b98ac'); B.poly([[15.4, 10], [8, 19.4], [13, 19.4], [10, 27], [20.4, 16], [15, 16], [18.6, 10]], or[1]); B.poly([[15.6, 11], [9.8, 18.4], [14.2, 18.4], [12.2, 23.6], [18.4, 17], [13.6, 17], [17.2, 11]], or[0]); },
    trios: () => { mini(14, 2, or[0], or[2]); mini(7, 8.6, '#b78af0', '#e8d8ff'); mini(21, 8.6, '#4fd0c4', '#d6fff8'); B.rect(2, 21.6, 24, 3, '#7a4a24'); B.rect(2, 21.6, 24, 1, '#b0713a'); B.rect(4, 24.6, 20, 1.8, '#5b3820'); },
    archimede: () => { B.rect(5, 5, 18, 17, '#1f5664'); B.ell(14, 22, 9, 3, or[1]); dessineBallon(B, 14, 13.4, 8, .5, { c: [or[0], '#178a92'], m: 'spirale' }); B.rect(5, 5, 1.4, 17, '#9fdce8'); B.rect(21.6, 5, 1.4, 17, '#9fdce8'); B.rect(7.4, 6, 1, 15, '#e9fbff'); B.ell(14, 5, 9, 2.6, '#dff6fa'); B.ell(14, 5, 7.4, 1.6, '#5fb4c4'); },
    platinec: () => { D.platine(); B.disc(22, 21, 5.4, ar[1]); B.disc(21.6, 20.6, 4.4, '#bff0ff'); mot(B, '3', 20.2, 18.2, '#1c3a78'); }
  });
  Object.assign(D, {
    carre: () => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) B.rect(4 + i * 5, 3 + j * 5, 4.4, 4.4, (i + j) % 2 ? or[0] : '#ff8a3c'); B.rect(12, 14, 15, 11, '#8a4fd0'); B.rect(12, 14, 15, 1.2, '#b78af0'); mot(B, '400', 14, 17, '#fffaea'); },
    affiche: () => { B.rect(3, 6, 21, 19, '#1c1240'); B.rect(4, 7, 19, 17, '#4a2280'); for (let y = 0; y < 8; y += .5) { if (y > 4 && Math.floor(y * 2) % 3 === 0) continue; const l = Math.sqrt(64 - (8 - y) ** 2); B.rect(13.5 - l, 10 + y, l * 2, .5, melange('#ffe88a', '#ff4f9a', y / 8)); } B.rect(4, 18, 19, 6, '#e07a2c'); for (const [x, y] of [[6, 20], [11, 22], [16, 19.6], [20, 21.6]]) B.rect(x, y, 2, 1.4, '#ffd23e'); for (let i = 0; i < 9; i++) { const a = i * .698; B.cap(21.4 + Math.cos(a) * 2, 6.4 + Math.sin(a) * 2, 21.4 + Math.cos(a) * 5, 6.4 + Math.sin(a) * 5, .7, .5, i % 2 ? '#7ff0e0' : '#ff5aa8'); } },
    showman: () => { B.poly([[1, 26], [9, 3], [13, 3], [17, 26]], '#6a3fa8'); B.poly([[27, 26], [15, 3], [19, 3], [11, 26]], '#a86ae0'); B.ell(14, 25, 12, 2.2, '#ffe9a8'); etoile(14, 12, 8.6, or[0], or[1]); dessineBallon(B, 14, 22, 3.6, .5); },
    seried: () => { flamme('#1f9a6a', '#8ff0c0'); mot(B, '60', 10.4, 17, ENCRE); },
    rempart: () => { B.rect(3, 9, 22, 17, '#8b94a0'); for (let i = 0; i < 4; i++) B.rect(3 + i * 6, 5, 4, 5, '#8b94a0'); for (let j = 0; j < 5; j++) for (let i = -1; i < 5; i++) { const x = 3 + i * 5.4 + (j % 2 ? 2.7 : 0); B.rect(Math.max(3.4, x), 10 + j * 3.2, Math.min(4.6, 24.8 - x), 2.4, j % 2 ? '#a9b4c0' : '#9aa5b2'); } B.poly([[9.4, 26], [9.4, 19], [11, 16.4], [14, 15.2], [17, 16.4], [18.6, 19], [18.6, 26]], '#5b3820'); B.poly([[10.6, 26], [10.6, 19.4], [14, 16.6], [17.4, 19.4], [17.4, 26]], '#8a5a2f'); B.rect(5, 1, .8, 6, '#5b3820'); B.poly([[5.8, 1], [11, 2.6], [5.8, 4.4]], '#e0412f'); mot(B, '80', 11, 11, '#fffaea'); },
    maestro: () => { B.cap(5, 25, 22, 6, 1.1, .7, '#fffaea'); B.disc(5.4, 24.6, 2.4, or[1]); B.disc(5, 24.2, 1.8, or[0]); for (const [x, y, c] of [[20, 14, '#e0412f'], [9, 9, '#4fb3e8'], [24, 20, '#6cc067']]) { B.ell(x, y, 2.4, 1.8, c); B.rect(x + 1.6, y - 8, 1, 8, c); B.rect(x + 1.6, y - 8, 4, 1.6, c); } dessineBallon(B, 15, 21.6, 3.8, .5); },
    abonne: () => { B.poly([[2, 9], [23, 5], [26, 19], [5, 23]], '#d08e1c'); B.poly([[3, 9.8], [22.4, 6.2], [25, 18.2], [5.8, 22]], or[0]); B.poly([[3, 9.8], [9, 8.6], [11.6, 21], [5.8, 22]], '#e0412f'); mot(B, '45', 13.6, 10.4, ENCRE, 1.5); B.disc(7.2, 14.6, 1.8, '#fffaea'); for (let i = 0; i < 5; i++) B.rect(10 + i * .5, 9.6 + i * 2.4, .8, 1.2, '#7a4a12'); },
    romancier: () => { for (const [x, y, c, l] of [[4, 19, '#2b5fd9', 20], [6, 14, '#e0412f', 17], [5, 9, '#3b8a45', 18]]) { B.rect(x, y, l, 5, c); B.rect(x, y, l, 1.2, plusClair(c, .3)); B.rect(x + l - 4, y + 1.4, 4, 2.6, '#fffaea'); B.rect(x + 3, y, 1, 5, or[0]); } B.cap(25, 1, 17, 8, 1.3, 1, '#fffaea'); B.poly([[17.4, 6.4], [18.8, 8.4], [15.4, 9.2]], or[1]); B.disc(21.4, 21.4, 5, or[1]); B.disc(21, 21, 4, or[0]); mot(B, '15', 18.2, 18.6, ENCRE, .9); },
    isole: () => { B.rect(1.6, 4, 25, 19, '#7a4a24'); B.rect(3, 5.4, 22.2, 16, '#2f5746'); for (const [a, b_, c, d] of [[6, 10, 12, 17], [12, 10, 6, 17]]) B.cap(a, b_, c, d, 1.1, 1.1, or[0]); for (const y of [12, 15]) B.rect(14.4, y, 4.4, 1.2, '#fffaea'); B.ell(22, 13.6, 1.9, 2.4, '#8fe0b0'); B.rect(6, 23, 7, 1.6, '#fffaea'); },
    legendesc: () => { for (let i = 0; i < 10; i++) { const a = -1.571 + i * .628; etoile(14 + Math.cos(a) * 10.4, 14 + Math.sin(a) * 10.4, 3.4, or[0], or[1]); } B.disc(14, 14, 6.4, '#5b2f9a'); B.disc(13.6, 13.6, 5.4, '#8a4fd0'); mot(B, '10', 10.2, 10.6, '#fffaea', 1.3); },
    artificier: () => { for (const [x, y, r, c, d] of [[10, 9, 8, '#ff7a5c', or[0]], [21, 7, 5.6, '#7ff0e0', '#fffaea']]) for (let i = 0; i < 10; i++) { const a = i * .628; B.cap(x + Math.cos(a) * r * .3, y + Math.sin(a) * r * .3, x + Math.cos(a) * r, y + Math.sin(a) * r, .6, .8, i % 2 ? c : d); } B.cap(9, 26, 16, 17, 1.6, 1.6, '#e0412f'); B.poly([[14.4, 16], [18, 18.6], [19, 13.6]], or[0]); B.cap(16, 25.6, 22, 17.6, 1.4, 1.4, '#2b5fd9'); B.poly([[20.6, 16.8], [23.8, 19], [24.6, 14.8]], '#fffaea'); },
    quatuor: () => { mini(14, 1, or[0], or[2]); mini(6.4, 7.6, '#b78af0', '#e8d8ff'); mini(21.6, 7.6, '#4fd0c4', '#d6fff8'); mini(14, 11, '#6cc067', '#d8ffd0'); B.rect(1.4, 21, 25.2, 3, '#7a4a24'); B.rect(1.4, 21, 25.2, 1, '#b0713a'); B.rect(3.4, 24, 21.2, 2, '#5b3820'); },
    viete: () => { B.rect(5, 5, 18, 18, '#efdcae'); B.ell(14, 4.4, 11, 2.8, '#d9bf86'); B.ell(14, 23.8, 11, 2.8, '#d9bf86'); B.ell(4.4, 4.4, 1.6, 2, '#b89a5c'); B.ell(23.6, 23.8, 1.6, 2, '#b89a5c'); const c = '#4a2f1c'; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const z = graineCase(i + 3, j + 7); if (z < .82) B.rect(7 + i * 2.5, 8 + j * 2.4, z < .3 ? 1 : 1.8, 1.4, c); } B.disc(14, 19.6, 3.4, '#9c2a20'); B.disc(13.6, 19.2, 2.6, '#d8432f'); mot(B, 'V', 12.4, 17.2, '#ffd9c4', .9); },
    platined: () => { D.platine(); B.disc(22, 21, 5.4, ar[1]); B.disc(21.6, 20.6, 4.4, '#8ff0c0'); mot(B, '4', 20.2, 18.2, '#0f5a3c'); }
  });
  Object.assign(D, {
    vingtcinq: () => { for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) B.rect(2 + i * 4.6, 2 + j * 4.6, 4.1, 4.1, (i + j) % 2 ? '#1c8a9a' : or[0]); B.rect(10, 16, 17, 10, '#c2183a'); B.rect(10, 16, 17, 1.2, '#ff8fa4'); mot(B, '625', 13, 19, '#fffaea'); },
    caravane: () => { B.rect(2, 3, 24, 22, '#f6b872'); B.rect(2, 3, 24, 7, '#7fb0cc'); B.disc(20, 9, 3.6, '#fff3c0'); B.poly([[2, 18], [9, 13], [17, 16], [26, 12], [26, 25], [2, 25]], '#e0a05a'); B.poly([[2, 25], [2, 21], [12, 18], [26, 22], [26, 25]], '#c98448'); const c = '#5a3524'; B.ell(10, 14, 4.4, 2.2, c); B.disc(10.4, 11.4, 2, c); for (const x of [6.8, 8.6, 11.4, 13.2]) B.rect(x, 15, 1, 5, c); B.cap(14, 13.4, 16.4, 8.8, .9, .8, c); B.rect(15.8, 7.6, 3, 1.6, c); B.rect(8.4, 10.4, 4, 1.4, '#e0412f'); },
    magicien: () => { B.ell(14, 22, 12, 3.4, '#20283a'); B.rect(7, 9, 14, 13, '#20283a'); B.rect(7, 17, 14, 2.6, '#c2183a'); B.ell(14, 9, 7, 2, '#3c4a68'); B.ell(14, 9, 5.4, 1.2, '#10141f'); dessineBallon(B, 14, 6, 4.4, .5); for (const [x, y] of [[4, 6], [23.4, 4.6], [22, 12]]) etoile(x, y, 2.6, or[0], or[1]); },
    seriee: () => { flamme('#c2183a', '#ffc98a'); mot(B, '80', 10.4, 17, ENCRE); },
    araignee: () => { for (const r of [4, 8, 12]) for (let i = 0; i < 8; i++) { const a = i * .785, b_ = a + .785; B.seg(14 + Math.cos(a) * r, 14 + Math.sin(a) * r, 14 + Math.cos(b_) * r, 14 + Math.sin(b_) * r, '#dfe6ee'); } for (let i = 0; i < 4; i++) { const a = i * .785; B.seg(14 - Math.cos(a) * 12, 14 - Math.sin(a) * 12, 14 + Math.cos(a) * 12, 14 + Math.sin(a) * 12, '#dfe6ee'); } dessineBallon(B, 7, 6.6, 3.6, .5); for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const y = 9 + i * 2.6; B.cap(16, 12.6, 16 + d * 5.6, y - 1.6, .45, .4, '#2a2036'); B.cap(16 + d * 5.6, y - 1.6, 16 + d * 8, y + 2.2, .4, .35, '#2a2036'); } B.ell(16, 14.6, 3.2, 3.8, '#2a2036'); B.disc(16, 10.2, 2.3, '#4a3c64'); B.rect(14.8, 9.4, .9, .9, '#ff5a4a'); B.rect(16.6, 9.4, .9, .9, '#ff5a4a'); B.rect(6, 19, 16, 8, '#c2183a'); B.rect(6, 19, 16, 1, '#ff8fa4'); mot(B, '130', 8.4, 21, '#fffaea'); },
    meneur: () => { B.disc(14, 14, 12, '#1f5f8a'); B.disc(13.5, 13.5, 10.8, '#2f7fb4'); for (let i = 0; i < 5; i++) { const a = -1.571 + i * 1.257; B.cap(14, 14, 14 + Math.cos(a) * 9, 14 + Math.sin(a) * 9, .7, .5, or[0]); B.disc(14 + Math.cos(a) * 9.4, 14 + Math.sin(a) * 9.4, 2, '#fffaea'); } dessineBallon(B, 14, 14, 4.4, .5); },
    monument: () => { B.rect(4, 18.4, 20, 8, '#a9b4c0'); B.rect(4, 18.4, 20, 1.2, '#eef3f7'); B.rect(7.4, 15.4, 13.2, 3, '#8b94a0'); B.disc(14, 3.8, 2.4, or[0]); B.poly([[10.6, 6.4], [17.4, 6.4], [16.4, 12], [11.6, 12]], or[0]); B.cap(11, 7.2, 7, 3.4, 1, .9, or[0]); B.cap(17, 7.2, 21, 3.4, 1, .9, or[0]); B.rect(11.6, 11.4, 1.8, 4, or[1]); B.rect(14.6, 11.4, 1.8, 4, or[1]); mot(B, '60', 10.4, 20.4, ENCRE); },
    bibliotheque: () => { B.rect(2, 2, 24, 24, '#7a4a24'); B.rect(3.4, 3.4, 21.2, 9.6, '#4a2a14'); B.rect(3.4, 15, 21.2, 9.6, '#4a2a14'); for (const [x, y, w, h, c] of [[4, 4.6, 3, 8.4, '#c2183a'], [7.2, 6, 2.4, 7, '#1c8a9a'], [9.8, 4.2, 3.4, 8.8, or[0]], [13.6, 5.6, 2.6, 7.4, '#5a2f8a'], [16.6, 4.6, 3, 8.4, '#3b8a45'], [20, 6, 3.4, 7, '#e07a2c'], [4.4, 16.4, 3.4, 8.2, '#2b5fd9'], [8.2, 17.6, 2.6, 7, '#e0412f'], [11, 16, 3, 8.6, '#fffaea']]) { B.rect(x, y, w, h, c); B.rect(x, y + 1.6, w, .8, '#fff3c4'); } B.disc(20, 20, 4.4, or[1]); B.disc(19.6, 19.6, 3.6, or[0]); mot(B, '20', 16.8, 17.4, ENCRE, .9); },
    traducteur: () => { B.poly([[2, 4], [16, 4], [16, 14], [9, 14], [5, 18], [6, 14], [2, 14]], '#fffaea'); mot(B, 'ABC', 4, 6.6, '#2b5fd9'); B.poly([[12, 11], [26, 11], [26, 21], [22, 21], [23, 25], [18, 21], [12, 21]], '#1c8a9a'); ecrisFin(B, 'x', 28, 25, 2, '#fffaea', L57P); ecrisFin(B, '=', 41, 25, 2, or[0], L57P); },
    legendesd: () => { for (let i = 0; i < 15; i++) { const a = -1.571 + i * .419; etoile(14 + Math.cos(a) * 11, 14 + Math.sin(a) * 11, 2.8, or[0], or[1]); } B.disc(14, 14, 7.4, '#94122c'); B.disc(13.6, 13.6, 6.4, '#c2183a'); mot(B, '15', 9.6, 10.2, '#fffaea', 1.4); },
    sirocco: () => { B.disc(14, 14, 12, '#e6b06c'); B.disc(13.4, 13.4, 10.8, '#f3c988'); for (const [y, x0, x1] of [[8, 4, 19], [13, 7, 24], [18, 3, 17]]) { B.rect(x0, y, x1 - x0, 2, '#a8693a'); B.disc(x1, y - 1.4, 2.6, '#a8693a'); B.disc(x1, y - 1.4, 1.2, '#f3c988'); B.rect(x0 + 2, y + 3, (x1 - x0) * .6, 1, '#c98a50'); } dessineBallon(B, 20, 21, 3.6, .5); },
    cinqcoupes: () => { mini(14, .6, or[0], or[2]); mini(5.6, 5, '#b78af0', '#e8d8ff'); mini(22.4, 5, '#4fd0c4', '#d6fff8'); mini(9.4, 11, '#6cc067', '#d8ffd0'); mini(18.6, 11, '#2f9ab0', '#c8f4ff'); B.rect(1, 22, 26, 2.6, '#7a4a24'); B.rect(1, 22, 26, 1, '#b0713a'); B.rect(3, 24.6, 22, 1.8, '#5b3820'); },
    khwarizmi: () => { B.poly([[2, 7], [14, 10], [26, 7], [26, 23], [14, 26], [2, 23]], '#7a4a24'); B.poly([[3.4, 6], [13.4, 8.6], [13.4, 24], [3.4, 21.4]], '#fbf0d2'); B.poly([[24.6, 6], [14.6, 8.6], [14.6, 24], [24.6, 21.4]], '#efe0b8'); for (let i = 0; i < 4; i++) { B.rect(5, 9.6 + i * 2.8, 6.6, .8, '#8a6a48'); } B.rect(17, 12, 5, 5, '#4fb3e8'); B.rect(17, 17, 5, 2, '#ff8a3c'); B.rect(22, 12, 1.6, 5, '#ff8a3c'); B.rect(22, 17, 1.6, 2, or[0]); croissant(B, 14, 4, 3, 1.4, -.8, 2.3, or[0]); },
    platinee: () => { D.platine(); B.disc(22, 21, 5.4, ar[1]); B.disc(21.6, 20.6, 4.4, '#ff8fa4'); mot(B, '5', 20.2, 18.2, '#6a0f24'); }
  });
  Object.assign(D, {
    sixpuissance: () => { for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) B.rect(1.4 + i * 6.6 + a * 2, 1.4 + j * 6.6 + b * 2, 1.6, 1.6, (i + j) % 2 ? '#3a4a9c' : or[0]); B.rect(9, 15, 18, 11, '#c2183a'); B.rect(9, 15, 18, 1.2, '#ff8fa4'); mot(B, '729', 12, 18.4, '#fffaea'); },
    postale: () => { B.poly([[2, 9], [18, 4], [22, 17], [6, 22]], '#c4a86a'); B.rect(5, 8, 21, 16, '#fffaea'); B.rect(6.4, 9.4, 18.2, 13.2, '#ff9f7a'); B.rect(6.4, 9.4, 18.2, 5, '#6a6ab4'); B.disc(16, 16, 2.6, '#fff2b8'); B.poly([[7, 19], [11, 11], [15, 19]], '#7d567e'); B.rect(6.4, 18.6, 18.2, 4, '#3f8fb4'); B.rect(20.4, 9.4, 4.2, 5, '#d8232f'); B.rect(21.4, 10.6, 2.2, 2.6, '#fffaea'); },
    renard: () => { B.poly([[3, 3], [10, 9], [18, 9], [25, 3], [24.6, 15], [14, 26], [3.4, 15]], '#e07a2c'); B.poly([[4.6, 5.4], [9, 9.6], [5.4, 11]], '#4a2418'); B.poly([[23.4, 5.4], [19, 9.6], [22.6, 11]], '#4a2418'); B.poly([[4, 15], [11, 16.6], [14, 25], [14, 26]], '#fffaea'); B.poly([[24, 15], [17, 16.6], [14, 25], [14, 26]], '#fffaea'); B.rect(8.4, 12.6, 2.6, 2, ENCRE); B.rect(17, 12.6, 2.6, 2, ENCRE); B.disc(14, 23.4, 1.7, ENCRE); },
    drapeau: () => { B.cap(5, 26, 9, 3, 1, 1, '#c98f5a'); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) B.poly([[8.6 + i * 4 - j * .7, 3.4 + j * 4 + i * .5], [12.6 + i * 4 - j * .7, 3.9 + j * 4 + i * .5], [12 + i * 4 - j * .7, 7.9 + j * 4 + i * .5], [8 + i * 4 - j * .7, 7.4 + j * 4 + i * .5]], (i + j) % 2 ? or[0] : '#ff4a2c'); B.rect(12, 20, 14, 1.4, '#5fe08a'); B.rect(14, 23, 10, 1, '#5fe08a'); },
    serief: () => { flamme('#3a4ad0', '#a8c4ff'); mot(B, '100', 8.6, 17, ENCRE); },
    barricade: () => { for (const [x, y, w, c] of [[2, 6, 24, '#c98f5a'], [4, 12, 21, '#a8703c'], [1.4, 18, 25, '#c98f5a']]) { B.rect(x, y, w, 4.6, c); B.rect(x, y, w, 1, '#f0c48a'); for (const i of [2, w - 3]) B.rect(x + i, y + 1.8, 1, 1, '#4a2f1c'); } B.cap(5, 25, 11, 4, 1.4, 1.4, '#7a4a24'); B.cap(23, 25, 17, 4, 1.4, 1.4, '#7a4a24'); B.rect(7, 10, 14, 8.6, '#20283a'); mot(B, '180', 8.6, 11.8, or[0]); },
    orchestre: () => { B.disc(14, 14, 12, '#5a2f8a'); B.disc(13.4, 13.4, 10.8, '#7a4ab0'); B.cap(6, 22, 21, 6, 1, .6, '#fffaea'); B.disc(6, 22, 2, or[0]); for (const [x, y, c] of [[9, 10, or[0]], [20, 17, '#7ff0e0']]) { B.ell(x, y, 2.2, 1.6, c); B.rect(x + 1.4, y - 7, .9, 7, c); B.rect(x + 1.4, y - 7, 3.4, 1.4, c); } mot(B, '180', 9, 23, '#fffaea', .9); },
    fidelite: () => { B.rect(3, 5, 22, 20, '#fffaea'); B.rect(3, 5, 22, 6, '#3a4a9c'); B.rect(7, 3, 2, 5, ENCRE); B.rect(19, 3, 2, 5, ENCRE); mot(B, '75', 7.4, 13.4, '#e0412f', 1.9); },
    encyclo: () => { for (const [x, h, c] of [[1.4, 19, '#c2183a'], [6.6, 21, '#1c8a9a'], [11.8, 20, or[1]], [17, 22, '#5a2f8a'], [22.2, 19, '#3b8a45']]) { B.rect(x, 25 - h, 4.8, h, c); B.rect(x, 25 - h, 1, h, plusClair(c, .35)); B.rect(x, 25 - h + 3, 4.8, 1, '#fff3c4'); B.rect(x, 20.6, 4.8, 1, '#fff3c4'); } B.rect(.6, 25, 27, 2, '#7a4a24'); B.disc(14, 14, 5.4, or[1]); B.disc(13.6, 13.6, 4.5, or[0]); mot(B, '25', 10.4, 11.4, ENCRE); },
    legendese: () => { for (let i = 0; i < 20; i++) { const a = -1.571 + i * .314; etoile(14 + Math.cos(a) * 11.6, 14 + Math.sin(a) * 11.6, 2.4, i % 2 ? or[0] : ar[0], i % 2 ? or[1] : ar[1]); } B.disc(14, 14, 8, '#16296e'); B.disc(13.6, 13.6, 7, '#2a4fd0'); mot(B, '20', 9, 9.8, '#fffaea', 1.4); },
    voltige: () => { B.disc(14, 14, 12.4, '#2f8fdc'); B.disc(13.6, 13.6, 11.2, '#6fbcee'); for (const [d, c] of [[-3.4, '#2b5fd9'], [0, '#fffdf2'], [3.4, '#e0412f']]) { B.cap(4 + d * .2, 21 + d * .7, 16 + d * .5, 11 + d * .8, 1.7, 1, c); B.poly([[16 + d * .5, 9.6 + d * .8], [22.4 + d * .5, 6 + d * .8], [18.4 + d * .5, 12.4 + d * .8]], '#fffaea'); } },
    harriot: () => { B.disc(18.6, 8, 7, '#d9d2c4'); B.disc(18, 7.4, 6.2, '#fff8e0'); B.disc(16.6, 6, 1.5, '#cfc8ba'); B.disc(20, 9.6, 1.9, '#cfc8ba'); B.cap(3, 20, 15, 12.6, 1.8, 2.7, '#8a5a34'); B.cap(3, 19.4, 15, 11.8, .7, .9, '#d9a26a'); B.cap(14.4, 13, 16.4, 11.8, 3.1, 3.1, or[0]); B.cap(2.4, 20.4, 3.6, 19.6, 2.2, 2.2, or[0]); for (const x of [6, 10, 14]) B.cap(10, 17, x, 26.4, .8, .8, '#5a3a2c'); },
    sixcoupes: () => { mini(14, 0, or[0], or[2]); mini(5.4, 3.4, '#b78af0', '#e8d8ff'); mini(22.6, 3.4, '#4fd0c4', '#d6fff8'); mini(8.4, 10, '#6cc067', '#d8ffd0'); mini(19.6, 10, '#2f9ab0', '#c8f4ff'); mini(14, 11.4, '#ff6a6a', '#ffd8d0'); B.rect(1, 22, 26, 2.6, '#7a4a24'); B.rect(1, 22, 26, 1, '#b0713a'); B.rect(3, 24.6, 22, 1.8, '#5b3820'); },
    platinef: () => { D.platine(); B.disc(22, 21, 5.4, ar[1]); B.disc(21.6, 20.6, 4.4, '#a8c4ff'); mot(B, '6', 20.2, 18.2, '#16296e'); }
  });
  { // la flamme : un anneau de couleur, la flamme, et le nombre de jours
    const jours = (n, a, b, c, d) => () => { for (let i = 0; i < 24; i++) { const q = i / 24 * 6.283, r = 12 + (i % 2); B.disc(14 + Math.cos(q) * r * .92, 14 + Math.sin(q) * r * .92, 1.6, i % 2 ? a : b); } B.disc(14, 14, 10.6, '#2a1830'); B.poly([[14, 3], [18, 9.6], [21, 13.6], [20, 19], [14, 22.4], [8, 19], [7, 13.6], [10, 10.4], [11, 13], [13, 8.6]], c); B.poly([[14, 9.6], [17, 13.6], [17.6, 18], [14, 21.4], [10.4, 18], [11, 14.4], [12.6, 16]], d); const t = String(n); B.rect(14 - t.length * 2.4 - 1, 19, t.length * 4.8 + 2, 7.6, ENCRE); mot(B, t, 14 - t.length * 2.1 + .4, 20.3, '#fffaea'); };
    const croixb = (x, y, r, c) => { B.cap(x - r, y - r, x + r, y + r, 1, 1, c); B.cap(x + r, y - r, x - r, y + r, 1, 1, c); }, coche = (x, y, c) => { B.cap(x - 3, y, x - .6, y + 2.6, 1, 1, c); B.cap(x - .6, y + 2.6, x + 3.6, y - 3, 1, 1, c); };
    Object.assign(D, {
      flammea: jours(3, '#c98a4c', '#e0a86a', '#ff7a2c', '#ffd23e'), flammeb: jours(7, '#9aa7b6', '#dfe6ee', '#ff6a2c', '#ffd23e'), flammec: jours(14, '#d08e1c', '#ffd23e', '#ff5a2c', '#ffe07a'), flammed: jours(30, '#9c2a20', '#ff7a5c', '#ff5a2c', '#fff0a8'), flammee: jours(60, '#7a3fa0', '#c98af0', '#ff4a5a', '#ffd8a0'), flammef: jours(100, '#ffd23e', '#fff3bf', '#4fb3e8', '#e8fbff'),
      defia: () => { B.disc(14, 15, 10.5, '#e0412f'); B.disc(14, 15, 8.4, '#fffaea'); B.cap(7, 5.4, 4.4, 8, 2, 2, '#e0412f'); B.cap(21, 5.4, 23.6, 8, 2, 2, '#e0412f'); B.cap(14, 15, 14, 9.6, .8, .8, ENCRE); B.cap(14, 15, 18, 17, .8, .8, ENCRE); B.disc(14, 15, 1.4, '#e0412f'); B.cap(7.4, 23.6, 5.6, 26, 1, 1, '#9c2a20'); B.cap(20.6, 23.6, 22.4, 26, 1, 1, '#9c2a20'); },
      defib: () => { B.disc(14, 14, 11.6, or[1]); B.disc(14, 14, 10.2, or[0]); B.disc(14, 14, 8.4, '#232c42'); for (let i = 0; i < 12; i++) { const q = i / 12 * 6.283; B.rect(14 + Math.cos(q) * 7 - .5, 14 + Math.sin(q) * 7 - .5, 1, 1, '#fffaea'); } mot(B, '50', 10.4, 11.6, '#ffd23e'); },
      cinqcinq: () => { for (let i = 0; i < 5; i++) { const q = -Math.PI / 2 + i * 1.2566; dessineBallon(B, 14 + Math.cos(q) * 8.6, 14 + Math.sin(q) * 8.6, 4.2, .4 + i); } B.disc(14, 14, 4.2, '#6cc067'); coche(13.6, 14, '#fffaea'); },
      dimanche: () => { B.rect(4, 5, 20, 20, '#fffaea'); B.rect(4, 5, 20, 7, '#7a3fa0'); mot(B, 'DIM', 8.6, 6.2, '#fffaea'); B.rect(8, 2.6, 2, 4, ENCRE); B.rect(18, 2.6, 2, 4, ENCRE); dessineBallon(B, 14, 18.4, 5, .5); },
      retoura: () => { B.disc(14, 14, 10.8, '#2b7fb4'); B.disc(13.6, 13.6, 9.6, '#4fb3e8'); croixb(10, 11, 3, '#e0412f'); coche(17.6, 17.4, '#fffaea'); },
      retourb: () => { B.poly([[4, 16], [14, 6], [23, 13], [13, 24]], '#f07a9a'); B.poly([[4, 16], [9, 11], [18, 18], [13, 24]], '#fbfbf4'); B.poly([[4, 16], [6, 14], [15, 21.6], [13, 24]], '#d9cca6'); B.rect(14, 24, 11, 1, '#c3ccd6'); croixb(22, 22, 1.6, '#c3ccd6'); },
      retourc: () => { B.poly([[14, 2], [24, 5], [23, 17], [14, 26], [5, 17], [4, 5]], '#3b8a45'); B.poly([[14, 4], [22, 6.4], [21.2, 16.2], [14, 23.6], [6.8, 16.2], [6, 6.4]], '#6cc067'); B.cap(10, 13.4, 13, 16.6, 1.4, 1.4, '#fffaea'); B.cap(13, 16.6, 18.6, 9.4, 1.4, 1.4, '#fffaea'); },
      ami: () => { B.cap(3, 18, 11, 13, 2.8, 2.6, '#e0412f'); B.cap(25, 18, 17, 13, 2.8, 2.6, '#2b5fd9'); B.cap(11, 13, 16, 14.6, 2.4, 2.2, '#c98f62'); B.cap(17, 13, 12.6, 15.6, 2.2, 2, '#f3cfac'); dessineBallon(B, 14, 6, 4.2, .5); B.rect(9, 22, 10, 2, or[0]); }
    });
  }
  { // saison 2 : des flèches, une loupe, la cathédrale
    const fl = (x0, y0, x1, y1, c, r = 1.3) => { const d = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / d, uy = (y1 - y0) / d, a = x1 - ux * 5, b = y1 - uy * 5; B.cap(x0, y0, a, b, r, r, c); B.poly([[x1, y1], [a - uy * 3.6, b + ux * 3.6], [a + uy * 3.6, b - ux * 3.6]], c); }, prairie = () => { B.rect(2, 3, 24, 22, '#3f8f4c'); for (let i = 0; i < 4; i++) { B.rect(2, 3 + i * 7, 24, .5, '#a8dca0'); B.rect(2 + i * 8 - .5, 3, .5, 22, '#a8dca0'); } };
    Object.assign(D, {
      enquete: () => { B.cap(18, 18, 24, 24.6, 2.2, 2.6, '#7a4a24'); B.disc(12, 12, 10, or[1]); B.disc(11.6, 11.6, 9, or[0]); B.disc(12, 12, 7, '#cfeaf6'); B.disc(11.4, 11.4, 6.2, '#eaf8fd'); B.poly([[8, 9], [10, 8], [12, 9], [14, 8], [16, 9], [15, 13], [12, 15.4], [9, 13]], '#2b2740'); B.rect(9.4, 10.6, 1.8, 1, '#d3a8ff'); B.rect(12.8, 10.6, 1.8, 1, '#d3a8ff'); },
      traceur: () => { prairie(); dessineBallon(B, 6, 21, 3, .5); fl(7, 20, 22.6, 6.6, '#ffd23e'); }, geometre: () => { prairie(); fl(4, 22, 12, 9, '#ffd23e'); fl(12, 9, 24, 13, '#ff9ad0'); fl(4, 22, 23.6, 15.4, '#8fe8ff', 1); mot(B, '60', 15, 19, '#fffdf2'); },
      beauce: () => { B.rect(2, 3, 24, 13, '#a8d8f4'); B.rect(2, 16, 24, 9, '#e8bb52'); for (let i = 0; i < 8; i++) { B.rect(3.4 + i * 3, 13.6, .8, 8, '#b9782a'); B.ell(3.8 + i * 3, 13.4, 1.1, 2, '#f9e2a0'); } B.disc(18, 7.4, 4.2, '#e0412f'); B.ell(18, 7.4, 1.6, 4.2, '#ffd23e'); B.poly([[15.4, 10.4], [20.6, 10.4], [19, 13], [17, 13]], '#e0412f'); B.rect(17, 13.4, 2, 1.8, '#7a4a24'); },
      averse: () => { const arc = (rx, ry, c) => B.poly(Array.from({ length: 25 }, (_, i) => [14 - Math.cos(i * Math.PI / 24) * rx, 23 - Math.sin(i * Math.PI / 24) * ry]), c); B.rect(2, 3, 24, 22, '#8fb4d0'); ['#f0483c', '#ff9a3c', '#ffe04a', '#5fce6a', '#3fa8f0', '#8a5ae0'].forEach((c, i) => arc(12 - i * 1.6, 14 - i * 1.6, c)); arc(2.6, 4.6, '#8fb4d0'); B.rect(2, 21, 24, 4, '#469a50'); dessineBallon(B, 14, 20, 3.4, .5); }, laser: () => { B.rect(2, 3, 24, 22, '#14223a'); for (const [x, c] of [[5, '#3fe0a0'], [14, '#4fc8ff'], [23, '#ff5ac8']]) B.seg(x, 24, 14, 11, c, 1, 3); B.disc(14, 11, 5, '#fffdf2'); B.disc(14, 11, 3.6, '#e0412f'); B.disc(14, 11, 2, '#fffdf2'); B.disc(14, 11, .8, '#e0412f'); },
      preuves: () => { for (const [x, y, c] of [[3, 7, '#d9cca6'], [6, 5, '#efe2bf'], [9, 3, '#fffaea']]) B.rect(x, y, 15, 19, c); for (let i = 0; i < 4; i++) B.rect(11, 6.6 + i * 3, 11 - (i % 2) * 3, 1, '#7f94c9'); B.disc(20.6, 20, 5.6, '#2f8a4a'); B.disc(20.2, 19.6, 4.7, '#5fc06a'); B.cap(17.8, 19.8, 19.6, 21.8, 1, 1, '#fffaea'); B.cap(19.6, 21.8, 23, 17.6, 1, 1, '#fffaea'); },
      chasles: () => { B.rect(8, 3, 12, 11, '#2a2a38'); B.rect(8, 3, 3, 11, '#4a4a60'); B.rect(8, 11, 12, 3, '#4a5aa8'); B.ell(14, 14.6, 10.4, 2.2, '#2a2a38'); fl(4, 24, 13.4, 18.6, '#ffd23e', 1.1); fl(13.4, 18.6, 24.6, 23.6, '#ff9ad0', 1.1); },
      indice: () => { prairie(); B.disc(14, 14, 5, '#a8dca0'); B.disc(14, 14, 4.2, '#3f8f4c'); B.rect(13.6, 3, 1, 22, '#fffdf2'); for (const [e, c] of [[7, '#c2185a'], [4, '#ffffff']]) B.seg(3, 23, 25, 5, c, 1, e); }, platineg: () => { D.platine(); for (const [x, h] of [[18.6, 11], [24, 9]]) { B.rect(x - 1.6, 26 - h * .6, 3.4, h * .6, '#ecdfc2'); B.poly([[x - 1.8, 26 - h * .6], [x + .1, 26 - h], [x + 2, 26 - h * .6]], '#c9bb9c'); } B.disc(21.4, 23, 1.6, '#2450c8'); }
    });
  }
  (D[id] || D.platine)(); B.contour(ENCRE);
  if (!ok) for (let i = 0; i < B.d.length; i++) if (B.d[i]) B.d[i] = B.d[i] === K(ENCRE) ? K('#4a5673') : K('#36415c');
  return B.toile();
}
(window.LV = window.LV || []).push(11);
