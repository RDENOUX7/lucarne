/* LUCARNE : les petits dessins de maths du chapitre 3.
   D.k : 'carre' { aire, cote } ; 'zones' { a, b } ; 'arbre' { r, n } ; 'parts' { L: [[haut, bas], …] } ; 'rangs' { t, n } : la virgule de t bouge de n rangs (à gauche si n > 0) */
'use strict';

const DSN = { ...CHD, ' ': ['00', '00', '00', '00', '00', '00', '00'], 'm': ['00000', '00000', '11010', '10101', '10101', '10101', '10101'], '²': ['110', '001', '010', '111', '000', '000', '000'] };
const ENCRES_DSN = ['#4fb3e8', '#b06af0', '#ff8a3c'];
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
  }
};
const peintDessin = (D, W, encre = '#fffaea') => DESSINS[D.k].peint(D, W, encre);
(window.LV = window.LV || []).push(4);
