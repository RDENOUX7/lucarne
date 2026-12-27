/* LUCARNE : les finales. L'affiche, le couloir, la remise de la coupe, la une du journal, et la revanche quand on a perdu. */
'use strict';

/* ---------- les six coupes de la saison ---------- */
const COUPES_CH = {
  1: { nom: 'La Coupe d’Alexandrie', ville: 'à Alexandrie', o: '#f2b93c', e: '#2b6fc9' }, 2: { nom: 'La Coupe de Crotone', ville: 'à Crotone', o: '#e9a83a', e: '#7a3fa0' }, 3: { nom: 'La Coupe du chapitre 3', ville: '', o: '#d9853a', e: '#1f8a6a' },
  4: { nom: 'La Coupe du chapitre 4', ville: '', o: '#c9d6e2', e: '#2b9ac0' }, 5: { nom: 'La Coupe du chapitre 5', ville: '', o: '#f2b93c', e: '#c2364a' }, 6: { nom: 'La Coupe de la saison', ville: '', o: '#ffd23e', e: '#20283a' }
};
/** une coupe entière, dessinée comme un objet tourné : 46 x 60 unités. ok = 0 : seulement sa silhouette */
function peintCoupe(n, s = 1, ok = 1) {
  const C = COUPES_CH[n], B = new Buf(Math.ceil(46 * s), Math.ceil(60 * s)), k = s * FIN, cx = B.W / 2, or = rampe(C.o, 'm'), em = rampe(C.e, 'm'), bois = rampe('#6b4023');
  /** un volume tourné autour de l'axe. P : [[y, rayon], ...] ; c(u, v) : couleur à la largeur u (-1 à 1) et à la hauteur v */
  const tour = (P, c) => { const y0 = P[0][0], y1 = P[P.length - 1][0]; for (let Y = Math.floor(y0 * k); Y < y1 * k; Y++) { const y = (Y + .5) / k; let i = 0; while (i < P.length - 2 && y > P[i + 1][0]) i++; const [a, ra] = P[i], [b, rb] = P[i + 1], t = borne01((y - a) / (b - a)), r = ra + (rb - ra) * t * t * (3 - 2 * t), pente = (rb - ra) / (b - a); for (let X = Math.floor(cx - r * k); X <= cx + r * k; X++) { const u = (X + .5 - cx) / (r * k); if (Math.abs(u) > 1 || Y < 0 || Y >= B.H) continue; const nz = Math.sqrt(1 - u * u), l = u * LX * 1.1 - pente * LY * .55 + nz * LZ, q = c(u, y, l, r); if (q) B.d[Y * B.W + X] = q; } } };
  const metal = (u, y, l) => tonB(or, l + (Math.abs(u + .48) < .1 ? .42 : 0) + (Math.abs(u - .72) < .07 ? .16 : 0)), email = (u, y, l) => tonB(em, l + (Math.abs(u + .48) < .1 ? .35 : 0));
  // les anses
  for (const d of [-1, 1]) for (let i = 0; i <= 40; i++) { const a = -1.9 + i / 40 * 3.6, x = 9.4 + Math.cos(a) * 7.4, y = 24.6 + Math.sin(a) * 6.6, r = 1.25; for (let Y = Math.floor((y - r) * k); Y <= (y + r) * k; Y++) for (let X = Math.floor(cx + d * x * k - r * k); X <= cx + d * x * k + r * k; X++) { const p = (X + .5 - cx - d * x * k) / (r * k), q = (Y + .5 - y * k) / (r * k); if (p * p + q * q < 1) B.f(X, Y, tonB(or, .45 + (p * LX + q * LY) * .8)); } }
  // le pied, le socle
  tour([[48, 9.6], [49, 10.4], [57.4, 11.4], [58, 11.4]], (u, y, l) => y < 49.4 ? metal(u, y, l) : ton(bois, l * .8 + .1 + (Math.abs(y - 55.6) < .3 ? -.3 : 0))); tour([[35, 2.6], [37, 1.7], [40, 1.9], [41, 3.2], [42, 2], [45, 3.4], [48, 9]], metal);
  { const y = Math.round(50.8 * k), h = Math.round(3.6 * k), w = Math.round(11 * k); for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) B.f(Math.round(cx - w / 2) + X, y + Y, or[Y < 2 ? 3 : 2]); const t = 'LUCARNE'; if (s >= 1.25) ecrisFin(B, t, Math.round(cx - largeurEn(t, { ...CH35, ...AL }) / 2), y + ((h - 5) >> 1), 1, '#5b3820', { ...CH35, ...AL }); }
  // la vasque
  tour([[17, 10.8], [18.6, 11.4], [20, 10.4], [26, 9.6], [31, 6.6], [35, 2.6]], (u, y, l) => { if (y > 21 && y < 27.6) { const a = Math.asin(u) * 9.4; if (n === 1) { const v = 24.3 + Math.sin(a * .95) * 1.3; return Math.abs(y - v) < .62 || y < 21.7 || y > 26.9 ? metal(u, y, l) : email(u, y, l); } if (n === 2) return tri(a * .32 + .5) < .3 || y < 21.8 || y > 26.8 ? metal(u, y, l) : email(u, y, l); return Math.abs(Math.sin(a * .6 + y)) < .2 ? metal(u, y, l) : email(u, y, l); } return metal(u, y, l); });
  B.ell(cx / FIN, 17.6 * s, 10.6 * s, 1.7 * s, (a, b) => b > .1 ? or[1] : or[0]); B.ell(cx / FIN, 17.3 * s, 9.6 * s, 1.1 * s, () => K('#5a3410'));
  if (n === 1) { // le phare
    const pierre = rampe('#f3e6c4'); tour([[10, 4.9], [17.6, 5.6]], (u, y, l) => (Math.abs((y - 10) % 2.6 - 1.3) < .16 ? pierre[1] : ton(pierre, l))); tour([[4.8, 3.2], [10, 3.7]], (u, y, l) => Math.abs(u) < .22 && y > 6.4 && y < 8.6 ? K('#5a4632') : ton(pierre, l)); tour([[9.4, 5.4], [10.4, 5.4]], metal); tour([[4.4, 3.9], [5.2, 3.9]], metal);
    B.poly([[cx / FIN - 2 * s, 4.6 * s], [cx / FIN - 2.4 * s, 2.6 * s], [cx / FIN - .8 * s, 3 * s], [cx / FIN, .3 * s], [cx / FIN + 1 * s, 2.8 * s], [cx / FIN + 2.3 * s, 2.2 * s], [cx / FIN + 2 * s, 4.6 * s]], '#ff7a2c'); B.poly([[cx / FIN - 1.1 * s, 4.6 * s], [cx / FIN - .2 * s, 2 * s], [cx / FIN + 1.1 * s, 4.6 * s]], '#ffe07a');
  } else { // une étoile à cinq branches, le signe des pythagoriciens ; ou une boule
    const x = cx / FIN, y = 9.4 * s, R = 7.6 * s, P = i => [x + Math.sin(i * Math.PI * .8) * R, y - Math.cos(i * Math.PI * .8) * R]; tour([[14.6, 1.5], [17.4, 2.6]], metal); if (n === 2) { for (const [ep, c] of [[1.5, or[1]], [.95, or[2]], [.4, or[4]]]) for (let i = 0; i < 5; i++) { const a = P(i), b = P(i + 1); B.cap(a[0], a[1], b[0], b[1], ep * s * .82, ep * s * .82, c); } } else dessineBallon(B, x, y + .8 * s, 6.4 * s, .5, [C.o, C.e]);
  }
  if (!ok) for (let i = 0; i < B.d.length; i++) if (B.d[i]) B.d[i] = K('#36415c');
  B.contour(ok ? '#161226' : '#4a5673'); return B;
}

/* ---------- trois scènes de plus, jouées par la même machine que les matchs ---------- */
const imageCoupe = (S, n, s) => S.memo('coupe' + n + '_' + s, () => { const b = peintCoupe(n, s); return { c: b.toile() }; });
const lumiere = (S, x, y, r, c = '255,236,170', a = .8) => S.L.push([S.yg - 6, () => { if (S.taches) return; const g = S.g, G = g.createRadialGradient(x * FIN, y * FIN, 2, x * FIN, y * FIN, r * FIN); G.addColorStop(0, `rgba(${c},${a})`); G.addColorStop(1, `rgba(${c},0)`); g.fillStyle = G; g.fillRect((x - r) * FIN, (y - r) * FIN, r * 2 * FIN, r * 2 * FIN); }]);
const rayons_ = (S, x, y, t, c = '#ffe9a0') => S.L.push([S.yg - 5, () => { if (S.taches) return; const g = S.g; g.fillStyle = c; g.globalAlpha = .16; for (let i = 0; i < 10; i++) { const a = i * .628 + t * .16; g.beginPath(); g.moveTo(x * FIN, y * FIN); g.lineTo((x + Math.cos(a - .1) * 190) * FIN, (y + Math.sin(a - .1) * 190) * FIN); g.lineTo((x + Math.cos(a + .1) * 190) * FIN, (y + Math.sin(a + .1) * 190) * FIN); g.fill(); } g.globalAlpha = 1; }]);
/** une grande banderole dépliée dans la tribune */
function banderole(S, t, k, fond_, encre) { if (k <= 0 || S.taches) return; const c = S.memo('band' + t, () => { const m = sansAccent(t), e = [4, 3, 2].find(x => largeurEn(m, L57P) * x / FIN < S.W - 26) || 1, w = Math.ceil(largeurEn(m, L57P) * e / FIN) + 14, h = Math.ceil(7 * e / FIN) + 10, b = new Buf(w, h); b.rect(0, 0, w, h, fond_); b.rect(0, 0, w, 2, encre); b.rect(0, h - 2, w, 2, encre); ecrisFin(b, m, 14, 10, e, encre, L57P); b.contour('#161226'); return { c: b.toile() }; }).c; S.L.push([S.yg - 7, () => { const h = Math.max(1, Math.round(c.height * k)); S.g.drawImage(c, 0, 0, c.width, h, Math.round((S.cx - c.lw / 2) * FIN), Math.round((S.but.yt - 26) * FIN), c.width, h); }]); }
const podium = (S, y, n) => S.L.push([y - .2, () => { if (S.taches) return; const p = S.memo('podium', () => { const b = new Buf(78, 20); b.rect(0, 2, 78, 18, '#e9e2d2'); b.rect(0, 2, 78, 3, '#fffdf2'); b.rect(0, 5, 78, 1, '#c9bfa8'); b.rect(0, 17, 78, 3, '#c9bfa8'); chiffres(b, 1, 39, 7, '#c08a2c', CHM, .8); b.contour('#161226'); return { c: b.toile() }; }); S.im(p.c, S.cx - 39, y - 3); }]);
Object.assign(ACTIONS, {
  /** l'affiche : la coupe entre les deux équipes */
  affiche: { c: 'fin', vue: 'C', q: '', f(S, e, X, t) {
    const { cx, yg } = S, y = yg + 44; rayons_(S, cx, yg - 18, t); lumiere(S, cx, yg - 18, 78); const s = 1.35, c = imageCoupe(S, X.n, s), d = window.__calme ? 0 : Math.sin(t * 1.7) * 1.6;
    S.L.push([y - 1, () => { if (S.taches) return; const p = S.memo('colonne', () => { const b = new Buf(44, 34), r = rampe('#e9dcc2'); for (let X_ = 0; X_ < 30 * FIN; X_++) for (let Y = 5 * FIN; Y < 30 * FIN; Y++) { const u = X_ / (30 * FIN) * 2 - 1; b.f(X_ + 7 * FIN, Y, ton(r, .72 - u * .34 - (tri(u * 3.4) < .3 ? .22 : 0))); } b.rect(3, 1, 38, 4, r[3]); b.rect(3, 4, 38, 1, r[1]); b.rect(3, 29, 38, 4, r[2]); b.contour('#161226'); return { c: b.toile() }; }); S.im(p.c, cx - 22, y - 34); S.im(c.c, cx - c.c.lw / 2, y - 33 - c.c.lh + 1 + d * .4); }]);
    S.attend('adv0', cx - 74, y - 12, t, { p: 'bras', s: 1.1, tour: .5, hum: 'mechant' }); S.attend('goal', cx - 49, y + 6, t, { p: 'bras', s: 1.42, tour: .5, ph: 1 }); S.attend('ami0', cx + 75, y - 12, t, { p: 'bras', s: 1.1, tour: -.5, ph: 2 }); S.attend('moi', cx + 49, y + 6, t, { p: 'hanches', s: 1.48, tour: -.5, hum: 'fier' });
  } },
  /** la remise de la coupe */
  sacre: { c: 'fin', vue: 'C', q: '', pluie: 1, T: { TF: 0, TA: .1, TR: 0, TC: 99, sons: [] }, f(S, e, X, t) {
    const { cx, yg } = S, y = yg + 40, s = 1.42, haut = doux(borne((e - .9) / .5)), saut = e > 1.5 && !window.__calme ? Math.abs(Math.sin(e * 6.4)) * 4 : 0, c = imageCoupe(S, X.n, 1), hh = -POSES.porte.mG[1] * s, yc = lerp(y - 40 * s, y - hh - 38 + 2, haut) - saut;
    rayons_(S, cx, yg - 48, t); lumiere(S, cx, yg - 48, 88, '255,226,140', .75); banderole(S, `BRAVO ${X.moi}`, X.tab && S.H < 310 ? 0 : borne((e - 1.9) / .5), '#fffdf2', '#d8352f'); podium(S, y);
    for (const [r, x, dy, ph] of [['ami0', -48, 10, 0], ['ami1', 48, 10, .3], ['ami2', -76, -4, .5], ['goalAmi', 76, -4, .15]]) S.reagit(r, e + ph, cx + x, y + dy, e > .8, { ph });
    if (e <= .8) for (const [r, x, dy] of [['ami0', -48, 10], ['ami1', 48, 10], ['ami2', -76, -4], ['goalAmi', 76, -4]]) S.L.pop();
    if (e <= .8) for (const [r, x, dy] of [['ami0', -48, 10], ['ami1', 48, 10], ['ami2', -76, -4], ['goalAmi', 76, -4]]) S.attend(r, cx + x, y + dy, t, { p: 'debout' });
    const f = () => S.L.push([y + .3, () => { if (!S.taches) S.im(c.c, cx - c.c.lw / 2, yc); }]); if (haut < .3) f(); S.j('moi', haut < .3 ? 'tient' : haut < .8 ? 'joie2' : 'porte', cx, y - saut, { s, sol: y, hum: 'content', z: y }); if (haut >= .3) f();
    if (e > 1.4) S.L.push([yg + 99, () => { if (S.taches) return; for (let i = 0; i < 4; i++) { const a = (e * 1.7 + i * .29) % 1; if (a < .12) { const p = S.memo('pflash', () => { const [b, ox, oy] = OBJETS_F.flash(1); return { c: b.toile(), ox, oy }; }); S.im(p.c, [18, S.W - 34, 44, S.W - 70][i] - p.ox, yg - [70, 88, 110, 52][i] - p.oy); } } }]);
  } },
  /** la coupe s'en va */
  perdu: { c: 'fin', vue: 'C', q: '', T: { TF: 0, TA: .1, TR: 1e9, TC: 1e9, sons: [] }, f(S, e, X, t) {
    const { cx, yg } = S, y = yg + 22, s = 1.24 * (S.roles.goal.s || 1), c = imageCoupe(S, X.n, .9), saut = window.__calme ? 0 : Math.abs(Math.sin(t * 5)) * 3; lumiere(S, cx, yg - 40, 76, '255,226,140', .6); podium(S, y);
    S.j('goal', 'porte', cx, y - saut, { s: 1.24, sol: y, hum: 'content', z: y }); S.L.push([y + .3, () => { if (!S.taches) S.im(c.c, cx - c.c.lw / 2, y - saut + POSES.porte.mG[1] * s - 34); }]);
    for (const [r, x, dy, ph] of [['adv0', -46, 6, 0], ['adv1', 46, 6, .3], ['adv2', -76, -4, .5], ['adv3', 76, -4, .15]]) S.reagit(r, t + ph, cx + x, y + dy, 1, { ph });
    S.j('moi', 'genoux', cx - 26, yg + 62, { dos: 1, s: 1.34 }); S.attend('ami0', cx + 30, yg + 66, t, { dos: 1, s: 1.34, p: 'decu' });
  } }
});

/** monte une scène de finale dans un écran ; renvoie la scène */
function plateau(s, id, C, X = {}) {
  s.insertAdjacentHTML('afterbegin', '<canvas class="scene"></canvas>'); const J = dessinJoueur(), R = distribue(J, equipeDe(E), C.boss), sc = new Scene($('.scene', s)); sc.id = id; sc.base = { n: C.n, moi: nomJoueur(), ...X }; sc.fete = E.joueur.fete; sc.prepare(C.stade, R, LJ(), HJ(), X.bas || Math.max(230, HJ() * .37)); sc.situe(id, { n: C.n, moi: nomJoueur(), ...X }); return sc;
}

/* ---------- l'affiche ---------- */
ECRANS.finale = (s, n) => {
  const C = CHAPITRES[(+n || 1) - 1], X = E[C.fin], K_ = COUPES_CH[C.n], ent = E.entr[C.fin], enjeu = E.enjeu[C.fin], une = E.une[C.fin], oC = ouvert(E, 0, C.cop), grand = HJ() > 740, petit = HJ() < 620;
  const prix = RECRUES.find(o => !o.prix && o.si && new RegExp('finale d.*' + C.lieu).test(o.si));
  s.insertAdjacentHTML('beforeend', `${haut('La finale', petit ? 'Contre ' + EQUIPES[C.boss].art : C.lieu, 'terrain')}<div class="affiche">${petit ? '' : `<p class="contre"><span>${EQUIPES[C.boss].nom}</span><i>${nomBoss(C)} dans les buts</i></p>`}</div><div class="bas fixe"><div class="pan enjeu"><ul><li><span class="ct"></span><b>${X.ok ? `${K_.nom} est à toi` : K_.nom}</b></li>${prix && !X.ok ? `<li>${imgIcone('copain')}<b>${VEDETTES[prix.id][0]} dans ton équipe</b></li>` : ''}${enjeu ? `<li class="promis">${imgIcone('etoile')}<b>Promis par ton coach : ${enjeu}</b></li>` : ''}</ul>${ent ? '<p>La dernière fois, la coupe t’a échappé. Avant la revanche : trois actions sur ce qui t’a manqué.</p>' : X.ok ? `<p>Gagnée avec ${X.m} bonnes réponses sur 10.</p>` : grand ? `<p>${M(C.mot)}</p>` : '<p>Dix actions, deux erreurs permises.</p>'}</div>${ent ? bouton('Préparer la revanche', 'or grand', 'data-ent') : bouton(X.ok ? 'Rejouer la finale' : 'Entrer dans le couloir', 'or grand', 'data-go')}${X.ok ? `<div class="rang">${une ? bouton('Revoir la une', 'petit', 'data-une') : ''}${bouton(copieOk(E, C.cop) ? 'Copie validée' : 'La copie du chapitre', copieOk(E, C.cop) ? 'vert petit' : 'bleu petit', 'data-cop')}</div>` : grand ? `<p class="mini pan">${imgIcone('cadenas')} Après la victoire : la copie du chapitre, comme un vrai contrôle.</p>` : ''}</div>`);
  $('.ct', s).append(poseToile(peintCoupe(C.n, .42))); s.addEventListener('click', x => { const b = x.target.closest('button'); if (!b) return; const D = b.dataset; if ('go' in D) { Son.joue('touche'); va('couloir', C.n); } if ('ent' in D) { Son.joue('touche'); va('match', { ep: 0, c: 'e' + C.fin }); } if ('une' in D) { Son.joue('papier'); va('journal', { c: C.fin }); } if ('cop' in D && oC) { Son.joue('touche'); va('copie', C.cop); } });
  const sc = plateau(s, 'affiche', C, { bas: $('.bas', s).offsetHeight + 60 * PX() }); sc.demarre(); sc.chauffe(); Son.ambiance('stade', .1); return { ferme: () => sc.arrete(), redim: 1 };
};

/* ---------- le couloir : on entend le stade, la coupe est là, on ne la touche pas ---------- */
ECRANS.couloir = (s, n) => {
  const C = CHAPITRES[(+n || 1) - 1], p = PX(), W = Math.ceil(LJ() / p), H = Math.ceil(HJ() / p), R = { ...distribue(dessinJoueur(), equipeDe(E), C.boss), goal: gardienDe(C.stade) }, enjeu = E.enjeu[C.fin], cx = W / 2, vy = Math.round(H * .4); s.innerHTML = `<canvas class="scene"></canvas><div class="dit"></div><button class="passe" aria-label="Entrer sur le terrain"></button>`;
  const T_ = $('.scene', s), g = T_.getContext('2d'); T_.width = W * FIN; T_.height = H * FIN; T_.style.width = W * p + 'px'; T_.style.height = H * p + 'px'; g.imageSmoothingEnabled = false;
  const st = peintStade(C.stade, W, H, Math.round(H * .5), dessinJoueur().tenue).image(2, .5).toile(), mur = (() => { // les murs du couloir, avec un trou au fond
    const B = new Buf(W, H), a = 21, b = 30, br = rampe('#6d7f96'), g_ = graine(6); for (let Y = 0; Y < B.H; Y++) for (let X = 0; X < B.W; X++) { const x = X / FIN - cx, y = Y / FIN - vy, z = Math.max(Math.abs(x) / a, y < 0 ? -y / b : y / 20); if (z < 1) continue; const q = 1 / z, mu = Math.abs(x) / a >= (y < 0 ? -y / b : y / 20), pr = 14 * q; let l = .82 - q * .34, c; if (mu) { const h = y / z / b, lig = Math.floor((h + 2) * 7), jt = Math.abs(((pr * 1.2 + (lig % 2) * .5) % 1) - .5) > .46 || ((h + 2) * 7) % 1 < .09; c = h > .36 && h < .47 ? K(x < 0 ? EQUIPES[C.boss].k.c1 : R.moi.tenue.c2) : ton(br, l - (jt ? .3 : 0) - (x > 0 ? .1 : 0)); } else if (y > 0) c = ton(rampe('#4a5468'), .5 - q * .1 + (Math.abs(x / z) < 6 ? .16 : 0) + (g_() - .5) * .05); else c = Math.abs(x / z) < 4 && (pr % 2) < 1.1 ? K('#fff6d0') : ton(rampe('#59667c'), .34 - q * .1); B.d[Y * B.W + X] = c; }
    B.cadre(cx - a - 1.5, vy - b - 1.5, a * 2 + 3, b + 23, '#20283a'); return B.toile(); })();
  const cache = new Map(), im = (k, o) => { let v = cache.get(k); if (!v) { const f = figure(o); v = { c: f.b.toile(), ox: f.ox, oy: f.oy }; cache.set(k, v); } return v; }, coupe = peintCoupe(C.n, 1.25).toile(); const prof = Math.min(150, Math.max(92, (H - vy) * .66)); let vie = true, av = 0, t0 = 0, parti = false; const sons = new Set(), D = window.__calme ? 1.2 : 5.4;
  const va_ = () => { if (parti) return; parti = true; va('match', { ep: 0, c: C.fin }); }; $('.passe', s).addEventListener('click', va_);
  const textes = [[0, `${C.lieu}. Le stade est plein.`], [1.9, enjeu ? `Ton coach a promis : ${enjeu}.` : `${COUPES_CH[C.n].nom}. Personne n’y touche avant la fin.`], [3.7, `${nomJoueur()}, c’est à toi.`]]; let dit = -1;
  const rend = ms => {
    if (!vie) return; requestAnimationFrame(rend); if (ms - av < 32) return; av = ms; if (!t0) t0 = ms; const q = (ms - t0) / 1000, k = borne(q / D), z = 1 + k * k * 1.5, e = window.__calme ? 0 : q;
    for (const [a, i] of [[.1, 0], [1.3, 1], [2.5, 2], [3.6, 3], [4.5, 4]]) if (q > a && !sons.has(i)) { sons.add(i); Son.joue('boum', .9); vibre(20); } const d = textes.filter(x => q >= x[0]).length - 1; if (d !== dit) { dit = d; const n_ = $('.dit', s); n_.innerHTML = `<p>${textes[d][1]}</p>`; typo(n_); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#1a2233'; g.fillRect(0, 0, T_.width, T_.height); const a = 21 * z, b = 30 * z; // la lumière du stade au bout
    g.save(); g.beginPath(); g.rect((cx - a) * FIN, (vy - b) * FIN, a * 2 * FIN, (b + 20 * z) * FIN); g.clip(); const zs = .34 * z; g.setTransform(zs, 0, 0, zs, cx * FIN * (1 - zs), (vy - H * .47 * zs) * FIN); g.drawImage(st, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = .38 * (1 - k * .5); g.fillStyle = '#fffbe6'; g.fillRect(0, 0, T_.width, T_.height); g.restore();
    g.setTransform(z, 0, 0, z, cx * FIN * (1 - z), vy * FIN * (1 - z)); g.drawImage(mur, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0);
    const col = (x, L) => L.forEach(([r, d_], i) => { const u = 1 / (d_ - k * .35), s_ = Math.round(2.05 * u * 8) / 8, X = cx + x * u, Y = vy + prof * u, ph = Math.floor(e * 3.4 + i * .5) % 2; const P = e ? (ph ? 'course1' : 'course2') : 'debout', A = POSES.debout, B_ = POSES[P], pose = e ? melangePose(A, B_, .42) : A, f = im(r + s_ + P, { ...R[r], s: s_, dos: 1, pose, large: 78, haut: 78 }); g.globalAlpha = .35; g.fillStyle = '#0e1a22'; g.beginPath(); g.ellipse(X * FIN, Y * FIN, 12 * s_ * FIN, 3 * s_ * FIN, 0, 0, 6.3); g.fill(); g.globalAlpha = 1; g.drawImage(f.c, Math.round((X - f.ox) * FIN), Math.round((Y - f.oy - ph) * FIN)); });
    { const u = 1 / (1.5 - k * .5), w = coupe.width * u * .86, h = coupe.height * u * .86, X = (cx - 1) * FIN, Y = (vy + (prof - 32) * u) * FIN; g.globalAlpha = .5; const G = g.createRadialGradient(X, Y - h / 2, 2, X, Y - h / 2, h * .8); G.addColorStop(0, 'rgba(255,230,150,.9)'); G.addColorStop(1, 'rgba(255,230,150,0)'); g.fillStyle = G; g.fillRect(X - h, Y - h * 1.5, h * 2, h * 2); g.globalAlpha = 1; g.fillStyle = '#e9dcc2'; g.fillRect(Math.round(X - w * .32), Math.round(Y - 2), Math.round(w * .64), Math.round(30 * u * FIN)); g.fillStyle = '#161226'; g.fillRect(Math.round(X - w * .32), Math.round(Y - 2), 2, Math.round(30 * u * FIN)); g.fillRect(Math.round(X + w * .32) - 2, Math.round(Y - 2), 2, Math.round(30 * u * FIN)); g.fillRect(Math.round(X - w * .32), Math.round(Y + 30 * u * FIN) - 3, Math.round(w * .64), 2); g.drawImage(coupe, Math.round(X - w / 2), Math.round(Y - h), Math.round(w), Math.round(h)); }
    col(-56, [['adv1', 2.35], ['adv0', 1.75], ['goal', 1.28]]); col(56, [['ami1', 2.35], ['ami0', 1.75], ['moi', 1.28]]);
    if (k > .86) { g.globalAlpha = (k - .86) / .14; g.fillStyle = '#fffef2'; g.fillRect(0, 0, T_.width, T_.height); g.globalAlpha = 1; } if (k >= 1) va_();
  }; requestAnimationFrame(rend); Son.ambiance('stade', .16); return { ferme: () => { vie = false; } };
};

/* ---------- la victoire ---------- */
ECRANS.sacre = (s, a) => {
  const { m, r } = a, C = CHAPITRES[chFin(m.c) - 1], pl = platineDe(r), sc = plateau(s, 'sacre', C, { tab: m.tab === 1 }); s.insertAdjacentHTML('beforeend', `<div class="verdict"><h1>Champion</h1><p class="pan final"><span>${nomJoueur()}</span><b>${m.nous}<i>à</i>${m.eux}</b><span>${EQUIPES[C.boss].court}</span></p>${m.tab === 1 ? '<p class="pan tab">après les tirs au but</p>' : ''}</div><div class="bas fixe"><p class="pan promesse centre"><b>${COUPES_CH[C.n].nom} est à toi</b></p>${bouton('Voir la une du journal', 'or grand', 'data-une')}</div>`);
  sc.demarre(); $('[data-une]', s).addEventListener('click', () => { Son.joue('papier'); va('journal', { ...a, c: m.c, pl }); }); Son.ambiance('stade', .5); return { ferme: () => sc.arrete(), redim: () => { refais(); ecran.apres(1); }, apres: muet => { sc.joue(1, {}, {}); if (!muet) { Son.joue('hymne'); vibre([40, 60, 40, 60, 200]); } setTimeout(() => s.classList.add('anime'), 900); } };
};

/* ---------- la une ---------- */
/** la photo de la une : notre joueur, la coupe et le stade */
function photoUne(C) {
  const w = 164, h = 92, J = dessinJoueur(), st = peintStade(C.stade, w, 150, 118, J.tenue), B = st.image(3, .8), f = figure({ ...optsJoueur(J), s: 1.5, pose: POSES.porte, humeur: 'content', large: 80, haut: 88 }), c = peintCoupe(C.n, .85), x = 82, y = 140, A = optsAmis(); A.slice(0, 2).forEach((o, i) => { const q = figure({ ...o, tenue: J.tenue.toge ? TENUES[0].k : J.tenue, s: 1.2, pose: POSES[i ? 'joie' : 'joie2'], humeur: 'content', large: 80, haut: 84 }); B.colle(q.b, x + (i ? 40 : -42) - q.ox, y - 2 - q.oy); }); B.colle(f.b, x - f.ox, y - f.oy); B.colle(c, x - c.w / 2, y + POSES.porte.mG[1] * 1.5 - 32); return B.coupe(0, 34, w, h);
}
ECRANS.journal = (s, a) => {
  const C = CHAPITRES[chFin(a.c) - 1], U = E.une[a.c], N = nomJoueur(), adv = EQUIPES[C.boss], suite = a.m ? 'resultat' : ''; s.append(fond('table'));
  const h = U.tab ? `${N} au bout du suspense` : U.ok >= 10 ? `${N}, la finale parfaite` : `${N} renverse ${adv.art}`, chapo = U.tab ? `Menée ${U.h} à 0 au coup d’envoi, l’équipe de ${N} revient à ${U.n} partout, puis s’impose aux tirs au but ${COUPES_CH[C.n].ville}.` : `Menée ${U.h} à 0 au coup d’envoi, l’équipe de ${N} l’emporte ${U.n} à ${U.e} ${COUPES_CH[C.n].ville}.`, bons = U.t ? `<div class="bon"><small>Bon pour</small><b>${U.t}</b><small>À montrer à ton coach</small></div>` : '';
  s.insertAdjacentHTML('beforeend', `<div class="defile"><article class="une"><header><b>La Lucarne</b><span>Édition spéciale, ${U.j.split('-').reverse().join('/')}</span></header><h1>${h}</h1><figure></figure><p class="chapo">${chapo}</p><div class="cols"><div><h3>Le film du match</h3><ul>${U.b.length ? U.b.map(([t, q, nous]) => `<li class="${nous ? 'nous' : ''}"><i>${t}′</i>${q}</li>`).join('') : '<li>Pas de but dans le temps réglementaire.</li>'}</ul></div><div><h3>Dans les têtes</h3><p>${U.ok} bonnes réponses sur 10, sur tout le chapitre « ${C.titre} ». ${U.ok >= 10 ? 'Aucune erreur : le stade n’avait jamais vu ça.' : U.tab ? 'Puis trois de suite aux tirs au but, sans trembler.' : 'Il en fallait huit.'}</p><p>${nomBoss(C)}, dans les buts, n’a pas trouvé la parade.</p></div></div><footer>Match imaginaire, joueurs de toutes les époques. Les maths, elles, sont vraies.</footer></article>${bons}</div><div class="bas fixe">${bouton(U.t ? 'Envoyer le bon à mon coach' : 'Raconter à mon coach', 'bleu petit', 'data-dis')}${bouton(suite ? 'Continuer' : 'Retour', 'or grand', 'data-suite')}</div>`);
  { const c = photoUne(C).toile(), F_ = $('figure', s); c.className = 'cliche'; F_.append(c); }
  $('[data-dis]', s).addEventListener('click', () => envoie(`J’ai gagné ${COUPES_CH[C.n].nom.replace(/^La/, 'la')} ${U.tab ? `aux tirs au but, après un ${U.n} partout` : `${U.n} à ${U.e}`}, avec ${U.ok} bonnes réponses sur 10 !${U.t ? ` Et tu m’avais promis : ${U.t}.` : ''}`));
  $('[data-suite]', s).addEventListener('click', () => { Son.joue('touche'); if (a.m) va('resultat', { m: a.m, r: a.r }); else va('finale', C.n); }); Son.ambiance('menu', .26); return { redim: 1 };
};

/* ---------- la défaite : la coupe s'en va, la revanche se prépare ---------- */
ECRANS.defaite = (s, a) => {
  const { m, r } = a, C = CHAPITRES[chFin(m.c) - 1], pres = m.buts >= r.seuil - 1, deja = E[m.c].ok;
  s.insertAdjacentHTML('beforeend', `<div class="verdict"><h1 class="non">${pres ? 'Si près' : 'Pas cette fois'}</h1><p class="pan final"><span>${nomJoueur()}</span><b>${m.nous}<i>à</i>${m.eux}</b><span>${EQUIPES[C.boss].court}</span></p>${m.tab === 0 ? '<p class="pan tab">battus aux tirs au but</p>' : ''}</div><div class="bas fixe"><p class="pan promesse">${deja ? `${pluriel(m.buts, 'bonne réponse', 'bonnes réponses')} sur 10, il en fallait ${r.seuil}. ${COUPES_CH[C.n].nom} reste quand même dans ta vitrine : tu l’as déjà gagnée.` : `${pluriel(m.buts, 'bonne réponse', 'bonnes réponses')} sur 10, il en fallait ${r.seuil}. ${COUPES_CH[C.n].nom} t’attend : trois actions d’entraînement sur ce qui t’a manqué, et la revanche s’ouvre.`}</p>${deja ? bouton('Rejouer la finale', 'or grand', `data-va="finale:${C.n}"`) : bouton('À l’entraînement', 'or grand', 'data-ent')}<div class="rang">${bouton('Voir mes erreurs', 'bleu petit', 'data-err')}${bouton('Plus tard', 'nu petit', deja ? 'data-va="terrain"' : `data-va="finale:${C.n}"`)}</div></div>`);
  const sc = plateau(s, 'perdu', C, { bas: $('.bas', s).offsetHeight + 72 * PX() }); sc.demarre(); if (!deja) $('[data-ent]', s).addEventListener('click', () => { Son.joue('touche'); va('match', { ep: 0, c: 'e' + m.c }); }); $('[data-err]', s).addEventListener('click', () => { Son.joue('touche'); va('resultat', a); }); Son.ambiance('stade', .1); return { ferme: () => sc.arrete(), redim: () => { refais(); ecran.apres(1); }, apres: muet => { sc.joue(0, {}, {}); if (!muet) Son.joue('perd'); } };
};
(window.LV = window.LV || []).push(3);
