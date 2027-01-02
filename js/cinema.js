/* LUCARNE : l'histoire, à l'écran : les scènes animées, l'écran de l'histoire, le cahier déchiré (les textes et les règles sont dans histoire.js) */
'use strict';

/* ---------- les décors ---------- */
Object.assign(FONDS, {
  /** le club, la nuit ; lits : les numéros des projecteurs allumés ; sol : la ligne où l'on pose les pieds */
  club(W, H, lits = [], yb = Math.round(H * .6)) {
    const B = new Buf(W, H), g = graine(77); peintClub(B, W, yb); for (const n of lits) projette(B, W, yb, n); const k = lits.length / 6;
    B.rect(0, yb, W, H - yb, melange('#1b3a3c', '#37704c', .2 + k * .8)); for (const [y, h] of [[0, 7], [16, 11], [43, 20], [86, 40], [170, 80]]) B.rect(0, yb + y, W, h, melange('#1e4042', '#3f7d55', .2 + k * .8));
    for (let i = 0; i < W * (H - yb) / 9; i++) { const x = g() * W, y = yb + g() * (H - yb), q = B.lit(x, y); B.rect(x, y, .5, 1, g() < .5 ? plusSombre(q, .12) : plusClair(q, .08)); }
    for (const n of lits) eclaireSol(B, W, yb, n); B.rect(0, yb + 13, W, 1, melange('#2c5250', '#f4f0dc', .15 + k * .7)); return B;
  },
  /** le vestiaire du club : des crochets, et un de vide au milieu ; mien : le maillot du joueur y est accroché */
  crochets(W, H, mien = 0, ys = Math.round(H * .6)) {
    const B = new Buf(W, H), g = graine(31), c = Math.round(W / 2), T = trouve(TENUES, 'quartier').k; B.rect(0, 0, W, ys, '#4a3a4c'); for (let y = 0, r = 0; y < ys; y += 8, r++) for (let x = -(r % 2) * 9; x < W; x += 18) { B.rect(x, y, 17, 7, g() < .2 ? '#56455a' : g() < .2 ? '#443546' : '#4f3f52'); B.rect(x, y, 17, .5, '#63506a'); }
    const yp = ys - 108; B.rect(0, yp, W, 8, '#7a4a30'); B.rect(0, yp, W, 1, '#b0774e'); B.rect(0, yp + 7, W, 1, '#4a2a1c'); for (let i = 0; i < 40; i++) B.rect(g() * W, yp + 1 + g() * 6, 4 + g() * 8, .5, '#6a3e28');
    const e = 1.25, pas = 40, num = [7, 4, 8, 0, 9, 1, 11, 3]; for (let i = -3; i <= 3; i++) { const x = c + i * pas, vide = i === 0; B.rect(x - 1, yp + 3, 2, 7, '#c9a24a'); B.rect(x - 1, yp + 9, 5, 1.5, '#c9a24a'); B.rect(x + 3, yp + 7, 1, 2, '#ffe08a'); if (!vide) { const m = peintMaillot(T, '', num[i + 3], e); B.colle(m, x - m.w / 2, yp + 10); } }
    B.halo(c, yp + 26, 56, '#ffdf9a', .75, 1); if (mien) { const J = dessinJoueur(), m = peintMaillot(J.tenue.toge ? TENUES[0].k : J.tenue, J.nom, J.num, e * 1.08); B.colle(m, c - m.w / 2, yp + 10); } B.rect(c - 1, yp + 3, 2, 7, '#ffe08a'); B.rect(c - 1, yp + 9, 5, 1.5, '#ffd23e'); if (!mien) for (const [x, y] of [[c + 7, yp + 4], [c - 6, yp + 12]]) { B.rect(x - 1.5, y, 3.5, .5, '#fffbe0'); B.rect(x, y - 1.5, .5, 3.5, '#fffbe0'); }
    for (let x = -4; x < W; x += 58) { B.rect(x + 5, ys - 22, 4, 24, '#3a2420'); B.rect(x + 48, ys - 22, 4, 24, '#3a2420'); } B.rect(0, ys - 26, W, 6, '#a86f3c'); B.rect(0, ys - 26, W, 1, '#d39a5c'); B.rect(0, ys - 21, W, 1, '#5b3820');
    B.rect(0, ys, W, H - ys, '#6a6272'); for (let y = ys, r = 0; y < H; r++) { const h = 9 + r * 4; for (let x = -((r * 17) % 30); x < W; x += 30 + r * 5) B.rect(x, y, 1, h, '#5a5262'); B.rect(0, y + h - 1, W, 1, '#5a5262'); y += h; } B.rect(0, ys, W, 2, '#4a4252'); B.halo(c, ys + 22, 90, '#ffdf9a', .3, 1); return B;
  }
});

/* ---------- les acteurs ---------- */
const ACTEURS = { gege: () => optsGege(), nox: () => NOX, sel: () => SELECTIONNEUR, o1: () => GARDIENS.ombre, o2: () => GARDIENS.ombre, moi: () => optsJoueur(dessinJoueur()) };
const acteur = id => ACTEURS[id] ? ACTEURS[id]() : GARDIENS[id];
/** quelqu'un qu'on ne voit qu'en silhouette : tout s'assombrit, sauf les yeux */
function silhouette(b) { const yeux = new Set([K('#fbf0ff'), K('#b06af0')]), n = b.H * .45; for (let i = 0; i < b.d.length; i++) if (b.d[i] && !(yeux.has(b.d[i]) && i < n * b.W && Math.abs(i % b.W - b.W / 2) < b.W * .12)) b.d[i] = melange(b.d[i], '#120e26', .72); return b; }

/** un papier en gros plan */
function papier(s, mots) {
  if (s.pap === 'lettre') return `<article class="papier lettre"><p>Au club du Quartier.</p><p>Vos joueurs sont mauvais, et ils le seront toujours. <b>Celui qui commence faible restera faible.</b></p><p>Je coupe vos six projecteurs. Pour chaque coupe gagnée, j’en rallumerai un. Si vous n’avez pas les six coupes à la fin de la saison, je ferme votre club.</p><p class="signe">Le Sélectionneur</p></article>`;
  if (s.pap === 'avis') return `<article class="papier avis"><h2>Recherché</h2><span class="tete"></span><p><b>Nox</b></p><p>Joueur masqué. Maillot noir, numéro 10.</p><p>Il efface les lignes de tous les terrains. Si vous le voyez, prévenez-moi !</p><p class="signe">Le Sélectionneur</p></article>`;
  if (s.pap === 'plan') return '<article class="papier planterrain"><h2>Stade de Chartres</h2><span class="dessin"></span><p>Plan du terrain, vu d’en haut</p></article>';
  if (s.pap === 'camera') return `<article class="papier camera"><span class="dessin"></span><p>${s.m === 2 ? 'L’heure, et la pelouse : tout est sur l’image.' : 'Stade de La Haye, caméra 2'}</p></article>`;
  if (s.pap === 'carnet') return `<article class="feuille papier carnet"><h2>Mon carnet d’enquête</h2><span class="dessin"></span><p>${s.m === 2 ? 'Les deux lignes sont parallèles : elles ne se croisent jamais.' : 'Chartres : une ligne en trop, vers le sud-est.'}</p></article>`;
  if (s.pap === 'copie') return `<article class="feuille papier copie"><p class="entete"><span>Nom : ……………</span><span>Copie n° ${s.m}</span></p><ol>${Array.from({ length: 9 }, (_, i) => `<li><i style="width:${[62, 48, 74, 55, 68, 44, 71, 58, 50][(i * 5 + s.m) % 9]}%"></i><em>✓</em></li>`).join('')}<li class="der"><b>${MOTS[s.m - 1]}</b></li></ol></article><p class="phrase" aria-label="Les mots trouvés">${mots.map(m => `<span class="${m ? 'ok' : ''}">${m || '?'}</span>`).join('')}</p>`;
  const P = PAGES[s.m]; return pageCahier(P);
}
/** les dessins posés sur un papier, une fois qu'il est à l'écran */
function garnitPapier(s, B) { const d = $('.dessin', B), t = $('.tete', B); if (t) t.append(poseToile(portraitNox(0, 2.6))); if (d) d.append(poseToile(s.pap === 'plan' ? peintPlanTerrain() : s.pap === 'camera' ? peintCamera(s.m) : peintCarnet(s.m))); }
const pageCahier = P => `<article class="feuille papier page"><h2>${P.t}</h2>${P.p.map(t => `<p>${t}</p>`).join('')}</article>`;

/* ---------- la machine à scènes ---------- */
/** joue une scène dans la boîte d. o : { revoir, suite : texte du bouton à la fin, base : projecteurs } ; promesse : 'fin' ou 'passe' */
class Cinema {
  constructor(d, id, o = {}) { this.d = d; this.id = id; this.S = SCENES[id]; this.o = o; this.A = {}; this.cam = { z: 1, x: 0, y: 0 }; this.camV = { z: 1, x: 0, y: 0 }; this.noir = 0; this.noirV = 0; this.vie = true; this.cache = new Map(); this.fonds = new Map(); this.n = -1; this.parle = ''; this.t0 = performance.now(); FISSURES.n = fissures(E); }
  joue() {
    const n = chScene(this.id), ch = n ? nomCh(CHAPITRES[n - 1]) : TITRE_S[saisonScene(this.id)];
    this.d.innerHTML = `<canvas class="scene"></canvas><div class="papiers"></div><header class="cinehaut">${this.o.sansPasse ? '' : '<button class="pan btn nu petit" data-passe>Passer</button>'}</header><div class="parole"></div>${this.S.so ? `<button class="carton" aria-label="Commencer la scène"><small>${ch}</small><b>${this.S.ti}</b><span>${this.S.so}</span></button>` : ''}`; typo(this.d);
    this.prepare(); this.clic = e => { const b = e.target.closest('button'); if (b && 'passe' in b.dataset) { Son.joue('touche'); return this.finit('passe'); } if (b && b.dataset.rep !== undefined) return this.repond(+b.dataset.rep); if (b && b.closest('.fincarte')) return; this.avance(); }; this.d.addEventListener('click', this.clic);
    this.touches = e => { if ((e.key === 'Enter' || e.key === ' ') && !(e.target && e.target.matches && e.target.matches('button'))) { e.preventDefault(); this.avance(); } }; document.addEventListener('keydown', this.touches);
    const L = this.S.L[0]; this.decor(L); const img = ms => { if (!this.vie) return; requestAnimationFrame(img); if (ms - (this.av || 0) < 33) return; const dt = Math.min(.1, (ms - (this.av || ms)) / 1000); this.av = ms; this.rend((ms - this.t0) / 1000, dt); }; requestAnimationFrame(img);
    if (this.S.so) { Son.joue('boum', .5); this.carton = setTimeout(() => this.avance(), window.__calme ? 1400 : 2300); } else this.pas();
    return new Promise(ok => { this.ok = ok; });
  }
  arrete() { this.vie = false; clearTimeout(this.carton); clearInterval(this.frappe); clearTimeout(this.att); document.removeEventListener('keydown', this.touches); this.d.removeEventListener('click', this.clic); }
  finit(x) { if (!this.vie) return; this.arrete(); this.ok(x); }
  prepare() {
    const p = PX(), T = $('.scene', this.d); this.p = p; this.W = Math.ceil(LJ() / p); this.H = Math.ceil(HJ() / p); this.u = Math.max(1, Math.round(p * (window.devicePixelRatio || 1) / FIN)); this.K = this.S.L.some(s => s.cam) ? Math.min(4, this.u) : 1; /* les scènes avec un zoom sont dessinées plus finement : les pixels restent réguliers */ this.sol = Math.round(Math.min(this.H * .63, this.H - 212 / p)); this.yb = this.sol - 26; T.width = this.W * FIN * this.K; T.height = this.H * FIN * this.K; T.style.width = this.W * p + 'px'; T.style.height = this.H * p + 'px'; this.g = T.getContext('2d'); this.g.imageSmoothingEnabled = false; this.fonds.clear(); this.cache.clear(); this.e = Math.min(1.72, Math.max(1.2, this.sol / 128)); this.fondNu = null;
  }
  redim() { this.prepare(); const s = this.S.L[Math.max(0, this.n)]; if (s && s.pap) this.montrePapier(s); }
  /** les projecteurs allumés au début d'un décor du club */
  lits(s) { const n = chScene(this.id) || 6; if (s.l === 'n') { const L = this.o.revoir ? [1, 2, 3, 4, 5, 6].filter(k => k <= n) : [...new Set([...litsDe(E), n])].sort(); return s.allume ? L.filter(k => k !== s.allume) : L; } return s.l === undefined ? this.L_ || [1, 2, 3, 4, 5, 6] : Array.from({ length: s.l }, (_, i) => i + 1); }
  decor(s) { if (!s || !s.f) return; if (s.f[0] === 'club') this.L_ = this.lits(s); const neuf = !this.F || this.F[0] !== s.f[0] || (s.f[0] === 'stade' && this.F[1] !== s.f[1]); this.F = s.f; if (neuf) { for (const k in this.A) if (!s.a || !(k in s.a)) delete this.A[k]; this.nouveau = true; } }
  fond() {
    const [nom, a, etat] = this.F, k = nom === 'club' ? 'c' + this.L_.join('') : nom + (a || '') + (etat || ''); let c = this.fonds.get(k); if (c) return c;
    if (nom === 'club') c = FONDS.club(this.W, this.H, this.L_, this.yb).toile(); else if (nom === 'vestiaire') c = FONDS.crochets(this.W, this.H, a, this.yb + 8).toile(); else { const S = STADES[a], cr = S.craie; if (etat === 'nu') S.craie = S.pelouse[0]; const b = peintStade(a, this.W, this.H, this.yb + 9, tenueDe(E.joueur.tenue)).image(0, 0); S.craie = cr; if (S.surface) lignesSol(b, this.W, this.yb + 9, etat, cr); c = b.toile(); }
    if (this.fonds.size > 8) this.fonds.delete(this.fonds.keys().next().value); this.fonds.set(k, c); return c;
  }
  /** où l'on pose les pieds */
  lieu(y, x) { const W = this.W; if (y === 'toit') return [x, this.yb - CLUB.toit - this.sol]; if (y === 'gradin') return [x, this.yb - 22 - this.sol]; if (y === 'mat') return [CLUB.mat(W, 6) - W / 2 - 9, this.yb + 7 - this.sol]; return [Math.sign(x) * Math.min(Math.abs(x), Math.abs(x) > 100 ? 1e9 : W / 2 - 20), y]; }
  acteurs(s) {
    for (const k in s.a || {}) {
      const v = s.a[k]; if (!v) { delete this.A[k]; continue; } const [x, y] = this.lieu(v[1], v[0]), a = this.A[k], n = { o: v[2] || {}, x, y }; if (k === 'balle') { this.A[k] = { ...n, x0: x, y0: y, t: 0, d: 0 }; continue; }
      if (a) { const d = Math.hypot(x - a.x, y - a.y); this.A[k] = { ...n, x0: a.x, y0: a.y, t: 0, d: window.__calme ? 0 : d < 2 ? 0 : Math.min(1.7, .25 + d / 78) }; }
      else if (!this.nouveau && !n.o.ombre && typeof v[1] === 'number' && !window.__calme) { const c = x < 0 ? -1 : 1; this.A[k] = { ...n, x0: c * (this.W / 2 + 24), y0: y, t: 0, d: 1.1 }; } else this.A[k] = { ...n, x0: x, y0: y, t: 0, d: 0 };
    }
    this.nouveau = false;
  }
  /* ---- une étape après l'autre ---- */
  avance() {
    if (!this.vie) return; const c = $('.carton', this.d); if (c) { clearTimeout(this.carton); c.remove(); return this.pas(); } if (this.occupe) return; if (this.frappe) return this.toutDire(); if ($('.reps', this.d)) return; Son.joue('tic', .5); this.pas();
  }
  pas() {
    this.n++; const s = this.S.L[this.n]; if (!s) return this.carteFin(); const av = s.trace && this.F && !window.__calme ? this.fond() : null; this.decor(s); this.tr = av ? { av, t: 0 } : null; this.acteurs(s); if (s.cam !== undefined) this.camV = s.cam ? { x: s.cam[0], y: s.cam[1], z: Math.max(1, Math.round(s.cam[2] * this.u) / this.u) } : { x: 0, y: 0, z: 1 }; if (s.noir !== undefined) this.noirV = s.noir; if (this.noirV) Son.ambiance(null); $('.papiers', this.d).textContent = ''; if (s.s) Son.joue(s.s, s.s === 'hymne' ? .7 : .85);
    if (s.allume) this.allumage(s.allume); if (s.eteint) this.extinction(); if (s.pap) return this.montrePapier(s, 1); if (s.c) return this.choix(s); this.dit(s.q, s.t || s.n, s.al);
  }
  /** les lampes s'éteignent une par une */
  async extinction() { this.L_ = [1, 2, 3, 4, 5, 6]; if (window.__calme) { this.L_ = []; return; } await attend(500); for (let k = 5; k >= 0 && this.vie; k--) { this.L_ = [1, 2, 3, 4, 5, 6].slice(0, k); Son.joue('boum', .6); vibre(15); await attend(330); } }
  /** un projecteur clignote, puis reste allumé */
  async allumage(n) { const a = this.L_, b = [...a, n].sort(); if (!window.__calme) for (const d of [320, 70, 120, 60, 90]) { if (!this.vie) return; this.L_ = this.L_ === a ? b : a; if (this.L_ === b) Son.joue('tic', .8); await attend(d); } if (!this.vie) return; this.L_ = b; Son.joue('ouvre', .8); vibre([20, 40, 60]); }
  dit(q, t, al) {
    const B = $('.parole', this.d), col = q ? QUI[q][1] : '', nom = q ? al || QUI[q][0] : ''; this.parle = q || ''; B.innerHTML = `<div class="pan bulle-c ${q ? '' : 'recit'}"><p class="sr" aria-live="polite">${nom ? (q === 'moi' ? nomJoueur() : nom) + ' : ' : ''}${M(t)}</p><div aria-hidden="true">${nom ? `<b style="color:${col}">${q === 'moi' ? nomJoueur() : nom}</b>` : ''}<p class="txt">${M(t)}</p></div><i aria-hidden="true">▼</i></div>`; typo(B);
    const P = $('.txt', B), w = document.createTreeWalker(P, NodeFilter.SHOW_TEXT), N = []; for (let n; (n = w.nextNode());) N.push(n); const L = []; for (const n of N) { const f = document.createDocumentFragment(); for (const c of n.nodeValue) { const i = document.createElement('u'); i.textContent = c; f.append(i); L.push(i); } n.replaceWith(f); } this.lettres = L;
    if (window.__calme) return this.toutDire(); let k = 0, pause = 0; this.frappe = setInterval(() => { if (pause-- > 0) return; for (let j = 0; j < 2 && k < L.length; j++) { L[k].className = 'v'; const c = L[k].textContent; k++; if (/[.!?…]/.test(c) && k < L.length) { pause = 6; break; } if (c === ',') { pause = 2; break; } } if (k % 6 < 2 && this.parle) Son.joue('tic', .12); if (k >= L.length) this.toutDire(); }, 34);
  }
  toutDire() { clearInterval(this.frappe); this.frappe = 0; (this.lettres || []).forEach(l => { l.className = 'v'; }); const b = $('.bulle-c', this.d); if (b) b.classList.add('pret'); this.muet = this.parle; this.parle = ''; }
  choix(s) { this.parle = ''; $('.parole', this.d).innerHTML = `<div class="reps"><p class="pan">${nomJoueur()}, tu réponds :</p>${s.c.map((c, i) => bouton(c[0], 'nu', `data-rep="${i}"`)).join('')}</div>`; typo($('.parole', this.d)); }
  repond(i) { const s = this.S.L[this.n], c = s && s.c && s.c[i]; if (!c) return; Son.joue('touche'); this.dit(c[1], c[2], s.al); }
  montrePapier(s, neuf) { const M_ = MOTS.map((m, i) => (this.o.revoir ? i + 1 <= s.m : i + 1 === s.m || sceneVue(E, 'b' + (i + 1))) ? m : ''); $('.papiers', this.d).innerHTML = papier(s, M_); garnitPapier(s, this.d); typo($('.papiers', this.d)); this.parle = ''; $('.parole', this.d).innerHTML = bouton('Suite', 'or grand', 'data-suite'); if (neuf) Son.joue('papier'); const B = $('.papiers', this.d), a = B.firstElementChild, h = B.clientHeight; a.classList.toggle('serre', B.scrollHeight > h + 2); }
  carteFin() { const f = this.S.fin; if (!f) return this.finit('fin'); $('.cinehaut', this.d).textContent = ''; $('.parole', this.d).textContent = ''; const d = document.createElement('div'); d.className = 'carton fincarte'; d.innerHTML = `<small>${f}</small><b>${this.S.ti}</b><span>${this.S.fin2 || ''}</span>${bouton('Continuer', 'or', 'data-fin')}`; this.d.append(typo(d)); Son.joue('hymne', .7); $('[data-fin]', d).addEventListener('click', e => { e.stopPropagation(); Son.joue('touche'); this.finit('fin'); }); }
  /* ---- le dessin ---- */
  image(k, o) { let v = this.cache.get(k); if (!v) { const f = figure(o); if (o.sil) silhouette(f.b); v = { c: f.b.toile(), ox: f.ox, oy: f.oy }; this.cache.set(k, v); if (this.cache.size > 90) this.cache.delete(this.cache.keys().next().value); } return v; }
  rend(t, dt) {
    if (!this.F) return; const g = this.g, W = this.W, cx = W / 2, calme = window.__calme, k = calme ? 1 : 1 - Math.pow(.004, dt); for (const c of ['x', 'y', 'z']) { const e = this.camV[c] - this.cam[c]; this.cam[c] = Math.abs(e) < (c === 'z' ? .004 : .2) ? this.camV[c] : this.cam[c] + e * k; } this.noir += (this.noirV - this.noir) * k; const C = this.cam, q = C.z > 1.001 ? 1 : 0, z = C.z, f = (z - 1) / Math.max(.001, Math.max(this.camV.z, z) - 1) * q;
    const px = cx + C.x, py = this.sol + C.y, ox = Math.min(0, Math.max(W - W * z, (cx - px * z) * f + (1 - f) * (cx - cx * z))), oy = Math.min(0, Math.max(this.H - this.H * z, (this.sol - 40 - py * z) * f + (1 - f) * (this.sol - this.sol * z)));
    const K_ = this.K; g.setTransform(z * K_, 0, 0, z * K_, Math.round(ox * FIN * K_), Math.round(oy * FIN * K_)); { const F = this.fond(), T = this.tr; if (T && T.t < 1) { T.t += dt / 1.5; const u = Math.min(1, T.t), w = Math.round(F.width * u); g.drawImage(T.av, 0, 0); if (w) g.drawImage(F, 0, 0, w, F.height, 0, 0, w, F.height); g.fillStyle = '#fffdf2'; for (let i = 0; i < 26; i++) { const a = Math.random(); g.fillRect(w - a * a * 40, (this.sol - 20 + Math.random() * 70) * FIN, 2, 2); } } else g.drawImage(F, 0, 0); } if (this.noir > .01) { g.fillStyle = `rgba(14,10,34,${.74 * this.noir})`; g.fillRect(0, 0, W * FIN, this.H * FIN); }
    const L = Object.entries(this.A).map(([id, a]) => { a.t += dt; const u = a.d ? Math.min(1, a.t / a.d) : 1; a.x_ = a.x0 + (a.x - a.x0) * u; a.y_ = a.y0 + (a.y - a.y0) * u; a.va = u < 1; return [id, a]; }).sort((a, b) => a[1].y_ - b[1].y_);
    for (const [id, a] of L) {
      const X = cx + a.x_, Y = this.sol + a.y_; if (Math.abs(a.x_) > W / 2 + 40) continue; if (id === 'balle') { const c = this.image2('balle', () => { const b = new Buf(16, 16); dessineBallon(b, 8, 8, 5.4, .5, trouve(BALLONS, 'nox')); return b; }); this.ombre(X, Y, 6); g.drawImage(c, Math.round((X - 8) * FIN), Math.round((Y - 13) * FIN)); continue; }
      const R = acteur(id), s = Math.round(this.e * (a.o.e || 1) * (R.s || 1) * 12) / 12, sens = Math.sign(a.x - a.x0), dos = !a.va && !!a.o.dos, pose = a.va ? (Math.floor(t * 7) % 2 ? 'course1' : 'course2') : a.o.p || 'debout', parle = this.parle === id && Math.floor(t * 8) % 2 === 0, hum = parle ? 'crie' : a.o.h === 'triste' ? '' : a.o.h !== undefined ? a.o.h : R.humeur || '', r = a.va ? sens * .9 : a.o.r || 0;
      const P = POSES[pose], souffle = calme || a.va ? 0 : Math.round(Math.sin(t * 2.2 + X) * .5 + .5) * .5, Q = souffle ? { ...P, cou: [P.cou[0], P.cou[1] + .5], tete: [P.tete[0], P.tete[1] + .7] } : P, F = this.image(id + s + pose + souffle + hum + r + (dos ? 'd' : '') + (a.o.ombre ? 'o' : '') + FISSURES.n, { ...R, s, pose: Q, dos, tour: r, humeur: hum, sil: a.o.ombre, large: 80, haut: a.o.coupe ? 84 : 78 });
      const bond = parle && !calme ? .5 : 0; if (a.o.ombre && !calme) { const h = 30 * s, G = g.createRadialGradient(X * FIN, (Y - h) * FIN, 2, X * FIN, (Y - h) * FIN, 46 * s * FIN); G.addColorStop(0, `rgba(150,90,240,${.2 + .06 * Math.sin(t * 3)})`); G.addColorStop(1, 'rgba(150,90,240,0)'); g.fillStyle = G; g.fillRect((X - 50 * s) * FIN, (Y - h - 50 * s) * FIN, 100 * s * FIN, 100 * s * FIN); }
      this.ombre(X, Y, 10 * s); g.drawImage(F.c, Math.round((X - F.ox) * FIN), Math.round((Y - F.oy - bond) * FIN));
      if (a.o.coupe) { const c = this.image2('coupe' + a.o.coupe + s, () => peintCoupe(a.o.coupe, .62 * s)); g.drawImage(c, Math.round((X - c.lw / 2) * FIN), Math.round((Y + POSES.porte.mG[1] * s - c.lh + 2 - bond) * FIN)); }
      if (this.parle === id || this.muet === id) { const y = Y - (a.o.coupe ? 92 : 62) * s - (calme ? 0 : Math.abs(Math.sin(t * 3)) * 2); g.fillStyle = '#161226'; for (let i = 0; i < 5; i++) g.fillRect(Math.round((X - 4.5 + i) * FIN), Math.round((y + i - .5) * FIN), Math.round((9 - i * 2) * FIN), FIN + 1); g.fillStyle = '#ffd23e'; for (let i = 0; i < 3; i++) g.fillRect(Math.round((X - 2.5 + i) * FIN), Math.round((y + i + .5) * FIN), Math.round((5 - i * 2) * FIN), FIN); }
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  image2(k, f) { let v = this.cache.get(k); if (!v) { v = f().toile(); this.cache.set(k, v); } return v; }
  ombre(x, y, r) { const g = this.g; g.fillStyle = 'rgba(8,10,26,.42)'; g.beginPath(); g.ellipse(x * FIN, y * FIN, r * FIN, r * .28 * FIN, 0, 0, 6.3); g.fill(); }
}

/* ---------- l'écran d'une scène ---------- */
/** a : { L : les scènes à jouer, revoir, suite : où aller ensuite } */
ECRANS.scene = (s, a) => {
  const L = a.L.filter(id => SCENES[id]), suite = a.suite || ['terrain']; let i = a.i || 0, C = null, T = [];
  const sort = () => { const bon = () => { if (!T.length) return; const N = T; T = []; setTimeout(() => { Son.joue('ouvre'); bulle(`Nouveau trophée : ${N.map(id => TROPHEES.find(t => t.id === id).nom).join(', ')}.`, 3800, 'haute'); }, 900); }; va(...suite).then(bon); };
  const une = async () => {
    Son.ambiance('menu', .1); C = new Cinema(s, L[i], { revoir: a.revoir }); const r = await C.joue(); if (!ecran || ecran.s !== s) return; if (!a.revoir) { T.push(...noteScene(E, L[i])); garde(); } i++; a.i = i; // si l'écran change de taille, on reprend à la bonne scène
    if (i >= L.length) return sort(); if (r === 'passe' && a.revoir) return sort();
    const d = document.createElement('div'); d.className = 'carton fincarte'; d.innerHTML = `<small>${pluriel(L.length - i, 'scène')} à voir</small><b>${SCENES[L[i]].ti}</b><span>${SCENES[L[i]].so}</span><div class="rang">${bouton('Plus tard', 'nu', 'data-non')}${bouton('Continuer', 'or', 'data-oui')}</div>`; $('.parole', s).textContent = ''; $('.papiers', s).textContent = ''; $('.cinehaut', s).textContent = ''; s.append(typo(d)); $('[data-oui]', d).focus({ preventScroll: true });
    d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; Son.joue('touche'); if ('non' in b.dataset) sort(); else une(); });
  };
  if (i >= L.length) { setTimeout(sort, 0); return {}; } une(); return { ferme: () => C && C.arrete(), redim: () => { if (C && C.vie) C.redim(); else refais(); }, passe: () => C && C.vie ? C.finit('passe') : sort() };
};
/** lance tout ce qui attend, puis va à la suite */
const vaHistoire = (L, ...suite) => va('scene', { L, suite: suite.length ? suite : ['terrain'] });
/** la scène n'a pas encore été vue : on la joue avant d'aller plus loin */
const avecScene = (id, ...suite) => sceneVue(E, id) || !sceneSuit(E, id) ? va(...suite) : vaHistoire([...(sceneVue(E, OUVRE[saisonScene(id)]) ? [] : [OUVRE[saisonScene(id)]]), id], ...suite);

/* ---------- l'écran de l'histoire ---------- */
/** la tête de Nox, en grand, avec ses fissures */
function portraitNox(n, e = 4.6) { const v = FISSURES.n; FISSURES.n = n; const f = figure({ ...NOX, s: e, pose: POSES.debout, large: 46, haut: 74 }), [x, y] = POSES.debout.tete, b = f.b.coupe(f.ox + x * e - 9 * e, f.oy + y * e - 11 * e, 18 * e, 20 * e); FISSURES.n = v; return b; }
/** une page du cahier, en petit */
function petitePage(n, ok) {
  const P = new Buf(44, 56), q = graine(n * 7), bord = []; for (let y = 2; y <= 54; y += 3) bord.push([2 + q() * 3, y]); P.poly([[6, 2], [41, 2], [41, 50], ...Array.from({ length: 9 }, (_, i) => [40 - i * 4, 50 + q() * 4]), ...bord.reverse()], ok ? '#fbf3dc' : '#3a2f5c');
  if (ok) { for (let y = 11; y < 50; y += 6) P.rect(7, y, 33, .5, '#a9c4e6'); P.rect(11, 4, .5, 47, '#e58a86'); for (let y = 8; y < 36; y += 6) { let x = 14; while (x < 33) { const w = 2 + q() * 5; P.rect(x, y + 1, w, 1, '#33406e'); x += w + 2; } } } P.contour(ENCRE, 2); return P;
}
let saisonHistoire = 0; // l'onglet choisi
const histoireCommencee = n => sceneVue(E, OUVRE[n]) || sceneAtteinte(E, OUVRE[n]);
ECRANS.histoire = s => {
  const S_ = saisonHistoire || (saisonDe(CHAPITRES[E.chv - 1]) === 2 || !histoireCommencee(1) && histoireCommencee(2) ? 2 : 1), deux = PRETS.some(C => saisonDe(C) === 2 && episodeOuvert(E, C.eps[0])), un = S_ === 1;
  const ordre = un ? ORDRE : ORDRE2, D = scenesDues(E, ordre), L = litsDe(E), M_ = motsDe(E), W = Math.ceil(LJ() / PX()), fi = fissures(E), P = pagesDe(E), pro = PALIERS_MASQUE.find(k => k > (E.ebn || 0)), vues = ordre.filter(id => sceneVue(E, id)), nuit = nuitOuverte(E), A = E.nox, dit = un ? suiteHistoire(E) : suiteEnquete(E), connu = sceneVue(E, 'n') || sceneVue(E, 'p2'), I = indicesDe(E);
  const suite = D.length ? bouton(vues.length ? `Voir la suite (${pluriel(D.length, 'scène')})` : 'Commencer l’histoire', 'or grand', 'data-suite') : '';
  s.append(fond('nuit', tenueDe(E.joueur.tenue)));
  s.insertAdjacentHTML('beforeend', `${haut('L’histoire', TITRE_S[S_], 'terrain')}<div class="defile histoire">${deux ? `<div class="onglets-s">${[1, 2].map(n => `<button class="pan" data-saison="${n}" aria-pressed="${n === S_}">Saison ${n}</button>`).join('')}</div>` : ''}${un ? `<section class="pan bloc club"><div class="vueclub"></div><p><b>${L.length === 6 ? 'Les six projecteurs sont rallumés.' : `Projecteurs rallumés : ${L.length} sur 6`}</b>${dit ? `<br>${dit}` : ''}</p>${suite}${nuit ? bouton(A.ok ? 'La revanche contre Nox' : 'Le match de nuit', A.ok ? 'nu' : 'or grand', 'data-nuit') : ''}${A.ok ? '<p class="petit">La revanche : dix questions, toutes Difficile ou Légende.</p>' : ''}</section><section class="pan bloc"><h2>Les mots des copies</h2><p class="phrase">${M_.map(m => `<span class="${m ? 'ok' : ''}">${m || '?'}</span>`).join('')}</p><p class="petit">${M_.every(Boolean) ? 'La phrase est complète.' : 'À chaque finale gagnée, tu trouves un mot écrit par le garçon masqué. Ensemble, ils forment une phrase.'}</p></section>` : `<section class="pan bloc club"><h2>Mon carnet d’enquête</h2><div class="vuecarnet"></div>${dit ? `<p>${dit}</p>` : ''}${suite}</section>${I.length ? `<section class="pan bloc"><h2>Les indices</h2><ul class="indices">${I.map(x => `<li><b>${x[1]}</b><small>${x[2]}</small></li>`).join('')}</ul></section>` : ''}`}<section class="pan bloc nox"><span class="pn"></span><div><h2>${connu ? 'Nox' : 'Le garçon masqué'}</h2><p>${fi ? `Il y a ${pluriel(fi, 'fissure')} sur son masque.` : 'Son masque est intact.'} Chaque fois que tu bats une ancienne erreur, il s’abîme un peu plus.</p><p class="petit">${pro ? `Prochaine fissure : ${nb(E.ebn || 0)} sur ${pro} ${pro > 1 ? 'erreurs battues' : 'erreur battue'}.` : 'Il ne peut plus se fissurer davantage.'}</p></div></section><section class="pan bloc"><h2>Le cahier déchiré</h2><div class="pages">${[1, 2, 3, 4, 5, 6].map(n => `<button data-page="${n}" aria-label="Page ${n}${P.includes(n) ? '' : ', à trouver'}"></button>`).join('')}</div><p class="petit">${P.length ? 'Touche une page pour la lire.' : 'Il y a une page à trouver dans chaque saison.'}</p></section>${vues.length ? `<section class="pan bloc"><h2>Revoir une scène</h2><ul class="revoir">${vues.map(id => `<li><button data-rv="${id}"><b>${SCENES[id].ti}</b><small>${SCENES[id].so}</small><em>▶</em></button></li>`).join('')}</ul></section>` : ''}</div>`);
  if (un) { const w = Math.min(176, W - 34), b = FONDS.club(w, 158, L, 140); $('.vueclub', s).append(poseToile(b)); } else $('.vuecarnet', s).append(poseToile(peintCarnet(sceneVue(E, 'b8') ? 2 : sceneVue(E, 'b7') ? 1 : 0))); $('.pn', s).append(poseToile(portraitNox(fi, 3.6))); $$('.pages button', s).forEach((b, i) => { b.append(poseToile(petitePage(i + 1, P.includes(i + 1)))); b.insertAdjacentHTML('beforeend', `<b>${P.includes(i + 1) ? i + 1 : '?'}</b>`); });
  s.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.saison) { if (+b.dataset.saison === S_) return; Son.joue('touche'); saisonHistoire = +b.dataset.saison; return refais(); } if ('suite' in b.dataset) { Son.joue('touche'); return vaHistoire(D, 'histoire'); } if ('nuit' in b.dataset) { Son.joue('touche'); return E.hi.n ? va('match', { ep: 0, c: 'nuit' }) : vaHistoire(['n'], 'match', { ep: 0, c: 'nuit' }); }
    if (b.dataset.rv) { Son.joue('touche'); return va('scene', { L: [b.dataset.rv], revoir: 1, suite: ['histoire'] }); }
    if (b.dataset.page) { const n = +b.dataset.page; if (!P.includes(n)) { Son.joue('non'); return bulle(n === 1 ? 'Tu trouveras cette page à la fin de la saison 1.' : `Tu trouveras cette page à la fin de la saison ${n}.`); } Son.joue('papier'); dialogue('Le cahier déchiré', pageCahier(PAGES[n]), [['Refermer', 'or', 1]]); }
  });
  Son.ambiance('menu', .2); return { redim: 1, ferme: () => { if (!ecran || ecran.nom !== 'histoire') setTimeout(() => { if (ecran && !['histoire', 'scene'].includes(ecran.nom)) saisonHistoire = 0; }, 900); } };
};
/** sur le terrain : la suite de l'histoire attend */
function rappelHistoire(sai = 1) {
  const D = scenesDues(E, sai === 2 ? ORDRE2 : ORDRE), n = sai === 1 && nuitAJouer(E); if (!D.length && !n) return null; const d = document.createElement('button'); d.className = 'pan decra histo'; d.innerHTML = `<span class="tn"></span><span><b>${D.length ? 'La suite de l’histoire' : 'Le match de nuit'}</b><small>${D.length ? pluriel(D.length, 'scène') + ' à voir' : 'Le garçon masqué t’attend au club'}</small></span><em>▶</em>`; $('.tn', d).append(poseToile(portraitNox(fissures(E), 1.9))); d.addEventListener('click', () => { Son.joue('touche'); saisonHistoire = sai; va('histoire'); }); return d;
}
(window.LV = window.LV || []).push(12);
