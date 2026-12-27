/* LUCARNE : le match, une question = un tir */
'use strict';

const NOMS_GARDIEN = { gege: 'Tonton Gégé', bastos: 'Bastos', igor: 'Igor le Grand', mur: 'le Mur', euclide: 'Euclide', pythagore: 'Pythagore' };
const COURTS = { gege: 'Gégé', bastos: 'Bastos', igor: 'Igor', mur: 'Le Mur', euclide: 'Euclide', pythagore: 'Pythagore' };
const DECRA = { c: 'deca', nom: 'Décrassage', lieu: 'Le city', stade: 1, tirs: 3, seuil: 2 };
/** où et contre qui on joue */
const infoMatch = (ep, c) => { const F = chFin(c); return F ? { ...FINALE, stade: CHAPITRES[F - 1].stade } : c === 'deca' ? DECRA : nivDe(ep, c); };
/** l'ambiance d'un stade : tableau d'affichage, volume de la foule */
const baseDe = niv => STADES[niv].base || niv;
const ENCRES = [0, '#fbf6e0', '#1a2233', '#fff6e2', '#ffffff', '#3a2415', '#fff3dc'];
const hasard = L => L[Math.floor(Math.random() * L.length)];
const BUTS = ['Imparable !', 'Au fond !', 'Quelle frappe !', 'Bien joué !', 'Joli tir !'];
const parValeur = L => L.slice().sort((a, b) => a.k !== undefined ? a.k - b.k : a.t - b.t);
const lis = t => t.includes('∞') ? (t[0] === '−' ? -Infinity : Infinity) : +t.replace('−', '-').replace(',', '.');
/** la bonne réponse, écrite en entier */
function solution(o, choix) {
  if (o.t === 'nb') return M(`${o.av ? o.av + ' ' : ''}${nb(o.r)}${o.ap ? ' ' + o.ap : ''}`);
  if (o.t === 'fr') return M(`[${nb(o.r[0])}/${nb(o.r[1])}]`);
  if (o.t === 'puces') return M(enListe(parValeur(choix.filter(c => c.ok)).map(c => c.t)));
  if (o.t === 'int') return M(IV(...o.r));
  if (o.t === 'ordre') return '';
  return M(String(choix.find(c => c.ok).t));
}
/** corrige une réponse. rep : numéro du choix, nombre, [haut, bas], ou liste de numéros */
function juge(o, choix, rep) {
  if (o.t === 'nb') { const ok = Math.abs(rep - o.r) < 1e-9; return { ok, dit: ok || !o.err ? '' : o.err(rep) || '' }; }
  if (o.t === 'int') {
    const [a, b, p, q] = o.r, [x, y, u, v] = rep, m = (i, j) => i === j || Math.abs(i - j) < 1e-9, ok = m(x, a) && m(y, b) && u === p && v === q; if (ok) return { ok, dit: '' };
    if (x === -Infinity && u || y === Infinity && v) return { ok, dit: 'Devant l’infini, le crochet est toujours ouvert : ce n’est pas un nombre, on ne peut pas l’attraper.' };
    if (x > y) return { ok, dit: 'Dans un intervalle, la plus petite borne s’écrit à gauche.' };
    const dit = o.err && o.err([ar(x), ar(y), u, v]); return { ok, dit: dit || (m(x, a) && m(y, b) ? `Les bornes sont bonnes. Mais ${u !== p ? crochet(a, p, 'g') : crochet(b, q, 'd')}` : '') };
  }
  if (o.t === 'fr') { const [a, b] = rep, ok = a === o.r[0] && b === o.r[1], presque = !ok && b > 0 && a * o.r[1] === b * o.r[0]; return { ok, presque, dit: ok ? '' : presque ? 'C’est la bonne valeur, mais la fraction peut encore se simplifier.' : (o.err && o.err(a, b)) || '' }; }
  if (o.t === 'puces') { const trop = choix.filter((c, i) => !c.ok && rep.includes(i)), manque = choix.filter((c, i) => c.ok && !rep.includes(i)), ok = !trop.length && !manque.length; return { ok, dit: ok ? '' : [trop.length ? (trop[0].e || `${trop[0].t} ne va pas.`) : '', manque.length ? `Il manquait ${enListe(parValeur(manque).map(c => c.t))}.` : ''].filter(Boolean).join(' ') }; }
  if (o.t === 'ordre') { const ok = rep.length === o.n && rep.every((i, k) => choix[i].k === k + 1); return { ok, dit: ok ? '' : o.e }; }
  const c = choix[rep]; return { ok: !!c.ok, dit: c.ok ? '' : c.e || '' };
}

ECRANS.match = (s, { ep, c }) => {
  const I = infoMatch(ep, c), qs = c === 'deca' ? questionsDecrassage(E) : questionsMatch(E, ep, c), avant = photo(E), G = STADES[I.stade].gardien, J = dessinJoueur(), base = baseDe(I.stade);
  const m = { ep, c, n: qs.length, buts: 0, res: [], sujets: [], indices: 0 }; let q = null, i = -1, clos = false;
  s.dataset.niv = base; s.style.setProperty('--k1', J.tenue.c1); s.style.setProperty('--k2', J.tenue.c2);
  s.innerHTML = `<canvas class="scene"></canvas><header class="tabl"><button class="pan carre" data-stop aria-label="Quitter le match">${imgIcone('croix')}</button><div class="pan score"><span><i class="mc"></i>${nomJoueur()}</span><b aria-label="Score"></b><span>${COURTS[G]}</span></div></header><div class="tirs" aria-hidden="true"></div><div class="pan geant" aria-live="polite"><div class="d"></div></div><div class="cibles"></div><div class="bas"></div>`;
  const sc = new Scene($('.scene', s)); sc.ballonCol = ballonDe(E.joueur.ballon); sc.fete = E.joueur.fete; const geant = $('.geant', s), bas = $('.bas', s), cibles = $('.cibles', s);
  const prepare = () => sc.prepare(I.stade, J, LJ(), HJ(), Math.min(212, Math.max(168, HJ() * .265))); prepare(); sc.demarre(); sc.chauffe(); Son.ambiance('stade', [0, .12, .2, .34, .46, .26, .3][base]);
  $('.scene', s).addEventListener('pointerdown', () => sc.passe()); // toucher l'écran abrège la fête
  const tableau = () => {
    $('.score b', s).innerHTML = `${m.buts}<i>à</i>${m.res.length - m.buts}`; const T = $('.tirs', s); T.textContent = '';
    for (let k = 0; k < m.n; k++) { const b = new Buf(13, 11), f = m.res[k]; if (f === undefined) { b.disc(6.5, 5.5, k === i ? 4 : 3, k === i ? '#ffd23e' : ENCRE); b.disc(6.5, 5.5, k === i ? 2.6 : 2, k === i ? ENCRE : '#6b7487'); } else if (f) dessineBallon(b, 6.5, 5.5, 3.6, .5); else { b.disc(6.5, 5.5, 4.4, ENCRE); b.disc(6.5, 5.5, 3.6, '#e0412f'); b.seg(5, 4, 8, 7, '#fffaea'); b.seg(8, 4, 5, 7, '#fffaea'); } T.append(poseToile(b)); }
  };

  /* ---- poser une question ---- */
  const place = () => { // les zones dans le but, puis la taille de l'énoncé
    const B = sc.but, p = sc.px, z = $$('button', cibles), duel = z.length === 2, l = B.l / 2 - 5, h = B.h / 2 - 5;
    z.forEach((b, k) => { const d = k % 2, g = k > 1; b.style.left = (d ? B.x1 - 3 - l : B.x0 + 4) * p + 'px'; b.style.top = (B.yt + 4 + (g ? h + 3 : 0)) * p + 'px'; b.style.width = (l - 1) * p + 'px'; b.style.height = (duel ? h * 2 + 3 : h) * p + 'px'; });
    const H0 = geant.offsetTop, fin = z.length ? B.yt * p - 5 : HJ() - bas.offsetHeight - 6, L = $('.liste', bas); let place = fin - H0;
    if (L) { L.style.maxHeight = ''; if (place < 96) { L.style.maxHeight = Math.max(120, L.offsetHeight - (96 - place)) + 'px'; place = 96; } }
    geant.style.maxHeight = place + 'px'; for (const k of ['', 'moyen', 'long', 'mini']) { geant.classList.remove('moyen', 'long', 'mini'); if (k) geant.classList.add(k); const d = $('.d', geant); if (d.scrollHeight <= d.clientHeight + 1 && geant.scrollHeight <= geant.clientHeight + 1) break; }
  };
  const barre = `<div class="rang"><button class="pan btn nu aide" data-indice>Indice</button><button class="pan btn or grand" data-tir disabled>Tirer</button></div>`;
  const TOUCHES = o => o.t === 'int' ? ['7', '8', '9', '−', 'eff', '4', '5', '6', ',', '∞', '1', '2', '3', '0', 'cote'] : o.neg && o.vir ? ['7', '8', '9', '−', 'eff', '4', '5', '6', ',', '', '1', '2', '3', '0', ''] : ['7', '8', '9', 'eff', '4', '5', '6', o.t === 'fr' ? 'bas' : o.neg ? '−' : o.vir ? ',' : '', '1', '2', '3', '0'];
  const pave = o => { const T = TOUCHES(o); return `<div class="pave ${T.length > 12 ? 'cinq' : ''}">${T.map(k => k === 'eff' ? `<button class="pan" data-k="eff" aria-label="Effacer">${imgIcone('efface')}</button>` : k === 'bas' ? `<button class="pan" data-k="bas" aria-label="Passer du haut au bas">${imgIcone('bascule')}</button>` : k === 'cote' ? '<button class="pan" data-k="bas" aria-label="Changer de borne">⇄</button>' : k ? `<button class="pan" data-k="${k}"${k === ',' ? ' aria-label="Virgule"' : k === '∞' ? ' aria-label="Infini"' : k === '−' ? ' aria-label="Moins"' : ''}>${k}</button>` : '<span></span>').join('')}</div>`; };
  /** la droite graduée d'une question, à la largeur du panneau */
  const droite = (D, el, encre) => { const p = PX(), c = peintDroite(D, Math.floor(Math.min(el.clientWidth, 400) / p), encre).toile(); c.className = 'droite'; c.style.width = c.lw * p + 'px'; c.style.height = c.lh * p + 'px'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Droite graduée. ' + (D.I || []).map(i => iv(...i)).join(' et ')); return c; };
  function suivante() {
    i++; if (i >= m.n) return fin(); const R = qs[i], r = tirage(), o = R.f(r), ch = o.c ? (o.fixe || o.t === 'fam' ? o.c.slice() : r.mel(o.c)) : []; q = { R, o, ch, rep: ['puces', 'ordre'].includes(o.t) ? [] : null, txt: ['', ''], cro: [null, null], ou: 0, essai: 0, attente: false };
    sc.remet(); tableau(); geant.classList.remove('parti'); bas.classList.remove('parti'); cibles.classList.remove('parti'); $$('.annonce,.fiche,.souffle', s).forEach(x => x.remove());
    $('.d', geant).innerHTML = `${M(o.q)}${o.g !== undefined ? `<span class="gros${tailleG(o.g)}">${M(String(o.g))}</span>` : ''}${o.s ? `<small>${M(o.s)}</small>` : ''}`; if (o.d) $('.d', geant).append(droite(o.d, $('.d', geant), ENCRES[base])); $('.d', geant).scrollTop = 0;
    const long = t => brut(String(t)).length > 9; cibles.innerHTML = ['but', 'duel'].includes(o.t) ? ch.map((x, k) => `<button class="pan ${long(x.t) ? 'long' : ''} ${/\[[^\];]*\//.test(x.t) ? 'frac' : ''}" data-c="${k}" style="animation-delay:${k * 50}ms"><span>${M(String(x.t))}</span></button>`).join('') : '';
    let h = ''; if (o.t === 'liste') h = `<div class="liste">${ch.map((x, k) => `<button class="pan ${/^`[^`]+`$/.test(x.t) ? 'maths' : ''}" data-c="${k}"><em>${'ABCD'[k]}</em><span>${M(x.t)}</span></button>`).join('')}</div>`;
    if (o.t === 'ordre') h = `<div class="liste etapes">${ch.map((x, k) => `<button class="pan ${brut(x.t).length < 9 ? 'maths' : ''}" data-c="${k}"><em></em><span>${M(x.t)}</span></button>`).join('')}</div>`;
    if (o.t === 'puces') h = `<div class="puces">${ch.map((x, k) => `<button class="pan ${brut(String(x.t)).length > 5 ? 'long' : ''}" data-c="${k}" aria-pressed="false"><span>${M(String(x.t))}</span></button>`).join('')}</div>`;
    if (o.t === 'fam') h = `<div class="fam">${ch.map((x, k) => `<button class="pan" data-c="${k}" aria-pressed="false">${x.t}</button>`).join('')}</div>`;
    if (o.t === 'int') h = `<div class="pan saisie inter">${HJ() >= 640 ? '<div class="apercu"></div>' : ''}<div class="lig"><button class="case cro" data-cro="0"></button><button class="case" data-ou="0" aria-label="Borne de gauche"></button><b>;</b><button class="case" data-ou="1" aria-label="Borne de droite"></button><button class="case cro" data-cro="1"></button></div></div>${pave(o)}`;
    if (o.t === 'nb') h = `<div class="pan saisie">${o.av ? `<span>${M(o.av)}</span>` : ''}<span class="case ici" data-ou="0"></span>${o.ap ? `<span>${M(o.ap)}</span>` : ''}</div>${pave(o)}`;
    if (o.t === 'fr') h = `<div class="pan saisie"><span class="vert"><button class="case ici" data-ou="0" aria-label="En haut"></button><i class="barre"></i><button class="case" data-ou="1" aria-label="En bas"></button></span></div>${pave(o)}`;
    bas.innerHTML = h + barre; place(); maj();
    if (E.tirs === 0 && i === 0) setTimeout(() => { if (ecran && ecran.s === s) bulle('Touche la bonne réponse dans le but, puis « Tirer ».', 4800); }, 500);
  }

  /* ---- choisir, taper, demander un indice ---- */
  const nombre = t => /^−?\d+(,\d+)?$/.test(t) || t.includes('∞');
  const pret = () => { const o = q.o; return o.t === 'nb' ? nombre(q.txt[0]) : o.t === 'int' ? q.txt.every(nombre) && q.cro.every(x => x !== null) : o.t === 'fr' ? !!(q.txt[0] && +q.txt[1]) : o.t === 'puces' ? q.rep.length > 0 : o.t === 'ordre' ? q.rep.length === o.n : q.rep !== null; };
  const maj = () => {
    const o = q.o; if (o.t === 'puces') $$('.puces button', bas).forEach((b, k) => { const v = q.rep.includes(k); b.classList.toggle('vise', v); b.setAttribute('aria-pressed', v); });
    else if (o.t === 'ordre') $$('.liste button', bas).forEach((b, k) => { const v = q.rep.indexOf(k); b.classList.toggle('vise', v >= 0); $('em', b).textContent = v >= 0 ? v + 1 : ''; });
    else if (o.t === 'fam') $$('.fam button', bas).forEach((b, k) => { b.classList.toggle('vise', k === q.rep); b.setAttribute('aria-pressed', k === q.rep); });
    else if (o.t === 'nb' || o.t === 'fr' || o.t === 'int') {
      $$('.case:not(.cro)', bas).forEach((b, k) => { b.textContent = q.txt[k]; b.classList.toggle('ici', q.ou === k); });
      $$('.cro', bas).forEach((b, k) => { const f = q.cro[k]; b.textContent = f === null ? '?' : (k ? !f : f) ? '[' : ']'; b.classList.toggle('vide', f === null); b.setAttribute('aria-label', `Crochet de ${k ? 'droite' : 'gauche'} : ${f === null ? 'à choisir' : f ? 'borne comprise' : 'borne exclue'}`); });
      const ap = $('.apercu', bas); if (ap) { const L = q.txt.map(t => nombre(t) ? lis(t) : null), c = poseToile(peintApercu([L[0], L[1], q.cro[0], q.cro[1]], Math.floor(ap.clientWidth / PX()), '#1a2233')); ap.textContent = ''; ap.append(c); }
    }
    else [...$$('button', cibles), ...$$('.liste button', bas)].forEach((b, k) => b.classList.toggle('vise', k === q.rep));
    $('[data-tir]', bas).disabled = !pret();
  };
  const TAPE = ['nb', 'fr', 'int'];
  const touche = k => {
    if (!q || q.attente || !TAPE.includes(q.o.t)) return; const o = q.o, vir = o.vir || o.t === 'int'; let t = q.txt[q.ou]; const inf = t.includes('∞'), sg = t.startsWith('−') ? '−' : '', n = t.replace(/[−+]/, '');
    if (k === 'bas') { q.ou = 1 - q.ou; Son.joue('tic'); return maj(); }
    if (k === 'eff') { if (!t && q.ou === 1) q.ou = 0; else t = inf ? '' : t.slice(0, -1); }
    else if (k === '−') t = inf ? (sg ? '+∞' : '−∞') : sg ? n : '−' + n;
    else if (k === '∞') t = q.ou ? '+∞' : '−∞';
    else if (k === ',') { if (!vir || inf || n.includes(',')) return; t = sg + (n || '0') + ','; }
    else { if (inf) t = ''; if ((inf ? '' : n).length < (vir ? 7 : 4)) t = (inf ? '' : sg + (n === '0' ? '' : n)) + k; }
    q.txt[q.ou] = t; Son.joue('tic'); maj();
  };
  const tourne = (i, v) => { if (!q || q.attente) return; const f = q.cro[i]; q.cro[i] = v !== undefined ? v : f === null ? 1 : 1 - f; q.ou = i; Son.joue('tic'); maj(); };
  const vise = k => { if (!q || q.attente) return; const o = q.o; if (o.t === 'puces') q.rep = q.rep.includes(k) ? q.rep.filter(x => x !== k) : [...q.rep, k]; else if (o.t === 'ordre') { if (q.rep.includes(k)) q.rep = q.rep.slice(0, q.rep.indexOf(k)); else if (q.rep.length < o.n) q.rep = [...q.rep, k]; } else q.rep = k; Son.joue('tic'); maj(); };
  const souffle = (t, cl = '') => { $$('.souffle', bas).forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'pan souffle ' + cl; d.innerHTML = t; bas.prepend(d); if (!$('.cibles button', s) && bas.offsetTop < geant.offsetTop + geant.offsetHeight + 4) { d.classList.add('dessus'); $('.rang', bas).append(d); } d.addEventListener('click', () => { d.remove(); Son.joue('touche'); }); };
  s.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if ('stop' in b.dataset) return quitte(); if (!q || q.attente) return;
    if (b.dataset.c !== undefined) return vise(+b.dataset.c); if (b.dataset.k) return touche(b.dataset.k);
    if (b.dataset.cro !== undefined) return tourne(+b.dataset.cro);
    if (b.dataset.ou !== undefined) { q.ou = +b.dataset.ou; Son.joue('tic'); return maj(); }
    if ('indice' in b.dataset) { Son.joue('papier'); if ($('.souffle', bas)) return $('.souffle', bas).remove(); m.indices++; return souffle(M(q.o.h)); }
    if ('tir' in b.dataset) tire();
  });
  const clavier = e => { if (!q || $('#dialogue') || $('.pardessus') || (e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) return; if (e.key === 'Enter') { const f = $('.fiche [data-suite]', s); if (f) { e.preventDefault(); f.click(); } else if (!q.attente && pret() && !(e.target && e.target.matches && e.target.matches('button:not([data-tir])'))) { e.preventDefault(); tire(); } return; } if (/^\d$/.test(e.key)) { if (TAPE.includes(q.o.t)) touche(e.key); else if (+e.key >= 1 && +e.key <= q.ch.length) vise(e.key - 1); } if (e.key === 'Backspace') { touche('eff'); } if (e.key === '-' && (q.o.neg || q.o.t === 'int')) touche('−'); if (e.key === ',' || e.key === '.') touche(','); if (q.o.t === 'int') { if (e.key === '[' || e.key === ']') tourne(q.ou, (e.key === '[') === !q.ou ? 1 : 0); if (e.key === ';') { q.ou = 1; maj(); } } if ((e.key === '/' || e.key === 'ArrowDown' || e.key === 'ArrowUp') && q.o.t === 'fr') { e.preventDefault(); touche('bas'); } };
  document.addEventListener('keydown', clavier);

  /* ---- le tir ---- */
  const annonce = (t, cl = '') => { const a = document.createElement('div'); a.className = 'annonce va ' + cl; a.textContent = t; s.append(a); };
  async function tire() {
    const o = q.o, val = o.t === 'nb' ? lis(q.txt[0]) : o.t === 'int' ? [lis(q.txt[0]), lis(q.txt[1]), q.cro[0], q.cro[1]] : o.t === 'fr' ? q.txt.map(Number) : q.rep, v = juge(o, q.ch, val);
    if (v.presque && !q.essai) { q.essai = 1; Son.joue('non'); vibre(40); souffle('Presque : c’est la bonne valeur, mais cette fraction se simplifie encore. Tu gardes ton tir.', 'garde'); return; }
    q.attente = true; geant.classList.add('parti'); bas.classList.add('parti'); cibles.classList.add('parti');
    const z = o.t === 'but' ? ['HG', 'HD', 'BG', 'BD'][q.rep] : o.t === 'duel' ? (Math.random() < .6 ? 'H' : 'B') + 'GD'[q.rep] : hasard(v.ok ? ['HG', 'HD', 'HG', 'HD', 'BG', 'BD'] : ['HG', 'HD', 'BG', 'BD']);
    const x = Math.random(), issue = v.ok ? 'but' : x < .5 ? 'arret' : x < .78 || z[0] === 'B' ? 'poteau' : 'dehors', snd = sonsTir(), luc = v.ok && z[0] === 'H';
    const dit = { but: luc ? 'Lucarne !' : 'But !', arret: 'Arrêté !', poteau: 'Poteau !', dehors: 'Au-dessus !' }[issue], fait = snd[issue]; snd[issue] = () => { if (luc) { Son.joue('lucarne'); vibre([30, 40, 30, 40, 80]); } else fait(); annonce(dit, v.ok ? (luc ? 'luc' : '') : 'non'); m.res.push(v.ok ? 1 : 0); if (v.ok) m.buts++; tableau(); };
    noteTir(E, q.R.id, v.ok); m.sujets.push({ no: q.R.no, ok: v.ok, v: o.v }); garde();
    await sc.tire(z, issue, snd); if (clos) return; if (v.ok && E.serie > 0 && E.serie % 5 === 0) { Son.joue('serie'); }
    fiche(v, issue);
  }
  function fiche(v, issue) {
    const o = q.o, dern = i + 1 >= m.n, sol = solution(o, q.ch), d = document.createElement('div'); d.className = 'fiche' + (v.ok ? ' ok' : ''); $$('.annonce', s).forEach(a => a.classList.add('haute'));
    const etapes = o.t === 'ordre' && !v.ok ? `<div class="pan rep"><small>Le bon ordre</small><ol class="num">${q.ch.filter(x => x.k).sort((a, b) => a.k - b.k).map(x => `<li>${M(x.t)}</li>`).join('')}</ol></div>` : '';
    const plus = v.ok ? `<span class="plus">+${sousPieces(VALEUR[niveauDe(q.R.id)])}</span>` : '', D = o.dc || (v.ok ? null : o.d);
    d.innerHTML = `<div class="pan"><h2>${v.ok ? (E.serie >= 3 ? `${E.serie} buts d’affilée !` : hasard(BUTS)) : { arret: `Arrêté par ${NOMS_GARDIEN[G]}`, poteau: 'Sur le poteau', dehors: 'Au-dessus' }[issue]}${plus}</h2><div class="corps">${v.ok ? `<p>${M(o.o)}</p>` : `${v.dit ? `<p class="pan piege">${M(v.dit)}</p>` : ''}${sol ? `<div class="pan rep"><small>La bonne réponse</small>${sol}</div>` : ''}${etapes}<ol>${o.x.map(x => `<li>${M(x)}</li>`).join('')}</ol>`}</div><div class="pied">${v.ok ? '' : `<button class="pan btn bleu petit" data-voir>${imgIcone('joue')} Revoir à ${duree(o.v[1])}</button>`}<button class="pan btn or" data-suite>${dern ? 'Fin du match' : 'Tir suivant'}</button></div></div>`;
    s.append(d); if (D) $('.corps', d).append(droite(D, $('.corps', d), '#1a2233')); $('[data-suite]', d).addEventListener('click', e => { e.stopPropagation(); Son.joue('touche'); suivante(); }); $('[data-suite]', d).focus({ preventScroll: true }); if (!v.ok) $('[data-voir]', d).addEventListener('click', e => { e.stopPropagation(); passage(o.v, q.R.no); });
  }
  async function quitte() { Son.joue('touche'); if (await dialogue('Quitter le match ?', '<p>Ce match ne comptera pas. Tes réponses, elles, sont retenues pour les révisions.</p>', [['Quitter', 'nu', 1], ['Continuer', 'or', 0]])) { clos = true; va(...sortieDe(ep, c)); } }
  function fin() { q = null; Son.joue('fin'); vibre([60, 80, 60, 80, 160]); $$('.fiche', s).forEach(x => x.remove()); const r = finMatch(E, m, avant); garde(); clos = true; setTimeout(() => va('resultat', { m, r }), window.__calme ? 200 : 750); }
  setTimeout(() => { if (!clos) Son.joue('sifflet', .8); }, 320); suivante();
  return { question: () => q, suivante, ferme: () => { clos = true; sc.arrete(); document.removeEventListener('keydown', clavier); $$('.pardessus').forEach(p => p.fin && p.fin()); }, redim: () => { prepare(); if (q && !q.attente) place(); } };
};

/** où l'on va en quittant un match */
const sortieDe = (ep, c) => c === 'deca' ? ['terrain'] : chFin(c) ? ['finale', chFin(c)] : ['episode', ep];
/** la taille de la ligne en grand, selon sa longueur */
const tailleG = g => { const n = brut(String(g)).length; return n > 30 ? ' phrase' : n > 22 ? ' serre' : n > 17 ? ' fin' : ''; };

/* ---------- après le match ---------- */
/** ce qu'une clé de photo() annonce : [icône, texte] */
const NOUVEAU = k => {
  let m; if ((m = /^(\d+)([mdl])$/.exec(k))) return ['ballon', `Match ${NIV[m[2]].nom} ouvert`]; if ((m = /^(\d+)c$/.exec(k))) return ['feuille', `La copie de l’épisode ${m[1]} est ouverte`];
  if ((m = /^e(\d+)$/.exec(k))) { const e = EPISODES[m[1] - 1], C = CHAPITRES[e.ch - 1]; return C.eps[0] === e.n && C.n > 1 ? ['terrain', `Chapitre ${C.n} ouvert : ${C.titre}`] : ['joue', `Épisode ${e.n} ouvert : ${e.titre}`]; }
  if ((m = /^z(\w)$/.exec(k))) { const C = CHAPITRES[chFin(m[1]) - 1]; return m[1] === C.fin ? ['etoile', `La finale est ouverte : ${GARDIENS[C.boss].nom} t’attend`] : ['feuille', 'La copie du chapitre est ouverte']; }
  if (k[1] === ':') { const o = objet(k), R = RAYONS[k[0]]; return o ? [R.ic, `${R.nom} : ${o.nom}`] : null; } return null;
};
/** les lignes de récompenses, communes au match et à la copie */
function recompenses(r) {
  const L = r.ouvre.filter(k => !/^\d+f$/.test(k)).map(NOUVEAU).filter(Boolean).map(([i, t]) => `<li class="pan gain">${imgIcone(i)}<span>${t}</span></li>`), T = r.trophees.map(id => { const t = TROPHEES.find(x => x.id === id); return `<li class="pan gain tro" data-tro="${id}"><span><b>${t.nom}</b><small>Nouveau trophée</small></span></li>`; }), P = r.pieces > 0 ? [`<li class="pan gain sou">${imgIcone('piece', 1.6)}<span>${pluriel(r.pieces, 'pièce')} de plus</span><em>${sousPieces(pieces(E))}</em></li>`] : [];
  return [...T, ...L, ...P].join('');
}
const poseTrophees = s => $$('[data-tro]', s).forEach(l => l.prepend(poseToile(peintTrophee(l.dataset.tro, true))));
/** le chapitre qui vient d'atteindre 100 %, ou 0 */
const platineDe = r => r.trophees.includes('platineb') ? 2 : r.trophees.includes('platine') ? 1 : 0;
ECRANS.resultat = (s, { m, r }) => {
  const I = infoMatch(m.ep, m.c), F = chFin(m.c), C = CHAPITRES[(F || (m.ep ? chDe(m.ep) : 1)) - 1]; s.dataset.niv = baseDe(I.stade);
  const da = r.avant.stat[C.n - 1], db = r.apres.stat[C.n - 1], sortie = sortieDe(m.ep, m.c).join(':'), manque = r.seuil - m.buts, gains = recompenses(r);
  s.insertAdjacentHTML('beforeend', `<div class="verdict"><h1 class="${r.gagne ? '' : 'non'}">${m.c === 'deca' ? (m.buts === m.n ? 'Parfait' : 'Bien chaud') : r.gagne ? (m.buts === m.n ? 'Sans faute' : 'Gagné') : 'Pas encore'}</h1><p class="pan final"><span>${nomJoueur()}</span><b>${m.buts}<i>à</i>${m.n - m.buts}</b><span>${COURTS[STADES[I.stade].gardien]}</span></p></div><div class="defile bilan">${gains ? `<ul class="gains">${gains}</ul>` : ''}${r.gagne || m.c === 'deca' ? '' : `<p class="pan mot">Il te manque ${pluriel(manque, 'but')}. Revois ces passages et reviens : les questions changent à chaque match.</p>`}${m.c === 'deca' ? '' : `<div class="pan jauge"><span>${C.titre}</span><i><u style="--a:${(da - 50) / 49 * 100}%;--b:${(db - 50) / 49 * 100}%"></u></i><b>${db}</b></div>`}<ul class="pan detail">${m.sujets.map((x, i) => `<li class="${x.ok ? 'ok' : ''}"><em>${x.ok ? '✓' : '✗'}</em><span>${x.no}</span>${x.ok ? '' : `<button class="pan btn bleu mini" data-v="${i}">Revoir ${duree(x.v[1])}</button>`}</li>`).join('')}</ul></div><div class="bas fixe"><div class="rang">${m.c === 'deca' ? bouton('Au terrain', 'or grand', 'data-va="terrain"') : r.gagne ? bouton('Rejouer', 'nu', 'data-re') + bouton('Continuer', 'or grand', `data-va="${sortie}"`) : bouton('Plus tard', 'nu', `data-va="${sortie}"`) + bouton('Rejouer', 'or grand', 'data-re')}</div></div>`);
  poseTrophees(s); let ved;
  { // le joueur debout juste au-dessus des panneaux, à la taille de la place qui reste
    const p = PX(), W = Math.ceil(LJ() / p), H = Math.ceil(HJ() / p), y0 = $('.verdict', s).getBoundingClientRect().bottom - s.getBoundingClientRect().top, y1 = $('.bilan', s).offsetTop, libre = (y1 - y0) / p, yg = Math.round(Math.min(H * .62, Math.max(H * .3, y1 / p - 12))), st = peintStade(I.stade, W, H, yg, tenueDe(E.joueur.tenue)); s.prepend(decor(st.image(r.gagne ? 2 : 0, r.gagne ? .55 : 0)));
    const saute = r.gagne && ['salto', 'saut'].includes(E.joueur.fete), e = Math.min(2.2, Math.max(.8, (libre + 2) / (r.gagne ? (saute ? 74 : 62) : 53))), h = Math.ceil(82 * e) + 6; ved = new Vedette(W, h, e, dessinJoueur(), { y: h - 5, pose: 'decu', mode: r.gagne ? E.joueur.fete : 'repos', humeur: r.gagne ? 'content' : '' }); const t = ved.t; t.className = 'vedette'; t.style.width = W * p + 'px'; t.style.height = h * p + 'px'; t.style.top = y1 + 3 * p - (h - 5) * p + 'px'; $('.scene', s).after(t);
  }
  Son.ambiance('stade', r.gagne ? .3 : .12); const re = $('[data-re]', s); if (re) re.addEventListener('click', () => { Son.joue('touche'); va('match', { ep: m.ep, c: m.c }); });
  $('.detail', s).addEventListener('click', e => { const x = e.target.closest('[data-v]'); if (x) { const q = m.sujets[x.dataset.v]; passage(q.v, q.no, 'Revenir au résultat'); } }); const pl = platineDe(r);
  return { ferme: () => ved.arrete(), apres: () => { Son.joue(r.gagne ? 'gagne' : 'perd'); if (gains) setTimeout(() => Son.joue(r.trophees.length || r.ouvre.length ? 'ouvre' : 'piece', .8), 1300); s.classList.add('anime'); if (pl) setTimeout(() => va('platine', pl), 3000); } };
};

/* ---------- 100 % ---------- */
ECRANS.platine = (s, n) => {
  const N_ = +n || 1, p = PX(), W = Math.ceil(LJ() / p), H = Math.ceil(HJ() / p), yg = Math.round(H * .66), k = tenueDe(N_ === 2 ? 'platine' : 'or'), st = peintStade(N_ === 2 ? 9 : 4, W, H, yg, k), J = dessinJoueur(), e = 2.3, P = { ...POSES.joie2 }, f = figure({ ...optsJoueur(J), s: e, pose: P, tenue: k, toge: 0, humeur: 'content', haut: 92, large: 84 }), c = peintTrophee(N_ === 2 ? 'platineb' : 'platine', true), g2 = new Buf(c.lw, c.lh); g2.d.set(new Uint32Array(c.getContext('2d').getImageData(0, 0, c.width, c.height).data.buffer));
  const images = [2, 3].map(i => { const b = st.image(i, .7), x = Math.round(W / 2), y = yg + 40, X0 = x * b.e - g2.W, Y0 = Math.round((y + (P.mG[1] + P.mD[1]) / 2 * e - g2.h * 2 + 6) * b.e); b.colle(f.b, x - f.ox, y - f.oy); for (let j = 0; j < g2.H * 2; j++) for (let q = 0; q < g2.W * 2; q++) { const v = g2.d[(j >> 1) * g2.W + (q >> 1)]; if (v) b.f(X0 + q, Y0 + j, v); } return b.toile(); });
  s.innerHTML = `<canvas class="scene"></canvas><div class="verdict"><h1>100 %</h1><p class="pan final seul"><span>Chapitre ${N_} terminé</span></p></div><div class="bas fixe avecnav"><p class="pan promesse">Toutes les questions, les copies et la finale : ce chapitre est à toi. ${pluriel(E.buts, 'but')} en ${pluriel(E.jours.length, 'jour')}, et la tenue ${N_ === 2 ? 'de platine' : 'en or'} t’attend au vestiaire.</p>${bouton('Voir mes trophées', 'or grand', 'data-va="trophees"')}</div>`;
  const t = $('.scene', s), g = t.getContext('2d'), WF = W * FIN, HF = H * FIN; t.width = WF; t.height = HF; t.style.width = W * p + 'px'; t.style.height = H * p + 'px'; const pluie = Array.from({ length: 80 }, () => ({ x: Math.random() * WF, y: Math.random() * HF, v: 48 + Math.random() * 68, c: hasard(['#ffd23e', '#fffaea', '#4fb3e8', '#e0412f', '#6cc067']), f: Math.random() * 6 })); let vie = true, av = 0;
  const dessine = ms => { if (!vie) return; requestAnimationFrame(dessine); if (ms - av < 40) return; const dt = Math.min(.1, (ms - av) / 1000); av = ms; g.drawImage(images[Math.floor(ms / 130) % 2], 0, 0); for (const q of pluie) { q.y += q.v * dt; q.x += Math.sin(ms / 300 + q.f); if (q.y > HF) { q.y = -6; q.x = Math.random() * WF; } g.fillStyle = q.c; g.fillRect(q.x | 0, q.y | 0, Math.sin(ms / 110 + q.f) > 0 ? 4 : 2, 3); } }; requestAnimationFrame(dessine);
  Son.ambiance('stade', .5); return { ferme: () => { vie = false; }, redim: 1, apres: () => { Son.joue('lucarne'); setTimeout(() => Son.joue('gagne'), 500); vibre([40, 60, 40, 60, 200]); } };
};
(window.LV = window.LV || []).push(2);
