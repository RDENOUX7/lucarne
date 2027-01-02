/* LUCARNE : les écrans */
'use strict';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const boite = $('#jeu'), hote = $('#ecran');
let E = charge(), ecran = null, enRoute = false;
window.__calme = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const LJ = () => boite.clientWidth, HJ = () => boite.clientHeight, PX = () => taillePixel(LJ());
const attend = ms => new Promise(ok => setTimeout(ok, ms));
const garde = () => { sauve(E); };
const dessinJoueur = (j = E.joueur || JOUEUR0) => habille(j);
const nomJoueur = () => (E.joueur && E.joueur.nom) || 'Toi';
const figureJoueur = (o = {}) => figure({ ...optsJoueur(dessinJoueur()), s: 1, pose: POSES.debout, ...o });
const duree = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const pluriel = (n, m, p = m + 's') => `${nb(n)} ${n > 1 ? p : m}`;

/* ---------- une toile posée dans la page, à la taille des pixels du jeu ---------- */
function poseToile(buf, cl = '', e = 1) { const c = buf.toile ? buf.toile() : buf; c.className = cl; c.style.width = `calc(var(--p)*${(c.lw || c.width) * e})`; c.style.height = `calc(var(--p)*${(c.lh || c.height) * e})`; c.setAttribute('aria-hidden', 'true'); return c; }
/** une toile qui sert de décor à tout l'écran */
function decor(buf) { const p = PX(), c = buf.toile ? buf.toile() : buf; c.className = 'scene'; c.style.width = c.lw * p + 'px'; c.style.height = c.lh * p + 'px'; c.setAttribute('aria-hidden', 'true'); return c; }
const fond = (nom, ...a) => decor(FONDS[nom](Math.ceil(LJ() / PX()), Math.ceil(HJ() / PX()), ...a));

/* ---------- transition : des carrés qui ferment puis ouvrent l'écran ---------- */
const Volet = {
  t: $('#volet'),
  async joue(ferme) {
    const p = PX() * 1, c = 14, W = Math.ceil(LJ() / p), H = Math.ceil(HJ() / p), t = this.t; if (t.width !== W || t.height !== H) { t.width = W; t.height = H; t.style.width = W * p + 'px'; t.style.height = H * p + 'px'; }
    const g = t.getContext('2d'), nx = Math.ceil(W / c) + 1, ny = Math.ceil(H / c) + 1, d0 = performance.now(), D = window.__calme ? 1 : 230;
    await new Promise(ok => { const pas = () => { const k = Math.min(1, (performance.now() - d0) / D), u = ferme ? k : 1 - k; g.clearRect(0, 0, W, H); g.fillStyle = ENCRE; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const r = Math.min(1, Math.max(0, u * 2 - (i / nx * .4 + j / ny * .6))) * c; if (r > 0) { const s = Math.ceil(r / 2) * 2; g.fillRect(i * c - (s >> 1), j * c - (s >> 1), s, s); } } if (k < 1) requestAnimationFrame(pas); else ok(); }; pas(); });
  }
};

/* ---------- aller d'un écran à l'autre ---------- */
const PARENT = { scene: 'terrain', video: 'episode', copie: 'episode', corrige: 'coach', saison: 'trophees', semaine: 'flamme', erreurs: 'flamme' }; // les autres écrans reviennent au terrain
let flammeAVoir = null; // la flamme vient de s'allumer : on la montre en quittant le résultat
async function va(nom, arg) {
  if (enRoute) return; enRoute = true; if (flammeAVoir && ['terrain', 'episode', 'finale', 'match', 'vestiaire', 'trophees', 'coach', 'bonus', 'erreurs', 'histoire'].includes(nom)) { const fl = flammeAVoir; flammeAVoir = null; arg = { fl, suite: [nom, arg] }; nom = 'flamme'; }
  try { await Volet.joue(true); monte(nom, arg); await Volet.joue(false); } finally { enRoute = false; }
  if (ecran && ecran.apres) ecran.apres(); premiereFois();
}
function monte(nom, arg) {
  if (ecran && ecran.ferme) ecran.ferme(); if (!surPlace) { fermeDialogue(); $$('.pardessus').forEach(p => p.fin && p.fin(1)); } $('#bulle').className = ''; hote.textContent = ''; ecran = { nom, arg };
  const s = document.createElement('section'); s.className = `ecran on e-${nom}`; hote.append(s); ecran.s = s;
  try { Object.assign(ecran, ECRANS[nom](s, arg) || {}); typo(s); } catch (e) { console.error(e); if (nom === 'terrain' || !(E.joueur && E.joueur.nom)) throw e; monte('terrain'); } // un écran qui coince ne bloque pas le jeu
}
/** redessine l'écran (le téléphone a changé de taille) : ce qui est ouvert par-dessus reste ouvert */
let surPlace = false;
const refais = () => { if (!ecran) return; surPlace = true; try { monte(ecran.nom, ecran.arg); } finally { surPlace = false; } $$('.pardessus').forEach(p => p.refait && p.refait(ecran.s)); };

/* ---------- morceaux communs ---------- */
const bouton = (txt, cl = '', attrs = '') => `<button class="pan btn ${cl}" ${attrs}>${txt}</button>`;
const btSon = () => `<button class="pan carre" data-son aria-label="${E.reg.son ? 'Couper le son' : 'Remettre le son'}">${imgIcone(E.reg.son ? 'son' : 'muet')}</button>`;
const haut = (titre, sous, retour) => `<header class="haut">${retour ? `<button class="pan carre" data-va="${retour}" aria-label="Retour">${imgIcone('retour')}</button>` : ''}<div class="pan titre"><h1>${titre}</h1>${sous ? `<p>${sous}</p>` : ''}</div>${btSon()}</header>`;
const nav = ici => `<nav class="nav" aria-label="Menu">${[['terrain', 'Terrain', 'terrain'], ['vestiaire', 'Vestiaire', 'maillot'], ['trophees', 'Trophées', 'coupe'], ['coach', 'Coach', 'coach']].map(([v, n, i]) => `<button class="pan ${v === ici ? 'ici' : ''}" data-va="${v}"${v === ici ? ' aria-current="page"' : ''}>${imgIcone(i)}<span>${n}</span>${v === 'vestiaire' && nouveauxObjets().length ? '<i class="pt"></i>' : ''}</button>`).join('')}</nav>`;
/** les objets gagnés par un exploit et pas encore vus au vestiaire (clés « rayon:id ») */
const nouveauxObjets = () => COLLECTION.filter(([r, o]) => o.ok && !E.montre.includes(r + ':' + o.id) && possede(E, r, o)).map(([r, o]) => r + ':' + o.id);
const sousPieces = (n, e = 1) => `<span class="sous">${nb(n)}${imgIcone('piece', e)}</span>`;

/** jamais de « : » ni de « ! » tout seul au début d'une ligne : des espaces insécables dans tout le texte d'un bloc */
function typo(el) { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) { const v = n.nodeValue; if (/ [:;?!»]|« /.test(v)) n.nodeValue = v.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); } return el; }

/** petit message qui passe */
let minBulle; function bulle(t, d = 2600, ou = '') { const b = $('#bulle'); b.innerHTML = `<div class="pan">${t}</div>`; typo(b); b.style.bottom = ''; b.className = 'on ' + ou; vueBulle = performance.now(); clearTimeout(minBulle); minBulle = setTimeout(() => { b.className = ''; }, d); }

/** boîte de dialogue ; renvoie la valeur du bouton choisi */
function dialogue(titre, corps, boutons, o = {}) {
  fermeDialogue(); return new Promise(ok => {
    const v = document.createElement('div'); v.id = 'dialogue'; v.innerHTML = `<div class="pan" role="dialog" aria-modal="true" aria-label="${brut(titre)}"><h2>${titre}</h2><div class="corps">${corps}</div><div class="pied">${boutons.map(([t, c], i) => bouton(t, c || '', `data-i="${i}"`)).join('')}</div></div>`;
    boite.append(typo(v)); v.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { const r = boutons[b.dataset.i][2]; Son.joue('touche'); if (o.verifie && !o.verifie(r, v)) return; v.remove(); ok(r); } }); if (o.pret) o.pret(v); const f = $('input,textarea,.pied button', v); if (f && !o.sansFocus) f.focus({ preventScroll: true });
  });
}
function fermeDialogue() { const d = $('#dialogue'); if (d) { if (d.fin) d.fin(); else d.remove(); } }

async function copieTexte(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) { /* on essaie autrement */ }
  const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;left:0;top:0;opacity:0'; document.body.append(a); a.select(); a.setSelectionRange(0, t.length); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } a.remove(); return ok;
}
async function envoie(t, quoi = 'Message') { if (await copieTexte(t)) { Son.joue('ok'); bulle(`${quoi} ${quoi === 'Sauvegarde' ? 'copiée. Colle-la' : 'copié. Colle-le'} dans un SMS ou sur WhatsApp.`, 3400); } else dialogue(quoi, `<p>Appuie longtemps sur le texte pour le copier.</p><textarea class="long" readonly>${t.replace(/</g, '&lt;')}</textarea>`, [['Fermer', 'or', 1]], { sansFocus: 1 }); }

/* ---------- gestes valables partout ---------- */
let vueBulle = 0; boite.addEventListener('pointerdown', () => { Son.reveille(); if (performance.now() - vueBulle > 350) $('#bulle').className = ''; }, { capture: true });
for (const g of ['pointerup', 'click', 'keydown']) document.addEventListener(g, () => Son.reveille(), { capture: true }); // l'iPhone ne réveille le son que sur ces gestes
boite.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if ('son' in b.dataset) { E.reg.son = E.reg.musique = E.reg.son ? 0 : 1; garde(); Son.regle(E.reg); $$('[data-son]').forEach(x => { x.innerHTML = imgIcone(E.reg.son ? 'son' : 'muet'); x.setAttribute('aria-label', E.reg.son ? 'Couper le son' : 'Remettre le son'); }); Son.joue('touche'); return; }
  if (b.dataset.va) { Son.joue('touche'); if (b.getAttribute('aria-current')) return; const [n, a] = b.dataset.va.split(':'); va(n, a && +a ? +a : a); }
});

/* =====================================================================================
   LES ÉCRANS
   ===================================================================================== */
const ECRANS = {};

/* ---------- titre ---------- */
ECRANS.titre = s => {
  s.innerHTML = `<canvas class="scene"></canvas><h1 class="sr">Lucarne</h1><div class="logo"></div><p class="saison"><span class="pan">${saisonDe(CHAPITRES[E.chv - 1]) === 2 ? 'Saison 2 : Géométrie' : 'Saison 1 : Nombres et calculs'}</span></p><button class="invite"><span>Touche pour tirer</span></button>`;
  const sc = new Scene($('.scene', s)), W = Math.ceil(LJ() / PX()), j = E.joueur || JOUEUR0; sc.ballonCol = ballonDe(j.ballon); sc.fete = j.fete; sc.prepare({ 2: 8, 3: 11, 4: 16, 5: 21, 6: 27, 7: 33 }[E.chv] || 3, distribue(dessinJoueur(), equipeDe(E), 'barca'), LJ(), HJ(), Math.max(206, HJ() * .32)); sc.demarre(); sc.chauffe();
  $('.logo', s).append(poseToile(peintLogo(Math.min(1, (W - 8) / 187)))); let tire = 0;
  const suite = () => va(E.joueur && E.joueur.nom ? 'terrain' : 'vestiaire', E.joueur && E.joueur.nom ? undefined : 'premier');
  $('.invite', s).addEventListener('click', async () => { if (tire++) { if (tire > 2) suite(); return; } $('.invite span', s).hidden = true; await attend(60); sc.joue(1, { z: 'HD' }, { elan: () => Son.joue('elan', .7), frappe: () => { Son.joue('frappe'); vibre(18); }, bien: () => Son.joue('but') }).then(suite); });
  return { ferme: () => sc.arrete(), redim: 1 };
};

/* ---------- le terrain : la carte du chapitre ---------- */
const NOEUDS = {
  1: [{ u: -.52, v: .86, ep: 1 }, { u: .5, v: .6, ep: 2 }, { u: -.56, v: .37, ep: 3 }, { u: 0, v: .07, finale: 1 }],
  2: [{ u: -.55, v: .94, ep: 4 }, { u: .52, v: .785, ep: 5 }, { u: -.57, v: .62, ep: 6 }, { u: .56, v: .425, ep: 7 }, { u: -.62, v: .2, ep: 8 }, { u: 0, v: .06, finale: 1 }],
  3: [{ u: -.55, v: .93, ep: 9 }, { u: .54, v: .73, ep: 10 }, { u: -.58, v: .5, ep: 11 }, { u: .58, v: .26, ep: 12 }, { u: 0, v: .06, finale: 1 }],
  4: [{ u: -.55, v: .94, ep: 13 }, { u: .56, v: .745, ep: 14 }, { u: -.57, v: .59, ep: 15 }, { u: .56, v: .41, ep: 16 }, { u: -.62, v: .2, ep: 17 }, { u: 0, v: .06, finale: 1 }],
  5: [{ u: .54, v: .94, ep: 18 }, { u: -.55, v: .785, ep: 19 }, { u: .56, v: .61, ep: 20 }, { u: -.57, v: .42, ep: 21 }, { u: .62, v: .2, ep: 22 }, { u: 0, v: .06, finale: 1 }],
  6: [{ u: -.55, v: .93, ep: 23 }, { u: .54, v: .73, ep: 24 }, { u: -.58, v: .5, ep: 25 }, { u: .58, v: .26, ep: 26 }, { u: 0, v: .06, finale: 1 }],
  7: [{ u: -.52, v: .93, ep: 27 }, { u: .6, v: .68, ep: 28 }, { u: -.56, v: .36, ep: 29 }, { u: 0, v: .07, finale: 1 }],
  8: [{ u: .55, v: .93, ep: 30 }, { u: -.56, v: .73, ep: 31 }, { u: .6, v: .47, ep: 32 }, { u: -.58, v: .25, ep: 33 }, { u: 0, v: .06, finale: 1 }]
};
const COUL = { f: '#6cc067', m: '#4fb3e8', d: '#f79a4c', c: '#fbf3dc', l: '#e0412f', v: '#ffd23e' };
/** 0 fermé, 1 ouvert, 2 gagné */
const etatNoeud = (n, C) => n.bt ? 0 : n.finale ? (E[C.fin].ok ? 2 : finaleOuverte(E, C.n) ? 1 : 0) : E.ep[n.ep].m.ok ? 2 : episodeOuvert(E, n.ep) ? 1 : 0;
/** le point de la carte à jouer maintenant : le premier dont le Moyen n'est pas gagné, sinon la finale, sinon ce qui manque aux 100 % */
function aFaire(C) { const N = NOEUDS[C.n], m = N.findIndex(n => n.ep && !E.ep[n.ep].m.ok); if (m >= 0) return episodeOuvert(E, N[m].ep) ? m : undefined; if (!C.fin) { const q = N.findIndex(n => n.ep && pourcentEp(E, n.ep) < 100); return q < 0 ? undefined : q; } if (!E[C.fin].ok) return N.length - 1; const p = N.findIndex(n => n.ep && pourcentEp(E, n.ep) < 100); return p < 0 ? N.length - 1 : p; }
const pastilles = n => `<span class="past" aria-label="${pourcentEp(E, n)} %">${['f', 'm', 'd', 'c', 'l'].map(c => { const ok = c === 'c' ? copieOk(E, n) : E.ep[n][c].ok; return `<i style="--c:${COUL[c]}" class="${ok ? 'ok' : ''}"></i>`; }).join('')}</span>`;
/** le nom du gardien de la finale ; dans : au milieu d'une phrase */
const nomBoss = (C, dans) => dans ? GARDIENS[C.boss].nom.replace(/^Al-/, 'al-') : GARDIENS[C.boss].nom;
ECRANS.terrain = s => {
  const ch = CHAPITRES[E.chv - 1], N = NOEUDS[ch.n] || NOEUDS[1], pc = pourcent(E, ch.n), suivant = CHAPITRES[ch.n], neuf = suivant && suivant.pret && episodeOuvert(E, suivant.eps[0]) && !E.ep[suivant.eps[0]].vu;
  s.innerHTML = `<canvas class="scene"></canvas><header class="haut chap"><button class="pan carre versmonde" data-va="monde" aria-label="La carte du monde : choisir la saison et le chapitre">${imgIcone('monde')}${neuf ? '<i class="pt"></i>' : ''}</button><div class="pan titre chapi"><div><p>${nomCh(ch)}</p><h1 class="${(ch.court || ch.titre).length > 16 ? 'long' : ''}">${ch.court || ch.titre}</h1></div>${ch.pret ? `<b>${pc}<small>%</small></b>` : ''}</div>${btSon()}</header><div class="noeuds"></div>${nav('terrain')}`;
  const c = new Carte($('.scene', s)), basse = $('.nav', s).offsetHeight, h0 = $('.haut', s).offsetHeight; $('.chapi', s).addEventListener('click', () => { Son.joue('touche'); va('monde'); });
  const et = ch.pret ? N.map(n => etatNoeud(n, ch)) : N.map(() => 0); bilanDuJour(); const bande = bandeJour(s); const fragile = ch.pret && E.tirs > 0 && partieFragile(); if (fragile) { const d = document.createElement('button'); d.className = 'pan decra sauve'; d.innerHTML = `${imgIcone('cadenas', 1.4)}<span><b>Copie ta sauvegarde</b><small>Ici, la partie s’efface quand tu fermes le navigateur</small></span><em>▶</em>`; bande.before(d); d.addEventListener('click', () => envoie(exporte(E), 'Sauvegarde')); } const rappel = ch.pret && !fragile ? rappelHistoire(saisonDe(ch)) : null; if (rappel) bande.before(rappel);
  c.prepare(LJ(), HJ(), h0 - 6, basse + 4 + bande.offsetHeight + 6 + (fragile || rappel ? $('.decra', s).offsetHeight + 4 : 0), N, et, dessinJoueur(), ch.n, ch.boss || (ch.fin ? 'mur' : '')); c.ballonCol = ballonDe(E.joueur.ballon); Son.ambiance('menu', .32);
  if (!ch.pret) { c.rend(0); s.classList.add('bientot'); $('.noeuds', s).innerHTML = `<div class="pan chantier"><h2>Bientôt</h2><p>Les vidéos de ce chapitre sont déjà prêtes. Ses matchs arrivent.</p>${bouton('Ouvrir la carte du monde', 'or', 'data-un')}</div>`; $('[data-un]', s).addEventListener('click', () => { Son.joue('touche'); va('monde'); }); return { redim: 1 }; }
  c.courant = aFaire(ch); c.demarre(); const serre = N.length > 4;
  $('.noeuds', s).classList.toggle('serre', serre);
  $('.noeuds', s).innerHTML = N.map((n, i) => {
    const [x, y, k] = c.pos(i), o = et[i], p = c.px, ici = c.courant === i ? 'ici' : '';
    if (n.finale && n.bt) return `<button class="noeud fin clos" style="left:${x}px;top:${y - 46 * p}px;--h:${42 * p}px" data-n="${i}"><span class="pan">${imgIcone('cadenas')}<b>La finale</b><small>bientôt</small></span></button>`; if (n.bt) return `<button class="noeud clos" style="left:${x}px;top:${y - 44 * k * p}px;--h:${46 * k * p}px" data-n="${i}"><span class="pan"><b>${imgIcone('cadenas')}${n.bt}</b><small>épisode ${n.n}, bientôt</small></span></button>`;
    if (n.finale) return `<button class="noeud fin ${o ? 'va' : 'clos'} ${ici}" style="left:${x}px;top:${y - 46 * p}px;--h:${42 * p}px" data-n="${i}"><span class="pan">${o ? '' : imgIcone('cadenas')}<b>La finale</b><small>${o === 2 ? `${nomBoss(ch)} battu${(u => !u ? `, ${E[ch.fin].m} sur ${FINALE.tirs}` : u.tab ? ' aux tirs au but' : `, ${u.n} à ${u.e}`)(E.une[ch.fin])}` : 'contre ' + nomBoss(ch, 1)}</small></span></button>`;
    const e = EPISODES[n.ep - 1]; return `<button class="noeud ${o ? 'va' : 'clos'} ${ici}" style="left:${x}px;top:${y - 44 * k * p}px;--h:${46 * k * p}px" data-n="${i}"><span class="pan"><b>${o ? `${e.n}. ` : imgIcone('cadenas')}${e.titre}</b>${o ? pastilles(e.n) : `<small>épisode ${e.n}</small>`}</span></button>`;
  }).join('');
  { // une étiquette ne sort pas de l'écran ; si elles se gênent ou cachent une tête (petit écran), elles passent sur une ligne
    const B = $$('.noeud', s), haut_ = s.querySelector('.decra') || bande, X = B.map(b => parseFloat(b.style.left)), y0 = s.getBoundingClientRect().top, cale = () => B.forEach((b, i) => { const m = b.offsetWidth / 2 + 7; b.style.left = Math.min(LJ() - m, Math.max(m, X[i])) + 'px'; }); cale();
    const R = B.map(b => { const r = b.firstElementChild.getBoundingClientRect(); return [r.left, r.top - y0, r.right, r.bottom - y0]; }), T = N.map((n, i) => { const [x, y, k] = c.pos(i), q = c.px * k; return n.finale ? null : [x - 6 * q, y - 41 * q, x + 6 * q, y - 29 * q]; }), croise = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
    if (R.some((r, i) => R.some((q, j) => j > i && croise(r, q)) || T.some((t, j) => t && j !== i && croise(r, t)))) { $('.noeuds', s).classList.add('tasse'); N.forEach((n, i) => { const e = n.ep && EPISODES[n.ep - 1]; if (e && e.court && et[i]) $('b', B[i]).textContent = `${e.n}. ${e.court}`; }); cale(); }
    const yj = haut_.getBoundingClientRect().top - 3; B.forEach(b => { const d = b.firstElementChild.getBoundingClientRect().bottom - yj; if (d > 0) b.style.top = parseFloat(b.style.top) - d + 'px'; }); // jamais sous la bande du jour
  }
  $('.noeuds', s).addEventListener('click', e => {
    const b = e.target.closest('[data-n]'); if (!b) return; const i = +b.dataset.n, n = N[i];
    if (n.bt) { Son.joue('non'); return bulle(n.finale ? 'La finale de ce chapitre arrive bientôt.' : `L’épisode\u00a0${n.n} arrive bientôt dans le jeu. Sa vidéo est déjà prête.`); }
    if (!et[i]) { Son.joue('non'); bulle(ch.sai && ch.no === 1 && n.ep === ch.eps[0] ? `Gagne le match Moyen de l’épisode\u00a0${n.ep - 1} pour ouvrir la saison ${ch.sai}. Ton coach peut aussi te l’ouvrir.` : n.finale ? `Gagne le match Moyen des ${['', '', '', 'trois', 'quatre', 'cinq'][ch.eps.length]} épisodes pour défier ${nomBoss(ch, 1)}.` : n.ep === ch.eps[0] ? `Gagne le match Moyen de l’épisode\u00a0${n.ep - 1} pour ouvrir ce chapitre.` : `Gagne le match Moyen de l’épisode\u00a0${n.ep - 1} pour ouvrir celui-ci.`); return; }
    Son.joue('touche'); if (n.finale) va('finale', ch.n); else va('episode', n.ep);
  });
  setTimeout(() => { if (ecran && ecran.s === s && !$('#dialogue') && !$('.pardessus')) arrivee(s); }, 500);
  return { ferme: () => c.arrete(), redim: () => { const f = $('.fiche.defi', s); refais(); if (f) feuilleDefi(ecran.s); } };
};
/** une seule fois, à la première ouverture après la mise à jour : ce qui a changé depuis la version qu'il avait */
async function nouveautes_() {
  const v = E.nouv, k = Object.keys(ACTIONS).filter(k => ACTIONS[k].c !== 'fin').length; E.nouv = 7; garde(); Son.joue('ouvre');
  const li = (ic, t, d) => `<li>${imgIcone(ic, 1.4)}<span><b>${t}</b>${d}</span></li>`, chap = n => { const C = CHAPITRES[n - 1]; return li('terrain', `Le ${nomChDans(C)}`, episodeOuvert(E, C.eps[0]) ? 'Il est ouvert : touche la carte du monde, en haut du terrain.' : `Il s’ouvre quand tu gagnes le Moyen de l’épisode ${C.eps[0] - 1}.`); };
  const plus = v < 4 ? [16, 19] : v < 5 ? [12, 15] : v < 6 ? [8, 10] : [4, 5]; // actions et célébrations arrivées depuis sa version
  const deb = v < 2 ? 2 : v < 4 ? 3 : v < 5 ? 4 : v < 6 ? 5 : 6; // premier chapitre qu'il ne connaît pas
  const L = [deb === 6 ? chap(6) : li('terrain', `Les chapitres ${deb} à 6 de la saison 1`, 'Chacun s’ouvre quand tu gagnes le Moyen de l’épisode juste avant.'), li('etoile', 'Trois façons de répondre', 'Retourner le signe, remplir un tableau, colorier les solutions.'), ...(v < 3 ? [li('ballon', `${k} actions de match`, 'Passes, arrêts, tacles, retournés. Et le score est vrai : un but encaissé, ça compte.'), li('fete', `${GESTES.length} célébrations`, 'Du SIUUU au griddy. Certaines sont très dures à avoir.'), li('copain', `${RECRUES.filter(o => o.ok || o.prix).length} joueurs à recruter`, 'Ils jouent avec toi : ils centrent, tu leur fais des passes.')] : [li('ballon', `${plus[0]} actions de plus`, 'Dont le piège du hors-jeu, le penalty à deux, et ton gardien qui monte marquer.'), li('coupe', 'La finale de Londres', 'Contre Thomas Harriot. Et si tu as les six coupes, une surprise t’attend.'), li('fete', `${plus[1]} célébrations de plus`, 'Dont le griddy, la ola… et une qui roule.')])];
  const r = await dialogue('Du nouveau !', `<ul class="neufs">${L.join('')}</ul>`, [['C’est parti', 'or', 2]]); return r;
}

/* ---------- un épisode : la vidéo, puis les matchs ---------- */
const FERME = { va: 'Gagne le Moyen', f: 'Regarde la vidéo d’abord', m: 'Gagne le Facile', d: 'Gagne le Moyen', c: 'Gagne le Difficile', l: 'Fais valider ta copie' };
/** les vidéos d'un épisode : une, ou deux parties */
const videosDe = ep => { const e = episodeDe(ep); return e.parties || [{ video: e.video, duree: e.duree, titre: e.titre }]; };
const cleVideo = (ep, p = 0) => episodeDe(ep).parties ? ep + 'ab'[p] : ep;
const segDe = (ep, p) => { const N = Math.ceil(videosDe(ep)[p].duree / 10); return ((E.ep[ep].seg || '').split('|')[p] || '').padEnd(N, '0').slice(0, N); };
const partieVue = (ep, p) => { const g = segDe(ep, p); return !!E.ep[ep].vu || g.split('1').length - 1 >= g.length * .75; };
/** la salle VAR : une affaire à juger, avec une preuve */
function billetVar(ep) { const A = E.ep[ep].va, o = ouvert(E, ep, 'va'); return `<button class="pan billet varb ${o ? '' : 'clos'} ${A.ok ? 'ok' : ''}" style="--c:#8fe8ff" data-c="va"><span class="vue">${imgIcone('ecran', 2)}</span><span class="mil"><b>La salle VAR</b><small>${o ? 'Une décision à vérifier, avec une preuve' : FERME.va}</small></span><span class="talon">${!o ? imgIcone('cadenas') : A.j ? `<b>${A.m}<i>/4</i></b><small>${A.ok ? 'classée' : 'à revoir'}</small>` : '<b class="jouer">▶</b><small>juger</small>'}</span></button>`; }
function billet(ep, n) {
  const o = ouvert(E, ep, n.c), L = E.ep[ep][n.c], cle = ep + n.c, faites = Q[cle].map(q => E.q[q.id] && E.q[q.id][0] > 0), tout = faites.every(Boolean);
  return `<button class="pan billet ${o ? '' : 'clos'} ${L.ok ? 'ok' : ''}" style="--c:${COUL[n.c]}" data-niv="${n.stade}" data-c="${n.c}"><span class="vue"></span><span class="mil"><b>${n.nom}</b><small>${o ? `${n.lieu} : ${pluriel(n.tirs - n.seuil, 'erreur permise', 'erreurs permises')}` : FERME[n.c]}</small>${o ? `<span class="faites" aria-label="${faites.filter(Boolean).length} questions réussies sur ${faites.length}">${faites.map(f => `<i class="${f ? 'ok' : ''}"></i>`).join('')}</span>` : ''}</span><span class="talon">${!o ? imgIcone('cadenas') : L.j ? `<b>${L.m}<i>/${n.tirs}</i></b>${L.ok ? (tout ? imgIcone('etoile') : '<small>gagné</small>') : '<small>à gagner</small>'}` : '<b class="jouer">▶</b><small>jouer</small>'}</span></button>`;
}
ECRANS.episode = (s, ep) => {
  const e = EPISODES[ep - 1], oc = ouvert(E, ep, 'c'), co = E.copies[ep], V = videosDe(ep), niv = c => nivDe(ep, c), kit = tenueDe(E.joueur.tenue);
  const ecrans = V.map((v, i) => { const vue = partieVue(ep, i); return `<button class="ecrangeant" data-p="${i}" aria-label="Voir la vidéo, ${duree(v.duree)}"><span class="cadre"><img src="img/${v.video}.png" alt="" draggable="false"><span class="pan dur ${vue ? 'vue' : ''}"><i></i>${vue ? 'Revoir' : duree(v.duree)}</span>${V.length > 1 ? `<span class="leg">${i + 1}. ${v.titre}</span>` : ''}</span><i></i><i></i></button>`; }).join('');
  s.append(fond('tribune', kit));
  s.insertAdjacentHTML('beforeend', `${haut(e.titre, `Épisode ${ep}`, 'terrain')}<div class="defile"><div class="ecrans ${V.length > 1 ? 'deux' : ''}">${ecrans}</div><div class="promesse pan"><p><b>${e.sujet}.</b> ${M(e.promesse)}</p><button class="pan btn petit" data-fiche>${imgIcone('feuille')}La fiche</button></div><div class="billets">${NIVEAUX.slice(0, 2).map(n => billet(ep, niv(n.c))).join('')}${aVar(ep) ? billetVar(ep) : ''}${billet(ep, niv('d'))}<button class="pan billet papier ${oc ? '' : 'clos'} ${copieOk(E, ep) ? 'ok' : ''}" data-copie data-c="c"><span class="vue">${imgIcone('feuille', 2)}</span><span class="mil"><b>La copie</b><small>${oc ? 'À rédiger sur feuille, corrigée par ton coach' : FERME.c}</small></span><span class="talon">${!oc ? imgIcone('cadenas') : copieOk(E, ep) ? imgIcone('stylo') + '<small>validée</small>' : co ? '<small>en attente</small>' : '<b class="jouer">▶</b><small>écrire</small>'}</span></button>${billet(ep, niv('l'))}</div>${Object.values(BONUS).filter(b => b.apres === ep).map(b => `<button class="pan decra bonusb" data-va="bonus:${b.n}">${imgIcone('copain', 1.4)}<span><b>Bonus : ${b.titre}</b><small>Une vidéo et un match amical${E.ep[b.n].a.ok ? ', déjà gagné' : ''}</small></span><em>▶</em></button>`).join('')}</div>`);
  $$('.billet[data-niv]', s).forEach(b => $('.vue', b).append(poseToile(vignetteStade(+b.dataset.niv, kit))));
  $('.ecrans', s).addEventListener('click', x => { const b = x.target.closest('[data-p]'); if (!b) return; Son.joue('touche'); va('video', cleVideo(ep, +b.dataset.p)); }); $('[data-fiche]', s).addEventListener('click', () => { Son.joue('papier'); ouvreFiche(ep); });
  $('.billets', s).addEventListener('click', x => { const b = x.target.closest('.billet'); if (!b) return; const c = b.dataset.c; if (!ouvert(E, ep, c)) { Son.joue('non'); bulle(FERME[c] + (c === 'f' ? '.' : ' pour l’ouvrir.')); return; } Son.joue('touche'); if (c === 'va') va('var', ep); else if (c === 'c') va('copie', String(ep)); else va('match', { ep, c }); });
  Son.ambiance('menu', .26); return { redim: 1 };
};

/** un épisode bonus : sa vidéo, sa fiche, et un match amical qui ne change pas le pourcentage */
ECRANS.bonus = (s, id) => {
  const e = BONUS[id], A = E.ep[id].a, vue = partieVue(id, 0), kit = tenueDe(E.joueur.tenue); s.append(fond('tribune', kit));
  s.insertAdjacentHTML('beforeend', `${haut(e.titre, 'Bonus', 'episode:' + e.apres)}<div class="defile"><div class="ecrans"><button class="ecrangeant" data-va="video:${id}" aria-label="Voir la vidéo, ${duree(e.duree)}"><span class="cadre"><img src="img/${e.video}.png" alt="" draggable="false"><span class="pan dur ${vue ? 'vue' : ''}"><i></i>${vue ? 'Revoir' : duree(e.duree)}</span></span><i></i><i></i></button></div><div class="promesse pan"><p><b>${e.sujet}.</b> ${M(e.promesse)}</p><button class="pan btn petit" data-fiche>${imgIcone('feuille')}La fiche</button></div><div class="billets"><button class="pan billet ${A.ok ? 'ok' : ''}" style="--c:${COUL.m}" data-ami><span class="vue"></span><span class="mil"><b>Match amical</b><small>${AMI.lieu} : une erreur permise</small></span><span class="talon">${A.j ? `<b>${A.m}<i>/${AMI.tirs}</i></b><small>${A.ok ? 'gagné' : 'à gagner'}</small>` : '<b class="jouer">▶</b><small>jouer</small>'}</span></button></div><p class="pan mot">Un match amical rapporte des pièces et un trophée. Il ne change pas ton pourcentage.</p></div>`);
  $('[data-ami] .vue', s).append(poseToile(vignetteStade(AMI.stade, kit))); $('[data-fiche]', s).addEventListener('click', () => { Son.joue('papier'); ouvreFiche(id); }); $('[data-ami]', s).addEventListener('click', () => { Son.joue('touche'); va('match', { ep: id, c: 'ami' }); });
  Son.ambiance('menu', .26); return { redim: 1 };
};

/** la fiche : l'essentiel de l'épisode sur une feuille */
function ouvreFiche(ep) {
  const d = document.createElement('div'); d.className = 'pardessus'; d.append(fond('table'));
  d.insertAdjacentHTML('beforeend', `<header class="haut"><div class="pan titre"><h1>La fiche</h1><p>${nomEp(ep)}, l’essentiel à savoir</p></div></header><div class="defile"><article class="bristol"><h2>${episodeDe(ep).sujet}</h2>${FICHES[ep].map(([t, L]) => `<h3>${M(t)}</h3><ul>${L.map(x => `<li>${M(x)}</li>`).join('')}</ul>`).join('')}</article></div><div class="bas fixe">${bouton('Ranger la fiche', 'or grand', 'data-ret')}</div>`);
  d.fin = () => d.remove(); $('[data-ret]', d).addEventListener('click', () => { Son.joue('touche'); d.fin(); }); boite.append(d);
}

/* ---------- la vidéo ---------- */
/** lecteur : depuis (seconde de départ), note (sujet), fini() ; suit ce qui a été vraiment regardé */
function lecteur(ep, o = {}) {
  const P = o.part || 0, e = videosDe(ep)[P], cle = cleVideo(ep, P), R = REPERES[cle], d = document.createElement('div'); d.className = 'lecteur'; document.body.classList.add('film');
  d.innerHTML = `<div class="tele"><video playsinline controls preload="metadata" poster="img/${e.video}.jpg" controlslist="nodownload"><source src="videos/${e.video}.mp4" type="video/mp4"></video></div><div class="outils">${bouton('Plein écran', 'petit nu', 'data-plein')}${bouton('Sous-titres', 'petit nu', 'data-st')}</div><p class="souci cache"></p><div class="reperes">${R.map(([t, n], i) => `<button class="pan" data-t="${t}" data-i="${i}"><small>${duree(t)}</small><span>${M(n)}</span></button>`).join('')}</div>`;
  const v = $('video', d), N = Math.ceil(e.duree / 10), deja = partieVue(ep, P); let seg = segDe(ep, P).split(''), dern = -1, dit = deja;
  const vu = () => { E.ep[ep].seg = videosDe(ep).map((_, i) => i === P ? seg.join('') : segDe(ep, i)).join('|'); if (!dit && partieVue(ep, P)) { dit = true; const tout = videosDe(ep).every((_, i) => partieVue(ep, i)); if (tout) E.ep[ep].vu = 1; garde(); if (o.vu) o.vu(tout); } };
  v.addEventListener('timeupdate', () => { const t = v.currentTime, i = Math.min(N - 1, Math.floor(t / 10)); if (!v.paused && !v.seeking) { seg[i] = '1'; if (i !== dern) { dern = i; vu(); garde(); } } let k = 0; R.forEach(([a], j) => { if (t >= a - .3) k = j; }); $$('.reperes button', d).forEach((b, j) => b.classList.toggle('ici', j === k)); });
  v.addEventListener('play', () => Son.ambiance(null)); v.addEventListener('ended', vu);
  const souci = t => { const p = $('.souci', d); p.textContent = t; p.classList.remove('cache'); }; $('source', v).addEventListener('error', () => souci('La vidéo ne se charge pas. Vérifie ta connexion, puis recharge la page.')); v.addEventListener('error', () => souci('La vidéo ne se charge pas. Vérifie ta connexion, puis recharge la page.'));
  const saute = t => { const f = () => { v.currentTime = t; const p = v.play(); if (p && p.catch) p.catch(() => {}); }; if (v.readyState >= 1) f(); else { v.addEventListener('loadedmetadata', f, { once: true }); v.load(); } };
  $('.reperes', d).addEventListener('click', x => { const b = x.target.closest('[data-t]'); if (b) { Son.joue('touche'); saute(+b.dataset.t); } });
  const piste = v.addTextTrack('subtitles', 'Français', 'fr'); try { for (const [a, b, t] of SOUS_TITRES[cle]) { const c = new VTTCue(a, b, t); c.line = 88; c.snapToLines = false; piste.addCue(c); } } catch (err) { /* pas de sous-titres sur ce navigateur */ } piste.mode = 'disabled';
  $('[data-st]', d).addEventListener('click', x => { const t = piste, m = t.mode === 'showing'; t.mode = m ? 'disabled' : 'showing'; x.currentTarget.classList.toggle('bleu', !m); x.currentTarget.classList.toggle('nu', m); });
  const pl = $('[data-plein]', d), possible = document.fullscreenEnabled || document.webkitFullscreenEnabled || v.webkitSupportsFullscreen !== undefined; if (!possible) pl.remove(); else pl.addEventListener('click', async () => { try { if (v.requestFullscreen) await v.requestFullscreen(); else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); else if (v.webkitRequestFullscreen) v.webkitRequestFullscreen(); if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape'); } catch (err) { /* le téléphone décide */ } });
  if (o.depuis) { const f = () => { v.currentTime = o.depuis; }; if (v.readyState >= 1) f(); else v.addEventListener('loadedmetadata', f, { once: true }); }
  return { d, v, lance: () => { const p = v.play(); if (p && p.catch) p.catch(() => {}); }, ferme: () => { document.body.classList.remove('film'); v.pause(); vu(); garde(); v.removeAttribute('poster'); $$('source', v).forEach(x => x.remove()); v.load(); } };
}
ECRANS.video = (s, a) => {
  const bonus = !!BONUS[a], ep = bonus ? a : parseInt(a, 10), V = videosDe(ep), P = bonus ? 0 : Math.max(0, 'ab'.indexOf(String(a).slice(-1))), page = bonus ? 'bonus:' + ep : 'episode:' + ep, autre = V.length > 1 ? 1 - P : -1, sous = V.length > 1 ? `Épisode ${ep}, partie ${P + 1} : ${V[P].titre}` : `${nomEp(ep)}, ${episodeDe(ep).sujet}`; s.append(fond('nuit', tenueDe(E.joueur.tenue))); s.insertAdjacentHTML('beforeend', `${haut(episodeDe(ep).titre, sous, page)}<div class="defile"></div><div class="bas fixe"></div>`);
  const pied = () => {
    const b = $('.bas', s), o = bonus || ouvert(E, ep, 'f'), suite = autre >= 0 && !partieVue(ep, autre) ? bouton(`Voir la partie ${autre + 1}`, partieVue(ep, P) ? 'or grand' : 'nu petit', `data-va="video:${cleVideo(ep, autre)}"`) : '';
    const match = bouton(!bonus && E.ep[ep].f.ok ? 'Retour aux matchs' : 'Au match', suite ? 'nu petit' : 'or grand', `data-va="${page}"`);
    b.innerHTML = o ? (suite ? `<div class="rang">${match}${suite}</div>` : match) : `${partieVue(ep, P) ? '' : `<p class="mini pan">${V.length > 1 ? 'Regarde les deux parties, et le premier match s’ouvre.' : 'Regarde la vidéo, et le premier match s’ouvre.'}</p>`}<div class="rang">${bouton(V.length > 1 ? 'Déjà vues' : 'Je l’ai déjà vue', 'nu petit', 'data-deja')}${suite}</div>`;
    const d = $('[data-deja]', b); if (d) d.addEventListener('click', async () => { Son.joue('touche'); if (await dialogue('Déjà vue ?', `<p>Si tu te souviens bien ${V.length > 1 ? 'des deux vidéos' : 'de la vidéo'}, passe au match. Tu pourras y revenir quand tu veux.</p>`, [['Pas encore', 'nu', 0], ['Oui, au match', 'or', 1]])) { E.ep[ep].vu = 1; garde(); va('episode', ep); } });
  };
  const l = lecteur(ep, { part: P, vu: tout => { pied(); Son.joue('ouvre'); bulle(bonus ? 'Vidéo vue. Place au match amical.' : tout ? 'Vidéo vue. Le match Facile est ouvert.' : `Partie ${P + 1} vue. Il reste la partie ${autre + 1}.`, 3600); } }); $('.defile', s).append(l.d); pied(); Son.ambiance(null); return { ferme: l.ferme };
};
/** la vidéo par-dessus un match ou un résultat, au bon passage. v : [épisode, seconde, partie] */
function passage([ep, t, part = 0], sujet, retour = 'Revenir au match') { const d = document.createElement('div'); d.className = 'pardessus'; d.innerHTML = `<header class="haut"><div class="pan titre"><h1>${sujet}</h1><p>${nomEp(ep)}${videosDe(ep).length > 1 ? `, partie ${part + 1}` : ''}, à ${duree(t)}</p></div></header><div class="defile"></div><div class="bas fixe">${bouton(retour, 'or grand', 'data-ret')}</div>`; const l = lecteur(ep, { depuis: t, part }), am = Son.veut; $('.defile', d).append(l.d); boite.append(d); l.lance(); return new Promise(ok => { const fin = () => { l.ferme(); d.remove(); if (am) Son.ambiance(am.n, am.v); ok(); }; $('[data-ret]', d).addEventListener('click', () => { Son.joue('touche'); fin(); }); d.fin = fin; }); }
(window.LV = window.LV || []).push(12);
