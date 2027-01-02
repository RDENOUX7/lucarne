/* LUCARNE : outils communs à toutes les questions */
'use strict';

/** « de » devant un nom : de Zidane, d’Iniesta */
const queQui = n => (/^[AEIOUÀÂÄÉÈÊËÎÏÔÖÛÜ]/i.test(n) ? 'qu’' : 'que ') + n;
const deQui = n => /^[AEIOUÀÂÄÉÈÊËÎÏÔÖÛÜ]/i.test(n) ? 'd’' + n : 'de ' + n;
const pgcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const ppcm = (a, b) => a / pgcd(a, b) * b;
const diviseurs = n => { const r = []; for (let i = 1; i <= n; i++) if (n % i === 0) r.push(i); return r; };
const paires = n => { const r = []; for (let i = 1; i * i <= n; i++) if (n % i === 0) r.push([i, n / i]); return r; };
const enListe = (L, mot = 'et') => L.length < 2 ? String(L[0]) : L.slice(0, -1).join(', ') + ' ' + mot + ' ' + L[L.length - 1];
/** écrit un nombre à la française : −3 et non -3, 1 001 et non 1001 */
const nb = n => { const s = String(Math.abs(n)).replace('.', ','); const [e, d] = s.split(','); return (n < 0 ? '−' : '') + (e.length > 3 ? e.replace(/\B(?=(\d{3})+$)/g, '\u202f') : e) + (d ? ',' + d : ''); };

/** hasard : un petit objet r avec les tirages utiles */
function tirage(rnd = Math.random) {
  const r = {
    x: rnd,
    i: (a, b) => a + Math.floor(rnd() * (b - a + 1)),
    de: L => L[Math.floor(rnd() * L.length)],
    mel: L => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    pf: () => rnd() < .5,
    /** tire jusqu'à ce que la condition soit vraie */
    tq: (f, ok) => { for (let k = 0; k < 5000; k++) { const v = f(); if (ok(v)) return v; } throw new Error('tirage impossible'); },
    /** n valeurs différentes */
    n: (n, f, ok = () => true) => { const s = []; for (let k = 0; k < 8000 && s.length < n; k++) { const v = f(); if (ok(v) && !s.includes(v)) s.push(v); } if (s.length < n) throw new Error('pas assez de valeurs'); return s; }
  };
  r.joueur = () => r.de(JOUEURS);
  r.deux = () => r.mel(JOUEURS).slice(0, 2);
  r.trois = () => r.mel(JOUEURS).slice(0, 3);
  return r;
}
const JOUEURS = ['Greenwood', 'Paixão', 'Gouiri', 'Nnadi', 'Mbappé', 'Dembélé', 'Olise', 'Barcola', 'Doué'];
const INVENTE = 'Situation inventée.';

/** une expression entre accents graves reste d'un seul tenant ; trop longue pour une ligne de téléphone, elle peut se couper avant un =, puis avant un + */
function insecable(a) {
  const m = t => `<span class="m">${t}</span>`, long = t => t.replace(/<[^>]*>|[‹›]/g, '').replace(/&\w+;/g, 'x').length > 32; if (!long(a)) return m(a);
  const coupe = (t, sg) => { const R = []; let d = 0, k = 0; for (let i = 0; i < t.length; i++) { const c = t[i]; if (c === '<') { d += t[i + 1] === '/' ? -1 : 1; i = t.indexOf('>', i); } else if (c === '(') d++; else if (c === ')') d--; else if (!d && c === ' ' && ((sg.includes(t[i + 1]) && t[i + 2] === ' ') || (sg[0] === '=' && /^&[lg]t; /.test(t.slice(i + 1, i + 6))))) { R.push(t.slice(k, i)); k = i + 1; } } R.push(t.slice(k)); return R; };
  return coupe(a, '=≤≥').map(t => long(t) ? coupe(t, t.includes('‹') ? '+−' : '+').map(m).join(' ') : m(t)).join(' ');
}
/** les parenthèses autour d'une fraction grandissent avec elle : on marque ces paires avant tout le reste */
function grandes(s) {
  const P = [], L = [...s]; if (!/\[[^\[\];]+\/[^\[\]]+\]/.test(s)) return s;
  L.forEach((c, i) => { if (c === '(') P.push(i); else if (c === ')' && P.length) { const a = P.pop(), d = L.slice(a + 1, i).join(''); if (/\[[^\[\];]+\/[^\[\]]+\]/.test(d) && !/[`(\u0001]/.test(d) && !/[A-Za-zÀ-ÿ]{3}/.test(d)) { L[a] = '\u0001'; L[i] = '\u0002'; } } });
  return L.join('');
}
/** un calcul avec des vecteurs, hors des accents graves : ‹AB› + ‹BC› = ‹AC› */
const EXPR_V = /−?‹[^›]+›(?: [+−=] −?‹[^›]+›)+/g;
/**
 * Petit langage pour écrire les maths :
 *   `2k + 1`   ne se coupe jamais en fin de ligne
 *   [3/4]      fraction         ^2 ou ^{10}   exposant
 *   √{a + b}   racine, avec son trait au-dessus de tout ce qui est dessous
 *   ⟨3¦−2⟩     un vecteur en colonne      ⟦a;b¦c;d⟧   un déterminant
 * Les espaces insécables français sont posés tout seuls.
 */
function M(s) {
  s = grandes(String(s).replace(/(−?‹[^›]+› = )`([^`]+)`/g, '`$1$2`').split('`').map((t, i) => i % 2 ? t : t.replace(EXPR_V, '`$&`')).join('`')).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  s = s.replace(/((?:`[^`]*`|−?‹[^›]+›|)(?:\u00a0)?)⟨([^⟨⟩¦]*)¦([^⟨⟩¦]*)⟩([.,)]*)/g, (_, v, a, b, p) => `<span class="m">${v}<span class="col2"><i>${a}</i><i>${b}</i></span>${p}</span>`).replace(/⟦([^⟦⟧;¦]*);([^⟦⟧;¦]*)¦([^⟦⟧;¦]*);([^⟦⟧;¦]*)⟧([.,)]*)/g, (_, a, b, c, d, p) => `<span class="m"><span class="detm"><i>${a}</i><i>${b}</i><i>${c}</i><i>${d}</i></span>${p}</span>`); // un vecteur en colonne, un déterminant entre ses deux barres
  s = s.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(^|[\s(«\u00a0])([Àà]) (?=\S)/g, '$1$2\u00a0').replace(/(\d) (m|cm|km|€|%)(?![\wÀ-ÿ])/g, '$1\u00a0$2');
  s = s.replace(/(^|\s)([a-f]\)) `/g, '$1`$2 ').replace(/(^|\s)([a-f]\)) (\[[^\[\]]+\]|√\d+)/g, '$1`$2 $3`').replace(/(^|\s)([a-f]\)) (?=\d)/g, '$1$2\u00a0'); // « a) » reste avec ce qui le suit
  s = s.replace(/([−(|]*)\[([^\[\]\/]+)\/([^\[\]]+)\]([.,)|…]*)/g, (_, v, a, b, p) => { const f = `<span class="fr"><i>${a.trim()}</i><i>${b.trim()}</i></span>`; return v || p ? `<span class="m">${v}${f}${p}</span>` : f; }); // le signe et la ponctuation restent collés à la fraction
  s = s.replace(/\^\{([^}]+)\}/g, '<sup>$1</sup>').replace(/\^(\w)/g, '<sup>$1</sup>').replace(/²/g, '<sup>2</sup>').replace(/³/g, '<sup>3</sup>');
  s = s.replace(/([−(|]*(?:\d[\d\u202f,]*|[a-z](?![a-zà-ÿ]))?)√(?:\{([^{}]+)\}|(\d[\d\u202f]*|[a-zA-Z](?![a-zà-ÿ])))((?:[.,)|…]|<sup>[^<]*<\/sup>)*)/g, (_, v, a, b, p) => { a = a || b; return `<span class="m">${v}<span class="rac${/<sup|class="fr"/.test(a) ? ' eleve' : ''}"><b>√</b><i>${a}</i></span>${p}</span>`; }); // le nombre devant et la ponctuation restent collés à la racine
  s = s.replace(/\u0001([^\u0001\u0002]*)\u0002((?:<sup>[^<]*<\/sup>|[.,)])*)/g, '<span class="m"><span class="gp">$1</span>$2</span>').replace(/`([^`]+)`/g, (_, a) => insecable(a));
  s = s.replace(/‹([^›]+)›((?:[.,)]|<\/span>)*)/g, (_, a, p) => p ? `<span class="m"><span class="vec">${a}</span>${p[0] === '<' ? '' : p}</span>${p[0] === '<' ? p : ''}` : `<span class="vec">${a}</span>`); // un vecteur : ses lettres sous une flèche
  s = s.replace(/(^|[\s(\u00a0])([A-Za-zÀ-ÿ’]+(?:-[A-Za-zÀ-ÿ’]+)+)/g, '$1<span class="m">$2</span>'); // un mot composé reste entier
  return s;
}
/** les exposants des textes simples */
const EXPO = Object.fromEntries([...'0123456789−+n'].map((c, i) => [c, [...'⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿ'][i]]));
/** le même texte, sans balises (lecteurs d'écran, messages) */
const brut = s => String(s).replace(/`/g, '').replace(/⟨([^¦⟩]*)¦([^⟩]*)⟩/g, '\u00a0($1\u00a0; $2)').replace(/⟦([^;]*);([^¦]*)¦([^;]*);([^⟧]*)⟧/g, '$1, $2, puis $3, $4').replace(/‹([^›]+)›/g, '$1\u20d7').replace(/\^\{([^}]+)\}/g, (_, e) => [...e].every(c => EXPO[c]) ? [...e].map(c => EXPO[c]).join('') : /^[a-z]{2,}$/.test(e) ? e : '^' + (/[ +×]/.test(e) ? `(${e})` : e)).replace(/\^(\w)/g, (_, e) => EXPO[e] || '^' + e).replace(/√\{([^{}]+)\}/g, (_, a) => /^[\d\u202f]+$|^[a-z]$/.test(a) ? '√' + a : `√(${a})`).replace(/\[([^\[\]\/]+)\/([^\[\]]+)\]/g, (_, a, b) => (/[ +−]/.test(a) ? `(${a})` : a) + '/' + (/[ +−]/.test(b) ? `(${b})` : b));

/* ---------- la balance : résoudre une équation geste par geste ----------
   un état : [a, b, c, d] pour ax + b = cx + d. Un geste, toujours des deux côtés : ['n', k] ajouter le nombre k, ['x', k] ajouter kx, ['/', k] diviser par k */
const faitGeste = ([a, b, c, d], [t, k]) => t === 'n' ? [a, b + k, c, d + k] : t === 'x' ? [a + k, b, c + k, d] : [a, b, c, d].map(v => v === 0 ? 0 : v / k);
/** x est-il tout seul, avec un nombre en face ? */
const estIsole = ([a, b, c, d]) => (a === 1 && b === 0 && c === 0) || (c === 1 && d === 0 && a === 0);
const memeGeste = (g, h) => g[0] === h[0] && g[1] === h[1];
/** les gestes qui font avancer : supprimer un morceau, ou diviser quand tout se divise */
function gestesUtiles([a, b, c, d]) {
  const L = [], met = g => { if (g[1] && !L.some(h => memeGeste(g, h))) L.push(g); }, k = [a, b, c, d].reduce((m, v) => pgcd(m, v), 0);
  met(['x', -c]); met(['x', -a]); met(['n', -b]); met(['n', -d]); if (!c && !b && a !== 1) met(['/', a]); else if (!a && !d && c !== 1) met(['/', c]); else if (k > 1) met(['/', k]); return L;
}
/** le nombre de gestes qu'il faut encore, au minimum (9 : hors de portée) */
function resteGestes(E, max = 5) { let L = [E]; for (let n = 0; n <= max; n++) { if (L.some(estIsole)) return n; const S = [], vus = new Set(); for (const e of L) for (const g of gestesUtiles(e)) { const f = faitGeste(e, g), c = f.join(); if (!vus.has(c) && f.every(Number.isInteger)) { vus.add(c); S.push(f); } } L = S; } return 9; }
/** les quatre gestes proposés dans un état : un ou deux qui avancent, les autres sont les erreurs classiques. Toujours les mêmes pour un même état */
function proposeGestes(E) {
  let u = E.reduce((h, v) => Math.imul(h ^ (v + 1009), 16777619) >>> 0, 2166136261); const al = () => { u = (Math.imul(u, 1664525) + 1013904223) >>> 0; return u / 4294967296; }, mel_ = L => L.map(v => [al(), v]).sort((p, q) => p[0] - q[0]).map(v => v[1]);
  const [a, b, c, d] = E, n = resteGestes(E), avance = g => resteGestes(faitGeste(E, g)) < n, R = mel_(gestesUtiles(E).filter(avance)).slice(0, 2);
  const met = g => { if (R.length < 4 && g[1] && !R.some(h => memeGeste(g, h)) && !avance(g) && faitGeste(E, g).every(v => Number.isInteger(v) && Math.abs(v) < 1000)) R.push(g); };
  const seul = !b && !c ? a : !a && !d ? c : 0, k = seul || (Math.abs(a) > 1 ? a : c); // le nombre collé à x
  if (seul) met(['n', -seul]); // soustraire au lieu de diviser
  mel_([['n', b], ['n', d], ...(a && c ? [['x', a], ['x', c]] : [])]).slice(0, seul ? 1 : 2).forEach(met); if (Math.abs(k) > 1) met(['n', -k]);
  mel_([['n', b], ['n', d], ['n', -d], ['n', -b], ['x', -(a || c)], ['x', a || c], ['n', k], ['n', 1], ['n', -1], ['x', 1], ['x', -1]]).forEach(met); [['n', 2], ['x', 2], ['n', -2]].forEach(met); return mel_(R);
}
const termeX = k => `${Math.abs(k) === 1 ? '' : nb(Math.abs(k))}x`;
/** un geste, en toutes lettres, puis en marge du cahier */
const ditGeste = ([t, k]) => t === '/' ? `Divise par ${nb(k)}` : `${k < 0 ? 'Enlève' : 'Ajoute'} ${t === 'x' ? termeX(k) : nb(Math.abs(k))}`;
const margeGeste = ([t, k]) => t === '/' ? `÷ ${k < 0 ? `(${nb(k)})` : nb(k)}` : `${k < 0 ? '−' : '+'} ${t === 'x' ? termeX(k) : nb(Math.abs(k))}`;
/** pourquoi un geste n'a pas fait avancer */
function pourquoiGeste([a, b, c, d], [t, k]) {
  const seul = !b && !c ? a : !a && !d ? c : 0;
  if (t === 'n' && Math.abs(seul) > 1 && k === -seul) return `x est multiplié par ${nb(seul)}. Pour l’enlever, on divise par ${nb(seul)}.`;
  if (t === 'n' && (k === b || k === d) && k) return `Pour supprimer ${k < 0 ? '−' : '+'} ${nb(Math.abs(k))}, on fait le geste contraire : on ${k < 0 ? 'ajoute' : 'enlève'} ${nb(Math.abs(k))}.`;
  if (t === 'x' && (k === a || k === c) && a && c) return `Pour supprimer ${k < 0 ? '−' : ''}${termeX(k)}, on fait le geste contraire : on ${k < 0 ? 'ajoute' : 'enlève'} ${termeX(k)}.`;
  if (t === 'n' && (k === -a || k === -c)) return `Le ${nb(-k)} est collé à x : il le multiplie. On ne peut pas l’enlever tout seul.`;
  return 'Ce geste ne rapproche pas x d’être tout seul. Garde les x d’un côté, et les nombres de l’autre.';
}
/* ---------- les tuiles : construire une équation ----------
   une suite de morceaux { t, v: [x, nombre] } et de signes '+', '−', '=' ; rend [X, N] pour Xx + N = 0, ou null si la phrase n'est pas finie */
function litTuiles(L) {
  let X = 0, N = 0, cote_ = 1, s = 1, attend = true, egal = 0;
  for (const u of L) { if (typeof u === 'string') { if (u === '=') { if (attend || egal) return null; egal = 1; cote_ = -1; s = 1; attend = true; } else { if (attend && !(u === '−' && s === 1)) return null; s = u === '−' ? -1 : 1; attend = true; } } else { if (!attend) return null; X += cote_ * s * u.v[0]; N += cote_ * s * u.v[1]; s = 1; attend = false; } }
  return egal && !attend ? [X, N] : null;
}

/* ---------- les inégalités ---------- */
const RETOURNE = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
/** a signe b : est-ce vrai ? */
const tientS = (a, s, b) => Math.abs(a - b) < 1e-9 ? s === '≤' || s === '≥' : s === '<' || s === '≤' ? a < b : a > b;
/** résoudre une inégalité geste par geste. Un état : [a, b, c, d, signe] ; un geste : [t, k, f], où f = 1 si on retourne le signe */
const faitGesteI = (E, g) => [...faitGeste(E.slice(0, 4), g), g[2] ? RETOURNE[E[4]] : E[4]];
/** on retourne quand on divise par un nombre négatif, et seulement là */
const gesteJuste = g => !!g[2] === (g[0] === '/' && g[1] < 0);
/** le signe entre x et le nombre, x écrit à gauche ; E doit être isolé */
const signeFinal = E => E[2] === 1 && !E[0] ? RETOURNE[E[4]] : E[4];
/** le vrai signe, calculé depuis le départ */
const signeVrai = ([a, , c, , s]) => a - c > 0 ? s : RETOURNE[s];
/** les quatre gestes proposés : quand on divise, retourner ou pas est un choix à faire */
function proposeGestesI(E) {
  const e = E.slice(0, 4), G = proposeGestes(e), D = G.filter(g => g[0] === '/'), A = G.filter(g => g[0] !== '/'), n = resteGestes(e), u = e.reduce((h, v) => Math.imul(h ^ (v + 77), 16777619) >>> 0, 41);
  if (D.length) { const k = D[0][1], L = [['/', k, 1], ['/', k, 0]], P = [...A].sort((p, q) => (q[0] === 'n' && q[1] === -k) - (p[0] === 'n' && p[1] === -k)); const R = u % 2 ? L : L.reverse(); return u % 3 ? [...R, ...P.slice(0, 2)].slice(0, 4) : [P[0], ...R, P[1]].filter(Boolean); }
  if (u % 3 === 0) { const i = A.findIndex(g => resteGestes(faitGeste(e, g)) < n), j = A.findIndex((g, k) => k !== i && resteGestes(faitGeste(e, g)) >= n); if (i >= 0 && j >= 0) { const R = A.slice(); R[j] = [...A[i].slice(0, 2), 1]; return R; } } // un piège : enlever un nombre ne retourne jamais
  return A;
}
const ditGesteI = g => `${ditGeste(g)}${g[2] ? '<small>et retourne le signe</small>' : g[0] === '/' ? '<small>sans retourner</small>' : ''}`;
/** pourquoi le signe final est faux */
const pourquoiSigne = g => g[0] === '/' ? (g[1] < 0 ? `Tu as divisé par ${nb(g[1])}, un nombre négatif : l’ordre se retourne.` : `Tu as divisé par ${nb(g[1])}, un nombre positif : l’ordre ne bouge pas.`) : `${ditGeste(g)} : tout le monde se décale ensemble, donc l’ordre ne bouge pas.`;
/* ---------- les signes : un tableau, puis l'ensemble des solutions ----------
   L : les morceaux { t, a, b } pour ax + b ; e: 2 si le morceau est au carré ; bas: 1 s'il est au dénominateur ; { t, c: 1 ou −1 } pour un morceau qui ne change jamais de signe */
const arS = v => { const w = Math.round(v * 1e9) / 1e9; return w === 0 ? 0 : w; };
const zeroDe = m => m.a ? arS(-m.b / m.a) : null;
function etudeSignes(L) {
  const z = [...new Set(L.map(zeroDe).filter(v => v !== null))].sort((a, b) => a - b), pts = z.length ? [z[0] - 1, ...z.slice(1).map((v, i) => (v + z[i]) / 2), z[z.length - 1] + 1] : [0];
  const S = m => x => m.c ? m.c : (v => m.e === 2 ? 1 : v > 0 ? 1 : -1)(m.a * x + m.b), si = v => v > 0 ? '+' : '−', R = L.map(m => { const l = []; pts.forEach((x, i) => { l.push(si(S(m)(x))); if (i < z.length) l.push(zeroDe(m) === z[i] ? '0' : ''); }); return l; }), fin = [];
  pts.forEach((x, i) => { fin.push(si(L.reduce((p, m) => p * S(m)(x), 1))); if (i < z.length) fin.push(L.some(m => m.bas && zeroDe(m) === z[i]) ? '‖' : '0'); });
  return { z, lignes: R, fin };
}
/** les zones et les points qui conviennent, pour « le résultat s 0 » */
const convient = (T, s) => ({ Z: T.fin.filter((_, i) => i % 2 === 0).map(v => (v === '+') === (s === '>' || s === '≥') ? 1 : 0), P: T.fin.filter((_, i) => i % 2).map(v => v === '0' && (s === '≥' || s === '≤') ? 1 : 0) });
/** les morceaux coloriés, écrits avec des intervalles : [[a, b, ga, gb], …] ; un point tout seul : [a, a, 1, 1] */
function morceauxZ(z, { Z, P }) {
  const L = []; let c = null; const n = z.length;
  for (let i = 0; i <= n; i++) { if (Z[i]) { if (!c) c = [i ? z[i - 1] : -Infinity, 0, i && P[i - 1] ? 1 : 0, 0]; if (i === n) { L.push([c[0], Infinity, c[2], 0]); } else if (!(P[i] && Z[i + 1])) { L.push([c[0], z[i], c[2], P[i] ? 1 : 0]); c = null; } } else if (i < n && P[i] && !Z[i + 1]) L.push([z[i], z[i], 1, 1]); }
  return L;
}
const ecritZ = (z, S, f = v => nb(v)) => { const L = morceauxZ(z, S), b = v => v === Infinity ? '+∞' : v === -Infinity ? '−∞' : f(v); return !L.length ? '∅' : L.length === 1 && L[0][0] === -Infinity && L[0][1] === Infinity ? 'ℝ' : L.map(([a, c, p, q]) => a === c ? `{${b(a)}}` : `${p ? '[' : ']'}${b(a)} ; ${b(c)}${q ? ']' : '['}`).join(' ∪ '); };

if (typeof module !== 'undefined') module.exports = { pgcd, ppcm, diviseurs, paires, enListe, nb, tirage, M, brut, JOUEURS };
(window.LV = window.LV || []).push(12);
