/* LUCARNE : la droite graduée et ses intervalles coloriés.
   D : { a, b, pas, I: [[a, b, crochet gauche fermé, crochet droit fermé]], P: [{ x, t }], num: [nombres à écrire], un: 1 si les morceaux forment un seul ensemble } */
'use strict';

const TRAITS = ['#4fb3e8', '#b06af0', '#ff8a3c'];
const CHD = { ...L57, '−': ['000', '000', '000', '111', '000', '000', '000'], ',': ['00', '00', '00', '00', '00', '01', '10'], '?': ['01110', '10001', '00001', '00110', '00100', '00000', '00100'] };

/** un crochet : x, y centre ; vers la droite (serifs à droite) ou la gauche */
function peintCrochet(B, x, y, h, droite, c, encre) {
  const t = 2, s = 4, x0 = x - t / 2, trait = (e, k) => { B.rect(x0 - e, y - h / 2 - e, t + 2 * e, h + 2 * e, k); for (const v of [y - h / 2, y + h / 2 - t]) B.rect((droite ? x0 : x0 - s) - e, v - e, t + s + 2 * e, t + 2 * e, k); };
  trait(1, encre); trait(0, c);
}
/** W : largeur en pixels du jeu ; encre : couleur du trait et des chiffres ; contour : couleur autour des bandes */
function peintDroite(D, W, encre = '#fffaea', contour = '#161226') {
  const I = D.I || [], P = D.P || [], plat = I.length < 2 || !!D.un, ht = P.some(p => p.t) ? 9 : 0, y0 = plat ? 10 + ht : I.length * 14 + 6, H = y0 + 17, B = new Buf(W, H), m = 11, X = x => m + (x - D.a) / (D.b - D.a) * (W - 2 * m), enc = encre;
  // l'axe et sa flèche
  B.rect(2, y0 - .5, W - 6, 1, enc); B.poly([[W - 6, y0 - 3.5], [W - 1, y0], [W - 6, y0 + 3.5]], enc);
  const pas = D.pas, k0 = Math.ceil(D.a / pas - 1e-9), k1 = Math.floor(D.b / pas + 1e-9); for (let k = k0; k <= k1; k++) B.rect(X(k * pas) - .5, y0 - 2, 1, 4, enc);
  // les nombres : les bornes d'abord, puis ce qui tient
  const boites = [], ecrit = (v, force) => { const t = nb(ar(v)).replace(/\u202f/g, ''), w = largeurEn(t, CHD), x = Math.min(W - w - 1, Math.max(1, X(v) - (w - (t[0] === '−' ? 4 : 0)) / 2 - (t[0] === '−' ? 4 : 0))), g = force ? 2 : 5; if (boites.some(([a, b, u]) => u === t || (x < b + g && x + w > a - g))) return; boites.push([x, x + w, t]); B.rect(X(v) - .5, y0 - 3, 1, 6, enc); ecrisFin(B, t, Math.round(x * B.e), Math.round((y0 + 7) * B.e), B.e, enc, CHD); };
  const bornes_ = [...new Set(I.flatMap(i => [i[0], i[1]]).filter(Number.isFinite))]; for (const v of bornes_) ecrit(v, 1); for (const v of D.num || []) ecrit(v, 1); for (const p of P) ecrit(p.x, 1);
  if (!D.num) { const n = k1 - k0 + 1, saut = [1, 2, 5, 10, 20].find(s => n / s * 13 < W - 20) || 20; for (let k = k0; k <= k1; k++) if (k % saut === 0) ecrit(k * pas); }
  // les bandes
  I.forEach(([a, b, ga, gb], i) => {
    const y = plat ? y0 : 8 + i * 14, c = TRAITS[D.un ? 0 : i % 3], h = plat ? 13 : 11, xa = a === -Infinity ? 1 : X(a), xb = b === Infinity ? W - 2 : X(b);
    if (!plat) for (const [v, x] of [[a, xa], [b, xb]]) if (Number.isFinite(v)) for (let q = y + 7; q < y0 - 2; q += 3) B.rect(x - .5, q, 1, 1.5, c);
    B.rect(xa, y - 2.5, xb - xa, 5, contour); B.rect(xa, y - 1.5, xb - xa, 3, c); B.rect(xa, y - 1.5, xb - xa, .5, plusClair(c, .45));
    if (a === -Infinity) { B.poly([[7, y - 5.5], [0, y], [7, y + 5.5]], contour); B.poly([[6, y - 3.8], [1.4, y], [6, y + 3.8]], c); } else peintCrochet(B, xa, y, h, !!ga, c, contour);
    if (b === Infinity) { B.poly([[W - 8, y - 5.5], [W - 1, y], [W - 8, y + 5.5]], contour); B.poly([[W - 7, y - 3.8], [W - 2.4, y], [W - 7, y + 3.8]], c); } else peintCrochet(B, xb, y, h, !gb, c, contour);
  });
  for (const p of P) { const x = X(p.x); if (!plat) for (let q = 3; q < y0 - 4; q += 4) B.rect(x - .5, q, 1, 2, enc); dessineBallon(B, x, y0, 3.8, .5); if (p.t) { const w = largeurEn(p.t, CHD); ecrisFin(B, p.t, Math.round((x - w / 2) * B.e), 0, B.e, enc, CHD); } }
  return B;
}
/** l'intervalle en train d'être écrit, schématisé : deux bornes, deux crochets */
function peintApercu([a, b, ga, gb], W, encre, contour = '#161226') {
  const H = 24, B = new Buf(W, H), y = 8, xa = a === null ? 0 : a === -Infinity ? 1 : W * .3, xb = b === null ? 0 : b === Infinity ? W - 2 : W * .7, c = TRAITS[0], T = v => nb(ar(v)).replace(/\u202f/g, ''); B.rect(2, y - .5, W - 6, 1, encre); B.poly([[W - 6, y - 3.5], [W - 1, y], [W - 6, y + 3.5]], encre);
  const ok = a !== null && b !== null && a < b; if (ok) { B.rect(xa, y - 2.5, xb - xa, 5, contour); B.rect(xa, y - 1.5, xb - xa, 3, c); B.rect(xa, y - 1.5, xb - xa, .5, plusClair(c, .45)); }
  if (ok || a === null || b === null) for (const [v, x, f, g] of [[a, xa, ga, 1], [b, xb, gb, 0]]) { if (v === null) continue; if (Math.abs(v) === Infinity) { const s = v < 0 ? 1 : -1, x0 = v < 0 ? 0 : W - 1; B.poly([[x0 + 7 * s, y - 5.5], [x0, y], [x0 + 7 * s, y + 5.5]], contour); B.poly([[x0 + 6 * s, y - 3.8], [x0 + 1.4 * s, y], [x0 + 6 * s, y + 3.8]], c); continue; } if (f !== null) peintCrochet(B, x, y, 13, g ? !!f : !f, c, contour); else B.rect(x - .5, y - 4, 1, 8, encre); const t = T(v), w = largeurEn(t, CHD); ecrisFin(B, t, Math.round((x - w / 2) * B.e), Math.round((y + 9) * B.e), B.e, encre, CHD); }
  return B;
}

if (typeof module !== 'undefined') module.exports = { peintDroite, peintApercu };
(window.LV = window.LV || []).push(10);
