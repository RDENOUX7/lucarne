/* LUCARNE : outils communs à toutes les questions */
'use strict';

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
  const m = t => `<span class="m">${t}</span>`, long = t => t.replace(/<[^>]*>/g, '').length > 32; if (!long(a)) return m(a);
  const coupe = (t, sg) => { const R = []; let d = 0, k = 0; for (let i = 0; i < t.length; i++) { const c = t[i]; if (c === '<') { d += t[i + 1] === '/' ? -1 : 1; i = t.indexOf('>', i); } else if (c === '(') d++; else if (c === ')') d--; else if (!d && c === ' ' && sg.includes(t[i + 1]) && t[i + 2] === ' ') { R.push(t.slice(k, i)); k = i + 1; } } R.push(t.slice(k)); return R; };
  return coupe(a, '=').map(t => long(t) ? coupe(t, '+').map(m).join(' ') : m(t)).join(' ');
}
/** les parenthèses autour d'une fraction grandissent avec elle : on marque ces paires avant tout le reste */
function grandes(s) {
  const P = [], L = [...s]; if (!/\[[^\[\];]+\/[^\[\]]+\]/.test(s)) return s;
  L.forEach((c, i) => { if (c === '(') P.push(i); else if (c === ')' && P.length) { const a = P.pop(), d = L.slice(a + 1, i).join(''); if (/\[[^\[\];]+\/[^\[\]]+\]/.test(d) && !/[`(\u0001]/.test(d) && !/[A-Za-zÀ-ÿ]{3}/.test(d)) { L[a] = '\u0001'; L[i] = '\u0002'; } } });
  return L.join('');
}
/**
 * Petit langage pour écrire les maths :
 *   `2k + 1`   ne se coupe jamais en fin de ligne
 *   [3/4]      fraction         ^2 ou ^{10}   exposant
 *   √{a + b}   racine, avec son trait au-dessus de tout ce qui est dessous
 * Les espaces insécables français sont posés tout seuls.
 */
function M(s) {
  s = grandes(String(s)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  s = s.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(^|[\s(«\u00a0])([Àà]) (?=\S)/g, '$1$2\u00a0').replace(/(\d) (m|cm|km|€|%)(?![\wÀ-ÿ])/g, '$1\u00a0$2');
  s = s.replace(/(^|\s)([a-f]\)) `/g, '$1`$2 ').replace(/(^|\s)([a-f]\)) (\[[^\[\]]+\]|√\d+)/g, '$1`$2 $3`').replace(/(^|\s)([a-f]\)) (?=\d)/g, '$1$2\u00a0'); // « a) » reste avec ce qui le suit
  s = s.replace(/([−(|]*)\[([^\[\]\/]+)\/([^\[\]]+)\]([.,)|…]*)/g, (_, v, a, b, p) => { const f = `<span class="fr"><i>${a.trim()}</i><i>${b.trim()}</i></span>`; return v || p ? `<span class="m">${v}${f}${p}</span>` : f; }); // le signe et la ponctuation restent collés à la fraction
  s = s.replace(/\^\{([^}]+)\}/g, '<sup>$1</sup>').replace(/\^(\w)/g, '<sup>$1</sup>').replace(/²/g, '<sup>2</sup>').replace(/³/g, '<sup>3</sup>');
  s = s.replace(/([−(|]*(?:\d[\d\u202f,]*|[a-z](?![a-zà-ÿ]))?)√(?:\{([^{}]+)\}|(\d[\d\u202f]*|[a-zA-Z](?![a-zà-ÿ])))((?:[.,)|…]|<sup>[^<]*<\/sup>)*)/g, (_, v, a, b, p) => { a = a || b; return `<span class="m">${v}<span class="rac${/<sup|class="fr"/.test(a) ? ' eleve' : ''}"><b>√</b><i>${a}</i></span>${p}</span>`; }); // le nombre devant et la ponctuation restent collés à la racine
  s = s.replace(/\u0001([^\u0001\u0002]*)\u0002((?:<sup>[^<]*<\/sup>|[.,)])*)/g, '<span class="m"><span class="gp">$1</span>$2</span>').replace(/`([^`]+)`/g, (_, a) => insecable(a));
  s = s.replace(/(^|[\s(\u00a0])([A-Za-zÀ-ÿ’]+(?:-[A-Za-zÀ-ÿ’]+)+)/g, '$1<span class="m">$2</span>'); // un mot composé reste entier
  return s;
}
/** les exposants des textes simples */
const EXPO = Object.fromEntries([...'0123456789−+n'].map((c, i) => [c, [...'⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿ'][i]]));
/** le même texte, sans balises (lecteurs d'écran, messages) */
const brut = s => String(s).replace(/`/g, '').replace(/\^\{([^}]+)\}/g, (_, e) => [...e].every(c => EXPO[c]) ? [...e].map(c => EXPO[c]).join('') : /^[a-z]{2,}$/.test(e) ? e : '^' + (/[ +×]/.test(e) ? `(${e})` : e)).replace(/\^(\w)/g, (_, e) => EXPO[e] || '^' + e).replace(/√\{([^{}]+)\}/g, (_, a) => /^[\d\u202f]+$|^[a-z]$/.test(a) ? '√' + a : `√(${a})`).replace(/\[([^\[\]\/]+)\/([^\[\]]+)\]/g, (_, a, b) => (/[ +−]/.test(a) ? `(${a})` : a) + '/' + (/[ +−]/.test(b) ? `(${b})` : b));

if (typeof module !== 'undefined') module.exports = { pgcd, ppcm, diviseurs, paires, enListe, nb, tirage, M, brut, JOUEURS };
(window.LV = window.LV || []).push(4);
