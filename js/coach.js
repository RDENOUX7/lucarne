/* LUCARNE : le vestiaire, les trophées, les copies et l'espace du coach */
'use strict';

/* ---------- les petites images du vestiaire ---------- */
const teteDe = () => { const t = POSES.debout.tete; return t; };
/** gros plan sur la tête */
const petiteTete = (peau, coiffe, o = {}) => { const k = 1.75, f = figure({ s: k, pose: POSES.debout, tenue: TENUES[0].k, peau, coiffe, large: 34, haut: 66, ...o }), [x, y] = teteDe(); return f.b.coupe(f.ox + x * k - 17, f.oy + y * k - 17, 34, 33); };
/** gros plan sur le buste */
const petitMaillot = (k, o = {}) => { const f = figure({ s: 1.12, pose: POSES.debout, tenue: k, peau: 2, coiffe: { s: 'court', c: '#23191a' }, toge: k.toge, large: 34, haut: 66, ...o }), y = POSES.debout.cou[1]; return f.b.coupe(f.ox - 15, f.oy + y * 1.12 - 3, 30, 33); };
/** gros plan sur les pieds */
const petitsPieds = (te, peau) => { const f = figure({ s: 2.3, pose: POSES.debout, tenue: te, peau, coiffe: { s: 'court', c: '#23191a' }, toge: te.toge, large: 30, haut: 60 }); return f.b.coupe(f.ox - 20, f.oy - 22, 40, 26); };
/** une célébration en miniature, à son plus beau moment */
const VUES_F = { siu: 2, maillot: 2, mbappe: 1.2, zen: 1.8, why: 1, henry: .9, dentiste: 1.6, cantona: 1.8, roue: .22, adebayor: .6, ko: 2.4, selfie: .7, banc: 1.2, photo: .2, heros: 2.2, arc: .5, baiser: 2, kaka: 1.5, mdemira: 1.1, glissebras: 1.4, salto: .5, saut: .35, glissade: .6, drogba: .9, chiesa: .7, dab: .5, viking: .8, the: 1.2, saumon: 2.6, code: 2.4, balance: 2.2, saltos: .62, moonwalk: .9, chenille: .3, tapis: 1.9, griddy: 2.2, cireur: .5, ola: .3, signes: .6, bus: 2.6 };
const petiteFete = (J, id) => { const F = FETES[id], q = VUES_F[id] ?? .35, r = { ...F(q), mots: [], flash: 0, flashs: undefined }, s = ['code', 'saumon', 'balance', 'chenille', 'tapis', 'ola'].includes(id) ? .5 : id === 'bus' ? .36 : id === 'cireur' ? .55 : .62, c = document.createElement('canvas'), A = optsAmis(), sm = id === 'salto' || id === 'saltos'; c.width = 38 * FIN; c.height = 40 * FIN; c.lw = 38; c.lh = 40; const g = c.getContext('2d'); if (r.photo) r.photo = 0; dessineFete(r, q, { g, x: 19 - (r.dx || 0) * s - (r.plat && r.ang ? (r.ang > 0 ? 6 : -4) : 0), y: sm ? 38 : 36, s, j: optsJoueur(J), amis: A, W: 38, im: (k, o) => { const f = figure({ ...o, s }); return { c: f.b.toile(), ox: f.ox, oy: f.oy }; }, prop: (k, f) => f() }); return c; };
/** le maillot d'un coéquipier, vu de dos ; gris tant qu'il n'est pas recruté */
const petitMaillotDe = (J, id) => { const v = vedette(id), t = tenueDe(J.tenue); return peintMaillot(t.toge ? TENUES[0].k : t, v.dos, v.num, 1.12); };
/** un point d'interrogation, pour ce qui est caché */
const mystere = () => { const b = new Buf(38, 40); ecrisFin(b, '?', 28, 20, 5, '#4a5673', L57P); b.contour('#161226'); return b; };
const petitBallon = o => { const b = new Buf(26, 26); dessineBallon(b, 13, 13, 11, .5, { c: o.c, m: o.m || 'pentagones' }); return b; };

/* ---------- le vestiaire (et la création du joueur) ---------- */
/** les onglets, et les rayons de chacun ; « peau » n'est pas un objet : tout le monde choisit la sienne */
const CASIER = [
  { k: 'carte', n: 'Carte', i: 'etoile', R: [] },
  { k: 'tete', n: 'Tête', i: 'visage', R: [['h', 'Coupe'], ['c', 'Couleur'], ['r', 'Barbe'], ['a', 'Chapeau'], ['v', 'Visage'], ['peau', 'Peau']] },
  { k: 'tenue', n: 'Maillot', i: 'maillot', R: [['t', 'Maillots'], ['s', 'Brassard']] },
  { k: 'pieds', n: 'Pieds', i: 'chaussure', R: [['p', 'Crampons']] },
  { k: 'ballon', n: 'Ballon', i: 'ballon', R: [['b', 'Ballons']] },
  { k: 'fete', n: 'Célébrations', i: 'fete', R: [['f', 'Célébrations']] },
  { k: 'equipe', n: 'Équipe', i: 'copain', R: [['j', 'Coéquipiers']] }
];
const porte = (J, r) => r === 'j' ? null : r === 'h' ? J.coiffe.s : r === 'c' ? (TEINTES.find(t => t.c === J.coiffe.c) || TEINTES[0]).id : J[RAYONS[r].ch];
const met = (J, r, o) => { if (r === 'j') { const L = equipeDe(E); if (!L.includes(o.id)) E.eq = [...L.slice(1), o.id]; } else if (r === 'h') J.coiffe.s = o.id; else if (r === 'c') J.coiffe.c = o.c; else J[RAYONS[r].ch] = o.id; };
const copieJ = J => JSON.parse(JSON.stringify(J));
let ongletVestiaire = 'carte', rayonVestiaire = {};
ECRANS.vestiaire = (s, premier) => {
  if (!E.joueur) E.joueur = copieJ(JOUEUR0); const J = E.joueur; let onglet = premier ? 'nom' : ongletVestiaire, dos = false, essai = null, ved = null;
  const O = premier ? [{ k: 'nom', n: 'Nom', i: 'feuille', R: [] }, { ...CASIER[1], R: CASIER[1].R.filter(x => 'hc'.includes(x[0]) || x[0] === 'peau') }, { ...CASIER[2], R: [['t', 'Maillots']] }] : CASIER;
  s.insertAdjacentHTML('beforeend', `${premier ? `<header class="haut"><div class="pan titre"><h1>Crée ton joueur</h1></div>${btSon()}</header>` : `<header class="haut chap"><div class="pan titre"><div class="gauche"><h1>Vestiaire</h1><p class="coll"></p></div><b class="bourse"></b></div>${btSon()}</header>`}<button class="modele" aria-label="Retourner le joueur"></button><div class="pan casier"><div class="onglets" role="tablist">${O.map(o => `<button role="tab" data-o="${o.k}">${imgIcone(o.i)}<span>${o.n}</span></button>`).join('')}</div><div class="rayons"></div><div class="choix"></div><div class="etiq" aria-live="polite"></div></div>${premier ? `<div class="rang signe">${bouton('Coach, ou partie à reprendre', 'nu petit', 'data-coach')}${bouton('Signer', 'or grand', 'data-signe')}</div>` : nav('vestiaire')}`);
  const place = $('.modele', s), p = PX(), W = Math.ceil(LJ() / p), H = Math.floor(place.offsetHeight / p), sol = (place.offsetTop + place.offsetHeight) / p, taille = Math.min(2.5, Math.max(.9, (H - 14) / 53)); let decorDe = '';
  const porteur = () => { if (!essai || essai.r === 'j') return J; const K_ = copieJ(J); met(K_, essai.r, essai.o); return K_; };
  /** redessine le joueur, avec l'objet à l'essai s'il y en a un */
  const modele = () => {
    const K_ = porteur(), te = tenueDe(K_.tenue), ici = O.find(o => o.k === onglet), ry = ici.k === 'fete' ? K_.fete : null;
    if (decorDe !== K_.tenue) { decorDe = K_.tenue; $$('.scene', s).forEach(x => x.remove()); s.prepend(fond('vestiaire', te, sol - 13)); }
    const o = { dos, y: H - 6, humeur: 'content', ballon: ici.k === 'ballon' ? ballonDe(K_.ballon) : null, amis: optsAmis(), balle: ballonDe(K_.ballon), sons: 1, groupe: ici.k === 'equipe' ? [...equipeDe(E).slice(essai ? 1 : 0), ...(essai ? [essai.o.id] : [])].map(id => { const v = vedette(id); return { id, peau: v.peau, coiffe: v.coiffe, barbe: v.barbe, num: v.num, nom: v.dos, dit: nomCourt(id), tenue: te.toge ? TENUES[0].k : te }; }) : null }; if (!ved) { ved = new Vedette(W, H, taille, habille(K_), { ...o }); place.append(poseToile(ved.t)); } else ved.porte(habille(K_), o); const mode = ry && !dos ? ry : 'repos'; if (mode !== ved.mode) ved.joue(mode);
  };
  const compte = () => { if (premier) return; $('.coll', s).textContent = `${pluriel(nbObjets(E), 'objet')} sur ${COLLECTION.length}`; $('.bourse', s).innerHTML = sousPieces(pieces(E), 1.6); };
  const change = () => { garde(); modele(); };
  /** la ligne du bas : le nom de l'objet, et ce qu'on peut en faire */
  const etiquette = () => {
    const e = $('.etiq', s), R = rayon(); if (!R || R === 'peau' || premier) { e.textContent = ''; e.hidden = true; return; } e.hidden = false; const o = essai ? essai.o : trouve(RAYONS[R].L, R === 'j' ? E.eq[0] : porte(J, R)), a = !essai, n = o.prix ? pieces(E) - o.prix : 0;
    const cache = cache_(E, R, o), ra = rarete(R, o), av = o.va && !cache ? o.va(E) : null, eq = R === 'j' ? equipeDe(E) : null, v = R === 'j' ? vedette(o.id) : null, dansEq = v && !essai; if (R === 'j' && a) { e.innerHTML = `<span><b>${enListe(eq.map(nomCourt))}</b><small>Ton équipe : ils te font des passes, et tu leur en fais. Touche un maillot pour changer.</small></span>`; return; }
    e.innerHTML = `<span><b>${cache ? 'Célébration secrète' : o.nom}${ra ? `<em class="r${ra}">${RARETES[ra].nom}</em>` : ''}</b><small>${o.de && !cache ? `La célébration ${/^(du|des) /.test(o.de) ? '' : /^[AEIOUYÀÁÂÉÈÊÎÔÛ]/.test(o.de) ? 'd’' : 'de '}${o.de}. ` : v ? `${v.poste}, ${v.pays}. ` : ''}${cache ? `Un indice : « ${o.secret} »` : a ? (o.de ? '' : o.ok || o.prix ? 'À toi' : 'De base') : o.prix ? (n < 0 ? `${v ? '' : 'À l’essai. '}Il te manque ${pluriel(-n, 'pièce')}.` : v ? 'Touche le prix pour le recruter.' : 'À l’essai. Touche le prix pour le garder.') : `${o.si}${av && av[1] > 1 ? ` : ${av[0]} sur ${av[1]}` : ''}.`}</small></span>${a ? '' : o.prix ? `<button class="pan btn petit ${n < 0 ? 'nu' : 'or'}" data-achat${n < 0 ? ' disabled' : ''}>${sousPieces(o.prix, 1.2)}</button>` : imgIcone('cadenas', 1.4)}`; void dansEq;
  };
  const rayon = () => { const L = O.find(o => o.k === onglet).R; if (!L.length) return null; const m = rayonVestiaire[onglet]; return L.some(x => x[0] === m) ? m : L[0][0]; };
  /** l'image d'un objet dans la grille */
  const image = (R, o) => {
    const c = { ...J.coiffe }; if (R === 'h') return petiteTete(J.peau, { s: o.id, c: c.c, fantaisie: 1 }); if (R === 'c') return petiteTete(J.peau, { s: c.s === 'rase' ? 'court' : c.s, c: o.c, fantaisie: 1 }); if (R === 'r') return petiteTete(J.peau, { s: 'court', c: c.c }, { barbe: o.id === 'rien' ? null : { t: o.id, c: habille({ ...J, barbe: o.id }).barbe.c } }); if (R === 'a' || R === 'v') return petiteTete(J.peau, c, { accs: o.id === 'rien' ? [] : [o] });
    if (R === 't') return petitMaillot(o.k); if (R === 's') return petitMaillot(tenueDe(J.tenue).toge ? TENUES[0].k : tenueDe(J.tenue), { brassard: o.c, peau: J.peau }); if (R === 'p') return petitsPieds(habille({ ...J, tenue: tenueDe(J.tenue).toge ? 'domicile' : J.tenue, crampons: o.id }).tenue, J.peau); if (R === 'b') return petitBallon(o); if (R === 'j') return petitMaillotDe(J, o.id); return cache_(E, R, o) ? mystere() : petiteFete(dessinJoueur(), o.id);
  };
  const peint = () => {
    const neuf = nouveauxObjets(), c = $('.choix', s), R = rayon(), ici = O.find(o => o.k === onglet), a = r => !premier && neuf.some(k => k[0] === r);
    $$('[data-o]', s).forEach(b => { const o = O.find(x => x.k === b.dataset.o); $$('.pt', b).forEach(x => x.remove()); if (o.R.some(x => a(x[0]))) b.insertAdjacentHTML('beforeend', '<i class="pt"></i>'); b.classList.toggle('ici', o === ici); b.setAttribute('aria-selected', o === ici); });
    const z = $('.rayons', s); z.hidden = ici.R.length < 2; z.innerHTML = ici.R.length < 2 ? '' : ici.R.map(([k, n]) => `<button data-r="${k}" class="${k === R ? 'ici' : ''}">${n}${a(k) ? '<i class="pt"></i>' : ''}</button>`).join('');
    c.className = 'choix c-' + onglet; c.scrollTop = 0;
    if (onglet === 'carte' || onglet === 'nom') {
      const S = statistiques(E), n = noteDe(E), nom = `<label class="ligne"><span>Ton nom sur le maillot</span><input type="text" maxlength="10" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" value="${J.nom.replace(/"/g, '&quot;')}" placeholder="10 lettres maximum"></label><div class="ligne"><span>Ton numéro</span><div class="num">${bouton('−', 'nu', 'data-n="-1" aria-label="Moins"')}<b>${J.num}</b>${bouton('+', 'nu', 'data-n="1" aria-label="Plus"')}</div></div>`;
      c.innerHTML = premier ? nom : `<div class="fichej"><div class="note"><b>${n}</b><small>sur 99</small></div><ul>${S.map(x => `<li class="${x.pret ? '' : 'off'}" title="${x.titre}"><b>${x.k}</b><i><u style="width:${(x.v - 50) / 49 * 100}%"></u></i><em>${x.v}</em></li>`).join('')}</ul></div><ul class="faits">${[[E.buts, 'actions réussies'], [E.serieMax, 'd’affilée'], [E.mg, 'matchs gagnés'], [total(E, PAS), 'passes décisives'], [total(E, ARR), 'arrêts'], [total(E, TAC), 'ballons repris'], [E.gp, 'gestes parfaits'], [`${Object.keys(E.bat).filter(k => CLUBS.includes(k)).length}/${CLUBS.length}`, 'équipes battues'], [E.jours.length, 'jours de jeu']].map(([n, t]) => `<li><b>${typeof n === 'number' ? nb(n) : n}</b>${t}</li>`).join('')}</ul>${nom}`;
      const inp = $('input', c); inp.addEventListener('input', () => { J.nom = inp.value.replace(/[<>&]/g, '').slice(0, 10); dos = true; change(); }); inp.addEventListener('keydown', e => { if (e.key === 'Enter') inp.blur(); }); inp.addEventListener('focus', () => { if (!dos) { dos = true; modele(); } });
      let rep; const pas = d => { J.num = (J.num + d + 100) % 100; $('.num b', c).textContent = J.num; Son.joue('tic'); dos = true; change(); }; $$('[data-n]', c).forEach(b => { const d = +b.dataset.n; b.addEventListener('click', () => pas(d)); b.addEventListener('pointerdown', () => { clearInterval(rep); const t0 = setTimeout(() => { rep = setInterval(() => pas(d), 110); }, 450); const stop = () => { clearTimeout(t0); clearInterval(rep); }; b.addEventListener('pointerup', stop, { once: true }); b.addEventListener('pointerleave', stop, { once: true }); b.addEventListener('pointercancel', stop, { once: true }); }); });
    } else if (R === 'peau') {
      c.innerHTML = `<div class="grille tetes">${PEAUX.map((x, i) => `<button class="pan ${J.peau === i ? 'vise' : ''}" data-i="${i}" aria-label="Peau ${i + 1}"></button>`).join('')}</div>`; $$('.grille button', c).forEach((b, i) => b.append(poseToile(petiteTete(i, J.coiffe))));
    } else {
      const L = RAYONS[R].L.filter(o => !premier || !(o.ok || o.prix)), cour = porte(J, R), cl = { h: 'tetes', c: 'tetes', r: 'tetes', a: 'tetes', v: 'tetes', t: 'maillots', s: 'maillots', p: 'pieds', b: 'ballons', f: 'fetes', j: 'recrues' }[R], dedans = R === 'j' ? equipeDe(E) : null;
      c.innerHTML = `<div class="grille ${cl}">${L.map((o, i) => { const ok = possede(E, R, o), k = R + ':' + o.id; const ra = premier ? 0 : rarete(R, o); return `<button class="pan ${cour === o.id || dedans && dedans.includes(o.id) ? 'vise' : ''} ${ok ? '' : o.prix ? (pieces(E) < o.prix ? 'cher' : 'vente') : 'clos'}" data-i="${i}" aria-label="${cache_(E, R, o) ? 'Célébration secrète' : o.nom}${ok ? '' : o.prix ? `, ${o.prix} pièces` : ', à gagner'}">${ra ? `<u class="r${ra}"></u>` : ''}${R === 'j' ? `<span class="qui">${{ cristiano: 'C. Ronaldo', robertocarlos: 'R. Carlos', younis: 'Younis' }[o.id] || nomCourt(o.id)}</span>` : ''}${ok ? '' : o.prix ? sousPieces(o.prix) : imgIcone('cadenas', 1, 'cad')}${neuf.includes(k) ? '<i class="pt"></i>' : ''}</button>`; }).join('')}</div>${premier ? '<p class="petit">Tout le reste se gagne en jouant.</p>' : ''}`;
      // les images arrivent par petits paquets : l'onglet s'ouvre tout de suite
      const B = $$('.grille button', c); let i = 0; const suite = () => { const t = performance.now(); while (i < L.length && performance.now() - t < 14) { if (!B[i].isConnected) return; B[i].prepend(poseToile(image(R, L[i]))); i++; } if (i < L.length) requestAnimationFrame(suite); }; suite();
      if (!premier) { const vus = neuf.filter(k => k[0] === R); if (vus.length) { E.montre.push(...vus); garde(); } }
    }
    etiquette(); compte();
  };
  const choisit_ = b => {
    const R = rayon(), i = +b.dataset.i; if (R === 'peau') { J.peau = i; Son.joue('tic'); dos = false; change(); $$('.grille button', s).forEach(x => x.classList.toggle('vise', x === b)); return; }
    const o = RAYONS[R].L.filter(o => !premier || !(o.ok || o.prix))[i], ok = possede(E, R, o); Son.joue(ok ? 'tic' : 'papier'); if (R !== 's') dos = false; if (ok) { essai = null; met(J, R, o); garde(); } else essai = { r: R, o };
    modele(); if (ved.mode !== 'repos') ved.joue(ved.mode); $$('.grille button', s).forEach(x => { x.classList.toggle('vise', ok && x === b); x.classList.toggle('essaye', !ok && x === b); }); if (!ok) { const w = $$('.grille button', s)[RAYONS[R].L.findIndex(x => x.id === porte(J, R))]; if (w) w.classList.add('vise'); } if (R === 'j') { const L = equipeDe(E); $$('.grille button', s).forEach((x, k) => x.classList.toggle('vise', L.includes(RECRUES[k].id))); } etiquette();
  };
  s.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.o) { onglet = b.dataset.o; essai = null; if (!premier) ongletVestiaire = onglet; if (onglet !== 'carte' && onglet !== 'nom') dos = false; Son.joue('touche'); modele(); peint(); }
    else if (b.dataset.r) { rayonVestiaire[onglet] = b.dataset.r; essai = null; Son.joue('tic'); modele(); peint(); }
    else if (b.closest('.grille')) choisit_(b);
    else if ('achat' in b.dataset) {
      const { r: R, o } = essai, T = achete(E, R, o); if (!T) return Son.joue('non'); met(J, R, o); essai = null; garde(); Son.joue('piece'); vibre([20, 30, 40]); const y = $('.choix', s).scrollTop; peint(); $('.choix', s).scrollTop = y; modele(); $('.bourse', s).classList.remove('bouge'); void $('.bourse', s).offsetWidth; $('.bourse', s).classList.add('bouge');
      if (T.length) setTimeout(() => { Son.joue('ouvre'); bulle(`Nouveau trophée : ${T.map(id => TROPHEES.find(t => t.id === id).nom).join(', ')}.`, 3600, 'haute'); }, 700); else bulle(R === 'j' ? `${o.nom} rejoint ton équipe !` : `${o.nom} : c’est à toi.`, 1800, 'haute');
    }
    else if (b.classList.contains('modele')) { dos = !dos; Son.joue('tic'); modele(); }
    else if ('coach' in b.dataset) { Son.joue('touche'); E.joueur = null; va('coach'); }
    else if ('signe' in b.dataset) { J.nom = J.nom.trim(); if (!J.nom) { Son.joue('non'); onglet = 'nom'; peint(); bulle('Il manque ton nom.'); $('input', s).focus(); return; } garde(); Son.joue('tampon'); vibre(40); const t = document.createElement('div'); t.className = 'tampon grand'; t.textContent = 'Signé'; $('.modele', s).append(t); await attend(900); va('terrain'); }
  });
  peint(); modele(); Son.ambiance('menu', .32); return { redim: 1, ferme: () => { if (ved) ved.arrete(); } };
};

/* ---------- les trophées, 14 par étagère ---------- */
let pageTrophees = 0;
/** les six coupes de la saison : celles qu'on a, et la place des autres */
function salleCoupes(s) {
  const p = PX(), W = Math.ceil(LJ() / p), H = Math.ceil(HJ() / p), y0 = Math.round(70 / p) + Math.round((H - 250 / p) * .3) + 14, pas = Math.round((H - 250 / p) * .46), e = Math.min(1.1, (pas - 8) / 62), gagnees = CHAPITRES.filter(C => C.pret && E[C.fin].ok).length; s.append(fond('trophees', y0, pas, 2));
  s.insertAdjacentHTML('beforeend', `<header class="haut chap"><div class="pan titre"><button disabled aria-label="Étagère précédente">◀</button><div><h1>Les coupes</h1><p>${gagnees} sur 6</p></div><button data-pg="1" aria-label="Étagère suivante">▶</button></div>${btSon()}</header><div class="etageres coupes">${CHAPITRES.map((C, i) => `<button data-c="${i}" aria-label="${COUPES_CH[C.n].nom}" style="top:${(y0 + Math.floor(i / 3) * pas - 60 * e) * p}px;left:${(i % 3) * 33.33}%"></button>`).join('')}</div><div class="bas fixe avecnav">${gagnees === 6 ? bouton('Revoir la parade', 'or', 'data-va="saison"') : ''}<div class="pan legende" aria-live="polite"></div></div>${nav('trophees')}`);
  $$('.etageres button', s).forEach((b, i) => { const C = CHAPITRES[i]; b.style.height = 60 * e * p + 'px'; b.append(poseToile(peintCoupe(C.n, e, C.pret && E[C.fin].ok ? 1 : 0))); });
  const montre = i => { const C = CHAPITRES[i], ok = C.pret && E[C.fin].ok, u = C.pret && E.une[C.fin]; $$('.etageres button', s).forEach((b, j) => b.classList.toggle('vise', i === j)); $('.legende', s).innerHTML = `<b>${COUPES_CH[C.n].nom}</b><span>${ok ? (u ? `Gagnée ${u.n} à ${u.e} le ${u.j.split('-').reverse().join('/')}.` : `Gagnée avec ${E[C.fin].m} bonnes réponses sur 10.`) : C.pret ? 'Gagne la finale du chapitre pour la soulever.' : 'Ce chapitre arrive bientôt.'}</span><small>Chapitre ${C.n} : ${C.titre}</small>`; };
  s.addEventListener('click', x => { const b = x.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.c) { Son.joue('tic'); montre(+b.dataset.c); } if (b.dataset.pg) { Son.joue('touche'); pageTrophees = 0; refais(); } }); const n = CHAPITRES.findIndex(C => !(C.pret && E[C.fin].ok)); montre(n < 0 ? 5 : n); Son.ambiance('menu', .32); return { redim: 1 };
}
ECRANS.trophees = s => {
  if (pageTrophees < 0) return salleCoupes(s); const p = PX(), P = pageTrophees, L = TROPHEES.slice(P * 14, P * 14 + 14), pages = Math.ceil(TROPHEES.length / 14), n = TROPHEES.filter(t => E.tro[t.id]).length, H = Math.ceil(HJ() / p), y0 = Math.round((56 + 14) / p) + 30, bas = 188 / p, pas = Math.min(70, Math.max(38, Math.floor((H - bas - y0) / 3))), c = fond('trophees', y0, pas, 4); s.append(c);
  s.insertAdjacentHTML('beforeend', `<header class="haut chap"><div class="pan titre"><button data-pg="-1" aria-label="Étagère précédente">◀</button><div><h1>Trophées</h1><p>${n} sur ${TROPHEES.length}</p></div><button data-pg="1" aria-label="Étagère suivante"${P < pages - 1 ? '' : ' disabled'}>▶</button></div>${btSon()}</header><div class="etageres">${L.map((t, i) => `<button data-t="${i}" aria-label="${t.nom}${E.tro[t.id] ? ', gagné' : ''}" style="top:${(y0 + Math.floor(i / 4) * pas - 28) * p}px;left:${(i % 4 + (i >= 12 ? 1 : 0)) * 25}%"></button>`).join('')}</div><div class="bas fixe avecnav"><div class="pan legende" aria-live="polite"></div></div>${nav('trophees')}`);
  $$('.etageres button', s).forEach((b, i) => b.append(poseToile(peintTrophee(L[i].id, !!E.tro[L[i].id]))));
  const montre = i => { const t = L[i], d = E.tro[t.id]; $$('.etageres button', s).forEach((b, j) => b.classList.toggle('vise', i === j)); $('.legende', s).innerHTML = `<b>${t.nom}</b><span>${t.t}</span><small>${d ? `Gagné le ${d.split('-').reverse().join('/')}` : 'Pas encore gagné'}</small>`; };
  s.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.t) { Son.joue('tic'); montre(+b.dataset.t); } if (b.dataset.pg) { Son.joue('touche'); pageTrophees = P + +b.dataset.pg; refais(); } }); const pr = L.findIndex(t => !E.tro[t.id]); montre(pr < 0 ? L.length - 1 : pr); Son.ambiance('menu', .32); return { redim: 1 };
};

/* ---------- la copie, côté joueur ---------- */
/** d'où vient une copie : l'écran où revenir */
const sortieCopie = k => chFin(k) ? 'finale:' + chFin(k) : 'episode:' + k;
ECRANS.copie = (s, k) => {
  k = String(k); if (!E.copies[k]) { nouvelleCopie(E, k); garde(); } const C = E.copies[k], K_ = COPIES[k], S = K_.sujets[C.s];
  s.append(fond('table')); s.insertAdjacentHTML('beforeend', `${haut('La copie', chFin(k) ? `Contrôle du chapitre ${chFin(k)}` : `Épisode ${k}`, sortieCopie(k))}<div class="defile"><article class="feuille"><p class="entete"><span>${nomJoueur()}</span><span>Copie <b>${C.code}</b></span></p><h2>${K_.titre}</h2><ol>${S.q.map(q => `<li>${M(q)}</li>`).join('')}</ol>${S.n ? `<p class="inv">${S.n}</p>` : ''}${C.ok ? '<div class="tampon">Validé</div>' : ''}</article><div class="pan conseils"><b>Pour prendre tous les points</b><ul>${K_.aide.map(a => `<li>${M(a)}</li>`).join('')}</ul></div>${C.ok ? '' : `<div class="pan conseils marche"><b>Comment ça marche</b><ol><li>Rédige sur une vraie feuille.</li><li>Montre-la à ton coach, ou envoie-lui la photo avec le code <b>${C.code}</b>.</li><li>Il corrige. Si c’est bon, il te donne un code à 5 chiffres${chFin(k) ? ', et le chapitre est bouclé' : ', et le niveau Légende s’ouvre'}.</li></ol></div>`}</div><div class="bas fixe">${C.ok ? bouton('Retour', 'or grand', `data-va="${sortieCopie(k)}"`) : `<div class="rang trois">${bouton('Prévenir mon coach', 'bleu petit', 'data-msg')}${bouton('Corriger ici', 'petit', 'data-ici')}</div>${bouton('J’ai le code du coach', 'or grand', 'data-code')}`}</div>`);
  Son.ambiance('menu', .2); if (C.ok) return { redim: 1 };
  $('[data-msg]', s).addEventListener('click', () => envoie(`Salut coach ! Ma copie « ${K_.titre} » est prête, je t’envoie la photo. Code de la copie : ${C.code}`));
  $('[data-ici]', s).addEventListener('click', async () => { Son.joue('touche'); if (await demandePin()) va('corrige', { k, s: C.s, code: C.code, ici: 1 }); });
  $('[data-code]', s).addEventListener('click', async () => { Son.joue('touche'); if (await demandeChiffres('Code du coach', 'Les 5 chiffres que ton coach t’a envoyés.', 5, v => v === codeOk(C.code) ? '' : 'Ce n’est pas le code de cette copie.')) copieValidee(k); });
  return { redim: 1 };
};
function copieValidee(k) { const r = valideCopie(E, k); garde(); va('tamponnee', { k, r }); }
ECRANS.tamponnee = (s, { k, r }) => {
  const K_ = COPIES[k]; s.append(fond('table')); s.insertAdjacentHTML('beforeend', `<div class="defile centre"><article class="feuille courte"><p class="entete"><span>${nomJoueur()}</span><span>Copie <b>${E.copies[k].code}</b></span></p><h2>${K_.titre}</h2><p class="lignes"></p><div class="tampon va">Validé</div></article><ul class="gains">${recompenses(r)}</ul></div><div class="bas fixe">${bouton('Continuer', 'or grand', `data-va="${sortieCopie(k)}"`)}</div>`); poseTrophees(s);
  return { apres: () => { s.classList.add('anime'); setTimeout(() => { Son.joue('tampon'); vibre(60); }, 260); setTimeout(() => Son.joue('gagne', .8), 700); if (platineDe(r)) setTimeout(() => va('platine', platineDe(r)), 3000); } };
};

/* ---------- un clavier pour les codes ---------- */
function demandeChiffres(titre, texte, n, verifie) {
  fermeDialogue(); return new Promise(ok => {
    const d = document.createElement('div'); d.id = 'dialogue'; let t = '', bloque = false; d.innerHTML = `<div class="pan" role="dialog" aria-modal="true" aria-label="${titre}"><h2>${titre}</h2><p class="dit">${texte}</p><div class="cases">${'<i></i>'.repeat(n)}</div><div class="pave trois">${['1', '2', '3', '4', '5', '6', '7', '8', '9', 'x', '0', 'eff'].map(k => k === 'x' ? '<button class="pan" data-k="x" aria-label="Fermer">' + imgIcone('croix') + '</button>' : k === 'eff' ? `<button class="pan" data-k="eff" aria-label="Effacer">${imgIcone('efface')}</button>` : `<button class="pan" data-k="${k}">${k}</button>`).join('')}</div></div>`; boite.append(d);
    const fin = v => { document.removeEventListener('keydown', cl); d.remove(); ok(v); }; d.fin = () => fin(null); const maj = () => $$('.cases i', d).forEach((c, i) => { c.textContent = n === 4 ? (t[i] ? '•' : '') : t[i] || ''; c.className = i === t.length ? 'ici' : ''; });
    const f = async k => { if (bloque) return; if (k === 'x') { Son.joue('touche'); return fin(null); } if (k === 'eff') t = t.slice(0, -1); else if (t.length < n) t += k; Son.joue('tic'); maj(); if (t.length === n) { bloque = true; await attend(140); const m = verifie(t); if (!m) { Son.joue('ok'); return fin(t); } Son.joue('non'); vibre(60); $('.dit', d).textContent = m; $('.dit', d).classList.add('faux'); $('.cases', d).classList.add('secoue'); await attend(420); $('.cases', d).classList.remove('secoue'); t = ''; maj(); bloque = false; } };
    const cl = e => { if (/^\d$/.test(e.key)) f(e.key); else if (e.key === 'Backspace') f('eff'); else if (e.key === 'Escape') f('x'); }; document.addEventListener('keydown', cl);
    d.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) f(b.dataset.k); }); maj();
  });
}
let essaisPin = 0, attentePin = 0;
const demandePin = () => demandeChiffres('Espace du coach', 'Ton code à 4 chiffres.', 4, v => { if (Date.now() < attentePin) return `Trop d’essais. Attends ${Math.ceil((attentePin - Date.now()) / 1000)} secondes.`; if (pinOk(v)) { essaisPin = 0; return ''; } if (++essaisPin >= 5) { essaisPin = 0; attentePin = Date.now() + 30000; return 'Trop d’essais. Attends 30 secondes.'; } return 'Ce n’est pas le bon code.'; });

/* ---------- l'écran Coach ---------- */
let coachEntre = false, chCopies = 0; // le chapitre affiché dans « Mes copies »
ECRANS.coach = s => {
  const joueur = !!(E.joueur && E.joueur.nom); s.append(fond('tableau')); const etat = k => { const F = chFin(k), o = F ? ouvert(E, 0, k) : ouvert(E, +k, 'c'), c = E.copies[k]; return !o ? ['clos', F ? 'Après la finale' : 'Après le Difficile'] : copieOk(E, k) ? ['ok', 'Validée'] : c ? ['att', `À corriger, code ${c.code}`] : ['va', 'À écrire']; };
  s.insertAdjacentHTML('beforeend', `${haut('Coach', '', joueur ? '' : 'titre')}<div class="defile"></div>${joueur ? nav('coach') : ''}`); const d = $('.defile', s); if (joueur) d.classList.add('avecnav');
  const CC = PRETS.filter(C => C.n === 1 || episodeOuvert(E, C.eps[0])), cles = C => [...C.eps.map(String), C.cop], attend = C => cles(C).some(k => etat(k)[0] === 'att'), CV = CC.find(C => C.n === chCopies) || CC.find(attend) || CC.find(C => C.n === E.chv) || CC[CC.length - 1];
  const copies = joueur ? `<section class="pan bloc"><h2>Mes copies</h2>${CC.length > 1 ? `<div class="chaps">${CC.map(C => `<button class="${C === CV ? 'ici' : ''}" data-chc="${C.n}">${CC.length > 3 ? 'Ch.' : 'Chapitre'} ${C.n}${attend(C) ? '<i class="pt"></i>' : ''}</button>`).join('')}</div>` : ''}${[CV].map(C => `<ul class="copies">${cles(C).map(k => { const [c, t] = etat(k); return `<li><button class="${c}" data-cp="${k}"${c === 'clos' ? ' disabled' : ''}>${imgIcone(c === 'clos' ? 'cadenas' : c === 'ok' ? 'stylo' : 'feuille')}<span><b>${COPIES[k].titre}</b><small>${t}</small></span></button></li>`; }).join('')}</ul>`).join('')}</section><section class="pan bloc"><h2>Faire le point</h2><p>Ton coach voit ce qui est acquis et ce qu’il faut revoir ensemble.</p>${bouton('Copier mon bilan', 'bleu', 'data-bilan')}</section>` : '';
  const garde_ = `<section class="pan bloc"><h2>Sauvegarde</h2><p>${partieFragile() ? 'Attention : ici, la partie s’efface quand on ferme le navigateur. Copie-la avant de partir, et colle-la en revenant.' : 'La partie est gardée sur ce téléphone, dans ce navigateur. Copie-la pour changer d’appareil.'}</p><div class="rang">${joueur ? bouton('Copier', 'bleu', 'data-exp') : ''}${bouton('Coller une partie', '', 'data-imp')}</div></section>`;
  if (!coachEntre) d.innerHTML = `${copies}${garde_}<section class="pan bloc"><h2>Espace du coach</h2><p>${joueur ? 'Réservé à celui qui corrige.' : 'Pour corriger les copies à distance, avec le code écrit dessus.'}</p>${bouton('Entrer', 'or', 'data-entre')}</section>`;
  else d.innerHTML = `<section class="pan bloc"><h2>Corriger une copie</h2><p>Le code est écrit en haut de la copie, par exemple 1AK7.</p><div class="rang"><input class="code" type="text" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Code" aria-label="Code de la copie">${bouton('Corriger', 'or', 'data-corrige')}</div></section>${joueur ? `<section class="pan bloc"><h2>Contrôle bientôt ?</h2><p>Ouvre tout de suite les vidéos et les matchs Facile et Moyen d’un chapitre. Le pourcentage, lui, se gagne toujours.</p>${PRETS.map(C => bouton(libre(E, C.n) ? `Chapitre ${C.n} ouvert : refermer` : `Ouvrir le chapitre ${C.n}`, libre(E, C.n) ? 'vert' : '', `data-libre="${C.n}"`)).join('')}</section><section class="pan bloc"><h2>Faire le point</h2><p>Ce qui est acquis, et ce qu’il faut revoir ensemble.</p>${bouton('Copier le bilan', 'bleu', 'data-bilan')}</section>` : ''}${garde_}${joueur ? `<section class="pan bloc"><h2>Recommencer à zéro</h2>${bouton('Effacer la partie', 'rouge', 'data-zero')}</section>` : ''}<section class="pan bloc">${bouton('Sortir de l’espace du coach', 'nu', 'data-sort')}</section>`;
  if (coachEntre && joueur) d.firstElementChild.insertAdjacentHTML('afterend', blocPause());
  if (coachEntre && joueur) d.firstElementChild.insertAdjacentHTML('afterend', `<section class="pan bloc"><h2>L’enjeu des finales</h2><p>Écris ce qu’il gagne s’il remporte la coupe : une place au stade, un tournoi à la console, un resto. Il le verra avant le match, et recevra un bon à te montrer.</p>${PRETS.map(C => `<label class="ligne"><span>${COUPES_CH[C.n].nom}${E[C.fin].ok ? ' (déjà gagnée)' : ''}</span><input type="text" maxlength="60" data-enjeu="${C.fin}" autocomplete="off" enterkeyhint="done" value="${(E.enjeu[C.fin] || '').replace(/"/g, '&quot;')}" placeholder="Rien de promis"></label>`).join('')}${E.bons.length ? `<h3>Les bons gagnés</h3><ul class="bons">${E.bons.map((b, i) => `<li class="${b.r ? 'ok' : ''}"><span>${b.t}<small>le ${b.j.split('-').reverse().join('/')}</small></span>${bouton(b.r ? 'Donné' : 'À donner', b.r ? 'vert mini' : 'mini', `data-bon="${i}"`)}</li>`).join('')}</ul>` : ''}</section>`);
  $$('[data-enjeu]', s).forEach(i => { i.addEventListener('input', () => { const t = texteCoach(i.value); if (t) E.enjeu[i.dataset.enjeu] = t; else delete E.enjeu[i.dataset.enjeu]; garde(); }); i.addEventListener('keydown', e => { if (e.key === 'Enter') i.blur(); }); i.addEventListener('change', () => { if (texteCoach(i.value)) { Son.joue('ok'); bulle('Promis. Il le verra sur l’affiche de la finale.'); } }); });
  const corrige = () => { const l = litCopie($('.code', s).value); if (!l) { Son.joue('non'); bulle('Ce code n’existe pas. Il a 4 signes, comme 1AK7.'); return; } Son.joue('touche'); va('corrige', { ...l, ici: E.copies[l.k] && E.copies[l.k].code === l.code && joueur ? 1 : 0 }); };
  s.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('code')) corrige(); });
  s.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const D = b.dataset;
    if (D.chc) { Son.joue('touche'); chCopies = +D.chc; const y = d.scrollTop; refais(); $('.defile', ecran.s).scrollTop = y; return; } if (D.cp) { Son.joue('touche'); va('copie', D.cp); } if (D.bon) { const b_ = E.bons[+D.bon]; b_.r = b_.r ? 0 : 1; garde(); Son.joue('tampon'); const y = d.scrollTop; refais(); $('.defile', ecran.s).scrollTop = y; return; } if ('bilan' in D) envoie(bilanTexte(E), 'Bilan'); if ('entre' in D) { Son.joue('touche'); if (await demandePin()) { coachEntre = true; va('coach'); } } if ('sort' in D) { Son.joue('touche'); coachEntre = false; va('coach'); } if ('corrige' in D) corrige();
    if (D.pause !== undefined) { pauseFlamme(E, +D.pause); garde(); Son.joue('ok'); bulle(+D.pause ? `Flamme en pause jusqu’au ${jf(E.fl.pb)} compris.` : 'La flamme reprend.'); const y = d.scrollTop; refais(); $('.defile', ecran.s).scrollTop = y; return; }
    if ('libre' in D) { Son.joue('ok'); const n = +D.libre; E.libre ^= 1 << (n - 1); if (libre(E, n)) E.chv = n; garde(); bulle(libre(E, n) ? `Le chapitre ${n} est ouvert.` : 'Retour aux règles normales.'); const y = d.scrollTop; refais(); $('.defile', ecran.s).scrollTop = y; }
    if ('exp' in D) envoie(exporte(E), 'Sauvegarde'); if ('imp' in D) { Son.joue('touche'); let lu = null; const r = await dialogue('Coller une partie', '<p>Colle le texte copié sur l’autre appareil. La partie de ce téléphone sera remplacée.</p><textarea class="long" placeholder="LUCARNE…"></textarea><p class="faux"></p>', [['Annuler', 'nu', 0], ['Charger', 'or', 1]], { verifie: (v, el) => { if (!v) return true; lu = importe($('textarea', el).value); if (!lu) { Son.joue('non'); $('.faux', el).textContent = 'Ce texte n’est pas une sauvegarde complète.'; return false; } return true; } }); if (r && lu) { E = lu; garde(); Son.regle(E.reg); Son.joue('ouvre'); va(E.joueur && E.joueur.nom ? 'terrain' : 'vestiaire', E.joueur && E.joueur.nom ? undefined : 'premier'); } }
    if ('zero' in D) { Son.joue('touche'); if (await dialogue('Tout effacer ?', '<p>Le joueur, les matchs, les copies et les trophées seront perdus. Copie d’abord la sauvegarde si tu hésites.</p>', [['Annuler', 'or', 0], ['Effacer', 'rouge', 1]])) { E = partieVide(); garde(); coachEntre = false; va('titre'); } }
  });
  Son.ambiance('menu', .26); return { redim: 1 };
};

/* ---------- la correction d'une copie ---------- */
ECRANS.corrige = (s, a) => {
  const K_ = COPIES[a.k], S = K_.sujets[a.s], coche = S.g.map(() => false); s.append(fond('tableau'));
  s.insertAdjacentHTML('beforeend', `${haut(`Copie ${a.code}`, chFin(a.k) ? `Contrôle du chapitre ${chFin(a.k)}` : `Épisode ${a.k}`, a.ici ? 'copie:' + a.k : 'coach')}<div class="defile"><section class="pan bloc"><h2>Le sujet et une bonne réponse</h2><ol class="corr">${S.q.map((q, i) => `<li><p>${M(q)}</p><div class="pan rep">${M(S.r[i])}</div></li>`).join('')}</ol><p class="mini">Une autre méthode juste compte pareil.</p></section><section class="pan bloc"><h2>Ce que tu vois sur sa feuille</h2><div class="coches">${S.g.map((g, i) => `<button class="pan" role="checkbox" aria-checked="false" data-g="${i}"><em></em><span>${M(g.t)}${g.e ? '<small>essentiel</small>' : ''}</span></button>`).join('')}</div></section><section class="pan bloc"><h2>Les erreurs les plus courantes</h2><p>${M(K_.pieges)}</p></section></div><div class="bas fixe"><p class="pan mini verd" aria-live="polite"></p><div class="rang decide"></div></div>`);
  const maj = () => { const ok = verdict(S.g, coche), n = coche.filter(Boolean).length, reste = S.g.filter((g, i) => g.e && !coche[i]).length; $$('.coches button', s).forEach((b, i) => { b.setAttribute('aria-checked', coche[i]); b.classList.toggle('vise', coche[i]); $('em', b).textContent = coche[i] ? '✓' : ''; });
    $('.verd', s).textContent = ok ? (n === S.g.length ? 'Tout y est. Copie validée.' : 'L’essentiel y est. Copie validée.') : reste ? `Il manque ${reste} point${reste > 1 ? 's' : ''} essentiel${reste > 1 ? 's' : ''}.` : 'Encore un point pour valider.';
    $('.decide', s).innerHTML = ok ? (a.ici ? bouton('Tamponner la copie', 'or grand', 'data-ok') : bouton(`Copier son code : ${codeOk(a.code)}`, 'or', 'data-ok')) : bouton('Copier ce qu’il doit reprendre', 'bleu', 'data-ko'); };
  s.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.g !== undefined) { coche[b.dataset.g] = !coche[b.dataset.g]; Son.joue('tic'); maj(); } const oublis = S.g.filter((g, i) => !coche[i]).map(g => '- ' + brut(g.m).replace(/^./, x => x.toUpperCase()).replace(/([^.?!…])$/, '$1.'));
    if ('ok' in b.dataset) { if (a.ici) copieValidee(a.k); else envoie(`Copie ${a.code} validée, bien joué ! Ton code : ${codeOk(a.code)}.${oublis.length ? ' À soigner la prochaine fois :\n' + oublis.join('\n') : ''}`); }
    if ('ko' in b.dataset) { if (E.copies[a.k] && a.ici) { E.copies[a.k].r++; garde(); } envoie(`Copie ${a.code} : tu y es presque. À reprendre :\n${oublis.join('\n')}\nCorrige sur la même feuille et renvoie-la-moi.`); } });
  maj(); return { redim: 1 };
};
(window.LV = window.LV || []).push(9);
