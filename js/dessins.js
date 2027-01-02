/* LUCARNE : les petits dessins de maths des chapitres 3 à 6.
   D.k : 'carre' { aire, cote } ; 'zones' { a, b } ; 'arbre' { r, n } ; 'parts' { L: [[haut, bas], …] } ; 'rangs' { t, n } : la virgule de t bouge de n rangs (à gauche si n > 0) ;
   'aire' { c, l, m } : un rectangle coupé en morceaux, avec les longueurs en haut (c), à gauche (l) et l'aire de chaque morceau (m ; '?' à trouver, '' rien, '#' le terrain) ;
   'chaine' { de, ops, vers } : les opérations qu'on fait à un nombre, dans l'ordre ;
   'balance' { g: [a, b], d: [c, d] } : ax + b d'un côté, cx + d de l'autre (un ballon rouge pour ce qui est négatif) ; 'cartes' { c, p } : deux cartes et leur produit ;
   'cloche' { z, s, n } : un ballon qui retombe à z mètres, sommet à s mètres, et deux points à la même hauteur (n : [où, distance, distance, hauteur]) ;
   'triangle' { v, h, b } : un triangle rectangle ; 'barres' { L: [[nom, morceaux], …], T } : un schéma en barres et son total ;
   'balance' avec s : '<' ou '>' : elle penche du côté le plus lourd ; 'tableau' { z, L: [[morceau, signes], …], fin: [nom, signes] } : un tableau de signes déjà rempli */
'use strict';

const DSN = { ...CHD, ' ': ['00', '00', '00', '00', '00', '00', '00'], 'm': ['00000', '00000', '11010', '10101', '10101', '10101', '10101'], '²': ['110', '001', '010', '111', '000', '000', '000'],
  'x': ['00000', '00000', '10001', '01010', '00100', '01010', '10001'], 'y': ['00000', '00000', '10001', '10001', '01111', '00001', '01110'], 'p': ['00000', '00000', '11110', '10001', '11110', '10000', '10000'], '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'], '×': ['00000', '10001', '01010', '00100', '01010', '10001', '00000'], '÷': ['00000', '00100', '00000', '11111', '00000', '00100', '00000'], 'É': ['00010', '00100', '11111', '10000', '11110', '10000', '11111'],
  'È': ['01000', '00100', '11111', '10000', '11110', '10000', '11111'], 'Ã': ['01101', '10010', '01110', '10001', '11111', '10001', '10001'], 'Œ': ['0111111', '1001000', '1001000', '1001110', '1001000', '1001000', '0111111'], '’': ['11', '01', '10', '00', '00', '00', '00'], '=': ['00000', '00000', '11111', '00000', '11111', '00000', '00000'],
  '(': ['01', '10', '10', '10', '10', '10', '01'], ')': ['10', '01', '01', '01', '01', '01', '10'], '∞': ['0000000', '0000000', '0110110', '1001001', '0110110', '0000000', '0000000'] };
const ENCRES_DSN = ['#4fb3e8', '#b06af0', '#ff8a3c'];
/** la couleur de ce qu'on cherche : elle doit se lire sur un panneau sombre comme sur un panneau clair */
const vifDsn = encre => lumi(encre) > .5 ? '#ffb02e' : '#b8480f';
/** écrit un texte centré, en gras */
function mesureDsn(t) { return largeurEn(t, DSN); }
function ecritDsn(B, t, x, y, c) { t = String(t).replace(/\u202f/g, ' '); const X = Math.round((x - mesureDsn(t) / 2) * B.e), Y = Math.round(y * B.e); for (const d of [0, 1]) ecrisFin(B, t, X + d, Y, B.e, c, DSN); }
/** une zone coloriée, avec son bord et son reflet */
function zoneDsn(B, x, y, l, h, c) { B.rect(x, y, l, h, plusSombre(c, .25)); B.rect(x + 1, y + 1, l - 2, h - 2, c); B.rect(x + 1, y + 1, l - 2, .5, plusClair(c, .45)); }

const DESSINS = {
  carre: {
    dit: D => `Un carré. Aire : ${D.aire} m². Côté : ${D.cote === '?' ? 'à trouver' : D.cote + ' m'}.`,
    peint(D, W, encre) {
      const s = 34, B = new Buf(W, s + 2), la = `${D.aire} m²`.replace(/\u202f/g, ' '), lc = D.cote === '?' ? '?' : `${D.cote} m`.replace(/\u202f/g, ' '), l = Math.max(s, mesureDsn(la) + 8), x0 = Math.round((W - l - 12 - mesureDsn(lc)) / 2);
      zoneDsn(B, x0, 1, l, s, ENCRES_DSN[0]); ecritDsn(B, la, x0 + l / 2 + .5, s / 2 - 2, '#10223a'); const x = x0 + l + 5; // la mesure du côté, à droite
      B.rect(x, 2, 1, s - 2, encre); for (const y of [1, s]) B.rect(x - 2, y, 5, 1, encre); ecritDsn(B, lc, x + 6 + mesureDsn(lc) / 2, s / 2 - 2, encre); return B;
    }
  },
  zones: {
    dit: D => `Deux zones carrées de ${D.a} et ${D.b} de côté, posées dans un grand carré : il reste deux rectangles vides.`,
    peint(D, W, encre) {
      const s = 70, B = new Buf(W, s + 2), k = s / (D.a + D.b), a = Math.round(D.a * k), x0 = Math.round((W - s) / 2), vide = (x, y, l, h) => { B.rect(x, y, l, h, '#d9cca6'); for (let i = -h; i < l; i += 5) for (let j = 0; j < h; j++) { const u = i + j; if (u >= 0 && u < l) B.rect(x + u, y + j, 1, 1, '#b9ab84'); } if (l >= 28 && h >= 11) { B.rect(x + l / 2 - 13, y + h / 2 - 5, 26, 10, '#d9cca6'); ecritDsn(B, 'VIDE', x + l / 2, y + h / 2 - 3.5, '#6b5f41'); } };
      B.rect(x0 - 1, 0, s + 2, s + 2, encre); vide(x0, 1, a, s - a); vide(x0 + a, 1 + s - a, s - a, a); zoneDsn(B, x0, 1 + s - a, a, a, ENCRES_DSN[0]); zoneDsn(B, x0 + a, 1, s - a, s - a, ENCRES_DSN[1]);
      for (const [n, x, y, l] of [[D.a, x0, 1 + s - a, a], [D.b, x0 + a, 1, s - a]]) { const t = nb(n * n).replace(/\u202f/g, ' '); if (mesureDsn(t) + 3 <= l) ecritDsn(B, t, x + l / 2 + .5, y + l / 2 - 3, '#10223a'); } return B;
    }
  },
  arbre: {
    dit: D => `Un arbre : à chaque étape, chacun partage à ${D.r} personnes.`,
    peint(D, W, encre) {
      const H = 9 + D.n * 11, B = new Buf(W, H), L = Math.min(W - 8, D.r ** D.n * 11), X = (i, k) => (W - L) / 2 + (i + .5) * L / D.r ** k, Y = k => 4 + k * 11;
      for (let k = 1; k <= D.n; k++) for (let i = 0; i < D.r ** k; i++) B.seg(X(Math.floor(i / D.r), k - 1), Y(k - 1) + 2, X(i, k), Y(k) - 2, encre, .5, 1);
      for (let k = 0; k <= D.n; k++) for (let i = 0; i < D.r ** k; i++) { const r = k === 0 ? 3.6 : k === D.n && D.r > 2 ? 1.9 : 2.6; B.disc(X(i, k), Y(k), r + .7, '#161226'); B.disc(X(i, k), Y(k), r, k ? ENCRES_DSN[(k - 1) % 3] : '#ffd23e'); } return B;
    }
  },
  parts: {
    dit: D => D.L.map(([a, b]) => `Une barre coupée en ${b}, ${a} coloriées.`).join(' '),
    peint(D, W, encre) {
      const h = 10, B = new Buf(W, D.L.length * (h + 4) - 3), l = Math.min(150, W - 34), x0 = Math.round((W - l) / 2);
      D.L.forEach(([a, b], j) => { const y = j * (h + 4); B.rect(x0 - 1, y, l + 2, h + 1, '#161226'); for (let i = 0; i < b; i++) { const x = x0 + Math.round(i * l / b), x1 = x0 + Math.round((i + 1) * l / b); B.rect(x + (i ? .5 : 0), y + 1, x1 - x - (i ? .5 : 0), h - 1, i < a ? ENCRES_DSN[j % 3] : '#e9e2cc'); if (i < a) B.rect(x + (i ? .5 : 0), y + 1, x1 - x - (i ? .5 : 0), .5, plusClair(ENCRES_DSN[j % 3], .45)); } }); void encre; return B;
    }
  },
  rangs: {
    dit: D => `La virgule bouge de ${Math.abs(D.n)} rang${Math.abs(D.n) > 1 ? 's' : ''}.`,
    peint(D, W, encre) {
      const t = D.t.replace(/[\s\u202f]/g, ''), [e, d = ''] = t.split(','), C = [...e + d], p0 = e.length, p1 = p0 - D.n; while (C.length < p1) C.push('0');
      const n = Math.abs(D.n), l = Math.min(10, Math.floor((W - 6) / C.length)), B = new Buf(W, 37), x0 = Math.round((W - l * C.length) / 2), X = p => x0 + p * l, z = C.findIndex(c => c !== '0'), dernier = C.length - 1 - [...C].reverse().findIndex(c => c !== '0');
      C.forEach((c, i) => { for (const d of [0, 1]) ecrisFin(B, c, Math.round((X(i) + (l - 5) / 2) * B.e) + d, 23 * B.e, B.e, i >= z && i <= dernier ? encre : melange(K(encre), '#9aa3b5', .75), DSN); });
      const s = D.n > 0 ? -1 : 1; for (let i = 0; i < n; i++) { const a = X(p0 + s * i), b = X(p0 + s * (i + 1)), m = (a + b) / 2; for (let q = 0; q < 24; q++) { const u = Math.PI * q / 24, v = Math.PI * (q + 1) / 24; B.seg(m - Math.cos(u) * (l / 2 - .5), 20 - Math.sin(u) * 6, m - Math.cos(v) * (l / 2 - .5), 20 - Math.sin(v) * 6, ENCRES_DSN[2], 1, 2); } }
      const f = X(p1); B.poly([[f - 2.5, 18.4], [f + 2.5, 18.4], [f, 22]], ENCRES_DSN[2]); // l'arrivée
      if (p0 < C.length || D.n > 0) B.rect(X(p0) - .5, 29, 1, 2, '#9aa3b5'); B.rect(f - 1, 29, 2, 3, ENCRES_DSN[2]); B.rect(f - 1.5, 32, 1.5, 1.5, ENCRES_DSN[2]);
      ecritDsn(B, `${n} RANG${n > 1 ? 'S' : ''}`, (X(p0) + f) / 2, 3, ENCRES_DSN[2]); return B;
    }
  },
  aire: {
    dit: D => { const v = t => ({ '?': 'à trouver', '': 'vide', '#': 'le terrain' })[t] || t; return `Un rectangle coupé en ${D.c.length * D.l.length} morceaux. En haut : ${D.c.join(', ')}. À gauche : ${D.l.join(', ')}. Les aires : ${D.m.flat().map(v).join(', ')}.`; },
    peint(D, W, encre) {
      const L = { 1: [86], 2: [64, 40], 3: [28, 66, 28] }[D.c.length], H = { 1: [26], 2: [25, 17], 3: [15, 25, 15] }[D.l.length], g = Math.max(...D.l.map(mesureDsn)) + 5, l = L.reduce((a, b) => a + b), h = H.reduce((a, b) => a + b), B = new Buf(W, h + 12), x0 = Math.round((W - l - g) / 2 + g), rang = t => /x|p/.test(t) ? 1 : 0;
      B.rect(x0 - 1, 9, l + 2, h + 2, '#161226'); let y = 10;
      D.l.forEach((tl, j) => { let x = x0; D.c.forEach((tc, i) => { const t = D.m[j][i], w = L[i], k = H[j]; if (t === '#') { B.rect(x, y, w, k, '#3f9a4d'); B.rect(x + 2, y + 2, w - 4, .5, '#dff3d8'); B.rect(x + 2, y + k - 2.5, w - 4, .5, '#dff3d8'); B.rect(x + 2, y + 2, .5, k - 4, '#dff3d8'); B.rect(x + w - 2.5, y + 2, .5, k - 4, '#dff3d8'); B.rect(x + w / 2, y + 2, .5, k - 4, '#dff3d8'); }
        else { zoneDsn(B, x + (i ? .5 : 0), y + (j ? .5 : 0), w - (i ? .5 : 0), k - (j ? .5 : 0), ENCRES_DSN[2 - rang(tl) - rang(tc)]); if (t) ecritDsn(B, t, x + w / 2 + .5, y + k / 2 - 3, '#10223a'); }
        if (!j) ecritDsn(B, tc, x + w / 2 + .5, 1, encre); x += w; }); ecritDsn(B, tl, x0 - 4 - mesureDsn(tl) / 2, y + H[j] / 2 - 3, encre); y += H[j]; }); return B;
    }
  },
  chaine: {
    dit: D => `Une chaîne d’opérations. Au départ : ${D.de === '?' ? 'à trouver' : D.de}. Dans l’ordre : ${D.ops.map(t => t.toLowerCase()).join(', puis ')}. À l’arrivée : ${D.vers === '?' ? 'à trouver' : D.vers}.`,
    peint(D, W, encre) {
      const boite_ = t => Math.max(20, mesureDsn(t) + 8), n = D.ops.length; let m = 8, S; const larg = () => D.ops.map(t => mesureDsn(t) + m); do { S = larg().reduce((a, b) => a + b) + boite_(D.de) + boite_(D.vers); m--; } while (S + 5 * (n + 1) > W && m > 3);
      const g = Math.max(3, Math.min(11, Math.floor((W - S) / (n + 1)))), P = larg(), B = new Buf(W, 20); let x = Math.round((W - S - g * (n + 1)) / 2);
      const bloc = (t, l, c, op) => { if (op) { B.rect(x + 1, 3, l - 2, 14, '#161226'); B.rect(x, 4, l, 12, '#161226'); B.rect(x + 1, 4, l - 2, 12, c); B.rect(x + 1, 4, l - 2, .5, plusClair(c, .45)); } else { B.rect(x, 1, l, 18, '#161226'); B.rect(x + 1, 2, l - 2, 16, c); } ecritDsn(B, t, x + l / 2 + .5, 6.5, '#10223a'); x += l; }, fleche = () => { const a = x + (g - 3) / 2; B.poly([[a, 7], [a + 3, 10], [a, 13]], encre); x += g; };
      bloc(D.de, boite_(D.de), D.de === '?' ? '#ffd23e' : '#fff3dc'); D.ops.forEach((t, i) => { fleche(); bloc(t, P[i] , ENCRES_DSN[i % 3], 1); }); fleche(); bloc(D.vers, boite_(D.vers), D.vers === '?' ? '#ffd23e' : '#fff3dc'); return B;
    }
  },
  balance: {
    dit: D => { const c = ([a, b]) => { const L = []; if (a) L.push(a === 1 ? 'un sac x' : a > 0 ? `${a} sacs x` : `moins ${Math.abs(a)} x`); if (b) L.push(b > 0 ? `un poids de ${b}` : `moins ${-b}`); return L.join(' et ') || 'rien'; }; return `Une balance ${D.s ? `qui penche ${D.s === '<' ? 'à droite' : 'à gauche'}` : 'en équilibre'}. À gauche : ${c(D.g)}. À droite : ${c(D.d)}.`; },
    peint(D, W, encre) {
      const l = Math.min(76, Math.floor((W - 10) / 2)), pe = D.s ? 5 : 0, B = new Buf(W, 47 + pe * 2), N = '#161226', cx = W / 2, ym = 32 + pe, yc = d => D.s ? ym + (D.s === '<' ? 1 : -1) * d * pe : ym; // le dessus des plateaux : le plus lourd descend
      const sac = (x, y, t = 'x', w = 11) => { B.rect(x + 1, y - 9, w - 2, 9, N); B.rect(x, y - 8, w, 7, N); B.rect(x + w / 2 - 2.5, y - 12, 5, 3.5, N); B.rect(x + 1, y - 8, w - 2, 7, '#c98f4a'); B.rect(x + 1, y - 8, w - 2, .5, '#ecc27f'); B.rect(x + 1, y - 2, w - 2, 1, '#9d6a31'); B.rect(x + w / 2 - 1.5, y - 11.5, 3, 2, '#c98f4a'); B.rect(x + w / 2 - 2, y - 9.5, 4, 1, '#e0412f'); ecritDsn(B, t, x + w / 2 + .5, y - 8.5, '#2b1a0c'); };
      const poids = (x, y, t, w) => { B.rect(x + w / 2 - 3, y - 13, 6, 3, N); B.rect(x + w / 2 - 1.5, y - 12, 3, 1.5, encre === '#161226' ? '#fffaea' : '#26304d'); B.poly([[x + 1.5, y - 10.5], [x + w - 1.5, y - 10.5], [x + w, y], [x, y]], N); B.poly([[x + 2.4, y - 9.5], [x + w - 2.4, y - 9.5], [x + w - 1.1, y - 1], [x + 1.1, y - 1]], '#9db4d8'); B.rect(x + 2.5, y - 9.5, w - 5, .5, '#dfeaff'); ecritDsn(B, t, x + w / 2 + .5, y - 8.5, '#10223a'); };
      const ballon_ = (x, y, t, w) => { const c = x + w / 2; B.seg(c, y - 14, c, y, encre, 1, 1); B.poly([[c - 1.5, y - 12], [c + 1.5, y - 12], [c, y - 14.5]], N); B.ell(c, y - 20.5, w / 2, 7.2, N); B.ell(c, y - 20.5, w / 2 - 1, 6.2, '#e8513f'); B.rect(c - w / 2 + 3.5, y - 25, 2.5, 1, '#ffb0a0'); ecritDsn(B, t, c + .5, y - 24, '#fffaea'); };
      for (const [c, [a, b], cote_] of [[cx - l / 2 - 4, D.g, -1], [cx + l / 2 + 4, D.d, 1]]) {
        const y0 = yc(cote_), O = [], n = Math.abs(a); if (a > 0 && a <= 8) O.push(['sacs', (a > 4 ? Math.ceil(a / 2) : a) * 11.5]); else if (a) { const t = a > 0 ? `${a}x` : `−${n === 1 ? '' : n}x`; O.push([a > 0 ? 'gros' : 'ballon', mesureDsn(t) + (a > 0 ? 7 : 8), t]); } if (b) O.push([b > 0 ? 'poids' : 'ballon', mesureDsn(nb(b)) + 8, nb(b).replace(/\u202f/g, ' ')]);
        const T = O.reduce((s, o) => s + o[1], 0) + Math.max(0, O.length - 1) * 2; let x = Math.round((c - T / 2) * 2) / 2;
        for (const [q, w, t] of O) { if (q === 'sacs') { const k = a > 4 ? Math.ceil(a / 2) : a; for (let i = 0; i < a - k; i++) sac(x + (i + (2 * k - a) / 2) * 11.5, y0 - 11.5); for (let i = 0; i < k; i++) sac(x + i * 11.5, y0); } else (q === 'gros' ? sac : q === 'poids' ? poids : ballon_)(x, y0, t, w); x += w + 2; }
        B.rect(c - l / 2, y0, l, 3, N); B.rect(c - l / 2 + 1, y0, l - 2, 2, '#f2c14e'); B.rect(c - l / 2 + 1, y0, l - 2, .5, '#fff0bd'); B.rect(c - 1.5, y0 + 3, 3, 4, N); B.rect(c - .5, y0 + 2.5, 1, 4.5, '#b9ab84');
      }
      const y0 = ym, e = l / 2 + 4; for (let x = -e - 3; x < e + 3; x += .5) B.rect(cx + x, yc(x / e) + 6, .5, 3.5, N); for (let x = -e - 2; x < e + 2; x += .5) B.rect(cx + x, yc(x / e) + 7, .5, 1.5, '#e0a52e'); B.poly([[cx, y0 + 5], [cx + 7, y0 + 15], [cx - 7, y0 + 15]], N); B.poly([[cx, y0 + 7], [cx + 5, y0 + 14], [cx - 5, y0 + 14]], '#d0683c'); B.disc(cx, y0 + 7.8, 2, N); B.disc(cx, y0 + 7.8, 1, '#fff0bd'); return B;
    }
  },
  tableau: {
    dit: D => { const m = { '+': 'plus', '−': 'moins', '0': 'zéro', '‖': 'double barre', '': '' }, l = ([t, c]) => `${t} : ${c.map(v => m[v]).filter(Boolean).join(', ')}`; return `Un tableau de signes. En haut : ${D.z.join(', ')}. ${[...D.L, D.fin].map(l).join('. ')}.`; },
    peint(D, W, encre) {
      const R = [...D.L, D.fin], n = D.z.length, h = 14, ht = 12, g = Math.max(20, mesureDsn(D.fin[0].toUpperCase()), ...D.L.map(([t]) => mesureDsn(t))) + 7, lb = 13, T = Math.min(W - 4, g + n * lb + (n + 1) * 26), lz = Math.floor((T - g - n * lb) / (n + 1) * 2) / 2, L_ = g + n * lb + (n + 1) * lz, B = new Buf(W, ht + R.length * h + 2), x0 = Math.round((W - L_) / 2), N = '#161226', F = '#fff8e4', X = i => x0 + g + (i >> 1) * (lz + lb) + (i % 2 ? lz : 0); void encre;
      B.rect(x0 - 1, 0, L_ + 2, ht + R.length * h + 2, N); B.rect(x0, 1, L_, ht + R.length * h, F); ecritDsn(B, 'x', x0 + g / 2, 3, N);
      D.z.forEach((t, i) => ecritDsn(B, t, X(2 * i + 1) + lb / 2 + (t[0] === '−' ? -1 : .5), 3, N)); ecritDsn(B, '−∞', x0 + g + 8, 3, '#7a7566'); ecritDsn(B, '+∞', x0 + L_ - 8, 3, '#7a7566');
      R.forEach(([t, c], j) => { const y = ht + 1 + j * h, f = j === R.length - 1; B.rect(x0, y, L_, 1, N); if (f) B.rect(x0, y + 1, L_, h - 1, '#fdeeb8'); ecritDsn(B, f ? t.toUpperCase() : t, x0 + g / 2, y + 4, N);
        c.forEach((v, i) => { const x = X(i), w = i % 2 ? lb : lz, m = x + w / 2; if (i % 2) { if (v === '‖') { B.rect(m - 2, y + 1, 1, h - 1, '#c23a26'); B.rect(m + 1, y + 1, 1, h - 1, '#c23a26'); } else { B.rect(m - .5, y + 1, 1, h - 1, '#c9bd98'); if (v === '0') { B.rect(m - 3.5, y + 3, 7, 9, f ? '#fdeeb8' : F); ecritDsn(B, '0', m + .5, y + 4, N); } } } else { const q = v === '+' ? '#1f7a37' : '#c23a26'; B.rect(m - 3.5, y + h / 2, 7, 1.5, q); if (v === '+') B.rect(m - .75, y + h / 2 - 2.75, 1.5, 7, q); } }); });
      B.rect(x0 + g - 1, 1, 1, ht + R.length * h, N); return B;
    }
  },
  cartes: {
    dit: D => `Deux cartes : ${D.c.map(t => t === '?' ? 'cachée' : t).join(' et ')}. Leur produit : ${D.p}.`,
    peint(D, W, encre) {
      const B = new Buf(W, 32), N = '#161226', L = D.c.map(t => t === '?' ? 20 : Math.max(20, mesureDsn(t) + 8)), lp = Math.max(20, mesureDsn(D.p) + 8), T = L[0] + L[1] + lp + 34; let x = Math.round((W - T) / 2);
      const carte = (t, w, c) => { B.rect(x + 1, 1, w - 2, 30, N); B.rect(x, 2, w, 28, N); B.rect(x + 1, 2, w - 2, 28, c); if (t === '?') { B.rect(x + 2.5, 3.5, w - 5, 25, plusClair(c, .22)); B.rect(x + 3.5, 4.5, w - 7, 23, c); const G = DSN['?']; G.forEach((l, j) => { for (let i = 0; i < 5; i++) if (l[i] === '1') B.rect(x + w / 2 - 5 + i * 2, 9 + j * 2, 2, 2, '#fffaea'); }); } else { B.rect(x + 1, 2, w - 2, .5, '#ffffff'); ecritDsn(B, t, x + w / 2 + .5, 12.5, '#10223a'); } x += w; };
      carte(D.c[0], L[0], D.c[0] === '?' ? '#3f63c4' : '#fff3dc'); ecritDsn(B, '×', x + 8.5, 12.5, encre); x += 17; carte(D.c[1], L[1], D.c[1] === '?' ? '#8a45c9' : '#fff3dc'); ecritDsn(B, '=', x + 8.5, 12.5, encre); x += 17; carte(D.p, lp, '#ffd23e'); return B;
    }
  },
  cloche: {
    dit: D => `Un ballon part du sol, monte, puis redescend. Il retombe ${D.z === '?' ? 'à une distance à trouver' : `à ${D.z} m`}.${D.s ? ` Au plus haut : ${D.s === '?' ? 'à trouver' : D.s + ' m'}.` : ''}${D.n ? ` Il passe deux fois à ${D.n[3]} m de haut : à ${D.n[1]} m, puis à une distance à trouver.` : ''}`,
    peint(D, W, encre) {
      const h = 31, B = new Buf(W, h + 21), l = Math.min(132, W - 26), x0 = Math.round((W - l) / 2), y0 = h + 7, X = u => x0 + u * l, Y = u => y0 - 1 - 4 * u * (1 - u) * h, gris = melange(K(encre), '#8d97a8', .45), txt = (t, x, y, c = encre) => ecritDsn(B, t === '?' ? '?' : `${t} m`, x, y, c);
      B.rect(x0 - 9, y0, l + 18, 3, '#161226'); B.rect(x0 - 8, y0, l + 16, 2, '#4fae5a'); B.rect(x0 - 8, y0, l + 16, .5, '#a5dd8f'); // la pelouse
      const m = D.n ? D.n[0] : 0; if (D.s) { for (let y = Y(.5) + 5; y < y0 - 1; y += 3) B.rect(X(.5) - .5, y, 1, 1.5, gris); txt(D.s, X(.5) + (D.s === '?' ? 7 : 6 + mesureDsn(`${D.s} m`) / 2), y0 - 15, D.s === '?' ? vifDsn(encre) : encre); }
      if (D.n) { for (let x = X(m); x < X(1 - m); x += 3) B.rect(x, Y(m) - .5, 1.5, 1, gris); for (const u of [m, 1 - m]) for (let y = Y(m) + 3; y < y0 - 1; y += 3) B.rect(X(u) - .5, y, 1, 1.5, gris); { const w = mesureDsn(`${D.n[3]} m`), large = X(1 - m) - X(m) > w + 12; txt(D.n[3], large ? X(.5) : X(1 - m) + 8 + w / 2, Y(m) + (large ? 3 : -5)); } }
      for (let i = 0; i <= 44; i++) { const u = i / 44; if (i % 2 === 0) B.rect(X(u) - .75, Y(u) - .75, 1.5, 1.5, encre); }
      if (D.n) for (const u of [m, 1 - m]) dessineBallon(B, X(u), Y(u), 3.6, .5 + u); else dessineBallon(B, X(.5), Y(.5), 3.8, .7);
      B.rect(X(0) - .5, y0 - 2, 1, 6, encre); B.rect(X(1) - .5, y0 - 2, 1, 6, encre); ecritDsn(B, '0', X(0), y0 + 5, encre); if (D.n && X(1) - 4 - mesureDsn(`${D.z} m`) / 2 < X(1 - m) + 6) ecritDsn(B, D.z, Math.max(X(1) + 2, X(1 - m) + 6 + mesureDsn(D.z) / 2), y0 + 5, encre); else txt(D.z, X(1) - (D.z === '?' ? 0 : 4), y0 + 5, D.z === '?' ? vifDsn(encre) : encre);
      if (D.n) { txt(D.n[1], Math.max(X(m), x0 + 9 + mesureDsn(`${D.n[1]} m`) / 2), y0 + 5); txt(D.n[2], X(1 - m), y0 + 5, vifDsn(encre)); } return B;
    }
  },
  triangle: {
    dit: D => { const v = t => t === '?' ? 'à trouver' : `${t} m`; return `Un triangle rectangle. Côté vertical : ${v(D.v)}. Côté horizontal : ${v(D.b)}. Le plus long côté : ${v(D.h)}.`; },
    peint(D, W, encre) {
      const b = 76, h = 34, B = new Buf(W, h + 16), t = q => q === '?' ? '?' : `${q} m`, lv = mesureDsn(t(D.v)), x0 = Math.round((W - b - lv - 6) / 2 + (D.h === '?' ? 0 : 4)), x1 = x0 + b, y0 = h + 4, y1 = 4, N = '#161226', c = q => q === '?' ? vifDsn(encre) : encre;
      B.poly([[x0 - 3, y0 + 1.2], [x1 + 1.2, y0 + 1.2], [x1 + 1.2, y1 - 2.4]], N); B.poly([[x0, y0], [x1, y0], [x1, y1]], ENCRES_DSN[0]); B.poly([[x0 + 8, y0 - 1.6], [x1 - 1.6, y0 - 1.6], [x1 - 1.6, y1 + 4]], plusClair(ENCRES_DSN[0], .25));
      B.rect(x1 - 7, y0 - 7, 7, 1, N); B.rect(x1 - 7, y0 - 7, 1, 7, N); // l'angle droit
      B.disc(x0, y0, 3.2, N); B.disc(x0, y0, 2.2, '#ffd23e'); B.disc(x1, y1, 3.2, N); B.disc(x1, y1, 2.2, '#e8513f');
      ecritDsn(B, t(D.b), (x0 + x1) / 2, y0 + 5, c(D.b)); ecritDsn(B, t(D.v), x1 + 5 + lv / 2, (y0 + y1) / 2 - 3, c(D.v)); ecritDsn(B, t(D.h), (x0 + x1) / 2 - 7 - mesureDsn(t(D.h)) / 2, (y0 + y1) / 2 - 9, c(D.h)); return B;
    }
  },
  barres: {
    dit: D => `Un schéma en barres. ${D.L.map(([n, P]) => `${n[0].toUpperCase() + n.slice(1)} : ${[(k => k > 1 ? `${k} fois x` : k ? 'x' : '')(P.filter(p => p === 'x').length), ...P.filter(p => p !== 'x')].filter(Boolean).join(' et ')}.`).join(' ')} En tout : ${D.T}.`,
    peint(D, W, encre) {
      const n = D.L.length, h = 11, B = new Buf(W, n * (h + 4) - 2), N = '#161226', T = D.T.replace(/\u202f/g, ' '), nom = t => t.toUpperCase(), g = Math.max(...D.L.map(([t]) => mesureDsn(nom(t)))) + 5, lT = mesureDsn(T) + 11, petit = Math.max(0, ...D.L.flatMap(([, P]) => P.filter(p => p !== 'x').map(p => mesureDsn(p) + 6)));
      const nx = Math.max(...D.L.map(([, P]) => P.filter(p => p === 'x').length + (P.some(p => p !== 'x') ? 1e-3 : 0))), place = W - g - lT - 5, lx = Math.min(34, ...D.L.map(([, P]) => { const k = P.filter(p => p === 'x').length, r = P.length > k ? petit : 0; return k ? Math.floor((place - r) / k * 2) / 2 : 99; })), larg = P => P.reduce((s, p) => s + (p === 'x' ? lx : petit), 0), M_ = Math.max(...D.L.map(([, P]) => larg(P))), x0 = Math.round((W - g - M_ - lT) / 2 + g); void nx;
      D.L.forEach(([t, P], j) => { const y = j * (h + 4); ecritDsn(B, nom(t), x0 - 5 - mesureDsn(nom(t)) / 2, y + 2, encre); B.rect(x0 - 1, y, larg(P) + 2, h + 1, N); let x = x0; P.forEach((p, i) => { const w = p === 'x' ? lx : petit, c = p === 'x' ? ENCRES_DSN[0] : ENCRES_DSN[2], d = i ? .5 : 0; B.rect(x + d, y + 1, w - d, h - 1, c); B.rect(x + d, y + 1, w - d, .5, plusClair(c, .5)); ecritDsn(B, p, x + w / 2 + .5, y + 2.5, '#10223a'); x += w; }); });
      const x = x0 + M_ + 4, y = n * (h + 4) - 3; B.rect(x, 0, 2, 1, encre); B.rect(x + 2, 0, 1, y, encre); B.rect(x, y - 1, 2, 1, encre); B.rect(x + 3, y / 2 - .5, 2, 1, encre); ecritDsn(B, T, x + 7 + mesureDsn(T) / 2, y / 2 - 3.5, vifDsn(encre)); return B;
    }
  }
};
const peintDessin = (D, W, encre = '#fffaea') => DESSINS[D.k].peint(D, W, encre);
(window.LV = window.LV || []).push(11);
