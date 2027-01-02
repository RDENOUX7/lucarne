/* LUCARNE : la partie sauvegardée et toutes les règles du jeu (aucun affichage ici) */
'use strict';

const CLE_SAUVE = 'lucarne.partie'; // ne jamais changer : c'est là que sont les parties des joueurs
/** le jour de jeu : il finit à 4 heures du matin, pas à minuit */
const jourDe = (d = new Date(Date.now() - 144e5)) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const plusJours = (j, n) => { const [a, m, d] = j.split('-').map(Number); return jourDe(new Date(a, m - 1, d + n, 12)); };

/* ---------- les chapitres prêts ---------- */
const PRETS = CHAPITRES.filter(c => c.pret), EPS = EPISODES.map(e => e.n);
/** les saisons : la première a six chapitres ; ce qui se compte « sur la saison » ne regarde qu'elle */
const saisonDe = C => C.sai || 1, S1 = PRETS.filter(C => saisonDe(C) === 1), EPS1 = EPISODES.filter(e => saisonDe(CHAPITRES[e.ch - 1]) === 1).map(e => e.n), AVEC_FIN = PRETS.filter(C => C.fin);
/** « Chapitre 3 », ou « Saison 2, chapitre 1 » */
const noCh = C => C.no || C.n, nomCh = C => `Saison ${saisonDe(C)}, chapitre ${noCh(C)}`, nomChDans = C => `chapitre ${noCh(C)} de la saison ${saisonDe(C)}`;
const epsDe = ch => (CHAPITRES[ch - 1] && CHAPITRES[ch - 1].eps) || [];
const chDe = ep => EPISODES[ep - 1].ch;
/** chapitre d'une finale ('x', 'y', 'z') ou d'une copie de chapitre ('F', 'G', 'H') ; 0 sinon */
const chFin = c => { const C = PRETS.find(k => k.fin === c || k.cop === c); return C ? C.n : 0; };
/** chapitre d'un entraînement avant revanche ('ex', 'ey', 'ez') ; 0 sinon */
const chEntr = c => /^e[a-z]$/.test(c) ? chFin(c[1]) : 0;
const CLES_COPIES = PRETS.flatMap(c => [...c.eps.map(String), ...(c.cop ? [c.cop] : [])]), FINS = AVEC_FIN.map(c => c.fin);
/** la première lettre d'un code de copie : le chiffre de l'épisode jusqu'à 9, puis une lettre ; les chapitres gardent la leur (F, G, H…) */
const LETTRES_EP = 'MNPQRSTUVWXYZABCD', LETTRES_S2 = 'ABCDEFGHJKLM'; // à partir de la saison 2 : un 2, puis la lettre de l'épisode (27 : A)
const CODES_CH = { DA: '2N', DB: '2P' }; // les contrôles de chapitre de la saison 2 : deux signes aussi
const lettreCopie = k => CODES_CH[k] ? CODES_CH[k] : +k >= 27 ? '2' + LETTRES_S2[k - 27] : +k >= 10 ? LETTRES_EP[k - 10] : String(k), copieDe = l => Object.values(CODES_CH).includes(l) ? Object.keys(CODES_CH).find(k => CODES_CH[k] === l) : l.length === 2 ? String(LETTRES_S2.indexOf(l[1]) + 27) : /\d/.test(l) || CLES_COPIES.includes(l) ? l : String(LETTRES_EP.indexOf(l) + 10);

/* ---------- la partie ---------- */
const nivVide = () => ({ j: 0, m: 0, ok: 0 }); // matchs joués, meilleur score, gagné
/** les épisodes qui ont une affaire à la salle VAR */
const aVar = n => +n >= 30;
const epVide = n => ({ vu: 0, seg: '', f: nivVide(), m: nivVide(), d: nivVide(), l: nivVide(), ...(aVar(n) ? { va: nivVide() } : {}) });
const partieVide = () => ({
  v: 12, joueur: null, ep: { ...Object.fromEntries(EPS.map(n => [n, epVide(n)])), ...Object.fromEntries(Object.keys(BONUS).map(n => [n, { vu: 0, seg: '', a: nivVide() }])) }, ...Object.fromEntries(FINS.map(c => [c, nivVide()])), copies: {}, q: {}, rev: {}, tro: {}, jours: [],
  serie: 0, serieMax: 0, buts: 0, tirs: 0, deca: { j: '', parfait: 0 }, perdu: {}, montre: [], reg: { son: 1, musique: 1 }, libre: 0, p: 0, ach: {}, chv: 1, nouv: 12,
  // depuis la version 3 : actions réussies par genre, gestes parfaits, victoires, équipes battues, équipe choisie, enjeux et bons du coach…
  st: {}, gp: 0, mg: 0, vs: 0, vsMax: 0, cs: 0, csl: 0, rem: 0, rem1: 0, ret: 0, si: 0, fsi: 0, b5: 0, tab: 0, rvf: 0, bat: {}, adv: [], act: [], eq: EQUIPE0.slice(), enjeu: {}, bons: [], entr: {}, une: {},
  // depuis la version 8 : la flamme, le défi du jour, l'histoire jour par jour, les erreurs battues, les calculs déjà posés, le dernier épisode joué
  fl: flammeVide(), defi: { j: '', n: 0, p: 0, dim: 0 }, h: {}, eb: {}, ebn: 0, cm: [], rec: 0,
  // depuis la version 9 : les scènes vues (et quand), le match de nuit
  hi: {}, nox: nivVide(),
  // depuis la version 12 : les bonnes décisions prises à la salle VAR
  vj: 0
});
const COMPTEURS = ['gp', 'mg', 'vs', 'vsMax', 'cs', 'csl', 'rem', 'rem1', 'ret', 'si', 'fsi', 'b5', 'tab', 'rvf'];
/** un texte écrit par le coach : sans balises, court */
const texteCoach = t => String(t || '').replace(/[<>&]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
const JOUEUR0 = { nom: '', num: 10, peau: 2, coiffe: { s: 'degrade', c: '#23191a' }, tenue: 'domicile', ballon: 'blanc', barbe: 'rien', chapeau: 'rien', visage: 'rien', crampons: 'kit', fete: 'saut', brassard: 'rien' };

/* ---------- les pièces ---------- */
const VALEUR = { f: 1, m: 2, d: 4, l: 6 }, PRIME = { f: 5, m: 10, d: 15, l: 25, ...Object.fromEntries(FINS.map(c => [c, 50])) }, PRIME_COPIE = 20, PRIME_CH = 40;
/** ce qu'une partie commencée avant la boutique aurait gagné */
const piecesPassees = E => Object.entries(E.q).reduce((s, [k, q]) => s + q[0] * (VALEUR[k.replace(/\d/g, '')] || 0), 0) + EPS.reduce((s, n) => s + ['f', 'm', 'd', 'l'].reduce((t, c) => t + (E.ep[n][c].ok ? PRIME[c] : 0), 0), 0) + FINS.reduce((s, c) => s + (E[c].ok ? PRIME[c] : 0), 0) + Object.entries(E.copies).reduce((s, [k, c]) => s + (c.ok ? (/\d/.test(k) ? PRIME_COPIE : PRIME_CH) : 0), 0);
const pieces = E => E.p - Object.values(E.ach).reduce((s, v) => s + v, 0);

/** le nom d'une question : 12f3, ou b1m4 pour un bonus */
const ID_Q = /^b?\d+[fmdl]\d+$/;
/** remet d'aplomb une partie relue (champs manquants, valeurs impossibles, partie d'une ancienne version) */
function repare(p) {
  const b = partieVide(); if (!p || typeof p !== 'object') return b;
  const n = (v, d = 0) => Number.isFinite(v) ? v : d, niv = o => ({ j: n(o && o.j), m: n(o && o.m), ok: o && o.ok ? 1 : 0 }), jour = j => /^\d{4}-\d\d-\d\d$/.test(j);
  for (const k of EPS) { const e = (p.ep || {})[k] || {}; b.ep[k] = { vu: e.vu ? 1 : 0, seg: typeof e.seg === 'string' ? e.seg.slice(0, 200) : '', f: niv(e.f), m: niv(e.m), d: niv(e.d), l: niv(e.l), ...(aVar(k) ? { va: niv(e.va) } : {}) }; }
  for (const k in BONUS) { const e = (p.ep || {})[k] || {}; b.ep[k] = { vu: e.vu ? 1 : 0, seg: typeof e.seg === 'string' ? e.seg.slice(0, 200) : '', a: niv(e.a) }; }
  for (const c of FINS) b[c] = niv(p[c]);
  for (const k of CLES_COPIES) { const c = (p.copies || {})[k]; if (c && typeof c.code === 'string') b.copies[k] = { code: c.code.slice(0, 5), s: n(c.s), ok: c.ok ? 1 : 0, r: n(c.r) }; }
  for (const k in p.q || {}) if (ID_Q.test(k) && Array.isArray(p.q[k])) b.q[k] = [n(p.q[k][0]), n(p.q[k][1])];
  for (const k in p.rev || {}) if (ID_Q.test(k) && p.rev[k]) b.rev[k] = { b: n(p.rev[k].b), d: jour(p.rev[k].d) ? p.rev[k].d : jourDe() };
  for (const k in p.tro || {}) if (/^[a-z]+$/.test(k)) b.tro[k] = String(p.tro[k]).slice(0, 10);
  for (const k in p.perdu || {}) if (/^\d+[fmdl]$/.test(k) || (k.length === 2 && k[0] === k[1] && FINS.includes(k[0]))) b.perdu[k] = 1;
  if (Array.isArray(p.jours)) b.jours = p.jours.filter(jour).slice(-900);
  if (Array.isArray(p.montre)) b.montre = p.montre.filter(x => typeof x === 'string').slice(0, 700); if ((p.v || 1) < 8 && p.tirs > 0) for (const k of ['episode', 'vestiaire', 'trophees', 'finale', 'copie', 'coach']) if (!b.montre.includes('gg:' + k)) b.montre.push('gg:' + k); // il connaît déjà ces écrans
  for (const k of ['serie', 'serieMax', 'buts', 'tirs', ...COMPTEURS]) b[k] = n(p[k]);
  for (const k in p.st || {}) if (/^[a-z]+$/.test(k)) b.st[k] = n(p.st[k]);
  for (const k in p.bat || {}) if (EQUIPES[k] && Array.isArray(p.bat[k])) b.bat[k] = [n(p.bat[k][0]), n(p.bat[k][1])];
  for (const k of ['adv', 'act']) if (Array.isArray(p[k])) b[k] = p[k].filter(x => /^[a-z]+$/.test(x)).slice(-14);
  if (Array.isArray(p.eq)) b.eq = p.eq.filter(x => VEDETTES[x]).slice(0, 3);
  for (const C of AVEC_FIN) { const c = C.fin; if (p.enjeu && p.enjeu[c]) b.enjeu[c] = texteCoach(p.enjeu[c]); if (p.entr && Array.isArray(p.entr[c])) b.entr[c] = p.entr[c].filter(x => /^\d+[fmdl]\d+$/.test(x)).slice(0, 10); const u = p.une && p.une[c]; if (u && typeof u === 'object') b.une[c] = { n: n(u.n), e: n(u.e), j: jour(u.j) ? u.j : jourDe(), tab: u.tab ? 1 : 0, h: n(u.h), ok: n(u.ok), t: texteCoach(u.t), b: Array.isArray(u.b) ? u.b.slice(0, 12).map(x => [String(x[0]).slice(0, 8), String(x[1]).replace(/[<>&]/g, '').slice(0, 40), x[2] ? 1 : 0]) : [] }; }
  if (Array.isArray(p.bons)) b.bons = p.bons.filter(x => x && x.t).slice(-12).map(x => ({ c: String(x.c).slice(0, 2), t: texteCoach(x.t), j: jour(x.j) ? x.j : jourDe(), r: x.r ? 1 : 0 }));
  if (p.deca) b.deca = { j: String(p.deca.j || ''), parfait: n(p.deca.parfait) };
  if (p.reg) b.reg = { son: p.reg.son ? 1 : 0, musique: p.reg.musique ? 1 : 0 };
  b.libre = n(p.libre) | 0; b.chv = CHAPITRES[n(p.chv, 1) - 1] ? n(p.chv, 1) : 1; b.nouv = p.joueur && p.joueur.nom ? n(p.nouv, 1) : 12; b.vj = n(p.vj);
  { const f = p.fl, z = b.fl; if (f && typeof f === 'object') { for (const k of ['n', 'm', 'c', 'u']) z[k] = Math.max(0, n(f[k]) | 0); z.r = Math.min(2, Math.max(0, n(f.r, 1) | 0)); for (const k of ['d', 't', 'pa', 'pb']) z[k] = jour(f[k]) ? f[k] : ''; if (!z.t) z.t = z.d; z.rem = Array.isArray(f.rem) ? f.rem.filter(jour).slice(-30) : []; } else b.fl = flammeDepuis(b.jours); }
  if (p.defi && typeof p.defi === 'object') b.defi = { j: jour(p.defi.j) ? p.defi.j : '', n: n(p.defi.n), p: n(p.defi.p), dim: n(p.defi.dim) };
  for (const k of Object.keys(p.h || {}).filter(jour).sort().slice(-70)) { b.h[k] = jourVide(); for (const c in b.h[k]) b.h[k][c] = Math.max(0, n(p.h[k] && p.h[k][c])); }
  for (const k in p.eb || {}) if (ID_Q.test(k) && jour(p.eb[k])) b.eb[k] = p.eb[k]; b.ebn = Math.max(n(p.ebn), Object.keys(b.eb).length); if (Array.isArray(p.cm)) b.cm = p.cm.filter(x => /^kf\d+$/.test(x)).slice(-30); b.rec = n(p.rec);
  for (const k in p.hi || {}) if (/^(p2?|[nd]|[ab]([1-9]|10))$/.test(k)) b.hi[k] = jour(p.hi[k]) ? p.hi[k] : jourDe(); b.nox = niv(p.nox);
  for (const k in p.ach || {}) { const o = objet(k); if (o && o.prix) b.ach[k] = n(p.ach[k], o.prix); }
  b.p = Number.isFinite(p.p) ? p.p : piecesPassees(b);
  if (p.joueur) {
    const j = p.joueur, c = j.coiffe || {}, id = (L, v, d) => L.some(o => o.id === v) ? v : d;
    b.joueur = { nom: String(j.nom || '').replace(/[<>&]/g, '').slice(0, 10), num: Math.min(99, Math.max(0, n(j.num, 10) | 0)), peau: Math.min(5, Math.max(0, n(j.peau, 2) | 0)), coiffe: { s: id(COUPES_, c.s, 'degrade'), c: /^#[0-9a-f]{6}$/i.test(c.c) ? c.c : '#23191a' }, tenue: id(TENUES, j.tenue, 'domicile'), ballon: id(BALLONS, j.ballon, 'blanc'), barbe: id(BARBES, j.barbe, 'rien'), chapeau: id(CHAPEAUX, j.chapeau, 'rien'), visage: id(VISAGES, j.visage, 'rien'), crampons: id(CRAMPONS, j.crampons, 'kit'), fete: id(GESTES, j.fete, 'saut'), brassard: id(BRASSARDS, j.brassard, 'rien') };
  }
  return b;
}

/* ---------- ce qui est ouvert ---------- */
const NIV = Object.fromEntries(NIVEAUX.map(n => [n.c, n]));
/** le niveau dans un chapitre : même règle, autre météo */
const nivDe = (ep, c) => { const C = CHAPITRES[chDe(ep) - 1]; return { ...NIV[c], stade: C.stades[c], lieu: C.lieux[c] }; };
const copieOk = (E, k) => !!(E.copies[k] && E.copies[k].ok);
const nbCopies = E => CLES_COPIES.filter(k => copieOk(E, k)).length;
const libre = (E, ch) => !!(E.libre & (1 << (ch - 1)));
const episodeOuvert = (E, n) => n === 1 || !!E.ep[n - 1].m.ok || libre(E, chDe(n));
const finaleOuverte = (E, ch = 1) => !!CHAPITRES[ch - 1].fin && epsDe(ch).every(n => E.ep[n].m.ok);
function ouvert(E, ep, c) {
  const F = chFin(c); if (F) return c === CHAPITRES[F - 1].fin ? finaleOuverte(E, F) : !!E[CHAPITRES[F - 1].fin].ok;
  if (!episodeOuvert(E, ep)) return false; const e = E.ep[ep], L = libre(E, chDe(ep));
  return c === 'v' ? true : c === 'f' ? !!(e.vu || L || e.f.ok) : c === 'm' ? !!(e.f.ok || L) : c === 'd' ? !!e.m.ok : c === 'va' ? aVar(ep) && !!e.m.ok : c === 'c' ? !!e.d.ok : c === 'l' ? copieOk(E, ep) : false;
}

/* ---------- le pourcentage et la note ---------- */
const POIDS = { v: 10, f: 15, m: 20, d: 20, c: 15, l: 20 }, POIDS_X = 100, POIDS_F = 50;
const reussies = (E, cle) => Q[cle].filter(q => E.q[q.id] && E.q[q.id][0] > 0).length;
/** un niveau rapporte 60 % de ses points quand il est gagné, et 40 % quand chaque question a été réussie une fois */
/** la salle VAR compte pour 5 points, pris sur la Légende */
const poids = (ep, c) => aVar(ep) ? { ...POIDS, l: 15, va: 5 }[c] : POIDS[c];
const pointsNiv = (E, ep, c) => poids(ep, c) * ((E.ep[ep][c].ok ? .6 : 0) + .4 * reussies(E, ep + c) / Q[ep + c].length);
const pointsEp = (E, ep) => (E.ep[ep].vu ? POIDS.v : 0) + ['f', 'm', 'd', 'l'].reduce((s, c) => s + pointsNiv(E, ep, c), 0) + (copieOk(E, ep) ? POIDS.c : 0) + (aVar(ep) && E.ep[ep].va.ok ? poids(ep, 'va') : 0);
const arrondi = (p, t) => p >= t - 1e-6 ? 100 : Math.min(99, Math.floor(p / t * 100 + 1e-6));
const pourcentEp = (E, ep) => arrondi(pointsEp(E, ep), 100);
function pourcent(E, ch = 1) { const C = CHAPITRES[ch - 1]; if (!C || !C.pret) return 0; return arrondi(C.eps.reduce((s, n) => s + pointsEp(E, n), 0) + (C.fin && E[C.fin].ok ? POIDS_X : 0) + (C.cop && copieOk(E, C.cop) ? POIDS_F : 0), (C.prevu || C.eps.length) * 100 + POIDS_X + POIDS_F); } // prevu : un chapitre en cours d'écriture compte déjà tous ses épisodes
const statistiques = E => S1.map(c => ({ k: c.stat, v: c.pret ? 50 + Math.floor(49 * pourcent(E, c.n) / 100) : 50, pret: !!c.pret, titre: c.titre }));
const noteDe = E => Math.round(statistiques(E).reduce((s, x) => s + x.v, 0) / S1.length);

/* ---------- choisir les questions d'un match ---------- */
/** d'abord celles qu'il n'a jamais réussies, puis celles qu'il a ratées, puis les autres ; et on varie les sujets */
function choisit(E, liste, n, r) {
  const poids = q => { const s = E.q[q.id] || [0, 0]; return (s[0] === 0 ? 0 : E.rev[q.id] ? 1 : 2) + r.x() * .9; };
  const file = liste.map(q => [poids(q), q]).sort((a, b) => a[0] - b[0]).map(x => x[1]), pris = [];
  while (pris.length < n && file.length) { let i = file.slice(0, 4).findIndex(q => !pris.length || q.no !== pris[pris.length - 1].no); if (i < 0) i = 0; pris.push(file.splice(i, 1)[0]); }
  return pris;
}
function questionsMatch(E, ep, c, r = tirage()) {
  const F = chFin(c);
  if (F) { // la finale : 10 tirs sur tout le chapitre, du Moyen vers le Difficile
    const L = r.mel(epsDe(F)), m = [], d = []; if (L.length === 4 && Q[L[0] + 'm'].some(q => q.pl)) { // quatre épisodes et le meneur de jeu : cinq Moyen et cinq Difficile, dont cinq actions sur le plan
      const P_ = r.mel([2, 3]); let double; for (const [c, T, n] of [['m', m, P_[0]], ['d', d, P_[1]]]) { double = r.de(L.filter(n => n !== double)); const X = r.mel([...L, double]); X.forEach((e, i) => T.push(...choisit(E, Q[e + c].filter(q => !!q.pl === i < n && !T.some(z => z.id === q.id)), 1, r))); }
    } else if (L.length === 4) { let double; for (const [c, T] of [['m', m], ['d', d]]) { double = r.de(L.filter(n => n !== double)); for (const n of L) T.push(...choisit(E, Q[n + c], n === double ? 2 : 1, r)); } }
    else if (Q[L[0] + 'm'].some(q => q.pl)) { // le meneur de jeu : à chaque épisode, une passe à tracer et une question classique ; puis quatre Difficile, dont deux à tracer
      const un = (k, pl) => choisit(E, Q[k].filter(q => !!q.pl === pl), 1, r); for (const n of L) m.push(...un(n + 'm', true), ...un(n + 'm', false)); const X = r.mel([true, true, false, false]), O = r.mel(L); for (let i = 0; i < 4; i++) { const k = O[i % O.length] + 'd', deja = d.map(q => q.id); d.push(...choisit(E, Q[k].filter(q => !!q.pl === X[i] && !deja.includes(q.id)), 1, r)); }
    } else if (L.length <= 3) { for (const n of L) m.push(...choisit(E, Q[n + 'm'], 2, r)); const extra = r.mel(L); for (const n of extra) d.push(...choisit(E, Q[n + 'd'], n === extra[0] ? 2 : 1, r)); }
    else for (const n of L) { m.push(...choisit(E, Q[n + 'm'], 1, r)); d.push(...choisit(E, Q[n + 'd'], 1, r)); }
    return [...r.mel(m), ...r.mel(d)];
  }
  const liste = Q[ep + c], plans = liste.filter(q => q.pl), n = NIV[c].tirs;
  if (plans.length) { // le meneur de jeu : trois passes à tracer, et deux actions classiques ; on commence toujours par une passe
    const A = choisit(E, plans, 3, r), B = choisit(E, liste.filter(q => !q.pl), n - 3, r), un = c === 'f' && plans.find(q => q.un && !E.q[q.id]), [a, ...R] = un ? [un, ...A.filter(q => q !== un)].slice(0, 3) : A, S = r.mel([...R, ...B]); return [a, ...S];
  }
  const L = choisit(E, liste, n, r); if (c === 'f') { const i = L.findIndex(q => { const t = q.f(tirage()).t; return t === 'but'; }); if (i > 0) L.unshift(L.splice(i, 1)[0]); } // on commence par viser le but
  return L;
}
const niveauDe = id => /[fmdl]/.exec(id)[0];
const recette = id => (Q[/^b?\d+[fmdl]/.exec(id)[0]] || []).find(q => q.id === id);
/** les trois questions d'une séance de tirs au but : du Moyen, pas déjà posées dans la finale */
const questionsTab = (E, F, deja, r = tirage()) => choisit(E, r.mel(epsDe(F).flatMap(n => Q[n + 'm']).filter(q => !q.pl && !deja.includes(q.id))), 3, r); // pas de flèche à tracer pendant les tirs au but
/** l'entraînement avant une revanche : ce qui a été raté en finale, puis des questions sur les mêmes sujets */
function questionsEntrainement(E, c, r = tirage()) { const R = r.mel((E.entr[c] || []).map(recette).filter(Boolean)), L = R.slice(0, 3), S = new Set(R.map(q => parseInt(q.id, 10))), plus = r.mel([...S].flatMap(n => [...Q[n + 'f'], ...Q[n + 'm']]).filter(q => !L.includes(q))); while (L.length < 3 && plus.length) L.push(plus.pop()); return L; }
/** le déroulé d'un match : combien d'attaques et de défenses, combien de buts de retard au début.
    Écart final = attaques − retard − erreurs ; avec attaques − retard = erreurs permises + 1, on gagne exactement quand le seuil est atteint. */
function scenario(n, seuil, r = tirage(), o = {}) {
  const permis = Math.max(0, n - seuil), L = []; if (o.finale) L.push([5, 2]); else for (let h = 0; h + permis + 1 <= n; h++) for (let k = 0; k < [4, 4, 2, 1][h]; k++) L.push([h + permis + 1, h]); if (!L.length) L.push([n, 0]); const [A0, h] = o.force ? o.force : o.simple ? [permis + 1, 0] : r.de(L), A = Math.min(n, A0); let C = [];
  for (let k = 0; k < 60; k++) { C = r.mel([...Array(A).fill('att'), ...Array(n - A).fill('def')]); if (o.premier && C[0] !== 'att') continue; if (h && C[n - 1] !== 'att') continue; if (!C.some((c, i) => i > 1 && c === C[i - 1] && c === C[i - 2]) || k > 30) break; }
  const m = []; for (let i = 0; i < n; i++) m.push(Math.max((m[i - 1] || 2) + 2, Math.round((i + .25 + r.x() * .6) / n * 91))); return { cotes: C, h, minutes: m };
}
/** choisit une action différente pour chaque question : les plus anciennes d'abord, jamais deux fois la même dans un match */
function choisitActions(E, types, cotes, r = tirage()) { const pris = [], age = k => (E.act || []).lastIndexOf(k); return types.map((t, i) => { const tout = Object.keys(ACTIONS).filter(k => ACTIONS[k].c === cotes[i] && ACTIONS[k].q.split(' ').includes(t)), libres = tout.filter(k => !pris.includes(k)), L = r.mel(libres.length ? libres : tout).sort((a, b) => age(a) - age(b)), k = r.de(L.slice(0, Math.min(3, Math.max(1, Math.ceil(L.length / 3))))); pris.push(k); return k; }); }
/** le match retour : 3 anciennes erreurs ; s'il en manque, des questions déjà réussies */
function questionsDecrassage(E, j = jourDe(), r = tirage()) {
  const tout = Object.values(Q).flat(), dues = r.mel(tout.filter(q => E.rev[q.id] && E.rev[q.id].d <= j)).sort((a, b) => E.rev[a.id].d < E.rev[b.id].d ? -1 : 1).slice(0, 3);
  const connues = r.mel(tout.filter(q => niveauDe(q.id) !== 'l' && E.q[q.id] && E.q[q.id][0] > 0 && !dues.includes(q)));
  return r.mel([...dues, ...connues].slice(0, 3));
}

/* ---------- après chaque tir, après chaque match ---------- */
/** une question ratée revient après 3 jours, puis 10, puis 30 ; réussie trois fois, l'erreur est battue */
const ATTENTE = [3, 10, 30], PRIME_BATTUE = 5;
/** renvoie 'battue', 'avance' (une étape de plus, avec E.rev[id].d pour la suite) ou '' */
function noteTir(E, id, ok, j = jourDe()) {
  const h = histo(E, j), mental = id[0] === 'k'; let r = ''; if (!mental) { const s = E.q[id] || (E.q[id] = [0, 0]); s[ok ? 0 : 1]++; } E.tirs++; h.t++; if (ok) h.o++;
  if (ok) { E.buts++; E.p += VALEUR[niveauDe(id)]; E.serie++; E.serieMax = Math.max(E.serieMax, E.serie); const v = E.rev[id]; if (v && v.d <= j) { v.b++; if (v.b >= ATTENTE.length) { delete E.rev[id]; E.eb[id] = j; E.ebn++; h.b++; E.p += PRIME_BATTUE; r = 'battue'; } else { v.d = plusJours(j, ATTENTE[v.b]); r = 'avance'; } } }
  else { E.serie = 0; if (!mental) { E.rev[id] = { b: 0, d: plusJours(j, ATTENTE[0]) }; delete E.eb[id]; } }
  return r;
}
/** retient l'action jouée ; un geste parfait sur une action réussie rapporte une pièce */
function noteAction(E, k, ok, parfait) { E.act = [...(E.act || []), k].slice(-14); if (ok) { E.st[k] = (E.st[k] || 0) + 1; if (parfait) { E.gp++; E.p++; } } }
function donne(E, id, neufs, j = jourDe()) { if (!E.tro[id]) { E.tro[id] = j; neufs.push(id); } }
/** les trophées qui se vérifient à tout moment */
function trophees(E, T, j) {
  if (E.serieMax >= 15) donne(E, 'serie', T, j); if (E.serieMax >= 25) donne(E, 'serieb', T, j);
  if (E.jours.length >= 5) donne(E, 'jours', T, j); if (E.jours.length >= 15) donne(E, 'fidele', T, j);
  if (E.buts >= 100) donne(E, 'cent', T, j); if (EPS.filter(n => E.ep[n].l.ok).length >= 3) donne(E, 'legendes', T, j);
  const L = epsDe(2); if (L.length && ['f', 'm', 'd'].every(c => L.some(n => E.ep[n][c].ok))) donne(E, 'meteo', T, j); if (L.length && L.every(n => E.ep[n].d.ok)) donne(E, 'forteresse', T, j);
  if (nbCopies(E) >= 5) donne(E, 'plume', T, j); const n = nbObjets(E); if (n >= 25) donne(E, 'dandy', T, j); if (n >= 60) donne(E, 'collection', T, j); if (Object.values(E.ach).some(v => v >= 80)) donne(E, 'transfert', T, j);
  if (total(E, PAS) >= 10) donne(E, 'passeur', T, j); if (total(E, ARR) >= 15) donne(E, 'mains', T, j); if (E.cs >= 3) donne(E, 'verrou', T, j); if (total(E, ['retourne'])) donne(E, 'acrobate', T, j); if (E.gp >= 25) donne(E, 'metronome', T, j);
  { const b = Object.keys(E.bat).length; if (b >= 6) donne(E, 'tour', T, j); if (CLUBS.every(k => E.bat[k])) donne(E, 'monde', T, j); } if (E.vsMax >= 5) donne(E, 'invincible', T, j); if (E.tab) donne(E, 'sangfroid', T, j); if (E.rvf) donne(E, 'revanche', T, j); if (E.x.ok && E.y.ok) donne(E, 'coupes', T, j);
  if (RECRUES.filter(o => (o.ok || o.prix) && possede(E, 'j', o)).length >= 10) donne(E, 'galactique', T, j); if (GESTES.filter(o => (o.ok || o.prix) && possede(E, 'f', o)).length >= 20) donne(E, 'fetard', T, j); if (COLLECTION.filter(([r, o]) => rarete(r, o) === 3 && possede(E, r, o)).length >= 3) donne(E, 'piecerare', T, j);
  // avec le chapitre 3
  { const L3 = epsDe(3), g = c => gagnes(E, L3, c); if (E.buts >= 243) donne(E, 'puissance', T, j); if (g('f') && g('m') && g('d')) donne(E, 'vacances', T, j); if (L3.length && g('d') === L3.length) donne(E, 'paratonnerre', T, j); if (['talonnade', 'foulard', 'petitpont'].every(k => E.st[k])) donne(E, 'artiste', T, j); if (E.serieMax >= 40) donne(E, 'seriec', T, j); if (total(E, ARR) >= 40) donne(E, 'muraille', T, j); if (total(E, PAS) >= 40) donne(E, 'chef', T, j); if (E.jours.length >= 30) donne(E, 'mois', T, j); if (nbCopies(E) >= 10) donne(E, 'ecrivain', T, j); if (gagnes(E, EPS, 'l') >= 6) donne(E, 'legendesb', T, j); if (['x', 'y', 'z'].every(c => E[c].ok)) donne(E, 'trios', T, j); }
  // avec le chapitre 4
  { const L4 = epsDe(4), g = c => gagnes(E, L4, c); if (E.buts >= 400) donne(E, 'carre', T, j); if (g('f') && g('m') && g('d')) donne(E, 'affiche', T, j); if (L4.length && g('d') === L4.length) donne(E, 'artificier', T, j); if (['roulette', 'sombrero', 'olimpico'].every(k => E.st[k])) donne(E, 'showman', T, j); if (E.serieMax >= 60) donne(E, 'seried', T, j); if (total(E, ARR) >= 80) donne(E, 'rempart', T, j); if (total(E, PAS) >= 80) donne(E, 'maestro', T, j); if (E.jours.length >= 45) donne(E, 'abonne', T, j); if (nbCopies(E) >= 15) donne(E, 'romancier', T, j); if (gagnes(E, EPS, 'l') >= 10) donne(E, 'legendesc', T, j); if (['x', 'y', 'z', 'w'].every(c => E[c].ok)) donne(E, 'quatuor', T, j); }
  // avec le chapitre 5
  { const L5 = epsDe(5), g = c => gagnes(E, L5, c); if (E.buts >= 625) donne(E, 'vingtcinq', T, j); if (g('f') && g('m') && g('d')) donne(E, 'caravane', T, j); if (L5.length && g('d') === L5.length) donne(E, 'sirocco', T, j); if (['feinte', 'lointain', 'grandpont'].every(k => E.st[k])) donne(E, 'magicien', T, j); if (E.serieMax >= 80) donne(E, 'seriee', T, j); if (total(E, ARR) >= 130) donne(E, 'araignee', T, j); if (total(E, PAS) >= 130) donne(E, 'meneur', T, j); if (E.jours.length >= 60) donne(E, 'monument', T, j); if (nbCopies(E) >= 20) donne(E, 'bibliotheque', T, j); if (gagnes(E, EPS, 'l') >= 15) donne(E, 'legendesd', T, j); if (['x', 'y', 'z', 'w', 'u'].every(c => E[c].ok)) donne(E, 'cinqcoupes', T, j); }
  // avec le chapitre 6
  { const L6 = epsDe(6), g = c => gagnes(E, L6, c); if (E.buts >= 729) donne(E, 'sixpuissance', T, j); if (g('f') && g('m') && g('d')) donne(E, 'postale', T, j); if (L6.length && g('d') === L6.length) donne(E, 'voltige', T, j); if (['elastique', 'adeux', 'gardienmonte'].every(k => E.st[k])) donne(E, 'renard', T, j); if (total(E, ['horsjeu']) >= 5) donne(E, 'drapeau', T, j); if (E.serieMax >= 100) donne(E, 'serief', T, j); if (total(E, ARR) >= 180) donne(E, 'barricade', T, j); if (total(E, PAS) >= 180) donne(E, 'orchestre', T, j); if (E.jours.length >= 75) donne(E, 'fidelite', T, j); if (nbCopies(E) >= 25) donne(E, 'encyclo', T, j); if (gagnes(E, EPS, 'l') >= 20) donne(E, 'legendese', T, j); if (['x', 'y', 'z', 'w', 'u', 't'].every(c => E[c].ok)) donne(E, 'sixcoupes', T, j); }
  if (pourcent(E, 1) === 100) donne(E, 'platine', T, j); if (pourcent(E, 2) === 100) donne(E, 'platineb', T, j); if (pourcent(E, 3) === 100) donne(E, 'platinec', T, j); if (pourcent(E, 4) === 100) donne(E, 'platined', T, j); if (pourcent(E, 5) === 100) donne(E, 'platinee', T, j); if (pourcent(E, 6) === 100) donne(E, 'platinef', T, j);
  // avec la flamme
  for (const [n, id] of [[3, 'flammea'], [7, 'flammeb'], [14, 'flammec'], [30, 'flammed'], [60, 'flammee'], [100, 'flammef']]) if (E.fl.m >= n) donne(E, id, T, j);
  for (const [n, id] of [[10, 'defia'], [50, 'defib']]) if (E.defi.n >= n) donne(E, id, T, j); if (E.defi.p >= 5) donne(E, 'cinqcinq', T, j); if (E.defi.dim >= 4) donne(E, 'dimanche', T, j);
  // avec le chapitre 1 de la saison 2
  { const L7 = epsDe(7), g = c => gagnes(E, L7, c); if (E.hi.p2) donne(E, 'enquete', T, j); if (E.hi.b7) donne(E, 'indice', T, j); if (total(E, TRA) >= 20) donne(E, 'traceur', T, j); if (total(E, TRA) >= 60) donne(E, 'geometre', T, j); if (g('f') && g('m') && g('d')) donne(E, 'beauce', T, j); if (g('d') === L7.length) donne(E, 'averse', T, j); if (g('l') === L7.length) donne(E, 'laser', T, j); if (L7.every(n => copieOk(E, n))) donne(E, 'preuves', T, j); if (pourcent(E, 7) === 100) donne(E, 'platineg', T, j); }
  // avec le chapitre 2 de la saison 2
  { const L8 = epsDe(8), g = c => gagnes(E, L8, c), v = affairesDe(E); if (total(E, PLA) >= 20) donne(E, 'placement', T, j); if (total(E, PLA) >= 60) donne(E, 'gps', T, j); if (g('f') && g('m') && g('d')) donne(E, 'touraine', T, j); if (g('d') === L8.length) donne(E, 'brouillard', T, j); if (g('l') === L8.length) donne(E, 'constellation', T, j); if (L8.every(n => copieOk(E, n))) donne(E, 'preuvesb', T, j); if (v >= 1) donne(E, 'juge', T, j); if (v >= 4) donne(E, 'jugeb', T, j); if (E.hi.b8) donne(E, 'innocent', T, j); if (pourcent(E, 8) === 100) donne(E, 'platineh', T, j); }
  // avec l'histoire
  if (E.hi.p) donne(E, 'histoire', T, j); if ([1, 2, 3, 4, 5, 6].every(n => E.hi['b' + n])) donne(E, 'sixmots', T, j); if (E.nox.ok) donne(E, 'nuit', T, j); if (E.ebn >= 15) donne(E, 'fissure', T, j);
  for (const [n, id] of [[5, 'retoura'], [25, 'retourb'], [60, 'retourc']]) if (E.ebn >= n) donne(E, id, T, j);
}
/** instantané de ce qui est ouvert, pour annoncer les nouveautés */
function photo(E) {
  const o = {}; for (const n of EPS) { o['e' + n] = episodeOuvert(E, n); for (const c of ['f', 'm', 'd', 'c', 'l']) o[n + c] = ouvert(E, n, c); if (aVar(n)) o[n + 'va'] = ouvert(E, n, 'va'); }
  for (const C of AVEC_FIN) { o['z' + C.fin] = finaleOuverte(E, C.n); o['z' + C.cop] = !!E[C.fin].ok; }
  for (const [r, x] of COLLECTION) if (x.ok) o[r + ':' + x.id] = possede(E, r, x);
  o.pc = PRETS.map(c => pourcent(E, c.n)); o.note = noteDe(E); o.stat = statistiques(E).map(s => s.v); o.p = E.p; return o;
}
const nouveautes = (a, b) => Object.keys(b).filter(k => b[k] === true && !a[k]);

/** m : { ep, c, buts : bonnes réponses, n, res, indices, sujets, nous, eux : le vrai score, retard : le plus gros retard, adv, tab : tirs au but gagnés (1) ou perdus (0), marque : [[minute, qui, à nous]] }
    renvoie { gagne, seuil, avant, apres, trophees, ouvre, pieces, bon } */
const LEGERS = ['deca', 'defi', 'ami', 'nuit'], PRIME_AMI = 15;
const RANG_NIV = { f: 0, m: 1, d: 2, l: 3 };
function finMatch(E, m, avant, j = jourDe()) {
  const F = chFin(m.c), ent = chEntr(m.c), leger = LEGERS.includes(m.c) || ent, T = [], cle = F ? m.c + m.c : m.ep + m.c, N = F ? E[m.c] : leger ? null : E.ep[m.ep][m.c], seuil = F ? FINALE.seuil : m.seuil || (leger ? 2 : NIV[m.c].seuil), gagne = m.buts >= seuil || m.tab === 1; let bon = null, defi = null;
  const fl = allume(E, j); histo(E, j).m++; if (!E.jours.includes(j)) E.jours.push(j); if (m.ep > 0) E.rec = m.ep;
  if (N) { if (gagne && !N.ok) E.p += PRIME[m.c]; N.j++; N.m = Math.max(N.m, m.buts); if (gagne) N.ok = 1; if (m.buts === m.n && m.c !== 'f') E.p += F ? 20 : 5; }
  donne(E, 'debut', T, j);
  if (m.c === 'deca') { E.deca.j = j; if (m.buts === m.n) { E.deca.parfait++; E.p += 5; } if (E.deca.parfait >= 5) donne(E, 'elephant', T, j); }
  else if (m.c === 'defi') { defi = noteDefi(E, m, gagne, j); if (defi.parfait) E.deca.parfait++; if (E.deca.parfait >= 5) donne(E, 'elephant', T, j); }
  else if (m.c === 'ami') { const A = E.ep[m.ep].a; A.j++; A.m = Math.max(A.m, m.buts); if (gagne && !A.ok) { A.ok = 1; E.p += PRIME_AMI; } if (gagne) donne(E, 'ami', T, j); }
  else if (m.c === 'nuit') { const A = E.nox; A.j++; A.m = Math.max(A.m, m.buts); if (gagne) { if (!A.ok) E.p += PRIME_NUIT; else E.p += 25; A.ok = 1; } }
  else if (ent) { if (gagne) delete E.entr[m.c[1]]; }
  else {
    if (m.adv) E.adv = [...E.adv, m.adv].slice(-14);
    if (gagne) {
      E.mg++; E.vs++; E.vsMax = Math.max(E.vsMax, E.vs); if (m.eux === 0) { E.cs++; if (m.c === 'l') E.csl++; } if (m.retard >= 2) E.rem++; if (m.retard >= 1) E.rem1++; if (!m.indices) { E.si++; if (F) E.fsi++; } if (m.nous >= 5) E.b5++;
      if (EQUIPES[m.adv]) { const b = E.bat[m.adv] || [0, 0]; E.bat[m.adv] = [b[0] + 1, Math.max(b[1], F ? 4 : RANG_NIV[m.c])]; }
      if (E.perdu[cle]) { E.ret++; if (F) E.rvf++; } if (F && m.tab === 1) E.tab++;
    } else E.vs = 0;
    if ('mdl'.includes(m.c) && m.buts === m.n) donne(E, 'cinq', T, j);
    if (gagne && m.res[0] === 0) donne(E, 'remontada', T, j);
    if (gagne && E.perdu[cle]) donne(E, 'tetu', T, j);
    if (gagne) delete E.perdu[cle]; else E.perdu[cle] = 1;
    if (m.c === 'd' && gagne && !m.indices) donne(E, 'aveugle', T, j);
    if (m.c === 'l' && gagne) donne(E, 'mur', T, j);
    if (m.c === 'l' && m.buts === m.n) donne(E, 'lucarne', T, j);
    if (F) {
      if (gagne) { delete E.entr[m.c]; if (E.enjeu[m.c]) { bon = { c: m.c, t: E.enjeu[m.c], j, r: 0 }; E.bons.push(bon); delete E.enjeu[m.c]; } E.une[m.c] = { n: m.nous, e: m.eux, h: m.h || 0, j, tab: m.tab === 1 ? 1 : 0, ok: m.buts, b: (m.marque || []).slice(0, 12), t: bon ? bon.t : '' }; if (m.buts === m.n) donne(E, 'dixdix', T, j); if (m.c === 'x') donne(E, 'euclide', T, j); if (m.c === 'y') donne(E, 'pythagore', T, j); if (m.c === 'z') donne(E, 'archimede', T, j); if (m.c === 'w') donne(E, 'viete', T, j); if (m.c === 'u') donne(E, 'khwarizmi', T, j); if (m.c === 't') donne(E, 'harriot', T, j); if (m.c === 's') donne(E, 'chasles', T, j); if (m.c === 'r') donne(E, 'descartes', T, j); }
      else if (!N.ok) E.entr[m.c] = [...new Set(m.sujets.filter(x => !x.ok).map(x => x.id))].slice(0, 10);
    }
  }
  trophees(E, T, j); const apres = photo(E); return { gagne, seuil, avant, apres, trophees: T, ouvre: nouveautes(avant, apres), pieces: apres.p - avant.p, bon, fl, defi };
}
/** achète un objet ; renvoie null si c'est impossible, sinon les trophées gagnés */
function achete(E, r, o, j = jourDe()) { const k = r + ':' + o.id; if (!o.prix || E.ach[k] || pieces(E) < o.prix) return null; E.ach[k] = o.prix; const T = []; trophees(E, T, j); return T; }

/* ---------- les copies et les codes du coach ---------- */
function hache(s) { let a = 0xdeadbeef ^ 41, b = 0x41c6ce57 ^ 41; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return 4294967296 * (2097151 & b) + (a >>> 0); }
const LETTRES = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const codeOk = c => hache('gradin nord|' + c) % 90000 + 10000 + ''; // ce que le coach envoie quand la copie est bonne
const PIN = 2575422828211603; // empreinte du code du coach, pas le code
const pinOk = p => hache('banc de touche|' + p) === PIN;
function nouvelleCopie(E, k, r = tirage()) { const n = COPIES[k].sujets.length, a = E.copies[k], s = a ? (a.s + 1) % n : 0; E.copies[k] = { code: lettreCopie(k) + 'ABCD'[s] + r.de([...LETTRES]) + r.de([...LETTRES]), s, ok: 0, r: a ? a.r : 0 }; return E.copies[k]; }
/** lit un code de copie tapé par le coach ; null s'il est mal formé */
function litCopie(c) { c = String(c).toUpperCase().replace(/[^A-Z0-9]/g, ''); const m = /^(2[A-HJ-NP-R]|[1-9A-Z])([ABCD])([A-Z2-9]{2})$/.exec(c), k = m && copieDe(m[1]); if (!m || !CLES_COPIES.includes(k) || !COPIES[k].sujets['ABCD'.indexOf(m[2])]) return null; return { code: c, k, s: 'ABCD'.indexOf(m[2]) }; }
function valideCopie(E, k, j = jourDe()) {
  const avant = photo(E), T = []; if (!E.copies[k]) nouvelleCopie(E, k); if (!E.copies[k].ok) E.p += /\d/.test(k) ? PRIME_COPIE : PRIME_CH; E.copies[k].ok = 1; donne(E, 'stylo', T, j); if (String(k) === '2') donne(E, 'cqfd', T, j); if (String(k) === '5') donne(E, 'sherlock', T, j); if (String(k) === '11') donne(E, 'preuve', T, j); if (String(k) === '17') donne(E, 'isole', T, j); if (String(k) === '22') donne(E, 'traducteur', T, j); trophees(E, T, j);
  const apres = photo(E); return { avant, apres, trophees: T, ouvre: nouveautes(avant, apres), pieces: apres.p - avant.p };
}
/** la copie est validée si tout l'essentiel y est, et au plus un oubli en tout */
const verdict = (grille, coches) => grille.every((g, i) => !g.e || coches[i]) && coches.filter(Boolean).length >= grille.length - 1;

/* ---------- le bilan lisible, et la sauvegarde à copier ---------- */
function sujetsARevoir(E, max = 4) { const S = {}; for (const q of Object.values(Q).flat()) { const s = E.q[q.id]; if (s && (E.rev[q.id] || s[0] === 0)) { const k = /^b?\d+/.exec(q.id)[0] + '|' + q.no; S[k] = (S[k] || 0) + s[1]; } } return Object.entries(S).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, max).map(([k, n]) => { const [e, no] = k.split('|'); return { ep: BONUS[e] ? e : +e, no, n }; }); }
function bilanTexte(E, j = jourDe()) {
  const nt = Object.keys(E.tro).length, L = [`LUCARNE, bilan de ${E.joueur && E.joueur.nom || 'mon joueur'} le ${j.split('-').reverse().join('/')}`], commence = C => C.n === 1 || C.eps.some(n => E.ep[n].vu || E.ep[n].f.j);
  for (const C of PRETS.filter(commence)) L.push(`${nomCh(C)} : ${pourcent(E, C.n)} %${C.n <= S1.length ? `, note ${statistiques(E)[C.n - 1].v} sur 99` : ''}`);
  L.push(`${E.buts} action${E.buts > 1 ? 's' : ''} réussie${E.buts > 1 ? 's' : ''} sur ${E.tirs}, ${E.jours.length} jour${E.jours.length > 1 ? 's' : ''} de jeu, ${nt} trophée${nt > 1 ? 's' : ''}`);
  L.push(`Flamme : ${E.fl.n} jour${E.fl.n > 1 ? 's' : ''} (record ${E.fl.m}), ${E.defi.n} défi${E.defi.n > 1 ? 's' : ''} du jour, ${E.ebn} erreur${E.ebn > 1 ? 's' : ''} battue${E.ebn > 1 ? 's' : ''}`);
  for (const C of PRETS.filter(commence)) {
    L.push('', `${nomCh(C).toUpperCase()}, ${C.titre}`);
    for (const e of EPISODES.filter(e => e.ch === C.n)) { const p = E.ep[e.n], c = E.copies[e.n]; if (!p.vu && !p.f.j && C.n > 1) continue; L.push(`Épisode ${e.n}, ${e.titre} : ${p.vu ? 'vidéo vue' : 'vidéo pas encore vue'}`); const t = NIVEAUX.filter(n => p[n.c].j).map(n => `${n.nom} ${p[n.c].m}/${n.tirs}${p[n.c].ok ? '' : ' (pas encore gagné)'}`); if (t.length) L.push('  ' + t.join(', ')); if (c) L.push(`  Copie ${c.code} : ${c.ok ? 'validée' : 'à corriger'}`); }
    const X = C.fin ? E[C.fin] : {}, F = E.copies[C.cop]; if (X.j) L.push(`Finale : ${X.m}/${FINALE.tirs}${X.ok ? '' : ' (pas encore gagnée)'}`); if (F) L.push(`Copie du chapitre ${F.code} : ${F.ok ? 'validée' : 'à corriger'}`);
  }
  const S = sujetsARevoir(E, 6); if (S.length) L.push('', 'À revoir ensemble :', ...S.map(s => `- ${s.no} (${BONUS[s.ep] ? 'bonus' : 'épisode ' + s.ep}), ${s.n} raté${s.n > 1 ? 's' : ''}`));
  return L.join('\n');
}
const enB64 = s => { const o = new TextEncoder().encode(s); let b = ''; for (const c of o) b += String.fromCharCode(c); return btoa(b); };
const deB64 = s => new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0)));
const exporte = E => { const t = enB64(JSON.stringify(E)); return `LUCARNE.${(hache(t) % 1679616).toString(36).padStart(4, '0')}.${t}.`; };
function importe(t) { const m = /LUCARNE\.([0-9a-z]{4})\.([A-Za-z0-9+/=]+)\./.exec(String(t).replace(/\s+/g, '')); if (!m || (hache(m[2]) % 1679616).toString(36).padStart(4, '0') !== m[1]) return null; try { return repare(JSON.parse(deB64(m[2]))); } catch (e) { return null; } }

/* ---------- ranger et retrouver la partie ---------- */
let memoireOk = true;
/** relit la partie ; avant la première ouverture avec une nouvelle version, l'ancienne est mise de côté */
function charge() {
  try {
    const t = localStorage.getItem(CLE_SAUVE); localStorage.setItem(CLE_SAUVE + '.test', '1'); localStorage.removeItem(CLE_SAUVE + '.test'); if (!t) return partieVide(); const p = JSON.parse(t);
    const v = p.v || 1; if (v < 12) { try { localStorage.setItem(CLE_SAUVE + '.v' + v, t); } catch (e) { /* pas grave */ } } return repare(p);
  } catch (e) { memoireOk = false; return partieVide(); }
}
/** Safari oublie ce qu'une page encadrée enregistre dès qu'on le ferme (règle de WebKit sur les pages tierces) */
const partieFragile = () => { if (!memoireOk) return true; try { const u = navigator.userAgent, encadre = window.top !== window.self; return encadre && (/iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1) || (/Safari/.test(u) && !/Chrome|Chromium|Android/.test(u))); } catch (e) { return false; } };
function sauve(E) { try { localStorage.setItem(CLE_SAUVE, JSON.stringify(E)); memoireOk = true; } catch (e) { memoireOk = false; } return memoireOk; }

if (typeof module !== 'undefined') module.exports = { scenario, choisitActions, noteAction, questionsTab, questionsEntrainement, chEntr, partieVide, repare, ouvert, episodeOuvert, finaleOuverte, pourcent, pourcentEp, statistiques, noteDe, questionsMatch, questionsDecrassage, noteTir, finMatch, photo, codeOk, pinOk, hache, nouvelleCopie, litCopie, valideCopie, verdict, bilanTexte, sujetsARevoir, exporte, importe, jourDe, plusJours, reussies, JOUEUR0, pieces, achete };
(window.LV = window.LV || []).push(12);
