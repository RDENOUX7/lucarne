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

/**
 * Petit langage pour écrire les maths :
 *   `2k + 1`   ne se coupe jamais en fin de ligne
 *   [3/4]      fraction         ^2 ou ^{10}   exposant
 * Les espaces insécables français sont posés tout seuls.
 */
function M(s) {
  s = String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  s = s.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (m|cm|km|€|%)(?![\wÀ-ÿ])/g, '$1\u00a0$2');
  s = s.replace(/([−(|]*)\[([^\[\]\/]+)\/([^\[\]]+)\]([.,)|…]*)/g, (_, v, a, b, p) => { const f = `<span class="fr"><i>${a.trim()}</i><i>${b.trim()}</i></span>`; return v || p ? `<span class="m">${v}${f}${p}</span>` : f; }); // le signe et la ponctuation restent collés à la fraction
  s = s.replace(/\^\{([^}]+)\}/g, '<sup>$1</sup>').replace(/\^(\w)/g, '<sup>$1</sup>').replace(/²/g, '<sup>2</sup>').replace(/³/g, '<sup>3</sup>');
  s = s.replace(/`([^`]+)`/g, '<span class="m">$1</span>');
  s = s.replace(/(^|[\s(\u00a0])([A-Za-zÀ-ÿ’]+(?:-[A-Za-zÀ-ÿ’]+)+)/g, '$1<span class="m">$2</span>'); // un mot composé reste entier
  return s;
}
/** les exposants des textes simples */
const EXPO = Object.fromEntries([...'0123456789−+n'].map((c, i) => [c, [...'⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿ'][i]]));
/** le même texte, sans balises (lecteurs d'écran, messages) */
const brut = s => String(s).replace(/`/g, '').replace(/\[([^\[\]\/]+)\/([^\[\]]+)\]/g, (_, a, b) => (/[ +−]/.test(a) ? `(${a})` : a) + '/' + (/[ +−]/.test(b) ? `(${b})` : b)).replace(/\^\{([^}]+)\}/g, (_, e) => [...e].every(c => EXPO[c]) ? [...e].map(c => EXPO[c]).join('') : /^[a-z]{2,}$/.test(e) ? e : '^' + e);

if (typeof module !== 'undefined') module.exports = { pgcd, ppcm, diviseurs, paires, enListe, nb, tirage, M, brut, JOUEURS };
(window.LV = window.LV || []).push(3);
