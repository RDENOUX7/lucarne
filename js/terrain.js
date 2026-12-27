/* LUCARNE : la carte du chapitre (un terrain vu de haut), les icônes, les trophées et la carte du joueur */
'use strict';

const PAL = { K: ENCRE, W: '#fffaea', G: '#4fa84a', g: '#3a8a3e', B: '#4fb3e8', b: '#2b7fb4', Y: '#ffd23e', y: '#d08e1c', R: '#e0412f', r: '#9c2a20', P: '#fbf3dc', p: '#d9cca6', S: '#c3ccd6', s: '#7f8a9b', O: '#b0713a', o: '#7a4a24', N: '#232c42', V: '#6cc067', v: '#3b8a45', M: '#f3cfac' };
const ICONES = {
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
  bascule: ['...KKK....', '..KWWWK...', '.KWWWWWK..', 'KWWWWWWWK.', 'KKKKKKKKK.', '..........', 'KKKKKKKKK.', 'KWWWWWWWK.', '.KWWWWWK..', '..KWWWK...', '...KKK....'],
  retour: ['.....KK...', '....KWK...', '...KWWKKKK', '..KWWWWWWK', '.KWWWWWWWK', '..KWWWWWWK', '...KWWKKKK', '....KWK...', '.....KK...'],
  croix: ['.KK...KK.', 'KWWK.KWWK', 'KWWWKWWWK', '.KWWWWWK.', '..KWWWK..', '.KWWWWWK.', 'KWWWKWWWK', 'KWWK.KWWK', '.KK...KK.'],
  copain: ['...KKKK......', '..KooooK.....', '..KoMMMK.KKKK', '..KMKMKK.KWWK', '..KMMMMK.KKKK', '...KMMK..KWWK', '.KKBBBBKKMKKK', 'KBBBBBBBBMK..', 'KBKBBBBKKK...', 'KMKBBBBK.....', '.KKBBBBK.....', '..KNNNNK.....', '..KNKKNK.....', '..KKK.KKK....']
};
const _ic = {};
/** renvoie une image (data:) d'une icône */
function icone(n) { if (_ic[n]) return _ic[n]; const L = ICONES[n] || [''], b = n === 'ballon' ? new Buf(13, 13) : new Buf(Math.max(...L.map(l => l.length)), L.length); if (n === 'ballon') dessineBallon(b, 6.5, 6.5, 5.4, .5); else b.spr(L.map(l => l.padEnd(b.w, '.')), PAL, 0, 0); const c = b.toile(); return _ic[n] = { src: c.toDataURL(), w: b.w, h: b.h }; }
/** e : grossissement, en pixels du jeu */
const imgIcone = (n, e = 1, cl = '') => { const i = icone(n); return `<img class="ic ${cl}" src="${i.src}" style="width:calc(var(--p)*${i.w * e});height:calc(var(--p)*${i.h * e})" alt="" draggable="false">`; };

/* ---------- la carte du chapitre ---------- */
class Carte {
  constructor(t) { this.t = t; this.g = t.getContext('2d'); }
  /** noeuds : [{u:-1..1, v:0..1}] en coordonnées du terrain (v = 0 : but adverse) */
  prepare(cssW, cssH, haut, bas, noeuds, etat, joueur, chapitre = 1) {
    const px = taillePixel(cssW), W = Math.ceil(cssW / px), H = Math.ceil(cssH / px); Object.assign(this, { px, W, H, noeuds, etat, joueur });
    this.t.width = W; this.t.height = H; this.t.style.width = W * px + 'px'; this.t.style.height = H * px + 'px'; this.g.imageSmoothingEnabled = false;
    const yt = Math.round(haut / px) + 46, yb = Math.round((cssH - bas) / px) - 8, wt = W * .37, wb = W * .56, cx = W / 2, a = .68; this.yt = yt; this.yb = yb;
    this.P = (u, v) => { const k = v * a / (1 + (a - 1) * v), y = yt + (yb - yt) * k, w = wt + (wb - wt) * k; return [cx + u * w, y, .6 + .42 * k]; };
    const B = new Buf(W, H), g = graine(41), kit = joueur.tenue, P = this.P;
    // tribune du fond et des côtés
    B.rect(0, 0, W, H, '#2a3550'); foule(B, 0, W, -4, Math.ceil((yt - 10) / 5) + 1, graine(5), { plein: .97, allee: 44, tenues: [kit.c1, kit.c2, kit.c1, kit.c2, '#f4efe0', '#2c3444', '#e0412f'], gradin: ['#6f7a8a', '#5f6a7a'], fonce: .45, nuit: '#1a2340', idx: 0, exc: 0 });
    panneaux(B, W, yt - 17, 9, [['CHAPITRE ' + chapitre, '#e0412f', '#fffdf2'], ['BUVETTE', '#fffdf2', '#1a2233'], ['LUCARNE', '#1a2233', '#ffd23e'], ['GARAGE MARTINEZ', '#2b5fd9', '#fffdf2']], graine(9));
    // abords puis terrain tondu en bandes
    B.rect(0, yt - 8, W, H, '#3c8b42'); const n = 9;
    for (let i = 0; i < n; i++) { const v0 = i / n, v1 = (i + 1) / n, A = P(-1, v0), C = P(1, v0), D = P(1, v1), E = P(-1, v1); B.poly([[A[0], A[1]], [C[0], C[1]], [D[0], D[1] + .6], [E[0], E[1] + .6]], i % 2 ? '#4fa84a' : '#5ab554'); }
    B.poly([[P(-1, 1)[0], yb - 1], [P(1, 1)[0], yb - 1], [W + 60, H], [-60, H]], '#4fa84a');
    for (let i = 0; i < W * H / 40; i++) { const x = g() * W, y = yt - 8 + g() * (H - yt + 8), c = B.lit(x, y); if (c) B.rect(x, y, 1, 1, g() < .5 ? plusSombre(c, .1) : plusClair(c, .1)); }
    const L = (a0, a1, b0, b1) => { const A = P(a0, a1), D = P(b0, b1), m = 10; for (let i = 0; i < m; i++) { const q0 = P(a0 + (b0 - a0) * i / m, a1 + (b1 - a1) * i / m), q1 = P(a0 + (b0 - a0) * (i + 1) / m, a1 + (b1 - a1) * (i + 1) / m); B.seg(q0[0], q0[1], q1[0], q1[1], '#f4f3e2'); if (a1 === b1) B.seg(q0[0], q0[1] + 1, q1[0], q1[1] + 1, '#f4f3e2', .55); } };
    L(-1, 0, 1, 0); L(-1, 0, -1, 1); L(1, 0, 1, 1); L(-1, .5, 1, .5); L(-.56, 0, -.56, .2); L(.56, 0, .56, .2); L(-.56, .2, .56, .2); L(-.28, 0, -.28, .08); L(.28, 0, .28, .08); L(-.28, .08, .28, .08); L(-.56, 1, -.56, .84); L(.56, 1, .56, .84); L(-.56, .84, .56, .84);
    const arc = (cu, cv, ru, rv, a0, a1) => { let q; for (let i = 0; i <= 40; i++) { const t = a0 + (a1 - a0) * i / 40, p = P(cu + Math.cos(t) * ru, cv + Math.sin(t) * rv); if (q) B.seg(q[0], q[1], p[0], p[1], '#f4f3e2'); q = p; } }; arc(0, .5, .3, .12, 0, 6.283); arc(0, .14, .24, .1, .62, 2.52); { const p = P(0, .5); B.disc(p[0], p[1], 1.6, '#f4f3e2'); }
    // but adverse
    const by = yt, bw = 27, bh = 22; for (let x = -bw + 3; x < bw - 1; x += 4) B.seg(cx + x, by - bh + 4, cx + x, by - 3, '#eef3ea', .55); for (let y = 4; y < bh - 2; y += 4) B.seg(cx - bw + 3, by - bh + y, cx + bw - 3, by - bh + y, '#eef3ea', .55);
    B.rect(cx - bw - 1, by - bh - 1, bw * 2 + 2, 4, ENCRE); B.rect(cx - bw - 1, by - bh, 4, bh + 2, ENCRE); B.rect(cx + bw - 3, by - bh, 4, bh + 2, ENCRE); B.rect(cx - bw, by - bh, bw * 2, 2, '#fffef6'); B.rect(cx - bw, by - bh, 2, bh + 1, '#fffef6'); B.rect(cx + bw - 2, by - bh, 2, bh + 1, '#fffef6');
    // passes
    const S = noeuds.map(q => P(q.u, q.v)); for (let i = 0; i + 1 < S.length; i++) { const A = S[i], D = S[i + 1], fait = etat[i] === 2, mx = (A[0] + D[0]) / 2 + (i % 2 ? -22 : 22), my = (A[1] + D[1]) / 2; let q = null, d = 0; for (let k = 0; k <= 60; k++) { const t = .1 + k / 60 * .76, x = A[0] * (1 - t) ** 2 + 2 * mx * t * (1 - t) + D[0] * t * t, y = A[1] * (1 - t) ** 2 + 2 * my * t * (1 - t) + D[1] * t * t; if (q) { d += Math.hypot(x - q[0], y - q[1]); if (fait || Math.floor(d / 5) % 2 === 0) { B.rect(x - 1, y + 1, 2, 2, '#2c6b34'); B.rect(x - 1, y, 2, 2, fait ? '#ffd23e' : '#fffaea'); } if (k === 60) { const an = Math.atan2(y - q[1], x - q[0]); for (const s of [2.5, -2.5]) B.cap(x, y, x + Math.cos(an + s) * 6, y + Math.sin(an + s) * 6, 1.1, 1.1, fait ? '#ffd23e' : '#fffaea'); } } q = [x, y]; } }
    this.fond = B.toile(); this.S = S; this.cache = {}; return this;
  }
  pos(i) { const p = this.S[i]; return [p[0] * this.px, p[1] * this.px, p[2]]; }
  sprite(cle, o) { if (!this.cache[cle]) { const f = figure(o); this.cache[cle] = { c: f.b.toile(), ox: f.ox, oy: f.oy }; } return this.cache[cle]; }
  rend(t) {
    const g = this.g, J = this.joueur, { S, etat } = this; if (!S) return; g.drawImage(this.fond, 0, 0);
    // gardien de la finale
    const E = GARDIENS.euclide, i0 = Math.floor(t * 2) % 2, e = this.sprite('eu' + i0, { s: .5, pose: POSES[i0 ? 'garde2' : 'garde'], tenue: E.tenue, peau: E.peau, coiffe: E.coiffe, gants: E.gants, barbe: E.barbe, barbeLongue: 1, lauriers: 1, toge: 1 }); g.drawImage(e.c, Math.round(this.W / 2 - e.ox + Math.sin(t) * 4), this.yt - e.oy);
    const mates = [{ peau: 4, coiffe: { s: 'tresses', c: '#23191a' } }, { peau: 0, coiffe: { s: 'court', c: '#7a4a28' } }, { peau: 3, coiffe: { s: 'boucles', c: '#23191a' } }];
    S.forEach((p, i) => {
      if (this.noeuds[i].finale) return; const ici = i === this.courant, m = ici ? { peau: J.peau, coiffe: J.coiffe } : mates[i % 3], s = Math.max(.62, p[2]) * .82, P = etat[i] === 0 ? 'bras' : ici ? (Math.sin(t * 3) > 0 ? 'debout' : 'hanches') : 'debout';
      const f = this.sprite(i + P + (ici ? 'J' : '') + etat[i], { s, pose: POSES[P], tenue: etat[i] === 0 ? { c1: '#9aa4b0', c2: '#7f8a97', m: 'uni', short: '#8a94a1', bas: '#9aa4b0', pieds: '#5d6775', ecusson: '#9aa4b0' } : J.tenue, peau: etat[i] === 0 ? '#a3a7ad' : m.peau, coiffe: etat[i] === 0 ? { s: m.coiffe.s, c: '#59616d' } : m.coiffe, humeur: etat[i] === 2 ? 'content' : '' });
      g.globalAlpha = .28; g.fillStyle = ENCRE; g.fillRect(Math.round(p[0] - 9 * s), Math.round(p[1]), Math.round(18 * s), 3); g.globalAlpha = 1; const saut = ici ? Math.abs(Math.sin(t * 3)) * 0 : 0; g.drawImage(f.c, Math.round(p[0] - f.ox), Math.round(p[1] - f.oy + 1 - saut));
    });
    if (this.courant !== undefined) { const p = S[this.courant], b = Math.abs(Math.sin(t * 4)) * 7, r = 3.4, k = Math.floor(t * 8) % 15, c = this.cache['b' + k] || (this.cache['b' + k] = (() => { const q = new Buf(13, 13); dessineBallon(q, 6.5, 6.5, r, k * .42, this.ballonCol || undefined); return { c: q.toile() }; })()); const x = p[0] + (this.noeuds[this.courant].finale ? 0 : 14 * p[2]), y = p[1] + (this.noeuds[this.courant].finale ? 26 : 0); g.globalAlpha = .28; g.fillStyle = ENCRE; g.fillRect(Math.round(x - 3), Math.round(y), 7, 2); g.globalAlpha = 1; g.drawImage(c.c, Math.round(x - 6.5), Math.round(y - 9 - b)); }
  }
  demarre() { if (this.actif) return; this.actif = true; let d = 0; const b = ms => { if (!this.actif) return; requestAnimationFrame(b); if (ms - d < 60) return; d = ms; this.rend(ms / 1000); }; requestAnimationFrame(b); }
  arrete() { this.actif = false; }
}

/* ---------- trophées, 26 x 26 ---------- */
const TROPHEES = [
  { id: 'debut', nom: 'Coup d’envoi', t: 'Termine ton premier match.' },
  { id: 'cinq', nom: 'Sans-faute', t: 'Marque les 5 tirs au niveau Moyen ou plus.' },
  { id: 'remontada', nom: 'Remontada', t: 'Rate ton premier tir, et gagne quand même le match.' },
  { id: 'tetu', nom: 'Têtu', t: 'Perds un match, puis reviens le gagner.' },
  { id: 'aveugle', nom: 'Sans filet', t: 'Gagne un match Difficile sans demander d’indice.' },
  { id: 'serie', nom: 'Série de 15', t: 'Marque 15 buts d’affilée.' },
  { id: 'elephant', nom: 'Mémoire d’éléphant', t: 'Réussis 3 sur 3 à cinq décrassages.' },
  { id: 'jours', nom: 'Toujours là', t: 'Joue 5 jours différents.' },
  { id: 'stylo', nom: 'Stylo rouge', t: 'Fais valider ta première copie.' },
  { id: 'cqfd', nom: 'CQFD', t: 'Fais valider la copie de démonstration de l’épisode 2.' },
  { id: 'mur', nom: 'Le Mur est tombé', t: 'Gagne un match au niveau Légende.' },
  { id: 'lucarne', nom: 'Pleine lucarne', t: 'Marque les 5 tirs au niveau Légende.' },
  { id: 'euclide', nom: 'Euclide battu', t: 'Gagne la finale à Alexandrie.' },
  { id: 'platine', nom: 'Platine', t: 'Termine le chapitre à 100 %.' }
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
  (D[id] || D.platine)(); B.contour(ENCRE);
  if (!ok) for (let i = 0; i < B.d.length; i++) if (B.d[i]) B.d[i] = B.d[i] === K(ENCRE) ? K('#4a5673') : K('#36415c');
  return B.toile();
}

/** le fond de la carte du joueur : rayons aux couleurs du maillot */
function peintVignette(w, h, J, note, humeur) {
  const B = new Buf(w, h), c1 = J.tenue.c1, c2 = J.tenue.c2, f = lumi(c1) > .8 ? c2 : c1, s = plusSombre(f, .22), cl = plusClair(f, .22);
  B.rect(0, 0, w, h, f); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = Math.atan2(y - h * .62, x - w * .5) / Math.PI * 9 + 20; if (Math.floor(a) % 2) B.p(x, y, ((x + y) % 2 && Math.hypot(x - w / 2, y - h * .62) < 26) ? K(cl) : K(s)); }
  const g = figure({ s: 1.9, pose: { ...POSES.debout }, tenue: J.tenue, peau: J.peau, coiffe: J.coiffe, humeur: humeur || 'content', toge: J.tenue.toge, lauriers: J.tenue.toge, haut: 66, large: 60 }); B.colle(g.b, Math.round(w * .56 - g.ox), Math.round(h + 47 - g.oy));
  return B.toile();
}
