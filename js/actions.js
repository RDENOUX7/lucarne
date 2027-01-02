/* LUCARNE : les actions de match. Chacune est une petite scène jouée dans le temps ; la bonne réponse décide toujours de la fin.
   c : 'att' (on attaque) ou 'def' (on défend) ; q : types de questions acceptés ; vue 'B' : la caméra court derrière le joueur ;
   T : TF frappe, VOL durée du vol, TA arrivée, TR moment où tout se joue, TG moment du geste ; f(S, e, X, t) dessine l'image à l'instant e (−1 : attente) */
'use strict';

const TOUT = 'but duel liste puces nb fr fam int ordre tr sol bal equa ine tab zone', SANS_BUT = TOUT.slice(4);
const pasC = (e, f = 11) => Math.floor(e * f) % 2 ? 'course1' : 'course2';
const pasL = (e, d, f = 11) => (d > 0 ? ['lat1', 'lat2'] : ['latg1', 'latg2'])[Math.floor(e * f) % 2];
const lerp = (a, b, t) => a + (b - a) * t, lerp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

/** un joueur qui attend, en respirant */
Scene.prototype.attend = function (role, x, y, t, o = {}) { const u = window.__calme ? 0 : Math.round((.5 - .5 * Math.cos(t * 2.4 + (o.ph || 0))) * 2) / 2, n = o.p || 'hanches', A = POSES[n]; this.j(role, { ...A, cou: [A.cou[0], A.cou[1] + u * .5], tete: [A.tete[0], A.tete[1] + u * .6], cG: [A.cG[0] - u * .25, A.cG[1] + u * .5], cD: [A.cD[0] + u * .25, A.cD[1] + u * .5] }, x, y, { ...o, cle: n + 'a' + u }); };
/** un tireur vu de dos : attente, élan de dep à arr, frappe à TF, puis la joie ou la déception. g : pied gauche */
Scene.prototype.elan = function (e, X, t, dep, arr, o = {}) {
  const role = o.role || 'moi', TF = o.TF ?? X.T.TF, TR = X.T.TR, s = o.s ?? 1.25, G = o.g ? 'G' : '', k = { dos: 1, s, nom: o.nom, col: o.col }, deb = o.deb || 0;
  if (e < deb) return this.attend(role, dep[0], dep[1], t, k);
  if (e < TF - .1) { const u = borne((e - deb) / (TF - .1 - deb)), p = lerp2(dep, arr, o.f ? o.f(u) : u), h = Math.floor(e * 11) % 2; return this.j(role, pasC(e), p[0], p[1] - h, { ...k, sol: p[1] }); }
  if (e < TF - .01) return this.j(role, 'arme' + G, arr[0], arr[1], k); if (e < TF + .07) return this.j(role, 'frappe' + G, arr[0], arr[1], k);
  if (e < TR + .06) return this.j(role, 'suivi' + G, arr[0], arr[1] - 1, { ...k, sol: arr[1] });
  if (role === 'moi') return X.bon ? this.fetee(e - TR - .06, arr[0] - 4 * (o.g ? -1 : 1), arr[1] + 2, s) : this.j(role, 'decu', arr[0], arr[1], { ...k, nom: 0 });
  const joie = role.startsWith('ami') ? X.bon : !X.bon; return this.j(role, joie ? pasDe(e, .17, ['joie', 'joie2']) : 'decu', arr[0], arr[1] - (joie ? Math.abs(Math.sin(e * 9)) * 5 : 0), { ...k, sol: arr[1] });
};
/** le tir classique : le gardien adverse plonge, le ballon part de p0 */
Scene.prototype.tir = function (e, X, t, p0, o = {}) { const { TF, TA } = X.T, c = this.coteGardien(X), m = o.sansGardien ? null : this.plonge('goal', e, t, { TF, TA, ...c, ...o.gardien }); return this.frappe(e, { p0, c: X.c, TF, TA, arc: X.haut ? 13 : 4, but: X.but, issue: X.issue, sg: X.sb, a0: X.a0, mains: X.issue === 'arret' && !X.but ? m : null, ...o }); };
/** un coéquipier qui saute de joie, ou qui se prend la tête */
Scene.prototype.reagit = function (role, e, x, y, bon, o = {}) { if (bon) this.j(role, pasDe(e + (o.ph || 0), .17, ['joie', 'joie2']), x, y - Math.abs(Math.sin(e * 9 + (o.ph || 0))) * 5, { hum: 'content', ...o, sol: y }); else this.j(role, 'decu', x, y, o); };

const NOMS_ISSUE = { arret: ['Arrêté !', g => `Arrêté par ${g}`], poteau: ['Poteau !', () => 'Sur le poteau'], dehors: ['Au-dessus !', () => 'Au-dessus'], mur: ['Dans le mur !', () => 'Repoussé par le mur'] };

const ACTIONS = {
  /* =============== EN ATTAQUE =============== */
  penalty: { c: 'att', q: TOUT, ic: 'ballon', nom: () => 'Penalty !', bt: 'Tirer', dit: ['But !', 'Pris à contre-pied !'],
    f(S, e, X, t) { const { cx, yg } = S, s = yg + 62, g = X.cote < 0, k = g ? -1 : 1; S.tir(e, X, t, [cx, yg + 46]); S.elan(e, X, t, [cx - 44 * k, s + 13], [cx - 11 * k, s - 9], { g }); S.mottes(cx, yg + 50, e - X.T.TF); } },

  coupfranc: { c: 'att', q: TOUT, ic: 'ballon', nom: () => 'Coup franc : enroule ta frappe', bt: 'Frapper', dit: ['Coup franc direct !', 'Par-dessus le mur !'], T: { TF: .95, VOL: .6 },
    prep(S, X) { if (!X.but && X.r[5] < .45) { X.issue = 'mur'; X.T.TA = X.T.TF + .27; } },
    f(S, e, X, t) {
      const { cx, yg } = S, k = X.cote, { TF } = X.T, p0 = [cx + k * 26, yg + 58], g = k < 0;
      const q = e - TF + .04, h = q > 0 && q < .5 ? Math.sin(q / .5 * Math.PI) * 11 : 0; for (let i = 0; i < 4; i++) S.j('adv' + i, h > 1 ? 'mur2' : 'mur1', cx + k * 24 + (i - 1.5) * 14.5, yg + 19 - h, { sol: yg + 19, tour: k * .5, s: 1.06, hum: e > X.T.TR && X.bon ? 'mechant' : '' });
      if (X.issue === 'mur' && !X.but) { S.plonge('goal', -1, t, { x: cx - k * 34 }); const m = [cx + k * 24, yg - 22], u = borne((e - TF) / .27), v = e - TF - .27; let p; if (e < TF) p = { x: p0[0], y: p0[1], r: 4.6, a: .6, sol: p0[1] + 4 }; else if (u < 1) p = { x: lerp(p0[0], m[0], u), y: lerp(p0[1], m[1], u) - Math.sin(u * 2) * 8, r: 4.6 - .9 * u, a: e * 17, sol: lerp(p0[1] + 4, yg + 20, u) }; else { const y = Math.min(yg + 46, m[1] - 50 * v + 230 * v * v); p = { x: m[0] - k * v * 62, y, r: 3.8 + v, a: e * 14, sol: yg + 40 + v * 8 }; } S.b(p, p.sol + 8); }
      else S.tir(e, X, t, p0, { arc: X.haut ? 30 : 24, courbe: -k * 26, spin: 26, gardien: { x: cx - k * 34 } });
      S.elan(e, X, t, [p0[0] - 42 * (g ? -1 : 1), p0[1] + 18], [p0[0] - 11 * (g ? -1 : 1), p0[1] + 7], { g }); S.mottes(p0[0], p0[1] + 4, e - TF);
    } },

  frappe: { c: 'att', q: TOUT, ic: 'ballon', am: 1, nom: X => `${X.ami} te redonne le ballon : frappe !`, nom2: X => `Passe ${deQui(X.ami)} : frappe !`, bt: 'Frapper', dit: ['Quelle frappe !', 'Le filet a tremblé !'], T: { TF: 1.05, VOL: .42 }, force: 4.5,
    f(S, e, X, t) {
      const { cx, yg } = S, k = X.cote, { TF, TA } = X.T, P = [cx - k * 2, yg + 52], A = [cx + k * 62, yg + 40], g = k > 0;
      S.j('ami0', e < 0 ? 'debout' : e < .16 ? 'frappe' : e < X.T.TR ? 'suivi' : X.bon ? pasDe(e, .17, ['joie', 'joie2']) : 'decu', A[0], A[1], { dos: 1, nom: X.ami });
      const adv = suit(e, [[0, [cx + k * 6, yg + 16]], [TF - .1, [cx + k * 3, yg + 33]]]); S.j('adv0', e < 0 ? 'garde2' : e < TF - .12 ? pasC(e) : 'tacle' + (k > 0 ? 'G' : ''), adv[0], adv[1], { tour: k * .5, large: 1, hum: 'mechant' });
      if (e < TF) { S.plonge('goal', -1, t, {}); const u = borne((e - .1) / (TF - .1)), a = [A[0] - k * 8, A[1] + 4]; S.b({ x: lerp(a[0], P[0], u), y: lerp(a[1], P[1], u), r: 4.2 + .4 * u, a: e * 14, sol: lerp(a[1], P[1], u) + 4 }); }
      else S.tir(e, X, t, P, { arc: X.haut ? 9 : 2, tremble: 3.4, feu: ['#ff7a2c', '#ffb43c', '#ffe9a0', '#fffdf2'], force: 1.7 });
      S.elan(e, X, t, [cx - k * 46, yg + 78], [P[0] + (g ? 11 : -11), P[1] + 7], { g, deb: .25 }); S.mottes(P[0], P[1] + 4, e - TF, null, 9, 1.3);
    } },

  volee: { c: 'att', q: TOUT, ic: 'ballon', am: 1, nom: X => `Centre ${deQui(X.ami)} : volée !`, bt: 'Reprendre', dit: ['Quelle volée !', 'Reprise de volée !'], T: { TF: 1.1, VOL: .34 }, force: 3.6,
    f(S, e, X, t) {
      const { cx, yg, W } = S, k = X.cote, { TF, TR } = X.T, sol = yg + 62, mx = cx - k * 19, P = [mx + k * 25, sol - 34];
      centre(S, e, X, t, P, TF, 36); S.j('adv0', e < 0 ? 'garde2' : e < TF ? pasL(e, -k) : 'joie2', suit(e, [[0, cx + k * 34], [TF, cx + k * 20]]), yg + 34, { tour: -k * .5, hum: 'mechant' });
      if (e < TF) S.plonge('goal', -1, t, {}); else S.tir(e, X, t, P, { arc: X.haut ? 5 : 1, sol0: sol + 2 });
      const d = e - TF; if (e < .35) S.attend('moi', mx - k * 16, sol + 6, t, { dos: 1, s: 1.25 }); else if (d < -.16) { const u = borne((e - .35) / (TF - .51)); S.j('moi', pasC(e), lerp(mx - k * 16, mx, u), lerp(sol + 6, sol, u), { dos: 1, s: 1.25 }); }
      else if (d < .2) S.j('moi', 'volee' + (k > 0 ? '' : 'G'), mx, sol - Math.sin(borne((d + .16) / .36) * Math.PI) * 7, { dos: 1, s: 1.25, sol, ang: -k * .34 }); else if (e < TR + .06) S.j('moi', 'suivi', mx, sol, { dos: 1, s: 1.25 }); else if (X.bon) S.fetee(e - TR - .06, mx, sol, 1.25); else S.j('moi', 'decu', mx, sol, { dos: 1, s: 1.25 });
    } },

  retourne: { c: 'att', q: TOUT, ic: 'ballon', am: 1, nom: X => `Centre ${deQui(X.ami)} : tente le retourné !`, nom2: X => `${X.ami} centre : retourné !`, bt: 'Décoller', dit: ['Retourné acrobatique !', 'Dos au but, et but !'], T: { TF: 1.2, VOL: .36 }, force: 4,
    f(S, e, X, t) {
      const { cx, yg } = S, k = X.cote, { TF, TR } = X.T, sol = yg + 58, HB = -POSES.ciseau.hip[1] * 1.25, P = [cx + k * 15, sol - HB - 40], d = e - TF;
      centre(S, e, X, t, P, TF, 26); S.j('adv0', e < TF - .3 ? 'garde2' : e < TR ? 'joie2' : X.bon ? 'decu' : 'bras', cx - k * 34, yg + 30, { tour: k * .5 });
      if (e < TF) S.plonge('goal', -1, t, {}); else S.tir(e, X, t, P, { arc: X.haut ? 4 : 0, sol0: sol });
      const o = { s: 1.25, sol, large: 1 }; if (e < 0) S.attend('moi', cx, sol, t, { s: 1.25, tour: k, p: 'debout' }); else if (d < -.36) S.j('moi', e < TF - .52 ? pasDe(e, .2, ['debout', 'penche' + (k > 0 ? '' : 'G')]) : 'danse3', cx, sol, { ...o, tour: k });
      else if (d < 0) { const u = (d + .36) / .36; S.j('moi', 'ciseau', cx, sol - 16 * Math.sin(u * 1.57), { ...o, ang: -k * 2.75 * doux(u), hum: 'crie' }); } else if (d < .4) { const u = d / .4; S.j('moi', 'ciseau', cx, sol - 16 + 16 * u * u + u * u * (HB - 7), { ...o, ang: -k * lerp(2.75, 4.71, sortie(u)), hum: 'crie' }); }
      else if (e < Math.max(TR + .1, TF + .55)) S.j('moi', 'fierte', cx, sol + HB - 7, { ...o, ang: k * 1.57, hum: 'crie', plat: 1 }); else if (X.bon) S.fetee(e - Math.max(TR + .1, TF + .55), cx, sol, 1.25); else S.j('moi', 'decu', cx, sol, o);
    } },

  tete: { c: 'att', q: TOUT, ic: 'ballon', am: 1, nom: X => `Corner ${deQui(X.ami)} : saute !`, bt: 'Sauter', dit: ['Coup de tête !', 'Plus haut que tout le monde !'], T: { TF: 1.15, VOL: .32 }, force: 3,
    f(S, e, X, t) {
      const { cx, yg } = S, k = X.cote, { TF, TR } = X.T, sol = yg + 38, mx = cx - k * 10, P = [mx + k * 3, sol - 78], d = e - TF, saut = (h, dec = 0) => { const u = (d + .3 + dec) / .62; return u > 0 && u < 1 ? Math.sin(u * Math.PI) * h : 0; };
      corner(S, e, X, t, P, TF); const foule_ = [['adv0', mx + k * 24, yg + 32, 9, .04], ['adv1', mx - k * 25, yg + 28, 8, -.05], ['ami1', mx + k * 47, yg + 44, 7, .1]];
      for (const [r, x, y, h, dec] of foule_) { const v = saut(h, dec), dos = r[1] === 'm'; if (r === 'ami1' && e > TR + .1) S.reagit(r, e, x, y, X.bon, { dos: !X.bon }); else S.j(r, e < 0 ? 'garde2' : v > 1 ? 'detente' : e > TR ? (X.bon ? 'decu' : 'joie2') : 'garde2', x + (e < 0 ? Math.sin(t * 3 + y) * 1.5 : 0), y - v, { sol: y, dos, tour: dos ? 0 : k * .5 }); }
      if (e < TF) S.plonge('goal', -1, t, {}); else S.tir(e, X, t, P, { arc: 0, sol0: sol });
      const v = saut(20); if (e < .3) S.attend('moi', mx - k * 20, sol + 8, t, { dos: 1, s: 1.16, p: 'debout' }); else if (d < -.3) { const u = borne((e - .3) / (TF - .6)); S.j('moi', pasC(e), mx - k * 20 * (1 - u), sol + 8 * (1 - u), { dos: 1, s: 1.16 }); } else if (e < Math.max(TR + .1, TF + .32)) S.j('moi', 'detente', mx, sol - v, { dos: 1, s: 1.16, sol }); else if (X.bon) S.fetee(e - Math.max(TR + .1, TF + .32), mx, sol + 6, 1.16, sol + 60); else S.j('moi', 'decu', mx, sol, { dos: 1, s: 1.16 });
    } },

  lob: { c: 'att', q: SANS_BUT, ic: 'ballon', nom: X => `${X.gardien} est sorti : lobe-le !`, bt: 'Lober', dit: ['Quel lob !', 'Tout en douceur !'], T: { TF: .85, VOL: .9 },
    prep(S, X) { const b = S.but; X.haut = true; X.c = X.but ? [S.cx + X.sb * 14, b.yt + 20] : X.issue === 'arret' ? [S.cx + X.sb * 4, b.yt + 12] : [S.cx + X.sb * 14, b.yt - 13]; if (!X.but && X.issue === 'poteau') X.issue = 'dehors'; },
    f(S, e, X, t) {
      const { cx, yg } = S, { TF, TA } = X.T, P = [cx + 2, yg + 50], u = borne((e - TF) / (TA - TF)), arr = X.issue === 'arret' && !X.but, y = suit(e, [[TF, yg + 26], [TA, yg + (arr ? 4 : 6)]]), h = arr ? Math.sin(borne((e - TA + .3) / .5) * Math.PI) * 12 : 0;
      if (e < TF) { const q = Math.round((.5 - .5 * Math.cos(t * 6)) * 3) / 3; S.j('goal', melangePose(POSES.garde, POSES.garde2, q), cx + Math.sin(t * 1.3) * 5, yg + 26, { cle: 'gl' + q }); } else if (arr && e > TA + .22) S.j('goal', 'tient', cx + X.sb * 4, y, { hum: 'fier' }); else if (e < TA || arr) S.j('goal', u < .75 ? pasDe(e, .11, ['joie', 'joie2']) : 'etire', cx + X.sb * 4 * u, y - h, { sol: y, tour: X.sb * .5, hum: 'crie' }); else S.j('goal', 'genoux', cx + X.sb * 4, yg + 6, { hum: '' });
      const p = S.frappe(e, { p0: P, c: X.c, TF, TA, arc: 46, but: X.but, issue: X.issue, sg: X.sb, a0: X.a0, spin: 9, mains: arr && e > TA ? [cx + X.sb * 4, e > TA + .22 ? y - 33 : y - h - 62] : null }); void p;
      S.elan(e, X, t, [cx - 34, yg + 74], [cx - 9, yg + 54]);
    } },

  passe: { c: 'att', q: SANS_BUT, ic: 'copain', am: 1, st: 'pas', nom: () => 'Attire le défenseur, puis passe !', bt: 'Passer', dit: ['Passe décisive !', 'Il n’a plus qu’à marquer !'], T: { TF: .8, VOL: .8 }, perdu: ['Intercepté !', 'La passe est coupée'],
    prep(S, X) { X.T.TP = X.T.TF + .42; X.T.TA = X.T.TP + .34; X.T.TR = X.bon ? X.T.TA : X.T.TF + .24; X.T.TC = X.T.TR; X.T.sons = [[.02, 'elan'], [X.T.TF, 'passe'], ...(X.bon ? [[X.T.TP, 'frappe']] : [])]; X.c = S.zone('B' + (X.sg > 0 ? 'G' : 'D')); X.copain = X.sg > 0 && X.ami1 ? X.ami1 : X.ami; },
    f(S, e, X, t) {
      const { cx, yg } = S, { TF, TP, TA, TR } = X.T, sg = X.sg, P0 = [cx + 3, yg + 50], A = d => [cx + d * 56, yg + 28], P1 = [cx + sg * 47, yg + 32];
      for (const d of [-1, 1]) { const r = d < 0 ? 'ami0' : 'ami1', a = A(d), n = d < 0 ? X.ami : X.ami1, la = d === sg; if (e > TR + .05 && X.bon) S.reagit(r, e, a[0], a[1], 1, { ph: d }); else if (la && X.bon && e > TF) { const g = d > 0 ? 'G' : ''; S.j(r, e < TP - .1 ? pasC(e) : e < TP - .01 ? 'arme' + g : e < TP + .07 ? 'frappe' + g : 'suivi' + g, a[0] + (g ? 6 : -6), a[1] + 4, { dos: 1, nom: n }); } else S.j(r, e > TR && !X.bon ? 'decu' : pasC(e < 0 ? t : e, e < 0 ? 4 : 9), a[0], a[1], { dos: 1, nom: n }); }
      S.plonge('goal', X.bon ? e : -1, t, { TF: TP, TA, d: X.r[4] < .5 ? sg : -sg, cible: [cx + (X.r[4] < .5 ? sg : -sg) * S.but.l * .22, yg - 20], x: cx + sg * 8 * borne(e / TF) });
      const dq = borne((e - TF + .02) / .22), dx = cx + 4 + (X.bon ? -sg * 17 : sg * 20) * sortie(dq); S.j('adv0', e < 0 ? 'garde2' : e < TF - .03 ? pasDe(e, .14, ['garde', 'garde2']) : 'tacle' + ((X.bon ? -sg : sg) > 0 ? '' : 'G'), dx + (e < 0 ? Math.sin(t * 2.6) * 3 : 0), yg + 33, { hum: 'mechant', large: 1 });
      let p; if (e < TF) { const u = borne(e / TF); p = { x: P0[0], y: P0[1] - Math.abs(Math.sin(e * 9)) * (e > 0 ? 1.5 : 0) + 4 * (1 - u), r: 4.5, a: e * 6 }; p.sol = P0[1] + 4 + 4 * (1 - u); } else if (!X.bon) { const u = borne((e - TF) / .2), v = Math.max(0, e - TF - .2); p = { x: lerp(P0[0], cx + sg * 24, u) + sg * v * 95, y: lerp(P0[1], yg + 34, u) - Math.sin(Math.min(1, v * 1.6) * 3.14) * 26 + v * 12, r: 4.2, a: e * 12, sol: yg + 38 + v * 12 }; }
      else if (e < TP) { const u = (e - TF) / (TP - TF); p = { x: lerp(P0[0], P1[0], u), y: lerp(P0[1], P1[1], u), r: 4.5 - .5 * u, a: e * 16, sol: lerp(P0[1], P1[1], u) + 4 }; }
      if (p) S.b(p); else S.frappe(e, { p0: P1, c: X.c, TF: TP, TA, arc: 3, but: 1, sg: -sg, a0: X.a0, r0: 4 });
      S.elan(e, X, t, [cx - 18, yg + 76], [cx - 8, yg + 58], {});
    } },

  unedeux: { c: 'att', q: TOUT, ic: 'copain', am: 1, st: 'pas', nom: X => `Une-deux avec ${X.ami}`, bt: 'Jouer', dit: ['Une-deux parfait !', 'Une construction de rêve !'], T: { TF: 1.4, VOL: .36, sons: [[.3, 'passe'], [.68, 'passe'], [1.4, 'frappe']] },
    f(S, e, X, t) {
      const { cx, yg } = S, k = X.cote, { TF, TR } = X.T, B0 = [cx - k * 40, yg + 56], B1 = [cx + k * 34, yg + 36], P = [cx - k * 2, yg + 48], g = k < 0;
      S.j('ami0', e < 0 ? 'hanches' : e < .56 ? 'garde2' : e < .75 ? 'frappe' : e < TR ? 'suivi' : X.bon ? pasDe(e, .17, ['joie', 'joie2']) : 'decu', B1[0] + k * 8, B1[1] + 2, { dos: 1, nom: X.ami });
      const a = suit(e, [[.2, [cx - k * 12, yg + 30]], [.62, [cx + k * 14, yg + 33]], [TF, [cx + k * 24, yg + 32]]]); S.j('adv0', e < 0 ? 'garde2' : e < .2 ? 'garde' : e < .85 ? pasL(e, k) : e < TR ? 'garde2' : X.bon ? 'decu' : 'joie2', a[0], a[1], { tour: k * .5, hum: 'mechant' });
      if (e < TF) { S.plonge('goal', -1, t, { x: cx + k * 6 * borne(e) }); const p = suit(e, [[.3, B0], [.62, B1], [.7, B1], [TF, P]]); S.b({ x: p[0], y: p[1], r: 4.3, a: e * 15, sol: p[1] + 4 }); } else S.tir(e, X, t, P);
      const m0 = [cx - k * 48, yg + 68], arr = [P[0] - (g ? -11 : 11), P[1] + 7]; if (e < .22) S.attend('moi', m0[0], m0[1], t, { dos: 1, s: 1.25 }); else if (e < .4) S.j('moi', e < .3 ? 'arme' : 'frappe', m0[0], m0[1], { dos: 1, s: 1.25 }); else S.elan(e, X, t, m0, arr, { g, deb: .4 }); S.mottes(P[0], P[1] + 4, e - TF);
    } },

  panenka: { c: 'att', q: SANS_BUT, ic: 'ballon', nom: () => 'Penalty : ose la panenka', bt: 'Oser', dit: ['Panenka !', 'Quel sang-froid !'], T: { TF: 1, VOL: .85 }, perdu: ['Il n’a pas bougé !', 'Le gardien est resté debout'],
    prep(S, X) { X.c = [S.cx, S.but.yt + 28]; X.haut = true; X.issue = 'arret'; },
    f(S, e, X, t) {
      const { cx, yg } = S, { TF, TA, TR } = X.T, g = X.cote < 0, k = g ? -1 : 1, d = X.r[4] < .5 ? 1 : -1;
      if (X.bon) S.plonge('goal', e, t, { TF, TA: TF + .42, d, cible: [cx + d * S.but.l * .33, yg - 30], tot: .1 }); else if (e < TA - .06) S.plonge('goal', -1, t, {}); else S.j('goal', 'tient', cx, yg, { s: 1, z: yg + 1, hum: 'fier' });
      const o = { p0: [cx, yg + 46], c: X.bon ? X.c : [cx, yg - 32], TF, TA, arc: 24, but: X.bon, issue: 'arret', sg: d, a0: X.a0, spin: 7 }; if (X.bon || e < TA - .02) S.frappe(e, o); else S.b({ x: cx, y: yg - 33, r: 2.9, a: 0 }, yg + 3); S.elan(e, X, t, [cx - 48 * k, yg + 78], [cx - 11 * k, yg + 53], { g });
    } },

  rebond: { c: 'att', q: TOUT, ic: 'ballon', am: 1, nom: X => `${X.ami} tire : suis bien le ballon`, nom2: X => `Suis le tir ${deQui(X.ami)}`, bt: 'Suivre', dit: ['Renard des surfaces !', 'Il était au bon endroit !'], T: { TF: 1.62, VOL: .28, sons: [[.3, 'elan'], [.5, 'frappe'], [.92, 'touche'], [1.62, 'frappe']] },
    prep(S, X) { if (!X.but && X.issue === 'arret') { X.issue = X.haut ? 'dehors' : 'poteau'; X.c = X.haut ? [X.c[0], S.but.yt - 13] : [X.sb < 0 ? S.but.x0 + .5 : S.but.x1 - .5, S.but.yt + S.but.h - 18]; } },
    f(S, e, X, t) {
      const { cx, yg, but } = S, k = X.cote, { TF, TR } = X.T, A = [cx + k * 36, yg + 50], M = [k > 0 ? but.x0 + .5 : but.x1 - .5, yg - 26], P = [cx - k * 14, yg + 40], g = k > 0;
      S.elan(e, X, t, [A[0] + k * 26, A[1] + 22], [A[0] + k * 10, A[1] + 6], { role: 'ami0', TF: .5, g: k > 0, nom: e < TF ? X.ami : 0 }); S.plonge('goal', e, t, { TF: .5, TA: .92, d: -k, cible: [M[0] + k * 9, M[1]] });
      S.j('adv0', e < 0 ? 'garde2' : e < TF ? pasL(e, -k) : 'joie2', suit(e, [[.5, cx + k * 8], [TF, cx + k * 6]]), yg + 28, { tour: -k * .5 });
      let p; if (e < .5) p = { x: A[0], y: A[1], r: 4.5, a: .6, sol: A[1] + 4 }; else if (e < .92) { const u = (e - .5) / .42; S.traine([3, 2, 1].map(i => { const v = Math.max(0, u - i * .06); return { x: lerp(A[0], M[0], v), y: lerp(A[1], M[1], v) - Math.sin(v * 3.14) * 6, r: 4 - v }; })); p = { x: lerp(A[0], M[0], u), y: lerp(A[1], M[1], u) - Math.sin(u * 3.14) * 6, r: 4.5 - 1.8 * u, a: e * 17, sol: lerp(A[1] + 4, yg, u) }; } else if (e < TF) { const u = (e - .92) / (TF - .92); p = { x: lerp(M[0], P[0], u), y: lerp(M[1], P[1], u) - Math.abs(Math.sin(u * 5.6)) * 12 * (1 - u), r: 2.8 + 1.6 * u, a: e * 12, sol: lerp(yg + 4, P[1] + 4, u) }; }
      if (p) S.b(p, p.sol + 2); else S.tir(e, X, t, P, { sansGardien: 1, arc: X.haut ? 8 : 2 });
      S.elan(e, X, t, [cx - k * 66, yg + 80], [P[0] + (g ? 11 : -11), P[1] + 7], { g, deb: .45 }); S.mottes(P[0], P[1] + 4, e - TF);
    } },

  dribble: { c: 'att', vue: 'B', q: SANS_BUT, ic: 'chaussure', st: 'dri', nom: X => `${X.adv} te barre la route : dribble !`, nom2: X => `Face à ${X.adv} : dribble !`, bt: 'Dribbler', dit: ['Quel dribble !', 'Il l’a mis par terre !'], T: { TF: 1.75, VOL: .42, TG: .86 }, perdu: ['Ballon perdu !', 'Le défenseur a deviné ton dribble'],
    prep(S, X) { if (!X.bon) X.T.TR = 1.02; X.T.TC = X.T.TR; X.T.sons = [[.02, 'elan'], [.86, 'crochet'], ...(X.bon ? [[X.T.TF, 'frappe']] : [])]; },
    f(S, e, X, t) {
      const { TF, TA, TR } = X.T, sg = X.sg, bon = X.bon; if (e < 0) S.d0 = t * .5; S.dist = (e < 0 ? t : S.debut) * .5 + (bon ? 2.3 * Math.min(Math.max(0, e), TF) : 2.3 * Math.min(Math.max(0, e), 1)); const zG = bon ? suit(e, [[0, 6.6], [TF, 3.3]]) : suit(e, [[0, 6.6], [1, 5.2]]);
      S.ligne3(zG); S.ligne3(zG - 1.1, -200, 200); S.but3(zG, bon && e > TA ? [-sg * 60, 40, Math.exp(-(e - TA) * 3.4) * Math.cos((e - TA) * 13)] : null);
      { const u = borne((e - TF) / (TA - TF)), pl = bon && e > TF; S.j3('goal', pl ? 'etire' : 'garde2', zG - .02, pl ? sg * 46 * sortie(u) : Math.sin(t * 1.4) * 12, { ang: pl ? sg * 1.3 * sortie(u) : 0, dy: pl ? 6 * u : 0, sansOmbre: 1 }); }
      const k = X.cote, mx = suit(e, [[0, -k * 27], [.4, -sg * 8, doux], [.62, -sg * 20, doux], [.86, -sg * 22], [1.12, bon ? sg * 46 : sg * 14, sortie], [TF, bon ? sg * 26 : sg * 14, doux]]), pen = suit(e, [[.3, 0], [.6, -sg * .16], [.86, -sg * .14], [.96, sg * .2], [1.2, 0]]);
      const az = suit(e, [[0, 3.1], [.86, 1.32], [1.3, bon ? .5 : 1.12]]), ax = suit(e, [[0, k * 30], [.5, 0, doux], [.62, 0], [.86, bon ? -sg * 14 : sg * 4], [1.1, bon ? -sg * 40 : sg * 20]]), at = e > .74;
      if (az > .62) S.j3('adv0', e < 0 ? pasDe(t, .3, ['garde', 'garde2']) : at ? 'tacle' + ((bon ? -sg : sg) > 0 ? '' : 'G') : e < .5 ? pasC(e) : 'garde2', az, ax + (e < 0 ? Math.sin(t * 2.2) * 9 : 0), { nom: e < .8 ? X.adv : 0, col: '#ff9a8a', hum: 'mechant', large: at, prof: at && az < 1 ? 3 : -az });
      if (!bon && e > .98) { const v = e - .98; S.j3('moi', 'fierte', 1, mx, { ang: sg * 1.5 * Math.min(1, v * 3.4), dy: 18 * Math.min(1, v * 3.4), dos: 1, plat: 1, s: 1.3 }); const x = sg * 18 + sg * v * 120; S.b3(1.1 + v * .5, x, Math.abs(Math.sin(v * 7)) * 14 * Math.exp(-v), e * 14); return; }
      if (e < TF - .1) S.j3('moi', pasC(e < 0 ? t : e, e < 0 ? 5 : 11), 1, mx, { dos: 1, ang: e > 0 && Math.abs(pen) > .05 ? pen : 0, dy: -Math.floor((e < 0 ? t * 5 : e * 11)) % 2 }); else if (e < TF - .01) S.j3('moi', 'arme', 1, mx, { dos: 1 }); else if (e < TF + .07) S.j3('moi', 'frappe', 1, mx, { dos: 1 }); else if (e < TA + .06) S.j3('moi', 'suivi', 1, mx, { dos: 1 }); else { const [x, y] = S.loin(1, mx); S.fetee(e - TA - .06, x, y, 1.3, 10); }
      if (e < TF) { const w = Math.abs(Math.sin((e < 0 ? t * 5 : e * 9))); S.b3(.98 + .07 * w, mx + 8 + pen * 40, 0, (e < 0 ? t * 5 : e * 16), .5); } else { const u = borne((e - TF) / (TA - TF)), q = e - TA, z = lerp(.95, zG - .03, u), h = u < 1 ? Math.sin(u * 1.9) * 52 : Math.max(0, 40 - 260 * q * q); S.b3(z, lerp(mx + 8, -sg * 60, u), h, e * 17, u < 1 ? undefined : -zG - .01); }
    } },

  contre: { c: 'att', vue: 'B', q: SANS_BUT, ic: 'copain', am: 1, st: 'pas', nom: () => 'Contre-attaque : à qui faire la passe ?', nom2: () => 'À qui faire la passe ?', bt: 'Lancer', dit: ['Contre éclair !', 'Quelle ouverture !'], T: { TF: .85, VOL: 1.1 }, perdu: ['Contre cassé !', 'Le défenseur coupe la passe'],
    prep(S, X) { X.T.TP = 1.5; X.T.TA = 1.95; X.T.TR = X.bon ? X.T.TA : 1.1; X.T.TC = X.T.TR; X.T.sons = [[.02, 'elan'], [X.T.TF, 'passe'], ...(X.bon ? [[X.T.TP, 'frappe']] : [])]; },
    f(S, e, X, t) {
      const { TF, TP, TA } = X.T, sg = X.sg, bon = X.bon, v = Math.max(0, e); S.dist = (e < 0 ? t : S.debut) * 1.6 + 2.6 * Math.min(v, bon ? TP + .1 : 1.1); const zG = bon ? suit(e, [[0, 7], [TP, 4.1]]) : suit(e, [[0, 7], [1.1, 5.4]]);
      S.ligne3(zG); S.ligne3(zG - 1.1, -200, 200); S.but3(zG, bon && e > TA ? [-sg * 64, 30, Math.exp(-(e - TA) * 3.4) * Math.cos((e - TA) * 13)] : null); { const u = borne((e - TP) / (TA - TP)), pl = bon && e > TP; S.j3('goal', pl ? 'etire' : 'garde2', zG - .02, sg * 14 + (pl ? sg * 30 * u : 0), { ang: pl ? sg * 1.3 * u : 0, dy: pl ? 6 * u : 0, sansOmbre: 1 }); }
      const az = suit(e, [[0, 3.6], [TF, 2.3], [TP, bon ? 1.5 : 2.1]]), k = X.cote, ax = suit(e, [[0, k * 46], [TF - .1, 0, doux], [TF + .22, bon ? -sg * 26 : sg * 44, sortie], [TP, bon ? -sg * 34 : sg * 48]]); S.j3('adv0', e < TF - .02 ? pasC(e < 0 ? t : e) : 'tacle' + ((bon ? -sg : sg) > 0 ? '' : 'G'), az, ax + (e < 0 ? Math.sin(t * 2) * 14 : 0), { large: e > TF - .02, hum: 'mechant', nom: e < TF ? X.adv : 0, col: '#ff9a8a' });
      for (const d of [-1, 1]) { const r = d < 0 ? 'ami0' : 'ami1', la = d === sg && bon, z = suit(e, [[0, 1.75], [TP, la ? 2.35 : 1.9]]), x = d * suit(e, [[0, 96], [TP, la ? 84 : 110]]), p = la && e > TP - .1 ? (e < TP ? 'arme' : e < TP + .08 ? 'frappe' : e < TA + .05 ? 'suivi' : pasDe(e, .17, ['joie', 'joie2'])) : e > X.T.TR && !bon ? 'decu' : bon && e > TA ? pasDe(e + .1, .17, ['joie', 'joie2']) : pasC((e < 0 ? t : e) + d * .05); S.j3(r, p, z, x, { dos: 1, nom: e < TP ? (d < 0 ? X.ami : X.ami1) : 0 }); }
      const m0 = suit(e, [[0, -k * 14], [TF - .1, 0, doux]]), w = Math.abs(Math.sin((e < 0 ? t : e) * 9)); if (e < TF) S.b3(1 + .1 * w, m0 + 8, 0, (e < 0 ? t : e) * 14, .5); else if (!bon) { const u = borne((e - TF) / .2), q = Math.max(0, e - TF - .2); S.b3(lerp(1.05, 2.1, u) - q * .3, lerp(8, sg * 46, u) + sg * q * 90, Math.abs(Math.sin(q * 7)) * 16 * Math.exp(-q), e * 13); } else if (e < TP) { const u = (e - TF) / (TP - TF); S.b3(lerp(1.05, 2.3, u), lerp(8, sg * 78, u), 0, e * 15); } else { const u = borne((e - TP) / (TA - TP)), q = e - TA; S.b3(lerp(2.3, zG - .03, u), lerp(sg * 78, -sg * 64, u), u < 1 ? Math.sin(u * 2) * 40 : Math.max(0, 36 - 260 * q * q), e * 17, u < 1 ? undefined : -zG - .01); }
      if (e < TF - .02) S.j3('moi', pasC(e < 0 ? t : e), 1, m0, { dos: 1 }); else if (e < TF + .1) S.j3('moi', 'frappe', 1, 0, { dos: 1 }); else if (e < X.T.TR + .05) S.j3('moi', bon ? pasC(e) : 'suivi', 1, 0, { dos: 1 }); else if (bon) { const [x, y] = S.loin(1, 0); S.fetee(e - TA - .05, x, y, 1.3, 10); } else S.j3('moi', 'decu', 1, 0, { dos: 1 });
    } },

  talonnade: { c: 'att', q: TOUT, ic: 'chaussure', am: 1, nom: X => `Centre ${deQui(X.ami)}, dos au but : talonnade !`, nom2: X => `${X.ami} centre : talonnade !`, bt: 'Talonner', dit: ['Quelle talonnade !', 'Du talon, sans regarder !'], T: { TF: 1.08, VOL: .34, sons: [[.3, 'passe'], [1.08, 'frappe']] }, force: 3,
    f(S, e, X, t) {
      const { cx, yg, W } = S, k = X.cote, { TF, TR } = X.T, sol = yg + 47, mx = cx - k * 10, P = [mx + k * 9, sol - 7], A = [cx + k * (W / 2 - 13), yg + 30], g = k > 0 ? 'G' : '', p0 = [A[0] - k * 9, A[1] + 3], d = e - TF;
      S.j('ami0', e < 0 ? 'debout' : e < .24 ? 'arme' + g : e < .4 ? 'frappe' + g : e < TR ? 'suivi' + g : X.bon ? pasDe(e, .17, ['joie', 'joie2']) : 'decu', A[0], A[1], { dos: 1, nom: X.ami });
      S.j('adv0', e < 0 ? 'garde2' : e < TF ? pasL(e, -k, 9) : X.bon ? 'decu' : 'joie2', suit(e, [[0, cx + k * 14], [TF - .1, cx + k * 22]]), yg + 22, { tour: -k * .5, hum: 'mechant' });
      if (e < TF) { S.plonge('goal', -1, t, {}); const u = borne((e - .3) / (TF - .3)); S.b({ x: lerp(p0[0], P[0], u), y: lerp(p0[1], P[1], u) - Math.abs(Math.sin(u * 9)) * 5 * (1 - u), r: 4 + .5 * u, a: e > 0 ? e * 14 : .6, sol: lerp(p0[1] + 4, sol + 1, u) }, sol + 1); } else S.tir(e, X, t, P, { arc: X.haut ? 6 : 1, sol0: sol + 1, r0: 4.4 });
      if (e < .4) S.attend('moi', mx, sol, t, { s: 1.2, p: 'hanches', nom: e < 0 ? X.moi : 0 }); else if (d < -.13) S.j('moi', pasDe(e, .15, ['garde2', 'garde']), mx, sol, { s: 1.2, tour: k * .8 }); else if (e < TR + .06) S.j('moi', 'talon' + (k > 0 ? '' : 'G'), mx, sol, { s: 1.2, tour: -k * .8, ang: k * .16 }); else if (X.bon) S.fetee(e - TR - .06, mx, sol + 4, 1.25); else S.j('moi', 'decu', mx, sol, { s: 1.2 }); S.mottes(P[0], sol + 2, d);
    } },

  foulard: { c: 'att', q: TOUT, ic: 'chaussure', nom: () => 'Tente le coup du foulard !', bt: 'Croiser', dit: ['Le coup du foulard !', 'La jambe derrière l’autre !'], T: { TF: 1.05, VOL: .5 }, force: 3,
    f(S, e, X, t) {
      const { cx, yg } = S, k = X.cote, { TF, TR } = X.T, P = [cx + k * 6, yg + 48], g = k > 0 ? '' : 'G', arr = [P[0] + k * 10, P[1] + 8], dep = [cx + k * 44, yg + 74], o = { dos: 1, s: 1.25 };
      const a = suit(e, [[0, [cx - k * 22, yg + 22]], [TF - .1, [cx - k * 15, yg + 31]]]); S.j('adv0', e < 0 ? 'garde2' : e < TF - .1 ? pasL(e, k, 8) : e < TR ? 'tacle' + (k > 0 ? '' : 'G') : X.bon ? 'decu' : 'joie2', a[0], a[1], { tour: k * .5, large: 1, hum: 'mechant' });
      if (e < TF) { S.plonge('goal', -1, t, {}); const w = suit(e, [[0, [cx + k * 30, yg + 60]], [TF - .3, [P[0] + k * 2, P[1]]], [TF, P]]); S.b({ x: w[0], y: w[1] - Math.abs(Math.sin(e * 8)) * (e > 0 ? 1.4 : 0), r: 4.5, a: e * 9, sol: w[1] + 4 }); } else S.tir(e, X, t, P, { arc: X.haut ? 17 : 8, courbe: k * 20, spin: 24 });
      if (e < 0) S.attend('moi', dep[0], dep[1], t, o); else if (e < TF - .14) { const u = borne(e / (TF - .14)), h = Math.floor(e * 11) % 2, y = lerp(dep[1], arr[1], u); S.j('moi', pasC(e), lerp(dep[0], arr[0], u), y - h, { ...o, sol: y }); } else if (e < TR + .06) S.j('moi', 'foulard' + g, arr[0], arr[1] - (e < TF + .1 ? 0 : 1), { ...o, sol: arr[1], ang: -k * .12 }); else if (X.bon) S.fetee(e - TR - .06, arr[0], arr[1] + 2, 1.25); else S.j('moi', 'decu', arr[0], arr[1], o); S.mottes(P[0], P[1] + 4, e - TF);
    } },

  petitpont: { c: 'att', vue: 'B', q: SANS_BUT, ic: 'chaussure', st: 'dri', nom: X => `${X.adv} écarte les jambes : petit pont !`, nom2: X => `Face à ${X.adv} : petit pont !`, bt: 'Glisser', dit: ['Petit pont !', 'Entre les jambes !'], T: { TF: 1.85, VOL: .42, TG: .74 }, perdu: ['Jambes fermées !', 'Le défenseur a serré les jambes'],
    prep(S, X) { if (!X.bon) X.T.TR = 1; X.T.TC = X.T.TR; X.T.sons = [[.02, 'elan'], [.74, 'passe'], ...(X.bon ? [[X.T.TF, 'frappe']] : [[.98, 'touche']])]; },
    f(S, e, X, t) {
      const { TF, TA } = X.T, sg = X.sg, bon = X.bon, v = e < 0 ? t : e; S.dist = (e < 0 ? t : S.debut) * .5 + (bon ? 2.2 * Math.min(Math.max(0, e), TF) : 1.6 * Math.min(Math.max(0, e), .95)); const zG = bon ? suit(e, [[0, 6.6], [TF, 3.3]]) : suit(e, [[0, 6.6], [1, 5.6]]);
      S.ligne3(zG); S.ligne3(zG - 1.1, -200, 200); S.but3(zG, bon && e > TA ? [-sg * 60, 40, Math.exp(-(e - TA) * 3.4) * Math.cos((e - TA) * 13)] : null);
      { const u = borne((e - TF) / (TA - TF)), pl = bon && e > TF; S.j3('goal', pl ? 'etire' : 'garde2', zG - .02, pl ? sg * 46 * sortie(u) : Math.sin(t * 1.4) * 12, { ang: pl ? sg * 1.3 * sortie(u) : 0, dy: pl ? 6 * u : 0, sansOmbre: 1 }); }
      const az = suit(e, [[0, 3], [.6, 1.62], [1, 1.42], [1.4, bon ? .5 : 1.3]]), ax = suit(e, [[0, X.cote * 26], [.5, sg * 6, doux]]) + (bon ? sg * 14 * borne((e - 1.06) / .3) : 0), ouvert_ = e > .46 && (bon ? e < 1.16 : e < .86);
      if (az > .62) S.j3('adv0', e < 0 ? pasDe(t, .3, ['garde', 'garde2']) : ouvert_ ? 'siu' : e < .46 ? pasL(e, -X.cote, 9) : bon ? 'decu' : 'mur1', az, ax + (e < 0 ? Math.sin(t * 2.2) * 9 : 0), { nom: e < .8 ? X.adv : 0, col: '#ff9a8a', hum: bon && e > .9 ? 'crie' : 'mechant', tour: bon && e > .9 ? sg * .8 : 0 });
      const mx = suit(e, [[0, -X.cote * 20], [.5, -sg * 26, doux], [.76, -sg * 28], [1.12, bon ? -sg * 56 : -sg * 30, doux], [1.62, bon ? 6 : -sg * 30, doux]]), b0 = -sg * 27 + 7, w = Math.abs(Math.sin(v * (e < 0 ? 5 : 9)));
      if (!bon && e > .98) S.j3('moi', 'decu', 1, mx, { dos: 1 }); else if (e < TF - .1) S.j3('moi', e > .68 && e < .82 ? 'frappe' : pasC(v, e < 0 ? 5 : 11), 1, mx, { dos: 1, dy: -Math.floor(v * 11) % 2 }); else if (e < TF - .01) S.j3('moi', 'arme', 1, mx, { dos: 1 }); else if (e < TF + .07) S.j3('moi', 'frappe', 1, mx, { dos: 1 }); else if (e < TA + .06) S.j3('moi', 'suivi', 1, mx, { dos: 1 }); else { const [x, y] = S.loin(1, mx); S.fetee(e - TA - .06, x, y, 1.3, 10); }
      if (e < .74) S.b3(.98 + .07 * w, mx + 7 * (1 - borne((e - .5) / .2)), 0, v * 12, .5); else if (!bon) { const u = borne((e - .74) / .22), q = Math.max(0, e - .96); S.b3(q ? 1.4 - q * .2 : lerp(1, 1.42, u), lerp(b0, sg * 5, u) + sg * q * 88, q ? Math.abs(Math.sin(q * 7)) * 13 * Math.exp(-q) : 0, e * 13); }
      else if (e < TF) { const z = suit(e, [[.74, 1], [.94, 1.5], [1.14, 2.05, sortie], [1.62, 1.02, doux], [TF, .98]]), x = suit(e, [[.74, b0], [.94, sg * 6], [1.14, sg * 12], [1.62, 13], [TF, 14]]); S.b3(z, x, 0, e * 14, e > 1.45 ? .5 : -z + .02); }
      else { const u = borne((e - TF) / (TA - TF)), q = e - TA, z = lerp(.95, zG - .03, u), h = u < 1 ? Math.sin(u * 1.9) * 52 : Math.max(0, 40 - 260 * q * q); S.b3(z, lerp(14, -sg * 60, u), h, e * 17, u < 1 ? undefined : -zG - .01); }
    } },

  roulette: { c: 'att', vue: 'B', q: SANS_BUT, ic: 'chaussure', st: 'dri', nom: X => `${X.adv} te fonce dessus : roulette !`, nom2: X => `Face à ${X.adv} : roulette !`, bt: 'Tourner', dit: ['La roulette !', 'Le défenseur est perdu !'], T: { TF: 1.9, VOL: .42, TG: .74 }, perdu: ['Ballon perdu !', 'Le défenseur a coupé ta roulette'],
    prep(S, X) { if (!X.bon) X.T.TR = 1.08; X.T.TC = X.T.TR; X.T.sons = [[.02, 'elan'], [.74, 'crochet'], [1, 'crochet'], ...(X.bon ? [[X.T.TF, 'frappe']] : [])]; },
    f(S, e, X, t) {
      const { TF, TA } = X.T, sg = X.sg, bon = X.bon, v = e < 0 ? t : e; S.dist = (e < 0 ? t : S.debut) * .5 + (bon ? 2.1 * Math.min(Math.max(0, e), TF) : 2 * Math.min(Math.max(0, e), 1)); const zG = bon ? suit(e, [[0, 6.6], [TF, 3.3]]) : suit(e, [[0, 6.6], [1, 5.3]]);
      S.ligne3(zG); S.ligne3(zG - 1.1, -200, 200); S.but3(zG, bon && e > TA ? [-sg * 60, 40, Math.exp(-(e - TA) * 3.4) * Math.cos((e - TA) * 13)] : null);
      { const u = borne((e - TF) / (TA - TF)), pl = bon && e > TF; S.j3('goal', pl ? 'etire' : 'garde2', zG - .02, pl ? sg * 46 * sortie(u) : Math.sin(t * 1.4) * 12, { ang: pl ? sg * 1.3 * sortie(u) : 0, dy: pl ? 6 * u : 0, sansOmbre: 1 }); }
      const az = suit(e, [[0, 3.4], [.72, 1.55], [1.24, bon ? .5 : 1.16]]), ax = suit(e, [[0, X.cote * 34], [.5, sg * 4, doux], [.8, bon ? 0 : sg * 6], [1.16, bon ? -sg * 40 : sg * 24, sortie]]), at = e > .76;
      if (az > .62) S.j3('adv0', e < 0 ? pasDe(t, .3, ['garde', 'garde2']) : at ? 'tacle' + ((bon ? -sg : sg) > 0 ? '' : 'G') : pasC(e), az, ax + (e < 0 ? Math.sin(t * 2.2) * 9 : 0), { nom: e < .8 ? X.adv : 0, col: '#ff9a8a', hum: 'mechant', large: at, prof: at && az < 1 ? 3 : -az });
      const mx = suit(e, [[0, -X.cote * 22], [.5, 0, doux], [.72, -sg * 3], [1.3, bon ? sg * 50 : sg * 12, doux], [TF, bon ? sg * 26 : sg * 12, doux]]), tu = borne((e - .68) / .62);
      if (!bon && e > 1.04) { const w = e - 1.04; S.j3('moi', 'fierte', 1, mx, { ang: sg * 1.5 * Math.min(1, w * 3.4), dy: 18 * Math.min(1, w * 3.4), dos: 1, plat: 1, s: 1.3 }); S.b3(1.1 + w * .5, sg * 18 + sg * w * 120, Math.abs(Math.sin(w * 7)) * 14 * Math.exp(-w), e * 14); return; }
      if (tu > 0 && tu < 1) { const [p, o] = [['lat1', { dos: 1 }], ['talon', { tour: sg }], ['danse3', {}], ['talonG', { tour: -sg }], ['lat2', { dos: 1 }]][Math.floor(tu * 5)]; S.j3('moi', p, 1, mx, { ...o, ang: sg * .1, dy: -Math.sin(tu * Math.PI) * 2 }); }
      else if (e < TF - .1) S.j3('moi', pasC(v, e < 0 ? 5 : 11), 1, mx, { dos: 1, dy: -Math.floor(v * 11) % 2 }); else if (e < TF - .01) S.j3('moi', 'arme', 1, mx, { dos: 1 }); else if (e < TF + .07) S.j3('moi', 'frappe', 1, mx, { dos: 1 }); else if (e < TA + .06) S.j3('moi', 'suivi', 1, mx, { dos: 1 }); else { const [x, y] = S.loin(1, mx); S.fetee(e - TA - .06, x, y, 1.3, 10); }
      if (e < TF) { const w = Math.abs(Math.sin(v * (e < 0 ? 5 : 9))), a = tu * 6.283; if (tu > 0 && tu < 1) S.b3(1 + Math.sin(a) * .07, mx + sg * 11 * Math.cos(a) * (sg > 0 ? 1 : -1) * sg, 0, e * 18, Math.sin(a) > 0 ? -1.04 : .5); else S.b3(.98 + .07 * w, mx + 9, 0, v * 13, .5); }
      else { const u = borne((e - TF) / (TA - TF)), q = e - TA, z = lerp(.95, zG - .03, u), h = u < 1 ? Math.sin(u * 1.9) * 52 : Math.max(0, 40 - 260 * q * q); S.b3(z, lerp(mx + 8, -sg * 60, u), h, e * 17, u < 1 ? undefined : -zG - .01); }
    } },

  sombrero: { c: 'att', q: TOUT, ic: 'chaussure', st: 'dri', nom: X => `${X.adv} te bloque : passe par-dessus !`, nom2: X => `Sombrero sur ${X.adv} !`, bt: 'Lever', dit: ['Le sombrero !', 'Par-dessus sa tête, et au fond !'], T: { TF: 1.62, VOL: .34, sons: [[.02, 'elan'], [.5, 'passe'], [1.62, 'frappe']] }, force: 3,
    f(S, e, X, t) {
      const { cx, yg } = S, k = X.cote, { TF, TR } = X.T, D = [cx - k * 2, yg + 45], M = [cx - k * 5, yg + 74], P = [cx + k * 13, yg + 23], B0 = [cx - k * 1, yg + 68], g = k > 0 ? '' : 'G', arr = [P[0] - k * 11, P[1] + 11], d = e - .5;
      const h = d > .16 && d < .56 ? Math.sin((d - .16) / .4 * Math.PI) * 9 : 0; const ax = suit(e, [[1.06, D[0]], [1.6, cx - k * 60, doux]]); S.j('adv0', e < 0 ? 'garde2' : e < .42 ? pasDe(e, .14, ['garde', 'garde2']) : h > 1 ? 'detente' : e < 1.06 ? 'garde2' : e < 1.6 ? pasL(e, -k, 9) : e < TR ? 'debout' : X.bon ? 'decu' : 'joie2', ax + (e < 0 ? Math.sin(t * 2.4) * 4 : 0), D[1] - h, { sol: D[1], s: 1.12, dos: d > .62 && e < 1.06, tour: e > 1.06 ? k * .8 : 0, hum: h > 1 ? 'crie' : e > 1.06 ? '' : 'mechant', nom: e < .5 ? X.adv : 0, col: '#ff9a8a' });
      if (e < TF) S.plonge('goal', -1, t, {}); else S.tir(e, X, t, P, { arc: X.haut ? 7 : 1, sol0: P[1] + 4, r0: 3.9 });
      if (e < .5) { const u = borne(e / .42), b = [lerp(cx - k * 26, B0[0], u), lerp(yg + 82, B0[1], u)]; S.b({ x: b[0], y: b[1] - Math.abs(Math.sin(e * 9)) * (e > 0 ? 1.4 : 0), r: 4.7, a: e * 9, sol: b[1] + 4 }); }
      else if (e < TF) { const u = borne(d / .72), v = Math.max(0, d - .72); if (u < 1) { const w = lerp(B0[1], P[1], u); S.b({ x: lerp(B0[0], P[0], u), y: w - Math.sin(u * Math.PI) * 88, r: 4.7 - .8 * u, a: e * 11, sol: w + 4 }, u < .42 ? D[1] + 30 : D[1] - 2); } else S.b({ x: P[0], y: P[1] + 1 - Math.abs(Math.sin(v * 7.8)) * 9, r: 3.9, a: e * 9, sol: P[1] + 4 }); }
      if (e < .42) { const u = borne(e / .42), y = lerp(yg + 92, M[1], u); if (e < 0) S.attend('moi', cx - k * 36, yg + 92, t, { dos: 1, s: 1.25 }); else S.j('moi', pasC(e), lerp(cx - k * 36, M[0], u), y, { dos: 1, s: 1.25 }); } else if (e < .64) S.j('moi', 'frappe' + g, M[0], M[1], { dos: 1, s: 1.25 });
      else if (e < TF - .1) { const p = suit(e, [[.64, M], [.95, [cx + k * 33, yg + 58], doux], [1.22, [cx + k * 32, yg + 42]], [TF - .1, arr, doux]]); S.j('moi', pasC(e, 13), p[0], p[1] - Math.floor(e * 13) % 2, { dos: 1, s: e < 1 ? 1.25 : 1.16, sol: p[1] }); }
      else S.elan(e, X, t, arr, arr, { g: g ? 1 : 0, s: 1.16 }); S.mottes(P[0], P[1] + 4, e - TF);
    } },

  olimpico: { c: 'att', q: TOUT, ic: 'ballon', nom: () => 'Corner : et si tu visais le but ?', nom2: () => 'Corner : vise le but !', bt: 'Enrouler', dit: ['Corner direct !', 'Personne ne l’a touché !'], T: { TF: .95, VOL: .95 }, force: 3,
    f(S, e, X, t) {
      const { cx, yg, W } = S, k = X.cote, { TF, TA, TR } = X.T, g = k < 0, P = [cx + k * (W / 2 - 25), yg + 27], arr = [P[0] - (g ? -11 : 11), P[1] + 8], F_ = [cx + (k > 0 ? W / 2 - 17 : 5 - W / 2), yg + 25], Q = [cx + k * 26, yg + 60], d = e - TF - .5;
      if (!S.taches) { const p = S.memo('drap', () => { const [b, ox, oy] = OBJETS_F.drapeau(.8, { c: '#e0412f' }); return { c: b.toile(), ox, oy }; }); S.L.push([F_[1] - 6, () => S.im(p.c, F_[0] - p.ox, F_[1] - p.oy)]); }
      for (const [r, x, y, H, dec] of [['adv0', cx + k * 20, yg + 24, 9, 0], ['ami0', cx - k * 16, yg + 34, 10, .06], ['adv1', cx - k * 34, yg + 27, 8, .12]]) { const u = (d - dec + .2) / .5, h = u > 0 && u < 1 ? Math.sin(u * Math.PI) * H : 0, ami = r === 'ami0'; if (e > TR + .06) S.reagit(r, e, x, y, ami === X.bon, {}); else S.j(r, h > 1 ? 'detente' : 'garde2', x + (e < 0 ? Math.sin(t * 3 + y) * 1.5 : 0), y - h, { sol: y, dos: ami, tour: ami ? 0 : k * .5 }); }
      S.tir(e, X, t, P, { arc: X.haut ? 46 : 32, courbe: k * 12, spin: 24, r0: 4.4, gardien: { x: cx + k * 14, tot: -.52 } }); S.mottes(P[0], P[1] + 4, e - TF);
      if (e < TR + .06 || !X.bon) S.elan(e, X, t, [arr[0] - k * 18, arr[1] + 26], arr, { g, s: 1.16 }); else if (e < TR + .36) { const u = (e - TR - .06) / .3; S.j('moi', pasC(e, 13), lerp(arr[0], Q[0], u), lerp(arr[1], Q[1], u), { s: 1.25, tour: -k, hum: 'content' }); } else S.fetee(e - TR - .36, Q[0], Q[1], 1.25);
    } },

  feinte: { c: 'att', q: TOUT, ic: 'chaussure', st: 'dri', nom: X => `${X.adv} se jette : fais semblant de tirer !`, nom2: () => 'Feinte de frappe !', bt: 'Feinter', dit: ['Quelle feinte !', 'Le défenseur est parti tout seul !'], T: { TF: 1.62, VOL: .36, sons: [[.02, 'elan'], [.72, 'glisse'], [.86, 'crochet'], [1.62, 'frappe']] },
    f(S, e, X, t) {
      const { cx, yg } = S, k = X.cote, { TF, TR } = X.T, P0 = [cx + k * 24, yg + 53], P = [cx - k * 8, yg + 49], g = k > 0, G = g ? 'G' : '', d = g ? 11 : -11, A0 = [P0[0] + d, P0[1] + 7], arr = [P[0] + d, P[1] + 7];
      const a = suit(e, [[0, [cx - k * 10, yg + 22]], [.62, [cx + k * 2, yg + 36]], [1.2, [cx + k * 58, yg + 50], sortie]]); S.j('adv0', e < 0 ? 'garde2' : e < .6 ? pasL(e, k, 9) : e < TR ? 'tacle' + (k > 0 ? '' : 'G') : X.bon ? 'decu' : 'joie2', a[0], a[1], { tour: e < .6 ? k * .5 : 0, large: 1, hum: e > .9 ? 'crie' : 'mechant', nom: e < .55 ? X.adv : 0, col: '#ff9a8a' });
      if (e < TF) { S.plonge('goal', -1, t, { x: cx + k * 10 * borne(e / .6) * (1 - borne((e - 1) / .5)) }); const b = suit(e, [[.8, P0], [1.26, P, doux]]); S.b({ x: b[0], y: b[1] - (e > .8 && e < 1.3 ? Math.abs(Math.sin(e * 12)) * 1.4 : 0), r: 4.6, a: e < .8 ? .6 : -k * e * 12, sol: b[1] + 4 }); } else S.tir(e, X, t, P, { arc: X.haut ? 11 : 3 });
      const o = { dos: 1, s: 1.25 }; if (e < 0) S.attend('moi', A0[0] + k * 22, A0[1] + 18, t, o); else if (e < .44) { const u = borne(e / .44), y = lerp(A0[1] + 18, A0[1], u); S.j('moi', pasC(e), lerp(A0[0] + k * 22, A0[0], u), y - Math.floor(e * 11) % 2, { ...o, sol: y }); } else if (e < .8) S.j('moi', 'arme' + G, A0[0], A0[1], o); else if (e < TF - .12) { const u = doux(borne((e - .8) / (TF - .96))); S.j('moi', pasL(e, -k, 10), lerp(A0[0], arr[0], u), lerp(A0[1], arr[1], u), o); } else S.elan(e, X, t, arr, arr, { g }); S.mottes(P[0], P[1] + 4, e - TF);
    } },

  lointain: { c: 'att', q: SANS_BUT, ic: 'ballon', nom: X => `${X.gardien} est loin de son but : tire d’ici !`, nom2: () => 'Tir du milieu du terrain !', bt: 'Tenter', dit: ['Du milieu du terrain !', 'Il l’a tenté, il l’a fait !'], T: { TF: .9, VOL: 1.5 }, force: 3.6,
    prep(S, X) { const b = S.but; X.haut = true; X.c = X.but ? [S.cx + X.sb * 24, b.yt + 22] : X.issue === 'arret' ? [S.cx + X.sb * 8, b.yt + 15] : [S.cx + X.sb * 18, b.yt - 13]; if (!X.but && X.issue === 'poteau') X.issue = 'dehors'; },
    f(S, e, X, t) {
      const { cx, yg } = S, { TF, TA, TR } = X.T, P = [cx + 3, yg + 72], arr = X.issue === 'arret' && !X.but, v = e - TF, y = suit(e, [[TF + .3, yg + 34], [TA - .18, yg + 7, doux]]), x = cx + X.sb * suit(e, [[TF + .3, 0], [TA, arr ? 8 : 12]]), h = Math.sin(borne((e - TA + .26) / .5) * Math.PI) * (arr ? 10 : 7);
      S.L.push([yg + 26, () => { if (S.taches) return; S.g.fillStyle = STADES[S.niv].craie; S.g.globalAlpha = .8; S.g.fillRect(0, Math.round((yg + 88) * FIN), S.W * FIN, 5); S.g.globalAlpha = 1; }]); // la ligne du milieu du terrain
      if (e < TF + .12) S.attend('goal', cx + Math.sin(t * .9) * 4, yg + 34, t, { p: 'hanches' }); else if (e < TF + .3) S.j('goal', 'montre2', cx, yg + 34, { hum: 'crie' }); else if (e < TA - .24) S.j('goal', pasC(e, 14), x, y, { dos: 1 }); else if (arr && e > TA + .24) S.j('goal', 'tient', x, y, { hum: 'fier' }); else if (e < TR + .2) S.j('goal', 'etire', x, y - h, { sol: y, hum: 'crie', dos: !arr }); else S.j('goal', X.but ? 'genoux' : 'debout', x, y, {});
      S.j('adv0', X.bon && e > TR ? 'decu' : e < TF ? 'garde2' : 'debout', cx - X.cote * 48, yg + 44, { tour: X.cote * .5 }); if (e > TR + .05) S.reagit('ami0', e, cx + X.cote * 52, yg + 52, X.bon, { dos: 1 }); else S.j('ami0', e < TF ? 'hanches' : 'montre2', cx + X.cote * 52, yg + 52, { dos: 1, nom: e < TF ? X.ami : 0 });
      const p = S.frappe(e, { p0: P, c: X.c, TF, TA, arc: Math.max(96, yg * .74), but: X.but, issue: X.issue, sg: X.sb, a0: X.a0, spin: 8, r0: 5, mains: arr && e > TA ? [x, e > TA + .24 ? y - 33 : y - h - 62] : null }); void p; void v;
      if (e > TF + .24 && e < TR + .06) S.attend('moi', cx - 8, yg + 80, t, { dos: 1, s: 1.36, p: 'debout' }); else S.elan(e, X, t, [cx - 40, yg + 96], [cx - 8, yg + 80], { s: 1.36 }); S.mottes(P[0], P[1] + 4, e - TF, null, 9, 1.4);
    } },

  grandpont: { c: 'att', vue: 'B', q: SANS_BUT, ic: 'chaussure', st: 'dri', nom: X => `${X.adv} te barre la route : grand pont !`, nom2: X => `Face à ${X.adv} : grand pont !`, bt: 'Pousser', dit: ['Le grand pont !', 'Le ballon d’un côté, toi de l’autre !'], T: { TF: 1.95, VOL: .42, TG: .76 }, perdu: ['Ballon perdu !', 'Le défenseur a suivi le ballon'],
    prep(S, X) { if (!X.bon) X.T.TR = 1.12; X.T.TC = X.T.TR; X.T.sons = [[.02, 'elan'], [.76, 'passe'], ...(X.bon ? [[X.T.TF, 'frappe']] : [[1.08, 'touche']])]; },
    f(S, e, X, t) {
      const { TF, TA } = X.T, sg = X.sg, bon = X.bon, v = e < 0 ? t : e; S.dist = (e < 0 ? t : S.debut) * .5 + (bon ? suit(e, [[0, 0], [.76, 1.5], [1.7, 4.4], [TF, 4.9]]) : 1.9 * Math.min(Math.max(0, e), 1.1)); const zG = bon ? suit(e, [[0, 6.8], [TF, 3.3]]) : suit(e, [[0, 6.8], [1.1, 5.6]]);
      S.ligne3(zG); S.ligne3(zG - 1.1, -200, 200); S.but3(zG, bon && e > TA ? [-sg * 60, 40, Math.exp(-(e - TA) * 3.4) * Math.cos((e - TA) * 13)] : null);
      { const u = borne((e - TF) / (TA - TF)), pl = bon && e > TF; S.j3('goal', pl ? 'etire' : 'garde2', zG - .02, pl ? sg * 46 * sortie(u) : Math.sin(t * 1.4) * 12, { ang: pl ? sg * 1.3 * sortie(u) : 0, dy: pl ? 6 * u : 0, sansOmbre: 1 }); }
      const az = suit(e, [[0, 3.2], [.76, 1.66], [1.3, bon ? .5 : 1.4]]), ax = suit(e, [[0, X.cote * 24], [.5, 0, doux], [.86, bon ? sg * 6 : sg * 12], [1.12, bon ? sg * 20 : sg * 46, doux], [1.6, bon ? sg * 20 : sg * 70]]);
      if (az > .62) S.j3('adv0', e < 0 ? pasDe(t, .3, ['garde', 'garde2']) : e < .8 ? pasL(e, -X.cote, 9) : bon ? (e < 1.02 ? 'garde2' : 'mainvisage') : e < 1.1 ? pasL(e, sg, 12) : pasC(e), az, ax + (e < 0 ? Math.sin(t * 2.2) * 9 : 0), { nom: e < .85 ? X.adv : 0, col: '#ff9a8a', hum: bon && e > .9 ? '' : 'mechant', tour: e > .8 ? sg * .9 : 0 });
      const mx = suit(e, [[0, -X.cote * 18], [.6, sg * 6, doux], [.76, sg * 6], [1.2, bon ? -sg * 54 : -sg * 26, doux], [1.76, bon ? 6 : -sg * 26, doux]]), b0 = sg * 6 + 8, w = Math.abs(Math.sin(v * (e < 0 ? 5 : 9)));
      if (!bon && e > 1.16) S.j3('moi', 'decu', 1, mx, { dos: 1 }); else if (e < TF - .1) S.j3('moi', e > .7 && e < .84 ? 'frappe' : pasC(v, e < 0 ? 5 : e > .84 ? 14 : 11), 1, mx, { dos: 1, dy: -Math.floor(v * 11) % 2 }); else if (e < TF - .01) S.j3('moi', 'arme', 1, mx, { dos: 1 }); else if (e < TF + .07) S.j3('moi', 'frappe', 1, mx, { dos: 1 }); else if (e < TA + .06) S.j3('moi', 'suivi', 1, mx, { dos: 1 }); else { const [x, y] = S.loin(1, mx); S.fetee(e - TA - .06, x, y, 1.3, 10); }
      if (e < .76) S.b3(.98 + .07 * w, mx + 8, 0, v * 12, .5);
      else if (!bon) { if (e < 1.08) { const u = (e - .76) / .32; S.b3(lerp(1.02, 1.5, u), lerp(b0, sg * 48, u), 0, e * 14); } else S.b3(1.38 - (e - 1.08) * .1, ax + sg * 9, Math.abs(Math.sin(e * 9)) * 3, e * 14); }
      else if (e < TF) { const z = suit(e, [[.76, 1], [1.12, 2.1, sortie], [1.72, 1.02, doux], [TF, .98]]), x = suit(e, [[.76, b0], [1.12, sg * 98], [1.42, sg * 64], [1.72, 14, doux], [TF, 14]]); S.b3(z, x, 0, e * 14, e > 1.6 ? .5 : -z + .02); }
      else { const u = borne((e - TF) / (TA - TF)), q = e - TA, z = lerp(.95, zG - .03, u), h = u < 1 ? Math.sin(u * 1.9) * 52 : Math.max(0, 40 - 260 * q * q); S.b3(z, lerp(14, -sg * 60, u), h, e * 17, u < 1 ? undefined : -zG - .01); }
    } },

  elastique: { c: 'att', vue: 'B', q: SANS_BUT, ic: 'chaussure', st: 'dri', nom: X => `${X.adv} te bloque : fais un élastique !`, nom2: X => `Face à ${X.adv} : élastique !`, bt: 'Feinter', dit: ['L’élastique !', 'Dehors, dedans : passé !'], T: { TF: 1.85, VOL: .42, TG: .92 }, perdu: ['Ballon perdu !', 'Le défenseur n’a pas été trompé'],
    prep(S, X) { if (!X.bon) X.T.TR = 1.2; X.T.TC = X.T.TR; X.T.sons = [[.02, 'elan'], [.74, 'crochet'], [.92, 'crochet'], ...(X.bon ? [[X.T.TF, 'frappe']] : [])]; },
    f(S, e, X, t) {
      const { TF, TA } = X.T, sg = X.sg, bon = X.bon, v = e < 0 ? t : e; S.dist = (e < 0 ? t : S.debut) * .5 + (bon ? 2 * Math.min(Math.max(0, e), TF) : 1.9 * Math.min(Math.max(0, e), 1.1)); const zG = suit(e, [[0, 6.6], [TF, 3.3]]);
      S.ligne3(zG); S.ligne3(zG - 1.1, -200, 200); S.but3(zG, bon && e > TA ? [sg * 60, 40, Math.exp(-(e - TA) * 3.4) * Math.cos((e - TA) * 13)] : null);
      { const u = borne((e - TF) / (TA - TF)), pl = bon && e > TF; S.j3('goal', pl ? 'etire' : 'garde2', zG - .02, pl ? -sg * 46 * sortie(u) : Math.sin(t * 1.4) * 12, { ang: pl ? -sg * 1.3 * sortie(u) : 0, dy: pl ? 6 * u : 0, sansOmbre: 1 }); }
      // le défenseur attend, mord à la première touche, et tombe du mauvais côté
      const az = suit(e, [[0, 3.1], [.7, 1.5], [1.3, bon ? .5 : 1.2]]), ax = suit(e, [[.72, 0], [bon ? .98 : 1.16, -sg * (bon ? 34 : 2), sortie], [1.4, -sg * (bon ? 46 : 2)]]), chute = bon && e > .9;
      if (az > .62) S.j3('adv0', chute ? 'tacle' + (sg > 0 ? 'G' : '') : e > 1.04 && !bon ? 'tacle' + (sg > 0 ? '' : 'G') : pasDe(v, e < 0 ? .3 : .16, ['garde', 'garde2']), az, ax + (e < 0 ? Math.sin(t * 2.2) * 9 : 0), { nom: e < .8 ? X.adv : 0, col: '#ff9a8a', hum: chute ? 'crie' : 'mechant', large: e > .9, prof: e > .9 && az < 1 ? 3 : -az });
      const mx = suit(e, [[.62, 0], [.8, -sg * 9, doux], [1.12, bon ? sg * 34 : sg * 10, doux], [TF, bon ? sg * 20 : sg * 10, doux]]), bx = mx + suit(e, [[.72, 9], [.86, -sg * 25, sortie], [.95, -sg * 25], [1.08, sg * 24, sortie], [1.34, 9, doux]]);
      if (!bon && e > 1.12) { const w = e - 1.12; S.j3('moi', w < .2 ? 'lat1' : 'decu', 1, mx, { dos: 1 }); S.b3(1.16 + w * .6, sg * 20 - sg * w * 120, Math.abs(Math.sin(w * 7)) * 14 * Math.exp(-w), e * 14); return; }
      if (e > .7 && e < 1.14) S.j3('moi', e < .92 ? (sg > 0 ? 'latg2' : 'lat2') : sg > 0 ? 'lat1' : 'latg1', 1, mx, { dos: 1, ang: e < .9 ? -sg * .17 : sg * .17 });
      else if (e < TF - .1) S.j3('moi', pasC(v, e < 0 ? 5 : 11), 1, mx, { dos: 1, dy: -Math.floor(v * 11) % 2 }); else if (e < TF - .01) S.j3('moi', 'arme', 1, mx, { dos: 1 }); else if (e < TF + .07) S.j3('moi', 'frappe', 1, mx, { dos: 1 }); else if (e < TA + .06) S.j3('moi', 'suivi', 1, mx, { dos: 1 }); else { const [x, y] = S.loin(1, mx); S.fetee(e - TA - .06, x, y, 1.3, 10); }
      if (e < TF) S.b3(.98 + .05 * Math.abs(Math.sin(v * (e < 0 ? 5 : 9))), bx, 0, v * 13, .5); else { const u = borne((e - TF) / (TA - TF)), q = e - TA, z = lerp(.95, zG - .03, u), h = u < 1 ? Math.sin(u * 1.9) * 52 : Math.max(0, 40 - 260 * q * q); S.b3(z, lerp(mx + 8, sg * 60, u), h, e * 17, u < 1 ? undefined : -zG - .01); }
    } },

  gardienmonte: { c: 'att', q: TOUT, ic: 'gant', nom: () => 'Dernier corner : ton gardien monte !', nom2: () => 'Ton gardien monte !', bt: 'Centrer', dit: ['But… du gardien !', 'Il a traversé tout le terrain !'], T: { TF: 1.5, VOL: .32, TK: .55, sons: [[.02, 'elan'], [.55, 'frappe'], [1.5, 'frappe']] }, force: 3,
    f(S, e, X, t) {
      const { cx, yg, W } = S, k = X.cote, { TF, TK, TR } = X.T, g = k < 0, P = [cx + k * (W / 2 - 25), yg + 27], arr = [P[0] - (g ? -11 : 11), P[1] + 8], F_ = [cx + (k > 0 ? W / 2 - 17 : 5 - W / 2), yg + 25], R0_ = [cx + k * 26, yg + 60], sol = yg + 42, gx = cx - k * 8, Q_ = [gx + k * 3, sol - 80], d = e - TF, saut = (h, dec = 0) => { const u = (d + .3 + dec) / .62; return u > 0 && u < 1 ? Math.sin(u * Math.PI) * h : 0; };
      if (!S.taches) { const p = S.memo('drap', () => { const [b, ox, oy] = OBJETS_F.drapeau(.8, { c: '#e0412f' }); return { c: b.toile(), ox, oy }; }); S.L.push([F_[1] - 6, () => S.im(p.c, F_[0] - p.ox, F_[1] - p.oy)]); }
      for (const [r, x, y, h, dec] of [['adv0', gx + k * 22, yg + 32, 9, .04], ['adv1', gx - k * 24, yg + 28, 8, -.05], ['ami0', gx - k * 46, yg + 36, 7, .1]]) { const v = saut(h, dec), ami = r === 'ami0'; if (e > TR + .08) S.reagit(r, e, x, y, ami === X.bon, {}); else S.j(r, v > 1 ? 'detente' : 'garde2', x + (e < 0 ? Math.sin(t * 3 + y) * 1.5 : 0), y - v, { sol: y, dos: ami, tour: ami ? 0 : k * .5 }); }
      // le gardien arrive en courant de l'autre bout du terrain
      const v = saut(24), G0 = [gx - k * 30, yg + 104]; if (e < 0) S.attend('goalAmi', G0[0], G0[1], t, { dos: 1, s: 1.3, p: 'debout' }); else if (d < -.3) { const u = borne(e / (TF - .3)); S.j('goalAmi', pasC(e, 13), lerp(G0[0], gx, u), lerp(G0[1], sol, u) - Math.floor(e * 13) % 2, { dos: 1, sol: lerp(G0[1], sol, u) }); } else if (e < Math.max(TR + .1, TF + .32)) S.j('goalAmi', 'detente', gx, sol - v, { dos: 1, s: 1.16, sol }); else S.reagit('goalAmi', e, gx, sol, X.bon, { dos: !X.bon });
      if (e < TF) { S.plonge('goal', -1, t, {}); const u = borne((e - TK) / (TF - TK)); S.b(e < TK ? { x: P[0], y: P[1], r: 4.4, a: .6, sol: P[1] + 4 } : { x: lerp(P[0], Q_[0], u), y: lerp(P[1], Q_[1], u) - Math.sin(u * Math.PI) * 26, r: 4.4 + .3 * u, a: e * 13, sol: lerp(P[1] + 4, sol, u) }, e < TK ? undefined : yg + 50); } else S.tir(e, X, t, Q_, { arc: 0, sol0: sol, r0: 4.6 });
      S.mottes(P[0], P[1] + 4, e - TK);
      if (e < TR + .06 || !X.bon) S.elan(e, X, t, [arr[0] - k * 18, arr[1] + 26], arr, { g, s: 1.16, TF: TK }); else if (e < TR + .36) { const u = (e - TR - .06) / .3; S.j('moi', pasC(e, 13), lerp(arr[0], R0_[0], u), lerp(arr[1], R0_[1], u), { s: 1.25, tour: -k, hum: 'content' }); } else S.fetee(e - TR - .36, R0_[0], R0_[1], 1.25);
    } },

  adeux: { c: 'att', q: TOUT, ic: 'copain', am: 1, st: 'pas', nom: X => `Penalty… à deux, avec ${X.ami} !`, nom2: () => 'Un penalty à deux !', bt: 'Oser', dit: ['Le penalty à deux !', 'Personne ne l’avait vu venir !'], T: { TF: 1.72, VOL: .3, sons: [[.02, 'elan'], [.7, 'passe'], [1.2, 'passe'], [1.72, 'frappe']] },
    f(S, e, X, t) {
      const { cx, yg } = S, k = X.cote, { TF, TR } = X.T, P0 = [cx, yg + 46], A = [cx + k * 44, yg + 38], P = [cx - k * 5, yg + 26], g = k > 0, G = g ? 'G' : '', d = g ? 10 : -10, o = { dos: 1, s: 1.25 }, a0 = [P0[0] + d, P0[1] + 7], arr = [P[0] + d, P[1] + 8];
      // le copain surgit, et la redonne
      const pa = suit(e, [[.3, [cx + k * 78, yg + 84]], [1.02, [A[0] + k * 9, A[1] + 6], doux]]); if (e < .3) S.attend('ami0', pa[0], pa[1], t, { dos: 1, nom: e < 0 ? X.ami : 0 }); else if (e < 1.08) S.j('ami0', pasC(e, 12), pa[0], pa[1] - Math.floor(e * 12) % 2, { dos: 1, sol: pa[1] }); else if (e < TR + .06) S.j('ami0', e < 1.2 ? 'arme' : e < 1.28 ? 'frappe' : 'suivi', pa[0], pa[1], { dos: 1 }); else S.reagit('ami0', e, pa[0], pa[1], X.bon, { dos: !X.bon });
      const gx = suit(e, [[.8, cx], [1.24, cx + k * 27, doux], [TF, cx + k * 19]]); if (e < TF) { if (e > .8 && e < 1.24) S.j('goal', pasL(e, k), gx, yg - 1, { s: 1, z: yg + 1 }); else S.plonge('goal', -1, t, { x: gx }); const b = suit(e, [[.7, P0], [1.12, A], [1.2, A], [TF, P]]); S.b({ x: b[0], y: b[1], r: 4.6 - .4 * borne((P0[1] - b[1]) / 20), a: e < .7 ? .6 : e * 14, sol: b[1] + 4 }); } else S.tir(e, X, t, P, { arc: X.haut ? 9 : 3, gardien: { x: gx } });
      if (e < 0) S.attend('moi', a0[0] - k * 30, a0[1] + 22, t, o); else if (e < .6) { const u = borne(e / .6); S.j('moi', pasC(e, 9), lerp(a0[0] - k * 30, a0[0], u), lerp(a0[1] + 22, a0[1], u) - Math.floor(e * 9) % 2, { ...o, sol: lerp(a0[1] + 22, a0[1], u) }); } else if (e < .84) S.j('moi', e < .7 ? 'arme' + G : 'frappe' + G, a0[0], a0[1], o); else if (e < TF - .12) { const u = doux(borne((e - .84) / (TF - .98))); S.j('moi', pasC(e, 12), lerp(a0[0], arr[0], u), lerp(a0[1], arr[1], u) - Math.floor(e * 12) % 2, { ...o, sol: lerp(a0[1], arr[1], u) }); } else S.elan(e, X, t, arr, arr, { g }); S.mottes(P[0], P[1] + 4, e - TF);
    } },

  /* =============== EN DÉFENSE =============== */
  arret: { c: 'def', q: TOUT, ic: 'gant', st: 'arr', nom: X => `Penalty pour ${X.adv} : à toi les gants !`, nom2: X => `Penalty ${deQui(X.adv)} !`, bt: 'Plonger', dit: ['Quel arrêt !', 'Tu l’as sorti !'], T: { TF: 1, VOL: .42 },
    f(S, e, X, t) { const { cx, yg } = S, g = X.cote < 0, k = g ? -1 : 1, s = yg + 62; gardeMoi(S, e, X, t, [cx, yg + 46]); S.elan(e, X, t, [cx - 44 * k, s + 13], [cx - 11 * k, s - 9], { role: 'adv0', g, nom: e < 0 ? X.adv : 0, col: '#ff9a8a' }); S.mottes(cx, yg + 50, e - X.T.TF); } },

  reflexe: { c: 'def', q: TOUT, ic: 'gant', st: 'arr', nom: X => `Corner pour eux : ${X.adv} va sauter !`, nom2: X => `Corner : ${X.adv} va sauter !`, bt: 'Parer', dit: ['Réflexe énorme !', 'Une claquette de folie !'], T: { TF: 1.15, VOL: .34 },
    prep(S, X) { X.claquette = 1; },
    f(S, e, X, t) {
      const { cx, yg } = S, k = X.cote, { TF, TR } = X.T, sol = yg + 40, ax = cx - k * 8, P = [ax + k * 3, sol - 74], d = e - TF, v = d > -.3 && d < .3 ? Math.sin((d + .3) / .6 * Math.PI) * 17 : 0;
      corner(S, e, X, t, P, TF, 1); if (e < TF) S.plonge('moiG', -1, t, { nom: X.moi }); else gardeMoi(S, e, X, t, P, { sol0: sol, arc: 0 });
      S.j('ami0', e < 0 || Math.abs(d) > .3 ? 'garde2' : 'detente', ax + k * 26, yg + 34 - v * .4, { sol: yg + 34 }); S.j('adv1', e < 0 || Math.abs(d) > .3 ? 'garde2' : 'detente', ax - k * 30, yg + 46 - v * .5, { sol: yg + 46, dos: 1 });
      if (e > TR + .1) S.reagit('adv0', e, ax, sol, !X.bon, { dos: X.bon }); else S.j('adv0', v > 1 ? 'detente' : e < 0 ? 'debout' : pasC(e), ax - k * 16 * (1 - borne(e / (TF - .3))), sol - v, { sol, dos: 1, nom: e < TF ? X.adv : 0, col: '#ff9a8a' });
    } },

  face: { c: 'def', q: SANS_BUT, ic: 'gant', st: 'arr', nom: X => `${X.adv} arrive seul au but : sors !`, nom2: X => `${X.adv} est seul : sors !`, bt: 'Sortir', dit: ['Quelle sortie !', 'Tu as tout fermé !'], T: { TF: 1.1, VOL: .24 }, force: 3,
    prep(S, X) { X.zb = 'B' + X.zb[1]; X.c = S.zone(X.zb); },
    f(S, e, X, t) {
      const { cx, yg } = S, k = X.cote, { TF, TA, TR } = X.T, bon = X.bon, P = [cx + k * 6, yg + 44], y = suit(e, [[.15, yg - 1], [TF, yg + 17, doux]]), v = e - TF;
      S.elan(e, X, t, [cx + k * 40, yg + 92], [P[0] - 11, P[1] + 7], { role: 'adv0', nom: e < TF ? X.adv : 0, col: '#ff9a8a' });
      if (e < .15) S.plonge('moiG', -1, t, { nom: X.moi }); else if (v < -.12) S.j('moiG', pasC(e), cx, y, { nom: X.moi, hum: 'crie' }); else if (e < TR + .3 || !bon) S.j('moiG', bon || v < .2 ? 'etoile' : 'genoux', cx + (bon ? 0 : -X.sb * 5), y - (bon ? 0 : 0), { large: 1, hum: 'crie' }); else S.j('moiG', pasDe(e, .22, ['poing', 'muscles']), cx, y, { hum: 'crie', nom: X.moi });
      if (e < TF) { const u = borne(e / (TF - .1)), b = [lerp(cx + k * 40 + 10, P[0], u), lerp(yg + 86, P[1], u)]; S.b({ x: b[0], y: b[1] - Math.abs(Math.sin(e * 10)) * (e > 0 ? 2 : 0), r: 4.8, a: e * 12, sol: b[1] + 4 }); }
      else if (bon) { const u = borne(v / (TA - TF)), q = Math.max(0, e - TA), c = [cx + X.sg * 13, yg - 12]; S.b({ x: lerp(P[0], c[0], u) + X.sg * q * 105, y: lerp(P[1], c[1], u) - (q ? Math.sin(Math.min(1, q * 1.5) * 3.14) * 20 - q * 34 : 0), r: 4.4, a: e * 15, sol: lerp(P[1] + 4, yg + 18, u) + q * 26 }, yg + 30); }
      else S.frappe(e, { p0: P, c: X.c, TF, TA: TA + .1, arc: 0, but: 1, sg: X.sb, a0: X.a0 });
      if (bon) S.mottes(cx + X.sg * 13, yg - 6, e - TA, ['#fffdf2', '#ffd23e'], 7, 1.2);
    } },

  poings: { c: 'def', q: TOUT, ic: 'gant', st: 'arr', nom: X => `Centre pour ${X.adv} : repousse aux poings !`, nom2: () => 'Centre : repousse aux poings !', bt: 'Boxer', dit: ['Boxé loin du danger !', 'Quelle sortie aérienne !'], T: { TF: 1.12, VOL: .3, sons: [[.3, 'passe']] }, force: 3,
    prep(S, X) { X.T.TG = X.T.TF; if (X.bon) { X.T.TA = X.T.TF + .02; X.T.TR = X.T.TF + .04; } else { X.T.TT = X.T.TF + .3; X.T.TA = X.T.TT + .26; X.T.TR = X.T.TA; X.T.sons = [[.3, 'passe'], [X.T.TT, 'frappe']]; X.zb = 'B' + (X.cote > 0 ? 'G' : 'D'); X.sb = -X.cote; X.c = S.zone(X.zb); X.haut = false; } },
    f(S, e, X, t) {
      const { cx, yg } = S, k = X.cote, { TF, TT, TA, TR } = X.T, bon = X.bon, sol = yg + 27, mx = cx + k * 6, P = [mx - k * 2, sol - 76], d = e - TF, h = d > -.24 && d < .3 ? Math.sin((d + .24) / .54 * Math.PI) * 20 : 0, y = suit(e, [[.42, yg - 1], [TF - .2, sol, doux]]);
      corner(S, e, X, t, P, bon ? TF : TF + .01);
      S.j('adv0', e > TR + .1 && !bon ? pasDe(e, .17, ['joie', 'joie2']) : h > 2 ? 'detente' : e < 0 ? 'debout' : e < TF - .24 ? pasC(e) : bon ? 'decu' : 'garde2', suit(e, [[0, cx - k * 34], [TF - .26, cx - k * 17]]), sol + 12 - h * .75, { sol: sol + 12, dos: 1, nom: e < TF ? X.adv : 0, col: '#ff9a8a' });
      S.j('ami0', e < 0 || h < 2 ? 'garde2' : 'detente', cx + k * 34, sol + 8 - h * .5, { sol: sol + 8 });
      const ax = cx - k * 52, ay = sol + 4; S.j('adv1', !bon && e > TT - .16 && e < TT + .14 ? 'detente' : !bon && e > TR + .06 ? 'joie' : e < 0 ? 'hanches' : 'garde2', ax, ay - (!bon && e > TT - .16 && e < TT + .14 ? 6 : 0), { sol: ay, dos: 1, nom: !bon && e > TF ? X.adv1 : 0, col: '#ff9a8a' });
      if (e < .42) S.plonge('moiG', -1, t, { nom: X.moi }); else if (bon && e > TF + .7) S.j('moiG', pasDe(e, .22, ['poing', 'muscles']), mx, sol, { hum: 'crie', nom: X.moi }); else S.j('moiG', d < -.24 ? pasC(e) : h > 1 ? 'boxeur' : bon ? 'garde2' : 'decu', mx - (d < -.24 ? k * 6 * (1 - borne((e - .42) / .4)) : 0), y - h, { sol: y, hum: 'crie', large: 1 });
      if (bon) { if (d >= 0) { const a = [mx + k * 8, 0]; S.b({ x: P[0] + k * d * 118, y: P[1] - 74 * d + 150 * d * d, r: 4.1 + d * 4.6, a: e * 18, sol: sol + 16 + d * 60 }, yg + 70); void a; S.mottes(P[0], P[1], d, ['#fffdf2', '#ffd23e'], 8, 1.4); } }
      else if (d >= 0) { const Q = [ax + k * 2, ay - 66]; if (e < TT) { const u = d / (TT - TF); S.b({ x: lerp(P[0], Q[0], u), y: lerp(P[1], Q[1], u) - Math.sin(u * Math.PI) * 9, r: 4.1, a: e * 13, sol: lerp(sol + 6, ay + 3, u) }, ay + 2); } else S.frappe(e, { p0: Q, c: X.c, TF: TT, TA, arc: 0, but: 1, sg: X.sb, a0: X.a0, r0: 4, sol0: ay }); }
    } },

  doublearret: { c: 'def', q: TOUT, ic: 'gant', st: 'arr', nom: X => `${X.adv} tire, ${X.adv1} suit : deux arrêts à faire !`, nom2: () => 'Deux tirs de suite : arrête-les !', bt: 'Repousser', dit: ['Double arrêt !', 'Deux arrêts de suite !'], T: { TF: 1.78, VOL: .3, sons: [[.02, 'elan'], [.5, 'frappe'], [.88, 'parade'], [1.78, 'frappe']] }, force: 3,
    f(S, e, X, t) {
      const { cx, yg, but } = S, k = X.cote, { TF, TR } = X.T, A = [cx + k * 36, yg + 50], M = [cx + k * but.l * .3, yg - 17], P = [cx - k * 20, yg + 42], g = k > 0;
      const a0 = [A[0] + (g ? 11 : -11), A[1] + 7]; if (e < .84) S.elan(e, { ...X, T: { ...X.T, TR: 1e9 } }, t, [A[0] + k * 24, A[1] + 24], a0, { role: 'adv0', TF: .5, g, nom: e < .5 ? X.adv : 0, col: '#ff9a8a' }); else if (e > TR + .06) S.reagit('adv0', e, a0[0], a0[1], !X.bon, { dos: 1, s: 1.25, ph: .1 }); else S.j('adv0', 'garde2', a0[0], a0[1], { dos: 1, s: 1.25 });
      let m = null; if (e < 1.22) m = S.plonge('moiG', e, t, { TF: .5, TA: .88, d: k, cible: M, nom: X.moi }); else if (e < 1.4) S.j('moiG', 'genoux', cx + k * 30, yg - 1, { z: yg + 1, hum: 'crie' }); else if (e < TF - .12) S.j('moiG', pasL(e, -k, 12), lerp(cx + k * 30, cx + k * 12, borne((e - 1.4) / (TF - 1.52))), yg - 1, { z: yg + 1, hum: 'crie', nom: X.moi }); else gardeMoi(S, e, X, t, P, { x: cx + k * 12, arc: X.haut ? 8 : 2 }); void m;
      if (e < .5) S.b({ x: A[0], y: A[1], r: 4.6, a: .6, sol: A[1] + 4 }); else if (e < .88) { const u = (e - .5) / .38; S.traine([3, 2, 1].map(i => { const q = Math.max(0, u - i * .07); return { x: lerp(A[0], M[0], q), y: lerp(A[1], M[1], q), r: 4 - q }; })); S.b({ x: lerp(A[0], M[0], u), y: lerp(A[1], M[1], u), r: 4.6 - 1.8 * u, a: e * 17, sol: lerp(A[1] + 4, yg, u) }); } else if (e < TF - .12) { const u = (e - .88) / (TF - .88); S.b({ x: lerp(M[0], P[0], u), y: lerp(M[1], P[1], u) - Math.abs(Math.sin(u * 5.6)) * 15 * (1 - u), r: 2.8 + 1.8 * u, a: e * 12, sol: lerp(yg + 5, P[1] + 4, u) }, lerp(yg + 5, P[1] + 4, u) + 2); }
      if (e > .88 && e < 1.4) S.mottes(M[0], M[1], e - .88, ['#fffdf2', '#ffd23e'], 7, 1.2);
      S.elan(e, X, t, [cx - k * 62, yg + 82], [P[0] + (g ? -11 : 11), P[1] + 8], { role: 'adv1', g: !g, deb: .7, nom: e < TF ? X.adv1 : 0, col: '#ff9a8a' }); if (e > TR) S.mottes(P[0], P[1] + 4, e - TF);
    } },

  scorpion: { c: 'def', q: SANS_BUT, ic: 'gant', st: 'arr', nom: X => `${X.adv} tire en cloche : fais le scorpion !`, nom2: () => 'Tir en cloche : le scorpion !', bt: 'Piquer', dit: ['Le coup du scorpion !', 'Des talons, au-dessus de la tête !'], T: { TF: .75, VOL: .9 }, force: 3.4,
    prep(S, X) { X.zb = 'H' + X.zb[1]; X.haut = true; X.c = X.bon ? [S.cx, S.yg - 34] : [S.cx + X.sb * 9, S.but.yt + 13]; X.T.TG = X.T.TF + X.T.VOL; },
    f(S, e, X, t) {
      const { cx, yg } = S, { TF, TA } = X.T, bon = X.bon, sol = yg + 9, d = e - TA, y = suit(e, [[TF + .3, yg - 1], [TA - .24, sol, doux]]);
      S.elan(e, X, t, [cx - 40, yg + 90], [cx - 9, yg + 66], { role: 'adv0', nom: e < TF ? X.adv : 0, col: '#ff9a8a' }); S.mottes(cx + 2, yg + 62, e - TF);
      if (e < TF + .3) S.plonge('moiG', -1, t, { nom: X.moi }); else if (d < -.24) S.j('moiG', pasC(e), cx, y, { nom: X.moi, hum: 'crie' }); else if (d < -.12) S.j('moiG', 'boule', cx, sol, { hum: 'crie', large: 1 }); else if (d < .34) S.j('moiG', 'scorpion', cx, sol - Math.sin(borne((d + .12) / .46) * Math.PI) * 9, { sol, hum: 'crie', large: 1 });
      else if (!bon) S.j('moiG', d < .8 ? 'genoux' : 'decu', cx, sol, {}); else S.j('moiG', d < .5 ? 'genoux' : pasDe(e, .22, ['poing', 'muscles']), cx, sol, { hum: 'crie', nom: d > .5 ? X.moi : 0 });
      if (d < 0 || !bon) S.frappe(e, { p0: [cx + 2, yg + 58], c: X.c, TF, TA, arc: 42, but: !bon, sg: X.sb, a0: X.a0, spin: 6 }); else { S.b({ x: X.c[0] + X.sg * d * 74, y: X.c[1] - 96 * d + 170 * d * d, r: 2.9 + d * 4.6, a: e * 16, sol: sol + 6 + d * 66 }, yg + 60); S.mottes(X.c[0], X.c[1], d, ['#fffdf2', '#ffd23e'], 9, 1.4); }
    } },

  ligne: { c: 'def', q: SANS_BUT, ic: 'bouclier', st: 'tac', nom: X => `Ton gardien est battu : sauve le but !`, nom2: () => 'Sauve le but !', bt: 'Sauver', dit: ['Sauvé sur la ligne !', 'Quel retour !'], T: { TF: .6, VOL: .8 },
    prep(S, X) { X.c = [S.cx - X.cote * 24, S.yg - 9]; X.sb = -X.cote; X.T.TG = X.T.TF + X.T.VOL; },
    f(S, e, X, t) {
      const { cx, yg } = S, k = X.cote, { TF, TA, TR } = X.T, c = X.c, bon = X.bon, sol = yg + 3, v = e - TA; S.corps('goalAmi', k * 1.57, .4, cx + k * 34, yg + 26, { z: yg - .2 });
      S.elan(e, X, t, [cx + k * 6, yg + 76], [cx - k * 2 - 11, yg + 50], { role: 'adv0', nom: e < TF ? X.adv : 0, col: '#ff9a8a' });
      const x0 = cx + k * 74, x1 = c[0] + k * (bon ? 21 : 34); if (e < 0) S.attend('moi', x0, sol, t, { s: 1, nom: X.moi, tour: -k, p: 'debout', z: yg + 2 }); else if (v < -.12) { const u = borne((e - .25) / (TA - .37)); S.j('moi', pasL(e, -k, 13), lerp(x0, x1, u), sol, { s: 1, nom: X.moi, hum: 'crie', z: yg + 2 }); } else if (v < .3 || !bon) S.j('moi', bon ? 'volee' + (k > 0 ? 'G' : '') : v < .5 ? 'tacle' + (k > 0 ? 'G' : '') : 'decu', x1, sol, { s: 1, hum: 'crie', large: 1, z: yg + 2 }); else S.j('moi', pasDe(e, .22, ['poing', 'muscles']), x1, sol + 2, { s: 1.02, hum: 'crie', nom: X.moi, z: yg + 2 });
      if (e < TA || !bon) S.frappe(e, { p0: [cx - k * 2, yg + 44], c, TF, TA, arc: 10, but: !bon, sg: -k, a0: X.a0, spin: 11 }); else S.b({ x: c[0] - k * v * 60, y: c[1] - 95 * v + 150 * v * v, r: 2.8 + v * 4.4, a: e * 16, sol: yg + 6 + v * 56 }, yg + 40);
      if (bon) S.mottes(c[0], c[1], v, ['#fffdf2', '#ffd23e'], 7, 1.2);
    } },

  mur: { c: 'def', q: SANS_BUT, ic: 'bouclier', am: 1, st: 'tac', nom: X => `Coup franc ${deQui(X.adv)} : tu es dans le mur`, nom2: () => 'Coup franc : tu es dans le mur', bt: 'Bloquer', dit: ['Contré !', 'Le mur a tenu !'], T: { TF: 1, VOL: .56 },
    prep(S, X) { X.zb = 'H' + X.zb[1]; X.haut = true; X.c = S.zone(X.zb); if (X.bon) X.T.TA = X.T.TF + .27; X.T.TG = X.T.TF + .14; },
    f(S, e, X, t) {
      const { cx, yg } = S, k = X.cote, { TF, TA } = X.T, bon = X.bon, p0 = [cx + k * 24, yg + 56], v = e - TF, h = v > -.03 && v < .52 ? Math.sin((v + .03) / .55 * Math.PI) : 0, mx = cx + k * 18, g = k < 0;
      for (const [r, x, H] of [['ami0', -15, 8], ['moi', 0, bon ? 17 : 7], ['ami1', 15, 8]]) S.j(r, bon && e > TA + .35 ? (r === 'moi' ? pasDe(e, .22, ['poing', 'muscles']) : 'joie2') : h > .1 ? (r === 'moi' && bon ? 'detente' : 'mur2') : e > X.T.TR && !bon ? 'decu' : 'mur1', mx + x, yg + 19 - h * H, { sol: yg + 19, s: 1.07, tour: k * .5, nom: r === 'moi' ? X.moi : 0, hum: r === 'moi' && h > .1 ? 'crie' : '' });
      if (bon) { S.plonge('goalAmi', -1, t, { x: cx - k * 34 }); const m = [mx, yg - 53], u = borne(v / .27), q = Math.max(0, e - TA); S.b(e < TF ? { x: p0[0], y: p0[1], r: 4.6, a: .6, sol: p0[1] + 4 } : { x: lerp(p0[0], m[0], u) - k * q * 48, y: lerp(p0[1], m[1], u) - Math.sin(u * 3) * 5 - 60 * q + 190 * q * q, r: 4.6 - .8 * u + q * 2.4, a: e * 17, sol: lerp(p0[1] + 4, yg + 20, u) + q * 44 }, e < TF ? undefined : yg + 45); S.mottes(m[0], m[1], q || -1, ['#fffdf2', '#ffd23e'], 7, 1.2); }
      else { S.plonge('goalAmi', e, t, { x: cx - k * 34, TF, TA, d: X.sb, cible: [X.c[0] - X.sb * 14, X.c[1] + 12] }); S.frappe(e, { p0, c: X.c, TF, TA, arc: 32, courbe: -k * 24, but: 1, sg: X.sb, a0: X.a0, spin: 26 }); }
      S.elan(e, X, t, [p0[0] - 42 * (g ? -1 : 1), p0[1] + 18], [p0[0] - 11 * (g ? -1 : 1), p0[1] + 7], { role: 'adv0', g, nom: e < 0 ? X.adv : 0, col: '#ff9a8a' }); S.mottes(p0[0], p0[1] + 4, v);
    } },

  tacle: { c: 'def', vue: 'B', q: SANS_BUT, ic: 'chaussure', st: 'tac', nom: X => `${X.adv} arrive balle au pied`, bt: 'Tacler', dit: ['Quel tacle !', 'Tacle propre !'], T: { TF: .95, VOL: .1, TG: .95, TA: 1.02, TR: 1.05, sons: [[.02, 'elan'], [.92, 'glisse']] },
    f(S, e, X, t) {
      const sg = X.sg, bon = X.bon, v = Math.max(0, e); S.dist = t * .15; S.ligne3(6.8); S.but3(6.8); S.j3('goal', 'garde2', 6.78, Math.sin(t) * 10, { sansOmbre: 1 });
      const k = X.cote, cote = sg * 22, z = suit(e, [[0, 3.8], [.95, 1.3], [1.35, bon ? 1.02 : .55]]), feinte = Math.sin((e < 0 ? t * 1.6 : 1.2 + e * 7)) * (e < .7 ? 20 : 0), ax = suit(e, [[0, feinte + k * 52], [.55, feinte], [.92, bon ? cote : -cote * .4], [1.3, bon ? cote * 1.4 : -cote * 2.6]]);
      if (z > .6) { if (bon && e > 1.02) { const q = borne((e - 1.02) / .34); S.j3('adv0', 'fierte', z, ax, { ang: sg * 1.55 * q, dy: 17 * q - Math.sin(q * 3.14) * 12, hum: 'crie', plat: q > .7, prof: 1.5 }); } else S.j3('adv0', pasC(e < 0 ? t : e), z, ax, { hum: 'mechant', nom: e < .9 ? X.adv : 0, col: '#ff9a8a', tour: Math.sign(ax) * .5 }); }
      const mx = suit(e, [[0, -k * 24], [.4, 0, doux], [.72, cote * .3], [1, cote * 1.1, sortie]]); if (e < .74) S.j3('moi', e < 0 ? pasDe(t, .3, ['garde', 'garde2']) : pasL(e, Math.sin(e * 9) > 0 ? 1 : -1, 9), 1, mx, { dos: 1, nom: X.moi }); else if (!bon || e < 1.34) S.j3('moi', e > 1.5 ? 'decu' : 'tacle' + (sg > 0 ? '' : 'G'), 1, mx - (e > 1.5 ? 0 : sg * 10), { dos: 1, large: 1, prof: 2 }); else S.j3('moi', pasDe(e, .22, ['poing', 'muscles']), 1, mx - sg * 8, { hum: 'crie', nom: X.moi, prof: 2 });
      if (bon && e > .98) { const q = e - .98; S.b3(1.02 + Math.min(.1, q * .3), cote * 1.2 - sg * Math.min(24, q * 60), Math.abs(Math.sin(q * 6)) * 24 * Math.exp(-q * 2.4), e * 9, 3); } else if (z > .6) S.b3(z - .1, ax + 8 * Math.sin((e < 0 ? t : e) * 11), 0, (e < 0 ? t : e) * 12, -z + .12); if (bon && e > .98) { const [x, y] = S.loin(1.02, cote * 1.1); S.mottes(x, y, e - .98, null, 9, 1.5); }
    } },

  horsjeu: { c: 'def', q: TOUT, ic: 'bouclier', am: 1, st: 'tac', nom: X => `${X.adv} part dans ton dos : piège du hors-jeu !`, nom2: () => 'Piège du hors-jeu !', bt: 'Monter', dit: ['Hors-jeu !', 'Le drapeau est levé !'], T: { TF: .95, VOL: .5, TG: .62 },
    prep(S, X) { const T = X.T; T.TA = X.bon ? 1.4 : 1.95; T.TR = X.bon ? 1.5 : 1.95; T.sons = [[.62, 'elan'], [.95, 'passe'], ...(X.bon ? [[1.42, 'sifflet']] : [[1.6, 'frappe']])]; },
    f(S, e, X, t) {
      const { cx, yg, W } = S, k = X.cote, bon = X.bon, { TF, TR } = X.T, u = doux(borne((e - .5) / .36)), bas = yg + 20, haut_ = yg + 50, y = lerp(bas, haut_, u), traine_ = !bon, A = [cx - k * 58, yg + 88], B = [cx + k * 26, yg + 30], fige = Math.max(0, e - TF);
      // la ligne de défense monte d'un seul coup ; si l'un traîne, le piège rate
      const lx = [[-34, 'ami0'], [0, 'moi'], [35, 'ami1']], fin = lerp(bas, haut_, borne((TF - .5) / .36)), yl = traine_ && e > .5 ? bas + 2 : y; if (!S.taches && e > .4) S.L.push([yg + 3, () => { const g = S.g, Y = Math.round(yl + 1) * FIN, bien = bon && e > TF; g.globalAlpha = Math.min(1, (e - .4) * 5) * .9; g.fillStyle = e > TF ? (bien ? '#5fe08a' : '#ff6a5a') : '#ffd23e'; for (let x = 3; x < W; x += 9) g.fillRect(x * FIN, Y, 6 * FIN, 2); g.globalAlpha = 1; }]); void fin;
      for (const [x, r] of lx) { const reste = traine_ && r === 'ami1', Y = reste ? bas : y, court = !reste && e > .5 && e < .86, X_ = cx - k * x * .98; if (e > TR + .05) { if (r === 'moi') S.j(r, bon ? pasDe(e, .22, ['poing', 'muscles']) : 'decu', X_, Y, { nom: X.moi, hum: bon ? 'crie' : '' }); else S.reagit(r, e, X_, Y, bon, {}); } else S.j(r, court ? pasC(e, 13) : e > .86 && !reste ? 'poing' : pasDe(e < 0 ? t : e, .3, ['garde', 'garde2']), X_, Y, { nom: r === 'moi' && e < TF ? X.moi : 0, hum: e > .86 ? 'crie' : '' }); }
      // le passeur, puis l'attaquant qui file
      S.j('adv1', e < 0 ? 'debout' : e < TF - .1 ? pasDe(e, .2, ['debout', 'penche']) : e < TF ? 'arme' : e < TF + .08 ? 'frappe' : e < TR ? 'suivi' : bon ? 'decu' : 'joie2', A[0] - k * 8, A[1] - 2, { dos: 1, s: 1.3, nom: e < TF ? X.adv1 : 0, col: '#ff9a8a' });
      const C = [cx + k * 14, yg + 17], b0 = suit(e, [[.4, [cx + k * 40, yg + 40]], [TF, B], [1.42, C, doux]]); S.j('adv0', e < .4 ? pasDe(t, .3, ['garde', 'garde2']) : bon && e > 1.42 ? 'decu' : e < 1.5 ? pasC(e, 13) : bon ? 'decu' : e < 1.6 ? 'arme' : e < 1.68 ? 'frappe' : e < TR ? 'suivi' : pasDe(e, .17, ['joie', 'joie2']), b0[0], b0[1], { dos: 1, nom: e < TF + .3 ? X.adv : 0, col: '#ff9a8a' });
      // l'arbitre de touche et son drapeau
      { const x = cx + k * (W / 2 - 15), Y = lerp(yg + 34, yg + 52, u), m = bon && e > 1.36, s_ = S.ech(Y), Z = POSES.poing, R_ = POSES.debout, c = k > 0 ? 'mG' : 'mD', haut = { ...R_, ...(k > 0 ? { cG: [-Z.cD[0], Z.cD[1]], mG: [-Z.mD[0], Z.mD[1]] } : { cD: Z.cD, mD: Z.mD }) }, an = m ? -1.57 - k * .14 : 1.57 + k * .5; S.j('arbitre', m ? haut : e > .5 && e < .86 ? pasL(e, 1) : R_, x, Y, { cle: 'arb' + (m ? 'h' : 'b') + k }); if (!S.taches) S.L.push([Y + .2, () => { const f = S.memo('fanion' + (m ? 1 : 0) + k, () => { const b = new Buf(44, 44), q = Math.cos(an), w = Math.sin(an); b.seg(22, 22, 22 + q * 17, 22 + w * 17, '#f4efe0', 1, 3); for (let i = 0; i < 10; i += .5) for (let j = 0; j < 8; j += .5) b.rect(22 + q * (9 + j) + w * i * k, 22 + w * (9 + j) - q * i * k, .5, .5, ((i / 5) | 0) + ((j / 4) | 0) & 1 ? '#ffd23e' : '#ff4a2c'); b.contour('#161226'); return { c: b.toile() }; }), M_ = (m ? haut : R_)[c]; S.im(f.c, x + M_[0] * s_ - 22, Y + M_[1] * s_ - 22); }]); }
      if (bon || e < 1.6) S.plonge('goalAmi', -1, t, {});
      if (e < TF) S.b({ x: A[0], y: A[1] - 1, r: 4.7, a: .6, sol: A[1] + 3 }); else if (e < 1.6) { const q = borne((e - TF) / .47), Z = [C[0] - k * 9, C[1] + 3]; S.b({ x: lerp(A[0], Z[0], q), y: lerp(A[1], Z[1], q) - Math.sin(q * Math.PI) * 20 - (bon && e > 1.42 ? Math.abs(Math.sin((e - 1.42) * 8)) * 4 * Math.exp(-(e - 1.42) * 3) : 0), r: 4.7 - 1.2 * q, a: e * 15, sol: lerp(A[1] + 4, Z[1] + 3, q) }, q < 1 ? yg + 60 : undefined); }
      else if (!bon) { S.plonge('goalAmi', e, t, { TF: 1.6, TA: 1.95, d: -X.sb, cible: [cx - X.sb * S.but.l * .3, yg - 20] }); S.frappe(e, { p0: [C[0] - k * 9, C[1] + 3], c: X.c, TF: 1.6, TA: 1.95, arc: 3, but: 1, sg: X.sb, a0: X.a0, r0: 3.5 }); } else S.b({ x: C[0] - k * 9, y: C[1] + 3, r: 3.5, a: .6, sol: C[1] + 6 });
      void fige;
    } },

  interception: { c: 'def', vue: 'B', q: SANS_BUT, ic: 'chaussure', st: 'tac', nom: X => `${X.adv} cherche ${X.adv1} : coupe la passe`, nom2: X => `Coupe la passe pour ${X.adv1}`, bt: 'Couper', dit: ['Ballon volé !', 'Tu avais deviné !'], T: { TF: .55, VOL: .5, TG: .9, TA: .95, TR: 1, sons: [[.55, 'passe'], [.95, 'glisse']] },
    f(S, e, X, t) {
      const k = X.cote, bon = X.bon, { TF } = X.T; S.dist = t * .12 + (bon && e > 1.25 ? (e - 1.25) * 2 : 0); S.ligne3(6.8); S.but3(6.8); S.j3('goal', 'garde2', 6.78, Math.sin(t) * 10, { sansOmbre: 1 });
      const A = [2.7, -k * 104], B = [2.2, k * 92], M = [2.3, k * 22]; S.j3('adv0', e < 0 ? 'hanches' : e < TF - .02 ? 'garde2' : e < TF + .1 ? 'frappe' : bon && e > 1 ? 'decu' : 'suivi', A[0], A[1], { tour: k, nom: e < 1 ? X.adv : 0, col: '#ff9a8a' }); S.j3('adv1', e < .4 ? pasDe(t, .3, ['garde', 'garde2']) : bon ? (e > 1 ? 'decu' : 'garde2') : e > 1.1 ? pasC(e) : 'garde2', B[0] - (bon ? 0 : Math.max(0, e - 1.1) * 1.6), B[1] - k * (bon ? 0 : Math.max(0, e - 1.1) * 30), { tour: -k, nom: e < 1 ? X.adv1 : 0, col: '#ff9a8a' });
      const z = suit(e, [[.5, 1.5], [.95, bon ? 2.24 : 1.75, doux]]), mx = suit(e, [[.5, 0], [.95, bon ? k * 14 : k * 6, doux]]); if (e < .55) S.j3('moi', e < 0 ? pasDe(t, .28, ['garde', 'garde2']) : pasDe(e, .16, ['garde2', 'garde']), z, mx, { dos: 1, nom: X.moi }); else if (e < .86) S.j3('moi', pasC(e, 13), z, mx, { dos: 1 }); else if (!bon) S.j3('moi', e < 1.4 ? 'tacle' + (k > 0 ? '' : 'G') : 'decu', z, mx, { dos: 1, large: 1 }); else if (e < 1.2) S.j3('moi', 'tacle' + (k > 0 ? '' : 'G'), z, mx, { dos: 1, large: 1, prof: 0 }); else S.j3('moi', pasDe(e, .22, ['poing', 'muscles']), suit(e, [[1.2, z], [1.6, 1.2]]), mx, { hum: 'crie', nom: X.moi, prof: 0 });
      const u = borne((e - TF) / (bon ? .4 : .55)); let b = [lerp(A[0] - .05, bon ? M[0] : B[0] - .05, u), lerp(A[1] + k * 9, bon ? M[1] : B[1] - k * 9, u)]; if (bon && e > .95) { const q = borne((e - 1.2) / .4); b = [lerp(M[0] - .06, 1.12, q), lerp(M[1], mx + 9, q)]; } else if (!bon && e > 1.1) b = [B[0] - (e - 1.1) * 1.6 - .08, B[1] - k * (e - 1.1) * 30 - k * 8]; if (e < TF) b = [A[0] - .05, A[1] + k * 9]; S.b3(b[0], b[1], 0, e > 0 ? e * 14 : 1, bon && e > .95 ? .2 : undefined);
      if (bon) { const [x, y] = S.loin(M[0], M[1]); S.mottes(x, y, e - .95, null, 7, 1); }
    } }
};
/** le centreur, sur le côté, et le ballon qui arrive en l'air jusqu'au point P au moment TF */
function centre(S, e, X, t, P, TF, arc) {
  const { cx, yg, W } = S, k = X.cote, A = [cx + k * (W / 2 - 13), yg + 14], deb = .3; S.j('ami0', e < 0 ? 'debout' : e < deb - .06 ? 'arme' + (k > 0 ? 'G' : '') : e < deb + .1 ? 'frappe' + (k > 0 ? 'G' : '') : e < X.T.TR ? 'suivi' + (k > 0 ? 'G' : '') : X.bon ? pasDe(e, .17, ['joie', 'joie2']) : 'decu', A[0], A[1], { dos: 1, nom: X.ami });
  if (e >= TF) return; const p0 = [A[0] - k * 9, A[1] + 1], u = borne((e - deb) / (TF - deb)); S.b({ x: lerp(p0[0], P[0], u), y: lerp(p0[1], P[1], u) - Math.sin(u * Math.PI) * arc, r: 3.8 + .9 * u, a: e > 0 ? e * 13 : .6, sol: lerp(p0[1] + 4, yg + 64, u) }, e < deb ? undefined : yg + 63);
}
/** un corner : le ballon arrive de loin, très haut */
function corner(S, e, X, t, P, TF) { if (e >= TF) return; const { cx, yg, W } = S, k = X.cote, p0 = [cx + k * (W / 2 - 5), yg + 4], u = borne((e - .2) / (TF - .2)); if (!S.taches) { const p = S.memo('drap', () => { const [d, ox, oy] = OBJETS_F.drapeau(.8, { c: '#e0412f' }); return { c: d.toile(), ox, oy }; }); S.L.push([yg + 2, () => S.im(p.c, p0[0] - p.ox, yg + 5 - p.oy)]); } S.b({ x: lerp(p0[0] - k * 6, P[0], u), y: lerp(p0[1], P[1], u) - Math.sin(u * Math.PI) * 34, r: 3.2 + .9 * u, a: e > 0 ? e * 12 : .6, sol: lerp(p0[1] + 3, yg + 40, u) }, yg + 50); }
/** notre joueur dans les buts : il plonge du côté choisi ; le ballon va où il devait aller */
function gardeMoi(S, e, X, t, p0, o = {}) {
  const { TF, TA } = X.T, bon = X.bon, z = S.zone(X.z), cible = bon ? X.c : X.z === X.zb ? [X.c[0] - X.sb * 15, X.c[1] + (X.haut ? 14 : -11)] : z, d = X.z === X.zb && !bon ? (X.r[5] < .5 ? X.sb : -X.sb) : X.sg, cl = X.claquette || X.r[6] < .45;
  const m = S.plonge('moiG', e, t, { TF, TA, d, cible: bon || d === X.sb ? cible : [S.cx + d * S.but.l * .33, S.yg - 20], nom: X.moi, leve: bon, x: o.x });
  if (bon && e > TA + .55 && !cl) return; S.frappe(e, { p0, c: X.c, TF, TA, arc: X.haut ? 13 : 4, but: !bon, issue: cl ? 'claquette' : 'arret', sg: X.sb, a0: X.a0, mains: cl ? null : m, ...o }); if (bon) S.mottes(X.c[0], X.c[1], e - TA, ['#fffdf2', '#ffd23e'], 7, 1.2);
}
/** l'annonce qui suit une action : [cri, titre de la fiche] */
const issueAction = (A, X, gardien) => X.bon ? [A.dit[Math.floor(X.r[7] * A.dit.length)], ''] : A.c === 'def' ? ['But encaissé', X.advB || 'Ils ont marqué'] : A.perdu || [NOMS_ISSUE[X.issue][0], NOMS_ISSUE[X.issue][1](gardien)];
(window.LV = window.LV || []).push(12);
