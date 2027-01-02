/* LUCARNE : le jour de jeu. La flamme, les anciennes erreurs, le défi du jour et le match du dimanche (règles seulement, aucun affichage ici) */
'use strict';

/* ---------- les jours ---------- */
const midi = j => { const [a, m, d] = j.split('-').map(Number); return Date.UTC(a, m - 1, d, 12); };
/** nombre de jours de a à b */
const ecartJours = (a, b) => Math.round((midi(b) - midi(a)) / 864e5);
/** 0 : lundi … 6 : dimanche */
const jourSemaine = j => (new Date(midi(j)).getUTCDay() + 6) % 7;
const lundiDe = j => plusJours(j, -jourSemaine(j)), estDimanche = j => jourSemaine(j) === 6;
/** un numéro de semaine qui ne fait que monter */
const numSemaine = j => Math.round(midi(lundiDe(j)) / 6048e5);

/* ---------- la flamme ----------
   n : jours d'affilée · d : dernier jour allumé · t : dernier jour déjà compté · m : record · r : remplaçants en réserve · c : jours depuis le dernier remplaçant gagné
   u : jours ratés sans remplaçant depuis la dernière fois · pa, pb : début et fin d'une pause du coach · rem : les jours joués par un remplaçant */
const flammeVide = () => ({ n: 0, d: '', t: '', m: 0, r: 1, c: 0, u: 0, pa: '', pb: '', rem: [] });
const REM_MAX = 2, REM_TOUS = 7, PAUSE_MAX = 14;
/** les récompenses, connues à l'avance : [jours, clé de l'objet ou '', nom, ce que c'est] */
const PALIERS = [[3, 'a:etincelle', 'Bandeau « Étincelle »'], [7, 'p:braise', 'Crampons « Braise »'], [14, 'b:feu', 'Ballon de feu'], [30, 't:fournaise', 'Maillot « Fournaise » et sa célébration'], [60, '', 'Entrée dans les flammes'], [100, '', 'Un stade secret']];
const prochainPalier = E => PALIERS.find(p => p[0] > E.fl.m) || null;
const enPause = (E, j) => !!(E.fl.pa && j >= E.fl.pa && j <= E.fl.pb);
/** compte les jours passés sans jouer, jusqu'à hier : un remplaçant sauve un jour ; sans remplaçant, la flamme perd la moitié (et encore la moitié à chaque semaine d'absence), jamais tout */
function bilanFlamme(E, j = jourDe()) {
  const f = E.fl, R = { rem: 0, perdu: 0, avant: f.n, apres: f.n }, hier = plusJours(j, -1); if (!f.d || !f.n || f.t >= hier) return R;
  if (ecartJours(f.t, hier) > 400) f.t = plusJours(hier, -400);
  for (let x = plusJours(f.t, 1); x <= hier; x = plusJours(x, 1)) { if (enPause(E, x)) continue; if (f.r > 0) { f.r--; f.rem.push(x); R.rem++; } else { f.u++; f.c = 0; if ((f.u - 1) % 7 === 0) { f.n = Math.max(1, Math.floor(f.n / 2)); R.perdu++; } } }
  f.rem = f.rem.slice(-30); f.t = hier; R.apres = f.n; return R;
}
/** la flamme s'allume : un match terminé, ou le défi du jour. null si elle brille déjà aujourd'hui */
function allume(E, j = jourDe()) {
  const f = E.fl, bilan = bilanFlamme(E, j); if (f.d && j <= f.d) return null; const av = f.n, m0 = f.m;
  f.n++; f.d = f.t = j; f.u = 0; f.m = Math.max(f.m, f.n); f.c++; let remplacant = 0; if (f.c >= REM_TOUS) { f.c = 0; if (f.r < REM_MAX) { f.r++; remplacant = 1; } }
  return { av, n: f.n, record: f.m > m0, remplacant, palier: PALIERS.find(p => p[0] > m0 && p[0] <= f.m) || null, bilan };
}
/** la flamme d'une partie d'avant la version 8 : ses derniers jours d'affilée comptent, et rien n'est perdu entre-temps */
function flammeDepuis(jours, j = jourDe()) {
  const f = flammeVide(), L = [...new Set(jours)].filter(x => x <= j).sort(); if (!L.length) return f; let k = 1, m = 1;
  for (let i = 1; i < L.length; i++) { k = ecartJours(L[i - 1], L[i]) === 1 ? k + 1 : 1; m = Math.max(m, k); }
  f.n = k; f.m = m; f.d = L[L.length - 1]; f.t = f.d === j ? j : plusJours(j, -1); return f;
}
const flammeAllumee = (E, j = jourDe()) => E.fl.d === j;
/** le coach met la flamme en pause, de ce jour-là jusqu'à n jours plus tard */
function pauseFlamme(E, n, j = jourDe()) { bilanFlamme(E, j); const f = E.fl; if (!n) { if (f.pa) { if (f.pb >= j) f.pb = plusJours(j, -1); if (f.pb < f.pa) f.pa = f.pb = ''; } return; } f.pa = j; f.pb = plusJours(j, Math.min(PAUSE_MAX, n) - 1); }
/** les sept jours de la semaine, du lundi au dimanche : 'feu', 'rem', 'pause', 'rien', 'futur' */
const semaineFlamme = (E, j = jourDe()) => Array.from({ length: 7 }, (_, i) => { const x = plusJours(lundiDe(j), i); return { j: x, ici: x === j, e: E.jours.includes(x) ? 'feu' : E.fl.rem.includes(x) ? 'rem' : enPause(E, x) ? 'pause' : x >= j ? 'futur' : 'rien' }; });

/* ---------- l'histoire jour par jour, pour la carte de la semaine ---------- */
const jourVide = () => ({ o: 0, t: 0, d: 0, dt: 0, b: 0, m: 0 }); // actions réussies, actions tentées, bonnes réponses au défi, questions du défi, erreurs battues, matchs
const histo = (E, j) => E.h[j] || (E.h[j] = jourVide());

/* ---------- les anciennes erreurs ---------- */
/** les questions ratées dont c'est le jour de revenir, les plus en retard d'abord */
const dues = (E, j = jourDe()) => Object.keys(E.rev).filter(id => E.rev[id].d <= j && recette(id)).sort((a, b) => E.rev[a].d < E.rev[b].d ? -1 : E.rev[a].d > E.rev[b].d ? 1 : 0).map(recette);
const plusTard = (E, j = jourDe()) => Object.keys(E.rev).filter(id => E.rev[id].d > j && recette(id)).sort((a, b) => E.rev[a].d < E.rev[b].d ? -1 : 1);

/* ---------- le calcul mental ---------- */
const K_ = (no, f) => ({ no, f });
const CALCULS = [
  K_('Multiplier par 5', r => { const n = 2 * r.i(7, 48); return { t: 'nb', g: `${n} × 5`, r: 5 * n, h: 'Multiplier par 5, c’est multiplier par 10, puis prendre la moitié.', x: [`\`${n} × 10 = ${nb(10 * n)}\``, `La moitié de ${nb(10 * n)}, c’est ${5 * n}.`], o: `La moitié de ${nb(10 * n)}.`, _: { v: [n, 5], op: '*' } }; }),
  K_('Multiplier par 25', r => { const k = r.i(3, 16), n = 4 * k; return { t: 'nb', g: `${n} × 25`, r: 100 * k, lg: 6, h: 'Quatre fois 25, ça fait 100. Coupe le nombre en paquets de 4.', x: [`\`${n} = ${k} × 4\``, `\`${k} × 100 = ${nb(100 * k)}\``], o: `${k} fois 100.`, _: { v: [n, 25], op: '*' } }; }),
  K_('Multiplier par 9', r => { const n = r.i(12, 68); return { t: 'nb', g: `${n} × 9`, r: 9 * n, h: 'Multiplie par 10, puis enlève une fois le nombre.', x: [`\`${n} × 10 = ${10 * n}\``, `\`${10 * n} − ${n} = ${9 * n}\``], o: `\`${10 * n} − ${n} = ${9 * n}\``, _: { v: [n, 9], op: '*' } }; }),
  K_('Multiplier par 11', r => { const n = r.i(13, 79); return { t: 'nb', g: `${n} × 11`, r: 11 * n, h: 'Multiplie par 10, puis ajoute une fois le nombre.', x: [`\`${n} × 10 = ${10 * n}\``, `\`${10 * n} + ${n} = ${11 * n}\``], o: `\`${10 * n} + ${n} = ${11 * n}\``, _: { v: [n, 11], op: '*' } }; }),
  K_('Couper un nombre', r => { const d = r.i(2, 7) * 10, u = r.i(2, 8), k = r.i(3, 8), n = d + u; return { t: 'nb', g: `${n} × ${k}`, r: n * k, h: `Coupe ${n} en ${d} et ${u}.`, x: [`\`${d} × ${k} = ${d * k}\``, `\`${u} × ${k} = ${u * k}\``, `\`${d * k} + ${u * k} = ${n * k}\``], o: `\`${d * k} + ${u * k} = ${n * k}\``, _: { v: [n, k], op: '*' } }; }),
  K_('Regrouper', r => { const a = r.i(2, 8) * 10 + r.i(1, 9), b = (Math.ceil(a / 100) * 100 + r.de([0, 100])) - a, c = r.i(13, 87), s = a + b + c; return { t: 'nb', q: 'Calcule, sans poser.', g: `${a} + ${c} + ${b}`, r: s, h: 'Change l’ordre : deux de ces nombres font un compte rond.', x: [`\`${a} + ${b} = ${a + b}\``, `\`${a + b} + ${c} = ${s}\``], o: `\`${a + b} + ${c} = ${s}\``, _: { v: [a, c, b], op: '+' } }; }),
  K_('Compléter à 1 000', r => { const n = r.tq(() => r.i(215, 885), v => v % 10 !== 0); return { t: 'nb', g: `1 000 − ${n}`, r: 1000 - n, h: 'Avance de dizaine en dizaine, puis de centaine en centaine.', x: [`Jusqu’à ${Math.ceil(n / 10) * 10} : ${10 - n % 10}.`, `Jusqu’à 1 000 : ${1000 - Math.ceil(n / 10) * 10}.`, `\`${10 - n % 10} + ${1000 - Math.ceil(n / 10) * 10} = ${1000 - n}\``], o: `${n} et ${1000 - n} font 1 000.`, _: { v: [1000, n], op: '-' } }; }),
  K_('Diviser', r => { const k = r.de([3, 4, 6, 7, 8, 9, 12]), q = r.i(12, 24); return { t: 'nb', g: `${k * q} ÷ ${k}`, r: q, h: `Cherche combien de fois ${k} entre dans ${k * q}. Dix fois ${k}, ça fait déjà ${10 * k}.`, x: [`\`10 × ${k} = ${10 * k}\`, et il reste ${k * q - 10 * k}.`, `\`${k * q - 10 * k} ÷ ${k} = ${q - 10}\`, donc \`10 + ${q - 10} = ${q}\`.`], o: `\`${k} × ${q} = ${k * q}\``, _: { v: [k * q, k], op: '/' } }; }),
  K_('Une fraction d’un nombre', r => { const [a, b] = r.de([[3, 4], [2, 3], [2, 5], [3, 5], [5, 6], [3, 8], [4, 5]]), k = r.i(3, 12), n = b * k; return { t: 'nb', q: 'Calcule.', g: `[${a}/${b}] de ${n}`, r: a * k, h: `Divise par ${b}, puis multiplie par ${a}.`, x: [`\`${n} ÷ ${b} = ${k}\``, `\`${k} × ${a} = ${a * k}\``], o: `\`${k} × ${a} = ${a * k}\``, err: v => v === k ? `Ça, c’est une seule part. Il en faut ${a}.` : '', _: { v: [n, a, b], op: 'f' } }; }),
  K_('Un pourcentage simple', r => { const [p, d, t] = r.de([[10, 10, 'Dix pour cent, c’est diviser par 10.'], [20, 5, 'Vingt pour cent, c’est un cinquième.'], [25, 4, 'Vingt-cinq pour cent, c’est un quart.'], [50, 2, 'Cinquante pour cent, c’est la moitié.'], [5, 20, 'Cinq pour cent, c’est la moitié de dix pour cent.']]), k = r.i(3, 14), n = d * k; return { t: 'nb', g: `${p} % de ${n}`, r: k, h: t, x: [t, `Donc ${p} % de ${n}, ça fait ${k}.`], o: t, _: { v: [n, p], op: '%' } }; }),
  K_('Les nombres négatifs', r => { const a = r.i(3, 19), b = r.i(2, 19), s = -a + b; return { t: 'nb', g: `−${a} + ${b}`, r: s, neg: 1, h: `Pars de −${a} et avance de ${b}.`, x: [s === 0 ? 'Les deux se compensent.' : `L’écart entre ${a} et ${b}, c’est ${Math.abs(s)}.`, s > 0 ? 'Le positif est le plus grand : le résultat est positif.' : s < 0 ? 'Le négatif est le plus grand : le résultat est négatif.' : 'Le résultat est 0.'], o: `\`−${a} + ${b} = ${nb(s)}\``, err: v => v === -s && s ? 'Le nombre est bon, mais pas le signe.' : v === a + b || v === -a - b ? 'Les deux nombres vont en sens contraire : on ne les additionne pas.' : '', _: { v: [-a, b], op: '+' } }; }),
  K_('Le produit de négatifs', r => { const a = -r.i(3, 9), s = r.pf(), b = s ? -r.i(3, 9) : r.i(3, 9), p = a * b; return { t: 'nb', g: `${nb(a)} × ${b < 0 ? `(${nb(b)})` : b}`, r: p, neg: 1, h: 'Le signe d’abord, le nombre ensuite.', x: [s ? 'Moins fois moins, ça fait plus.' : 'Moins fois plus, ça fait moins.', `\`${-a} × ${Math.abs(b)} = ${Math.abs(p)}\``], o: s ? 'Moins fois moins, ça fait plus.' : 'Moins fois plus, ça fait moins.', err: v => v === -p ? 'Le nombre est bon, mais pas le signe.' : '', _: { v: [a, b], op: '*' } }; }),
  K_('Les priorités', r => { const a = r.i(3, 15), b = r.i(3, 9), c = r.i(3, 9); return { t: 'nb', g: `${a} + ${b} × ${c}`, r: a + b * c, h: 'La multiplication passe avant l’addition.', x: [`\`${b} × ${c} = ${b * c}\``, `\`${a} + ${b * c} = ${a + b * c}\``], o: `D’abord \`${b} × ${c}\`, ensuite l’addition.`, err: v => v === (a + b) * c ? 'Tu as fait l’addition en premier. La multiplication passe avant.' : '', _: { v: [a, b, c], op: 'p' } }; }),
  K_('La moitié, le quart', r => { const q = r.pf(), d = q ? 4 : 2, k = r.i(7, q ? 25 : 48), n = d * k; return { t: 'nb', g: `${q ? '0,25' : '0,5'} × ${n}`, r: k, h: q ? 'Fois 0,25, c’est prendre le quart.' : 'Fois 0,5, c’est prendre la moitié.', x: [`${q ? 'Le quart' : 'La moitié'} de ${n}, c’est ${k}.`], o: `${q ? 'Le quart' : 'La moitié'} de ${n}.`, _: { v: [n, d], op: '/' } }; }),
  K_('Les carrés', r => { const n = r.de([7, 8, 9, 11, 12, 13, 14, 15, 20, 25, 30]); return { t: 'nb', g: `${n}²`, r: n * n, h: `${n}², c’est ${n} fois ${n}.`, x: [`\`${n} × ${n} = ${n * n}\``], o: `\`${n} × ${n} = ${n * n}\``, err: v => v === 2 * n ? `Ça, c’est ${n} fois 2. Le carré, c’est ${n} fois ${n}.` : '', _: { v: [n, n], op: '*' } }; }),
  K_('Les puissances', r => { const [a, n] = r.de([[2, 4], [2, 5], [2, 6], [2, 7], [3, 3], [3, 4], [5, 3], [10, 3], [10, 4]]), v = a ** n; return { t: 'nb', g: `${a}^${n}`, r: v, h: `Il y a ${n} fois le nombre ${a} dans la multiplication.`, x: [`\`${Array(n).fill(a).join(' × ')} = ${nb(v)}\``], o: `${n} facteurs, tous égaux à ${a}.`, err: x => x === a * n ? `Ça, c’est ${a} fois ${n}. Ici, on multiplie ${a} par lui-même.` : '', _: { v: [a, n], op: '^' }, ch: 3 }; }),
  K_('L’ordre de grandeur', r => { const a = r.i(2, 9), b = r.i(3, 9), A = nb((10 * a * 10 + r.de([-2, -1, 1, 2])) / 10), B = nb((b * 10 + r.de([-1, 1])) / 10), v = 10 * a * b; return { t: 'but', q: 'Sans calculer exactement, c’est environ :', g: `${A} × ${B}`, c: [{ t: nb(v), ok: 1 }, { t: nb(v * 10), e: 'C’est dix fois trop grand.' }, { t: nb(v / 10), e: 'C’est dix fois trop petit.' }, { t: nb(10 * a + b), e: 'Ça, c’est l’addition. Ici, on multiplie.' }], h: `Remplace par des nombres simples : ${10 * a} et ${b}.`, x: [`${A} est proche de ${10 * a}, et ${B} est proche de ${b}.`, `\`${10 * a} × ${b} = ${nb(v)}\``], o: `${10 * a} fois ${b}.`, _: { v: [10 * a, b], op: '*' } }; })
].map((o, i) => ({ id: 'kf' + (i + 1), cle: 'kf', no: o.no, f: r => ({ q: 'Calcule de tête.', ...o.f(r) }) }));
/** calculs déjà posés : on les fait tourner ; les puissances attendent le chapitre 3 */
function tireCalculs(E, n, r = tirage()) {
  const vus = E.cm || [], L = r.mel(CALCULS.filter(q => q.no !== 'Les puissances' || episodeOuvert(E, 9) && E.ep[9].vu)).sort((a, b) => vus.lastIndexOf(a.id) - vus.lastIndexOf(b.id)), pris = r.mel(L.slice(0, n + 2)).slice(0, n); E.cm = [...vus, ...pris.map(q => q.id)].slice(-CALCULS.length); return pris;
}

/* ---------- le défi du jour ---------- */
const DEFI = { c: 'defi', nom: 'Défi du jour', lieu: 'Le terrain du jour', tirs: 5, seuil: 3 }, CHRONO = 180;
/** les matchs du dimanche : un par semaine, toujours dans le même ordre. f : [attaques, buts de retard] */
const DIMANCHES = [
  { id: 'retard', nom: 'Menés 2 à 0', t: 'Tu commences avec deux buts de retard. Tu as droit à une seule erreur.', seuil: 4, f: [4, 2] },
  { id: 'dix', nom: 'À dix contre onze', t: 'Ton équipe a pris un carton rouge. Tu dois faire trois arrêts et marquer deux buts. Tu as droit à une seule erreur.', seuil: 4, f: [2, 0] },
  { id: 'tete', nom: 'Sans calculatrice', t: 'Cinq calculs à faire de tête. Tu as droit à une seule erreur.', seuil: 4, f: [3, 1] },
  { id: 'zero', nom: 'Zéro erreur', t: 'Cinq questions, et tu n’as droit à aucune erreur. Prends ton temps.', seuil: 5, f: [3, 2] },
  { id: 'revanche', nom: 'La revanche', t: 'Seulement des questions que tu as déjà ratées. Tu as droit à une seule erreur.', seuil: 4, f: [3, 1] }
];
const ratees = E => Object.values(Q).flat().filter(q => E.rev[q.id] || (E.q[q.id] && E.q[q.id][1] > 0));
/** la règle du dimanche, ou null les autres jours */
function regleDuJour(E, j = jourDe()) { if (!estDimanche(j)) return null; const R = DIMANCHES[((numSemaine(j) % 5) + 5) % 5]; return R.id === 'revanche' && ratees(E).length < 5 ? DIMANCHES[0] : R; }
/** l'épisode qu'il travaille en ce moment : le dernier joué */
function epActuel(E) { if (EPS.includes(E.rec) && E.ep[E.rec].f.j) return E.rec; for (let i = EPS.length - 1; i >= 0; i--) if (E.ep[EPS[i]].f.j) return EPS[i]; return 0; }
const defiOuvert = E => EPS.some(n => E.ep[n].f.j > 0);
const defiDispo = (E, j = jourDe()) => defiOuvert(E) && (!E.defi.j || E.defi.j < j);
/** ses questions du moment : au niveau où il en est dans l'épisode, du plus facile vers le plus dur */
function questionsActuelles(E, ep) { const e = E.ep[ep], N = !e.f.ok ? ['f'] : !e.m.ok ? ['f', 'm'] : !e.d.ok ? ['m', 'd'] : ['m', 'd', 'd']; return [...new Set(N)].flatMap(c => Q[ep + c]); }
/** cinq questions, toujours dans cet ordre : un calcul de tête, deux du moment, deux anciennes erreurs (ou deux questions d'avant, s'il n'a pas assez d'erreurs à rejouer) */
function questionsDefi(E, j = jourDe(), r = tirage()) {
  const R = regleDuJour(E, j), ep = epActuel(E); if (R && R.id === 'tete') return tireCalculs(E, 5, r);
  const D = dues(E, j), sauf = (L, P) => L.filter(q => !P.includes(q)), connues = Object.values(Q).flat().filter(q => niveauDe(q.id) !== 'l' && E.q[q.id] && E.q[q.id][0] > 0);
  if (R && R.id === 'revanche') { const L = [...D.slice(0, 5)]; L.push(...r.mel(sauf(ratees(E), L)).slice(0, 5 - L.length)); return r.mel(L); }
  const K = tireCalculs(E, 1, r), M_ = choisit(E, sauf(questionsActuelles(E, ep), D.slice(0, 2)), 2, r), V = D.slice(0, 2); for (const P of [connues.filter(q => parseInt(q.cle, 10) !== ep), connues, questionsActuelles(E, ep)]) V.push(...r.mel(sauf(P, [...V, ...M_])).slice(0, 2 - V.length));
  const nivs = 'fmdl'; M_.sort((a, b) => nivs.indexOf(niveauDe(a.id)) - nivs.indexOf(niveauDe(b.id))); return [...K, ...M_, ...V];
}
/** le match retour : trois anciennes erreurs d'un coup, quand il y en a au moins trois à rejouer */
const retourDispo = (E, j = jourDe()) => dues(E, j).length >= 3;
/** le stade du jour : un de ceux qu'il connaît, et il change chaque jour ; après 100 jours de flamme, c'est le stade secret */
function stadeDuJour(E, j = jourDe()) { if (E.fl.m >= 100) return STADE_SECRET; const L = PRETS.filter(C => C.eps.some(n => E.ep[n].f.j)).flatMap(C => ['f', 'm', 'd'].filter(c => C.eps.some(n => E.ep[n][c].j)).map(c => C.stades[c])); return L.length ? L[((ecartJours('2026-01-01', j) % L.length) + L.length) % L.length] : 1; }
const STADE_SECRET = 31;
/** après le défi : m.chrono en secondes de réflexion. Renvoie ce qui a été gagné en plus */
function noteDefi(E, m, gagne, j) {
  const D = E.defi, h = histo(E, j), R = { parfait: m.buts === m.n, vite: m.chrono <= CHRONO && gagne, dim: m.dim && gagne ? 1 : 0 }; D.j = j; D.n++; if (R.parfait) { D.p++; E.p += 5; } if (R.vite) E.p += 3; if (R.dim) { D.dim++; E.p += 15; } h.d += m.buts; h.dt += m.n; return R;
}

/* ---------- la semaine ---------- */
function bilanSemaine(E, j = jourDe()) {
  const S = semaineFlamme(E, j), R = { du: S[0].j, au: S[6].j, S, joues: S.filter(x => x.e === 'feu').length, passes: S.filter(x => x.j <= j).length, ...jourVide() }; for (const x of S) { const h = E.h[x.j]; if (h) for (const k in R) if (k in h) R[k] += h[k]; } R.bloque = sujetsARevoir(E, 1)[0] || null; return R;
}

/* ---------- mon objectif : ce qu'il y a de mieux à faire maintenant ----------
   renvoie { ti, t, bt, va } : un titre, une phrase, le bouton et où il mène */
function objectif(E, j = jourDe()) {
  const C = CHAPITRES[E.chv - 1].pret ? CHAPITRES[E.chv - 1] : PRETS[0], o = (ti, t, bt, ...va) => ({ ti, t, bt, va });
  if (!EPS.some(n => E.ep[n].vu || E.ep[n].f.j)) { const n = episodeOuvert(E, C.eps[0]) ? C.eps[0] : 1; return o(`Regarde l’épisode ${n}`, 'Commence par la vidéo du premier épisode. Ensuite, ton premier match s’ouvre.', `À l’épisode ${n}`, 'episode', n); }
  if (defiDispo(E, j)) return o(regleDuJour(E, j) ? 'Joue le match du dimanche' : 'Fais ton défi du jour', 'Réponds à cinq questions, et ta flamme s’allume. Ça prend environ trois minutes.', 'Y aller', 'defi');
  if (nuitAJouer(E)) return o('Joue le match de nuit', 'Le garçon masqué t’attend au club, sous le sixième projecteur.', 'Y aller', 'histoire');
  for (const X of [C, ...PRETS.filter(c => c !== C)]) { const n = X.eps.find(n => episodeOuvert(E, n) && !E.ep[n].m.ok); if (n) { const e = E.ep[n]; return !e.vu && !e.f.ok ? o(`Regarde l’épisode ${n}`, `${EPISODES[n - 1].titre} : la vidéo d’abord, les matchs ensuite.`, 'Voir l’épisode', 'episode', n) : o(`Gagne le ${e.f.ok ? 'Moyen' : 'Facile'} de l’épisode ${n}`, e.f.ok ? 'C’est lui qui ouvre la suite.' : 'Après, le Moyen s’ouvre.', 'Au match', 'episode', n); } if (finaleOuverte(E, X.n) && !E[X.fin].ok) return o('Joue la finale', `Le ${nomChDans(X)} est prêt. La coupe t’attend.`, 'À la finale', 'finale', X.n); }
  if (retourDispo(E, j)) return o('Joue un match retour', 'Trois anciennes erreurs sont prêtes à être battues.', 'Y aller', 'match', { ep: 0, c: 'deca' });
  for (const n of EPS) { const e = E.ep[n]; if (e.m.ok && !e.d.ok) return o(`Gagne le Difficile de l’épisode ${n}`, 'C’est le niveau d’un vrai contrôle.', 'Au match', 'episode', n); if (e.d.ok && !copieOk(E, n)) return o(`Rédige la copie de l’épisode ${n}`, 'Sur une vraie feuille. Ton coach la corrige, et le Légende s’ouvre.', 'Voir la copie', 'copie', String(n)); if (copieOk(E, n) && !e.l.ok) return o(`Tente le Légende de l’épisode ${n}`, 'Le plus dur du jeu. Tu as droit à une seule erreur.', 'Au match', 'episode', n); }
  for (const X of AVEC_FIN) if (E[X.fin].ok && !copieOk(E, X.cop)) return o(`Rédige la copie du ${nomChDans(X)}`, 'C’est la dernière étape du chapitre. Ton coach la corrigera.', 'Voir la copie', 'copie', X.cop);
  return o('Vise les 100 %', 'Rejoue les matchs où il reste des questions que tu n’as jamais réussies.', 'Au terrain', 'terrain');
}
/** les objets les plus proches : ceux qu'il peut déjà acheter, puis ceux dont l'exploit est bien avancé */
function objetsProches(E, n = 6) {
  const P = pieces(E), L = COLLECTION.filter(([r, o]) => !possede(E, r, o) && !cache_(E, r, o)), ach = L.filter(([, o]) => o.prix && o.prix <= P).sort((a, b) => b[1].prix - a[1].prix).slice(0, 2), exp = L.filter(([, o]) => o.ok && o.va).map(x => { const [a, b] = x[1].va(E); return [a / b, b, x]; }).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, n - 2).map(x => x[2]), eco = L.filter(([, o]) => o.prix > P).sort((a, b) => a[1].prix - b[1].prix).slice(0, 1);
  return [...ach, ...exp, ...eco].slice(0, n);
}

if (typeof module !== 'undefined') module.exports = { PALIERS, DIMANCHES, CALCULS, flammeVide, bilanFlamme, allume, flammeDepuis, pauseFlamme, semaineFlamme, dues, questionsDefi, regleDuJour, defiDispo, objectif, objetsProches, bilanSemaine, stadeDuJour };
(window.LV = window.LV || []).push(12);
