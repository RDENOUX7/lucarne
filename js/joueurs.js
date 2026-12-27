/* LUCARNE : personnages articulés, dessinés pixel par pixel */
'use strict';

const ENCRE = '#1a2233';
const PEAUX = ['#f3cfac', '#e6b48a', '#c98f62', '#a56c43', '#7d4d2e', '#56341f'];
const CHEVEUX = { noir: '#23191a', brun: '#4a2c1c', chatain: '#7a4a28', blond: '#d9a441', roux: '#b5531f', platine: '#efe6cf', ciel: '#4fb3e8', rouge: '#d8352f' };
const COIFFES = ['degrade', 'court', 'boucles', 'afro', 'tresses', 'crete', 'long', 'rase'];

/* ---------- la tête : fonction de coordonnées locales, donc tournable à tout angle ---------- */
function couleurTete(u, v, o) {
  const { peau, ombre, ch, chs, style, dos, barbe, barbeS, moustache, casquette, lauriers, humeur } = o;
  const vis = (u / 4.7) ** 2 + (v / 5.7) ** 2 <= 1 && !(v > 3.4 && Math.abs(u) > 3.6);
  const oreille = Math.abs(Math.abs(u) - 4.9) < 1 && v > -1.2 && v < 1.6;
  const strie = (x, p) => ((Math.floor(x + 40) % p) + p) % p === 0;
  let c = 0;
  if (casquette) {
    if (!dos && v > -3.4 && v < -1.9 && Math.abs(u) < 5.7) return plusSombre(casquette, .35);
    if ((u / 5.2) ** 2 + ((v + 1.6) / 5.2) ** 2 <= 1 && v <= -1.9) return u > 2.6 ? plusSombre(casquette, .2) : K(casquette);
  }
  // masse de cheveux
  let hair = false, ton = ch;
  switch (style) {
    case 'degrade':
      hair = ((u / 4.9) ** 2 + ((v + 4.1) / 3) ** 2 <= 1 && v < -2.3 + (dos ? 1.6 : 0)) || (vis && v < -3);
      if (!hair && vis && v < (dos ? 1.8 : -.2) && (dos || Math.abs(u) > 3.5)) { hair = true; ton = melange(peau, ch, v < -1.4 ? .62 : .38); }
      break;
    case 'court':
      hair = ((u / 5.2) ** 2 + ((v + 1) / 5.6) ** 2 <= 1) && (dos ? v < 2.4 : (v < -2.5 + .35 * Math.sin(u * 1.7) || (Math.abs(u) > 3.7 && v < .3)));
      break;
    case 'boucles': {
      for (const [a, b, r] of [[-3.7, -3.6, 2.2], [-1.4, -5.3, 2.4], [1.5, -5.4, 2.4], [3.8, -3.6, 2.2], [0, -3.7, 2.4], [-4.5, -1.6, 1.4], [4.5, -1.6, 1.4]]) if ((u - a) ** 2 + (v - b) ** 2 <= r * r) hair = true;
      if (dos && vis && v < 1.8) hair = true;
      if (hair && ((Math.floor(u * 1.1 + 40) + Math.floor(v * 1.1 + 40)) % 3 === 0)) ton = chs;
      if (!dos && v > -1.9 && Math.abs(u) < 3.9) hair = false;
      break; }
    case 'afro':
      hair = (u / 7.2) ** 2 + ((v + 2.6) / 6.6) ** 2 <= 1 && (dos ? v < 3 : !(v > -2.5 && Math.abs(u) < 4.1));
      if (hair && ((Math.floor(u + 40) * 7 + Math.floor(v + 40) * 5) % 11 === 0)) ton = chs;
      break;
    case 'tresses':
      hair = ((u / 5.1) ** 2 + ((v + .9) / 5.7) ** 2 <= 1) && (dos ? v < 3 : v < -2.3);
      if (hair && strie(u, 2)) ton = chs;
      for (const a of dos ? [-4.4, -2.2, 0, 2.2, 4.4] : [-4.9, 4.9]) if (Math.abs(u - a) < .8 && v > -2.4 && v < (dos ? 6.6 : 5.6)) { hair = true; ton = Math.floor(v + 40) % 2 ? ch : chs; if (v > (dos ? 5.6 : 4.6)) ton = '#f6c945'; }
      break;
    case 'crete':
      hair = Math.abs(u) < 1.7 && v < (dos ? 3 : -2.4) && v > -8.2 + Math.abs(u) * .5;
      if (!hair && vis && v < (dos ? 1.8 : -.4) && (dos || v < -2.6 || Math.abs(u) > 3.6)) { hair = true; ton = melange(peau, ch, .33); }
      break;
    case 'long':
      hair = ((u / 5.6) ** 2 + ((v + 1) / 6) ** 2 <= 1 && (dos || v < -2.4 + Math.abs(u) * .3)) || (Math.abs(u) > 3.6 && Math.abs(u) < 5.9 && v > -2 && v < 6) || (dos && Math.abs(u) < 5.6 && v > -2 && v < 6.6);
      if (hair && strie(u, 3)) ton = chs;
      break;
    case 'rase':
      if (vis && v < (dos ? 2 : -2.6)) { hair = true; ton = melange(peau, ch, .3); }
      break;
    case 'couronne': // crâne dégarni, cheveux sur les côtés
      hair = (Math.abs(u) > 3.4 && Math.abs(u) < 6 && v > -3.4 && v < 2.6 && (u / 6) ** 2 + ((v + .4) / 4.4) ** 2 <= 1);
      if (dos && vis && v > -2.6 && v < 3) hair = true;
      break;
    case 'aucun': break;
  }
  if (lauriers && v > -4.4 && v < -2.1 && Math.abs(u) < 5.4) return (Math.floor(u + 40) + Math.floor(v + 40)) % 2 ? K('#5fae4a') : K('#2f7a3a');
  if (hair) {
    if (ton === ch) { const clair = lumi(ch) < .2; if (clair ? ((u + 1.8) ** 2 / 3.2 + (v + 5) ** 2 / 1.3 <= 1) : (u > 2.7 || (dos && v > 1))) return K(chs); }
    return K(ton);
  }
  if (oreille && style !== 'long') return K(u > 0 ? ombre : peau);
  if (!vis) return 0;
  if (dos) return v > 2 ? K(ombre) : K(peau);
  // visage
  if (barbe && v > 1.3 && !(v > 2.5 && v < 3.4 && Math.abs(u) < 1.3)) return K(u > 1.6 ? barbeS : barbe);
  if (moustache && v > 1.7 && v < 2.9 && Math.abs(u) < 2.9) return K(moustache);
  const ex = Math.abs(Math.abs(u) - 2);
  if (ex < .62 && v > -.7 && v < 1.0) return K('#20202c');
  if (humeur === 'mechant') { if (Math.abs(u) > .8 && Math.abs(u) < 3.4 && Math.abs(v + 1.9 - (Math.abs(u) - 2) * -.55) < .6) return K('#20202c'); }
  else if (ex < 1.15 && v > -2.1 && v < -1.35) return K(style === 'rase' || style === 'aucun' ? melange(peau, '#20202c', .6) : chs);
  if (humeur === 'content' ? (v > 2.4 && v < 3.6 && Math.abs(u) < 1.9) : (v > 2.7 && v < 3.5 && Math.abs(u) < 1.5)) return K(humeur === 'content' && v < 3.1 ? '#fffdf2' : melange(peau, '#6b1f1f', .55));
  if (u > 2.7 || v > 4.2) return K(ombre);
  return K(peau);
}

/* ---------- motifs de maillot ---------- */
function motif(t, a, b, x, y) { // a : gauche-droite, b : du col vers le bas, en unités
  const { c1, c2, m } = t, f = Math.floor;
  switch (m) {
    case 'raies': return f((a + 21.1) / 2.2) % 2 ? c1 : c2;
    case 'fines': return f((a + 20.5)) % 3 ? c1 : c2;
    case 'cerceaux': return f((b + 20) / 3) % 2 ? c1 : c2;
    case 'moitie': return a < 0 ? c1 : c2;
    case 'quartiers': return (a < 0) === (b < 7) ? c1 : c2;
    case 'echarpe': return Math.abs(a * 1.1 + 6.6 - b) < 2.1 ? c2 : c1;
    case 'damier': return (f((a + 21) / 2.8) + f((b + 20) / 2.8)) % 2 ? c1 : c2;
    case 'bande': return b > 4 && b < 7.6 ? c2 : c1;
    case 'chevron': return Math.abs(b - 7.4 + Math.abs(a) * .8) < 1.5 ? c2 : c1;
    case 'centre': return Math.abs(a) < 1.7 ? c2 : c1;
    case 'fondu': return (b / 15) * 16 > BAYER[((y & 3) * 4) + (x & 3)] + .5 ? c2 : c1;
    case 'eclats': return ((f((a + 20) / 2) * 5 + f((b + 20) / 2) * 3) % 7 < 2) ? c2 : c1;
    case 'briques': { const r = f((b + 40) / 2.6), dec = r % 2 ? 0 : 2.6; return (((b + 40) % 2.6) < .75 || (((a + 40 + dec) % 5.2) < .8)) ? c2 : c1; }
    default: return c1;
  }
}

/* ---------- postures (en unités, origine au sol entre les pieds) ---------- */
const POSES = {
  garde: { hip: [0, -20], cou: [0, -34], tete: [0, -41], gG: [-6, -11], pG: [-7.5, 0], gD: [6, -11], pD: [7.5, 0], cG: [-11, -27], mG: [-15.5, -32], cD: [11, -27], mD: [15.5, -32] },
  garde2: { hip: [0, -18.6], cou: [0, -32.4], tete: [0, -39.2], gG: [-7.4, -10.6], pG: [-8, 0], gD: [7.4, -10.6], pD: [8, 0], cG: [-11.6, -25.4], mG: [-16.6, -29.4], cD: [11.6, -25.4], mD: [16.6, -29.4] },
  etire: { hip: [0, -21], cou: [0, -36], tete: [0, -42.4], gG: [-3.6, -11], pG: [-6, -1], gD: [4.6, -13.4], pD: [8.6, -5.4], cG: [-6.4, -44], mG: [-4.6, -53.6], cD: [6.4, -44], mD: [4.6, -53.6] },
  debout: { hip: [0, -21], cou: [0, -35.6], tete: [0, -42.4], gG: [-3.4, -11], pG: [-3.9, 0], gD: [3.4, -11], pD: [3.9, 0], cG: [-8.4, -28.4], mG: [-8.6, -20.6], cD: [8.4, -28.4], mD: [8.6, -20.6] },
  hanches: { hip: [0, -21], cou: [0, -35.6], tete: [0, -42.4], gG: [-3.9, -11], pG: [-5.4, 0], gD: [3.9, -11], pD: [5.4, 0], cG: [-11.6, -28.4], mG: [-5.4, -22.4], cD: [11.6, -28.4], mD: [5.4, -22.4] },
  course1: { hip: [0, -21.4], cou: [-.6, -35.8], tete: [-.8, -42.6], gG: [-3.4, -11.4], pG: [-3.6, 0], gD: [3.8, -14.6], pD: [4.2, -10], cG: [-9.4, -29.6], mG: [-10.6, -23.4], cD: [9, -29], mD: [11.6, -34.4] },
  course2: { hip: [0, -20.4], cou: [.6, -34.8], tete: [.8, -41.6], gG: [-3.8, -14], pG: [-4.2, -9.6], gD: [3.4, -11], pD: [3.6, 0], cG: [-9, -28], mG: [-11.6, -33.4], cD: [9.4, -28.6], mD: [10.6, -22.4] },
  arme: { hip: [-1, -20.6], cou: [-4.4, -34.6], tete: [-5.6, -41.2], gG: [-3.6, -10.6], pG: [-4.6, 0], gD: [4.6, -13.4], pD: [10.4, -11.4], cG: [-13, -33.4], mG: [-19.4, -36.6], cD: [4.4, -27.4], mD: [9.6, -21.6] },
  frappe: { hip: [-1, -21], cou: [-4.8, -35], tete: [-6.2, -41.6], gG: [-3.6, -10.8], pG: [-4.6, 0], gD: [2.8, -14.4], pD: [2.4, -4.6], cG: [-13.4, -31.6], mG: [-19.6, -30.6], cD: [3.4, -28], mD: [8.4, -24] },
  suivi: { hip: [-.6, -21.6], cou: [-3.8, -35.8], tete: [-5, -42.4], gG: [-3.4, -11], pG: [-4.4, 0], gD: [3.6, -19.4], pD: [4.4, -25.4], cG: [-12.6, -34.6], mG: [-18, -39.6], cD: [5, -29], mD: [9.4, -25], jambeDerriere: 1 },
  joie: { hip: [0, -22], cou: [0, -36.6], tete: [0, -43.4], gG: [-3.8, -12], pG: [-4.6, -1], gD: [4.4, -14], pD: [4.8, -5], cG: [-10.4, -42.6], mG: [-13.6, -52], cD: [10.4, -42.6], mD: [13.6, -52] },
  joie2: { hip: [0, -20.4], cou: [0, -35], tete: [0, -41.8], gG: [-4.6, -10.8], pG: [-5.6, 0], gD: [4.6, -10.8], pD: [5.6, 0], cG: [-11.4, -40], mG: [-15.6, -48.4], cD: [11.4, -40], mD: [15.6, -48.4] },
  poing: { hip: [0, -21], cou: [0, -35.6], tete: [0, -42.4], gG: [-4.2, -11], pG: [-5.8, 0], gD: [4.2, -11], pD: [5.8, 0], cG: [-9, -29], mG: [-6.4, -23], cD: [10.6, -36], mD: [11.4, -46] },
  decu: { hip: [0, -20.6], cou: [0, -34.6], tete: [0, -40], gG: [-3.4, -10.8], pG: [-3.9, 0], gD: [3.4, -10.8], pD: [3.9, 0], cG: [-9.6, -40.6], mG: [-3.4, -45], cD: [9.6, -40.6], mD: [3.4, -45] },
  genoux: { hip: [0, -11], cou: [0, -25], tete: [0, -31], gG: [-5.6, -4], pG: [-3.4, 0], gD: [5.6, -4], pD: [3.4, 0], cG: [-8.6, -17.4], mG: [-8, -8.6], cD: [8.6, -17.4], mD: [8, -8.6] },
  bras: { hip: [0, -21], cou: [0, -35.6], tete: [0, -42.4], gG: [-3.9, -11], pG: [-5, 0], gD: [3.9, -11], pD: [5, 0], cG: [-7.6, -28], mG: [2.4, -29.4], cD: [7.6, -27], mD: [-2.4, -28] }
};
const melangePose = (A, B, t) => { const r = {}; for (const k in A) r[k] = Array.isArray(A[k]) ? A[k].map((v, i) => v + (B[k][i] - v) * t) : (t < .5 ? A[k] : B[k]); return r; };
/** fait tourner une posture autour du bassin */
function tournePose(A, ang, dx = 0, dy = 0) {
  const [hx, hy] = A.hip, c = Math.cos(ang), s = Math.sin(ang), r = {};
  for (const k in A) r[k] = Array.isArray(A[k]) ? [hx + (A[k][0] - hx) * c - (A[k][1] - hy) * s + dx, hy + (A[k][0] - hx) * s + (A[k][1] - hy) * c + dy] : A[k];
  r.ang = ang; return r;
}

/* ---------- dessin complet ---------- */
function figure(o) {
  const s = o.s || 1, J = o.pose, dos = !!o.dos, t = o.tenue, W = Math.ceil((o.large || 76) * s), H = Math.ceil((o.haut || 66) * s);
  const B = new Buf(W, H), ox = W >> 1, oy = H - Math.ceil(5 * s), P = p => [ox + p[0] * s, oy + p[1] * s];
  const peau = PEAUX[o.peau | 0] || o.peau, ombre = melange(peau, '#5a2016', .26);
  const cs = c => plusSombre(c, .24);
  const T = o.toge ? null : t;
  const membre = (a, b, r0, r1, c, som) => { const [x0, y0] = a, [x1, y1] = b; B.cap(x0, y0, x1, y1, r0 * s, r1 * s, som || cs(c)); B.cap(x0 - .45 * s, y0 - .3 * s, x1 - .45 * s, y1 - .3 * s, Math.max(.7, r0 * s - .55 * s), Math.max(.7, r1 * s - .55 * s), c); };
  const L = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const hip = P(J.hip), cou = P(J.cou), vx = (cou[0] - hip[0]), vy = (cou[1] - hip[1]), vl = Math.hypot(vx, vy) || 1, v = [vx / vl, vy / vl], u = [-v[1], v[0]]; // u : vers la droite de l'écran quand le buste est droit
  const dec = (p, a, b) => [p[0] + u[0] * a * s + v[0] * b * s, p[1] + u[1] * a * s + v[1] * b * s];
  const jambe = (cote) => {
    const g = P(J['g' + cote]), p = P(J['p' + cote]), h = dec(hip, cote === 'G' ? -2.9 : 2.9, 0), sg = cote === 'G' ? -1 : 1;
    const chaus = t.pieds || '#20202c';
    // chaussure
    const dx = p[0] - g[0], dy = p[1] - g[1], dl = Math.hypot(dx, dy) || 1, cheville = [p[0] - dx / dl * 1.6 * s, p[1] - dy / dl * 1.6 * s];
    membre(g, cheville, 2.35, 1.85, o.toge ? peau : t.bas, o.toge ? ombre : undefined);
    if (!o.toge && t.bas2) { const a = L(g, cheville, .12), b = L(g, cheville, .3); B.cap(a[0], a[1], b[0], b[1], 2.1 * s, 2.1 * s, t.bas2); }
    const pt = dos ? [p[0] + sg * .5 * s, p[1] - .4 * s] : [p[0] + sg * 1.3 * s, p[1] + .1 * s];
    B.ell(pt[0], pt[1] - 1 * s, 2.9 * s, 1.95 * s, chaus); B.ell(pt[0] - .5 * s, pt[1] - 1.5 * s, 1.7 * s, 1 * s, plusClair(chaus, .3));
    if (dos && !o.toge) B.rect(pt[0] - 2 * s, pt[1] + .3 * s, 4 * s, Math.max(1, s * .8), plusClair(chaus, .65));
    // cuisse, puis short
    membre(L(h, g, .5), g, 2.6, 2.4, peau, ombre);
    if (!o.toge) { const f = L(h, g, .68); membre(h, f, 3.3, 3.55, t.short); if (t.short2) { const q = dec(f, sg * 2.2, 0), q0 = dec(h, sg * 2.4, 0); B.cap(q0[0], q0[1], q[0], q[1], .6 * s, .6 * s, t.short2); } }
  };
  const bras = (cote, devant) => {
    const sg = cote === 'G' ? -1 : 1, e = dec(cou, sg * 5.6, -1.6), c = P(J['c' + cote]), m = P(J['m' + cote]);
    if (o.toge) { membre(e, c, 2.5, 2.2, peau, ombre); membre(c, m, 2.1, 1.8, peau, ombre); if (cote === 'G') membre(e, L(e, c, .7), 3, 3.2, '#f4eedb'); }
    else {
      const man = t.manche || (t.m === 'moitie' ? (sg < 0 ? t.c1 : t.c2) : t.m === 'quartiers' ? (sg < 0 ? t.c1 : t.c2) : t.m === 'raies' ? t.c2 : t.c1), long = t.long;
      if (devant) { B.cap(e[0], e[1], c[0], c[1], 3 * s, 2.8 * s, cs(cs(t.c1))); }
      if (long) { membre(c, m, 2.15, 1.9, man); membre(e, c, 2.75, 2.4, man); }
      else { membre(c, m, 1.95, 1.65, peau, ombre); membre(L(e, c, .55), c, 2.1, 2, peau, ombre); const f = L(e, c, .72); membre(e, f, 2.8, 2.75, man); const f0 = L(e, c, .64); B.cap(f0[0], f0[1], f[0], f[1], 2.5 * s, 2.7 * s, t.c3 || t.c2); const f1 = L(e, c, .56); B.cap(e[0], e[1], f1[0], f1[1], 2.7 * s, 2.7 * s, man); }
    }
    if (o.gants) { B.disc(m[0], m[1], 3.3 * s, cs(o.gants)); B.disc(m[0] - .4 * s, m[1] - .4 * s, 2.7 * s, o.gants); } else { B.disc(m[0], m[1], 1.95 * s, ombre); B.disc(m[0] - .3 * s, m[1] - .3 * s, 1.5 * s, peau); }
  };
  const buste = () => {
    { const c = P(J.tete), n0 = dec(cou, 0, -1), n1 = L(cou, c, .5); B.cap(n0[0], n0[1], n1[0], n1[1], 2.3 * s, 2.3 * s, ombre); }
    const a = dec(cou, -6.7, -2.2), b = dec(cou, 6.7, -2.2), c0 = dec(cou, -3, .7), c1 = dec(cou, 3, .7), d = dec(hip, 4.9, -1.4), e = dec(hip, -4.9, -1.4);
    const f = (x, y) => {
      const px = x + .5 - cou[0], py = y + .5 - cou[1], A = (px * u[0] + py * u[1]) / s, Bv = -(px * v[0] + py * v[1]) / s;
      if (o.toge) { const pli = ((A * .8 + Bv * .55 + 40) % 3.2) < .9; return A * .9 + Bv * .55 < -.6 && Bv < 5.4 ? (A > -1 ? K(ombre) : K(peau)) : K(pli ? '#d8cdae' : A > 3 ? '#e4dabd' : '#f7f1de'); }
      let c = motif(t, A, Bv, x, y);
      if (!dos && Bv < 1.5 - Math.abs(A) * .5 && Math.abs(A) < 2) return K(ombre);
      if (Bv < (dos ? .5 : 2.4 - Math.abs(A) * .6) && Math.abs(A) < 3.2) c = t.c3 || t.c2;
      if (Bv > vl / s + .2) c = plusSombre(c, .3);
      if (A > 3.4) c = plusSombre(c, .17); else if (A < -4.9) c = plusClair(c, .18);
      return K(c);
    };
    B.poly([c0, c1, b, d, e, a], f);
    if (!o.toge) { const n = o.num; if (n !== undefined && n !== null && dos) { const clair = t.num || (lumi(t.c1) > .55 ? ENCRE : '#fffdf2'); const mx = (cou[0] + hip[0]) / 2, my = (cou[1] + hip[1]) / 2; chiffres(B, n, mx + .5, my - 3.1 * s, clair, s >= 1.25 ? CH46 : CH35, s >= 2 ? 2 : 1); } }
    if (!o.toge && !dos && t.ecusson !== false) { const q = dec(cou, 3, -3.6); B.rect(q[0], q[1], Math.max(1, Math.round(1.5 * s)), Math.max(1, Math.round(1.7 * s)), t.ecusson || (lumi(t.c1) > .55 ? '#e0412f' : '#ffd23e')); }
  };
  const tete = () => {
    const c = P(J.tete), ang = J.ang || o.angTete || 0, ca = Math.cos(-ang), sa = Math.sin(-ang), R = 12 * s;
    const q = { peau, ombre, ch: (o.coiffe && o.coiffe.c) || '#23191a', style: (o.coiffe && o.coiffe.s) || 'court', dos, barbe: o.barbe, barbeS: o.barbe && plusSombre(o.barbe, .15), moustache: o.moustache, casquette: o.casquette, lauriers: o.lauriers, humeur: o.humeur }; q.chs = lumi(q.ch) < .2 ? plusClair(q.ch, .2) : plusSombre(q.ch, .25);
    for (let y = Math.floor(c[1] - R); y <= c[1] + R; y++) for (let x = Math.floor(c[0] - R); x <= c[0] + R; x++) {
      const px = (x + .5 - c[0]) / s, py = (y + .5 - c[1]) / s, uu = px * ca - py * sa, vv = px * sa + py * ca, k = couleurTete(uu, vv, q); if (k) B.p(x, y, k);
    }
  };
  if (J.jambeDerriere) { jambe('D'); jambe('G'); } else { jambe('G'); jambe('D'); }
  if (o.toge) { // jupe de la toge
    const a = dec(hip, -5.2, 1), b = dec(hip, 5.2, 1), g1 = P([J.gD[0] + 3, J.gD[1] + 3.4]), g0 = P([J.gG[0] - 3, J.gG[1] + 3.4]);
    B.poly([a, b, g1, g0], (x) => K(((x - a[0]) / s % 3) < 1 ? '#d8cdae' : '#f7f1de'));
  }
  if (o.brasDerriere) { bras('G'); bras('D'); buste(); tete(); }
  else { buste(); if (J.ang) { bras('G'); bras('D'); tete(); } else { bras('G', 1); bras('D', 1); tete(); } }
  if (o.barbeLongue) { const c = P(J.tete), a = J.ang || 0, d = (x, y) => [c[0] + (x * Math.cos(a) - y * Math.sin(a)) * s, c[1] + (x * Math.sin(a) + y * Math.cos(a)) * s]; const q = d(0, 5), r = d(.4, 9.4); B.cap(q[0], q[1], r[0], r[1], 3.4 * s, 1.5 * s, plusSombre(o.barbe, .12)); const q2 = d(-.6, 5), r2 = d(-.2, 8.4); B.cap(q2[0], q2[1], r2[0], r2[1], 2.6 * s, 1 * s, o.barbe); }
  B.contour(o.contour || ENCRE);
  return { b: B, ox, oy };
}

/* ---------- les gardiens ---------- */
const GARDIENS = {
  gege: { nom: 'Tonton Gégé', s: 1, peau: 0, coiffe: { s: 'court', c: '#8d8579' }, casquette: '#d8352f', moustache: '#7c7468', gants: '#f0ede0', tenue: { c1: '#7a2f45', c2: '#f4efe0', m: 'bande', short: '#8b94a0', bas: '#8b94a0', bas2: '#8b94a0', pieds: '#f4efe0', long: 1, ecusson: '#f4efe0' } },
  bastos: { nom: 'Bastos', s: 1, peau: 2, coiffe: { s: 'boucles', c: '#23191a' }, gants: '#fffdf2', tenue: { c1: '#f2d024', c2: '#20202c', m: 'chevron', short: '#20202c', bas: '#f2d024', bas2: '#20202c', pieds: '#d8352f', long: 1, ecusson: '#20202c' } },
  igor: { nom: 'Igor le Grand', s: 1.1, peau: 1, humeur: 'mechant', coiffe: { s: 'rase', c: '#4a2c1c' }, gants: '#d8352f', tenue: { c1: '#24242e', c2: '#d8352f', m: 'fines', short: '#24242e', bas: '#24242e', bas2: '#d8352f', pieds: '#fffdf2', long: 1, manche: '#24242e', ecusson: '#fffdf2' } },
  mur: { nom: 'Le Mur', s: 1.18, peau: 3, humeur: 'mechant', coiffe: { s: 'crete', c: '#e8672a' }, barbe: '#c9531f', gants: '#fffdf2', tenue: { c1: '#b5482f', c2: '#e8d3b4', m: 'briques', short: '#3a3f4c', bas: '#b5482f', bas2: '#e8d3b4', pieds: '#20202c', long: 1, manche: '#b5482f', ecusson: '#b5482f' } },
  euclide: { nom: 'Euclide', s: 1.08, peau: 1, coiffe: { s: 'couronne', c: '#ece6d6' }, lauriers: 1, barbe: '#f4efe2', barbeLongue: 1, gants: '#e0a43a', toge: 1, tenue: { c1: '#f7f1de', c2: '#e0a43a', short: '#f7f1de', bas: '#e6b48a', pieds: '#8a5a34' } }
};
