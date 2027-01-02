/* LUCARNE : Tonton Gégé, l'entraîneur ; la flamme, le défi du jour, les erreurs battues et la carte de la semaine (les écrans ; les règles sont dans jour.js) */
'use strict';

/* ---------- la flamme, dessinée ---------- */
/** s : taille, froid : éteinte, t : moment de l'animation (0 à 1) */
function peintFlamme(s, froid, t = 0) {
  const w = Math.ceil(24 * s) + 4, h = Math.ceil(26 * s) + 4, B = new Buf(w, h), cx = w / 2, by = h - 3, v = t * 6.283, C = froid ? ['#6b7486', '#8a93a3', '#aab2be', '#cdd3da'] : ['#d8352f', '#f0712d', '#ffb52e', '#fff0a8'];
  const f = (k, c, dx, ph) => { const P = [], r = (u, d) => (Math.sin(Math.pow(1 - u, 1.75) * Math.PI * .9) * 9.6 + .2) * s * k * (1 + (froid ? .06 : .11) * Math.sin(u * 9 * (d > 0 ? 1 : .8) + (d > 0 ? 0 : 1) - v + ph)), x = u => cx + dx * u + (froid ? 0 : Math.sin(v + ph + u * 3) * u * u * 1.5 * s * k); for (let i = 0; i <= 40; i++) { const u = i / 40; P.push([x(u) + r(u, 1), by - u * 23 * s * k]); } for (let i = 40; i >= 0; i--) { const u = i / 40; P.push([x(u) - r(u, -1), by - u * 23 * s * k]); } B.poly(P, c); };
  f(1, C[0], 2.4 * s, 0); f(.8, C[1], 1.6 * s, .9); f(.58, C[2], .8 * s, 1.8); f(.33, C[3], 0, 2.7); B.contour(ENCRE, 2); return B;
}
/** une flamme qui bouge, posée dans la page */
function flammeVive(s, froid = 0, cl = '') {
  const un = peintFlamme(s, froid).toile(), c = document.createElement('canvas'); c.width = un.width; c.height = un.height; c.lw = un.lw; c.lh = un.lh; const g = c.getContext('2d'); g.drawImage(un, 0, 0); if (froid || window.__calme) return poseToile(c, cl);
  const L = [un]; let i = 0, vu = 0; const m = setInterval(() => { if (!c.isConnected) { if (vu || i > 40) clearInterval(m); i++; return; } vu = 1; i = (i + 1) % 8; const f = L[i] || (L[i] = peintFlamme(s, 0, i / 8).toile()); g.clearRect(0, 0, c.width, c.height); g.drawImage(f, 0, 0); }, 110); return poseToile(c, cl);
}
/** la semaine, en sept petites flammes */
function bandeSemaine(j = jourDe()) {
  const d = document.createElement('div'); d.className = 'semaine'; semaineFlamme(E, j).forEach((x, i) => { const b = document.createElement('div'); b.className = (x.ici ? 'ici ' : '') + x.e; b.append(x.e === 'rem' ? poseToile((() => { const q = new Buf(17, 20); q.spr(ICONES.rem, PAL, 1, 7); return q; })()) : poseToile(peintFlamme(.62, x.e !== 'feu'))); b.insertAdjacentHTML('beforeend', `<b>${'LMMJVSD'[i]}</b>`); b.setAttribute('aria-label', ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'][i] + ' : ' + { feu: 'joué', rem: 'sauvé par un remplaçant', pause: 'en pause', rien: 'pas joué', futur: 'à venir' }[x.e]); d.append(b); }); return d;
}
const jf = j => j.split('-').reverse().join('/');
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const jourMois = j => `${+j.slice(8) === 1 ? '1er' : +j.slice(8)} ${MOIS[+j.slice(5, 7) - 1]}`;

/* ---------- Tonton Gégé ---------- */
const optsGege = () => { const { nom, ventre, carrure, ...G } = GARDIENS.gege; return { ...G, ventre, carrure }; };
let _tg = null;
/** sa tête, comme une icône */
function teteGege(e = 1) { if (!_tg) { const k = 1.75, f = figure({ ...optsGege(), s: k, pose: POSES.debout, humeur: 'content', large: 40, haut: 72 }), [x, y] = POSES.debout.tete, c = f.b.coupe(f.ox + x * k - 15, f.oy + y * k - 18, 30, 31).toile(); _tg = { src: c.toDataURL(), w: 30, h: 31 }; } return `<img class="ic tg" src="${_tg.src}" style="width:calc(var(--p)*${30 * e});height:calc(var(--p)*${31 * e})" alt="" draggable="false">`; }
const CONSEILS = ['tu as fait deux erreurs de suite. Ça arrive à tout le monde. Revois ce passage de la vidéo, puis reprends ton match.', 'prends ton temps. Relis la correction ligne par ligne, puis continue ton match.', 'c’est normal de se tromper quand on apprend. Revois ce passage, et demande un indice à la prochaine question.', 'pas de panique. Écris chaque étape sur une feuille : tu verras mieux où tu te trompes.'];
/** Gégé en pied, à la taille de la place qui reste au-dessus du panneau */
function poseGege(dit) { const p = PX(), place = (HJ() - dit.offsetHeight - 16) / p, k = Math.min(2.5, place / 60); if (k < .9) return; const f = figure({ ...optsGege(), s: k, pose: POSES.hanches, humeur: 'content', large: 64, haut: 76 }), y1 = Math.ceil(f.oy + 3), y0 = Math.max(0, Math.floor(f.oy - 58 * k)), l = Math.ceil(44 * k); dit.prepend(poseToile(f.b.coupe(Math.round(f.ox - l / 2), y0, l, y1 - y0), 'gg')); }
/** ce qu'il dit la première fois qu'on ouvre un écran : [ce qu'on éclaire, le texte] */
const PREMIERE = {
  var: [null, 'Bienvenue dans la salle VAR ! L’arbitre a pris une décision. À toi de prouver s’il a raison, en quatre étapes. Pour classer l’affaire, il faut en réussir au moins trois.'],
  monde: ['.saisons', 'Voici la carte du monde. Chaque île est une saison. Touche un numéro pour voir la saison, puis touche un chapitre pour y aller.'],
  episode: ['.billets', 'Regarde d’abord la vidéo. Ensuite, joue les matchs : Facile, puis Moyen, puis Difficile. Quand tu gagnes le Moyen, l’épisode suivant s’ouvre.'],
  vestiaire: ['.casier', 'Les objets qui ont un prix s’achètent avec tes pièces. Ceux qui ont un cadenas se gagnent en jouant : touche un objet, et tu sauras comment l’avoir.'],
  trophees: ['.legende', 'Touche un trophée pour savoir comment le gagner. Pour voir les coupes des finales, touche la flèche de gauche.'],
  finale: [null, 'Une finale, c’est dix questions. Au début, ton équipe perd déjà 2 à 0. Pour gagner la coupe, il te faut huit bonnes réponses.'],
  copie: [null, 'Prends une vraie feuille et un vrai stylo, comme au contrôle. Écris toutes tes étapes. Ensuite, c’est ton coach qui corrige.'],
  coach: [null, 'Cette page sert surtout à ton coach. Toi, tu y trouves tes copies, ton bilan et ta sauvegarde.'],
  erreurs: [null, 'Quand tu rates une question, elle revient trois fois : après 3 jours, puis 10 jours, puis 30 jours. Si tu la réussis les trois fois, ton erreur est battue.'],
  bonus: [null, 'Un bonus, c’est une vidéo en plus et un match amical. Tu peux y gagner des pièces et un trophée, et ça ne change pas ton pourcentage.']
};
/** Gégé montre des choses, une par une. L : [[sélecteur ou null, texte], …] ; promesse : vrai si le joueur est allé au bout (ou a passé), faux si l'écran a changé sous ses pieds */
function gegeMontre(L, s = ecran.s) {
  return new Promise(ok => {
    const d = document.createElement('div'); d.className = 'pardessus visite'; let i = 0; const fin = coupe => { d.remove(); ok(!coupe); }; d.fin = fin; boite.append(d); d.refait = s_ => { s = s_; pas(); };
    const pas = () => {
      const [sel, t] = L[i], el = sel && $(sel, s), B = boite.getBoundingClientRect(), r = el && el.getBoundingClientRect(), bas = r && (r.top + r.height / 2 - B.top) < B.height * .5; d.textContent = '';
      if (el) { const o = document.createElement('i'); o.className = 'rond'; o.style.cssText = `left:${r.left - B.left - 4}px;top:${r.top - B.top - 4}px;width:${r.width + 8}px;height:${r.height + 8}px`; d.append(o); } else d.classList.add('plein'); d.classList.toggle('plein', !el);
      const p = document.createElement('div'); p.className = 'dit ' + (el ? (bas ? 'enbas' : 'enhaut') : 'seul');
      p.insertAdjacentHTML('beforeend', `<div class="pan">${el ? teteGege() : ''}<div><b>Tonton Gégé</b><p>${t}</p></div></div><div class="rang">${i < L.length - 1 ? bouton('Passer', 'nu petit', 'data-non') + bouton('Suite', 'or', 'data-oui') : bouton('Compris !', 'or', 'data-oui')}</div>`); d.append(typo(p)); if (!el) poseGege(p);
      if (el) { const h = p.offsetHeight; if (bas) p.style.top = Math.min(B.height - h - 8, r.bottom - B.top + 14) + 'px'; else p.style.top = Math.max(8, r.top - B.top - h - 14) + 'px'; } const b = $('[data-oui]', d); b.focus({ preventScroll: true });
    };
    d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; Son.joue('touche'); if ('non' in b.dataset || i + 1 >= L.length) return fin(); i++; pas(); }); Son.joue('papier'); pas();
  });
}
/** la première fois sur un écran, Gégé l'explique */
function premiereFois() { if (!ecran || !E.joueur || !E.joueur.nom) return; const P = PREMIERE[ecran.nom], k = 'gg:' + ecran.nom; if (!P || E.montre.includes(k) || ecran.arg === 'premier' || $('.pardessus') || $('#dialogue')) return; if (ecran.nom === 'copie' && copieOk(E, String(ecran.arg))) return; gegeMontre([P]).then(vu => { if (vu && !E.montre.includes(k)) { E.montre.push(k); garde(); } }); }
/** en arrivant sur le terrain : la visite du début, ou ce qui est nouveau, ou des nouvelles de la flamme */
async function arrivee(s) {
  const ici = () => ecran && ecran.nom === 'terrain' && !enRoute; if (enRoute) return;
  if (E.montre.includes('gg:visite') && E.nouv === 8) { // il connaît la version 8 : le bug de la visite, puis l'histoire
    const L = [[null, `C’est moi, Gégé ! La dernière fois, je suis parti trop vite, à cause d’un bug. Maintenant, c’est réparé.`], ['.jour .fl', 'Voici ta flamme. Elle grandit chaque jour où tu joues un match, ou le défi du jour qui est juste à côté.'], ['.jour .gg', 'Si tu as une question, touche ma tête : je t’explique le jeu et les objets.'], ...(sceneAtteinte(E, 'p') ? [[null, 'Et maintenant, assieds-toi. Je ne t’ai jamais raconté comment tout a commencé.']] : [])];
    if (!(await gegeMontre(L, ecran.s))) return; E.nouv = 9; garde(); const S_ = scenesDues(E, E.chv >= 7 ? ORDRE2 : ORDRE); if (ici() && S_.length) vaHistoire(S_); return;
  }
  if (E.montre.includes('gg:visite') && E.nouv === 9) { // il connaît la version 9 : la saison 2 arrive
    const ouv = episodeOuvert(E, 27), L = [[null, `${nomJoueur()}, j’ai une grande nouvelle : la saison 2 commence ! Cette fois, on va faire de la géométrie.`], [null, 'Tu deviens meneur de jeu : tu traces tes passes avec le doigt, et le ballon suit ta flèche.'], ['.versmonde', ouv ? 'La saison 2 est déjà ouverte. Pour y aller, touche la carte du monde.' : 'Pour voir la saison 2, touche la carte du monde. Elle s’ouvre quand tu gagnes le match Moyen de l’épisode 26. Ton coach peut aussi te l’ouvrir plus tôt.']];
    if (!(await gegeMontre(ecran.arg === 7 || E.chv >= 7 ? L.slice(0, 2) : L, ecran.s))) return; E.nouv = 10; garde(); return;
  }
  if (E.montre.includes('gg:visite') && E.nouv === 10) { // il connaît la version 10 : la suite du chapitre, sa finale, et l'enquête
    const ouv = episodeOuvert(E, 27), L = [[null, `${nomJoueur()}, j’ai du nouveau pour la saison 2 : les épisodes 28 et 29, et une finale à Chartres, contre Michel Chasles.`], [null, `La saison 2 a maintenant sa propre histoire : une enquête. ${ouv ? 'Elle commence après ta première victoire dans cette saison.' : 'Tu la découvriras quand tu ouvriras la saison 2.'}`], ['.jour .gg', 'Tu peux aussi revoir les scènes que tu connais déjà. Touche ma tête, puis « L’histoire ».']];
    if (!(await gegeMontre(L, ecran.s))) return; E.nouv = 11; garde(); if (ici() && E.chv === 7 && scenesDues(E, ORDRE2).length) vaHistoire(scenesDues(E, ORDRE2)); return;
  }
  if (E.montre.includes('gg:visite') && E.nouv === 11) { // il connaît la version 11 : la carte du monde, puis les coordonnées
    const ouv = episodeOuvert(E, 30), L = [['.versmonde', `${nomJoueur()}, regarde ce nouveau bouton : c’est la carte du monde. Tu peux y choisir la saison et le chapitre, sans passer par tous les autres.`], [null, `La saison 2 continue, avec un nouveau chapitre : les coordonnées. ${ouv ? 'Il est déjà ouvert.' : 'Il s’ouvre quand tu gagnes le match Moyen de l’épisode 29.'} La finale se joue à La Haye, contre René Descartes.`], [null, 'Dans ce chapitre, tu places tes joueurs sur une carte. Et tu entres dans la salle VAR : c’est toi qui vérifies les décisions de l’arbitre, avec une preuve.']];
    if (!(await gegeMontre(L, ecran.s))) return; E.nouv = 12; garde(); return;
  }
  if (!E.montre.includes('gg:visite')) {
    const debut = !E.tirs && !E.ep[1].vu; if (!debut && E.nouv < 7) { await nouveautes_(); if (!ici()) return; } const n = E.fl.n, f = n > 1 ? `Tes ${n} derniers jours de suite comptent déjà.` : 'Joue un match aujourd’hui pour l’allumer.';
    const C0 = CHAPITRES[E.chv - 1]; const vu = await gegeMontre(debut ? [
      [null, `Salut ${nomJoueur()} ! Moi, c’est Tonton Gégé. Je garde le but du premier match, et je suis ton entraîneur.`], ['.noeud[data-n="0"]', 'Chaque joueur sur le terrain représente un épisode. Un épisode, c’est une vidéo, puis des matchs. À chaque bonne réponse, tu réussis une action.'],
      ['.nav', 'Tes bonnes réponses rapportent des pièces. Au vestiaire, tu peux acheter des maillots, des ballons et des célébrations.'], ['.jour .fl', 'Voici ta flamme. Elle grandit chaque jour où tu joues un match.'], ['.jour .gg', 'Si tu as besoin d’aide, touche ma tête. Maintenant, commence par l’épisode ' + C0.eps[0] + ' !']
    ] : [
      [null, `Salut ${nomJoueur()} ! Tu me reconnais ? Je suis Tonton Gégé, et à partir d’aujourd’hui, je suis ton entraîneur.`], ['.jour .fl', `Voici ta flamme. Elle grandit chaque jour où tu joues. ${f}`],
      ['.jour .def', 'Voici le défi du jour : cinq questions, en trois minutes environ. Certaines sont d’anciennes erreurs, pour que tu les corriges.'], ['.jour .gg', 'Si tu as besoin d’aide, touche ma tête. Je t’explique le jeu, et je te dis comment gagner chaque objet.'],
      ...(sceneAtteinte(E, 'p') ? [[null, 'Et maintenant, assieds-toi. Je ne t’ai jamais raconté comment tout a commencé.']] : [])
    ], ecran.s);
    if (!vu) return; E.montre.push('gg:visite'); E.nouv = 12; garde(); const S_ = scenesDues(E, E.chv >= 7 ? ORDRE2 : ORDRE); if (!debut && ici() && S_.length) vaHistoire(S_); return;
  }
  if (E.chv === 7 && episodeOuvert(E, 27) && !E.montre.includes('gg:saison2')) { if (await gegeMontre([[null, 'Bienvenue dans la saison 2 ! Ici, on fait de la géométrie. Tu vois le terrain d’en haut, et c’est toi qui fais les passes.'], ['.noeud[data-n="0"]', 'Commence par la vidéo de l’épisode 27. Ensuite, dans chaque match, tu traceras trois passes avec le doigt, et tu répondras à deux autres questions.']], ecran.s)) { E.montre.push('gg:saison2'); garde(); } return; }
  if (E.chv === 8 && episodeOuvert(E, 30) && !E.montre.includes('gg:coord')) { if (await gegeMontre([[null, 'Bienvenue dans le chapitre des coordonnées ! Maintenant, la carte a deux axes et des nombres. Tu vas placer tes joueurs exactement au bon endroit.'], ['.noeud[data-n="0"]', 'Commence par la vidéo de l’épisode 30. Après le match Moyen, la salle VAR s’ouvrira : tu y vérifieras une décision de l’arbitre.']], ecran.s)) { E.montre.push('gg:coord'); garde(); } return; }
  if (E.chv < 7 && !sceneVue(E, 'p') && sceneAtteinte(E, 'p')) return void vaHistoire(['p']); // après la première victoire
  if (E.chv >= 7 && !sceneVue(E, 'p2') && sceneAtteinte(E, 'p2')) return void vaHistoire(['p2']);
  if (nouvelleFlamme) { const b = nouvelleFlamme; nouvelleFlamme = null; if (ici()) { bulle(b, 6500); $('#bulle').style.bottom = boite.getBoundingClientRect().bottom - $('.jour', s).getBoundingClientRect().top + 8 + 'px'; } }
}
let nouvelleFlamme = null;
/** les jours passés sans jouer : un remplaçant est entré, ou la flamme a baissé */
function bilanDuJour() {
  const R = bilanFlamme(E); if (!R.rem && !R.perdu) return; garde(); const rem = R.rem ? (R.rem > 1 ? 'Deux remplaçants ont joué à ta place' : 'Un remplaçant a joué à ta place') : '';
  nouvelleFlamme = R.perdu ? `${rem ? rem + ', mais ça n’a pas suffi. ' : ''}Ta flamme est passée de ${R.avant} à ${pluriel(R.apres, 'jour')}. Ton record, ${E.fl.m}, reste à toi.` : `${rem}. Ta flamme tient bon : ${pluriel(E.fl.n, 'jour')}.`;
}

/* ---------- la bande du terrain : la flamme, le défi, Gégé ---------- */
function bandeJour(s) {
  const d = document.createElement('div'), ouv = defiOuvert(E), dispo = defiDispo(E), R = regleDuJour(E), al = flammeAllumee(E); d.className = 'jour';
  d.innerHTML = `<button class="pan fl ${al ? 'on' : ''}" aria-label="Ta flamme : ${pluriel(E.fl.n, 'jour')}${al ? '' : ', pas encore allumée aujourd’hui'}"><b>${E.fl.n}</b></button><button class="pan def ${dispo ? 'va' : ''}"><span><b>${!ouv ? 'Défi du jour' : dispo ? (R ? 'Match du dimanche' : 'Défi du jour') : 'Défi terminé'}</b><small>${!ouv ? 'Joue d’abord un match' : dispo ? (R ? R.nom : '5 questions<i>, 3 minutes</i>') : 'Le prochain, demain'}</small></span>${dispo ? '<em>▶</em>' : ouv ? '<em>✓</em>' : imgIcone('cadenas')}</button><button class="pan gg" aria-label="Tonton Gégé, ton entraîneur">${teteGege(.84)}${scenesDues(E).length || nuitAJouer(E) ? '<i class="pt"></i>' : ''}</button>`;
  $('.nav', s).before(d); $('.fl', d).prepend(al ? flammeVive(.78) : poseToile(peintFlamme(.78, 1)));
  { const t = $('.def b', d), p = $('.def small', d), i = $('i', p), trop = e => e.scrollWidth > e.clientWidth + 1; if (i && trop(p)) i.remove(); if (trop(t) && dispo && R) t.textContent = 'Dimanche'; }
  $('.fl', d).addEventListener('click', () => { Son.joue('touche'); va('flamme'); }); $('.gg', d).addEventListener('click', () => { Son.joue('touche'); menuGege(); });
  const dit = t => { bulle(t); $('#bulle').style.bottom = boite.getBoundingClientRect().bottom - d.getBoundingClientRect().top + 8 + 'px'; }; $('.def', d).addEventListener('click', () => { if (!ouv) { Son.joue('non'); return dit('Joue ton premier match Facile, et le défi du jour s’ouvre.'); } if (!dispo) { Son.joue('tic'); return dit(`C’est fait pour aujourd’hui. Demain, ${estDimanche(plusJours(jourDe(), 1)) ? 'c’est le match du dimanche' : 'cinq nouvelles questions'}.`); } Son.joue('touche'); feuilleDefi(s); });
  return d;
}
/** la feuille du défi : la semaine, la règle, et ce qu'il y a à gagner */
function feuilleDefi(s) {
  const R = regleDuJour(E), P = prochainPalier(E), d = document.createElement('div'); d.className = 'fiche defi'; const reste = P ? P[0] - E.fl.n : 0;
  d.innerHTML = `<div class="pan"><h2>${R ? 'Le match du dimanche' : 'Le défi du jour'}</h2><div class="corps"><p class="regle">${R ? `<b>${R.nom}.</b> ${R.t}` : '5 questions, 3 minutes. Le chrono ne tourne que quand tu réfléchis.'}</p>${P ? `<p class="but">${reste > 1 ? `Encore ${pluriel(reste, 'jour')}` : 'Aujourd’hui'} : <b>${P[2].toLowerCase().replace(/« (.)/g, (_, c) => '« ' + c.toUpperCase())}</b></p>` : ''}</div><div class="pied">${bouton('Plus tard', 'nu', 'data-non')}${bouton('Jouer', 'or', 'data-oui')}</div></div>`;
  $('.corps', d).prepend(bandeSemaine()); s.append(typo(d)); const fin = () => d.remove(); $('[data-non]', d).addEventListener('click', () => { Son.joue('touche'); fin(); }); $('[data-oui]', d).addEventListener('click', () => { Son.joue('touche'); va('match', { ep: 0, c: 'defi' }); }); $('[data-oui]', d).focus({ preventScroll: true });
}

/* ---------- la flamme : après un match, ou pour tout voir ---------- */
ECRANS.flamme = (s, a) => {
  if (a && a.fl) return flammeAllume(s, a); const f = E.fl, P = prochainPalier(E), al = flammeAllumee(E), nb_ = Object.keys(E.eb).length, D = dues(E).length, av = P ? Math.min(1, f.m / P[0]) : 1;
  s.append(fond('tribune', tenueDe(E.joueur.tenue))); s.insertAdjacentHTML('beforeend', `${haut('La flamme', al ? 'Elle brille pour aujourd’hui' : 'Joue un match pour l’allumer', 'terrain')}<div class="defile flamme"><section class="pan bloc grosse"><div class="qt"><span class="ff"></span><div><b>${f.n}</b><span>${f.n > 1 ? 'jours' : 'jour'} d’affilée</span><small>Record : ${f.m}</small></div></div></section><section class="pan bloc rems"><span class="rr">${Array.from({ length: REM_MAX }, (_, i) => `<i class="${i < f.r ? 'on' : ''}">${imgIcone('rem', 1.5)}</i>`).join('')}</span><p><b>${f.r ? pluriel(f.r, 'remplaçant') + ' prêt' + (f.r > 1 ? 's' : '') : 'Aucun remplaçant'}.</b> ${f.r ? 'Si tu rates un jour, il joue à ta place.' : 'Si tu rates un jour, ta flamme perd la moitié.'}${f.r < REM_MAX ? ` Le prochain dans ${pluriel(REM_TOUS - f.c, 'jour')}.` : ''}</p></section><section class="pan bloc"><h2>Ce que tu gagnes</h2><ul class="paliers">${PALIERS.map(p => { const ok = f.m >= p[0], ici = P === p; return `<li class="${ok ? 'ok' : ici ? 'ici' : ''}"><em>${p[0]}</em><span>${p[2]}${ici ? `<i><u style="width:${av * 100}%"></u></i>` : ''}</span><b>${ok ? '✓' : ici ? `${f.m}/${p[0]}` : ''}</b></li>`; }).join('')}</ul></section><section class="pan bloc"><h2>Comment ça marche</h2><ul class="puc"><li>Un match terminé ou le défi du jour : ta flamme s’allume, même avec des erreurs.</li><li>La journée finit à 4 heures du matin.</li><li>Tous les 7 jours, tu gagnes un remplaçant. Tu en gardes 2 au maximum.</li><li>Sans remplaçant, un jour raté te coûte la moitié de ta flamme. Jamais tout, et ton record reste.</li></ul></section><button class="pan decra" data-va="erreurs">${imgIcone('etoile', 1.4)}<span><b>Mes erreurs battues : ${nb_}</b><small>${D ? pluriel(D, 'match retour à jouer', 'matchs retour à jouer') : 'Aucun match retour aujourd’hui'}</small></span><em>▶</em></button><button class="pan decra" data-va="semaine">${imgIcone('feuille', 1.2)}<span><b>Ma semaine</b><small>La carte à envoyer au coach</small></span><em>▶</em></button></div>`);
  $('.ff', s).append(al ? flammeVive(1.9) : poseToile(peintFlamme(1.9, 1))); $('.grosse', s).append(bandeSemaine()); Son.ambiance('menu', .26); return { redim: 1 };
};
/** juste après le match : la flamme grandit, le nombre monte */
function flammeAllume(s, { fl, suite }) {
  const P = prochainPalier(E), D = fl.palier, o = D && D[1] ? objet(D[1]) : null, mot = D ? '' : fl.n === 1 ? 'Ta flamme est allumée. Reviens demain pour la faire grandir.' : P ? `Encore ${pluriel(P[0] - E.fl.n, 'jour')} avant : ${P[2].toLowerCase().replace(/« (.)/g, (_, c) => '« ' + c.toUpperCase())}.` : 'Plus personne ne peut t’éteindre.';
  s.append(decor((() => { const W = Math.ceil(LJ() / PX()), H = Math.ceil(HJ() / PX()), B = new Buf(W, H), g = graine(4); B.degrade(0, 0, W, H, [[0, '#1a1030'], [.5, '#3a1630'], [1, '#1c0e22']]); B.halo(W / 2, H * .34, 100, '#ff8a3c', .6, 1); for (let i = 0; i < 46; i++) B.rect(g() * W, g() * H, .5 + g(), .5 + g(), g() < .5 ? '#ffb43c' : '#e0512f'); return B; })()));
  s.insertAdjacentHTML('beforeend', `<div class="brule"><span class="ff"></span><p class="nj"><b>${fl.av}</b><span>${fl.n > 1 ? 'jours' : 'jour'} d’affilée</span></p></div><div class="bas fixe"><div class="pan sem"></div>${D ? `<p class="pan gain">${imgIcone(o ? RAYONS[D[1][0]].ic : 'etoile', 1.4)}<span><b>${D[2]}</b>${o ? 'À toi ! Il t’attend au vestiaire.' : D[0] === 60 ? 'Tu entres sur le terrain entre deux jets de flammes.' : 'Le défi du jour se joue maintenant à la Fournaise.'}</span></p>` : ''}${fl.remplacant ? `<p class="pan gain">${imgIcone('rem', 1.4)}<span><b>Un remplaçant de plus</b>Il jouera à ta place si tu rates un jour.</span></p>` : ''}${mot ? `<p class="pan mot">${mot}</p>` : ''}${bouton('Continuer', 'or grand', 'data-suite')}</div>`);
  $('.sem', s).append(bandeSemaine()); $('.ff', s).append(flammeVive(Math.max(1, Math.min(3.6, (HJ() - $('.bas', s).offsetHeight - $('.nj', s).offsetHeight - 34) / PX() / 27)))); $('[data-suite]', s).addEventListener('click', () => { Son.joue('touche'); va(...suite); }); Son.ambiance('menu', .2);
  return { apres: () => { s.classList.add('anime'); setTimeout(() => { const b = $('.nj b', s); if (!b) return; b.textContent = fl.n; b.classList.add('monte'); Son.joue(D ? 'lucarne' : 'serie'); vibre(D ? [40, 60, 40, 60, 160] : [30, 40, 60]); if (D) setTimeout(() => Son.joue('ouvre'), 500); }, window.__calme ? 0 : 520); } };
}

/* ---------- les anciennes erreurs ---------- */
const sujetDe = id => { const q = recette(id), e = /^b?\d+/.exec(id)[0]; return { no: q.no, ep: BONUS[e] ? e : +e }; };
ECRANS.erreurs = s => {
  const D = dues(E), T = plusTard(E), B = Object.keys(E.eb).filter(id => recette(id)).sort((a, b) => E.eb[a] < E.eb[b] ? 1 : -1), pts = id => `<i class="pts" aria-label="${E.rev[id].b} sur 3">${[0, 1, 2].map(i => `<u class="${i < E.rev[id].b ? 'ok' : ''}"></u>`).join('')}</i>`, li = (id, fin) => { const x = sujetDe(id); return `<li><span>${x.no}<small>${nomEp(x.ep)}</small></span>${fin}</li>`; };
  s.append(fond('tableau')); s.insertAdjacentHTML('beforeend', `${haut('Erreurs battues', pluriel(B.length, 'erreur battue', 'erreurs battues'), 'flamme')}<div class="defile erreurs"><section class="pan bloc"><h2>À rejouer maintenant</h2>${D.length ? `<ul class="errs">${D.slice(0, 8).map(q => li(q.id, pts(q.id))).join('')}</ul>${D.length > 8 ? `<p class="petit">et ${D.length - 8} de plus.</p>` : ''}${D.length >= 3 ? bouton('Jouer un match retour', 'or', 'data-retour') : '<p>Elles reviendront dans ton prochain défi du jour.</p>'}` : `<p>Rien à rejouer aujourd’hui.${T.length ? ' Les prochaines sont juste en dessous.' : ''}</p>`}</section>${T.length ? `<section class="pan bloc"><h2>Bientôt</h2><ul class="errs">${T.slice(0, 8).map(id => li(id, `${pts(id)}<em>dans ${pluriel(ecartJours(jourDe(), E.rev[id].d), 'jour')}</em>`)).join('')}</ul>${T.length > 8 ? `<p class="petit">et ${T.length - 8} de plus.</p>` : ''}</section>` : ''}<section class="pan bloc"><h2>L’album</h2>${B.length ? `<ul class="errs album">${B.slice(0, 40).map(id => li(id, `<em>${jf(E.eb[id]).slice(0, 5)}</em>${imgIcone('flamme')}`)).join('')}</ul>` : '<p>Vide pour l’instant. Une erreur y entre quand tu as réussi ses trois matchs retour : après 3, 10 et 30 jours.</p>'}</section></div>`);
  const b = $('[data-retour]', s); if (b) b.addEventListener('click', () => { Son.joue('touche'); va('match', { ep: 0, c: 'deca' }); }); Son.ambiance('menu', .26); return { redim: 1 };
};

/* ---------- la carte de la semaine : une image, dessinée ici, que le joueur envoie lui-même ---------- */
function peintSemaine(S) {
  const W = 192, H = 256, e = 3, B = new Buf(W, H), c = document.createElement('canvas'); B.degrade(0, 0, W, H, [[0, '#2b5fd9'], [.55, '#1c3a94'], [1, '#14204a']]); for (let i = 0; i < 9; i++) B.poly([[i * 44 - 60, 0], [i * 44 - 44, 0], [i * 44 - 140, H], [i * 44 - 156, H]], '#2a55c4');
  const pan = (x, y, w, h, col) => { B.rect(x - 1, y, w + 2, h, ENCRE); B.rect(x, y - 1, w, h + 2, ENCRE); B.rect(x, y, w, h, col); B.rect(x, y, w, .5, '#ffffff'); }; B.ell(46, 110, 21, 3.6, '#14204a'); const f = figureJoueur({ s: 1.32, pose: POSES.bras, humeur: 'content', large: 56, haut: 66 }); B.colle(f.b, 46 - f.ox, 109 - f.oy); const F = peintFlamme(1.5, !E.fl.n); B.colle(F, 128 - F.w / 2, 36);
  pan(8, 116, 176, 31, '#fffaea'); S.S.forEach((x, i) => { const q = x.e === 'rem' ? null : peintFlamme(.52, x.e !== 'feu'), X = 21 + i * 25; if (q) B.colle(q, X - q.w / 2, 118); else B.spr(ICONES.rem, PAL, X - 7, 122); }); pan(8, 153, 176, 62, '#fffaea'); pan(8, 221, 176, 27, '#fbdcd2');
  const t = B.toile(); c.width = t.width * e; c.height = t.height * e; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(t, 0, 0, c.width, c.height); const u = FIN * e, mot_ = (m, x, y, k, col, al = 'left', fo = '"Jersey 10"') => { g.font = `${k * u}px ${fo}, "Signes", sans-serif`; g.textAlign = al; g.textBaseline = 'alphabetic'; g.fillStyle = col; g.fillText(m.replace(/ ([:!?])/g, '\u00a0$1'), x * u, y * u); return g.measureText(m).width / u; };
  const titre = `La semaine ${deQui(nomJoueur())}`; g.font = `${20 * u}px "Jersey 10"`; const lt = g.measureText(titre).width / u; mot_(titre, 96, 21, lt > 176 ? 20 * 176 / lt : 20, '#ffd23e', 'center'); mot_(`du ${jourMois(S.du)} au ${jourMois(S.au)}`, 96, 32, 9.6, '#dfe8ff', 'center', '"Jersey 15"'); mot_(pluriel(E.fl.n, 'jour'), 128, 98, 21, '#fffaea', 'center'); mot_(`Record : ${E.fl.m}`, 128, 108, 9.6, '#dfe8ff', 'center', '"Jersey 15"');
  [...'LMMJVSD'].forEach((l, i) => mot_(l, 21 + i * 25, 143.6, 8.6, S.S[i].ici ? '#b3261e' : '#1a2233', 'center'));
  [['Jours joués', `${S.joues} sur ${S.passes}`], ['Actions réussies', `${S.o} sur ${S.t}`], ['Questions des défis réussies', S.dt ? `${S.d} sur ${S.dt}` : 'aucun défi'], ['Erreurs battues', String(S.b)]].forEach(([a, b], i) => { mot_(a, 14, 166 + i * 14, 10.6, '#1a2233', 'left', '"Jersey 15"'); mot_(b, 178, 166 + i * 14, 12.6, '#2b5fd9', 'right'); });
  mot_(S.bloque ? 'À revoir ensemble' : 'Rien ne bloque', 14, 233, 12.4, '#9c2a20'); const q = S.bloque ? `${S.bloque.no}, ${nomEp(S.bloque.ep).toLowerCase()} : ${pluriel(S.bloque.n, 'erreur')}` : 'Aucune question ratée en attente.'; g.font = `${10 * u}px "Jersey 15"`; const lq = g.measureText(q).width / u; mot_(q, 14, 243.5, lq > 164 ? 10 * 164 / lq : 10, '#1a2233', 'left', '"Jersey 15"'); return c;
}
ECRANS.semaine = s => {
  const lundi = jourSemaine(jourDe()) === 0, S0 = bilanSemaine(E, lundi ? plusJours(jourDe(), -1) : jourDe()), S = lundi && !S0.joues ? bilanSemaine(E) : S0, c = peintSemaine(S), nom = `lucarne-semaine-${S.du}.png`; let fichier = null;
  s.append(fond('tribune', tenueDe(E.joueur.tenue))); s.insertAdjacentHTML('beforeend', `${haut('Ma semaine', 'La carte pour ton coach', 'flamme')}<div class="defile carte-s"></div><div class="bas fixe">${bouton('Envoyer au coach', 'or grand', 'data-env')}</div>`); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Semaine du ${jourMois(S.du)} au ${jourMois(S.au)} : ${S.joues} jours joués, ${S.o} actions réussies sur ${S.t}`); $('.carte-s', s).append(c);
  c.toBlob(b => { if (b) fichier = new File([b], nom, { type: 'image/png' }); }, 'image/png');
  const texte = `Ma semaine sur Lucarne : ${S.joues} jours joués sur ${S.passes}, flamme à ${pluriel(E.fl.n, 'jour')}, ${S.o} actions réussies sur ${S.t}.`;
  $('[data-env]', s).addEventListener('click', async () => {
    Son.joue('touche'); if (!fichier) return bulle('La carte se prépare. Réessaie dans une seconde.');
    try { if (navigator.canShare && navigator.canShare({ files: [fichier] })) { await navigator.share({ files: [fichier], text: texte }); Son.joue('ok'); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'), u = URL.createObjectURL(fichier); a.href = u; a.download = nom; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); bulle('Image enregistrée. Envoie-la à ton coach par message.', 3600);
  }); Son.ambiance('menu', .26); return { redim: 1 };
};

/* ---------- le bouton Gégé : ses quatre aides ---------- */
const COMMENT = [
  ['Un épisode', 'Un épisode contient une vidéo, une fiche et des matchs. Quand tu as regardé la vidéo, le premier match s’ouvre. Quand tu gagnes le match Moyen, l’épisode suivant s’ouvre.'],
  ['Un match', 'Chaque question est une action. Si tu réponds juste, l’action est réussie : un but, une passe ou un arrêt. Si tu te trompes, l’action est ratée, et l’autre équipe peut marquer. Après chaque question, tu vois la correction.'],
  ['Tracer une passe', 'En saison 2, pose ton doigt sur le ballon, et fais glisser jusqu’à l’arrivée. La flèche s’accroche toute seule aux cases. Tu peux la corriger tant que tu n’as pas validé.'],
  ['Placer un joueur', 'Dans le chapitre des coordonnées, touche la carte à l’endroit que tu veux. Ton joueur s’y place, et des pointillés t’aident à lire les axes. Tu peux le bouger tant que tu n’as pas validé.'],
  ['La salle VAR', 'L’arbitre a pris une décision, et tu dois la vérifier. Il y a quatre étapes : choisir la raison, mettre la preuve dans l’ordre, trouver la ligne fausse, puis décider. Avec trois étapes réussies, l’affaire est classée.'],
  ['La carte du monde', 'Pour changer de saison ou de chapitre, touche la carte, en haut à gauche du terrain. Un chapitre gris n’est pas encore ouvert.'],
  ['Les niveaux', 'Il y a quatre niveaux : Facile, Moyen, Difficile et Légende. Le niveau Difficile ressemble à un contrôle. Le niveau Légende s’ouvre quand ton coach a validé ta copie.'],
  ['Le geste parfait', 'Pendant une action, deux cercles apparaissent. Si tu touches l’écran quand ils se rejoignent, tu gagnes une pièce de plus. Ça ne change pas le résultat de l’action.'],
  ['Les pièces', `Chaque bonne réponse en rapporte : ${VALEUR.f} en Facile, ${VALEUR.m} en Moyen, ${VALEUR.d} en Difficile, ${VALEUR.l} en Légende. Un match gagné pour la première fois donne une prime.`],
  ['L’indice', 'L’indice t’aide sans donner la réponse, et il est gratuit. Mais pour gagner certains objets, il faut jouer sans indice.'],
  ['La copie', 'Tu rédiges tes réponses sur une vraie feuille, puis ton coach les corrige. C’est le meilleur entraînement pour un contrôle.'],
  ['La finale', 'Une finale, c’est dix questions sur tout le chapitre. Au début, ton équipe perd 2 à 0. Avec huit bonnes réponses, tu gagnes la coupe. Avec sept, le match se joue aux tirs au but.'],
  ['L’histoire', 'Chaque saison raconte une histoire. Tu découvres la suite en gagnant les finales. Pour revoir une scène, touche ma tête, puis « L’histoire ».'],
  ['Les 100 %', 'Pour finir un chapitre à 100 %, il faut réussir chaque question au moins une fois, gagner tous les matchs et la finale, et faire valider toutes les copies.']
];
function menuGege() {
  const d = document.createElement('div'); d.className = 'pardessus visite plein gege'; boite.append(d); const fin = () => d.remove(); d.fin = fin;
  const accueil = () => { const O = objectif(E); d.className = 'pardessus visite plein gege'; d.innerHTML = `<div class="dit seul"><div class="pan"><div><b>Tonton Gégé, ton entraîneur</b><p>Salut ${nomJoueur()} ! Voici mon conseil pour aujourd’hui : « ${O.ti} ». Tu as une autre question ?</p></div></div><div class="quatre">${[['jouer', 'Comment jouer'], ['objets', 'Les objets'], ['flamme', 'La flamme'], ['but', 'Mon objectif'], ['histoire', 'L’histoire']].map(([k, t]) => bouton(t, 'nu', `data-g="${k}"`)).join('')}</div>${bouton('Au jeu !', 'or grand', 'data-non')}</div>`; typo(d); poseGege($('.dit', d)); };
  const page = (titre, corps) => { d.className = 'pardessus gegep'; d.innerHTML = `<header class="haut"><button class="pan carre" data-ret aria-label="Retour">${imgIcone('retour')}</button><div class="pan titre"><h1>${titre}</h1><p>par Tonton Gégé</p></div></header><div class="defile">${corps}</div><div class="bas fixe">${bouton('Au jeu !', 'or grand', 'data-non')}</div>`; d.prepend(fond('tableau')); typo(d); };
  const P = {
    jouer: () => page('Comment jouer', COMMENT.map(([t, x], i) => `<section class="pan bloc q${i ? '' : ' on'}"><button data-q="${i}" aria-expanded="${!i}">${t}<em></em></button><p>${x}</p></section>`).join('')),
    objets: () => { const L = objetsProches(E, 7); page('Les objets', `<section class="pan bloc"><p>Il y a ${COLLECTION.length} objets. Certains s’achètent avec tes pièces. Les autres se gagnent avec un exploit, jamais au hasard. Voici les plus proches de toi.</p></section>${L.map(([r, o], i) => { const v = o.va && o.va(E), n = o.prix ? o.prix - pieces(E) : 0; return `<button class="pan decra objp" data-obj="${i}">${imgIcone(RAYONS[r].ic, 1.3)}<span><b>${o.nom}</b><small>${o.prix ? (n > 0 ? `Il te manque ${pluriel(n, 'pièce')} sur ${o.prix}` : `Tu peux l’acheter : ${pluriel(o.prix, 'pièce')}`) : o.si}</small>${v && v[1] > 1 ? `<i class="bar"><u style="width:${v[0] / v[1] * 100}%"></u></i>` : ''}</span><em>${v && v[1] > 1 ? `${v[0]}/${v[1]}` : '▶'}</em></button>`; }).join('')}<section class="pan bloc"><p>Au vestiaire, touche n’importe quel objet fermé : je te dis comment l’avoir.</p></section>`); d.L = L; },
    but: () => { const O = objectif(E), S = sujetsARevoir(E, 3); page('Mon objectif', `<section class="pan bloc obj"><h2>${O.ti}</h2><p>${O.t}</p>${bouton(O.bt, 'or', 'data-but')}</section>${S.length ? `<section class="pan bloc"><h2>Ce qui te freine</h2><ul class="errs">${S.map(x => `<li><span>${x.no}<small>${nomEp(x.ep)}, ${pluriel(x.n, 'erreur')}</small></span>${bouton('Revoir', 'bleu mini', `data-va="video:${BONUS[x.ep] ? x.ep : cleVideo(x.ep)}"`)}</li>`).join('')}</ul></section>` : ''}<section class="pan bloc"><h2>Où tu en es</h2><ul class="errs">${PRETS.filter(C => C.n === 1 || episodeOuvert(E, C.eps[0])).map(C => `<li><span>${nomCh(C)}<small>${C.titre}</small></span><em>${pourcent(E, C.n)} %</em></li>`).join('')}</ul></section>`); d.O = O; }
  };
  d.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.va) return fin(); Son.joue('touche'); if ('non' in b.dataset) return fin(); if ('ret' in b.dataset) { vue = accueil; return accueil(); }
    if (b.dataset.g) { if (['flamme', 'histoire'].includes(b.dataset.g)) { fin(); return va(b.dataset.g); } vue = P[b.dataset.g]; return vue(); }
    if (b.dataset.q) { const q = b.parentNode, on = !q.classList.contains('on'); q.classList.toggle('on', on); b.setAttribute('aria-expanded', on); return; }
    if (b.dataset.obj) { const [r] = d.L[+b.dataset.obj], C = CASIER.find(c => c.R.some(x => x[0] === r)); ongletVestiaire = C.k; rayonVestiaire[C.k] = r; fin(); return va('vestiaire'); }
    if ('but' in b.dataset) { const O = d.O; fin(); return O.va[0] === 'defi' ? va('match', { ep: 0, c: 'defi' }) : va(...O.va); }
  }); let vue = accueil; d.refait = () => vue(); accueil(); $('.btn', d).focus({ preventScroll: true });
}

/* ---------- l'espace du coach : la flamme en pause ---------- */
function blocPause() {
  const f = E.fl, j = jourDe(), p = enPause(E, j); return `<section class="pan bloc"><h2>La flamme</h2><p>${pluriel(f.n, 'jour')} d’affilée, record ${f.m}. ${p ? `En pause jusqu’au ${jf(f.pb)} compris : les jours sans jouer ne comptent pas.` : 'Vacances, maladie, semaine de contrôles ? Mets-la en pause : les jours sans jouer ne compteront pas.'}</p>${p ? bouton('Arrêter la pause', 'vert', 'data-pause="0"') : `<div class="rang">${[3, 7, 14].map(n => bouton(`${n} jours`, 'petit', `data-pause="${n}"`)).join('')}</div>`}</section>`;
}
(window.LV = window.LV || []).push(12);
