/* LUCARNE : la partie sauvegardée et toutes les règles du jeu (aucun affichage ici) */
'use strict';

const CLE_SAUVE = 'lucarne.partie';
const jourDe = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const plusJours = (j, n) => { const [a, m, d] = j.split('-').map(Number); return jourDe(new Date(a, m - 1, d + n, 12)); };

/* ---------- la partie ---------- */
const nivVide = () => ({ j: 0, m: 0, ok: 0 }); // matchs joués, meilleur score, gagné
const epVide = () => ({ vu: 0, seg: '', f: nivVide(), m: nivVide(), d: nivVide(), l: nivVide() });
const partieVide = () => ({
  v: 1, joueur: null, ep: { 1: epVide(), 2: epVide(), 3: epVide() }, x: nivVide(), copies: {}, q: {}, rev: {}, tro: {}, jours: [],
  serie: 0, serieMax: 0, buts: 0, tirs: 0, deca: { j: '', parfait: 0 }, perdu: {}, montre: [], reg: { son: 1, musique: 1 }, libre: 0
});
const JOUEUR0 = { nom: '', num: 10, peau: 2, coiffe: { s: 'degrade', c: '#23191a' }, tenue: 'domicile', ballon: 'blanc' };

/** remet d'aplomb une partie relue (champs manquants, valeurs impossibles) */
function repare(p) {
  const b = partieVide(); if (!p || typeof p !== 'object') return b;
  const n = (v, d = 0) => Number.isFinite(v) ? v : d, niv = o => ({ j: n(o && o.j), m: n(o && o.m), ok: o && o.ok ? 1 : 0 });
  for (const k of [1, 2, 3]) { const e = (p.ep || {})[k] || {}; b.ep[k] = { vu: e.vu ? 1 : 0, seg: typeof e.seg === 'string' ? e.seg.slice(0, 200) : '', f: niv(e.f), m: niv(e.m), d: niv(e.d), l: niv(e.l) }; }
  b.x = niv(p.x);
  for (const k of ['1', '2', '3', 'F']) { const c = (p.copies || {})[k]; if (c && typeof c.code === 'string') b.copies[k] = { code: c.code.slice(0, 4), s: n(c.s), ok: c.ok ? 1 : 0, r: n(c.r) }; }
  for (const k in p.q || {}) if (/^[123][fmdl]\d+$/.test(k) && Array.isArray(p.q[k])) b.q[k] = [n(p.q[k][0]), n(p.q[k][1])];
  for (const k in p.rev || {}) if (/^[123][fmdl]\d+$/.test(k) && p.rev[k]) b.rev[k] = { b: n(p.rev[k].b), d: /^\d{4}-\d\d-\d\d$/.test(p.rev[k].d) ? p.rev[k].d : jourDe() };
  for (const k in p.tro || {}) if (/^[a-z]+$/.test(k)) b.tro[k] = String(p.tro[k]).slice(0, 10);
  for (const k in p.perdu || {}) if (/^[123x][fmdlx]$/.test(k)) b.perdu[k] = 1;
  if (Array.isArray(p.jours)) b.jours = p.jours.filter(j => /^\d{4}-\d\d-\d\d$/.test(j)).slice(-60);
  if (Array.isArray(p.montre)) b.montre = p.montre.filter(x => typeof x === 'string').slice(0, 60);
  for (const k of ['serie', 'serieMax', 'buts', 'tirs']) b[k] = n(p[k]);
  if (p.deca) b.deca = { j: String(p.deca.j || ''), parfait: n(p.deca.parfait) };
  if (p.reg) b.reg = { son: p.reg.son ? 1 : 0, musique: p.reg.musique ? 1 : 0 };
  b.libre = p.libre ? 1 : 0;
  if (p.joueur) { const j = p.joueur, c = j.coiffe || {}; b.joueur = { nom: String(j.nom || '').replace(/[<>&]/g, '').slice(0, 10), num: Math.min(99, Math.max(0, n(j.num, 10) | 0)), peau: Math.min(5, Math.max(0, n(j.peau, 2) | 0)), coiffe: { s: typeof c.s === 'string' ? c.s : 'degrade', c: /^#[0-9a-f]{6}$/i.test(c.c) ? c.c : '#23191a' }, tenue: String(j.tenue || 'domicile'), ballon: String(j.ballon || 'blanc') }; }
  return b;
}

/* ---------- ce qui est ouvert ---------- */
const NIV = Object.fromEntries(NIVEAUX.map(n => [n.c, n]));
const copieOk = (E, k) => !!(E.copies[k] && E.copies[k].ok);
const episodeOuvert = (E, n) => n === 1 || !!E.ep[n - 1].m.ok || !!E.libre;
const finaleOuverte = E => [1, 2, 3].every(n => E.ep[n].m.ok);
function ouvert(E, ep, c) {
  if (c === 'x') return finaleOuverte(E);
  if (c === 'F') return !!E.x.ok;
  if (!episodeOuvert(E, ep)) return false; const e = E.ep[ep];
  return c === 'v' ? true : c === 'f' ? !!(e.vu || E.libre || e.f.ok) : c === 'm' ? !!(e.f.ok || E.libre) : c === 'd' ? !!e.m.ok : c === 'c' ? !!e.d.ok : c === 'l' ? copieOk(E, ep) : false;
}

/* ---------- le pourcentage et la note ---------- */
const POIDS = { v: 10, f: 15, m: 20, d: 20, c: 15, l: 20 }, POIDS_X = 100, POIDS_F = 50;
const reussies = (E, cle) => Q[cle].filter(q => E.q[q.id] && E.q[q.id][0] > 0).length;
/** un niveau rapporte 60 % de ses points quand il est gagné, et 40 % quand chaque question a été réussie une fois */
const pointsNiv = (E, ep, c) => POIDS[c] * ((E.ep[ep][c].ok ? .6 : 0) + .4 * reussies(E, ep + c) / Q[ep + c].length);
const pointsEp = (E, ep) => (E.ep[ep].vu ? POIDS.v : 0) + ['f', 'm', 'd', 'l'].reduce((s, c) => s + pointsNiv(E, ep, c), 0) + (copieOk(E, ep) ? POIDS.c : 0);
const arrondi = (p, t) => p >= t - 1e-6 ? 100 : Math.min(99, Math.floor(p / t * 100 + 1e-6));
const pourcentEp = (E, ep) => arrondi(pointsEp(E, ep), 100);
const pourcent = E => arrondi([1, 2, 3].reduce((s, n) => s + pointsEp(E, n), 0) + (E.x.ok ? POIDS_X : 0) + (copieOk(E, 'F') ? POIDS_F : 0), 300 + POIDS_X + POIDS_F);
const statistiques = E => CHAPITRES.map(c => ({ k: c.stat, v: c.pret ? 50 + Math.floor(49 * pourcent(E) / 100) : 50, pret: !!c.pret, titre: c.titre }));
const noteDe = E => Math.round(statistiques(E).reduce((s, x) => s + x.v, 0) / CHAPITRES.length);

/* ---------- maillots et ballons ---------- */
const TENUES = [
  { id: 'domicile', nom: 'Domicile', k: { c1: '#fbfbf4', c2: '#4fb3e8', m: 'manches', short: '#fbfbf4', bas: '#fbfbf4', bas2: '#4fb3e8', pieds: '#f0512d', c3: '#4fb3e8', manche: '#4fb3e8' } },
  { id: 'exterieur', nom: 'Extérieur', k: { c1: '#1f2a4d', c2: '#ffd23e', m: 'echarpe', short: '#1f2a4d', bas: '#1f2a4d', bas2: '#ffd23e', pieds: '#ffd23e', manche: '#1f2a4d' } },
  { id: 'bleu', nom: 'Bleu, blanc, rouge', k: { c1: '#2b5fd9', c2: '#fbfbf4', m: 'bande', short: '#fbfbf4', bas: '#e0412f', bas2: '#fbfbf4', pieds: '#20202c', manche: '#2b5fd9' } },
  { id: 'city', nom: 'Le city', k: { c1: '#f07b2c', c2: '#2a2f3d', m: 'eclats', short: '#2a2f3d', bas: '#f07b2c', bas2: '#2a2f3d', pieds: '#6cc067', manche: '#2a2f3d' }, si: 'Gagne le Facile de l’épisode 1', ok: E => E.ep[1].f.ok },
  { id: 'gazon', nom: 'Gazon', k: { c1: '#3f9d4c', c2: '#fbfbf4', m: 'cerceaux', short: '#fbfbf4', bas: '#3f9d4c', bas2: '#fbfbf4', pieds: '#20202c', manche: '#3f9d4c' }, si: 'Gagne le Moyen de l’épisode 1', ok: E => E.ep[1].m.ok },
  { id: 'retro', nom: 'Rétro', k: { c1: '#d8352f', c2: '#20202c', m: 'raies', short: '#20202c', bas: '#20202c', bas2: '#d8352f', pieds: '#fbfbf4' }, si: 'Gagne le Moyen de l’épisode 2', ok: E => E.ep[2].m.ok },
  { id: 'quartiers', nom: 'Quartiers', k: { c1: '#f3b6c8', c2: '#20202c', m: 'quartiers', short: '#20202c', bas: '#f3b6c8', bas2: '#20202c', pieds: '#fbfbf4' }, si: 'Gagne le Moyen de l’épisode 3', ok: E => E.ep[3].m.ok },
  { id: 'soir', nom: 'Coucher de soleil', k: { c1: '#5a3f98', c2: '#f79a4c', m: 'fondu', short: '#3a2a6a', bas: '#f79a4c', bas2: '#5a3f98', pieds: '#ffd23e', manche: '#5a3f98' }, si: 'Gagne un match Difficile', ok: E => [1, 2, 3].some(n => E.ep[n].d.ok) },
  { id: 'damier', nom: 'Damier', k: { c1: '#fbfbf4', c2: '#e0412f', m: 'damier', short: '#fbfbf4', bas: '#2b5fd9', bas2: '#fbfbf4', pieds: '#2b5fd9', manche: '#e0412f' }, si: 'Gagne les trois Difficile', ok: E => [1, 2, 3].every(n => E.ep[n].d.ok) },
  { id: 'mur', nom: 'Le Mur', k: { c1: '#c65a3c', c2: '#e9c9a8', m: 'briques', short: '#7c2f22', bas: '#c65a3c', bas2: '#e9c9a8', pieds: '#20202c', manche: '#c65a3c' }, si: 'Gagne un match Légende', ok: E => [1, 2, 3].some(n => E.ep[n].l.ok) },
  { id: 'toge', nom: 'La toge d’Euclide', k: { c1: '#f4eedb', c2: '#c9a24a', m: 'uni', short: '#f4eedb', bas: '#f4eedb', bas2: '#c9a24a', pieds: '#8a5a2b', toge: 1 }, si: 'Bats Euclide à Alexandrie', ok: E => E.x.ok },
  { id: 'or', nom: 'Tenue en or', k: { c1: '#ffd23e', c2: '#d08e1c', m: 'chevron', short: '#20202c', bas: '#ffd23e', bas2: '#20202c', pieds: '#fbfbf4', manche: '#ffd23e', c3: '#20202c' }, si: 'Termine le chapitre à 100 %', ok: E => pourcent(E) === 100 }
];
const BALLONS = [
  { id: 'blanc', nom: 'Classique', c: ['#fffdf5', '#2a3040'] },
  { id: 'orange', nom: 'Neige', c: ['#ff8a3c', '#5a2410'], si: 'Réussis un décrassage à 3 sur 3', ok: E => E.deca.parfait > 0 },
  { id: 'ciel', nom: 'Grand bleu', c: ['#7cc9f2', '#1c4a78'], si: 'Marque 8 buts d’affilée', ok: E => E.serieMax >= 8 },
  { id: 'nuit', nom: 'Nocturne', c: ['#3a4470', '#ffd23e'], si: 'Marque 50 buts en tout', ok: E => E.buts >= 50 },
  { id: 'rose', nom: 'Bonbon', c: ['#ff9ec2', '#8a2450'], si: 'Fais valider deux copies', ok: E => ['1', '2', '3', 'F'].filter(k => copieOk(E, k)).length >= 2 },
  { id: 'or', nom: 'Doré', c: ['#ffd23e', '#7a4a12'], si: 'Marque les 5 tirs au niveau Légende', ok: E => [1, 2, 3].some(n => E.ep[n].l.m >= 5) }
];
const aTenue = (E, t) => !t.ok || !!t.ok(E);
const tenueDe = id => (TENUES.find(t => t.id === id) || TENUES[0]).k;
const ballonDe = id => (BALLONS.find(t => t.id === id) || BALLONS[0]).c;

/* ---------- choisir les questions d'un match ---------- */
/** d'abord celles qu'il n'a jamais réussies, puis celles qu'il a ratées, puis les autres ; et on varie les sujets */
function choisit(E, liste, n, r) {
  const poids = q => { const s = E.q[q.id] || [0, 0]; return (s[0] === 0 ? 0 : E.rev[q.id] ? 1 : 2) + r.x() * .9; };
  const file = liste.map(q => [poids(q), q]).sort((a, b) => a[0] - b[0]).map(x => x[1]), pris = [];
  while (pris.length < n && file.length) { let i = file.slice(0, 4).findIndex(q => !pris.length || q.no !== pris[pris.length - 1].no); if (i < 0) i = 0; pris.push(file.splice(i, 1)[0]); }
  return pris;
}
function questionsMatch(E, ep, c, r = tirage()) {
  if (c === 'x') { // la finale : 10 tirs, les trois épisodes mélangés, du Moyen vers le Difficile
    const m = [], d = []; for (const n of r.mel([1, 2, 3])) { m.push(...choisit(E, Q[n + 'm'], 2, r)); } const extra = r.mel([1, 2, 3]); for (const n of extra) d.push(...choisit(E, Q[n + 'd'], n === extra[0] ? 2 : 1, r));
    return [...r.mel(m), ...r.mel(d)];
  }
  const L = choisit(E, Q[ep + c], NIV[c].tirs, r); if (c === 'f') { const i = L.findIndex(q => { const t = q.f(tirage()).t; return t === 'but'; }); if (i > 0) L.unshift(L.splice(i, 1)[0]); } // on commence par viser le but
  return L;
}
/** le décrassage : 3 questions d'avant, les ratées d'abord */
function questionsDecrassage(E, j = jourDe(), r = tirage()) {
  const tout = Object.values(Q).flat(), dues = r.mel(tout.filter(q => E.rev[q.id] && E.rev[q.id].d <= j)).sort((a, b) => E.rev[a.id].d < E.rev[b.id].d ? -1 : 1).slice(0, 3);
  const connues = r.mel(tout.filter(q => /[fmd]\d/.test(q.id) && E.q[q.id] && E.q[q.id][0] > 0 && !dues.includes(q)));
  return r.mel([...dues, ...connues].slice(0, 3));
}
const decrassageDispo = (E, j = jourDe()) => E.deca.j !== j && E.jours.some(x => x < j) && questionsDecrassage(E, j).length === 3;

/* ---------- après chaque tir, après chaque match ---------- */
const ATTENTE = [1, 3, 7];
function noteTir(E, id, ok, j = jourDe()) {
  const s = E.q[id] || (E.q[id] = [0, 0]); s[ok ? 0 : 1]++; E.tirs++;
  if (ok) { E.buts++; E.serie++; E.serieMax = Math.max(E.serieMax, E.serie); const v = E.rev[id]; if (v && v.d <= j) { v.b++; if (v.b >= ATTENTE.length) delete E.rev[id]; else v.d = plusJours(j, ATTENTE[v.b]); } }
  else { E.serie = 0; E.rev[id] = { b: 0, d: plusJours(j, ATTENTE[0]) }; }
}
function donne(E, id, neufs, j = jourDe()) { if (!E.tro[id]) { E.tro[id] = j; neufs.push(id); } }
/** instantané de ce qui est ouvert, pour annoncer les nouveautés */
function photo(E) { const o = {}; for (const n of [1, 2, 3]) { o['e' + n] = episodeOuvert(E, n); for (const c of ['f', 'm', 'd', 'c', 'l']) o[n + c] = ouvert(E, n, c); } o.x = finaleOuverte(E); o.F = !!E.x.ok; for (const t of TENUES) o['t:' + t.id] = aTenue(E, t); for (const t of BALLONS) o['b:' + t.id] = aTenue(E, t); o.pc = pourcent(E); o.note = noteDe(E); o.stat = statistiques(E)[0].v; return o; }

/** m : {ep, c, buts, n, res:[1,0,...], indices, sujets} ; renvoie {gagne, avant, apres, trophees, ouvre} */
function finMatch(E, m, avant, j = jourDe()) {
  const T = [], cle = m.c === 'x' ? 'xx' : m.ep + m.c, N = m.c === 'x' ? E.x : m.c === 'deca' ? null : E.ep[m.ep][m.c], seuil = m.c === 'x' ? FINALE.seuil : m.c === 'deca' ? 2 : NIV[m.c].seuil, gagne = m.buts >= seuil;
  if (!E.jours.includes(j)) E.jours.push(j);
  if (N) { N.j++; N.m = Math.max(N.m, m.buts); if (gagne) N.ok = 1; }
  donne(E, 'debut', T, j);
  if (m.c === 'deca') { E.deca.j = j; if (m.buts === m.n) E.deca.parfait++; if (E.deca.parfait >= 5) donne(E, 'elephant', T, j); }
  else {
    if ('mdlx'.includes(m.c) && m.c !== 'x' && m.buts === m.n) donne(E, 'cinq', T, j);
    if (gagne && m.res[0] === 0) donne(E, 'remontada', T, j);
    if (gagne && E.perdu[cle]) donne(E, 'tetu', T, j);
    if (gagne) delete E.perdu[cle]; else E.perdu[cle] = 1;
    if (m.c === 'd' && gagne && !m.indices) donne(E, 'aveugle', T, j);
    if (m.c === 'l' && gagne) donne(E, 'mur', T, j);
    if (m.c === 'l' && m.buts === m.n) donne(E, 'lucarne', T, j);
    if (m.c === 'x' && gagne) donne(E, 'euclide', T, j);
  }
  if (E.serieMax >= 15) donne(E, 'serie', T, j);
  if (E.jours.length >= 5) donne(E, 'jours', T, j);
  if (pourcent(E) === 100) donne(E, 'platine', T, j);
  const apres = photo(E); return { gagne, seuil, avant, apres, trophees: T, ouvre: nouveautes(avant, apres) };
}
const nouveautes = (a, b) => Object.keys(b).filter(k => b[k] === true && !a[k]);

/* ---------- les copies et les codes du coach ---------- */
function hache(s) { let a = 0xdeadbeef ^ 41, b = 0x41c6ce57 ^ 41; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return 4294967296 * (2097151 & b) + (a >>> 0); }
const LETTRES = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const codeOk = c => hache('gradin nord|' + c) % 90000 + 10000 + ''; // ce que le coach envoie quand la copie est bonne
const PIN = 2575422828211603; // empreinte du code du coach, pas le code
const pinOk = p => hache('banc de touche|' + p) === PIN;
function nouvelleCopie(E, k, r = tirage()) { const n = COPIES[k].sujets.length, a = E.copies[k], s = a ? (a.s + 1) % n : 0; E.copies[k] = { code: k + 'ABCD'[s] + r.de([...LETTRES]) + r.de([...LETTRES]), s, ok: 0, r: a ? a.r : 0 }; return E.copies[k]; }
/** lit un code de copie tapé par le coach ; null s'il est mal formé */
function litCopie(c) { c = String(c).toUpperCase().replace(/[^A-Z0-9]/g, ''); const m = /^([123F])([ABCD])([A-Z2-9]{2})$/.exec(c); if (!m || !COPIES[m[1]] || !COPIES[m[1]].sujets['ABCD'.indexOf(m[2])]) return null; return { code: c, k: m[1], s: 'ABCD'.indexOf(m[2]) }; }
function valideCopie(E, k, j = jourDe()) {
  const avant = photo(E), T = []; if (!E.copies[k]) nouvelleCopie(E, k); E.copies[k].ok = 1; donne(E, 'stylo', T, j); if (String(k) === '2') donne(E, 'cqfd', T, j); if (pourcent(E) === 100) donne(E, 'platine', T, j);
  const apres = photo(E); return { avant, apres, trophees: T, ouvre: nouveautes(avant, apres) };
}
/** la copie est validée si tout l'essentiel y est, et au plus un oubli en tout */
const verdict = (grille, coches) => grille.every((g, i) => !g.e || coches[i]) && coches.filter(Boolean).length >= grille.length - 1;

/* ---------- le bilan lisible, et la sauvegarde à copier ---------- */
function sujetsARevoir(E, max = 4) { const S = {}; for (const q of Object.values(Q).flat()) { const s = E.q[q.id]; if (s && (E.rev[q.id] || s[0] === 0)) { const k = q.id[0] + '|' + q.no; S[k] = (S[k] || 0) + s[1]; } } return Object.entries(S).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, max).map(([k, n]) => { const [e, no] = k.split('|'); return { ep: +e, no, n }; }); }
function bilanTexte(E, j = jourDe()) {
  const L = [`LUCARNE, bilan de ${E.joueur && E.joueur.nom || 'mon joueur'} le ${j.split('-').reverse().join('/')}`, `Chapitre 1 : ${pourcent(E)} %, note ${statistiques(E)[0].v} sur 99, ${Object.keys(E.tro).length} trophée${Object.keys(E.tro).length > 1 ? 's' : ''} sur 14`, `${E.buts} but${E.buts > 1 ? 's' : ''} sur ${E.tirs} tir${E.tirs > 1 ? 's' : ''}, ${E.jours.length} jour${E.jours.length > 1 ? 's' : ''} de jeu`, ''];
  for (const e of EPISODES) { const p = E.ep[e.n], c = E.copies[e.n]; L.push(`Épisode ${e.n}, ${e.titre} : ${p.vu ? 'vidéo vue' : 'vidéo pas encore vue'}`); const t = NIVEAUX.filter(n => p[n.c].j).map(n => `${n.nom} ${p[n.c].m}/${n.tirs}${p[n.c].ok ? '' : ' (pas encore gagné)'}`); if (t.length) L.push('  ' + t.join(', ')); if (c) L.push(`  Copie ${c.code} : ${c.ok ? 'validée' : 'à corriger'}`); }
  if (E.x.j) L.push(`Finale : ${E.x.m}/${FINALE.tirs}${E.x.ok ? '' : ' (pas encore gagnée)'}`); if (E.copies.F) L.push(`Copie du chapitre ${E.copies.F.code} : ${E.copies.F.ok ? 'validée' : 'à corriger'}`);
  const S = sujetsARevoir(E, 5); if (S.length) L.push('', 'À revoir ensemble :', ...S.map(s => `- ${s.no} (épisode ${s.ep}), ${s.n} raté${s.n > 1 ? 's' : ''}`));
  return L.join('\n');
}
const enB64 = s => { const o = new TextEncoder().encode(s); let b = ''; for (const c of o) b += String.fromCharCode(c); return btoa(b); };
const deB64 = s => new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0)));
const exporte = E => { const t = enB64(JSON.stringify(E)); return `LUCARNE.${(hache(t) % 1679616).toString(36).padStart(4, '0')}.${t}.`; };
function importe(t) { const m = /LUCARNE\.([0-9a-z]{4})\.([A-Za-z0-9+/=]+)\./.exec(String(t).replace(/\s+/g, '')); if (!m || (hache(m[2]) % 1679616).toString(36).padStart(4, '0') !== m[1]) return null; try { return repare(JSON.parse(deB64(m[2]))); } catch (e) { return null; } }

/* ---------- ranger et retrouver la partie ---------- */
let memoireOk = true;
function charge() { try { const t = localStorage.getItem(CLE_SAUVE); localStorage.setItem(CLE_SAUVE + '.test', '1'); localStorage.removeItem(CLE_SAUVE + '.test'); return t ? repare(JSON.parse(t)) : partieVide(); } catch (e) { memoireOk = false; return partieVide(); } }
/** Safari oublie ce qu'une page encadrée enregistre dès qu'on le ferme (règle de WebKit sur les pages tierces) */
const partieFragile = () => { if (!memoireOk) return true; try { const u = navigator.userAgent, encadre = window.top !== window.self; return encadre && (/iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1) || (/Safari/.test(u) && !/Chrome|Chromium|Android/.test(u))); } catch (e) { return false; } };
function sauve(E) { try { localStorage.setItem(CLE_SAUVE, JSON.stringify(E)); memoireOk = true; } catch (e) { memoireOk = false; } return memoireOk; }

if (typeof module !== 'undefined') module.exports = { partieVide, repare, ouvert, episodeOuvert, finaleOuverte, pourcent, pourcentEp, statistiques, noteDe, TENUES, BALLONS, aTenue, questionsMatch, questionsDecrassage, decrassageDispo, noteTir, finMatch, photo, codeOk, pinOk, hache, nouvelleCopie, litCopie, valideCopie, verdict, bilanTexte, sujetsARevoir, exporte, importe, jourDe, plusJours, reussies, JOUEUR0 };
