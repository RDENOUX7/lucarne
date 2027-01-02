/* LUCARNE : le match. Une question = une action (attaque ou défense) ; la bonne réponse décide de tout, le geste ne donne que du spectacle et une pièce. */
'use strict';

const NOMS_GARDIEN = { ombre: 'l’Ombre', gege: 'Tonton Gégé', harriot: 'Thomas Harriot', chasles: 'Michel Chasles', descartes: 'René Descartes', bastos: 'Bastos', igor: 'Igor le Grand', mur: 'le Mur', euclide: 'Euclide', pythagore: 'Pythagore', archimede: 'Archimède', viete: 'François Viète', khwarizmi: 'al-Khwarizmi' };
const COURTS = { ombre: 'L’Ombre', gege: 'Gégé', harriot: 'Harriot', chasles: 'Chasles', descartes: 'Descartes', bastos: 'Bastos', igor: 'Igor', mur: 'Le Mur', euclide: 'Euclide', pythagore: 'Pythagore', archimede: 'Archimède', viete: 'Viète', khwarizmi: 'Al-Khwarizmi' };
/** l'entraînement qui ouvre la revanche après une finale perdue */
const ENTRAI = { nom: 'Entraînement', lieu: 'Le terrain d’entraînement', stade: 2, tirs: 3, seuil: 2 };
const DECRA = { c: 'deca', nom: 'Match retour', lieu: 'Le city', stade: 1, tirs: 3, seuil: 2 }, AMI = { c: 'ami', nom: 'Match amical', lieu: 'La plage', stade: 11, tirs: 5, seuil: 4 };
/** où et contre qui on joue */
const infoMatch = (ep, c) => { const F = chFin(c); return F ? { ...FINALE, stade: CHAPITRES[F - 1].stade } : c === 'deca' ? DECRA : c === 'defi' ? { ...DEFI, stade: stadeDuJour(E), ...(R => R ? { nom: R.nom, seuil: R.seuil } : {})(regleDuJour(E)) } : c === 'ami' ? AMI : c === 'nuit' ? NUIT : chEntr(c) ? ENTRAI : nivDe(ep, c); };
/** ce qu'on entend derrière la foule : les vagues au bord de la mer, la pluie quand il pleut */
const ambianceDe = n => [7, 8, 22].includes(STADES[n].base) ? 'mer' : ['pluie', 'orage'].includes(STADES[n].meteo) ? 'pluie' : 'stade';
/** l'ambiance d'un stade : tableau d'affichage, volume de la foule */
const baseDe = niv => STADES[niv].base || niv;
const ENCRES = [0, '#fbf6e0', '#1a2233', '#fff6e2', '#ffffff', '#3a2415', '#fff3dc', '#14324e', '#fff6e2', '#f2fbfa', '#fff0fa', '#2a2436', '#3a2415', '#fff3dc', '#fff6dc', '#fff6e2', '#eafff6', '#f6f2e0', '#fff6e2', '#3a2415', '#1a2233', '#fff6e2', '#123a5c', '#14324e', '#fff6e2'];
const hasard = L => L[Math.floor(Math.random() * L.length)];
const BUTS = ['Imparable !', 'Bien joué !', 'La grande classe !', 'Propre !', 'Quel joueur !'];
/** ce que le commentateur dit avant un match, selon le retard */
const DEPART = [['Il y a 0 à 0. À toi de marquer le premier but !', 'C’est toi qui donnes le coup d’envoi.', 'Le stade est plein, et tout le monde t’attend.'], ['Tes adversaires mènent 1 à 0. À toi d’égaliser !', 'Ton équipe a pris un but dès le début. À toi d’égaliser !'], ['Ton équipe perd 2 à 0. À toi de la faire gagner !', 'Ton équipe a deux buts de retard, mais elle peut encore gagner.'], ['Ton équipe perd 3 à 0. Il faut réussir une remontada !']];
const ZONES = ['HG', 'HD', 'BG', 'BD'];
const parValeur = L => L.slice().sort((a, b) => a.k !== undefined ? a.k - b.k : a.t - b.t);
const lis = t => t.includes('∞') ? (t[0] === '−' ? -Infinity : Infinity) : +t.replace('−', '-').replace(',', '.');
/** les cases d'un modèle à trous, dans l'ordre : vrai pour une case de signe (±), faux pour un nombre (□) */
const casesDe = m => [...m].filter(c => c === '□' || c === '±').map(c => c === '±');
/** le modèle à trous, une fois rempli : les nombres et les signes prennent la place des cases ; un plus en tête ne s'écrit pas, un moins se colle à son nombre */
const remplit = (m, V) => { let i = 0; return m.replace(/^= /, '').replace(/□|±/g, c => c === '±' ? (V[i++] < 0 ? '−' : '+') : nb(V[i++])).replace(/(^|[([])([+−]) (?=\d)/g, (_, a, b) => a + (b === '−' ? b : '')); };
/** un tableau de signes, en cases. W : ce qui est écrit dans chaque ligne ; libres : les lignes à remplir ; V : ce que le joueur avait écrit (ses erreurs sont entourées) */
function tableauH(o, W, libres = [], V) {
  const { L, op, seul } = o.T, T = etudeSignes(L), n = T.z.length, noms = [...L.map(m => M('`' + m.t + '`')), ...(seul ? [] : [op === '/' ? 'Quotient' : 'Produit'])], C = { '+': 'plus', '−': 'moins', '0': 'zero', '‖': 'dd' }, dit = { '+': 'plus', '−': 'moins', '0': 'zéro', '‖': 'double barre', '': 'à remplir' };
  const tete = `<b class="l">x</b>${Array.from({ length: 2 * n + 1 }, (_, i) => i % 2 ? `<b class="b">${nb(T.z[(i - 1) / 2])}</b>` : `<b class="z">${i ? '' : '<i>−∞</i>'}${i === 2 * n ? '<i class="d">+∞</i>' : ''}</b>`).join('')}`;
  const lignes = noms.map((t, j) => `<span class="l${j === L.length ? ' f' : ''}">${t}</span>${W[j].map((v, i) => { const b = i % 2, F = j === L.length, faux = V && libres.includes(j) && V[j][i] !== v, c = `${b ? 'b' : 'z'}${v ? ' ' + C[v] : ''}${F ? ' f' : ''}${faux ? ' faux' : ''}`, x = v === '‖' ? '' : v; return !V && libres.includes(j) && (!b || F) ? `<button class="${c} libre" data-w="${j}.${i}" aria-label="${brut(j === L.length ? noms[j] : L[j].t)}, case ${i + 1} : ${dit[v]}">${x}</button>` : `<span class="${c}">${x}</span>`; }).join('')}`).join('');
  return `<div class="tabs n${n}${noms.length > 3 ? ' haut4' : ''}" style="--n:${n}">${tete}${lignes}</div>`;
}
/** toutes les cases justes d'un tableau */
const casesTab = o => { const T = etudeSignes(o.T.L); return [...T.lignes, ...(o.T.seul ? [] : [T.fin])]; };
/** la droite à colorier : des zones et des nombres à toucher ; S : { Z, P } */
const droiteH = (o, S, actif) => `<div class="axe">${S.Z.map((v, i) => { const k = actif ? 'button' : 'span'; return `<${k} class="zo${v ? ' oui' : ''}${i ? '' : ' g'}${i === S.Z.length - 1 ? ' d' : ''}"${actif ? ` data-z="${i}" aria-pressed="${!!v}" aria-label="Zone ${i + 1}"` : ''}></${k}>${i < S.P.length ? `<${k} class="po${S.P[i] ? ' oui' : ''}"${actif ? ` data-p="${i}" aria-pressed="${!!S.P[i]}" aria-label="${nb(o.z[i])}"` : ''}><i></i><b>${nb(o.z[i])}</b></${k}>` : ''}`; }).join('')}</div>`;
/** la bonne réponse, écrite en entier */
function solution(o, choix, q) {
  if (o.t === 'ine') return M(`\`x ${o.r[0]} ${nb(o.r[1])}\``);
  if (o.t === 'tab') return tableauH(o, casesTab(o), o.vide, q ? q.W : casesTab(o));
  if (o.t === 'zone') return `${droiteH(o, o.r)}<p class="ens">${M('`' + ecritZ(o.z, o.r) + '`')}</p>`;
  if (o.t === 'tr') return M(o.sol || remplit(o.m, o.r));
  if (o.t === 'nb') return M(`${o.av ? o.av + ' ' : ''}${nb(o.r)}${o.ap ? ' ' + o.ap : ''}`);
  if (o.t === 'fr') return M(`[${nb(o.r[0])}/${nb(o.r[1])}]`);
  if (o.t === 'puces') return M(enListe(parValeur(choix.filter(c => c.ok)).map(c => c.t)));
  if (o.t === 'int') return M(IV(...o.r));
  if (o.t === 'ordre') return '';
  if (o.t === 'sol') return M(o.r.length ? enListe(o.r.map(v => `\`${o.nx || 'x'} ${o.lab ? '≠' : '='} ${nb(v)}\``), o.lab ? 'et' : 'ou') : o.lab ? 'Aucune valeur interdite' : 'Aucune solution');
  if (o.t === 'bal') return M(`\`x = ${nb(o.r)}\``);
  if (o.t === 'equa') return M('`' + o.sol + '`');
  if (o.t === 'vec') return o.sol ? `<span class="mots">${o.sol.split('<br>').map(M).join('<br>')}</span>` : `<span class="mots">${M(ditVec(o.r))}</span>`;
  return M(String(choix.find(c => c.ok).t));
}
/** corrige une réponse. rep : numéro du choix, nombre, [haut, bas], ou liste de numéros */
function juge(o, choix, rep) {
  if (o.t === 'nb') { const ok = Math.abs(rep - o.r) < 1e-9; return { ok, dit: ok || !o.err ? '' : o.err(rep) || '' }; }
  if (o.t === 'tr') { const ok = rep.every((v, i) => Math.abs(v - o.r[i]) < 1e-9) || !!(o.egal && o.egal(...rep)), p = !ok && o.pres ? o.pres(...rep) : '', gd = t => t[0].toUpperCase() + t.slice(1); return { ok, presque: p, dit: ok ? '' : p ? gd(p) : (o.err && o.err(...rep)) || '' }; }
  if (o.t === 'int') {
    const [a, b, p, q] = o.r, [x, y, u, v] = rep, m = (i, j) => i === j || Math.abs(i - j) < 1e-9, ok = m(x, a) && m(y, b) && u === p && v === q; if (ok) return { ok, dit: '' };
    if (x === -Infinity && u || y === Infinity && v) return { ok, dit: 'Devant l’infini, le crochet est toujours ouvert : ce n’est pas un nombre, on ne peut pas l’attraper.' };
    if (x > y) return { ok, dit: 'Dans un intervalle, la plus petite borne s’écrit à gauche.' };
    const dit = o.err && o.err([ar(x), ar(y), u, v]); return { ok, dit: dit || (m(x, a) && m(y, b) ? `Les bornes sont bonnes. Mais ${u !== p ? crochet(a, p, 'g') : crochet(b, q, 'd')}` : '') };
  }
  if (o.t === 'fr') { const [a, b] = rep, ok = a === o.r[0] && b === o.r[1], presque = !ok && b > 0 && a * o.r[1] === b * o.r[0]; return { ok, presque, dit: ok ? '' : presque ? 'C’est la bonne valeur, mais la fraction peut encore se simplifier.' : (o.err && o.err(a, b)) || '' }; }
  if (o.t === 'puces') { const trop = choix.filter((c, i) => !c.ok && rep.includes(i)), manque = choix.filter((c, i) => c.ok && !rep.includes(i)), ok = !trop.length && !manque.length; return { ok, dit: ok ? '' : [trop.length ? (trop[0].e || `${trop[0].t} ne va pas.`) : '', manque.length ? `Il manquait ${enListe(parValeur(manque).map(c => c.t))}.` : ''].filter(Boolean).join(' ') }; }
  if (o.t === 'sol') { // rep : la liste des solutions tapées ; leur ordre ne compte pas
    const L = rep.slice().sort((a, b) => a - b), eg = (a, b) => Math.abs(a - b) < 1e-9, ok = L.length === o.r.length && L.every((v, i) => eg(v, o.r[i])); if (ok) return { ok, dit: '' };
    if (L.some((v, i) => i && eg(v, L[i - 1]))) return { ok, dit: 'Tu as écrit deux fois le même nombre : ça ne compte qu’une fois.' };
    const dit = o.err && o.err(L); if (dit) return { ok, dit };
    const bon = L.filter(v => o.r.some(w => eg(v, w))), faux = L.filter(v => !o.r.some(w => eg(v, w))), un = o.lab ? 'valeur interdite' : 'solution';
    return { ok, dit: !o.r.length ? `Ici, aucun nombre ${o.lab ? 'n’est interdit' : 'ne marche'}.` : !L.length ? `Si, il y a ${o.r.length > 1 ? 'des ' + un.replace(/( |$)/g, 's$1') : 'une ' + un}.` : faux.length ? (bon.length ? `${nb(bon[0])} est juste, mais pas ${nb(faux[0])}.` : '') : `C’est juste, mais il manque ${o.r.length - L.length > 1 ? 'des ' + un.replace(/( |$)/g, 's$1') : 'une ' + un}.` };
  }
  if (o.t === 'bal') { // rep : { E : l'état final, H : les gestes faits, chacun avec l'état d'avant }
    if (estIsole(rep.E)) return { ok: true, dit: '' }; const perdu = rep.H.find(([e, g]) => resteGestes(faitGeste(e, g)) >= resteGestes(e));
    return { ok: false, dit: `L’égalité reste vraie, mais x n’est pas tout seul.${perdu ? ' ' + pourquoiGeste(...perdu) : ''}` };
  }
  if (o.t === 'ine') { // rep : { E : l'état final, H : les gestes faits }
    const e4 = e => e.slice(0, 4); if (estIsole(e4(rep.E))) { const f = rep.H.find(([, g]) => !gesteJuste(g)), bon = signeFinal(rep.E) === o.r[0]; return { ok: bon && !f, dit: f ? (bon ? 'Le signe final est bon par chance : deux erreurs se sont annulées. ' : '') + pourquoiSigne(f[1]) : '' }; }
    const perdu = rep.H.find(([e, g]) => resteGestes(faitGeste(e4(e), g)) >= resteGestes(e4(e))); return { ok: false, dit: `x n’est pas tout seul.${perdu ? ' ' + pourquoiGeste(e4(perdu[0]), perdu[1]) : ''}` };
  }
  if (o.t === 'tab') {
    const L = o.T.L, T = etudeSignes(L), J = casesTab(o), z = T.z, pts = z.length ? [z[0] - 1, ...z.slice(1).map((v, i) => (v + z[i]) / 2), z[z.length - 1] + 1] : [0]; let dit = '';
    for (const j of o.vide) { const i = J[j].findIndex((v, k) => v !== rep[j][k]); if (i < 0) continue; const x = pts[i >> 1], zi = z[(i - 1) / 2];
      if (j < L.length) { const m = L[j], v = ar((m.a * x + m.b) ** (m.e || 1)); dit = `Teste \`${m.t}\` avec ${nb(ar(x))} : ça fait ${nb(v)}. C’est ${v > 0 ? 'un plus' : 'un moins'}.`; }
      else if (i % 2) dit = J[j][i] === '‖' ? `En ${nb(zi)}, le bas vaut zéro : c’est interdit. On met une double barre.` : `En ${nb(zi)}, ${o.T.op === '/' ? 'c’est le haut qui vaut zéro : le quotient' : 'un morceau vaut zéro : le produit'} vaut 0.`;
      else { const S_ = L.map((_, k) => J[k][i]), n = S_.filter(v => v === '−').length; dit = L.length === 2 ? `Regarde la colonne ${i ? i === J[j].length - 1 ? 'de droite' : 'du milieu' : 'de gauche'} : ${S_[0] === '+' ? 'plus' : 'moins'} ${o.T.op === '/' ? 'sur' : 'fois'} ${S_[1] === '+' ? 'plus' : 'moins'}, ça fait ${J[j][i] === '+' ? 'plus' : 'moins'}.` : `Une colonne a ${n ? pluriel(n, 'moins', 'moins') : 'zéro moins'} : ça fait ${J[j][i] === '+' ? 'plus' : 'moins'}.`; }
      break; }
    return { ok: !dit, dit };
  }
  if (o.t === 'zone') { // rep : { Z, P }
    const eg = (a, b) => a.every((v, i) => !!v === !!b[i]), zo = eg(rep.Z, o.r.Z), po = eg(rep.P, o.r.P); if (zo && po) return { ok: true, dit: '' };
    if (zo) { const i = o.r.P.findIndex((v, k) => !!v !== !!rep.P[k]); return { ok: false, dit: `Les zones sont bonnes. Mais ${nb(o.z[i])} ${o.r.P[i] ? 'convient : il fallait le prendre' : 'ne convient pas : il fallait le laisser vide'}.` }; }
    if (rep.Z.every((v, i) => !!v !== !!o.r.Z[i])) return { ok: false, dit: 'Tu as colorié exactement l’autre côté. Teste un nombre pour vérifier.' };
    const i = o.r.Z.findIndex((v, k) => !!v !== !!rep.Z[k]), ou_ = i === 0 ? `avant ${nb(o.z[0])}` : i === o.z.length ? `après ${nb(o.z[i - 1])}` : `entre ${nb(o.z[i - 1])} et ${nb(o.z[i])}`; return { ok: false, dit: `Regarde ${ou_} : ${o.r.Z[i] ? 'ces nombres conviennent' : 'ces nombres ne conviennent pas'}.` };
  }
  if (o.t === 'equa') { const [X, N] = rep, [A, B] = o.r, ok = Math.abs(X * B - N * A) < 1e-9 && (X !== 0 || N !== 0); return { ok, dit: ok ? '' : (X === 0 && N === 0 ? 'Les deux côtés sont exactement pareils : cette équation ne dit rien.' : o.err && o.err([X, N])) || '' }; }
  if (o.t === 'vec') { const ok = o.bon ? !!o.bon(...rep) : rep[0] === o.r[0] && rep[1] === o.r[1]; return { ok, dit: ok ? '' : (o.err && o.err(...rep)) || (o.poser ? pourquoiPos : pourquoiVec)(o.r, rep) }; } // rep : [vers la droite, vers le haut] ; bon : quand plusieurs réponses conviennent
  if (o.t === 'ordre') { const ok = rep.length === o.n && rep.every((i, k) => choix[i].k === k + 1); return { ok, dit: ok ? '' : o.e }; }
  const c = choix[rep]; return { ok: !!c.ok, dit: c.ok ? '' : c.e || '' };
}

/** les réponses qui se dessinent en plusieurs fois, et la bulle qui les présente la première fois */
const SPECIAL = ['sol', 'bal', 'equa', 'ine', 'tab', 'zone'], AIDES = {
  ine: 'Choisis un geste, des deux côtés. Quand tu divises, c’est à toi de dire si le signe se retourne.',
  tab: 'Touche une case pour écrire plus, touche encore pour moins. Sous un nombre : zéro, ou la double barre.',
  zone: 'Touche une zone pour la colorier. Touche un nombre pour le prendre : plein, il compte ; vide, il ne compte pas.',
  sol: 'D’abord, dis combien de nombres marchent. Ensuite, écris-les, dans l’ordre que tu veux.',
  bal: 'Choisis un geste : il se fait des deux côtés d’un coup, et la balance reste en équilibre. Le but : x tout seul.',
  equa: 'Touche les morceaux et les signes, dans l’ordre, pour écrire l’équation.'
};

ECRANS.match = (s, { ep, c }) => {
  const I = infoMatch(ep, c), F = chFin(c), leger = LEGERS.includes(c) || !!chEntr(c), defi = c === 'defi', nuit = c === 'nuit', regle = defi ? regleDuJour(E) : null, neuf = E.tirs === 0, qs = c === 'deca' ? questionsDecrassage(E) : defi ? questionsDefi(E) : c === 'ami' ? choisit(E, Q[ep + 'm'], AMI.tirs, tirage()) : nuit ? questionsNuit(E) : leger ? questionsEntrainement(E, c[1]) : questionsMatch(E, ep, c), avant = photo(E), J = dessinJoueur(), base = baseDe(I.stade), hz = tirage(); let G = STADES[I.stade].gardien;
  const cleAdv = nuit ? 'nox' : leger ? 'quartier' : tireEquipe(E, c), AD = EQUIPES[cleAdv], R0 = { ...distribue(J, equipeDe(E), cleAdv) }; R0.moi = { ...J, nom: J.nom };
  // les questions sont tirées tout de suite : chacune reçoit une action qui lui va, jamais deux fois la même
  const Tq = qs.map(R => { const r = tirage(); return { R, r, o: R.f(r) }; }), sn = scenario(qs.length, I.seuil, hz, { finale: !!F || nuit, simple: neuf || (leger && !nuit), premier: neuf, force: regle && regle.f }), typeDe = o => o.poser ? 'pt' : o.t; Tq.forEach((q, i) => { // une question qui parle d'une passe à un coéquipier va toujours avec une attaque : on l'échange avec une autre
    if (!q.o.att || sn.cotes[i] === 'att') return; const moitie = k => !F || (k < 6) === (i < 6), j = Tq.findIndex((x, k) => sn.cotes[k] === 'att' && !x.o.att && moitie(k)); if (j >= 0) [Tq[i], Tq[j]] = [Tq[j], Tq[i]]; });
  const acts = choisitActions(E, Tq.map(q => typeDe(q.o)), sn.cotes, hz); if (neuf && Tq[0].o.t !== 'vec') acts[0] = 'penalty'; if (nuit) acts[I.tirs - 1] = 'penalty'; Tq.forEach((q, i) => { if (ACTIONS[acts[i]].pl && ACTIONS[acts[i]].c === 'def') q.o = enDefense(q.o); });
  const m = { ep, c, n: qs.length, buts: 0, res: [], sujets: [], indices: 0, nous: 0, eux: sn.h, h: sn.h, retard: sn.h, adv: leger ? '' : cleAdv, marque: [], parfaits: 0, ...(defi ? { chrono: 0, seuil: I.seuil, dim: regle ? 1 : 0 } : c === 'ami' || nuit ? { seuil: I.seuil } : {}) }; let q = null, i = -1, clos = false, phase = '', P = null; // P : le terrain du meneur de jeu, quand la question se trace au doigt
  s.dataset.niv = base; s.style.setProperty('--k1', J.tenue.c1); s.style.setProperty('--k2', J.tenue.c2); s.style.setProperty('--a1', AD.k.c1); s.style.setProperty('--a2', AD.k.c2);
  s.innerHTML = `<canvas class="scene"></canvas><header class="tabl"><button class="pan carre" data-stop aria-label="Quitter le match">${imgIcone('croix')}</button><div class="pan score"><span><i class="mc"></i>${nomJoueur()}</span><b aria-label="Score"></b><span>${AD.court}<i class="mc eux"></i></span></div></header><div class="tirs" aria-hidden="true"></div><div class="pan geant" aria-live="polite"><p class="occ"></p><div class="d"></div></div><div class="cibles"></div><div class="bas"></div>`;
  const sc = new Scene($('.scene', s)); sc.ballonCol = ballonDe(E.joueur.ballon); sc.fete = E.joueur.fete; sc.id = ACTIONS[acts[0]].pl ? 'penalty' : acts[0]; const geant = $('.geant', s), bas = $('.bas', s), cibles = $('.cibles', s);
  const prepare = () => { const X = sc.base; sc.prepare(I.stade, R0, LJ(), HJ(), Math.min(212, Math.max(168, HJ() * .265))); if (X && q && !P) installe(X); }; prepare(); sc.demarre(); Son.ambiance(ambianceDe(I.stade), [0, .12, .2, .34, .46, .26, .3, .27, .27, .3, .2, .28, .16, .16, .3, .16, .16, .3, .05, .12, .24, .24, .12, .24, .24][base]);
  $('.scene', s).addEventListener('pointerdown', () => sc.tape()); // le geste au bon moment ; et après l'action, abréger la célébration
  sc.surGeste = n => { Son.joue(n === 2 ? 'serie' : n ? 'ok' : 'tic', n === 2 ? .9 : .6); if (n === 2) vibre([12, 20, 12]); };
  const tableau = () => {
    $('.score b', s).innerHTML = `${m.nous}<i>à</i>${m.eux}`; const T = $('.tirs', s), n = phase ? 3 : m.n, res = phase ? m.serie : m.res, ici = phase ? i - m.n : i; T.textContent = '';
    for (let k = 0; k < n; k++) { const b = new Buf(13, 11), f = res[k], D = (phase ? ACTIONS[acts[m.n + k]] : ACTIONS[acts[k]]).c === 'def'; if (f === undefined) { const c1 = k === ici ? '#ffd23e' : ENCRE, c2 = k === ici ? ENCRE : '#6b7487'; if (D) { b.poly([[2, 1], [11, 1], [11, 6], [6.5, 10.5], [2, 6]], c1); b.poly([[3.6, 2.4], [9.4, 2.4], [9.4, 5.4], [6.5, 8.6], [3.6, 5.4]], c2); } else { b.disc(6.5, 5.5, k === ici ? 4 : 3, c1); b.disc(6.5, 5.5, k === ici ? 2.6 : 2, c2); } } else if (f && D) { b.poly([[1.6, .6], [11.4, .6], [11.4, 6], [6.5, 10.8], [1.6, 6]], ENCRE); b.poly([[2.8, 1.8], [10.2, 1.8], [10.2, 5.6], [6.5, 9.4], [2.8, 5.6]], '#6cc067'); b.seg(4.6, 5, 6, 6.6, '#fffaea'); b.seg(6, 6.6, 8.6, 3.4, '#fffaea'); } else if (f) dessineBallon(b, 6.5, 5.5, 3.6, .5); else { b.disc(6.5, 5.5, 4.4, ENCRE); b.disc(6.5, 5.5, 3.6, '#e0412f'); b.seg(5, 4, 8, 7, '#fffaea'); b.seg(8, 4, 5, 7, '#fffaea'); } T.append(poseToile(b)); }
  };
  /** pose le décor de l'action en cours, avec les noms du moment */
  const installe = X => { const r = X.roles || (X.roles = nuit ? { ...melangeRoles(R0, hz), adv0: R0.adv0, adv1: R0.adv1 } : melangeRoles(R0, hz)); sc.roles = { ...sc.roles, ...r }; const Y = { ...X, ami: r.ami0.dit, ami1: r.ami1.dit, adv: r.adv0.dit, adv1: r.adv1.dit, advB: `But ${deQui(r.adv0.dit)}`, moi: nomJoueur(), gardien: COURTS[G] }; if (ACTIONS[acts[i]].pl) return Y; sc.situe(acts[i], Y); sc.chauffe(); return sc.X; };
  /** range le terrain du meneur de jeu, et rallume le stade */
  const rangePlan = () => { if (!P) return; P.arrete(); P = null; s.classList.remove('planon'); if (!clos) sc.demarre(); };
  const minute = k => { const v = sn.minutes[k]; return v === undefined ? 'TAB' : v > 90 ? `90+${v - 90}` : String(v); };

  /* ---- le chrono du défi : il ne tourne que pendant qu'on réfléchit, et il ne fait jamais perdre ---- */
  const montreChrono = () => { const t = CHRONO - m.chrono; return t >= 0 ? duree(Math.ceil(t)) : '+' + duree(-t); };
  let avantC = performance.now(); const minC = defi ? setInterval(() => { const t = performance.now(), d = Math.min(1, (t - avantC) / 1000); avantC = t; if (!q || q.attente || document.hidden || $('#dialogue')) return; m.chrono += d; const b = $('.chrono', geant); if (b) { b.textContent = montreChrono(); b.classList.toggle('tard', m.chrono > CHRONO); } }, 250) : 0;

  /* ---- poser une question ---- */
  const place = () => { // les zones dans le but, puis la taille de l'énoncé
    if (P) { geant.style.maxHeight = HJ() * .3 + 'px'; for (const k of ['', 'moyen', 'long', 'mini']) { geant.classList.remove('moyen', 'long', 'mini', 'seul'); if (k) geant.classList.add(k); const d = $('.d', geant); d.style.textWrap = ''; if (d.scrollWidth > d.clientWidth + 1) d.style.textWrap = 'wrap'; /* des lignes de même longueur, sauf si une formule déborde */ if (d.scrollHeight <= d.clientHeight + 1 && geant.offsetHeight < HJ() * .25) break; } P.pose(geant.offsetTop + geant.offsetHeight, bas.offsetTop); return; }
    const B = sc.but, p = sc.px, z = $$('button', cibles), duel = z.length === 2, l = B.l / 2 - 5, h = B.h / 2 - 5;
    z.forEach((b, k) => { const d = k % 2, g = k > 1; b.style.left = (d ? B.x1 - 3 - l : B.x0 + 4) * p + 'px'; b.style.top = (B.yt + 4 + (g ? h + 3 : 0)) * p + 'px'; b.style.width = (l - 1) * p + 'px'; b.style.height = (duel ? h * 2 + 3 : h) * p + 'px'; });
    { // une fraction ou un texte trop grand pour sa zone : les quatre zones rapetissent ensemble
      const trop = () => z.some(b => { const r = document.createRange(); r.selectNodeContents(b); const a = r.getBoundingClientRect(), c = b.getBoundingClientRect(); return a.height > c.height - 1 || a.width > c.width - 3 || b.scrollHeight > b.clientHeight + 1; });
      z.forEach(b => { b.style.fontSize = ''; }); if (z.length && trop()) { const T = z.map(b => parseFloat(getComputedStyle(b).fontSize)); for (const k of [.92, .84, .76, .68, .6]) { z.forEach((b, i) => { b.style.fontSize = T[i] * k + 'px'; }); if (!trop()) break; } }
    }
    const H0 = geant.offsetTop, fin = z.length ? B.yt * p - 5 : HJ() - bas.offsetHeight - 6, L = $('.liste', bas); let place = fin - H0;
    if (L) { L.style.maxHeight = ''; if (place < 88) { L.style.maxHeight = Math.max(120, L.offsetHeight - (88 - place)) + 'px'; place = 88; } }
    geant.style.maxHeight = place + 'px'; for (const k of ['', 'moyen', 'long', 'mini', 'mini seul']) { geant.classList.remove('moyen', 'long', 'mini', 'seul'); if (k) geant.classList.add(...k.split(' ')); const d = $('.d', geant); d.style.textWrap = ''; if (d.scrollWidth > d.clientWidth + 1) d.style.textWrap = 'wrap'; /* des lignes de même longueur, sauf si une formule déborde */ if (d.scrollHeight <= d.clientHeight + 1 && geant.scrollHeight <= geant.clientHeight + 1) break; } tientDessin();
  };
  /** sur un petit téléphone, le dessin rétrécit jusqu'à tenir en entier sous l'énoncé */
  const tientDessin = () => { const c = $('.d .droite', geant), d = $('.d', geant); if (!c) return; const w = c.lw * PX(), h = c.lh * PX(); for (const k of [1, .9, .8, .72, .64, .56]) { c.style.width = w * k + 'px'; c.style.height = h * k + 'px'; if (d.scrollHeight <= d.clientHeight + 1) break; } };
  const barre = t => `<div class="rang"><button class="pan btn nu aide" data-indice>Indice</button><button class="pan btn or grand" data-tir disabled>${t}</button></div>`;
  const TOUCHES = o => o.t === 'sol' ? ['7', '8', '9', '−', 'eff', '4', '5', '6', o.mx > 1 ? 'suite' : '', o.vir ? ',' : '', '1', '2', '3', '0', ''] : o.t === 'tr' && o.m.includes('±') ? ['7', '8', '9', '+', 'eff', '4', '5', '6', '−', 'suite', '1', '2', '3', '0', ''] : o.t === 'tr' ? (P => P.length < 2 ? ['7', '8', '9', 'eff', '4', '5', '6', P[0] || '', '1', '2', '3', '0'] : ['7', '8', '9', P[0], 'eff', '4', '5', '6', P[1], P[2] || '', '1', '2', '3', '0', ''])([o.neg && '−', o.vir && ',', o.r.length > 1 && 'suite'].filter(Boolean)) : o.t === 'int' ? ['7', '8', '9', '−', 'eff', '4', '5', '6', ',', '∞', '1', '2', '3', '0', 'cote'] : o.neg && o.vir ? ['7', '8', '9', '−', 'eff', '4', '5', '6', ',', '', '1', '2', '3', '0', ''] : ['7', '8', '9', 'eff', '4', '5', '6', o.t === 'fr' ? 'bas' : o.neg ? '−' : o.vir ? ',' : '', '1', '2', '3', '0'];
  const pave = o => { const T = TOUCHES(o); return `<div class="pave ${T.length > 12 ? 'cinq' : ''}">${T.map(k => k === 'eff' ? `<button class="pan" data-k="eff" aria-label="Effacer">${imgIcone('efface')}</button>` : k === 'bas' ? `<button class="pan" data-k="bas" aria-label="Passer du haut au bas">${imgIcone('bascule')}</button>` : k === 'cote' ? '<button class="pan" data-k="bas" aria-label="Changer de borne">⇄</button>' : k === 'suite' ? `<button class="pan" data-k="bas" aria-label="Case suivante">${imgIcone('suite')}</button>` : k ? `<button class="pan" data-k="${k}"${k === ',' ? ' aria-label="Virgule"' : k === '∞' ? ' aria-label="Infini"' : k === '−' ? ' aria-label="Moins"' : k === '+' ? ' aria-label="Plus"' : ''}>${k}</button>` : '<span></span>').join('')}</div>`; };
  /** la droite graduée d'une question, à la largeur du panneau */
  const droite = (D, el, encre) => { const p = PX(), c = (D.k ? peintDessin : peintDroite)(D, Math.floor(Math.min(el.clientWidth - 3, 400) / p), encre).toile(); c.className = 'droite'; c.style.width = c.lw * p + 'px'; c.style.height = c.lh * p + 'px'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', D.k ? DESSINS[D.k].dit(D) : 'Droite graduée. ' + (D.I || []).map(i => iv(...i)).join(' et ')); return c; };
  function suivante() {
    i++; if (!phase && (F || nuit) && i === 5 && !m.pause) { m.pause = 1; i--; rangePlan(); return miTemps(); } if (nuit && i === m.n - 1 && !m.seul) { m.seul = 1; i--; return noxSenVa(); } if (i >= m.n + (phase ? 3 : 0)) { rangePlan(); return fin(); } const { R, r, o } = Tq[i], A = ACTIONS[acts[i]];
    const geste_ = o.poser ? 'gg:place' : 'gg:passe'; if (A.pl && !E.montre.includes(geste_)) { q = null; i--; for (const x of [geant, bas, cibles]) x.classList.add('parti'); rangePlan(); $$('.annonce,.fiche,.souffle', s).forEach(x => x.remove()); sc.arrete(); essaiPasse(R0, sc.ballonCol, o.poser).then(fait => { if (clos) return; if (fait) { E.montre.push(geste_); garde(); } sc.demarre(); suivante(); }); return; }
    const ch = o.c ? (o.fixe || o.t === 'fam' ? o.c.slice() : r.mel(o.c)) : []; q = { R, o, ch, rep: ['puces', 'ordre'].includes(o.t) ? [] : null, txt: o.t === 'tr' ? o.r.map(() => '') : o.t === 'sol' ? Array(o.mx).fill('') : ['', ''], nb: null, E: o.eq, H: [], annule: 1, T: [], S: o.t === 'zone' ? { Z: o.r.Z.map(() => 0), P: o.r.P.map(() => 0) } : null, W: o.t === 'tab' ? casesTab(o).map((l, j) => l.map((v, k) => o.vide.includes(j) && (k % 2 === 0 || j === o.T.L.length) ? '' : v)) : null, sg: o.t === 'tr' ? casesDe(o.m) : [], cro: [null, null], ou: 0, essai: 0, attente: false };
    tableau(); if (!A.pl) rangePlan(); const X0 = installe({ cote: hz.pf() ? 1 : -1 }); if (A.pl) { const a = P; P = new Meneur(s, o, sc.roles, A.c === 'att', sc.ballonCol, STADES[I.stade].pelouse); Object.assign(P.X, { ...X0, r: P.X.r, copain: X0.ami }); P.change = () => maj(); s.classList.add('planon'); sc.arrete(); if (a) a.arrete(); } $('.occ', geant).className = 'occ ' + A.c; $('.occ', geant).innerHTML = `<b${defi ? ' class="chrono"' : ''}>${phase ? `${i - m.n + 1}/3` : defi ? montreChrono() : minute(i) + '′'}</b><span>${A.nom(X0)}</span>`; { const t_ = $('.occ', geant), o_ = $('span', t_), l_ = e => e.getBoundingClientRect().width; o_.style.flex = 'none'; if (A.nom2 && l_(o_) + l_($('b', t_)) + 9 > l_(t_)) o_.textContent = A.nom2(X0); o_.style.flex = ''; } geant.classList.remove('parti'); bas.classList.remove('parti'); cibles.classList.remove('parti'); $$('.annonce,.fiche,.souffle', s).forEach(x => x.remove());
    $('.d', geant).innerHTML = `${M(o.q).replace(/\n/g, '<br>')}${o.g !== undefined ? `<span class="gros">${M(String(o.g))}</span>` : ''}${o.s ? `<small>${M(o.s)}</small>` : ''}`; if (o.g !== undefined) ajusteG($('.d .gros', geant), o.g); if (o.t === 'bal') o.d = { k: 'balance', g: o.eq.slice(0, 2), d: o.eq.slice(2) }; if (o.d) $('.d', geant).append(droite(o.d, $('.d', geant), ENCRES[base])); $('.d', geant).scrollTop = 0;
    const lm = Math.max(...ch.map(x => brut(String(x.t)).length)), avecFr = ch.some(x => FRACTION.test(x.t)), tc = lm > 11 && !avecFr ? 'long' : lm > 9 || avecFr ? 'mi' : ''; cibles.innerHTML = ['but', 'duel'].includes(o.t) ? ch.map((x, k) => `<button class="pan ${FRACTION.test(x.t) ? 'frac' : tc}" data-c="${k}" style="animation-delay:${k * 50}ms"><span>${M(String(x.t))}</span></button>`).join('') : '';
    let h = ''; if (o.t === 'liste') h = `<div class="liste">${ch.map((x, k) => `<button class="pan ${/^`[^`]+`$/.test(x.t) || (x.t.includes('‹') && brut(x.t).length < 13 && !/[a-zé`]/.test(x.t.replace(/‹[^›]*›/g, ''))) ? 'maths' : ''}" data-c="${k}"><em>${'ABCD'[k]}</em><span>${M(x.t)}</span></button>`).join('')}</div>`;
    if (o.t === 'ordre') h = `<div class="liste etapes">${ch.map((x, k) => `<button class="pan ${brut(x.t).length < 9 ? 'maths' : ''}" data-c="${k}"><em></em><span>${M(x.t)}</span></button>`).join('')}</div>`;
    if (o.t === 'puces') h = `<div class="puces${ch.length === 6 ? ' six' : ''}${lm > 9 || (lm > 8 && ch.some(x => / [+×−÷] /.test(x.t))) ? ' larges' : ''}">${ch.map((x, k) => `<button class="pan ${lm > 5 ? 'long' : ''}" data-c="${k}" aria-pressed="false"><span>${M(String(x.t))}</span></button>`).join('')}</div>`;
    if (o.t === 'fam') h = `<div class="fam">${ch.map((x, k) => `<button class="pan" data-c="${k}" aria-pressed="false">${x.t}</button>`).join('')}</div>`;
    if (o.t === 'int') h = `<div class="pan saisie inter">${HJ() >= 640 ? '<div class="apercu"></div>' : ''}<div class="lig"><button class="case cro" data-cro="0"></button><button class="case" data-ou="0" aria-label="Borne de gauche"></button><b>;</b><button class="case" data-ou="1" aria-label="Borne de droite"></button><button class="case cro" data-cro="1"></button></div></div>${pave(o)}`;
    if (o.t === 'nb') h = `<div class="pan saisie">${o.av ? `<span>${M(o.av)}</span>` : ''}<span class="case ici" data-ou="0"></span>${o.ap ? `<span>${M(o.ap)}</span>` : ''}</div>${pave(o)}`;
    if (o.t === 'tr') { let k = 0; h = `<div class="pan saisie trous${/\^\{□/.test(o.m) ? ' puiss' : ''}"><span>${M(o.m).replace(/□|±/g, c => `<button class="case${c === '±' ? ' signe' : ''}" data-ou="${k++}" aria-label="${c === '±' ? 'Signe' : 'Nombre'}, case ${k} sur ${o.r.length}"></button>`)}</span></div>${pave(o)}`; }
    if (o.t === 'sol') h = `<div class="pan saisie sols"><div class="combien" role="group" aria-label="${o.lab ? 'Combien de valeurs interdites ?' : 'Combien de solutions ?'}">${['Aucune', 'Une', 'Deux', 'Trois'].slice(0, o.mx + 1).map((t, k) => `<button class="pan" data-nb="${k}" aria-pressed="false">${t}</button>`).join('')}</div><div class="lig"></div></div>${pave(o)}`;
    if (o.t === 'tab') h = '<div class="pan tableau"></div>'; if (o.t === 'zone') h = '<div class="pan ligne"></div>';
    if (['bal', 'ine'].includes(o.t)) h = `<div class="pan cahier"><div class="lignes" aria-live="polite"></div><button class="pan annule" data-annule aria-label="Annuler le dernier geste">${imgIcone('retour')}</button></div><div class="pan gestes"><p></p><div></div></div>`;
    if (o.t === 'equa') h = `<div class="pan bande" aria-live="polite"><span></span></div><div class="tuiles${lm > 7 ? ' larges' : ''}">${ch.map((x, k) => `<button class="pan" data-u="${k}">${M('`' + x.t + '`')}</button>`).join('')}</div><div class="pave signes">${['+', '−', '='].map(k => `<button class="pan" data-u="${k}" aria-label="${{ '+': 'Plus', '−': 'Moins', '=': 'Égale' }[k]}">${k}</button>`).join('')}<button class="pan" data-u="eff" aria-label="Effacer">${imgIcone('efface')}</button></div>`;
    if (o.t === 'fr') h = `<div class="pan saisie"><span class="vert"><button class="case ici" data-ou="0" aria-label="En haut"></button><i class="barre"></i><button class="case" data-ou="1" aria-label="En bas"></button></span></div>${pave(o)}`;
    if (o.t === 'vec') h = '';
    bas.innerHTML = h + barre(A.bt); if (o.t === 'tr') { const b = $('.trous', bas); for (const c of ['serre', 'mini']) if ($('span', b).scrollWidth > b.clientWidth - 14) b.classList.add(c); } if (SPECIAL.includes(o.t)) maj(); place(); maj();
    if (E.tirs === 0 && i === 0 && !A.pl) setTimeout(() => { if (ecran && ecran.s === s && q && !q.attente) bulle('Touche la bonne réponse dans le but, puis « Tirer ».', 4800); }, 500);
    else if (E.tirs > 0 && !E.montre.includes('aide:geste') && !window.__calme) setTimeout(() => { if (!ecran || ecran.s !== s || !q || q.attente || E.montre.includes('aide:geste')) return; E.montre.push('aide:geste'); garde(); bulle('Pendant l’action, touche l’écran quand les deux cercles se rejoignent, et tu gagnes une pièce de plus. C’est ta réponse qui décide si l’action est réussie.', 6500); }, 700);
    else if (o.t === 'tr' && o.r.length > 1 && !E.montre.includes(q.sg.includes(true) ? 'aide:signe' : 'aide:trous') && !window.__calme) setTimeout(() => { // la première réponse à plusieurs cases, puis la première avec des signes
      const cle = q && q.sg.includes(true) ? 'aide:signe' : 'aide:trous'; if (!ecran || ecran.s !== s || !q || q.attente || q.o !== o || E.montre.includes(cle)) return; E.montre.push(cle); garde(); bulle(cle === 'aide:signe' ? 'Les petites cases, ce sont les signes : touche + ou −. Les grandes, ce sont les nombres.' : 'Remplis la case jaune, puis touche la flèche pour passer à la suivante.', 6500);
      $('#bulle').style.bottom = boite.getBoundingClientRect().bottom - $('.saisie', bas).getBoundingClientRect().top + 8 + 'px'; // juste au-dessus des cases
    }, 700);
    else if (AIDES[o.t] && !E.montre.includes('aide:' + o.t) && !window.__calme) setTimeout(() => { if (!ecran || ecran.s !== s || !q || q.attente || q.o !== o || E.montre.includes('aide:' + o.t)) return; E.montre.push('aide:' + o.t); garde(); bulle(AIDES[o.t], 7000); $('#bulle').style.bottom = boite.getBoundingClientRect().bottom - bas.getBoundingClientRect().top + 8 + 'px'; }, 700);
  }

  /* ---- choisir, taper, demander un indice ---- */
  const TAPE = ['nb', 'fr', 'int', 'tr', 'sol'];
  const nombre = t => /^−?\d+(,\d+)?$/.test(t) || t.includes('∞');
  const pret = () => { const o = q.o; return o.t === 'sol' ? q.nb !== null && q.txt.slice(0, q.nb).every(nombre) : ['bal', 'ine'].includes(o.t) ? estIsole(q.E.slice(0, 4)) || q.H.length >= o.n : o.t === 'tab' ? q.W.every((l, j) => l.every((v, k) => v || (k % 2 && j < o.T.L.length))) : o.t === 'zone' ? q.S.Z.some(v => v) || q.S.P.some(v => v) : o.t === 'equa' ? !!litTuiles(q.T) : o.t === 'nb' ? nombre(q.txt[0]) : o.t === 'tr' ? q.txt.every((t, k) => q.sg[k] ? t : nombre(t)) : o.t === 'int' ? q.txt.every(nombre) && q.cro.every(x => x !== null) : o.t === 'fr' ? !!(q.txt[0] && +q.txt[1]) : o.t === 'puces' ? q.rep.length > 0 : o.t === 'ordre' ? q.rep.length === o.n : o.t === 'vec' ? !!(P && P.v) : q.rep !== null; };
  const maj = () => {
    const o = q.o; if (o.t === 'puces') $$('.puces button', bas).forEach((b, k) => { const v = q.rep.includes(k); b.classList.toggle('vise', v); b.setAttribute('aria-pressed', v); });
    else if (o.t === 'ordre') $$('.liste button', bas).forEach((b, k) => { const v = q.rep.indexOf(k); b.classList.toggle('vise', v >= 0); $('em', b).textContent = v >= 0 ? v + 1 : ''; });
    else if (o.t === 'fam') $$('.fam button', bas).forEach((b, k) => { b.classList.toggle('vise', k === q.rep); b.setAttribute('aria-pressed', k === q.rep); });
    else if (o.t === 'sol') {
      $$('[data-nb]', bas).forEach((b, k) => { b.classList.toggle('vise', k === q.nb); b.setAttribute('aria-pressed', k === q.nb); });
      const L = $('.sols .lig', bas), eg = o.lab ? '≠' : '=', n = q.nb || 0; L.className = 'lig' + (n > 2 ? ' trois' : '');
      L.innerHTML = n ? Array.from({ length: n }, (_, k) => `${k && n > 2 ? `<b>${k === n - 1 ? (o.lab ? 'et' : 'ou') : ';'}</b>` : k ? `<b>${o.lab ? 'et' : 'ou'}</b>` : ''}<span>${k && n > 2 ? '' : `<i>${o.nx || 'x'} ${eg}</i>`}<button class="case${q.ou === k ? ' ici' : ''}" data-ou="${k}" aria-label="Nombre ${k + 1}">${q.txt[k]}</button></span>`).join('') : `<em>${q.nb === null ? (o.lab ? 'Combien de nombres sont interdits ?' : 'Combien de nombres marchent ?') : o.lab ? 'Aucun nombre n’est interdit.' : 'Aucun nombre ne marche.'}</em>`;
      $$('.pave button', bas).forEach(b => { b.disabled = q.nb === 0 || (q.nb === 1 && b.dataset.k === 'bas'); });
    }
    else if (o.t === 'bal' || o.t === 'ine') {
      const I_ = o.t === 'ine', ecrit = e => M('`' + `${lin(e[0], e[1])} ${I_ ? e[4] : '='} ${lin(e[2], e[3])}` + '`'), fini = estIsole(q.E.slice(0, 4)), n = o.n - q.H.length;
      $('.lignes', bas).innerHTML = [...q.H.map(([e, g]) => `<p><span>${ecrit(e)}</span><i>${margeGeste(g)}${g[2] ? '<u>⇄</u>' : ''}</i></p>`), `<p class="ici${fini ? ' fini' : ''}"><span>${ecrit(q.E)}</span></p>`].join(''); $('.annule', bas).hidden = !q.annule || !q.H.length;
      $('.gestes>p', bas).textContent = fini ? 'x est tout seul !' : n ? `${q.H.length ? 'Encore' : 'Tu as'} ${pluriel(n, 'geste', 'gestes')}, des deux côtés :` : 'Plus aucun geste';
      q.G = fini || !n ? [] : I_ ? proposeGestesI(q.E) : proposeGestes(q.E); $('.gestes>div', bas).innerHTML = q.G.length ? q.G.map((g, k) => `<button class="pan" data-g="${k}">${I_ ? ditGesteI(g) : ditGeste(g)}</button>`).join('') : `<em>${fini ? 'Relis tes lignes, puis tire.' : q.annule ? 'x n’est pas tout seul. Tu peux annuler ton dernier geste, une seule fois.' : 'x n’est pas tout seul, et tu as déjà annulé un geste.'}</em>`; $('.gestes>div', bas).classList.toggle('mot', !q.G.length); { const l = $('.lignes', bas); l.scrollTop = l.scrollHeight; }
      const v = $('.droite', geant); if (v && !I_ && q.H.length !== q.vu) { q.vu = q.H.length; v.replaceWith(droite({ k: 'balance', g: q.E.slice(0, 2), d: q.E.slice(2) }, $('.d', geant), ENCRES[base])); tientDessin(); }
    }
    else if (o.t === 'tab') $('.tableau', bas).innerHTML = tableauH(o, q.W, o.vide);
    else if (o.t === 'zone') $('.ligne', bas).innerHTML = `${droiteH(o, q.S, 1)}<p class="ens">${pret() ? M('`' + ecritZ(o.z, q.S) + '`') : '<em>Touche les zones et les nombres qui conviennent.</em>'}</p>`;
    else if (o.t === 'equa') {
      const b = $('.bande', bas), c = $('span', b); b.classList.remove('serre', 'mini', 'deux'); c.innerHTML = q.T.length ? q.T.map(u => typeof u === 'string' ? `<b>${u}</b>` : M('`' + u.t + '`')).join(' ') : '<em>Touche les morceaux, dans l’ordre.</em>'; if (q.T.length) c.innerHTML += '<i class="curseur"></i>';
      for (const k of ['serre', 'mini', 'deux']) if (c.scrollWidth > b.clientWidth - 18) b.classList.add(k);
    }
    else if (TAPE.includes(o.t)) {
      $$('.case:not(.cro)', bas).forEach((b, k) => { b.textContent = q.txt[k] || (q.sg[k] ? '?' : ''); b.classList.toggle('ici', q.ou === k); if (q.sg[k]) b.classList.toggle('vide', !q.txt[k]); });
      $$('.cro', bas).forEach((b, k) => { const f = q.cro[k]; b.textContent = f === null ? '?' : (k ? !f : f) ? '[' : ']'; b.classList.toggle('vide', f === null); b.setAttribute('aria-label', `Crochet de ${k ? 'droite' : 'gauche'} : ${f === null ? 'à choisir' : f ? 'borne comprise' : 'borne exclue'}`); });
      const ap = $('.apercu', bas); if (ap) { const L = q.txt.map(t => nombre(t) ? lis(t) : null), c = poseToile(peintApercu([L[0], L[1], q.cro[0], q.cro[1]], Math.floor(ap.clientWidth / PX()), '#1a2233')); ap.textContent = ''; ap.append(c); }
    }
    else [...$$('button', cibles), ...$$('.liste button', bas)].forEach((b, k) => b.classList.toggle('vise', k === q.rep));
    $('[data-tir]', bas).disabled = !pret();
  };
  const secoue = c => { c.classList.remove('oubli'); void c.offsetWidth; c.classList.add('oubli'); Son.joue('non'); };
  /** combien de solutions : 0, 1, 2 ou 3 */
  const compte = k => { if (!q || q.attente) return; q.nb = k; q.txt = q.txt.map((t, i) => i < k ? t : ''); q.ou = Math.max(0, q.txt.findIndex((t, i) => i < k && !t)); Son.joue('tic'); maj(); };
  /** un geste de balance, fait des deux côtés */
  const geste = k => { if (!q || q.attente || !q.G || !q.G[k]) return; const g = q.G[k]; q.H = [...q.H, [q.E, g]]; q.E = q.o.t === 'ine' ? faitGesteI(q.E, g) : faitGeste(q.E, g); Son.joue(g[2] ? 'crochet' : estIsole(q.E.slice(0, 4)) ? 'ok' : 'tic', .7); maj(); };
  /** une case du tableau de signes : plus, moins, plus… ; sous un nombre : zéro, double barre, zéro… */
  const caseT = t => { if (!q || q.attente) return; const [j, i] = t.split('.').map(Number), v = q.W[j][i]; q.W[j][i] = i % 2 ? (v === '0' ? (q.o.T.op === '/' ? '‖' : '') : '0') : v === '+' ? '−' : '+'; Son.joue('tic'); maj(); const b = $(`[data-w="${t}"]`, bas); if (b) b.focus({ preventScroll: true }); };
  /** une zone ou un nombre de la droite */
  const peinsZ = (k, i) => { if (!q || q.attente) return; q.S[k][i] = 1 - q.S[k][i]; Son.joue('tic'); maj(); };
  /** une tuile ou un signe de plus dans l'équation */
  const tuile = k => {
    if (!q || q.attente) return; const T = q.T, d = T[T.length - 1], signe = typeof d === 'string', op = ['+', '−', '='].includes(k);
    if (k === 'eff') { if (!T.length) return; T.pop(); } else if (op) { if (k === '=' && T.some((u, i) => u === '=' && i < T.length - (signe ? 1 : 0))) return secoue($('.bande', bas)); if ((!T.length || (signe && (d === '=' || T.length < 2 || T[T.length - 2] === '=')))) { if (k === '−' && d !== '−') T.push(k); else return secoue($('.bande', bas)); } else if (signe) T[T.length - 1] = k; else T.push(k); }
    else { if (T.length && !signe) return secoue($('.signes', bas)); if (T.length > 10) return secoue($('.bande', bas)); T.push(q.ch[+k]); }
    Son.joue('tic'); maj();
  };
  const touche = k => {
    if (!q || q.attente || !TAPE.includes(q.o.t)) return; const o = q.o, vir = o.vir || o.t === 'int';
    if (o.t === 'sol') { if (q.nb === null) return secoue($('.combien', bas)); if (!q.nb) return; }
    if (q.sg.includes(true)) { // des signes à choisir : + ou − remplit la case de signe la plus proche, puis on passe au nombre
      if (k === '+' || k === '−') { let j = q.ou; if (!q.sg[j]) j += /\d/.test(q.txt[j]) && q.sg[j + 1] ? 1 : q.sg[j - 1] ? -1 : 0; if (q.sg[j]) { q.txt[j] = k; q.ou = j + 1; Son.joue('tic'); return maj(); } if (k === '+') return; } // sinon : le moins d'un nombre négatif
      if (q.sg[q.ou] && /\d/.test(k)) { if (!q.txt[q.ou]) return secoue($$('.case', bas)[q.ou]); q.ou++; }
    }
    let t = q.txt[q.ou]; const inf = t.includes('∞'), sg = t.startsWith('−') ? '−' : '', n = t.replace(/[−+]/, '');
    if (k === 'bas') { q.ou = (q.ou + 1) % (o.t === 'sol' ? q.nb : q.txt.length); Son.joue('tic'); return maj(); }
    if (k === 'eff') { if (!t && q.ou) q.ou--; else t = inf ? '' : t.slice(0, -1); }
    else if (k === '−') t = inf ? (sg ? '+∞' : '−∞') : sg ? n : '−' + n;
    else if (k === '∞') t = q.ou ? '+∞' : '−∞';
    else if (k === ',') { if (!vir || inf || n.includes(',')) return; t = sg + (n || '0') + ','; }
    else { if (inf) t = ''; if ((inf ? '' : n).length < (vir ? 7 : o.lg || (o.t === 'nb' ? 5 : 4))) t = (inf ? '' : sg + (n === '0' ? '' : n)) + k; }
    q.txt[q.ou] = t; Son.joue('tic'); maj();
  };
  const tourne = (i, v) => { if (!q || q.attente) return; const f = q.cro[i]; q.cro[i] = v !== undefined ? v : f === null ? 1 : 1 - f; q.ou = i; Son.joue('tic'); maj(); };
  const vise = k => { if (!q || q.attente) return; const o = q.o; if (o.t === 'puces') q.rep = q.rep.includes(k) ? q.rep.filter(x => x !== k) : [...q.rep, k]; else if (o.t === 'ordre') { if (q.rep.includes(k)) q.rep = q.rep.slice(0, q.rep.indexOf(k)); else if (q.rep.length < o.n) q.rep = [...q.rep, k]; } else q.rep = k; Son.joue('tic'); maj(); };
  const souffle = (t, cl = '') => { $$('.souffle', bas).forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'pan souffle ' + cl; d.innerHTML = t; bas.prepend(d); if (!$('.cibles button', s) && bas.offsetTop < geant.offsetTop + geant.offsetHeight + 4) { d.classList.add('dessus'); $('.rang', bas).append(d); } d.addEventListener('click', () => { d.remove(); Son.joue('touche'); }); };
  s.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if ('stop' in b.dataset) return quitte(); if (!q || q.attente) return;
    if (b.dataset.c !== undefined) return vise(+b.dataset.c); if (b.dataset.k) return touche(b.dataset.k);
    if (b.dataset.cro !== undefined) return tourne(+b.dataset.cro); if (b.dataset.nb !== undefined) return compte(+b.dataset.nb); if (b.dataset.g !== undefined) return geste(+b.dataset.g); if (b.dataset.w) return caseT(b.dataset.w); if (b.dataset.z !== undefined) return peinsZ('Z', +b.dataset.z); if (b.dataset.p !== undefined) return peinsZ('P', +b.dataset.p); if (b.dataset.u !== undefined) return tuile(b.dataset.u);
    if ('annule' in b.dataset) { if (!q.annule || !q.H.length) return; q.E = q.H[q.H.length - 1][0]; q.H = q.H.slice(0, -1); q.annule = 0; Son.joue('papier'); return maj(); }
    if (b.dataset.ou !== undefined && q.o.t === 'sol') { if (q.nb === null) return secoue($('.combien', bas)); q.ou = +b.dataset.ou; Son.joue('tic'); return maj(); }
    if (b.dataset.ou !== undefined) { q.ou = +b.dataset.ou; if (q.sg[q.ou]) q.txt[q.ou] = q.txt[q.ou] === '+' ? '−' : '+'; Son.joue('tic'); return maj(); }
    if ('indice' in b.dataset) { Son.joue('papier'); if ($('.souffle', bas)) return $('.souffle', bas).remove(); m.indices++; return souffle(M(q.o.h)); }
    if ('tir' in b.dataset) tire();
  });
  const clavier = e => { if (!q || $('#dialogue') || $('.pardessus') || (e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) return; if (P && P.touche(e.key)) return e.preventDefault(); if (e.key === 'Enter') { const f = $('.fiche [data-suite]', s); if (f) { e.preventDefault(); f.click(); } else if (!q.attente && pret() && !(e.target && e.target.matches && e.target.matches('button:not([data-tir])'))) { e.preventDefault(); tire(); } return; } if (/^\d$/.test(e.key)) { if (TAPE.includes(q.o.t)) touche(e.key); else if (q.o.t === 'bal' || q.o.t === 'ine') geste(e.key - 1); else if (q.o.t === 'zone') { const k = e.key - 1; if (k >= 0 && k <= 2 * q.o.z.length) peinsZ(k % 2 ? 'P' : 'Z', k >> 1); } else if (q.o.t === 'equa') { if (+e.key >= 1 && +e.key <= q.ch.length) tuile(e.key - 1); } else if (+e.key >= 1 && +e.key <= q.ch.length) vise(e.key - 1); } if (e.key === 'Backspace') { if (q.o.t === 'equa') tuile('eff'); else touche('eff'); } if (q.o.t === 'equa' && ['+', '-', '='].includes(e.key)) return tuile(e.key === '-' ? '−' : e.key); if (e.key === '-' && (q.o.neg || ['int', 'sol'].includes(q.o.t) || q.sg.includes(true))) touche('−'); if (e.key === '+' && q.sg.includes(true)) touche('+'); if (e.key === ',' || e.key === '.') touche(','); if (q.o.t === 'int') { if (e.key === '[' || e.key === ']') tourne(q.ou, (e.key === '[') === !q.ou ? 1 : 0); if (e.key === ';') { q.ou = 1; maj(); } } if (((e.key === '/' || e.key === 'ArrowDown' || e.key === 'ArrowUp') && ['fr', 'tr'].includes(q.o.t)) || (e.key === 'ArrowRight' && ['tr', 'sol'].includes(q.o.t))) { e.preventDefault(); touche('bas'); } };
  document.addEventListener('keydown', clavier);

  /* ---- l'action ---- */
  const annonce = (t, cl = '') => { $$('.annonce', s).forEach(x => x.remove()); const a = document.createElement('div'); a.className = 'annonce va ' + cl + (t.length > 15 ? ' longue' : ''); a.textContent = t.replace(/ ([!?])/g, '\u00a0$1'); s.append(a); };
  async function tire() {
    const o = q.o, val = o.t === 'vec' ? P.v : o.t === 'sol' ? q.txt.slice(0, q.nb).map(lis) : o.t === 'bal' || o.t === 'ine' ? { E: q.E, H: q.H } : o.t === 'tab' ? q.W : o.t === 'zone' ? q.S : o.t === 'equa' ? litTuiles(q.T) : o.t === 'nb' ? lis(q.txt[0]) : o.t === 'int' ? [lis(q.txt[0]), lis(q.txt[1]), q.cro[0], q.cro[1]] : o.t === 'fr' ? q.txt.map(Number) : o.t === 'tr' ? q.txt.map((t, k) => q.sg[k] ? (t === '−' ? -1 : 1) : lis(t)) : q.rep, v = juge(o, q.ch, val);
    if (v.presque && !q.essai) { q.essai = 1; Son.joue('non'); vibre(40); souffle(o.t === 'tr' ? `Presque : ${M(v.presque)} Tu gardes ton action.` : 'Presque : c’est la bonne valeur, mais cette fraction se simplifie encore. Tu gardes ton action.', 'garde'); return; }
    q.attente = true; $('#bulle').className = ''; for (const x of [geant, bas, cibles]) x.classList.add('parti');
    const k = acts[i], A = ACTIONS[k], ok = v.ok, haut = () => Math.random() < .62 ? 'H' : 'B', juste = q.ch.findIndex(x => x.ok); let z, zb;
    if (o.t === 'but') { z = ZONES[q.rep]; zb = ok || A.c === 'att' ? z : ZONES[juste]; } else if (o.t === 'duel') { z = haut() + 'GD'[q.rep]; zb = ok || A.c === 'att' ? z : haut() + 'GD'[1 - q.rep]; } else { z = hasard(ZONES); zb = ok || A.c === 'att' ? z : haut() + (z[1] === 'G' ? 'D' : 'G'); }
    const S_ = P || sc; if (P) { q.v = P.v; } const fini = S_.joue(ok, { z, zb }, sonsAction(A, ok)), X = S_.X, [cri, titre] = issueAction(A, X, NOMS_GARDIEN[G]), luc = ok && A.c === 'att' && X.haut && !A.vue && ['penalty', 'coupfranc', 'frappe', 'volee', 'tete'].includes(k); q.titre = titre;
    const bien = S_.sons.bien, mal = S_.sons.mal; S_.sons.bien = () => { bien(luc); resout(true, luc ? 'Lucarne !' : cri, luc ? 'luc' : ''); }; S_.sons.mal = () => { mal(X); resout(false, cri, 'non'); };
    const resout = (bon, t, cl) => { annonce(t, cl); if (nuit && !bon && i === m.n - 1) m.encore = (m.encore || 0) + 1; else if (phase) m.serie.push(bon ? 1 : 0); else { m.res.push(bon ? 1 : 0); if (bon) { m.buts++; if (A.c === 'att') { m.nous++; m.marque.push([minute(i), A.pl || k === 'passe' ? X.copain : k === 'contre' ? (X.sg > 0 ? X.ami1 : X.ami) : nomJoueur(), 1]); } } else if (A.c === 'def') { m.eux++; m.retard = Math.max(m.retard, m.eux - m.nous); m.marque.push([minute(i), k === 'interception' ? X.adv1 : X.adv, 0]); } } tableau(); };
    q.retour = noteTir(E, q.R.id, ok); if (!phase) m.sujets.push({ no: q.R.no, ok, v: o.v, id: q.R.id }); garde();
    await fini; if (clos) return; const parfait = !!(S_.geste && S_.geste.n === 2); noteAction(E, k, ok, parfait); if (parfait) m.parfaits++; garde(); if (ok && E.serie > 0 && E.serie % 5 === 0) Son.joue('serie');
    fiche(v, ok && parfait);
  }
  function fiche(v, parfait) {
    const encore = nuit && !v.ok && i === m.n - 1, o = q.o, reste = phase ? (v.ok ? m.n + 3 - i - 1 : 0) : m.n - i - 1, sol = solution(o, q.ch, q), d = document.createElement('div'); d.className = 'fiche' + (v.ok ? ' ok' : ''); $$('.annonce', s).forEach(a => a.classList.add('haute'));
    const etapes = o.t === 'ordre' && !v.ok ? `<div class="pan rep"><small>Le bon ordre</small><ol class="num">${q.ch.filter(x => x.k).sort((a, b) => a.k - b.k).map(x => `<li>${M(x.t)}</li>`).join('')}</ol></div>` : '';
    const gains = VALEUR[niveauDe(q.R.id)] + (parfait ? 1 : 0) + (q.retour === 'battue' ? PRIME_BATTUE : 0), plus = v.ok ? `<span class="plus">+${sousPieces(gains)}</span>` : '', retour = q.retour === 'battue' ? `<p class="pan retourq">${imgIcone('flamme')}<span><b>Erreur battue !</b> Tu as réussi cette ancienne erreur trois fois. Elle est dans ton album.</span></p>` : q.retour === 'avance' ? `<p class="pan retourq">${imgIcone('suite')}<span><b>Ancienne erreur réussie.</b> Cette question reviendra dans ${ATTENTE[E.rev[q.R.id].b]} jours.</span></p>` : '',
      deuxKo = !v.ok && !phase && !m.conseil && m.res.length > 1 && !m.res[m.res.length - 1] && !m.res[m.res.length - 2], conseil = encore ? `<p class="pan conseil">${teteGege()}<span><b>Gégé :</b> ${ENCORE[(m.encore - 1) % ENCORE.length]}</span></p>` : deuxKo ? (m.conseil = 1, `<p class="pan conseil">${teteGege()}<span><b>Gégé :</b> ${hasard(CONSEILS)}</span></p>`) : '', D = o.t === 'vec' ? (v.ok && !o.dc ? null : o.dc || planCorrige(o, q.v)) : o.dc || (v.ok ? null : o.d);
    d.innerHTML = `<div class="pan"><h2>${v.ok ? (parfait ? 'Geste parfait !' : E.serie >= 3 ? `${E.serie} actions d’affilée !` : hasard(BUTS)) : q.titre}${plus}</h2><div class="corps">${v.ok ? `${retour}<p>${M(o.o)}</p>` : `${v.dit ? `<p class="pan piege">${M(v.dit)}</p>` : ''}${sol ? `<div class="pan rep${o.t === 'tab' ? ' large' : ''}"><small>La bonne réponse</small>${sol}</div>` : ''}${etapes}<ol>${o.x.filter(x => !v.dit || !v.dit.includes(x)).map(x => `<li>${M(x)}</li>`).join('')}</ol>${conseil}`}</div><div class="pied">${v.ok || !o.v ? '' : `<button class="pan btn bleu petit" data-voir>${imgIcone('joue')} Revoir à ${duree(o.v[1])}</button>`}<button class="pan btn or" data-suite>${encore ? 'Je recommence' : phase ? (reste ? 'Suite' : 'Fin du match') : reste ? 'Action suivante' : 'Coup de sifflet'}</button></div></div>`;
    s.append(typo(d)); if (D) $('.corps', d).append(droite(D, $('.corps', d), '#1a2233')); $('[data-suite]', d).addEventListener('click', e => { e.stopPropagation(); Son.joue('touche'); if (encore) { const R = derniereQuestion(E, Tq.map(x => x.R.id)) || q.R, r = tirage(); Tq[i] = { R, r, o: R.f(r) }; i--; suivante(); } else if (phase && !v.ok) { m.tab = 0; fin(); } else suivante(); }); $('[data-suite]', d).focus({ preventScroll: true }); if (!v.ok && o.v) $('[data-voir]', d).addEventListener('click', e => { e.stopPropagation(); passage(o.v, q.R.no); });
  }
  /* ---- avant, pendant et après : l'affiche, la mi-temps, les tirs au but ---- */
  /** un panneau qui attend qu'on touche son bouton */
  const panneau = (cl, html, bt) => new Promise(ok => { q = null; $$('.annonce,.fiche,.souffle', s).forEach(x => x.remove()); for (const x of [geant, bas, cibles]) x.classList.add('parti'); const d = document.createElement('div'); d.className = 'avant ' + cl; d.innerHTML = `${html}<div class="pied">${bouton(bt, 'or grand', 'data-go')}</div>`; s.append(typo(d)); const b = $('[data-go]', d); b.focus({ preventScroll: true }); b.addEventListener('click', e => { e.stopPropagation(); Son.joue('touche'); d.remove(); ok(); }); });
  async function affiche() {
    const p = panneau('affiche-m', `<div class="duel"><div><span class="mt"></span><b>${nomJoueur()}</b><small>${['ami0', 'ami1', 'ami2'].map(k => R0[k].dit).join(', ')}</small></div><i>contre</i><div><span class="mt"></span><b>${AD.nom}</b><small>${['adv0', 'adv1', 'adv2'].map(k => R0[k].dit).join(', ')}</small></div></div><div class="pan scen"><p><b>${nuit ? 'Nox mène déjà 2 à 0. Mais il n’a jamais fini un match.' : hasard(DEPART[sn.h])}</b></p><p>${m.n} questions. Tu as droit à ${pluriel(m.n - I.seuil, 'erreur', 'erreurs')}. Gardien adverse : ${NOMS_GARDIEN[G]}.</p></div><p class="mention">${nuit ? 'Pour arriver à la dernière question, il te faut sept bonnes réponses sur neuf.' : 'Match imaginaire : des joueurs de toutes les époques.'}</p>`, 'Coup d’envoi');
    const M_ = $$('.affiche-m .mt', s), v = R0.adv0; M_[0].append(poseToile(peintMaillot(J.tenue.toge ? TENUES[0].k : J.tenue, J.nom, J.num, HJ() < 620 ? 1.6 : 2))); M_[1].append(poseToile(peintMaillot(AD.k, v.nom, v.num, HJ() < 620 ? 1.6 : 2))); await p;
  }
  /** le match de nuit : avant la dernière question, Nox s'en va, et Gégé prend le but. Si on n'a pas tenu jusque-là, c'est perdu. */
  async function noxSenVa() {
    q = null; $$('.annonce,.fiche,.souffle', s).forEach(x => x.remove()); for (const x of [geant, bas, cibles]) x.classList.add('parti'); Son.ambiance(null);
    if (m.buts < I.seuil - 1) { await panneau('pause', `<div class="pan caus"><h2>Nox s’arrête</h2><p class="gros">${m.nous} à ${m.eux}</p><p>« Tu as fait trop d’erreurs pour arriver à la dernière question. Reviens quand tu seras plus fort. »</p></div>`, 'Je reviendrai'); if (!clos) fin(); return; }
    const d = document.createElement('div'); d.className = 'pardessus cine'; boite.append(d); const C = new Cinema(d, 'c'); d.fin = () => C.finit('passe'); d.redim = () => C.redim(); m.cine = d; await C.joue(); d.remove(); m.cine = null; if (clos) return; m.coupeScene = 1;
    G = 'gege'; R0.goal = GARDIENS.gege; sc.roles.goal = GARDIENS.gege; sc.cache.clear(); m.gege = 1; Son.ambiance('stade', .05); suivante();
  }
  async function miTemps() {
    Son.joue('fin', .7); const rates = m.sujets.filter(x => !x.ok), d = m.nous - m.eux, dit = d < -1 ? 'On perd, mais on peut encore gagner.' : d < 0 ? 'On n’a plus qu’un but de retard. On continue comme ça !' : d === 0 ? 'On a égalisé. Maintenant, il faut passer devant !' : 'On gagne. Il faut rester concentré jusqu’à la fin.';
    if (nuit) { await panneau('pause', `<div class="pan caus"><h2>Mi-temps</h2><p class="gros">${m.nous} à ${m.eux}</p><p>Nox te regarde : « ${rates.length ? 'Au début, moi aussi, je me trompais sur ces questions.' : 'Tu n’as fait aucune erreur. On verra si ça continue.'} »</p>${rates.length ? `<h3>Ce que Gégé te rappelle</h3><ul>${rates.slice(0, 3).map(x => `<li>${M(x.no)} <button class="pan btn bleu mini" data-rv="${m.sujets.indexOf(x)}">Revoir ${duree(x.v[1])}</button></li>`).join('')}</ul>` : '<p>Tu n’as fait aucune erreur. Gégé te sourit.</p>'}<p class="petit">Il reste 5 questions. Tu as encore droit à ${pluriel(Math.max(0, m.n - I.seuil - rates.length), 'erreur', 'erreurs')}.</p></div>`, 'On y retourne'); if (clos) return; Son.joue('sifflet', .8); return suivante(); }
    await panneau('pause', `<div class="pan caus"><h2>Mi-temps</h2><p class="gros">${m.nous} à ${m.eux}</p><p>« ${dit} »</p>${rates.length ? `<h3>Ce que le coach te rappelle</h3><ul>${rates.slice(0, 3).map(x => `<li>${M(x.no)} <button class="pan btn bleu mini" data-rv="${m.sujets.indexOf(x)}">Revoir ${duree(x.v[1])}</button></li>`).join('')}</ul>` : '<p>Tu n’as fait aucune erreur. Le coach est très content.</p>'}<p class="petit">Il reste 5 questions. Tu as encore droit à ${pluriel(Math.max(0, m.n - I.seuil - rates.length), 'erreur', 'erreurs')}.</p></div>`, 'On y retourne'); if (clos) return; Son.joue('sifflet', .8); suivante();
  }
  s.addEventListener('click', e => { const b = e.target.closest('[data-rv]'); if (b) { const x = m.sujets[b.dataset.rv]; passage(x.v, x.no, 'Revenir au vestiaire'); } });
  /** égalité au bout de la finale : trois actions d'affilée à réussir, et la coupe est à toi */
  async function tirsAuBut() {
    Son.joue('fin'); Son.ambiance('stade', .12); const Q3 = questionsTab(E, F, qs.map(x => x.id)); for (const R of Q3) { const r = tirage(); Tq.push({ R, r, o: R.f(r) }); } acts.push('penalty', 'arret', 'panenka'); if (!ACTIONS.panenka.q.split(' ').includes(Tq[m.n + 2].o.t)) acts[m.n + 2] = 'penalty';
    setTimeout(() => Son.joue('roulement', .8), 700); await panneau('pause', `<div class="pan caus"><h2>${m.nous} partout !</h2><p class="gros">Tirs au but</p><p>Pour gagner la coupe, tu dois réussir <b>trois actions de suite</b> : un tir, un arrêt, puis un autre tir. Si tu te trompes une seule fois, tu perds la finale.</p></div>`, 'Je suis prêt'); if (clos) return; phase = 'tab'; m.serie = []; i = m.n - 1; Son.joue('boum'); suivante();
  }
  async function quitte() { Son.joue('touche'); if (await dialogue('Quitter le match ?', '<p>Si tu quittes maintenant, ce match ne comptera pas. Mais le jeu garde tes réponses pour tes révisions.</p>', [['Quitter', 'nu', 1], ['Continuer', 'or', 0]])) { clos = true; va(...sortieDe(ep, c)); } }
  function fin() {
    if (F && !phase && m.buts === I.seuil - 1 && m.nous === m.eux) return tirsAuBut(); if (phase && m.tab === undefined) m.tab = 1;
    q = null; Son.joue('fin'); vibre([60, 80, 60, 80, 160]); $$('.fiche', s).forEach(x => x.remove()); const r = finMatch(E, m, avant); garde(); clos = true; setTimeout(() => nuit && r.gagne && !sceneVue(E, 'd') ? vaHistoire(['d'], 'resultat', { m, r }) : va(F ? (r.gagne ? 'sacre' : 'defaite') : 'resultat', { m, r }), window.__calme ? 200 : 750);
  }
  /** après 60 jours de flamme : on entre sur le terrain entre deux rangées de flammes */
  const entree = () => { if (E.fl.m < 60 || window.__calme) return; const W = Math.ceil(LJ() / PX()), H = Math.ceil(HJ() / PX()), c = document.createElement('canvas'), g = c.getContext('2d'), t0 = performance.now(), p = PX(); c.width = W * FIN; c.height = H * FIN; c.className = 'entree'; c.style.width = W * p + 'px'; c.style.height = H * p + 'px'; s.append(c); Son.joue('boum'); vibre([60, 40, 120]); const pas = ms => { const t = (ms - t0) / 1000; if (t > 2 || !c.isConnected) return c.remove(); requestAnimationFrame(pas); g.clearRect(0, 0, c.width, c.height); const k = Math.min(1, t * 4, (2 - t) * 2.2); jetsFlammes(g, [0, 1, 2].flatMap(i => { const y = H * (.98 - i * .13), e = W * (.44 - i * .09), on = t > i * .16 ? 1 : 0; return on ? [[W / 2 - e, y], [W / 2 + e, y]] : []; }), H * .34, t, Math.max(0, k)); }; requestAnimationFrame(pas); };
  const commence = () => { entree(); setTimeout(() => { if (!clos) Son.joue('sifflet', .8); }, 200); suivante(); };
  if ((leger && !nuit) || neuf) commence(); else { sc.situe(ACTIONS[acts[0]].pl ? 'penalty' : acts[0], { roles: R0, ami: R0.ami0.dit, ami1: R0.ami1.dit, adv: R0.adv0.dit, adv1: R0.adv1.dit, moi: nomJoueur(), gardien: COURTS[G] }); tableau(); affiche().then(() => { if (!clos) commence(); }); }
  sc.anneaux = 1;
  return { question: () => q, suivante, m, sc, acts, ferme: () => { clos = true; clearInterval(minC); if (P) P.arrete(); sc.arrete(); document.removeEventListener('keydown', clavier); $$('.pardessus').forEach(p => p.fin && p.fin()); }, redim: () => { if (m.cine) m.cine.redim(); const es = $('.pardessus.essai'); if (es) es.redim(); prepare(); if (m.gege) { sc.roles.goal = GARDIENS.gege; sc.cache.clear(); } if (q && !q.attente) place(); else if (P) P.pose(P.y0, P.y1); }, plan: () => P };
};
/** les bruits d'une action ; bien et mal arrivent quand tout se joue */
const sonsAction = (A, ok) => ({ elan: () => Son.joue('elan', .7), frappe: () => { Son.joue('frappe'); vibre(18); }, passe: () => { Son.joue('passe'); vibre(10); }, crochet: () => Son.joue('crochet'), glisse: () => Son.joue('glisse'), touche: () => { Son.joue('touche2'); vibre(40); },
  bien: luc => { if (A.c === 'def') { Son.joue(A.st === 'arr' ? 'parade' : 'contre'); vibre([30, 40, 60]); } else if (luc) { Son.joue('lucarne'); vibre([30, 40, 30, 40, 80]); } else { Son.joue('but'); vibre([30, 40, 60]); } }, mal: X => { Son.joue(A.c === 'def' ? 'encaisse' : A.perdu ? 'arret' : { arret: 'arret', poteau: 'poteau', dehors: 'dehors', mur: 'arret' }[X.issue]); vibre(60); } });

/** où l'on va en quittant un match */
const sortieDe = (ep, c) => c === 'deca' ? ['erreurs'] : c === 'defi' ? ['terrain'] : c === 'ami' ? ['bonus', ep] : c === 'nuit' ? ['histoire'] : chEntr(c) ? ['finale', chEntr(c)] : chFin(c) ? ['finale', chFin(c)] : ['episode', ep];
/** une fraction écrite [a/b], pas un intervalle */
const FRACTION = /\[[^\];]*\//;
/** la taille de la ligne en grand : d'après sa longueur (une fraction compte pour son côté le plus long), puis on réduit tant que ça dépasse */
const TAILLES_G = ['', 'fin', 'serre', 'phrase'];
const tailleG = g => { const t = String(g).replace(/\[([^\[\]\/;]+)\/([^\[\]]+)\]/g, (_, a, b) => (brut(a).length > brut(b).length ? a : b) + ' '), n = brut(t).length, mots = /[a-zà-ÿ]{3}/.test(t); return n > (mots ? 30 : 36) ? 3 : n > 22 ? 2 : n > 17 ? 1 : 0; };
const ajusteG = (el, g) => { let k = tailleG(g); do { el.className = 'gros ' + TAILLES_G[k]; } while (el.scrollWidth > el.clientWidth + 1 && ++k < 4); };

/* ---------- après le match ---------- */
/** ce qu'une clé de photo() annonce : [icône, texte] */
const NOUVEAU = k => {
  let m; if ((m = /^(\d+)([mdl])$/.exec(k))) return ['ballon', `Match ${NIV[m[2]].nom} ouvert`]; if ((m = /^(\d+)c$/.exec(k))) return ['feuille', `La copie de l’épisode ${m[1]} est ouverte`];
  if ((m = /^(\d+)va$/.exec(k))) return ['ecran', 'La salle VAR est ouverte'];
  if ((m = /^e(\d+)$/.exec(k))) { const e = EPISODES[m[1] - 1], C = CHAPITRES[e.ch - 1]; return C.eps[0] === e.n && C.n > 1 ? ['terrain', C.sai && C.no === 1 ? `La saison ${C.sai} est ouverte : ${C.titre}` : `${nomCh(C)} ouvert : ${C.titre}`] : ['joue', `Épisode ${e.n} ouvert : ${e.titre}`]; }
  if ((m = /^z(\w)$/.exec(k))) { const C = CHAPITRES[chFin(m[1]) - 1]; return m[1] === C.fin ? ['etoile', `La finale est ouverte : ${nomBoss(C, 1)} t’attend`] : ['feuille', 'La copie du chapitre est ouverte']; }
  if (k[1] === ':') { const o = objet(k), R = RAYONS[k[0]]; return o ? [R.ic, `${R.nom} : ${o.nom}`] : null; } return null;
};
/** les lignes de récompenses, communes au match et à la copie */
function recompenses(r) {
  const L = r.ouvre.filter(k => !/^\d+f$/.test(k)).map(NOUVEAU).filter(Boolean).map(([i, t]) => `<li class="pan gain">${imgIcone(i)}<span>${t}</span></li>`), T = r.trophees.map(id => { const t = TROPHEES.find(x => x.id === id); return `<li class="pan gain tro" data-tro="${id}"><span><b>${t.nom}</b><small>Nouveau trophée</small></span></li>`; }), P = r.pieces > 0 ? [`<li class="pan gain sou">${imgIcone('piece', 1.6)}<span>${pluriel(r.pieces, 'pièce')} de plus</span><em>${sousPieces(pieces(E))}</em></li>`] : [];
  return [...T, ...L, ...P].join('');
}
const poseTrophees = s => $$('[data-tro]', s).forEach(l => l.prepend(poseToile(peintTrophee(l.dataset.tro, true))));
/** le chapitre qui vient d'atteindre 100 %, ou 0 */
/** nos coéquipiers, prêts à dessiner, pour les célébrations à plusieurs */
const optsAmis = () => equipeDe(E).map(id => { const v = vedette(id); return { peau: v.peau, coiffe: v.coiffe, barbe: v.barbe, num: v.num, nom: v.dos }; });
const PLATINES = { 1: ['platine', 'or', 4, 'en or'], 2: ['platineb', 'platine', 9, 'de platine'], 3: ['platinec', 'diamant', 14, 'de diamant'], 4: ['platined', 'emeraude', 20, 'd’émeraude'], 5: ['platinee', 'rubis', 25, 'de rubis'], 6: ['platinef', 'saphir', 30, 'de saphir'] };
const platineDe = r => +(Object.keys(PLATINES).reverse().find(n => r.trophees.includes(PLATINES[n][0])) || 0);
ECRANS.resultat = (s, { m, r }) => {
  const I = infoMatch(m.ep, m.c), F = chFin(m.c), C = CHAPITRES[(F || chEntr(m.c) || (m.ep > 0 ? chDe(m.ep) : 1)) - 1], leger = LEGERS.includes(m.c) || !!chEntr(m.c), defi = r.defi, AD = EQUIPES[m.adv]; s.dataset.niv = baseDe(I.stade);
  const noteC = o => C.n <= S1.length ? o.stat[C.n - 1] : 50 + Math.floor(49 * o.pc[C.n - 1] / 100), da = noteC(r.avant), db = noteC(r.apres), sortie = sortieDe(m.ep, m.c).join(':'), manque = r.seuil - m.buts, gains = recompenses(r), nul = m.nous === m.eux;
  const titre = m.c === 'deca' ? (m.buts === m.n ? 'Parfait' : 'Bien joué') : defi && !m.dim ? (defi.parfait ? 'Sans faute' : r.gagne ? 'Défi réussi' : 'Défi terminé') : LEGERS.includes(m.c) ? (defi && defi.parfait ? 'Sans faute' : r.gagne ? 'Gagné' : 'Perdu') : leger ? (r.gagne ? 'Prêt' : 'Encore un effort') : r.gagne ? (m.buts === m.n ? 'Sans faute' : m.retard >= 2 ? 'Remontada' : 'Gagné') : nul ? 'Match nul' : 'Perdu', final = leger ? `<span>${nomJoueur()}</span><b>${m.buts}<i>sur</i>${m.n}</b><span>${m.c === 'deca' ? 'Match retour' : defi ? (m.dim ? 'Dimanche' : 'Défi') : m.c === 'ami' ? 'Amical' : m.c === 'nuit' ? 'Match de nuit' : 'Entraînement'}</span>` : `<span>${nomJoueur()}</span><b>${m.nous}<i>à</i>${m.eux}</b><span>${AD ? AD.court : COURTS[STADES[I.stade].gardien]}</span>`;
  const revient = m.sujets.some(x => !x.ok && x.v) ? 'Les questions que tu as ratées reviendront dans 3 jours.' : ''; const mot = defi ? `${defi.vite ? `Ton temps : ${duree(Math.round(m.chrono))}. Tu as mis moins de 3 minutes : tu gagnes trois pièces de plus !` : r.gagne ? `Ton temps : ${duree(Math.round(m.chrono))}. En moins de 3 minutes, tu gagnes trois pièces de plus.` : m.dim ? 'Tu pourras réessayer : il y a un match spécial tous les dimanches.' : 'Ta flamme est allumée quand même. Demain, il y aura cinq nouvelles questions.'} ${revient}` : m.c === 'nuit' ? (r.gagne ? (E.nox.j > 1 && !r.ouvre.length ? 'Tu as encore battu Nox. Cette fois, il n’a rien trouvé à dire.' : m.encore ? `Tu as réussi la dernière question au bout de ${m.encore + 1} essais. Bravo, tu n’as pas abandonné !` : 'Tu as réussi la dernière question du premier coup !') : `Il faut sept bonnes réponses sur les neuf premières pour arriver à la dernière question. ${revient}`) : m.c === 'ami' && !r.gagne ? `Il faut ${r.seuil} bonnes réponses sur ${m.n}. Revois ces passages et reviens : les questions changent à chaque match.` : LEGERS.includes(m.c) ? revient : r.gagne ? (chEntr(m.c) ? 'Tu peux rejouer la finale. Cette fois, tu es mieux préparé.' : '') : m.c === 'deca' ? '' : chEntr(m.c) ? 'Il faut deux bonnes réponses sur trois pour pouvoir rejouer la finale. Les questions changent à chaque fois.' : `${nul ? 'Un match nul ne suffit pas : il fallait gagner. ' : ''}Il te manque ${pluriel(manque, 'bonne réponse', 'bonnes réponses')}. Revois ces passages et reviens : les questions changent à chaque match.`;
  s.insertAdjacentHTML('beforeend', `<div class="verdict"><h1 class="${r.gagne || leger ? '' : 'non'}${titre.length > 11 ? ' long' : ''}">${titre}</h1><p class="pan final">${final}</p></div><div class="defile bilan">${gains ? `<ul class="gains">${gains}</ul>` : ''}${mot ? `<p class="pan mot">${mot}</p>` : ''}${leger ? '' : `<div class="pan jauge"><span>${C.titre}</span><i><u style="--a:${(da - 50) / 49 * 100}%;--b:${(db - 50) / 49 * 100}%"></u></i><b>${db}</b></div>`}<ul class="pan detail">${m.sujets.map((x, i) => `<li class="${x.ok ? 'ok' : ''}"><em>${x.ok ? '✓' : '✗'}</em><span>${x.no}</span>${x.ok || !x.v ? '' : `<button class="pan btn bleu mini" data-v="${i}">Revoir ${duree(x.v[1])}</button>`}</li>`).join('')}</ul></div><div class="bas fixe"><div class="rang">${m.c === 'deca' || defi ? bouton('Continuer', 'or grand', `data-va="${sortie}"`) : F ? bouton('Continuer', 'or grand', `data-va="${sortie}"`) : r.gagne ? (leger ? bouton(chEntr(m.c) ? 'À la finale' : 'Continuer', 'or grand', `data-va="${sortie}"`) : bouton('Rejouer', 'nu', 'data-re') + bouton('Continuer', 'or grand', `data-va="${sortie}"`)) : bouton('Plus tard', 'nu', `data-va="${sortie}"`) + bouton('Rejouer', 'or grand', 'data-re')}</div></div>`);
  poseTrophees(s); let ved;
  { // le joueur debout juste au-dessus des panneaux, à la taille de la place qui reste
    const p = PX(), W = Math.ceil(LJ() / p), H = Math.ceil(HJ() / p), y0 = $('.verdict', s).getBoundingClientRect().bottom - s.getBoundingClientRect().top, y1 = $('.bilan', s).offsetTop, libre = (y1 - y0) / p, yg = Math.round(Math.min(H * .62, Math.max(H * .3, y1 / p - 12))), st = peintStade(I.stade, W, H, yg, tenueDe(E.joueur.tenue)); s.prepend(decor(st.image(r.gagne ? 2 : 0, r.gagne ? .55 : 0)));
    const saute = r.gagne && ['salto', 'saut'].includes(E.joueur.fete), e = Math.min(2.2, Math.max(.8, (libre + 2) / (r.gagne ? (saute ? 74 : 62) : 53))), h = Math.ceil(82 * e) + 6; ved = new Vedette(W, h, e, dessinJoueur(), { y: h - 5, pose: 'decu', mode: r.gagne ? E.joueur.fete : 'repos', humeur: r.gagne ? 'content' : '', amis: optsAmis(), balle: ballonDe(E.joueur.ballon) }); const t = ved.t; t.className = 'vedette'; t.style.width = W * p + 'px'; t.style.height = h * p + 'px'; t.style.top = y1 + 3 * p - (h - 5) * p + 'px'; $('.scene', s).after(t);
  }
  Son.ambiance(ambianceDe(I.stade), r.gagne ? .3 : .12); const re = $('[data-re]', s); if (re) re.addEventListener('click', () => { Son.joue('touche'); va('match', { ep: m.ep, c: m.c }); });
  $('.detail', s).addEventListener('click', e => { const x = e.target.closest('[data-v]'); if (x) { const q = m.sujets[x.dataset.v]; passage(q.v, q.no, 'Revenir au résultat'); } }); const pl = platineDe(r); if (r.fl) flammeAVoir = r.fl;
  return { ferme: () => ved.arrete(), apres: () => { Son.joue(r.gagne ? 'gagne' : 'perd'); if (gains) setTimeout(() => Son.joue(r.trophees.length || r.ouvre.length ? 'ouvre' : 'piece', .8), 1300); s.classList.add('anime'); if (pl) setTimeout(() => va('platine', pl), 3000); } };
};

/* ---------- 100 % ---------- */
ECRANS.platine = (s, n) => {
  const N_ = PLATINES[n] ? +n : 1, [id_, te_, st_, mot_] = PLATINES[N_], p = PX(), W = Math.ceil(LJ() / p), H = Math.ceil(HJ() / p), yg = Math.round(H * .66), k = tenueDe(te_), st = peintStade(st_, W, H, yg, k), J = dessinJoueur(), e = 2.3, P = { ...POSES.joie2 }, f = figure({ ...optsJoueur(J), s: e, pose: P, tenue: k, toge: 0, humeur: 'content', haut: 92, large: 84 }), c = peintTrophee(id_, true), g2 = new Buf(c.lw, c.lh); g2.d.set(new Uint32Array(c.getContext('2d').getImageData(0, 0, c.width, c.height).data.buffer));
  const images = [2, 3].map(i => { const b = st.image(i, .7), x = Math.round(W / 2), y = yg + 40, X0 = x * b.e - g2.W, Y0 = Math.round((y + (P.mG[1] + P.mD[1]) / 2 * e - g2.h * 2 + 6) * b.e); b.colle(f.b, x - f.ox, y - f.oy); for (let j = 0; j < g2.H * 2; j++) for (let q = 0; q < g2.W * 2; q++) { const v = g2.d[(j >> 1) * g2.W + (q >> 1)]; if (v) b.f(X0 + q, Y0 + j, v); } return b.toile(); });
  s.innerHTML = `<canvas class="scene"></canvas><div class="verdict"><h1>100 %</h1><p class="pan final seul"><span>${nomCh(CHAPITRES[N_ - 1])}, terminé</span></p></div><div class="bas fixe avecnav"><p class="pan promesse">Toutes les questions, les copies et la finale : ce chapitre est à toi. ${pluriel(E.buts, 'action réussie', 'actions réussies')} en ${pluriel(E.jours.length, 'jour')}, et la tenue ${mot_} t’attend au vestiaire.</p>${bouton('Voir mes trophées', 'or grand', 'data-va="trophees"')}</div>`;
  const t = $('.scene', s), g = t.getContext('2d'), WF = W * FIN, HF = H * FIN; t.width = WF; t.height = HF; t.style.width = W * p + 'px'; t.style.height = H * p + 'px'; const pluie = Array.from({ length: 80 }, () => ({ x: Math.random() * WF, y: Math.random() * HF, v: 48 + Math.random() * 68, c: hasard(['#ffd23e', '#fffaea', '#4fb3e8', '#e0412f', '#6cc067']), f: Math.random() * 6 })); let vie = true, av = 0;
  const dessine = ms => { if (!vie) return; requestAnimationFrame(dessine); if (ms - av < 40) return; const dt = Math.min(.1, (ms - av) / 1000); av = ms; g.drawImage(images[Math.floor(ms / 130) % 2], 0, 0); for (const q of pluie) { q.y += q.v * dt; q.x += Math.sin(ms / 300 + q.f); if (q.y > HF) { q.y = -6; q.x = Math.random() * WF; } g.fillStyle = q.c; g.fillRect(q.x | 0, q.y | 0, Math.sin(ms / 110 + q.f) > 0 ? 4 : 2, 3); } }; requestAnimationFrame(dessine);
  Son.ambiance('stade', .5); return { ferme: () => { vie = false; }, redim: 1, apres: () => { Son.joue('lucarne'); setTimeout(() => Son.joue('gagne'), 500); vibre([40, 60, 40, 60, 200]); } };
};
(window.LV = window.LV || []).push(12);
