/* LUCARNE : les personnages. Articulés, dessinés pixel par pixel, avec des volumes et une lumière venue d'en haut à gauche. */
'use strict';

const ENCRE = '#1a2233';
const PEAUX = ['#f3cfac', '#e6b48a', '#c98f62', '#a56c43', '#7d4d2e', '#56341f'];
const CHEVEUX = { noir: '#23191a', brun: '#4a2c1c', chatain: '#7a4a28', blond: '#d9a441', roux: '#b5531f', platine: '#efe6cf', ciel: '#4fb3e8', rouge: '#d8352f' };
const COIFFES = ['degrade', 'court', 'boucles', 'afro', 'tresses', 'crete', 'long', 'rase'];

/* ---------- la matière : cinq tons par couleur, du plus sombre au plus clair ---------- */
const LX = -.46, LY = -.62, LZ = .636; // direction de la lumière
const _ramp = new Map();
/** g : 't' tissu, 'p' peau, 'c' cheveux, 'm' matière brillante */
function rampe(c, g = 't') {
  const cle = K(c) + g; let r = _ramp.get(cle); if (r) return r; const l = lumi(c);
  if (g === 'p') r = [melange(c, '#3a0f1c', .5), melange(c, '#6b2226', .27), K(c), melange(c, '#ffe6bd', .24), melange(c, '#fff4dc', .46)];
  else if (g === 'c') r = l < .22 ? [melange(c, '#07050f', .55), melange(c, '#0b0916', .28), K(c), melange(c, '#8d88b8', .24), melange(c, '#b9b5de', .42)] : [melange(c, '#2a1020', .46), melange(c, '#3a1626', .24), K(c), melange(c, '#fff0c4', .32), melange(c, '#ffffff', .56)];
  else if (l > .82) r = [melange(c, '#4a5590', .46), melange(c, '#6a78b4', .22), K(c), melange(c, '#ffffff', .7), K('#ffffff')];
  else if (l < .2) r = [melange(c, '#05060f', .55), melange(c, '#080a18', .3), K(c), melange(c, '#8b9ad0', .2), melange(c, '#c3cdf0', .4)];
  else r = [melange(c, '#1b1140', .48), melange(c, '#241650', .23), K(c), melange(c, '#fff2c8', .24), melange(c, '#ffffff', .52)];
  _ramp.set(cle, r); return r;
}
const ton = (r, l) => r[l < .16 ? 0 : l < .45 ? 1 : l < .88 ? 2 : 3];
const tonB = (r, l) => r[l < .16 ? 0 : l < .45 ? 1 : l < .8 ? 2 : l < .95 ? 3 : 4]; // brillant
const cloche = (x, l) => Math.exp(-(x * x) / (l * l));
const tri = x => Math.abs(((x % 1) + 1) % 1 * 2 - 1); // vague en dents de scie, de 0 à 1

/* ---------- les coiffures : dans le repère de la tête (u à droite, v vers le bas, le menton est à 4,8) ----------
   renvoient 0 (rien), ou [ton en plus, transparence du rasé] ; dos : vu de derrière */
const crane = (u, v) => v > -5.1 && Math.abs(u) <= joue(v) + .04;
const dansE = (u, v, x, y, a, b) => ((u - x) / a) ** 2 + ((v - y) / b) ** 2 <= 1;
const FRISES = [[-3.5, -3.5, 1.75], [-1.7, -4.9, 1.9], [.5, -5.4, 2], [2.5, -4.6, 1.85], [3.8, -3.1, 1.6], [-2.5, -3.2, 1.6], [0, -3.7, 1.9], [2.1, -3.2, 1.6], [-4, -1.9, 1.15], [4, -1.8, 1.15]];
const COUPE = {
  degrade: (u, v, d) => { if (dansE(u, v, 0, -2.5, 4.02, 3.3) && v < (d ? -1.2 : -2.5 + .1 * Math.cos(u * 2))) return [v < -4.9 ? .1 : 0, 1]; if (crane(u, v) && v < (d ? 2.6 : .3) && (d || Math.abs(u) > 2.9)) return [0, d ? borne01(1 - (v + 1.4) / 3.7) : borne01(1 - (v + 2.6) / 2.7)]; return 0; },
  court: (u, v, d) => { const l = d ? 1.6 : -2.35 + .5 * tri(u * .62 + .2); if (dansE(u, v, 0, -1.7, 4.3, 4.4) && (v < l || (!d && Math.abs(u) > 3.2 && v < -.1))) return [(tri(u * .9 + v * .25) - .5) * .28, 1]; if (d && crane(u, v) && v < 2.9 && v > 0) return [0, borne01(1 - (v - 1.4) / 1.5)]; return 0; },
  boucles: (u, v, d) => { let m = 9, n = null; if (d || v < -1.9 || Math.abs(u) > 3.1) for (const [a, b, r] of FRISES) { const q = Math.hypot(u - a, v - b) / r; if (q < 1 && q < m) { m = q; n = [u - a, v - b, r]; } } if (n) return [(-n[0] * .5 - n[1] * .8) / n[2] * .42 - (m > .82 ? .3 : 0), 1]; if (d && crane(u, v) && v < 2.4 && v > -3) return [(tri(u * .7) * tri(v * .7) - .3) * .5, borne01(1 - (v - .6) / 2)]; if (crane(u, v) && Math.abs(u) > 3 && v < .1 && v > -2.6) return [0, borne01(1 - (v + 2) / 2.2)]; return 0; },
  afro: (u, v, d) => { const a = Math.atan2(v + 2.5, u), r = 6.1 + .28 * Math.sin(a * 11) + .16 * Math.sin(a * 23 + 1); if (Math.hypot(u, (v + 2.5) * 1.03) > r || (d ? v > 2.9 : (v > -2.35 + .15 * tri(u) && Math.abs(u) < 3.45))) return 0; if (!d && v > 2.2) return 0; return [(tri(u * .55 + v * .3) * tri(v * .6 - u * .2) - .32) * .62, 1]; },
  tresses: (u, v, d) => { if (dansE(u, v, 0, -1.4, 4.15, 4.25) && v < (d ? 2.4 : -2.45)) { const x = u / Math.sqrt(Math.max(.12, 1 - ((v + 1.4) / 4.6) ** 2)); return [(tri(x * .62) - .55) * .85 + (tri(v * .75 + Math.floor(x * .62) * .5) - .5) * .16, 1]; } for (const a of d ? [-3.5, -1.75, 0, 1.75, 3.5] : [-4.05, 4.05]) { const x = u - a - Math.sin(v * .5) * .12; if (Math.abs(x) < .62 && v > -1.6 && v < (d ? 6.4 : 5.4)) return v > (d ? 5.5 : 4.5) ? [9, 1] : [(tri(v * .8 + (x > 0 ? .5 : 0)) - .5) * .5, 1]; } if (!d && Math.abs(u) > 3.05 && v < -.4 && v > -3 && crane(u, v)) return [(tri(v * .8) - .6) * .6, .9]; return 0; },
  crete: (u, v, d) => { const h = -8.3 + .55 * tri(v * .9 + .3) + u * u * .35; if (Math.abs(u) < 1.55 - (v < -5 ? (-v - 5) * .16 : 0) + .16 * tri(v * 1.1) && v < (d ? 3.2 : -2.5) && v > h) return [(tri(u * 1.1 + v * .2) - .5) * .36 + (v < -6.6 ? .14 : 0), 1]; if (crane(u, v) && v < (d ? 2.6 : -.2) && (d || v < -2.5 || Math.abs(u) > 3)) return [0, d ? borne01(.62 - (v + 1) * .14) : borne01(.55 - (v + 3) * .16)]; return 0; },
  long: (u, v, d) => { const a = Math.abs(u); if (d ? (dansE(u, v, 0, -1.2, 4.7, 4.7) || (a < 4.6 - (v > 5 ? (v - 5) * .5 : 0) && v > -1 && v < 6.8 + .5 * tri(u * .8))) : ((dansE(u, v, 0, -1.2, 4.5, 4.6) && v < -2.7 + a * .42 + (u > .3 ? .2 : 0)) || (a > 3 + (v > 0 ? .1 : 0) && a < 4.7 && v > -2.4 && v < 6.2 + .4 * tri(u)))) return [(tri(u * .8 + v * .06) - .5) * .42 - (!d && a < .25 && v < -3 ? .3 : 0), 1]; return 0; },
  rase: (u, v, d) => crane(u, v) && (v < (d ? 2.4 : -2.4 + .08 * Math.cos(u * 3)) || (!d && Math.abs(u) > 3 && v < -.5)) ? [0, d ? borne01(.62 - Math.max(0, v - .8) * .4) : .6] : 0,
  couronne: (u, v, d) => { const a = Math.abs(u); if (d ? (a < 4.6 && v > -1.9 && v < 3 && dansE(u, v, 0, .2, 4.8, 3)) : (a > 3 && a < 4.9 && v > -3 && v < 2.1 && dansE(u, v, 0, -.3, 4.95, 3.2))) return [(tri(u * .7 + v * .5) - .5) * .5, 1]; return 0; },
  aucun: () => 0,
  // --- à gagner ou à acheter
  vagues: (u, v, d) => { if (!crane(u, v) || !(v < (d ? 2.4 : -2.4) || (!d && Math.abs(u) > 3 && v < -.6))) return 0; const r = Math.hypot(u * .9, v + (d ? 2.6 : 6.4)); return [(tri(r * .72) - .45) * .75, d && v > 1 ? borne01(1 - (v - 1) * .6) : .92]; },
  frange: (u, v, d) => { const a = Math.abs(u - .25); if (d) return dansE(u, v, 0, -1.3, 4.4, 4.5) && v < 2.2 ? [(tri(u * .7) - .5) * .32, 1] : 0; if (dansE(u, v, 0, -1.5, 4.5, 4.75) && v < -4 + a * 1.05 + a * a * .02 && v < .2) return [(tri((u + v * .5 * Math.sign(u - .25)) * .8) - .5) * .4 - (a < .22 ? .35 : 0), 1]; if (Math.abs(u) > 3.1 && Math.abs(u) < 4.45 && v > -3 && v < .3) return [-.05, 1]; return 0; },
  chignon: (u, v, d) => { if (Math.hypot(u, v + 6.35) < 1.75) return [(tri(u * .7 + v * .5) - .5) * .4 + .06, 1]; if (Math.abs(u) < 1.15 && v < -4.3 && v > -5.3) return [8, 1]; if (dansE(u, v, 0, -1.7, 4.02, 3.75) && v < (d ? 0 : -2.6)) return [(tri(u * .75) - .5) * .36, 1]; if (crane(u, v) && v < (d ? 2.7 : -.1) && (d || Math.abs(u) > 3)) return [0, d ? borne01(.9 - v * .3) : borne01(.8 - (v + 2.6) * .28)]; return 0; },
  mulet: (u, v, d) => { const a = Math.abs(u); if (dansE(u, v, 0, -1.8, 4.2, 4.3) && v < (d ? 1.5 : -2.2 + .45 * tri(u * .7))) return [(tri(u * .85 + v * .2) - .5) * .32, 1]; if (d ? a < 3.6 - (v > 4 ? (v - 4) * .3 : 0) && v > 0 && v < 6.6 + .5 * tri(u) : a > 2.7 && a < 4.1 && v > 2.2 && v < 6 + .4 * tri(u)) return [(tri(u * .8 + v * .1) - .5) * .4, 1]; if (!d && a > 3 && v > -2.4 && v < .1 && crane(u, v)) return [0, .55]; return 0; },
  locks: (u, v, d) => { const n = d ? 9 : 9; for (let i = 0; i < n; i++) { const a = -4.05 + i * 8.1 / (n - 1), b = d ? 4.6 + .7 * ((i * 7) % 3) : (Math.abs(a) > 2.9 ? 3.2 + .8 * ((i * 5) % 3) : -1.7 + .35 * ((i * 5) % 3)), x = u - a * (v < -3 ? Math.max(.25, 1 - (-3 - v) * .24) : 1); if (Math.abs(x) < .56 && v < b && v > -5.7 + Math.abs(a) * .3) return [(tri(v * .62 + i * .4) - .5) * .5 + (x < -.1 ? .12 : x > .28 ? -.28 : 0), 1]; } return dansE(u, v, 0, -1.7, 4.2, 4.1) && v < (d ? 3 : -2.8) ? [-.4, 1] : 0; },
  queue: (u, v, d) => { if (d) { if (Math.abs(u) < 1.2 - Math.max(0, v - 4) * .16 && v > -2.4 && v < 7.6) return [v < -1.3 ? 8 : (tri(u * .9 + v * .1) - .5) * .5 + .08, 1]; return dansE(u, v, 0, -1.4, 4.1, 4.2) && v < 2.6 ? [(tri(Math.atan2(v + 1.8, u) * 2.6) - .5) * .4, 1] : 0; } if (dansE(u, v, 0, -1.4, 4.1, 4.2) && (v < -2.75 || (Math.abs(u) > 3.1 && v < .4))) return [(tri(u * .8) - .5) * .36, 1]; return 0; },
  pics: (u, v, d) => { const a = Math.atan2(-(v + 1.6), u), r = 4.4 + 2.9 * tri(a * 1.6 + .32) * (a > -.15 && a < 3.3 ? 1 : .15); if (Math.hypot(u, v + 1.6) < r && v < (d ? 2.2 : -2.1 + .8 * tri(u * .5)) && (d || v < -1.6 || Math.abs(u) > 3.1)) return [(tri(a * 1.6 + .57) - .5) * .5, 1]; if (!d && Math.abs(u) > 3.05 && crane(u, v) && v < 0 && v > -2.4) return [0, .8]; return 0; },
  eclair: (u, v, d) => { const top = dansE(u, v, 0, -2.7, 3.95, 3.1) && v < (d ? -1.4 : -2.5); if (top) return [(tri(u * .8 + v * .3) - .5) * .24, 1]; if (crane(u, v) && v < (d ? 2.6 : .1) && (d || Math.abs(u) > 2.95)) { const z = d ? Math.abs(u - (v < -.1 ? .5 : v < 1 ? -.55 : .4) - (v + .4) * -.75) < .34 && v > -1.5 && v < 2.2 : Math.abs(Math.abs(u) - 3.4 - (v < -1.2 ? .2 : -.15)) < .2 && v > -2.2; return z ? 0 : [0, d ? borne01(.95 - Math.max(0, v - .8) * .5) : borne01(1 - (v + 2.4) / 2.7)]; } return 0; }
};
const borne01 = v => v < 0 ? 0 : v > 1 ? 1 : v;

/* ---------- les accessoires de tête : même repère ; renvoient une couleur ou 0 ---------- */
const dome = (u, v, x, y, a, b) => { const p = (u - x) / a, q = (v - y) / b, z = 1 - p * p - q * q; return z < 0 ? -1 : p * LX + q * LY + Math.sqrt(z) * LZ; };
/** les fissures du masque de Nox, dans l'ordre où elles apparaissent ; n : combien on en voit */
const FISSURES = { n: 0, L: [[[3.3, 1.3], [2.6, 1.9], [2.7, 2.7]], [[2.6, 1.9], [1.8, 2.1], [1.5, 3.1]], [[-1, -2.7], [-.4, -1.9], [-.9, -1.2]], [[-.4, -1.9], [.3, -1.3], [.1, -.5], [.5, .4]], [[-3.3, 1], [-2.5, 1.6], [-2.6, 2.5]], [[-2.5, 1.6], [-1.7, 1.9], [-1.3, 2.9], [-.7, 3.6]]] };
const ACC = {
  /** un bandeau de braises : orange, avec des langues jaunes */
  etincelle: (u, v, d, c, c2) => { const m = v + .045 * u * u; return m > -3.35 && m < -2.15 && Math.abs(u) < 4.12 ? ACC.bandeau(u, v, d, m > -2.95 + tri(u * .62 + .2) * .62 ? c2 : c) : ACC.bandeau(u, v, d, c); },
  bandeau: (u, v, d, c) => { const m = v + .045 * u * u; if (m > -3.35 && m < -2.15 && Math.abs(u) < 4.12) return ton(rampe(c), dome(u, v, 0, -1, 4.6, 5) + (Math.abs(m + 2.75) > .48 ? -.12 : .04)); if (d) for (const s of [-1, 1]) if (Math.abs(u - s * (.5 + (v + 2.4) * .22)) < .5 && v > -2.4 && v < 1.6) return rampe(c)[s < 0 ? 2 : 1]; return 0; },
  serre: (u, v, d, c) => { const m = v + .1 * u * u; return m > -4 && m < -3.45 && Math.abs(u) < 4.2 ? rampe(c)[u > 1.6 ? 1 : 2] : 0; },
  casquette: (u, v, d, c, c2) => { const r = rampe(c); if (!d) { const y = v + 2.75 - .1 * u * u, x = Math.abs(u) / 4.55; if (x < 1 && y > 0 && y < 1.95 * Math.sqrt(1 - x * x)) return y < .28 ? r[3] : y < 1.05 ? r[u > 1.8 ? 1 : 2] : r[0]; } const l = dome(u, v, 0, -2.2, 4.4, 4.05); if (l > -1 && v < (d ? -.4 - .02 * u * u : -2.4)) { if (Math.hypot(u, v + 6.15) < .5) return r[3]; if (d && v > -1.9 && Math.abs(u) < 1.7 && Math.hypot(u, v + .4) < 1.5) return v > -.95 ? r[1] : 0; if (!d && v > -4.7 && v < -3.15 && Math.abs(u) < .95 && (u < -.4 || v > -3.65)) return K(c2 || '#fffdf2'); return ton(r, l - (Math.abs(Math.abs(u) - 1.75 - (v + 6) * .2) < .12 ? .3 : 0)); } return 0; },
  envers: (u, v, d, c) => { const r = rampe(c); if (d) { const q = (u / 4.3) ** 2 + ((v + .7) / 1.35) ** 2; if (q <= 1 && v > -1) return v < -.35 ? r[3] : v < .15 ? r[2] : r[0]; } const l = dome(u, v, 0, -2.2, 4.5, 4.3); if (l > -1 && v < (d ? -.8 : -2.45 - .03 * u * u)) { if (!d && Math.hypot(u * .8, v + 2.45) < 1.45) return v > -2.95 ? r[1] : 0; if (Math.hypot(u, v + 6.4) < .5) return r[3]; return ton(r, l); } return 0; },
  bonnet: (u, v, d, c, c2) => { const p = dome(u, v, 0, -7.05, 1.45, 1.4); if (p > -1) return ton(rampe(c2 || '#fffdf2'), p + (tri(u * 1.7) * tri(v * 1.7) - .3) * .7); const b = v + .05 * u * u; if (b > -3.7 && b < -1.95 && Math.abs(u) < 4.5) return ton(rampe(c), dome(u, v, 0, -1.6, 4.7, 5) + (tri(u * .95) - .5) * .42); const l = dome(u, v, 0, -2.4, 4.35, 4.15); return l > -1 && v < -3 ? ton(rampe(c), l + (tri(u * .95) - .5) * .3) : 0; },
  lunettes: (u, v, d, c) => { const a = Math.abs(u); if (d) return Math.abs(v + .25) < .4 && a < 4.1 ? rampe(c)[1] : 0; if (a > 3.1 && a < 4.2 && Math.abs(v - .05) < .36) return rampe(c)[1]; const q = Math.max(Math.abs(a - 1.66) / 1.52, Math.abs(v - .12) / 1.06) + Math.min(Math.abs(a - 1.66) / 1.52, Math.abs(v - .12) / 1.06) * .22; if (q < 1.12 && q > .84) return rampe(c)[v < -.5 ? 3 : 2]; if (q <= .84) return -1; if (a < .4 && Math.abs(v + .15) < .3) return rampe(c)[2]; return 0; },
  soleil: (u, v, d, c) => { const a = Math.abs(u); if (d) return a > 3.6 && a < 4.2 && Math.abs(v + .1) < .3 ? K('#15161f') : 0; if (a > 3 && a < 4.1 && Math.abs(v + .3) < .26) return K('#15161f'); const q = Math.max(Math.abs(a - 1.66) / 1.5, Math.abs(v - .1 - (a - 1.66) * .06) / .98); if (q < 1 && !(v > .7 && Math.abs(a - 1.66) > 1.15)) return Math.abs((u > 0 ? u - 1.4 : u + 1.9) + v * .8) < .22 && v < .4 ? melange(c, '#ffffff', .65) : v > .35 ? melange('#15161f', c, .55) : melange('#15161f', c, .22); if (a < .4 && Math.abs(v + .3) < .24) return K('#15161f'); return 0; },
  masque: (u, v, d, c) => { const a = Math.abs(u); if (d) return Math.abs(v + .6) < .34 && a < 4 || (Math.abs(v - 1.1) < .28 && a < 3.9) ? rampe(c, 'm')[1] : 0; if (((a - 1.62) / 1.02) ** 2 + ((v - .15) / .74) ** 2 < 1) return 0; if (v > -1.75 + .06 * a * a && v < 1.75 - .1 * a + (a < .9 ? .35 : 0) && a < 3.72) return tonB(rampe(c, 'm'), dome(u, v, 0, 0, 4.6, 4.6) + (Math.abs(v + 1.25) < .2 ? .25 : 0)); if (a >= 3.72 && a < 4.1 && Math.abs(v + .5) < .3) return rampe(c, 'm')[1]; return 0; },
  heros: (u, v, d, c, c2) => { const a = Math.abs(u); if (d) return Math.abs(v + .3) < .55 && a < 4.1 ? rampe(c)[1] : 0; if (a > .95 && a < 2.4 && Math.abs(v - .12 + (a - 1.62) * .16) < .62 - .16 * (a - 1.62) ** 2) return K('#ffffff'); if (v > -2.7 + (a < 1.4 ? (1.4 - a) * .5 : 0) - (a > 2.6 ? (a - 2.6) * .75 : 0) && v < 1.5 - (a < 1.1 ? (1.1 - a) * .7 : 0) - (a > 2.6 ? (a - 2.6) * .4 : 0) && a < 4.1) return (a > 2.5 && Math.abs(v + .6 + (a - 2.5) * .5) < .28) || (a < .28 && v < -.9) ? rampe(c2 || '#ffd23e')[2] : tonB(rampe(c), dome(u, v, 0, -.4, 4.5, 5)); return 0; },
  maindevant: (u, v, d, c) => { if (d) return 0; const a = Math.abs(u), w = 3.75 - .12 * (v - 1) ** 2; if (v < .95 + .05 * u * u || v > 3.95 - .06 * u * u || a > w) return 0; const r = rampe(c, 'p'); return tri((v - .95) * .5 + .02) < .1 ? r[0] : ton(r, .72 - u * .07 - (tri((v - .95) * .5) < .3 ? .22 : 0)); },
  casque: (u, v, d, c) => { const a = Math.abs(u), l = dome(u, v, u > 0 ? 4.55 : -4.55, .45, 1.15, 1.85); if (l > -1) return tonB(rampe(c, 'm'), l + (Math.hypot(a - 4.6, v - .45) < .5 ? .3 : 0)); const r = Math.hypot(u, v + .7); if (v < -.6 && r > 5.05 && r < 5.95) return tonB(rampe(c, 'm'), .5 + (r > 5.6 ? .35 : 0) - u * .06); return 0; },
  couronne: (u, v, d, c) => { const b = v + .05 * u * u; if (Math.abs(u) > 3.75) return 0; if (b > -4.45 && b < -3.3) return Math.abs(b + 3.9) < .34 && tri(u * .5 + .5) > .72 ? K(['#e0412f', '#4fb3e8', '#6cc067'][Math.abs(Math.round(u / 2)) % 3]) : tonB(rampe('#f5c02e', 'm'), .62 - u * .1 + (b < -4.1 ? .25 : b > -3.6 ? -.3 : 0)); if (b <= -4.45 && b > -4.45 - 2.2 * tri(u * .4 + .5)) return tonB(rampe('#f5c02e', 'm'), .66 - u * .1); if (tri(u * .4 + .5) > .86 && Math.abs(b + 6.7) < .42) return K('#fff6cf'); return 0; },
  peinture: (u, v, d, c, c2) => { const a = Math.abs(u); if (d || a < 1.75 || a > 3.35 - Math.max(0, v - 1.6) * .3) return 0; return v > 1.2 && v < 1.66 ? K(c) : v > 1.9 && v < 2.36 ? K(c2 || '#fffdf2') : 0; },
  brillants: (u, v, d) => { const q = Math.hypot(Math.abs(u) - 4.05, v - 1.45); return q < .3 ? K('#ffffff') : q < .62 ? K('#9fdcf5') : 0; },
  lauriers: (u, v, d) => { const b = v + .06 * u * u + 3.05, a = Math.abs(u); if (a > 4.15 || (!d && a < .3) || Math.abs(b) > .5 + .42 * tri(a * .78 + (b > 0 ? .5 : 0))) return 0; const x = tri(a * .78 + b * .42); return K(Math.abs(b) < .13 ? '#2f7a3a' : x > .62 ? '#9bd666' : x > .28 ? '#5dae4c' : '#3a8a42'); },
  turban: (u, v, d, c) => { const l = dome(u, v, 0, -3.15, 4.95, 3.75); if (l < -.99 || v > (d ? -.9 : -1.95 + .02 * u * u)) return 0; const p = tri((v + (d ? -u : u) * .32) * .58 + .1); if (!d && Math.hypot(u, v + 3.7) < .62) return tonB(rampe('#e0a43a', 'm'), .9 - u * .5); return ton(rampe(c), l + (p - .55) * .62); },
  bob: (u, v, d, c, c2) => { const a = Math.abs(u), b = v - .03 * u * u; if (b > -2.95 && b < -1.5 && a < 4.45 + (b + 2.95) * .8) return ton(rampe(c), .56 - u * .1 + (b < -2.55 ? .24 : b > -1.85 ? -.34 : 0)); if (b > -6.6 && b <= -2.95 && a < 3.6 + (b + 6.6) * .18 - (b < -6.1 ? .7 : 0)) return b > -3.8 ? ton(rampe(c2 || '#e0412f'), .6 - u * .1) : ton(rampe(c), dome(u, v, 0, -3.2, 4.9, 4.6) + (b < -6 ? .16 : 0)); return 0; },
  bain: (u, v, d, c, c2) => { const a = Math.abs(u), l = dome(u, v, 0, -1.6, 4.4, 4.75); if (l <= -1 || v > (d ? 2.1 : -2.2 + .05 * u * u) && !(a > 3.35 && v < .7)) return 0; return ton(rampe(a < .75 || (a > 1.5 && a < 1.95) ? c2 || '#fffdf2' : c), l + .06); },
  /** le chapeau haut des savants anglais, vers 1610, avec sa boucle */
  /** le masque de Nox : toute la tête est couverte ; les fissures suivent FISSURES.n */
  noxm: (u, v, d, c, c2) => {
    const a = Math.abs(u), w = v < .6 ? 4.15 * Math.sqrt(Math.max(0, 1 - ((v + .9) / 4.7) ** 2)) : joue(v) * 1.07; if (a >= w || v < -5.4) return 0; const l = dome(u, v, 0, -.5, 4.7, 5.6), r = rampe(c, 'm');
    if (d) return Math.abs(v + .4) < .3 ? rampe(c2)[1] : ton(rampe('#15131f'), l + .05);
    const e = a - 1.72, oe = v - .1 + e * .3; if (Math.abs(e) < 1.02 && Math.abs(oe) < .56 - .3 * e * e) return Math.abs(oe) < .24 - .14 * e * e ? K('#fbf0ff') : K(c2); if (Math.abs(e) < 1.4 && Math.abs(oe) < .95 - .3 * e * e) return r[0];
    for (let i = 0; i < FISSURES.n; i++) { const P = FISSURES.L[i]; for (let j = 1; j < P.length; j++) { const [x0, y0] = P[j - 1], [x1, y1] = P[j], dx = x1 - x0, dy = y1 - y0, t = borne01(((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy)), q = Math.hypot(u - x0 - t * dx, v - y0 - t * dy); if (q < .1) return K('#f0dcff'); if (q < .22) return K(c2); } }
    if (v < -2.7 + .05 * u * u) return ton(rampe('#15131f'), l + .05); if (v < -2.35 + .05 * u * u) return r[3]; if (a < .14 && v > .9 && v < 2.1) return r[0]; if (v > 2.35 && v < 3.5 && a < 1.5 && tri(u * 1.25 + .5) < .4) return r[0]; if (a > 2.7 - v * .1 && Math.abs(v - 1.9 - (a - 2.7) * .5) < .16) return r[0];
    return tonB(r, l + .05);
  },
  /** le chapeau du Sélectionneur */
  feutre: (u, v, d, c, c2) => { const b = v + .03 * u * u, a = Math.abs(u), h = borne01((-3 - v) / 4), l = 4.05 - .55 * h; if (b < -2.6 && b > -6.9 + (a < 1.1 ? (1.1 - a) * .5 : 0) && a < l) return b > -3.9 ? ton(rampe(c2 || '#1a1c24'), .6 - u * .09) : ton(rampe(c), .64 - u / l * .36 + (a < 1 && b < -5.4 ? -.2 : 0)); const q = (u / 6) ** 2 + ((v + (d ? 1.7 : 2.35)) / .85) ** 2; return q < 1 ? ton(rampe(c), .5 - u * .05 - (v + 2.4) * .3) : 0; },
  capotain: (u, v, d, c, c2) => { const b = v + .035 * u * u, a = Math.abs(u), h = borne01((-3.1 - v) / 5.2), l = 3.95 - 1.05 * h; if (b < -2.7 && b > -8.35 + .02 * u * u && a < l) { if (b > -4.15) return !d && Math.max(a / 1.05, Math.abs(b + 3.42) / .72) < 1 ? (Math.max(a / .5, Math.abs(b + 3.42) / .28) < 1 ? K('#20202c') : tonB(rampe('#f2c14e', 'm'), .8 - u * .3)) : ton(rampe(c2 || '#7a2f3a'), .62 - u * .1); return ton(rampe(c), .62 - u / l * .36 + (tri(v * .9 + u * .3) - .5) * .1 + (b < -7.8 ? .22 : 0)); } const q = (u / 6.3) ** 2 + ((v + (d ? 1.7 : 2.55)) / .95) ** 2; return q < 1 ? ton(rampe(c), .56 - u * .05 - (v + 2.55) * .34) : 0; },
  /** le haut-de-forme de Michel Chasles */
  hautforme: (u, v, d, c, c2) => { const b = v + .03 * u * u, a = Math.abs(u), h = borne01((-3 - v) / 6), l = 3.75 + .5 * Math.abs(h - .45); if (b < -2.6 && b > -9.1 && a < l) { if (b > -4.2) return ton(rampe(c2 || '#4a5aa8'), .6 - u * .09); return tonB(rampe(c), .6 - u / l * .36 + (Math.abs(u + 1.9) < .42 ? .3 : 0) + (b < -8.5 ? .24 : 0)); } const q = (u / 6) ** 2 + ((v + (d ? 1.7 : 2.45)) / .92) ** 2; return q < 1 ? ton(rampe(c), .58 - u * .06 - (v + 2.5) * .34) : 0; },
  /** un chapeau de paille, avec son ruban */
  paille: (u, v, d, c, c2) => { const b = v + .03 * u * u, a = Math.abs(u), tr = (tri(v * 1.3 + u * .5) - .5) * .22 + (tri(v * 1.1 - u * .6) - .5) * .18; if (b < -2.5 && b > -6.3 && a < 3.9 - (b < -5.8 ? .6 : 0)) return b > -3.7 ? ton(rampe(c2 || '#d8352f'), .62 - u * .09) : ton(rampe(c), .68 - u * .08 + tr); const q = (u / 7) ** 2 + ((v + (d ? 1.5 : 2.2)) / 1.15) ** 2; return q < 1 ? ton(rampe(c), .66 - u * .05 - (v + 2.2) * .3 + tr) : 0; },
  /** un grand col blanc et un nœud noir, comme vers 1850 */
  noeudcol: (u, v, d, c, c2) => { const a = Math.abs(u); if (v < 4.4 && a < joue(v)) return 0; if (!d && v > 5 && v < 7 && a < 2.9 && Math.abs(v - 6) < .28 + a * .34) return a < .55 ? rampe(c2 || '#20202c')[3] : ton(rampe(c2 || '#20202c'), .62 - u * .1); if (v > 3.5 && v < 6.1 && a < 3.7 - Math.max(0, v - 5) * .5) return ton(rampe(c || '#fbfbf4'), .8 - u * .06 - (v - 4) * .1); return 0; },
  /** un monocle, et sa chaîne */
  monocle: (u, v, d, c) => { if (d) return 0; const q = Math.hypot(u - 1.66, v - .1); if (q < 1.6 && q > 1.12) return tonB(rampe(c || '#f2c14e', 'm'), .7 - (v - .1) * .2); if (q <= 1.12) return Math.abs(u - 1.3 + (v + .2)) < .2 && v < .2 ? K('#ffffff') : -1; const x = 3.1 + Math.sin((v - .6) * .7) * .5; return v > .6 && v < 4.6 && Math.abs(u - x) < .2 && tri(v * 1.6) > .35 ? rampe(c || '#f2c14e', 'm')[3] : 0; },
  /** un grand col blanc rabattu, bordé de dentelle */
  colrabat: (u, v, d, c) => { if (v < 4.9 && Math.abs(u) < joue(v)) return 0; const a = Math.abs(u), bas = 7.5 - .05 * a * a + (tri(a * .9) - .5) * .4; if (v < 4.1 || v > bas || a > 5.9 - Math.max(0, 4.9 - v) * 2.4) return 0; if (!d && a < .3 + (v - 4.6) * .3 && v > 4.9) return 0; const r = rampe(c || '#fbfbf4'); return v > bas - .85 ? (tri(a * 1.8) > .5 ? r[3] : r[1]) : ton(r, .76 - u * .05 - (v - 4.6) * .1 + (tri(a * .5 + v * .3) - .5) * .2); },
  /** une chapka : le bord en fourrure et deux rabats sur les oreilles */
  chapka: (u, v, d, c, c2) => { const a = Math.abs(u), b = v + .04 * u * u, f = rampe(c2 || '#f4efe0'), poil = (tri(u * 1.9 + v * .7) * tri(v * 1.6 - u * .5) - .3) * .7; if (b > -4 && b < -1.95 && a < 4.75) return ton(f, dome(u, v, 0, -1.8, 5, 5.2) + poil); if (a > 3.35 && a < 5.05 - Math.max(0, v - 1.6) * .4 && v >= -2.4 && v < 3.5) return ton(f, .66 - u * .05 - v * .05 + poil); if (d && a < 4.3 && v >= -2.2 && v < 2.6) return ton(rampe(c), .55 - u * .06); const l = dome(u, v, 0, -2.7, 4.3, 4); return l > -1 && v < -3 ? ton(rampe(c), l + (a < .24 ? -.22 : 0)) : 0; },
  /** le casque de la salle VAR, avec son micro */
  casquevar: (u, v, d, c, c2) => { const q = ACC.casque(u, v, d, c, c2); if (q) return q; if (d) return 0; const t = borne01((u + 4.2) / 3), y = 1.5 + t * 1.5; if (u > -4.4 && u < -1.2 && Math.abs(v - y) < .26) return K('#20202c'); return Math.hypot(u + 1.1, v - 3) < .62 ? K(c2 || '#8fe8ff') : 0; },
  /** un plus vert sur une joue, un moins rouge sur l'autre */
  plusmoins: (u, v, d) => { if (d) return 0; const x = u + 2.55, y = v - 1.75, z = u - 2.55; if ((Math.abs(x) < .34 && Math.abs(y) < 1) || (Math.abs(y) < .34 && Math.abs(x) < 1)) return K('#2fae5a'); return Math.abs(z) < 1 && Math.abs(y) < .36 ? K('#e0302a') : 0; },
  /** la fraise : un grand col blanc plissé, autour du cou ; le menton passe devant */
  fraise: (u, v, d, c) => { if (v < 4.9 && Math.abs(u) < joue(v)) return 0; const y = v - 5.5 - .02 * u * u, q = (u / 6.7) ** 2 + (y / 2.35) ** 2; if (q > 1 || (v < 3.9 && Math.abs(u) < 3)) return 0; const an = Math.atan2(y * 2.6, u) * 5.4, pli = tri(an / 3.1416), r = rampe(c || '#fbfbf4'); return ton(r, .8 - u * .04 - Math.max(0, y) * .1 + (pli - .5) * .62 + (q > .84 ? .12 : 0)); },
  /** un chèche : le foulard du désert, enroulé autour de la tête et du cou */
  cheche: (u, v, d, c) => { const a = Math.abs(u), r = rampe(c), pli = tri((v + (d ? -u : u) * .3) * .62 + .12); const l = dome(u, v, 0, -2.5, 4.75, 4.3); if (l > -1 && v < (d ? 1.6 : -2.05 + .02 * u * u)) return ton(r, l + (pli - .5) * .55); const q = (u / 5.1) ** 2 + ((v - 5.6) / 2.15) ** 2; if (q < 1 && (d || v > 4.5 || a > joue(v))) return ton(r, .74 - u * .07 - (v - 5.6) * .12 + (tri((v - Math.abs(u) * .25) * .8) - .5) * .5); if (!d && a > joue(v) - .35 && a < 4.35 && v > -2.2 && v < 4.8) return ton(r, .52 - u * .05 + (tri(v * .7 + a) - .5) * .35); if (d && a < 4.1 && v >= 1.6 && v < 4.6) return ton(r, .5 + (tri((v + u * .3) * .6) - .5) * .5); return 0; },
  /** un grand turban de savant, enroulé autour d'une calotte */
  savant: (u, v, d, c, c2) => { const b = v - .038 * u * u, q = (u / 5.5) ** 2 + ((b + 4) / 2.5) ** 2; if (q < 1 && b < (d ? -1.5 : -2)) { if (!d && Math.hypot(u, (b + 3.7) * 1.05) < .85) return Math.hypot(u, b + 3.7) < .42 ? tonB(rampe('#2f9aa8', 'm'), .95) : tonB(rampe('#f2c14e', 'm'), .8 - u * .25); const x = d ? -u : u, p = tri((b * .92 + (x > 0 ? -1 : 1) * x * .34) * .62 + .16); return ton(rampe(c), .78 - u * .06 - (b + 3.65) * .1 + (p - .55) * .62 - (q > .8 ? .14 : 0)); } const l = dome(u, v, 0, -5.1, 3.5, 2.9); return l > -1 && v < -4.4 ? ton(rampe(c2 || '#1f5f8a'), l + (Math.abs(tri(u * .55) - .5) < .07 ? .3 : 0)) : 0; },
  /** une couronne de feuilles d'automne */
  feuilles: (u, v, d) => { const b = v + .06 * u * u + 3.05, a = Math.abs(u); if (a > 4.3 || Math.abs(b) > .56 + .6 * tri(a * .7 + (b > 0 ? .5 : 0))) return 0; const x = Math.floor(a * 1.4 + (b > 0 ? 1 : 0)) % 4; return K(Math.abs(b) < .12 ? '#6b4423' : ['#e0632f', '#ffb43c', '#b0301f', '#d98a2c'][x]); },
  /** des lunettes en forme d'étoiles */
  etoilees: (u, v, d, c) => { const a = Math.abs(u); if (d) return a > 3.6 && a < 4.2 && Math.abs(v + .1) < .3 ? rampe(c)[1] : 0; if (a > 3.2 && a < 4.1 && Math.abs(v + .2) < .28) return rampe(c)[1]; const x = a - 1.85, y = v - .05, q = Math.hypot(x, y), R = 1.22 + .42 * Math.cos(5 * Math.atan2(y, x) + 1.5708); if (q < R * .7) return Math.abs(x + y * .8 + .25) < .2 ? K('#ffffff') : melange('#1a1030', c, .3 + .25 * tri(y)); if (q < R) return rampe(c)[y < -.2 ? 4 : 3]; if (a < .5 && Math.abs(v + .1) < .26) return rampe(c)[2]; return 0; },
  viking: (u, v, d) => { const a = Math.abs(u), h = a - 3.7, y = -3.1 - h * h * .62 - h * .25, e = 1.15 - h * .33; if (h > 0 && h < 3 && Math.abs(v - y) < e * (1 + h * .35)) return ton(rampe('#f1e3bf'), .7 - (v - y) * .45 + (tri(h * .9) - .5) * .2); const l = dome(u, v, 0, -2.5, 4.4, 4.2); if (l > -1 && v < (d ? -1.1 : -2.35)) return v > (d ? -2.1 : -3.25) ? ton(rampe('#c08a3e', 'm'), l + (Math.abs(tri(u * .4) - .5) < .08 ? .4 : 0)) : tonB(rampe('#9fb0c0', 'm'), l - (a < .4 ? -.2 : 0)); return 0; }
};

/* ---------- la tête ---------- */
/** demi-largeur du visage à la hauteur v */
const joue = v => { if (v < -.4) { const q = 1 - ((v + .9) / 4.25) ** 2; return q <= 0 ? 0 : 3.8 * Math.sqrt(q); } const t = (v + .4) / 5.25; return t >= 1 ? 0 : 3.74 * (1 - t ** 2.7) ** .53; };
const NOIR = '#20182a';
/** ce qui suit le visage quand la tête tourne (le reste suit le crâne) */
const VISIERE = { lunettes: 1, soleil: 1, masque: 1, peinture: 1, heros: 1, maindevant: .8 };
function couleurTete(u, v, X, Y, T) {
  const { d, rp, rc, coupe, hum, barbe, accs, ca, sa, k, tour } = T, B4 = (BAYER[(Y & 3) * 4 + (X & 3)] + .5) / 16, u0 = u, dt = d ? 0 : tour * 1.35; let verre = 0;
  for (const a of accs) { const c = ACC[a.id](u - dt * (VISIERE[a.id] || .35), v, d, a.c, a.c2); if (c === -1) verre = a.v || '#8fd0ee'; else if (c) return c; }
  const cache = T.coiffant && v < -2.2; // les cheveux qui dépasseraient d'un chapeau
  const lum = (x, y, z) => (x * ca - y * sa) * LX + (x * sa + y * ca) * LY + z * LZ;
  // cheveux
  let h = cache ? 0 : coupe(u - dt * .35, v, d);
  let rase = 0; if (h && h[1] < 1) { rase = Math.min(4, Math.floor(h[1] * 4 + B4)) / 4 * .86; h = 0; }
  if (h) {
    if (h[0] === 9) return K('#f6c945'); if (h[0] === 8) return K(T.lien);
    const x = u / 5, y = (v + 1.9) / 5.4, z = Math.sqrt(Math.max(.1, 1 - x * x - y * y)); let l = lum(x, y, z) + h[0]; if (h[1] < 1) l -= .06;
    const m = Math.hypot((u + 1.7) / 1.9, (v + 4.4) / .8); if (m < 1 && h[1] === 1 && k > 1.5) l += .3 * (1 - m); return tonB(rc, l);
  }
  // oreilles
  const w = joue(v); let a = Math.abs(u);
  if (a > w - .1 && ((a - 3.95) / .82) ** 2 + ((v - .35) / 1.25) ** 2 < 1 && !T.long && !(tour && u * tour > 0)) return Math.hypot(a - 4.05, v - .4) < .42 && k > 1.6 ? rp[0] : u > 0 ? rp[1] : rp[2];
  if (w <= 0 || a > w || v < -5.15) return 0;
  // la peau du visage, en volume
  const nx = u / Math.max(.6, w) * .95, ny = v < -.9 ? (v + .9) / 4.6 : (v + .6) / 5.4 * .78, nz = Math.sqrt(Math.max(.05, 1 - nx * nx - ny * ny)); let l = lum(nx, ny, nz) + .1;
  if (rase && v < (d ? 9 : 1) && a <= w) return melange(ton(rp, l), ton(rc, l), rase);
  if (d) return ton(rp, v > 2.6 ? l - .22 : l);
  if (!cache && v < 1) { const o = coupe(u - dt * .35 - .28, v - .62, d); if (o && o[1] === 1) l -= .26; }
  if (dt) { u = (u - dt) / (u * tour > dt * tour ? .86 : 1.06); a = Math.abs(u); const or = Math.sign(tour) * (4.15 - 1.05 * Math.abs(tour)); if (Math.abs(tour) > .6 && Math.hypot((u0 + or) / .78, (v - .3) / 1.2) < 1 && !T.long) return Math.hypot(u0 + or - Math.sign(tour) * .05, v - .35) < .42 && k > 1.6 ? rp[0] : rp[1]; }
  let c; const clos = T.yeux === 'clos' || (T.yeux === 'clin' && u > 0);
  const e = a - 1.62, oeil = v - .12;
  if (clos) { if (Math.abs(e) < 1.02 && Math.abs(oeil - .16 + .3 * e * e) < (k < 1.5 ? .34 : .2)) return melange(NOIR, rp[0], .1); }
  else if (k < 1.5) { if (Math.abs(e) < .66 && oeil > -.75 && oeil < .85) return K(NOIR); }
  else {
    if (oeil > -.92 && oeil < .72 && Math.abs(e) < 1.12) {
      const p = e * (1), haut = -.62 + .34 * p * p + (p > 0 ? -.04 : .08), bas = .56 - .42 * p * p;
      if (oeil > haut - .34 && oeil < haut + .06) return melange(NOIR, rp[0], .12);
      if (oeil >= haut && oeil < bas) { const r = Math.hypot(e + (u > 0 ? .1 : -.1) * 0, (oeil + .04) * .95); if (r < .6) return r < .3 && k > 3.4 ? K(NOIR) : Math.hypot(e + (u > 0 ? .22 : .22) * (u > 0 ? 1 : -1), oeil + .26) < .2 && k > 3.4 ? K('#ffffff') : K(T.iris); c = oeil < haut + .28 ? '#d9d4d6' : '#fdfaf4'; return verre ? melange(c, verre, .3) : K(c); }
    }
  }
  // sourcils
  const inc = hum === 'mechant' ? -.55 : hum === 'content' || hum === 'crie' ? .12 : .06, sv = -1.42 + inc * (a - 1.6) - (hum === 'content' ? .18 : hum === 'crie' ? .42 : hum === 'fier' && u > 0 ? .5 : 0) - .1 * (1 - e * e);
  if (a > .62 && a < 2.85 && Math.abs(v - sv) < (k < 1.5 ? .5 : .32 - (a > 2.3 ? .1 : 0))) return T.sourcil;
  // bouche
  const by = v - 2.92;
  if (hum === 'crie') { const q = (u / 1.5) ** 2 + ((by - .12) / 1.12) ** 2; if (q < 1) return by < -.42 ? K('#fffdf6') : by > .5 ? K('#d8605a') : K('#5a1822'); if (q < 1.35) return melange(rp[0], NOIR, .35); }
  else if (hum === 'langue') { if (a < 1.6 && by > -.35 && by < .1) return melange(rp[0], NOIR, .45); if (a < .82 && by >= .1 && by < 1.5 - .5 * a * a) return Math.abs(u) < .14 ? K('#c0424a') : K('#ea7a7a'); }
  else if (hum === 'bisou') { if (Math.hypot(u / .72, (by - .05) / .62) < 1) return by < -.02 ? melange(rp[1], '#b8463f', .5) : melange(rp[2], '#c8524a', .5); }
  else if (hum === 'fier') { if (a < 1.5 && Math.abs(by + .16 * u - .02) < (k < 1.5 ? .42 : .17)) return melange(rp[0], NOIR, .3); if (k > 1.5 && a < 1 && by + .16 * u > .12 && by + .16 * u < .5) return melange(rp[2], '#b8463f', .32); }
  else if (hum === 'content') { const ht = -.42 - .07 * u * u, ba = .66 - .4 * u * u; if (a < 1.72 && by > ht - .2 && by < ba) return by < ht + .1 ? melange(rp[0], NOIR, .4) : by > ba - .3 ? melange(rp[1], '#c04a42', .5) : K('#fffdf6'); if (k > 3 && Math.abs(a - 1.98) < .2 && Math.abs(by + .62) < .4) return rp[1]; }
  else { const cb = hum === 'mechant' ? .11 * u * u - .06 : -.05 * u * u; if (a < 1.35 && Math.abs(by - cb + .02) < (k < 1.5 ? .42 : .17)) return melange(rp[0], NOIR, .3); if (k > 1.5 && a < 1.02 && by - cb > .12 && by - cb < .52) return melange(rp[2], '#b8463f', .32); }
  // barbe et moustache
  if (barbe) { const b = barbe.c, rb = rampe(b, 'c');
    const levre = a < 1.6 && by > -.7 && by < .72; let q = 0;
    if (barbe.t === 'ombre') q = (v > 1.5 + .16 * a || a > 3.05) && v > .1 && !(levre && by > -.35) ? .42 : 0;
    if (barbe.t === 'bouc') q = (a < 1.85 && v > 2 && (v < 2.6 || a > 1.3 || v > 3.55) && !(a < .4 && v < 2.05)) ? 1 : 0;
    if (barbe.t === 'moustache') q = a < 2.05 && v > 1.98 + .06 * a && v < 2.62 + (a > 1.2 ? .22 : 0) ? 1 : 0;
    if (barbe.t === 'collier') q = a > w - .85 || (v > 3.85 && !levre) ? (v > -.2 ? 1 : 0) : 0;
    if (barbe.t === 'pleine') q = ((v > 1.85 - .02 * a || a > w - .8) && v > -.2 && !(a < 1.35 && Math.abs(by - .08) < .42)) ? 1 : 0;
    if (q === 1) return tonB(rb, l - .02 + (tri(u * .9 + v * .4) - .5) * .28); if (q && q > B4) return melange(rp[2], rb[1], .55); }
  // nez
  if (k > 1.5) { if (Math.hypot(u + .16, (v - 1.28) * .9) < .46) return rp[3]; if (u > .22 && u < .92 && v > .5 && v < 1.95 && u < .3 + (v - .1) * .42) return rp[1]; if (a < .92 && v > 1.72 && v < 2.05) return a > .3 && k > 3 ? rp[0] : rp[1]; }
  else if (u > -.2 && u < .9 && v > 1.1 && v < 2) return rp[1];
  if (k > 3 && hum !== 'content' && a < .8 && by > .66 && by < .95) l -= .3; // ombre sous la lèvre
  if (Math.hypot((a - 2.35) / .95, (v - 1.75) / .8) < 1 && u < 0) l += .1;
  c = ton(rp, l); return verre ? melange(c, verre, .34) : c;
}

/* ---------- motifs de maillot ---------- */
function motif(t, a, b, X, Y, k) { // a : gauche-droite, b : du col vers le bas, en unités ; renvoie 1 ou 2 (couleur)
  const f = Math.floor;
  switch (t.m) {
    case 'flammes': { const h = 15.6 - b, l = 5.2 + 3.4 * tri(a * .31 + .28) + 2.1 * tri(a * .83 + .1); return h < l * .55 ? 9 : h < l ? 2 : 1; }
    case 'raies': return f((a + 21.1) / 2.2) % 2 ? 1 : 2;
    case 'fines': return ((a + 20.5) % 1.9 + 1.9) % 1.9 > .5 ? 1 : 2;
    case 'cerceaux': return f((b + 20) / 2.9) % 2 ? 1 : 2;
    case 'moitie': return a < 0 ? 1 : 2;
    case 'quartiers': return (a < 0) === (b < 7.6) ? 1 : 2;
    case 'echarpe': return Math.abs(a * 1.15 + 7.4 - b) < 1.9 ? 2 : 1;
    case 'damier': return (f((a + 21) / 2.6) + f((b + 20) / 2.6)) % 2 ? 1 : 2;
    case 'bande': return b > 4.6 && b < 8.4 ? 2 : 1;
    case 'chevron': return Math.abs(b - 8 + Math.abs(a) * .8) < 1.4 ? 2 : 1;
    case 'centre': return Math.abs(a) < 1.6 ? 2 : 1;
    case 'fondu': return borne01((b - 2) / 12) * 16 > BAYER[((Y & 3) * 4) + (X & 3)] + .5 ? 2 : 1;
    case 'eclats': return ((f((a + 20) / 1.6) * 5 + f((b + 20) / 1.6) * 3) % 7 < 2) ? 2 : 1;
    case 'briques': { const r = f((b + 40) / 2.4), dec = r % 2 ? 0 : 2.4; return (((b + 40) % 2.4) < .5 || (((a + 40 + dec) % 4.8) < .5)) ? 2 : 1; }
    case 'vagues': return tri((b + Math.sin(a * .9) * 1.1) * .3) > .52 ? 2 : 1;
    case 'eclair': { const q = b < 6 ? a + (b - 6) * .55 : b < 8 ? a - 2 + (b - 6) * 1.6 - 0 : a + (b - 11.6) * .55; return Math.abs(q + (b >= 6 && b < 8 ? .2 : 0)) < (b >= 6 && b < 8 ? 2 : 1.25) ? 2 : 1; }
    case 'pixels': return (graineCase(f((a + 21) / 1.3), f((b + 20) / 1.3)) < borne01((b - 1) / 15)) ? 2 : 1;
    case 'triangles': { const x = ((a + 21) / 3.2) % 1, y = ((b + 20) / 3.2) % 1; return x < y ? 1 : 2; }
    case 'coeur': { const x = a / 2.6, y = -(b - 6.6) / 2.6; return (x * x + y * y - 1) ** 3 - x * x * y * y * y < 0 ? 2 : 1; }
    case 'etoiles': { const x = ((a + 21.4 + (f((b + 20) / 3.4) % 2) * 1.7) % 3.4) - 1.7, y = ((b + 20) % 3.4) - 1.7; return Math.abs(x) + Math.abs(y) < .95 && Math.min(Math.abs(x), Math.abs(y)) < .34 ? 2 : 1; }
    case 'camo': return Math.sin(a * .75 + Math.sin(b * .5) * 2) + Math.sin(b * .62 + Math.sin(a * .45 + 1) * 2) > .35 ? 2 : 1;
    case 'radical': { const q = (x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, t = borne01(((a - x0) * dx + (b - y0) * dy) / (dx * dx + dy * dy)); return Math.hypot(a - x0 - t * dx, b - y0 - t * dy); }; return Math.min(q(-4.4, 7.4, -3.4, 7), q(-3.4, 7, -2, 10.6), q(-2, 10.6, -.4, 4.4), q(-.4, 4.4, 4.2, 4.4)) < .55 ? 2 : 1; }
    case 'fleurs': { const r = f((b + 20) / 4.1), x = ((a + 23 + (r % 2) * 2.3) % 4.6) - 2.3, y = ((b + 20) % 4.1) - 2.05, q = Math.hypot(x, y); return q > .5 && q < 1.15 + .55 * Math.cos(5 * Math.atan2(y, x) + r * 2) ? 2 : 1; }
    case 'disque': { const q = Math.hypot(a, b - 7.6); return q < .9 || (q > 1.6 && q < 6.6 && tri(q * .55) > .62) ? 2 : 1; }
    case 'carres': { const q = Math.max(Math.abs(a), Math.abs(b - 7.6)); return Math.abs(q - 1.1) < .5 || Math.abs(q - 3) < .45 || Math.abs(q - 5) < .36 ? 2 : 1; }
    case 'route': { const q = Math.abs(a); return q < 2.8 ? (q < .42 && ((b + 20) % 3.4) < 2 ? 1 : 2) : 1; }
    case 'couchant': { const q = Math.hypot(a, b - 7.4); return q < 5.3 && (b < 6.6 || ((b - 6.6) * .92) % 1.55 > .5 + (b - 6.6) * .06) ? 2 : 1; }
    case 'terrain': { const q = Math.hypot(a, b - 8.4), A_ = Math.abs(a); return (A_ < 5.9 && b > 2.2 && b < 14.6 && (A_ > 5.35 || b < 2.8 || b > 14)) || (Math.abs(b - 8.4) < .3 && A_ < 5.6) || Math.abs(q - 2.1) < .32 || q < .5 || (A_ < 2.6 && (Math.abs(b - 4.9) < .28 || Math.abs(b - 11.9) < .28)) || (Math.abs(A_ - 2.5) < .28 && (b < 5 || b > 11.8) && b > 2.4 && b < 14.4) ? 2 : 1; }
    case 'identite': return Math.abs(a - 1.7) < .3 || Math.abs(b - 9.2) < .3 ? 1 : (a < 1.7) === (b < 9.2) ? 2 : 1;
    case 'parentheses': { const A_ = Math.abs(a); return (A_ > 2.1 && Math.abs(Math.hypot(A_ + 2.2, b - 7.8) - 6.9) < .62) || (A_ < 1.5 && Math.abs(A_ - Math.abs(b - 7.8)) < .5) ? 2 : 1; }
    case 'parabole': { const q = 3.6 + .36 * a * a; return (Math.abs(b - q) < (Math.abs(a) > 2.4 ? 1.1 : .66) && b < 13.4) || Math.hypot(a, b - 3.6) < 1.05 || (Math.abs(b - 11.4) < .26 && Math.abs(a) < 6.4) || (Math.abs(a) < .26 && b > 3.6 && b < 14.2 && f((b + 20) * 1.1) % 2) ? 2 : 1; }
    case 'cafe': { const q = Math.hypot(a - 1.4, b - 6.4), th = Math.atan2(b - 6.4, a - 1.4); return (Math.abs(q - 3.5 - .22 * Math.sin(3 * th)) < .5 + .2 * Math.sin(2 * th + 1)) || Math.hypot(a + 3.6, b - 11.6) < .9 || Math.hypot(a + 2.2, b - 13.4) < .5 || Math.hypot(a - 5.6, b - 11) < .6 ? 2 : 1; }
    case 'pourpoint': { const A_ = Math.abs(a); return A_ < .34 || (A_ < 1 && Math.abs(((b + 20) % 2.1) - 1.05) < .5) || (A_ > 2.2 && Math.abs(((b + A_ * .7 + 20) % 3.3) - 1.65) < .3) ? 2 : 1; }
    case 'redingote': { const A_ = Math.abs(a), w = b < 10.5 ? 3.3 - b * .2 : .2; if (A_ > w + .5) return 1; if (A_ > w) return b < 10.5 ? 2 : 1; if (b > 10.5) return A_ < .26 ? 2 : 1; return A_ < 1.5 - b * .2 ? 2 : A_ < .34 && ((b + 20) % 2.2) < .9 ? 2 : 9; }
    case 'fleches': { const r = f((b + 20) / 4.4), x = ((a + 24 + (r % 2) * 3.1) % 6.2) - 3.1, y = ((b + 20) % 4.4) - 2.2; return (Math.abs(y) < .46 && x > -2.4 && x < 1) || (x > .2 && x < 2.5 && Math.abs(y) < (2.5 - x) * .72) ? 2 : 1; }
    case 'unedeux': { const q = (x0, y0, x1, y1, e) => { const dx = x1 - x0, dy = y1 - y0, t = borne01(((a - x0) * dx + (b - y0) * dy) / (dx * dx + dy * dy)); return Math.hypot(a - x0 - t * dx, b - y0 - t * dy) < e; }, p = (x, y, dx, dy) => { const u = (a - x) * dx + (b - y) * dy, v = Math.abs((a - x) * dy - (b - y) * dx); return u < 0 && u > -2.3 && v < -u * .62; }; return q(-4.6, 12.4, -.6, 5.4, .44) || q(-.6, 5.4, 4.2, 8.6, .44) || p(-.2, 4.7, .5, -.87) || p(5, 9.1, .83, .55) ? 2 : q(-4.2, 12.6, 3.4, 9.9, .4) && f((a + 20) * .8) % 2 || p(4.8, 9.6, .94, -.33) ? 9 : 1; }
    case 'rails': { const q = (a * .62 + b + 40) % 7.4; return Math.abs(q - 2) < .42 || Math.abs(q - 4.4) < .42 ? 2 : q > 2 && q < 4.4 && ((a * 1.1 - b * .62 + 60) % 2.6) < .8 ? 9 : 1; }
    case 'ble': { const x = ((a + 22.4) % 4) - 2, y = (b + 20 + (f((a + 22.4) / 4) % 2) * 1.6) % 3.2, A_ = Math.abs(x); return A_ < .24 || (b < 11.4 && A_ < 1.5 && Math.abs(y - 1.4 + A_ * .8) < .55) ? 2 : 1; }
    case 'vitrail': { const d = Math.hypot(a, b - 7.4), n = Math.atan2(b - 7.4, a) / Math.PI * 4 + 8, an = f(d / 2.7), q = n + an * .5; return d < 1 ? 2 : Math.abs(d % 2.7 - .2) < .26 || Math.abs((q % 1) - .5) > .5 - .32 / Math.max(1.2, d) ? 1 : 3 + (f(q) * 2 + an) % 6; }
    case 'repere': { const x = a + 2.6, y = b - 11, A_ = Math.abs; if (A_(x) < .36 && b > 2.6 && b < 13.6 || A_(y) < .36 && a > -5.4 && a < 5.6) return 2; if (b > 1.7 && b < 3.4 && A_(x) < (b - 1.7) * .8 || a > 4.6 && a < 6.4 && A_(y) < (6.4 - a) * .8) return 2; if (Math.hypot(a - 2, b - 6) < 1.15) return 9; return (A_(a - 2) < .2 && b > 6 && b < 11 && f((b + 20) * 1.1) % 2) || (A_(b - 6) < .2 && a > -2.6 && a < 2 && f((a + 20) * 1.1) % 2) ? 9 : 1; }
    case 'pythagore': { const x = a + 3.4, y = 12 - b; if (x > -.3 && y > -.3 && x / 6.8 + y / 7.6 < 1.05) { if (x < .42 || y < .42 || x / 6.8 + y / 7.6 > .93) return 2; if (x < 1.9 && y < 1.9 && (x > 1.5 || y > 1.5)) return 2; return 9; } return 1; }
    case 'determinant': { const A_ = Math.abs(a), y = b - 7.6; if (A_ > 4.3 && A_ < 5.1 && Math.abs(y) < 5) return 2; if (A_ < 3.2 && Math.abs(y) < 3.9) { if (Math.abs(a * 1.2 - y) < .7 && !(a > 2.6)) return 2; if (Math.abs(a * 1.2 + y) < .7) return 9; } return 1; }
    case 'alignes': { const q = (a * .62 + b - 7.6) / 1.18, l = (b * .62 - a - 4.7) / 1.18; if (Math.abs(q) < .26) return Math.abs(l) < 6.4 ? 2 : 1; for (const c of [-4.2, 0, 4.2]) if (Math.hypot(q, l - c) < 1.25) return Math.hypot(q, l - c) < .8 ? 9 : 2; return 1; }
    case 'constell': { const P = [[-5, 3.4], [-2.4, 6.4], [.8, 4.6], [3, 8.2], [5.2, 6.2], [-.6, 11.2]], L = [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5]]; for (const [x, y] of P) { const u = Math.abs(a - x), v = Math.abs(b - y); if (u + v < .95 || u < .2 && v < 1.5 || v < .2 && u < 1.5) return 2; } for (const [i, j] of L) { const [x0, y0] = P[i], dx = P[j][0] - x0, dy = P[j][1] - y0, t = borne01(((a - x0) * dx + (b - y0) * dy) / (dx * dx + dy * dy)); if (Math.hypot(a - x0 - t * dx, b - y0 - t * dy) < .2) return 9; } return graineCase(f((a + 21) * 1.7), f((b + 20) * 1.7)) > .955 ? 2 : 1; }
    case 'arbitre': { const A_ = Math.abs(a); return (A_ < .3 && b < 6) || (b > 3.2 && b < 6.6 && (Math.abs(a - 3) < 1.7) && (b < 3.7 || b > 6.1 || Math.abs(a - 3) > 1.25)) ? 2 : 1; }
    case 'caftan': { const q = a + 3.1 - b * .46; return (b > 11.2 && b < 13.5) || (b <= 11.2 && Math.abs(q) < .62) || (b >= 13.5 && Math.abs(a - 2.2) < .5) ? 2 : 1; }
    case 'dunes': { const y = [5 + 1.5 * Math.sin(a * .5 + .4), 8.2 + 1.5 * Math.sin(a * .5 + 2.4), 11.6 + 1.4 * Math.sin(a * .5 + 4.4)]; return (b > y[0] && b < y[1]) || b > y[2] || Math.hypot(a - 3.4, b - 2.9) < 1.1 ? 2 : 1; }
    case 'plateaux': { const A_ = Math.abs(a), c = Math.abs(A_ - 4.4); return (A_ < .42 && b > 3 && b < 13.6) || (Math.abs(b - 4.2) < .42 && A_ < 5) || (b > 4.2 && b < 9 && Math.abs(c - (b - 4.2) * .36) < .27) || (Math.abs(b - 9.3) < .55 && c < 2) || (Math.abs(b - 13.6) < .5 && A_ < 2.4) ? 2 : 1; }
    case 'boussole': { const x = Math.abs(a), y = Math.abs(b - 7.8), p = Math.abs(a + b - 7.8) * .707, q = Math.abs(a - b + 7.8) * .707, r_ = Math.hypot(a, b - 7.8); return Math.sqrt(x / 5.8) + Math.sqrt(y / 6) < 1.02 || Math.sqrt(p / 3.7) + Math.sqrt(q / 3.7) < .98 || Math.abs(r_ - 5) < .24 ? 2 : 1; }
    case 'zeros': { const r = f((b + 20) / 5.2), x = ((a + 24.2 + (r % 2) * 2.2) % 4.4) - 2.2, y = ((b + 20) % 5.2) - 2.6, q = Math.hypot(x / 1.35, y / 1.95); return q < 1 && q > .52 ? 2 : 1; }
    case 'progres': { const i = f((a + 6.3) / 2.5), u = ((a + 6.3) / 2.5) % 1; return i >= 0 && i < 5 && u < .74 && b < 13.6 && b > 12.4 - i * 2.2 ? 2 : 1; }
    case 'inconnue': return Math.abs(b - 7.8) < 5.2 && Math.abs(Math.abs(a) - Math.abs(b - 7.8) * .88) < 1.15 ? 2 : 1;
    case 'cerfvolant': { const y = b - 6.4, q = Math.abs(a) / 3.9 + Math.abs(y) / 4.6; if (q < 1) return Math.abs(a) < .26 || Math.abs(y) < .26 ? 1 : (a > 0) === (y > 0) ? 2 : 7; return b > 11 && b < 16 && Math.abs(a - Math.sin(b * 1.4) * 1.3) < (f(b * 1.1) % 2 ? .95 : .3) ? 2 : 1; }
    case 'flocons': { const r = f((b + 20) / 4.8), x = Math.abs(((a + 24 + (r % 2) * 2.4) % 4.8) - 2.4), y = Math.abs(((b + 20) % 4.8) - 2.4); return (Math.min(x, y) < .3 && x + y < 2) || (Math.abs(x - y) < .34 && x + y < 2.4) ? 2 : 1; }
    case 'aurore': { const q = 9.6 + 2 * Math.sin(a * .55 + .6), h = q - b, k = .5 + .5 * Math.sin(a * 1.9 + Math.sin(a * .7) * 2); return h > 0 && h < 8.4 * (.5 + .5 * k) && (1 - h / 8.6) * (.5 + .7 * k) * 17 > BAYER[((Y & 3) * 4) + (X & 3)] + .5 ? 2 : 1; }
    case 'retourne': { const y = b - 7.8, ch = (x0, d) => { const x = (a - x0) * d; return x > -2.1 && x < 2.1 && Math.abs(Math.abs(y) - (x + 2.1) * .92) < 1; }; return ch(-3.2, 1) || ch(3.2, -1) ? 2 : 1; }
    case 'crochets': { const A_ = Math.abs(a), y = b - 7.8; return (Math.abs(A_ - 4.2) < .62 && Math.abs(y) < 4.4) || (A_ > 2.4 && A_ < 4.4 && Math.abs(Math.abs(y) - 4) < .55) || (Math.abs(y) < .55 && A_ < 3) ? 2 : 1; }
    case 'tableau': { const y = b - 2.6; if (b < 2.2 || b > 14) return 1; if (Math.abs(y - 3.7) < .24 || Math.abs(y - 7.4) < .24 || Math.abs(a) < .24) return 2; const c = Math.abs(a) - 3.1, l = f(y / 3.7), v = y - l * 3.7 - 1.85, plus = [[0, 1], [1, 1], [0, 1]][l] ? (a < 0 ? [0, 1, 0][l] : [1, 1, 1][l]) : 0; return (Math.abs(v) < .36 && Math.abs(c) < 1.2) || (plus && Math.abs(c) < .36 && Math.abs(v) < 1.2) ? 2 : 1; }
    case 'interdite': { const q = Math.abs(a), y = Math.abs(b - 7.8), r_ = Math.hypot(a, b - 7.8); return q > .7 && q < 1.4 && y < 6 || r_ < 3.6 && r_ > 2.7 && q > 1.4 ? 2 : 1; }
    case 'lune': { const q = Math.hypot(a - .4, b - 6.8); if (q < 4.1) return Math.hypot(a + .9, b - 5.4) < 1 || Math.hypot(a - 1.8, b - 8) < 1.2 || Math.hypot(a + 1.2, b - 8.8) < .6 || Math.hypot(a - 1.6, b - 4.6) < .55 ? 1 : 2; const x = ((a + 21.7) % 3.7) - 1.85, y = ((b + 20.4) % 3.9) - 1.95; return q > 5 && Math.abs(x) + Math.abs(y) < .6 ? 2 : 1; }
    case 'gemmes': { const q = f((a + b * .62 + 40) / 2.3), w = ((a + b * .62 + 40) / 2.3) % 1; return w < .16 ? 1 : 3 + q % 6; }
    case 'zellige': { const x = Math.abs(((a + 24) % 5) - 2.5), y = Math.abs(((b + 20) % 5) - 2.5); return ((Math.max(x, y) < 1.5 || x + y < 2.1) && Math.max(x, y) > .55) || x + y > 4.3 ? 2 : 1; }
    case 'code': { const x = f((a + 21) / 1.15), y = f((b + 20) / 1.15), z = graineCase(x, y); return z < .46 && (((a + 21) / 1.15) % 1 + 1) % 1 < (z < .2 ? .5 : .86) && (((b + 20) / 1.15) % 1) < .8 ? 2 : 1; }
    case 'losanges': return Math.abs(((a + 23.4) % 5.2) - 2.6) / 2.6 + Math.abs(((b + 20) % 7.2) - 3.6) / 3.6 < .74 ? 2 : 1;
    case 'grecque': { if (Math.abs(b - 4.3) < .32 || Math.abs(b - 9.3) < .32) return 2; const y = f((b - 4.9) / .66); return y >= 0 && y < 6 && ['1111101', '1000101', '1010101', '1011101', '1000001', '1111111'][y][f(((a + 23.1) / .66) % 7)] === '1' ? 2 : 1; }
    default: return 1;
  }
}
const graineCase = (i, j) => { let t = Math.imul(i * 73856093 ^ j * 19349663, 0x5bd1e995); t ^= t >>> 13; t = Math.imul(t, 0x5bd1e995); return ((t ^ (t >>> 15)) >>> 0) / 4294967296; };

/** les six pierres et métaux des chapitres terminés à 100 % */
const GEMMES = ['#ffd23e', '#dfe8f0', '#8fdcf4', '#16a870', '#e0304a', '#4f6fe8'];

/* ---------- postures (en unités, origine au sol entre les pieds) ----------
   écrites pour un petit bonhomme, puis étirées aux bonnes proportions : jambes plus longues, tête plus petite */
const POSES0 = {
  garde: { hip: [0, -20], cou: [0, -34], tete: [0, -41], gG: [-6, -11], pG: [-7.5, 0], gD: [6, -11], pD: [7.5, 0], cG: [-11, -27], mG: [-15.5, -32], cD: [11, -27], mD: [15.5, -32] },
  garde2: { hip: [0, -18.6], cou: [0, -32.4], tete: [0, -39.2], gG: [-7.4, -10.6], pG: [-8, 0], gD: [7.4, -10.6], pD: [8, 0], cG: [-11.6, -25.4], mG: [-16.6, -29.4], cD: [11.6, -25.4], mD: [16.6, -29.4] },
  etire: { hip: [0, -21], cou: [0, -36], tete: [0, -42.4], gG: [-3.6, -11], pG: [-6, -1], gD: [4.6, -13.4], pD: [8.6, -5.4], cG: [-6.4, -44], mG: [-4.6, -53.6], cD: [6.4, -44], mD: [4.6, -53.6] },
  debout: { hip: [0, -21], cou: [0, -35.6], tete: [0, -42.4], gG: [-3.5, -11], pG: [-4.1, 0], gD: [3.5, -11], pD: [4.1, 0], cG: [-8.2, -28.2], mG: [-8.5, -20.6], cD: [8.2, -28.2], mD: [8.5, -20.6] },
  hanches: { hip: [.5, -21], cou: [-.1, -35.6], tete: [-.3, -42.4], gG: [-3.7, -11], pG: [-5, 0], gD: [4.5, -11.2], pD: [6.2, 0], cG: [-11.4, -28.6], mG: [-5.6, -22.6], cD: [11.4, -28.4], mD: [6.2, -22.4] },
  course1: { hip: [0, -21.4], cou: [-.6, -35.8], tete: [-.8, -42.6], gG: [-3.4, -11.4], pG: [-3.6, 0], gD: [3.8, -14.6], pD: [4.2, -10], cG: [-9.4, -29.6], mG: [-10.6, -23.4], cD: [9, -29], mD: [11.6, -34.4] },
  course2: { hip: [0, -20.4], cou: [.6, -34.8], tete: [.8, -41.6], gG: [-3.8, -14], pG: [-4.2, -9.6], gD: [3.4, -11], pD: [3.6, 0], cG: [-9, -28], mG: [-11.6, -33.4], cD: [9.4, -28.6], mD: [10.6, -22.4] },
  arme: { hip: [-1, -20.6], cou: [-4.4, -34.6], tete: [-5.6, -41.2], gG: [-3.6, -10.6], pG: [-4.6, 0], gD: [4.6, -13.4], pD: [10.4, -11.4], cG: [-13, -33.4], mG: [-19.4, -36.6], cD: [4.4, -27.4], mD: [9.6, -21.6] },
  frappe: { hip: [-1, -21], cou: [-4.8, -35], tete: [-6.2, -41.6], gG: [-3.6, -10.8], pG: [-4.6, 0], gD: [2.8, -14.4], pD: [2.4, -4.6], cG: [-13.4, -31.6], mG: [-19.6, -30.6], cD: [3.4, -28], mD: [8.4, -24] },
  suivi: { hip: [-.6, -21.6], cou: [-3.8, -35.8], tete: [-5, -42.4], gG: [-3.4, -11], pG: [-4.4, 0], gD: [3.6, -19.4], pD: [4.4, -25.4], cG: [-12.6, -34.6], mG: [-18, -39.6], cD: [5, -29], mD: [9.4, -25], jambeDerriere: 1 },
  joie: { hip: [0, -22], cou: [0, -36.6], tete: [0, -43.4], gG: [-3.8, -12], pG: [-4.6, -1], gD: [4.4, -14], pD: [4.8, -5], cG: [-10.4, -42.6], mG: [-13.6, -52], cD: [10.4, -42.6], mD: [13.6, -52] },
  joie2: { hip: [0, -20.4], cou: [0, -35], tete: [0, -41.8], gG: [-4.6, -10.8], pG: [-5.6, 0], gD: [4.6, -10.8], pD: [5.6, 0], cG: [-11.4, -40], mG: [-15.6, -48.4], cD: [11.4, -40], mD: [15.6, -48.4] },
  poing: { hip: [0, -21], cou: [0, -35.6], tete: [0, -42.4], gG: [-4.2, -11], pG: [-5.8, 0], gD: [4.2, -11], pD: [5.8, 0], cG: [-9.6, -29], mG: [-5.8, -23], cD: [10.6, -36], mD: [11.4, -46] },
  decu: { hip: [0, -20.6], cou: [0, -34.6], tete: [0, -40.4], gG: [-3.4, -10.8], pG: [-3.9, 0], gD: [3.4, -10.8], pD: [3.9, 0], cG: [-10.4, -40.4], mG: [-3.2, -45.2], cD: [10.4, -40.4], mD: [3.2, -45.2], mainsDevant: 1 },
  genoux: { aGenoux: 1, hip: [0, -12.4], cou: [0, -26.6], tete: [0, -33.2], gG: [-4.6, -2], pG: [-4.6, -1.8], gD: [4.6, -2], pD: [4.6, -1.8], cG: [-9.4, -19.4], mG: [-7.4, -11.6], cD: [9.4, -19.4], mD: [7.4, -11.6] },
  bras: { hip: [0, -21], cou: [0, -35.6], tete: [0, -42.4], gG: [-3.9, -11], pG: [-5, 0], gD: [3.9, -11], pD: [5, 0], cG: [-8.4, -28.2], mG: [2, -28.6], cD: [8.4, -27.4], mD: [-2.6, -27.6] },
  // célébrations
  glisse: { aGenoux: 1, hip: [0, -11.4], cou: [0, -25.6], tete: [0, -32.2], gG: [-6.6, -2], pG: [-6.6, -1.8], gD: [6.6, -2], pD: [6.6, -1.8], cG: [-12.6, -28], mG: [-19, -33.4], cD: [12.6, -28], mD: [19, -33.4] },
  avion1: { hip: [0, -21.2], cou: [-1.6, -35.4], tete: [-2.4, -42], gG: [-3.4, -11.4], pG: [-3.8, 0], gD: [4, -14.6], pD: [5, -9.4], cG: [-14, -31], mG: [-21.4, -28.4], cD: [10.4, -36.4], mD: [17.6, -40] },
  avion2: { hip: [0, -20.4], cou: [1.6, -34.6], tete: [2.4, -41.2], gG: [-4, -13.8], pG: [-5, -9], gD: [3.4, -11], pD: [3.8, 0], cG: [-10.4, -35.6], mG: [-17.6, -39.2], cD: [14, -30.2], mD: [21.4, -27.6] },
  muscles: { hip: [0, -21], cou: [0, -35.6], tete: [0, -42.4], gG: [-4.6, -11], pG: [-6.6, 0], gD: [4.6, -11], pD: [6.6, 0], cG: [-13.2, -35.4], mG: [-11.2, -43], cD: [13.2, -35.4], mD: [11.2, -43] },
  muscles2: { hip: [0, -20.4], cou: [0, -34.6], tete: [0, -41.2], gG: [-5, -10.8], pG: [-6.6, 0], gD: [5, -10.8], pD: [6.6, 0], cG: [-12.6, -32.4], mG: [-9.2, -39.4], cD: [12.6, -32.4], mD: [9.2, -39.4] },
  silence: { hip: [.4, -21], cou: [0, -35.6], tete: [0, -42.4], gG: [-3.9, -11], pG: [-5, 0], gD: [4.3, -11], pD: [5.8, 0], cG: [-11.4, -28.6], mG: [-5.6, -22.6], cD: [9.6, -30.4], mD: [.9, -38.4], mainsDevant: 1, doigt: 1 },
  oreille: { hip: [-.4, -21], cou: [.6, -35.6], tete: [1.6, -42.2], gG: [-4.3, -11], pG: [-5.8, 0], gD: [3.9, -11], pD: [5, 0], cG: [-11.4, -28.6], mG: [-6, -22.6], cD: [13.4, -36], mD: [8.4, -42.4], mainsDevant: 1 },
  danse1: { hip: [1.6, -20], cou: [-.6, -34.2], tete: [-1.4, -40.8], gG: [-3, -10.4], pG: [-6, 0], gD: [6.6, -11], pD: [5, 0], cG: [-10.4, -33.4], mG: [-6.6, -40.6], cD: [9.4, -27.4], mD: [15, -24.4] },
  danse2: { hip: [-1.6, -20], cou: [.6, -34.2], tete: [1.4, -40.8], gG: [-6.6, -11], pG: [-5, 0], gD: [3, -10.4], pD: [6, 0], cG: [-9.4, -27.4], mG: [-15, -24.4], cD: [10.4, -33.4], mD: [6.6, -40.6] },
  danse3: { hip: [0, -18.6], cou: [0, -32.8], tete: [0, -39.4], gG: [-7.4, -10.4], pG: [-5.6, 0], gD: [7.4, -10.4], pD: [5.6, 0], cG: [-9.6, -26.6], mG: [-2.4, -26.4], cD: [9.6, -26.6], mD: [2.4, -29] },
  robot1: { hip: [0, -21], cou: [0, -35.6], tete: [0, -42.4], gG: [-3.5, -11], pG: [-4.4, 0], gD: [3.5, -11], pD: [4.4, 0], cG: [-13.2, -33.8], mG: [-13.2, -41.4], cD: [13.2, -33.8], mD: [13.2, -26.4] },
  robot2: { hip: [0, -20.6], cou: [0, -35.2], tete: [0, -42], gG: [-3.5, -10.8], pG: [-4.4, 0], gD: [3.5, -10.8], pD: [4.4, 0], cG: [-13.2, -33.4], mG: [-13.2, -26], cD: [13.2, -33.4], mD: [13.2, -41] },
  boule: { hip: [0, -20], cou: [0, -32], tete: [0, -37.6], gG: [-4.6, -26], pG: [-3.6, -17], gD: [4.6, -26], pD: [3.6, -17], cG: [-8, -25], mG: [-5.4, -20], cD: [8, -25], mD: [5.4, -20], mainsDevant: 1 },
  coeur: { hip: [0, -21], cou: [0, -35.6], tete: [0, -42.4], gG: [-3.9, -11], pG: [-5, 0], gD: [3.9, -11], pD: [5, 0], cG: [-9.6, -28.4], mG: [-1.7, -30.6], cD: [9.6, -28.4], mD: [1.7, -30.6], coeur: 1 },
  micro1: { hip: [1, -20.6], cou: [-.6, -34.8], tete: [-1, -41.4], gG: [-3.2, -10.8], pG: [-6, 0], gD: [5.4, -10.8], pD: [6.4, 0], cG: [-12.6, -31], mG: [-18.4, -35.6], cD: [8.6, -28.6], mD: [1.8, -36.4], mainsDevant: 1, micro: 1 },
  micro2: { hip: [-1, -20], cou: [.6, -34.2], tete: [1.2, -40.6], gG: [-5.4, -10.6], pG: [-6.4, 0], gD: [3.2, -10.6], pD: [6, 0], cG: [-12.6, -28], mG: [-19, -26.4], cD: [9.8, -27.8], mD: [3.6, -35.6], mainsDevant: 1, micro: 1 },
  dj1: { hip: [0, -20.4], cou: [0, -34.8], tete: [.8, -41.4], gG: [-4.4, -10.8], pG: [-5.6, 0], gD: [4.4, -10.8], pD: [5.6, 0], cG: [-10.8, -27.6], mG: [-14.6, -22.8], cD: [12.4, -35], mD: [6.8, -41.6], mainsDevant: 1 },
  dj2: { hip: [0, -19.6], cou: [0, -33.6], tete: [.8, -40], gG: [-5, -10.4], pG: [-5.6, 0], gD: [5, -10.4], pD: [5.6, 0], cG: [-9.4, -26.4], mG: [-9.8, -21], cD: [12.4, -34], mD: [6.8, -40.4], mainsDevant: 1 }
};
const OS = { jambe: 1.12, buste: 1.05, tete: 1.06, bras: 1.04, epaule: 5.9, bas: 2.25, hanche: 2.75 };
const TETE = 1.1; // la tête, un peu plus grande que nature
/** étire une posture : chaque os garde sa direction, le pied le plus bas reste à sa hauteur */
function etirePose(A) {
  const r = { ...A }, u0 = [A.cou[0] - A.hip[0], A.cou[1] - A.hip[1]], L = Math.hypot(...u0) || 1, v = [u0[0] / L, u0[1] / L], u = [-v[1], v[0]];
  const loc = (p, a, b) => [p[0] + u[0] * a + v[0] * b, p[1] + u[1] * a + v[1] * b], vers = (p, a, b, k) => [p[0] + (b[0] - a[0]) * k, p[1] + (b[1] - a[1]) * k];
  const bas0 = Math.max(A.pG[1], A.pD[1]); let hip = A.hip.slice(); const J = {};
  for (const t of [0, 1]) { for (const [c, s] of [['G', -1], ['D', 1]]) { const h0 = loc(A.hip, s * 2.9, 0), h1 = loc(hip, s * OS.hanche, 0); J['g' + c] = vers(h1, h0, A['g' + c], OS.jambe); J['p' + c] = vers(J['g' + c], A['g' + c], A['p' + c], OS.jambe); } if (!t) hip = [hip[0], hip[1] + bas0 - Math.max(J.pG[1], J.pD[1])]; }
  Object.assign(r, J); r.hip = hip; r.cou = vers(hip, A.hip, A.cou, OS.buste); r.tete = vers(r.cou, A.cou, A.tete, OS.tete);
  for (const [c, s] of [['G', -1], ['D', 1]]) { const e0 = loc(A.cou, s * 5.6, -1.6), e1 = loc(r.cou, s * OS.epaule, -OS.bas); r['c' + c] = vers(e1, e0, A['c' + c], OS.bras); r['m' + c] = vers(r['c' + c], A['c' + c], A['m' + c], OS.bras); }
  return r;
}
const POSES = Object.fromEntries(Object.entries(POSES0).map(([n, A]) => [n, etirePose(A)]));
{ // les mains qui touchent la tête ou qui se rejoignent se règlent sur les nouvelles proportions
  const P = POSES, T = n => P[n].tete, met = (n, m, dx, dy) => { P[n][m] = [T(n)[0] + dx, T(n)[1] + dy]; };
  met('decu', 'mG', -2.7, -4.2); met('decu', 'mD', 2.7, -4.2); met('silence', 'mD', .7, 4.6); met('oreille', 'mD', 5.6, .8); met('dj1', 'mD', 4.7, .9); met('dj2', 'mD', 4.7, .9); met('micro1', 'mD', 2.4, 5); met('micro2', 'mD', 2.4, 5); P.coeur.mG = [P.coeur.cou[0] - 1.9, P.coeur.cou[1] + 5.4]; P.coeur.mD = [P.coeur.cou[0] + 1.9, P.coeur.cou[1] + 5.4];
}
const melangePose = (A, B, t) => { const r = {}; for (const k in A) r[k] = Array.isArray(A[k]) && Array.isArray(B[k]) ? A[k].map((v, i) => v + (B[k][i] - v) * t) : (t < .5 ? A[k] : B[k]); return r; };
/** fait tourner une posture autour du bassin */
function tournePose(A, ang, dx = 0, dy = 0) {
  const [hx, hy] = A.hip, c = Math.cos(ang), s = Math.sin(ang), r = {};
  for (const k in A) r[k] = Array.isArray(A[k]) ? [hx + (A[k][0] - hx) * c - (A[k][1] - hy) * s + dx, hy + (A[k][0] - hx) * s + (A[k][1] - hy) * c + dy] : A[k];
  r.ang = ang; return r;
}
const sansAccent = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9 .-]/g, '');

/* ---------- dessin complet ----------
   o : pose, tenue, peau, coiffe {s, c}, s (échelle), dos, num, nom, humeur, barbe {t, c}, accs [{id, c, c2}], gants, carrure, ventre, toge... */
const PROFIL = [[0, 6.35], [.1, 6.5], [.25, 6.35], [.45, 5.85], [.7, 5.2], [.92, 5.35], [1.1, 5.7]];
const profil = h => { let i = 0; while (i < PROFIL.length - 2 && h > PROFIL[i + 1][0]) i++; const [a, x] = PROFIL[i], [b, y] = PROFIL[i + 1], t = borne01((h - a) / (b - a)); return x + (y - x) * t * t * (3 - 2 * t); };
const PLIS_F = [[-6.1, 3.8, -3.3, 6.5, .5, .34], [6.1, 3.8, 3.1, 6.7, .5, .34], [-5, 12.4, -1.6, 14.8, .5, .3], [5, 11.2, .9, 13.6, .55, .3], [-5.2, 9.6, -2.8, 11, .42, .22], [2.2, 15.2, 5.4, 14.2, .42, .24], [-.8, 9.4, 1.4, 11.6, .5, .14]];
const PLIS_D = [[-6, 3.6, -3, 5.4, .5, .3], [6, 3.6, 3, 5.4, .5, .3], [-5, 11.6, -.9, 14, .52, .3], [5, 12.4, 1.6, 14.6, .5, .28], [-3.4, 15.2, 2.6, 15.6, .42, .22], [0, 9.6, 0, 13.4, .5, .12]];
function figure(o) {
  const s = o.s || 1, J = o.pose, dos = !!o.dos, t = o.tenue, B = new Buf(Math.ceil((o.large || 78) * s), Math.ceil((o.haut || 74) * s)), e = B.e, k = s * e, D = B.d, BW = B.W, BH = B.H;
  const ox = B.w >> 1, oy = B.h - Math.ceil(5 * s), X0 = ox * e, Y0 = oy * e, P = p => [X0 + p[0] * k, Y0 + p[1] * k], fin = k >= 3.2, moy = k >= 1.8, carr = o.carrure || 1, TR = K('#1b1430');
  const rp = rampe(o.teint || PEAUX[o.peau | 0] || o.peau, 'p'), rc1 = rampe(t.c1), rc2 = rampe(t.c2), rc3 = rampe(t.c3 || t.c2), rsh = rampe(t.short), rba = rampe(t.bas), rba2 = rampe(t.bas2 || t.bas), coul12 = [null, rc1, rc2];
  const mel = (a, b, q) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
  /** un tube : r(t) rayon en unités, c(t, lat, lumière, X, Y) couleur ; bouts ronds sauf si p0 / p1 */
  const tube = (a, b, r, c, q = {}) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1e-6, len = Math.sqrt(l2), R = (q.R || 4.2) * k, tr = q.net ? 0 : 1;
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0]) - R)), x1 = Math.min(BW - 1, Math.ceil(Math.max(a[0], b[0]) + R)), y1 = Math.min(BH - 1, Math.ceil(Math.max(a[1], b[1]) + R));
    for (let Y = Math.max(0, Math.floor(Math.min(a[1], b[1]) - R)); Y <= y1; Y++) for (let X = x0; X <= x1; X++) {
      const px = X + .5 - a[0], py = Y + .5 - a[1]; let u = (px * dx + py * dy) / l2; if (u < 0) { if (q.p0) continue; u = 0; } else if (u > 1) { if (q.p1) continue; u = 1; }
      const ex = px - u * dx, ey = py - u * dy, d2 = ex * ex + ey * ey, rr = r(u) * k; if (d2 >= (rr + tr) * (rr + tr)) continue; const i = Y * BW + X;
      if (d2 >= rr * rr) { if (D[i]) D[i] = melange(D[i], TR, .34); continue; }
      const nx = ex / rr, ny = ey / rr, z = c(u, (ex * dy - ey * dx) / (len * rr), nx * LX + ny * LY + Math.sqrt(1 - Math.min(1, nx * nx + ny * ny)) * LZ, X, Y); if (z) D[i] = z;
    }
  };
  const boule = (c, r, f, q) => tube(c, [c[0], c[1] + .01], () => r, f, { R: r, ...q });
  const hip = P(J.hip), cou = P(J.cou), vx = cou[0] - hip[0], vy = cou[1] - hip[1], vl = Math.hypot(vx, vy) || 1, v = [vx / vl, vy / vl], u = [-v[1], v[0]], LB = vl / k;
  const loc = (p, a, b) => [p[0] + (u[0] * a + v[0] * b) * k, p[1] + (u[1] * a + v[1] * b) * k];
  const ang = J.ang || 0, droit = Math.abs(u[1]) < .12 && !ang;

  /* ---- jambes ---- */
  const pied = (c, sg, g, p) => {
    const rch = rampe(t.pieds || '#20202c', 'm'), rs = rampe(t.semelle || (lumi(t.pieds || '#20202c') > .6 ? '#e0412f' : '#fffdf2')), acc = rampe(t.pieds2 || t.semelle || (lumi(t.pieds || '#20202c') > .55 ? '#20202c' : '#fffdf2'), 'm');
    const leve = J['p' + c][1] < -3.5, dx = p[0] - g[0], dy = p[1] - g[1], dl = Math.hypot(dx, dy) || 1, dn = [dx / dl, dy / dl], ch = [p[0] - dn[0] * 3 * k, p[1] - dn[1] * 3 * k];
    if (o.toge) { tube(ch, [p[0] + sg * .5 * k, p[1] - 1.3 * k], () => 1.45, (q, lat, l) => ton(rp, l)); tube([p[0] - sg * .2 * k, p[1] - 1.1 * k], [p[0] + sg * 1.2 * k, p[1] - .95 * k], () => 1.35, (q, lat, l) => (tri(q * 1.5 + .2) > .55 ? rampe(t.pieds)[l > .5 ? 2 : 1] : ton(rp, l)), { R: 2 }); return; }
    if (leve) { const f = [p[0] + dn[0] * 1.5 * k, p[1] + dn[1] * 1.5 * k]; tube(ch, f, q => 1.5 + .45 * q, (q, lat, l) => dos && q > .45 ? (moy && tri(q * 3.1 + .3) > .7 && Math.abs(Math.abs(lat) - .45) < .3 ? K('#f4f4f4') : rs[l > .4 ? 2 : 1]) : tonB(rch, l), { R: 2.4 }); return; }
    const b = [p[0] + sg * (dos ? .1 : .7) * k, p[1] - 1.5 * k], c0 = [p[0] - dn[0] * 2.7 * k, p[1] - dn[1] * 2.7 * k];
    tube(c0, b, q => (dos ? 1.5 : 1.46) + (dos ? .2 : .5) * q, (q, lat, l, X, Y) => { const y = (p[1] - Y) / k, x = (X + .5 - b[0]) / k * sg; if (y < -.1) return 0; if (y < .5) return rs[l > .1 ? 2 : 1]; if (y > 3.55) return tonB(acc, l - .1); if (dos) return y > .8 && y < 2.4 && Math.abs(x) < .5 ? tonB(acc, l) : tonB(rch, l); if (moy && y > 2 && Math.abs(x + .5) < .6 && tri(y * (fin ? 1.2 : .8) + .2) > .5) return acc[2]; if (moy && x > .5 && y > .85 && y < 1.5 + (x - .5) * .5) return tonB(acc, l); return tonB(rch, l + .05); }, { R: 2.6 });
  };
  const jambe = c => {
    const sg = c === 'G' ? -1 : 1, g = P(J['g' + c]), p = P(J['p' + c]), h = loc(hip, sg * OS.hanche * (carr * .5 + .5), .3), dx = p[0] - g[0], dy = p[1] - g[1], dl = Math.hypot(dx, dy) || 1, ch = [p[0] - dx / dl * 2 * k, p[1] - dy / dl * 2 * k], gr = Math.sqrt(carr);
    if (J.aGenoux) { tube([g[0] + sg * 1.4 * k, g[1] - 1.2 * k], [g[0] + sg * 2.4 * k, g[1] - .2 * k], () => 1.25, (q, lat, l) => tonB(rampe(t.pieds || '#20202c', 'm'), l), { R: 2 }); tube(h, g, q => (2.95 - .75 * q + .22 * Math.sin(Math.PI * q)) * gr, (q, lat, l) => q > .93 ? ton(rba2, l) : ton(rp, l + (q > .72 ? .1 : -.05)), { R: 3.4 }); return; }
    const mollet = q => (1.92 - .58 * q + (dos ? .55 : .38) * cloche(q - .3, .2)) * gr;
    tube(g, ch, mollet, (q, lat, l) => { if (o.toge) return ton(rp, l); if (q < .1) return ton(rp, l - .1); const r = t.bas2 && (q < .24 || (t.rayBas && tri(q * 3.4) > .62)) ? rba2 : rba; return ton(r, l + (q < .27 && q > .21 ? -.3 : 0) + (!dos && fin && Math.abs(lat + .1) < .16 && q > .3 && q < .8 ? .14 : 0)); }, { R: 2.8 });
    pied(c, sg, g, p);
    tube(h, g, q => (2.95 - .95 * q + .22 * Math.sin(Math.PI * q)) * gr, (q, lat, l) => ton(rp, l + (q > .86 && !dos ? .12 - Math.abs(lat) * .2 : 0) - (q < .72 ? .12 : 0)), { R: 3.4 });
  };
  const short = () => {
    const r2 = t.short2 && rampe(t.short2), C = ['G', 'D'];
    for (const c of C) { const sg = c === 'G' ? -1 : 1, g = P(J['g' + c]), h = loc(hip, sg * OS.hanche * (carr * .5 + .5), .9), f = mel(h, g, J.hip[1] > -14 ? .55 : .66);
      tube(h, f, q => (3.35 + .5 * q) * (carr * .6 + .4), (q, lat, l) => { const bord = lat * sg > .5 && lat * sg < .86; if (q > .9) return ton(t.ourlet ? rampe(t.ourlet) : r2 || rsh, l - (r2 || t.ourlet ? 0 : .22)); const pli = moy ? -.24 * cloche(lat * sg + .15 + q * .5, .13) + .1 * cloche(lat * sg - .1 + q * .5, .12) : 0; return ton(r2 && bord ? r2 : rsh, l + pli - (lat * sg < -.45 ? .16 : 0)); }, { p1: 1, R: 4.6 }); }
    tube(loc(hip, -1.6, 1), loc(hip, 1.6, 1), () => 3 * (carr * .6 + .4), (q, lat, l) => rsh[lat < -.5 || lat > .5 ? (Math.abs(q - .5) < .22 ? 1 : 2) : 2], { net: 1, R: 4 });
  };

  /* ---- buste ---- */
  const nomDos = dos && o.nom ? sansAccent(o.nom) : '', numero = o.num !== undefined && o.num !== null && !o.toge ? String(o.num) : '', plis = dos ? PLIS_D : PLIS_F, clairC1 = lumi(t.c1) > .55, cNum = K(t.num || (clairC1 ? ENCRE : '#fffdf2')), cNum2 = t.num2 && K(t.num2);
  const buste = () => {
    const hem = LB + (o.toge ? .6 : 1.25), wm = 8.6 * carr + (o.ventre || 0), pts = [loc(cou, -wm, 1), loc(cou, wm, 1), loc(cou, -wm, -hem - 1.2), loc(cou, wm, -hem - 1.2)], xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), ventre = o.ventre || 0;
    for (let Y = Math.max(0, Math.floor(Math.min(...ys))); Y <= Math.min(BH - 1, Math.max(...ys)); Y++) for (let X = Math.max(0, Math.floor(Math.min(...xs))); X <= Math.min(BW - 1, Math.max(...xs)); X++) {
      const px = X + .5 - cou[0], py = Y + .5 - cou[1], A = (px * u[0] + py * u[1]) / k, b = -(px * v[0] + py * v[1]) / k, a = Math.abs(A), w = profil(b / LB) * carr + ventre * cloche(b / LB - .74, .26);
      const haut = a < 2.2 ? -.15 : .02 + .34 * (a - 2.2) + (a > 5.4 ? (a - 5.4) ** 2 * .8 : 0); if (a > w || b < haut || b > hem + .28 * Math.sin(A * 1.25 + 1)) { if (a < w + 1 / k && b > haut && b < hem) { const i = Y * BW + X; if (D[i]) D[i] = melange(D[i], TR, .34); } continue; }
      const q = A / w, nl = Math.sign(q) * Math.abs(q) ** 1.7 * .96, nb = b < 3 ? -.42 * (1 - b / 3) : (b / LB - .5) * .16 + (ventre ? (b / LB - .62) * ventre * .5 * (1 - q * q) : 0), nx = u[0] * nl - v[0] * nb, ny = u[1] * nl - v[1] * nb; let l = nx * LX + ny * LY + Math.sqrt(Math.max(.02, 1 - nx * nx - ny * ny)) * LZ; const i = Y * BW + X;
      if (o.toge) { // un drapé : une épaule nue, de longs plis obliques
        const bord = A * .95 + b * .62; if (bord < -1.1 && b < 6.4) { D[i] = ton(rp, l + (b > 3.4 && b < 4 && a < 4.4 ? -.18 : 0)); continue; }
        const pl = tri((A * .9 + b * .62) * .32); D[i] = Math.abs(bord + .7) < .42 ? rampe(t.c2)[l > .5 ? 2 : 1] : ton(rampe(t.c1), l + (pl - .55) * .75); continue; }
      if (moy) for (const [x0, y0, x1, y1, la, f] of plis) { const dx = x1 - x0, dy = y1 - y0, z = borne01(((A - x0) * dx + (b - y0) * dy) / (dx * dx + dy * dy)), d = Math.hypot(A - x0 - z * dx, b - y0 - z * dy), g = f * (1 - Math.abs(z - .45) * .9); l += -g * cloche(d, la) + g * .55 * cloche(Math.hypot(A - x0 - z * dx, b - y0 - z * dy - 1), la); }
      if (dos) l -= .16 * cloche(A, .5) * (b > 3 ? 1 : 0); else if (b < 1.6 && a < 2.6) l -= .1;
      const col = t.col || 'rond'; let r;
      if (!dos) { const v0 = col === 'v' ? b - (2.9 - a * 1.35) : 1 - ((A / 2.25) ** 2 + (Math.max(0, b + .2) / 2) ** 2), dedans = col === 'v' ? v0 < 0 && a < 2.4 : v0 > 0; if (dedans) { D[i] = rp[a < 1.5 || b < .6 ? 1 : 1]; continue; } const bande = col === 'v' ? v0 < .85 && a < 2.9 : ((A / 2.95) ** 2 + (Math.max(0, b + .2) / 2.65) ** 2) < 1; if (bande) r = rc3; }
      else if (b < .95 && a < 2.75) r = rc3;
      if (!r) { const m = motif(t, A, b, X, Y, k); r = m === 9 && t.c4 ? rampe(t.c4) : m > 2 ? rampe(GEMMES[m - 3]) : coul12[m]; if (t.flanc && a > w - 1.15) r = rampe(t.flanc); if (b > hem - .62 && t.ourlet) r = rampe(t.ourlet); if (b > hem - .5) l -= .12; }
      D[i] = ton(r, l);
    }
    if (o.toge) return;
    if (!dos) { // l'écusson et le sponsor maison
      if (o.message) { const L = o.message, po = { ...CH35, ...AL, '?': ['110', '001', '010', '000', '010'], '!': ['1', '1', '1', '0', '1'] }, gr = L.every(m => largeurEn(m, L57P) <= 10.8 * k) && k >= 3.4, P_ = gr ? L57P : po, hl = gr ? 9 : 6; L.forEach((m, i) => { const c = loc(cou, 0, -7.6); ecrisFin(B, m, Math.round(c[0] - largeurEn(m, P_) / 2), Math.round(c[1] + (i - L.length / 2) * hl), 1, cNum, P_, 1); }); return; }
      const c = loc(cou, 3.35, -4.3), ce = t.ecusson || (clairC1 ? '#e0412f' : '#ffd23e'); if (t.ecusson !== false) { const R = fin ? 1.05 : .8; for (let Y = Math.floor(c[1] - 1.3 * k); Y <= c[1] + 1.4 * k; Y++) for (let X = Math.floor(c[0] - 1.2 * k); X <= c[0] + 1.2 * k; X++) { const a = (X + .5 - c[0]) / k, b = (Y + .5 - c[1]) / k; if (Math.abs(a) < R - Math.max(0, b) * .62 && b > -R && b < R * 1.25) { const i = Y * BW + X; if (D[i]) D[i] = fin && Math.hypot(a, b + .05) < .42 ? K('#fffdf2') : fin && Math.abs(Math.abs(a) - R + Math.max(0, b) * .62) < .22 ? K(plusSombre(ce, .4)) : K(ce); } } }
      if (fin && droit && t.sponsor !== false) { const m = 'LUCARNE', la = largeurEn(m, L57), c = loc(cou, 0, -7); if (la <= 9.4 * k) ecrisFin(B, m, Math.round(c[0] - la / 2), Math.round(c[1] - 3), 1, cNum, L57, 1); }
    }
  };
  /** le nom et le numéro dans le dos, par-dessus les manches */
  const flocage = () => {
    if (!dos || o.toge || !numero) return; const avecNom = nomDos && moy && droit, h = Math.max(8, Math.round(6.4 * k)), ech = h / 10, lg = Math.round(7 * ech), esp = Math.max(1, Math.round(1.1 * ech)), tot = numero.length * lg + (numero.length - 1) * esp, mid = loc(cou, 0, -(avecNom ? 8.5 : 7.6)), x0 = Math.round(mid[0] - tot / 2), y0 = Math.round(mid[1] - h / 2);
    const met = (dx, dy, c) => { [...numero].forEach((n, j) => { for (let y = 0; y < h; y++) for (let x = 0; x < lg; x++) if (CHM[n][Math.min(9, Math.floor((y + .5) / ech))][Math.min(6, Math.floor((x + .5) / lg * 7))] === '#') { const X = x0 + j * (lg + esp) + x + dx, Y = y0 + y + dy, i = Y * BW + X; if (X > 0 && Y > 0 && X < BW && Y < BH && D[i]) D[i] = c; } }); };
    if (cNum2) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) met(a, b, cNum2); met(0, 0, cNum);
    if (avecNom) { const gr = k >= 4.4 && largeurEn(nomDos, L57) <= 10.6 * k, po = gr ? L57 : { ...CH35, ...AL }, la = largeurEn(nomDos, po); if (la <= 11.4 * k) { const m = loc(cou, 0, -2.6); ecrisFin(B, nomDos, Math.round(m[0] - la / 2), Math.round(m[1] - (gr ? 3 : 2)), 1, cNum, po, 1); } }
  };
  const jupe = () => { // le bas de la toge
    const a = loc(hip, -5.4, 1.6), b = loc(hip, 5.4, 1.6), gG = P(J.gG), gD = P(J.gD), g1 = [gD[0] + 3 * k, gD[1] + 5.4 * k], g0 = [gG[0] - 3 * k, gG[1] + 5.4 * k], r = rampe(t.c1);
    B.poly([a, b, g1, g0].map(p => [p[0] / e, p[1] / e]), (x, y, X, Y) => { const h = (Y - a[1]) / (g0[1] - a[1]), x0 = a[0] + (g0[0] - a[0]) * h, x1 = b[0] + (g1[0] - b[0]) * h, q = (X - x0) / (x1 - x0) * 2 - 1, l = .62 - q * .42 + (tri(q * 2.4 + h * .35) - .55) * .7; return h > .93 || (t.robe && !dos && Math.abs(q - .36 + h * .2) < .07) ? rampe(t.c2)[l > .5 ? 2 : 1] : ton(r, l); });
  };

  /* ---- bras ---- */
  const man = rampe(t.manche || (t.m === 'moitie' || t.m === 'quartiers' ? t.c1 : t.m === 'raies' ? t.c2 : t.c1)), man2 = t.m === 'moitie' || t.m === 'quartiers' ? rampe(t.manche || t.c2) : man, rg = o.gants && rampe(o.gants, 'm');
  const main = (c, m, sg) => {
    const dx = m[0] - c[0], dy = m[1] - c[1], dl = Math.hypot(dx, dy) || 1, d = [dx / dl, dy / dl], n = [-d[1], d[0]], en = (a, b) => [m[0] + (d[0] * a + n[0] * b) * k, m[1] + (d[1] * a + n[1] * b) * k];
    if (rg) { const r2 = rampe(o.gants2 || '#20202c'); tube(en(-2.4, 0), en(-1.1, 0), () => 1.95, (q, lat, l) => ton(r2, l), { p0: 1, p1: 1, R: 2.6 }); tube(en(.1, 1.5 * sg), en(1.4, 2.5 * sg), () => .82, (q, lat, l) => tonB(rg, l), { R: 1.2 }); tube(en(-.7, 0), en(2, 0), q => 1.95 + .3 * q, (q, lat, l) => q > .5 && fin && Math.abs(tri(lat * 1.1 + .5) - 1) < .16 ? rg[1] : q < .32 && Math.abs(lat) < .7 ? ton(r2, l + .2) : tonB(rg, l), { R: 2.9 }); return; }
    if (J.trois && sg * J.trois > 0) { tube(en(-.4, 0), en(.6, 0), () => 1.25, (q, lat, l) => ton(rp, l), { R: 2 }); for (const i of [-1, 0, 1]) tube(en(.5, i * .8), en(2.7 - Math.abs(i) * .25, i * 1.15), () => .42, (q, lat, l) => ton(rp, l + .08), { R: 1 }); return; }
    if (J.el && (J.el === 2 || J.el * sg > 0)) { tube(en(-.4, 0), en(.6, 0), () => 1.2, (q, lat, l) => ton(rp, l), { R: 2 }); tube(en(.4, -.3 * sg), en(2.8, -.3 * sg), () => .46, (q, lat, l) => ton(rp, l + .1), { R: 1 }); const pc = J.pouce || 1; tube(en(.1, .6 * sg * pc), en(.3, 2.5 * sg * pc), () => .46, (q, lat, l) => ton(rp, l + .05), { R: 1 }); return; }
    if (J.doigt && (J.doigt === 2 || J.doigt * sg > 0)) { tube(en(-.4, 0), en(.6, 0), () => 1.2, (q, lat, l) => ton(rp, l), { R: 2 }); tube(en(.4, 0), en(2.7, .1), () => .5, (q, lat, l) => ton(rp, l + .1), { R: 1 }); return; }
    tube(en(-.1, .7 * sg), en(1, 1.5 * sg), () => .56, (q, lat, l) => ton(rp, l), { R: 1 });
    tube(en(-.6, 0), en(1.5, 0), q => 1.2 + .22 * Math.sin(Math.PI * q), (q, lat, l) => ton(rp, l + (fin && q > .55 && Math.abs(tri(lat * 1.4) - .5) < .1 ? -.35 : 0)), { R: 2 });
    if (J.micro && sg > 0) { tube(en(.2, 1.4), en(.6, -2.4), () => .5, (q, lat, l) => rampe('#2a2f3d', 'm')[l > .5 ? 3 : 1], { R: 1 }); boule(en(.7, -3.1), 1.15, (q, lat, l) => tonB(rampe('#aab4c2', 'm'), l), {}); }
  };
  const bras = (c, quoi) => { // quoi : 1 le haut (manche), 2 l'avant-bras et la main, 3 tout
    const sg = c === 'G' ? -1 : 1, ep = loc(cou, sg * OS.epaule * carr, -OS.bas), cd = P(J['c' + c]), m = P(J['m' + c]), r = sg < 0 ? man : man2, gr = Math.sqrt(carr), nu = o.toge, long = t.long && !nu;
    if (quoi & 2) {
      main(cd, m, sg); const d = Math.hypot(m[0] - cd[0], m[1] - cd[1]) || 1, po = [m[0] - (m[0] - cd[0]) / d * .6 * k, m[1] - (m[1] - cd[1]) / d * .6 * k];
      tube(cd, po, q => (1.72 - .62 * q + .28 * cloche(q - .25, .22)) * gr * (long ? 1.14 : 1), (q, lat, l) => long ? ton(q > .84 ? rc3 : r, l + (tri(q * 3.2 + lat * .3) - .5) * .22) : o.bracelet && q > .8 ? K(o.bracelet) : ton(rp, l), { R: 2.6 });
      if (!long) tube(mel(ep, cd, .5), cd, q => (1.9 - .2 * q) * gr, (q, lat, l) => ton(rp, l - (q < .3 ? .2 : 0)), { R: 2.4 });
    }
    if (quoi & 1) {
      if (nu) { tube(ep, cd, q => (2.25 - .5 * q) * gr, (q, lat, l) => (sg > 0 && q < .62) ? ton(rampe(t.c1), l + (tri(q * 2.6 + lat * .5) - .5) * .4) : ton(rp, l), { R: 3 }); return; }
      const f = long ? cd : mel(ep, cd, .68);
      tube(ep, f, q => (long ? 2.7 - .65 * q : 2.62 + .2 * q) * gr, (q, lat, l) => { if (o.brassard && sg < 0 && q > .42 && q < .78) return q < .48 || q > .72 ? K('#fffdf2') : ton(rampe(o.brassard), l); if (t.tiraz && q > .36 && q < .54) return tonB(rampe(t.tiraz, 'm'), l + (tri(lat * 2.2 + .3) - .5) * .5); const pli = moy ? -.2 * cloche(q - .55 - lat * .22, .1) + .1 * cloche(q - .7 - lat * .22, .1) : 0; return ton(!long && q > .82 ? rc3 : r, l + pli); }, { p1: !long, R: 3.6 });
    }
  };

  /* ---- tête ---- */
  const cen = P(J.tete), q0 = o.coiffe || {}, style = COUPE[q0.s] ? q0.s : 'court', cch = q0.c || '#23191a', accs = (o.accs || []).filter(a => a && ACC[a.id]);
  const T = { d: dos, rp, rc: rampe(cch, 'c'), coupe: COUPE[style], long: style === 'long' || style === 'locks', hum: o.humeur, tour: o.tour || 0, yeux: o.yeux || '', barbe: o.barbe, accs, coiffant: accs.some(a => ['casquette', 'envers', 'bonnet', 'turban', 'viking', 'bob', 'bain', 'cheche', 'savant', 'capotain', 'chapka', 'hautforme', 'paille'].includes(a.id)), ca: Math.cos(ang), sa: Math.sin(ang), k, lien: o.lien || '#e0412f', iris: o.iris || (lumi(cch) > .5 ? '#3b6a8f' : '#3a2218'), sourcil: ['rase', 'aucun', 'couronne'].includes(style) && !o.barbe ? melange(rp[0], NOIR, .35) : lumi(cch) > .7 ? melange(cch, rp[0], .45) : rampe(['ciel', 'rouge'].some(n => CHEVEUX[n] === cch) || q0.fantaisie ? '#3a2a24' : cch, 'c')[1] };
  const cou_ = () => tube(loc(cou, 0, -.9), mel(cou, cen, .72), () => 1.98 * Math.sqrt(carr), (q, lat, l) => ton(rp, l - (q > .3 ? .34 : .12)), { R: 2.6, net: 1 });
  const tete = () => {
    const cx = Math.round(cen[0] * 2) / 2, cy = Math.round(cen[1] * 2) / 2, kt = k * TETE, R = 10.6 * kt, ca = Math.cos(-ang), sa = Math.sin(-ang), sil = new Map();
    for (let Y = Math.max(0, Math.floor(cy - R)); Y <= Math.min(BH - 1, cy + R); Y++) for (let X = Math.max(0, Math.floor(cx - R)); X <= Math.min(BW - 1, cx + R); X++) { const px = (X + .5 - cx) / kt, py = (Y + .5 - cy) / kt, c = couleurTete(px * ca - py * sa, px * sa + py * ca, X, Y, T); if (c) sil.set(Y * BW + X, c); }
    for (const i of sil.keys()) for (const j of [i - 1, i + 1, i - BW, i + BW]) if (!sil.has(j) && D[j]) D[j] = melange(D[j], TR, .42); // un trait autour de la tête
    for (const [i, c] of sil) D[i] = c;
    if (o.barbeLongue) { const b = rampe(o.barbe.c, 'c'), z = (x, y) => [cx + (x * Math.cos(ang) - y * Math.sin(ang)) * k, cy + (x * Math.sin(ang) + y * Math.cos(ang)) * k]; tube(z(0, 4.2), z(.3, o.barbeLongue === 2 ? 10.4 : 8.4), q => 2.75 - 1.75 * q * q, (q, lat, l) => tonB(b, l + (tri(lat * 1.5 + q * 1.1) - .5) * .42), { R: 3.2 }); }
  };

  /* ---- on assemble, du fond vers l'avant ---- */
  if (J.jambeDerriere) { jambe('D'); jambe('G'); } else { jambe('G'); jambe('D'); }
  if (o.toge || t.robe) jupe(); else short();
  const derriere = dos && !J.mainsDevant && Math.abs(J.mG[0] - J.hip[0]) < 8 && J.mG[1] > J.cou[1] - 1; // vu de dos, les mains sur les hanches passent derrière
  if (derriere) { bras('G', 2); bras('D', 2); }
  cou_(); buste();
  if (J.mainsDevant) { bras('G', 1); bras('D', 1); if (J.mG[1] > J.cou[1]) bras('G', 2); flocage(); tete(); if (J.mG[1] <= J.cou[1]) bras('G', 2); bras('D', 2); if (o.toge) bras('D', 1); }
  else if (derriere) { bras('G', 1); bras('D', 1); flocage(); tete(); }
  else { bras('G', 3); bras('D', 3); flocage(); tete(); }
  if (J.coeur) { const c = [(P(J.mG)[0] + P(J.mD)[0]) / 2, P(J.mG)[1] - 1.1 * k]; for (let Y = Math.floor(c[1] - 2.4 * k); Y < c[1] + 2.4 * k; Y++) for (let X = Math.floor(c[0] - 2.4 * k); X < c[0] + 2.4 * k; X++) { const x = (X + .5 - c[0]) / k / 1.5, y = -(Y + .5 - c[1]) / k / 1.5; if ((x * x + y * y - 1) ** 3 - x * x * y * y * y < 0) D[Y * BW + X] = K(x < -.2 && y > .2 ? '#ff8a7a' : '#e0412f'); } }
  B.contour(o.contour || '#161226', o.trait || 1);
  return { b: B, ox, oy };
}

/* ---------- les gardiens ---------- */
const GARDIENS = {
  gege: { nom: 'Tonton Gégé', s: 1, peau: 0, ventre: 1.9, carrure: 1.02, coiffe: { s: 'court', c: '#8d8579' }, accs: [{ id: 'casquette', c: '#d8352f' }], barbe: { t: 'moustache', c: '#7c7468' }, gants: '#f0ede0', gants2: '#d8352f', tenue: { c1: '#7a2f45', c2: '#f4efe0', m: 'bande', short: '#8b94a0', bas: '#8b94a0', bas2: '#8b94a0', pieds: '#f4efe0', long: 1, ecusson: '#f4efe0', sponsor: false } },
  bastos: { nom: 'Bastos', s: 1, peau: 2, coiffe: { s: 'boucles', c: '#23191a' }, gants: '#fffdf2', gants2: '#20202c', barbe: { t: 'ombre', c: '#23191a' }, tenue: { c1: '#f2d024', c2: '#20202c', m: 'chevron', short: '#20202c', bas: '#f2d024', bas2: '#20202c', pieds: '#d8352f', long: 1, ecusson: '#20202c' } },
  igor: { nom: 'Igor le Grand', s: 1.09, peau: 1, humeur: 'mechant', coiffe: { s: 'rase', c: '#4a2c1c' }, barbe: { t: 'ombre', c: '#4a2c1c' }, gants: '#d8352f', gants2: '#fffdf2', tenue: { c1: '#24242e', c2: '#d8352f', m: 'fines', short: '#24242e', bas: '#24242e', bas2: '#d8352f', pieds: '#fffdf2', long: 1, manche: '#24242e', ecusson: '#fffdf2' } },
  mur: { nom: 'Le Mur', s: 1.13, peau: 3, carrure: 1.16, humeur: 'mechant', coiffe: { s: 'crete', c: '#e8672a' }, barbe: { t: 'pleine', c: '#8f3a16' }, gants: '#fffdf2', gants2: '#3a3f4c', tenue: { c1: '#b5482f', c2: '#e8d3b4', m: 'briques', short: '#3a3f4c', bas: '#b5482f', bas2: '#e8d3b4', pieds: '#20202c', long: 1, manche: '#b5482f', ecusson: '#ffd23e' } },
  euclide: { nom: 'Euclide', s: 1.04, peau: 1, coiffe: { s: 'couronne', c: '#ece6d6' }, accs: [{ id: 'lauriers' }], barbe: { t: 'pleine', c: '#f4efe2' }, barbeLongue: 1, gants: '#e0a43a', gants2: '#8a5a34', toge: 1, tenue: { c1: '#f7f1de', c2: '#e0a43a', short: '#f7f1de', bas: '#e6b48a', pieds: '#8a5a34' } },
  pythagore: { nom: 'Pythagore', s: 1.08, peau: 1, carrure: 1.05, humeur: 'mechant', coiffe: { s: 'mulet', c: '#5a4a40' }, accs: [{ id: 'turban', c: '#fbf6e6' }], barbe: { t: 'pleine', c: '#5f4d42' }, barbeLongue: 2, gants: '#7a3fa0', gants2: '#e0a43a', toge: 1, tenue: { c1: '#f3ecd6', c2: '#7a3fa0', short: '#f3ecd6', bas: '#e6b48a', pieds: '#6b4423' } },
  viete: { nom: 'François Viète', s: 1.07, peau: 0, carrure: 1.02, humeur: 'fier', coiffe: { s: 'court', c: '#6b5a4c' }, accs: [{ id: 'fraise', c: '#fbfbf4' }], barbe: { t: 'bouc', c: '#6b5a4c' }, gants: '#fbfbf4', gants2: '#d9b45a', tenue: { c1: '#2b2436', c2: '#d9b45a', m: 'pourpoint', short: '#4a1f3c', bas: '#e9e2d2', bas2: '#e9e2d2', pieds: '#2b2436', long: 1, manche: '#2b2436', ecusson: false, sponsor: false, c3: '#fbfbf4' } },
  khwarizmi: { nom: 'Al-Khwarizmi', s: 1.08, peau: 2, carrure: 1.04, humeur: 'fier', coiffe: { s: 'aucun', c: '#cfc9bd' }, accs: [{ id: 'savant', c: '#fbf6e8', c2: '#1f5f8a' }], barbe: { t: 'pleine', c: '#d6d0c4' }, barbeLongue: 1, gants: '#f2c14e', gants2: '#1f5f8a', tenue: { c1: '#1c6f7c', c2: '#f2c14e', m: 'caftan', robe: 1, tiraz: '#f2c14e', short: '#1c6f7c', bas: '#f1e4c4', bas2: '#f1e4c4', pieds: '#8a4f2c', long: 1, manche: '#1c6f7c', c3: '#f2c14e', ecusson: false, sponsor: false, col: 'v' } },
  harriot: { nom: 'Thomas Harriot', s: 1.09, peau: 0, carrure: 1.02, humeur: 'fier', coiffe: { s: 'court', c: '#8a4a24' }, accs: [{ id: 'colrabat', c: '#fbfbf4' }, { id: 'capotain', c: '#2a2a3c', c2: '#7a2f3a' }], barbe: { t: 'bouc', c: '#8a4a24' }, gants: '#e9e0cc', gants2: '#f2c14e', tenue: { c1: '#25305c', c2: '#d9deff', m: 'lune', short: '#3a2438', bas: '#d9d2c4', bas2: '#d9d2c4', pieds: '#3a2a2c', long: 1, manche: '#25305c', c3: '#d9deff', ecusson: false, sponsor: false } },
  chasles: { nom: 'Michel Chasles', s: 1.08, peau: 0, carrure: 1.02, humeur: 'fier', coiffe: { s: 'court', c: '#b9b4ac' }, accs: [{ id: 'noeudcol', c: '#fbfbf4', c2: '#20202c' }, { id: 'hautforme', c: '#2a2a38', c2: '#4a5aa8' }], barbe: { t: 'collier', c: '#c4bfb6' }, gants: '#f4efe0', gants2: '#4a5aa8', tenue: { c1: '#2c2c40', c2: '#f4efe0', c4: '#8a6a3c', m: 'redingote', short: '#5a5668', bas: '#f4efe0', bas2: '#f4efe0', pieds: '#20202c', long: 1, manche: '#2c2c40', c3: '#4a5aa8', ecusson: false, sponsor: false } },
  descartes: { nom: 'René Descartes', s: 1.08, peau: 0, carrure: 1.02, humeur: 'fier', coiffe: { s: 'long', c: '#2c211d' }, accs: [{ id: 'colrabat', c: '#fbfbf4' }], barbe: { t: 'bouc', c: '#2c211d' }, gants: '#f4efe0', gants2: '#1f7f6c', tenue: { c1: '#20202a', c2: '#c9c2b0', m: 'pourpoint', short: '#20202a', bas: '#e9e2d2', bas2: '#e9e2d2', pieds: '#20202a', long: 1, manche: '#20202a', c3: '#1f7f6c', ecusson: false, sponsor: false } },
  ombre: { nom: 'L’Ombre', s: 1.04, teint: '#2c2650', carrure: 1.05, humeur: 'mechant', iris: '#b06af0', coiffe: { s: 'aucun', c: '#2c2650' }, gants: '#3a3168', gants2: '#2c2650', tenue: { c1: '#231e42', c2: '#3a3168', m: 'uni', short: '#1e1a38', bas: '#231e42', bas2: '#3a3168', pieds: '#1a1630', long: 1, manche: '#231e42', ecusson: false, sponsor: false } },
  archimede: { nom: 'Archimède', s: 1.07, peau: 2, carrure: 1.03, coiffe: { s: 'boucles', c: '#b4aea2' }, barbe: { t: 'pleine', c: '#cbc5b6' }, barbeLongue: 1, gants: '#1f9a9a', gants2: '#e0a43a', toge: 1, tenue: { c1: '#eef4f2', c2: '#1f9a9a', short: '#eef4f2', bas: '#c98f62', pieds: '#6b4423' } }
};
/* ---------- les personnages de l'histoire ---------- */
/** Nox ne montre ni sa peau ni ses cheveux : la crête fait partie du déguisement */
const NOX = { nom: 'NOX', num: 10, teint: '#1c1a2a', carrure: 1, coiffe: { s: 'crete', c: '#b06af0', fantaisie: 1 }, accs: [{ id: 'noxm', c: '#2b2740', c2: '#b06af0' }], gants: '#2b2740', gants2: '#7a3fa0', tenue: { c1: '#1d1d2b', c2: '#7a3fa0', m: 'eclair', short: '#14141f', bas: '#1d1d2b', bas2: '#7a3fa0', pieds: '#b06af0', c3: '#7a3fa0', manche: '#14141f', num: '#e6d0ff', long: 1, ecusson: false, sponsor: false } };
const SELECTIONNEUR = { nom: 'Le Sélectionneur', s: 1.12, teint: '#d9cfc6', carrure: .98, coiffe: { s: 'court', c: '#9aa0aa' }, accs: [{ id: 'feutre', c: '#4a5262', c2: '#1a1c24' }, { id: 'soleil', c: '#14161e' }], tenue: { c1: '#4a5262', c2: '#23272f', m: 'uni', robe: 1, short: '#4a5262', bas: '#23272f', bas2: '#23272f', pieds: '#14161e', pieds2: '#23272f', semelle: '#0e1016', long: 1, manche: '#4a5262', c3: '#23272f', col: 'v', ecusson: false, sponsor: false } };
(window.LV = window.LV || []).push(12);
