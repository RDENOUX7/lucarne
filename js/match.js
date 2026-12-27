/* LUCARNE : le match, une question = un tir */
'use strict';

const NOMS_GARDIEN = { gege: 'Tonton Gégé', bastos: 'Bastos', igor: 'Igor le Grand', mur: 'le Mur', euclide: 'Euclide' };
const COURTS = { gege: 'Gégé', bastos: 'Bastos', igor: 'Igor', mur: 'Le Mur', euclide: 'Euclide' };
const DECRA = { c: 'deca', nom: 'Décrassage', lieu: 'Le city', stade: 1, tirs: 3, seuil: 2 };
const infoMatch = c => c === 'x' ? FINALE : c === 'deca' ? DECRA : NIV[c];
const hasard = L => L[Math.floor(Math.random() * L.length)];
const BUTS = ['Imparable !', 'Au fond !', 'Quelle frappe !', 'Bien joué !', 'Joli tir !'];
const parValeur = L => L.slice().sort((a, b) => a - b);
/** la bonne réponse, écrite en entier */
function solution(o, choix) {
  if (o.t === 'nb') return M(`${o.av ? o.av + ' ' : ''}${nb(o.r)}${o.ap ? ' ' + o.ap : ''}`);
  if (o.t === 'fr') return M(`[${nb(o.r[0])}/${nb(o.r[1])}]`);
  if (o.t === 'puces') return M(enListe(parValeur(choix.filter(c => c.ok).map(c => c.t))));
  if (o.t === 'ordre') return '';
  return M(String(choix.find(c => c.ok).t));
}
/** corrige une réponse. rep : numéro du choix, nombre, [haut, bas], ou liste de numéros */
function juge(o, choix, rep) {
  if (o.t === 'nb') { const ok = rep === o.r; return { ok, dit: ok || !o.err ? '' : o.err(rep) || '' }; }
  if (o.t === 'fr') { const [a, b] = rep, ok = a === o.r[0] && b === o.r[1], presque = !ok && b > 0 && a * o.r[1] === b * o.r[0]; return { ok, presque, dit: ok ? '' : presque ? 'C’est la bonne valeur, mais la fraction peut encore se simplifier.' : (o.err && o.err(a, b)) || '' }; }
  if (o.t === 'puces') { const trop = choix.filter((c, i) => !c.ok && rep.includes(i)), manque = choix.filter((c, i) => c.ok && !rep.includes(i)), ok = !trop.length && !manque.length; return { ok, dit: ok ? '' : [trop.length ? (trop[0].e || `${trop[0].t} ne va pas.`) : '', manque.length ? `Il manquait ${enListe(parValeur(manque.map(c => c.t)))}.` : ''].filter(Boolean).join(' ') }; }
  if (o.t === 'ordre') { const ok = rep.length === o.n && rep.every((i, k) => choix[i].k === k + 1); return { ok, dit: ok ? '' : o.e }; }
  const c = choix[rep]; return { ok: !!c.ok, dit: c.ok ? '' : c.e || '' };
}

ECRANS.match = (s, { ep, c }) => {
  const I = infoMatch(c), qs = c === 'deca' ? questionsDecrassage(E) : questionsMatch(E, ep, c), avant = photo(E), G = STADES[I.stade].gardien, J = dessinJoueur();
  const m = { ep, c, n: qs.length, buts: 0, res: [], sujets: [], indices: 0 }; let q = null, i = -1, clos = false;
  s.dataset.niv = I.stade; s.style.setProperty('--k1', J.tenue.c1); s.style.setProperty('--k2', J.tenue.c2);
  s.innerHTML = `<canvas class="scene"></canvas><header class="tabl"><button class="pan carre" data-stop aria-label="Quitter le match">${imgIcone('croix')}</button><div class="pan score"><span><i class="mc"></i>${nomJoueur()}</span><b aria-label="Score"></b><span>${COURTS[G]}</span></div></header><div class="tirs" aria-hidden="true"></div><div class="pan geant" aria-live="polite"><div class="d"></div></div><div class="cibles"></div><div class="bas"></div>`;
  const sc = new Scene($('.scene', s)); sc.ballonCol = ballonDe(E.joueur.ballon); const geant = $('.geant', s), bas = $('.bas', s), cibles = $('.cibles', s);
  const prepare = () => sc.prepare(I.stade, J, LJ(), HJ(), Math.min(212, Math.max(168, HJ() * .265))); prepare(); sc.demarre(); Son.ambiance('stade', [0, .12, .2, .34, .46, .26][I.stade]);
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
  const pave = o => `<div class="pave">${['7', '8', '9', 'eff', '4', '5', '6', o.t === 'fr' ? 'bas' : o.neg ? '−' : '', '1', '2', '3', '0'].map(k => k === 'eff' ? `<button class="pan" data-k="eff" aria-label="Effacer">${imgIcone('efface')}</button>` : k === 'bas' ? `<button class="pan" data-k="bas" aria-label="Passer du haut au bas">${imgIcone('bascule')}</button>` : k ? `<button class="pan" data-k="${k}">${k}</button>` : '<span></span>').join('')}</div>`;
  function suivante() {
    i++; if (i >= m.n) return fin(); const R = qs[i], r = tirage(), o = R.f(r), ch = o.c ? (o.fixe ? o.c.slice() : r.mel(o.c)) : []; q = { R, o, ch, rep: ['puces', 'ordre'].includes(o.t) ? [] : null, txt: ['', ''], ou: 0, essai: 0, attente: false };
    sc.remet(); tableau(); geant.classList.remove('parti'); bas.classList.remove('parti'); cibles.classList.remove('parti'); $$('.annonce,.fiche,.souffle', s).forEach(x => x.remove());
    $('.d', geant).innerHTML = `${M(o.q)}${o.g !== undefined ? `<span class="gros${brut(String(o.g)).length > 17 ? ' fin' : ''}">${M(String(o.g))}</span>` : ''}${o.s ? `<small>${M(o.s)}</small>` : ''}`; $('.d', geant).scrollTop = 0;
    const long = t => brut(String(t)).length > 9; cibles.innerHTML = ['but', 'duel'].includes(o.t) ? ch.map((x, k) => `<button class="pan ${long(x.t) ? 'long' : ''} ${/\[/.test(x.t) ? 'frac' : ''}" data-c="${k}" style="animation-delay:${k * 50}ms">${M(String(x.t))}</button>`).join('') : '';
    let h = ''; if (o.t === 'liste') h = `<div class="liste">${ch.map((x, k) => `<button class="pan" data-c="${k}"><em>${'ABCD'[k]}</em><span>${M(x.t)}</span></button>`).join('')}</div>`;
    if (o.t === 'ordre') h = `<div class="liste etapes">${ch.map((x, k) => `<button class="pan" data-c="${k}"><em></em><span>${M(x.t)}</span></button>`).join('')}</div>`;
    if (o.t === 'puces') h = `<div class="puces">${ch.map((x, k) => `<button class="pan" data-c="${k}" aria-pressed="false">${M(String(x.t))}</button>`).join('')}</div>`;
    if (o.t === 'nb') h = `<div class="pan saisie">${o.av ? `<span>${M(o.av)}</span>` : ''}<span class="case ici" data-ou="0"></span>${o.ap ? `<span>${M(o.ap)}</span>` : ''}</div>${pave(o)}`;
    if (o.t === 'fr') h = `<div class="pan saisie"><span class="vert"><button class="case ici" data-ou="0" aria-label="En haut"></button><i class="barre"></i><button class="case" data-ou="1" aria-label="En bas"></button></span></div>${pave(o)}`;
    bas.innerHTML = h + barre; place();
    if (E.tirs === 0 && i === 0) setTimeout(() => { if (ecran && ecran.s === s) bulle('Touche la bonne réponse dans le but, puis « Tirer ».', 4800); }, 500);
  }

  /* ---- choisir, taper, demander un indice ---- */
  const pret = () => { const o = q.o; return o.t === 'nb' ? /\d/.test(q.txt[0]) : o.t === 'fr' ? !!(q.txt[0] && +q.txt[1]) : o.t === 'puces' ? q.rep.length > 0 : o.t === 'ordre' ? q.rep.length === o.n : q.rep !== null; };
  const maj = () => {
    const o = q.o; if (o.t === 'puces') $$('.puces button', bas).forEach((b, k) => { const v = q.rep.includes(k); b.classList.toggle('vise', v); b.setAttribute('aria-pressed', v); });
    else if (o.t === 'ordre') $$('.liste button', bas).forEach((b, k) => { const v = q.rep.indexOf(k); b.classList.toggle('vise', v >= 0); $('em', b).textContent = v >= 0 ? v + 1 : ''; });
    else if (o.t === 'nb' || o.t === 'fr') $$('.case', bas).forEach((b, k) => { b.textContent = q.txt[k]; b.classList.toggle('ici', q.ou === k); });
    else [...$$('button', cibles), ...$$('.liste button', bas)].forEach((b, k) => b.classList.toggle('vise', k === q.rep));
    $('[data-tir]', bas).disabled = !pret();
  };
  const touche = k => { if (!q || q.attente || !['nb', 'fr'].includes(q.o.t)) return; let t = q.txt[q.ou]; if (k === 'eff') { if (!t && q.ou === 1) q.ou = 0; else t = t.slice(0, -1); } else if (k === 'bas') { q.ou = 1 - q.ou; Son.joue('tic'); return maj(); } else if (k === '−') t = t.startsWith('−') ? t.slice(1) : '−' + t; else if (t.replace('−', '').length < 4) t = (t === '0' ? '' : t) + k; if (k !== 'eff' || q.txt[q.ou]) q.txt[q.ou] = t; Son.joue('tic'); maj(); };
  const vise = k => { if (!q || q.attente) return; const o = q.o; if (o.t === 'puces') q.rep = q.rep.includes(k) ? q.rep.filter(x => x !== k) : [...q.rep, k]; else if (o.t === 'ordre') { if (q.rep.includes(k)) q.rep = q.rep.slice(0, q.rep.indexOf(k)); else if (q.rep.length < o.n) q.rep = [...q.rep, k]; } else q.rep = k; Son.joue('tic'); maj(); };
  const souffle = (t, cl = '') => { $$('.souffle', bas).forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'pan souffle ' + cl; d.innerHTML = t; bas.prepend(d); if (!$('.cibles button', s) && bas.offsetTop < geant.offsetTop + geant.offsetHeight + 4) { d.classList.add('dessus'); $('.rang', bas).append(d); } d.addEventListener('click', () => { d.remove(); Son.joue('touche'); }); };
  s.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if ('stop' in b.dataset) return quitte(); if (!q || q.attente) return;
    if (b.dataset.c !== undefined) return vise(+b.dataset.c); if (b.dataset.k) return touche(b.dataset.k);
    if (b.dataset.ou !== undefined) { q.ou = +b.dataset.ou; Son.joue('tic'); return maj(); }
    if ('indice' in b.dataset) { Son.joue('papier'); if ($('.souffle', bas)) return $('.souffle', bas).remove(); m.indices++; return souffle(M(q.o.h)); }
    if ('tir' in b.dataset) tire();
  });
  const clavier = e => { if (!q || $('#dialogue') || $('.pardessus') || (e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) return; if (e.key === 'Enter') { const f = $('.fiche [data-suite]', s); if (f) { e.preventDefault(); f.click(); } else if (!q.attente && pret() && !(e.target && e.target.matches && e.target.matches('button:not([data-tir])'))) { e.preventDefault(); tire(); } return; } if (/^\d$/.test(e.key)) { if (['nb', 'fr'].includes(q.o.t)) touche(e.key); else if (+e.key >= 1 && +e.key <= q.ch.length) vise(e.key - 1); } if (e.key === 'Backspace') { touche('eff'); } if (e.key === '-' && q.o.neg) touche('−'); if ((e.key === '/' || e.key === 'ArrowDown' || e.key === 'ArrowUp') && q.o.t === 'fr') { e.preventDefault(); touche('bas'); } };
  document.addEventListener('keydown', clavier);

  /* ---- le tir ---- */
  const annonce = (t, cl = '') => { const a = document.createElement('div'); a.className = 'annonce va ' + cl; a.textContent = t; s.append(a); };
  async function tire() {
    const o = q.o, val = o.t === 'nb' ? +q.txt[0].replace('−', '-') : o.t === 'fr' ? q.txt.map(Number) : q.rep, v = juge(o, q.ch, val);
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
    d.innerHTML = `<div class="pan"><h2>${v.ok ? (E.serie >= 3 ? `${E.serie} buts d’affilée !` : hasard(BUTS)) : { arret: `Arrêté par ${NOMS_GARDIEN[G]}`, poteau: 'Sur le poteau', dehors: 'Au-dessus' }[issue]}</h2><div class="corps">${v.ok ? `<p>${M(o.o)}</p>` : `${v.dit ? `<p class="pan piege">${M(v.dit)}</p>` : ''}${sol ? `<div class="pan rep"><small>La bonne réponse</small>${sol}</div>` : ''}${etapes}<ol>${o.x.map(x => `<li>${M(x)}</li>`).join('')}</ol>`}</div><div class="pied">${v.ok ? '' : `<button class="pan btn bleu petit" data-voir>${imgIcone('joue')} Revoir à ${duree(o.v[1])}</button>`}<button class="pan btn or" data-suite>${dern ? 'Fin du match' : 'Tir suivant'}</button></div></div>`;
    s.append(d); $('[data-suite]', d).addEventListener('click', e => { e.stopPropagation(); Son.joue('touche'); suivante(); }); $('[data-suite]', d).focus({ preventScroll: true }); if (!v.ok) $('[data-voir]', d).addEventListener('click', e => { e.stopPropagation(); passage(o.v[0], o.v[1], q.R.no); });
  }
  async function quitte() { Son.joue('touche'); if (await dialogue('Quitter le match ?', '<p>Ce match ne comptera pas. Tes réponses, elles, sont retenues pour les révisions.</p>', [['Quitter', 'nu', 1], ['Continuer', 'or', 0]])) { clos = true; va(c === 'deca' ? 'terrain' : c === 'x' ? 'finale' : 'episode', ep || undefined); } }
  function fin() { q = null; Son.joue('fin'); vibre([60, 80, 60, 80, 160]); $$('.fiche', s).forEach(x => x.remove()); const r = finMatch(E, m, avant); garde(); clos = true; setTimeout(() => va('resultat', { m, r }), window.__calme ? 200 : 750); }
  setTimeout(() => { if (!clos) Son.joue('sifflet', .8); }, 320); suivante();
  return { question: () => q, ferme: () => { clos = true; sc.arrete(); document.removeEventListener('keydown', clavier); $$('.pardessus').forEach(p => p.fin && p.fin()); }, redim: () => { prepare(); if (q && !q.attente) place(); } };
};

/* ---------- après le match ---------- */
const NOUVEAU = k => { const m = /^([123])([mdcl])$/.exec(k); if (m) return m[2] === 'c' ? ['feuille', `La copie de l’épisode ${m[1]} est ouverte`] : ['ballon', `Match ${NIV[m[2]].nom} ouvert`]; if (/^e[123]$/.test(k)) return ['joue', `Épisode ${k[1]} ouvert : ${EPISODES[k[1] - 1].titre}`]; if (k === 'x') return ['etoile', 'La finale est ouverte : Euclide t’attend']; if (k === 'F') return ['feuille', 'La copie du chapitre est ouverte']; const t = k.startsWith('t:') ? TENUES.find(x => 't:' + x.id === k) : k.startsWith('b:') ? BALLONS.find(x => 'b:' + x.id === k) : null; return t ? [k[0] === 't' ? 'maillot' : 'ballon', `${k[0] === 't' ? 'Nouvelle tenue' : 'Nouveau ballon'} : ${t.nom}`] : null; };
/** les lignes de récompenses, communes au match et à la copie */
function recompenses(r) {
  const L = r.ouvre.filter(k => !/^[123]f$/.test(k)).map(NOUVEAU).filter(Boolean).map(([i, t]) => `<li class="pan gain">${imgIcone(i)}<span>${t}</span></li>`), T = r.trophees.map(id => { const t = TROPHEES.find(x => x.id === id); return `<li class="pan gain tro" data-tro="${id}"><span><b>${t.nom}</b><small>Nouveau trophée</small></span></li>`; });
  return T.join('') + L.join('');
}
const poseTrophees = s => $$('[data-tro]', s).forEach(l => l.prepend(poseToile(peintTrophee(l.dataset.tro, true))));
ECRANS.resultat = (s, { m, r }) => {
  const I = infoMatch(m.c); s.dataset.niv = I.stade;
  const da = r.avant.stat, db = r.apres.stat, rates = m.sujets.filter(x => !x.ok), sortie = m.c === 'deca' ? 'terrain' : m.c === 'x' ? 'finale' : 'episode:' + m.ep, manque = r.seuil - m.buts, gains = recompenses(r);
  s.insertAdjacentHTML('beforeend', `<div class="verdict"><h1 class="${r.gagne ? '' : 'non'}">${m.c === 'deca' ? (m.buts === m.n ? 'Parfait' : 'Bien chaud') : r.gagne ? (m.buts === m.n ? 'Sans faute' : 'Gagné') : 'Pas encore'}</h1><p class="pan final"><span>${nomJoueur()}</span><b>${m.buts}<i>à</i>${m.n - m.buts}</b><span>${COURTS[STADES[I.stade].gardien]}</span></p></div><div class="defile bilan">${gains ? `<ul class="gains">${gains}</ul>` : ''}${r.gagne || m.c === 'deca' ? '' : `<p class="pan mot">Il te manque ${pluriel(manque, 'but')}. Revois ces passages et reviens : les questions changent à chaque match.</p>`}${m.c === 'deca' ? '' : `<div class="pan jauge"><span>Arithmétique</span><i><u style="--a:${(da - 50) / 49 * 100}%;--b:${(db - 50) / 49 * 100}%"></u></i><b>${db}</b></div>`}<ul class="pan detail">${m.sujets.map((x, i) => `<li class="${x.ok ? 'ok' : ''}"><em>${x.ok ? '✓' : '✗'}</em><span>${x.no}</span>${x.ok ? '' : `<button class="pan btn bleu mini" data-v="${i}">Revoir ${duree(x.v[1])}</button>`}</li>`).join('')}</ul></div><div class="bas fixe"><div class="rang">${m.c === 'deca' ? bouton('Au terrain', 'or grand', 'data-va="terrain"') : r.gagne ? bouton('Rejouer', 'nu', 'data-re') + bouton('Continuer', 'or grand', `data-va="${sortie}"`) : bouton('Plus tard', 'nu', `data-va="${sortie}"`) + bouton('Rejouer', 'or grand', 'data-re')}</div></div>`);
  poseTrophees(s);
  { // le joueur debout juste au-dessus des panneaux, à la taille de la place qui reste
    const p = PX(), W = Math.ceil(LJ() / p), H = Math.ceil(HJ() / p), y0 = $('.verdict', s).getBoundingClientRect().bottom - s.getBoundingClientRect().top, y1 = $('.bilan', s).offsetTop, libre = (y1 - y0) / p, yg = Math.round(Math.min(H * .62, Math.max(H * .3, y1 / p - 12))), st = peintStade(I.stade, W, H, yg, tenueDe(E.joueur.tenue)), b = st.image(r.gagne ? 2 : 0, r.gagne ? .55 : 0), pose = r.gagne ? (m.buts === m.n ? 'joie' : 'poing') : 'decu', f = figureJoueur({ s: Math.min(2.2, Math.max(.85, (libre + 2) / (pose === 'joie' ? 59 : 52))), pose: POSES[pose], humeur: r.gagne ? 'content' : '' }); b.colle(f.b, W / 2 - f.ox, y1 / p + 3 - f.oy);
    const t = b.toile(); t.className = 'scene'; t.style.width = W * p + 'px'; t.style.height = H * p + 'px'; s.prepend(t);
  }
  Son.ambiance('stade', r.gagne ? .3 : .12); const re = $('[data-re]', s); if (re) re.addEventListener('click', () => { Son.joue('touche'); va('match', { ep: m.ep, c: m.c }); });
  $('.detail', s).addEventListener('click', e => { const x = e.target.closest('[data-v]'); if (x) { const q = m.sujets[x.dataset.v]; passage(q.v[0], q.v[1], q.no, 'Revenir au résultat'); } }); void rates;
  return { apres: () => { Son.joue(r.gagne ? 'gagne' : 'perd'); if (gains) setTimeout(() => Son.joue('ouvre', .8), 1300); s.classList.add('anime'); if (r.trophees.includes('platine')) setTimeout(() => va('platine'), 3000); } };
};

/* ---------- 100 % ---------- */
ECRANS.platine = s => {
  const p = PX(), W = Math.ceil(LJ() / p), H = Math.ceil(HJ() / p), yg = Math.round(H * .66), or = TENUES.find(t => t.id === 'or').k, st = peintStade(4, W, H, yg, or), f = figureJoueur({ s: 2.4, pose: { ...POSES.joie2, cG: [-8.4, -41], mG: [-5.6, -50.5], cD: [8.4, -41], mD: [5.6, -50.5] }, tenue: or, toge: 0, lauriers: 0, humeur: 'content', haut: 92 }), c = peintTrophee('platine', true), g2 = new Buf(c.width, c.height); g2.d.set(new Uint32Array(c.getContext('2d').getImageData(0, 0, c.width, c.height).data.buffer));
  const images = [2, 3].map(i => { const b = st.image(i, .7); const x = Math.round(W / 2), y = yg + 40; for (let j = 0; j < g2.h * 2; j++) for (let k = 0; k < g2.w * 2; k++) { const q = g2.d[(j >> 1) * g2.w + (k >> 1)]; if (q) b.p(x - g2.w + k, y - Math.round(50 * 2.4) - g2.h * 2 + 8 + j, q); } b.colle(f.b, x - f.ox, y - f.oy); return b.toile(); });
  s.innerHTML = `<canvas class="scene"></canvas><div class="verdict"><h1>100 %</h1><p class="pan final seul"><span>Chapitre 1 terminé</span></p></div><div class="bas fixe avecnav"><p class="pan promesse">Toutes les questions, les copies et la finale : ce chapitre est à toi. ${pluriel(E.buts, 'but')} en ${pluriel(E.jours.length, 'jour')}, et la tenue en or t’attend au vestiaire.</p>${bouton('Voir mes trophées', 'or grand', 'data-va="trophees"')}</div>`;
  const t = $('.scene', s), g = t.getContext('2d'); t.width = W; t.height = H; t.style.width = W * p + 'px'; t.style.height = H * p + 'px'; const pluie = Array.from({ length: 70 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: 24 + Math.random() * 34, c: hasard(['#ffd23e', '#fffaea', '#4fb3e8', '#e0412f', '#6cc067']), f: Math.random() * 6 })); let vie = true, av = 0;
  const dessine = ms => { if (!vie) return; requestAnimationFrame(dessine); if (ms - av < 40) return; const dt = Math.min(.1, (ms - av) / 1000); av = ms; g.drawImage(images[Math.floor(ms / 130) % 2], 0, 0); for (const q of pluie) { q.y += q.v * dt; q.x += Math.sin(ms / 300 + q.f) * .5; if (q.y > H) { q.y = -4; q.x = Math.random() * W; } g.fillStyle = q.c; g.fillRect(q.x | 0, q.y | 0, Math.sin(ms / 110 + q.f) > 0 ? 2 : 1, 2); } }; requestAnimationFrame(dessine);
  Son.ambiance('stade', .5); return { ferme: () => { vie = false; }, redim: 1, apres: () => { Son.joue('lucarne'); setTimeout(() => Son.joue('gagne'), 500); vibre([40, 60, 40, 60, 200]); } };
};
