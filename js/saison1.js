/* LUCARNE, saison 1 : Nombres et calculs.
   Ce fichier : la liste des chapitres et des épisodes, et tout le chapitre 1. Les autres sont dans chapitre2.js et chapitre3.js.
   Une question est une recette : elle tire ses nombres au hasard, donc elle change à chaque partie.
   t : 'but' (4 zones du but), 'duel' (2 zones), 'liste', 'nb' (clavier), 'fr' (fraction), 'puces' (plusieurs réponses), 'ordre' (étapes)
   q énoncé · g ligne en grand · s petite note · c choix {t, ok, e: pourquoi c'est faux} · r réponse
   h indice · x correction pas à pas · o phrase après un but · v [épisode, seconde de la vidéo] · err(réponse) explication ciblée */
'use strict';

const CHAPITRES = [
  { n: 1, titre: 'Arithmétique', stat: 'ARI', pret: true, eps: [1, 2, 3], fin: 'x', cop: 'F', boss: 'euclide', lieu: 'Alexandrie', stade: 5, stades: { f: 1, m: 2, d: 3, l: 4 }, lieux: { f: 'Le city', m: 'Le municipal', d: 'Le grand stade', l: 'Le chaudron' }, mot: 'Dix questions sur les trois épisodes. Ton équipe commence avec deux buts de retard. Euclide écrivait déjà sur les diviseurs il y a 2 300 ans.' },
  { n: 2, titre: 'Réels et intervalles', stat: 'INT', pret: true, eps: [4, 5, 6, 7, 8], fin: 'y', cop: 'G', boss: 'pythagore', lieu: 'Crotone', stade: 10, stades: { f: 6, m: 7, d: 8, l: 9 }, lieux: { f: 'Le city, la nuit', m: 'Le municipal, sous la pluie', d: 'Le grand stade, sous la neige', l: 'Le chaudron en feu' }, mot: 'Dix questions, deux par épisode. Ton équipe commence avec deux buts de retard. Les élèves de Pythagore pensaient que tous les nombres étaient des fractions. Mais √2 n’en est pas une.' },
  { n: 3, titre: 'Puissances, racines et fractions', court: 'Puissances et racines', stat: 'PUI', pret: true, eps: [9, 10, 11, 12], fin: 'z', cop: 'H', boss: 'archimede', lieu: 'Syracuse', stade: 15, stades: { f: 11, m: 12, d: 13, l: 14 }, lieux: { f: 'La plage', m: 'Le port', d: 'Le grand stade, sous l’orage', l: 'Le chaudron, soir de tifo' }, mot: 'Dix questions sur les quatre épisodes. Ton équipe commence avec deux buts de retard. Pour compter les grains de sable de l’univers, Archimède utilisait déjà la même règle que toi : quand on multiplie, on ajoute les exposants.' },
  { n: 4, titre: 'Calcul littéral', stat: 'LIT', pret: true, eps: [13, 14, 15, 16, 17], fin: 'w', cop: 'J', boss: 'viete', lieu: 'Tours', stade: 20, stades: { f: 16, m: 17, d: 18, l: 19 }, lieux: { f: 'Le toit, à Miami', m: 'Le parc, en automne', d: 'Le grand stade, soir de feu d’artifice', l: 'Le chaudron, soir de concert' }, mot: 'Dix questions, deux par épisode. Ton équipe commence avec deux buts de retard. En 1591, à Tours, François Viète a eu l’idée de calculer avec des lettres partout, même pour les nombres connus. Il décodait aussi les messages secrets pour le roi.' },
  { n: 5, titre: 'Équations', stat: 'EQU', pret: true, eps: [18, 19, 20, 21, 22], fin: 'u', cop: 'K', boss: 'khwarizmi', lieu: 'Bagdad', stade: 25, stades: { f: 21, m: 22, d: 23, l: 24 }, lieux: { f: 'Le city, dans les dunes', m: 'Le village, dans la montagne', d: 'Le grand stade, sous le vent de sable', l: 'Le chaudron, soir de lumières' }, mot: 'Dix questions, deux par épisode. Ton équipe commence avec deux buts de retard. Vers 820, à Bagdad, al-Khwarizmi écrit le livre qui apprend à résoudre les équations. Du titre de ce livre vient le mot « algèbre », et de son nom à lui, le mot « algorithme ».' },
  { n: 6, titre: 'Inégalités et signes', stat: 'INE', pret: true, eps: [23, 24, 25, 26], fin: 't', cop: 'L', boss: 'harriot', lieu: 'Londres', stade: 30, stades: { f: 26, m: 27, d: 28, l: 29 }, lieux: { f: 'Le city, à Rio', m: 'Le village, sous les aurores', d: 'Le grand stade, jour de parade', l: 'Le chaudron, vert et rouge' }, mot: 'Dix questions sur les quatre épisodes. Ton équipe commence avec deux buts de retard. Les signes `<` et `>` ont été imprimés pour la première fois à Londres, en 1631, dans le livre de Thomas Harriot. C’est aussi le premier à avoir dessiné la Lune à travers une lunette, quelques mois avant Galilée.' }
];

const NIVEAUX = [
  { c: 'f', nom: 'Facile', tirs: 5, seuil: 3 },
  { c: 'm', nom: 'Moyen', tirs: 5, seuil: 4 },
  { c: 'd', nom: 'Difficile', tirs: 5, seuil: 4 },
  { c: 'l', nom: 'Légende', tirs: 5, seuil: 4 }
];
const FINALE = { nom: 'Finale', tirs: 10, seuil: 8 };

const EPISODES = [
  { n: 1, ch: 1, titre: 'Le tournoi', sujet: 'Multiples et diviseurs', video: 'e01', duree: 441, promesse: 'Savoir si un nombre en divise un autre, et trouver tous ses diviseurs.' },
  { n: 2, ch: 1, titre: 'La caisse claire', sujet: 'Pair, impair et démonstrations', video: 'e02', duree: 426, promesse: 'Écrire un nombre 2k ou 2k + 1, et prouver une règle avec des lettres.' },
  { n: 3, ch: 1, titre: 'Le meilleur tireur', sujet: 'Fractions irréductibles', video: 'e03', duree: 437, promesse: 'Simplifier une fraction jusqu’au bout, et comparer deux tireurs.' },
  { n: 4, ch: 2, titre: 'Les nombres d’un match', sujet: 'Les familles de nombres', video: 'e04', duree: 451, promesse: 'Trouver la plus petite famille d’un nombre : ℕ, ℤ, 𝔻, ℚ ou ℝ.' },
  { n: 5, ch: 2, titre: 'L’enquête √2', sujet: 'Prouver par l’absurde', video: 'e05a', duree: 403, parties: [{ video: 'e05a', duree: 403, titre: 'L’alibi' }, { video: 'e05b', duree: 411, titre: 'L’enquête √2' }], promesse: 'Prouver que [1/3] n’est pas un décimal, et que √2 n’est pas une fraction.' },
  { n: 6, ch: 2, titre: 'Le filtre à joueurs', sujet: 'Les intervalles', video: 'e06', duree: 527, promesse: 'Écrire un intervalle, puis trouver une intersection ou une réunion.' },
  { n: 7, ch: 2, titre: 'Dans la zone', sujet: 'La valeur absolue', video: 'e07', duree: 448, promesse: 'Voir |x − a| comme une distance, et en faire un intervalle.' },
  { n: 8, ch: 2, titre: 'Arrondir sans mentir', sujet: 'Encadrer et arrondir', video: 'e08', duree: 495, promesse: 'Encadrer un nombre, puis choisir et justifier un arrondi.' },
  { n: 9, ch: 3, titre: 'Devenir viral', sujet: 'Les puissances', video: 'e09', duree: 454, promesse: 'Multiplier et diviser des puissances, même avec un exposant négatif.' },
  { n: 10, ch: 3, titre: 'Un milliard d’écoutes', sujet: 'L’écriture scientifique', video: 'e10', duree: 494, promesse: 'Écrire un nombre géant ou minuscule, et calculer avec.' },
  { n: 11, ch: 3, titre: 'Le côté du carré', sujet: 'Les racines carrées', video: 'e11a', duree: 423, parties: [{ video: 'e11a', duree: 423, titre: 'Le côté du carré' }, { video: 'e11b', duree: 412, titre: 'La preuve et le piège' }], promesse: 'Simplifier une racine, et prouver que √a × √b = √{ab}.' },
  { n: 12, ch: 3, titre: 'L’aller-retour', sujet: 'Des fractions avec des lettres', video: 'e12', duree: 412, promesse: 'Écrire une somme de fractions avec x en une seule fraction.' },
  { n: 13, ch: 4, titre: 'Agrandir le terrain', sujet: 'Développer et réduire', video: 'e13', duree: 487, promesse: 'Développer deux parenthèses, puis réduire, sans te tromper de signe.' },
  { n: 14, ch: 4, titre: 'Plus vite que la calculatrice', sujet: 'Les identités remarquables', video: 'e14', duree: 471, promesse: 'Développer un carré d’un coup, et calculer 51 au carré de tête.' },
  { n: 15, ch: 4, titre: 'Ce qu’ils ont en commun', sujet: 'Factoriser', video: 'e15', duree: 434, promesse: 'Trouver le facteur commun, même quand c’est une parenthèse.' },
  { n: 16, ch: 4, titre: 'La bonne forme', sujet: 'Choisir la bonne forme', video: 'e16', duree: 462, promesse: 'Factoriser avec une identité, puis choisir la forme qui donne la réponse.' },
  { n: 17, ch: 4, titre: 'Retourner une formule', sujet: 'Isoler une lettre', video: 'e17', duree: 507, promesse: 'Mettre une lettre toute seule, dans n’importe quelle formule.' },
  { n: 18, ch: 5, titre: 'Deux clubs, un budget', sujet: 'Les équations', video: 'e18', duree: 475, promesse: 'Trouver le nombre inconnu, en faisant le même geste des deux côtés.' },
  { n: 19, ch: 5, titre: 'À l’est ou à l’ouest ?', sujet: 'x au carré = un nombre', video: 'e19', duree: 421, promesse: 'Savoir quand il y a deux solutions, une seule, ou aucune.' },
  { n: 20, ch: 5, titre: 'Quand le ballon retombe', sujet: 'Le produit nul', video: 'e20', duree: 406, promesse: 'Résoudre d’un coup dès que je vois « égale zéro ».' },
  { n: 21, ch: 5, titre: 'Remonter ses stats', sujet: 'x au dénominateur', video: 'e21', duree: 494, promesse: 'Résoudre avec une fraction, sans oublier la valeur interdite.' },
  { n: 22, ch: 5, titre: 'Traduire en équation', sujet: 'Mettre en équation', video: 'e22', duree: 498, promesse: 'Transformer une histoire en équation, puis répondre par une phrase.' },
  { n: 23, ch: 6, titre: 'De combien, ou combien de fois ?', sujet: 'Comparer et encadrer', video: 'e23', duree: 462, promesse: 'Comparer deux nombres, et savoir quand l’ordre se retourne.' },
  { n: 24, ch: 6, titre: 'Rester dans le budget', sujet: 'Les inéquations', video: 'e24', duree: 476, promesse: 'Trouver toutes les solutions d’une inéquation, et répondre à la question.' },
  { n: 25, ch: 6, titre: 'Dans le vert ou dans le rouge', sujet: 'Le signe d’un produit', video: 'e25', duree: 473, promesse: 'Remplir un tableau de signes, et lire les solutions.' },
  { n: 26, ch: 6, titre: 'La case interdite', sujet: 'Le signe d’un quotient', video: 'e26', duree: 546, promesse: 'Étudier un quotient, sans oublier la valeur interdite.' }
];

const Q = {}; // toutes les recettes, rangées par clé : épisode + niveau
const pose = (cle, liste) => { Q[cle] = liste.map((o, i) => ({ id: cle + (i + 1), cle, ...o })); };
const div = (n, d) => n % d === 0;
const reste = (a, b) => `\`${nb(a)} = ${nb(Math.floor(a / b))} × ${b} + ${a % b}\` : il reste ${a % b}.`;

/* =====================================================================================
   ÉPISODE 1 : multiples et diviseurs
   ===================================================================================== */
pose('1f', [
  { no: 'Multiple ou diviseur', f: r => {
    const [k, b] = r.tq(() => [r.i(3, 12), r.i(3, 12)], ([k, b]) => k % b && b % k), a = k * b;
    return { t: 'liste', q: `On sait que \`${a} = ${k} × ${b}\`. Quelle phrase est vraie ?`, _: { a, b, k },
      c: [{ t: `${a} est un multiple de ${b}`, ok: 1 }, { t: `${a} est un diviseur de ${b}`, e: `Les deux mots sont inversés. Le multiple, c’est le total : ici, ${a}.` }, { t: `${b} est un multiple de ${a}`, e: `${b} est plus petit que ${a}. C’est lui qui partage : c’est un diviseur.` }, { t: `${k} est un multiple de ${b}`, e: `${k} et ${b} se multiplient pour faire ${a}. Entre eux, il n’y a rien de spécial.` }],
      h: 'Le multiple, c’est le total. Le diviseur, c’est la taille d’une équipe.', x: [`${a}, c’est le total : c’est le multiple.`, `${k} et ${b} partagent ${a} sans reste : ce sont des diviseurs.`], o: `${a} est le total, donc c’est lui le multiple.`, v: [1, 106] };
  } },
  { no: 'Reste', f: r => {
    const b = r.i(4, 9), q = r.i(4, 9), re = r.i(1, b - 1), a = b * q + re, J = r.joueur();
    return { t: 'nb', q: `${J} range ${a} ballons dans des filets de ${b}. Combien de ballons restent sans filet ?`, s: INVENTE, av: 'Il en reste', r: re, _: { a, b },
      h: `Combien de filets de ${b} peut-on remplir en entier ?`, x: [`${q} filets pleins : \`${q} × ${b} = ${q * b}\`.`, `\`${a} − ${q * b} = ${re}\` : il reste ${re} ballon${re > 1 ? 's' : ''}.`], o: `\`${a} = ${q} × ${b} + ${re}\``,
      err: v => v === q ? `${q}, c’est le nombre de filets pleins. On cherche ce qui reste à la fin.` : v === b - re ? `${v}, c’est ce qu’il manque pour remplir un filet de plus.` : v >= b ? `S’il restait ${v} ballons, on pourrait encore remplir un filet.` : '', v: [1, 86] };
  } },
  { no: 'Reconnaître un multiple', f: r => {
    const b = r.de([3, 4, 6, 7, 8, 9]), k = r.i(5, 12), a = b * k;
    const w = r.n(3, () => r.de([a + r.i(-6, 6), r.i(2, 9) * 10 + b, a + r.de([-10, 10, 1, -1])]), x => x > b && x % b && x !== a);
    return { t: 'but', q: `Lequel de ces nombres est un multiple de ${b} ?`, _: { b, a }, c: [{ t: a, ok: 1 }, ...w.map(x => ({ t: x, e: `${reste(x, b)} Donc ${x} n’est pas un multiple de ${b}.` }))],
      h: `Récite la table de ${b}, ou fais la division : il ne doit rien rester.`, x: [`\`${a} = ${k} × ${b}\``, `${k} est un entier, donc ${a} est un multiple de ${b}.`], o: `\`${a} = ${k} × ${b}\`, pas de reste.`, v: [1, 121] };
  } },
  { no: 'Reconnaître un diviseur', f: r => {
    const n = r.de([24, 28, 30, 32, 36, 40, 42, 45, 48, 54, 56, 60, 63, 72, 80, 90]), D = diviseurs(n).filter(d => d > 2 && d < n && d < 20), d = r.de(D);
    const w = r.n(2, () => r.i(4, 19), x => n % x !== 0);
    return { t: 'but', q: `Lequel de ces nombres est un diviseur de ${n} ?`, _: { n, d }, c: [{ t: d, ok: 1 }, ...w.map(x => ({ t: x, e: `${reste(n, x)} Un diviseur ne laisse rien.` })), { t: 2 * n, e: `${2 * n} est un multiple de ${n} : c’est l’inverse. Un diviseur de ${n} ne peut pas être plus grand que ${n}.` }],
      h: `Un diviseur de ${n}, c’est une taille d’équipe qui ne laisse personne sur le banc.`, x: [`\`${n} = ${n / d} × ${d}\``, `Le partage tombe juste : ${d} est un diviseur de ${n}.`], o: `\`${n} = ${n / d} × ${d}\`, personne sur le banc.`, v: [1, 109] };
  } },
  { no: 'ℕ et ℤ', f: r => {
    const k = r.i(0, 2), n = r.i(2, 40), x = k === 0 ? n : k === 1 ? -n : null, d = r.de(['2,5', '0,8', '−1,5', '7,25', '−3,2']), T = x === null ? d : nb(x);
    const c = [{ t: 'À ℕ et à ℤ' }, { t: 'À ℤ, mais pas à ℕ' }, { t: 'Ni à ℕ, ni à ℤ' }]; c[k].ok = 1;
    const E = [['', `${T} est positif : il sert à compter, il est aussi dans ℕ.`, `${T} est un entier : il est dans les deux familles.`], [`ℕ ne contient aucun nombre négatif.`, '', `${T} est bien un entier : il est dans ℤ.`], ['Un nombre à virgule n’est pas un entier.', 'ℤ ne contient que des entiers, sans virgule.', '']][k];
    c.forEach((o, i) => { if (!o.ok) o.e = E[i]; });
    return { t: 'liste', fixe: 1, q: `À quelle famille appartient ce nombre ?`, g: T, c, _: { k, T }, h: 'ℕ : 0, 1, 2, 3… Pour ℤ, on ajoute les négatifs : −1, −2, −3…', x: ['ℕ, ce sont les entiers positifs : 0, 1, 2, 3…', 'ℤ, ce sont tous les entiers, avec les négatifs.', k === 0 ? `${T} est un entier positif : il est dans ℕ, donc aussi dans ℤ.` : k === 1 ? `${T} est un entier négatif : il est dans ℤ seulement.` : `${T} n’est pas un entier : il n’est dans aucune des deux.`],
      o: k === 0 ? 'Tout entier de ℕ est aussi dans ℤ.' : k === 1 ? 'Négatif et entier : c’est ℤ seulement.' : 'Avec une virgule, ce n’est pas un entier.', v: [1, 160] };
  } },
  { no: 'Partage exact', f: r => {
    const b = r.i(4, 11), k = r.i(4, 12), a = b * k;
    return { t: 'nb', q: `${a} joueurs, des équipes de ${b}, et personne sur le banc. Combien d’équipes peux-tu faire ?`, ap: 'équipes', r: k, _: { a, b }, h: `Cherche le nombre qui, multiplié par ${b}, donne ${a}.`, x: [`\`${a} = ${k} × ${b}\``, `Ça fait ${k} équipes de ${b}.`], o: `\`${k} × ${b} = ${a}\``, err: v => v === a - b ? 'Il ne faut pas soustraire, il faut partager.' : '', v: [1, 94] };
  } },
  { no: 'Multiple ou diviseur', f: r => {
    const b = r.i(3, 12), k = r.i(2, 9), a = b * k, cas = r.i(0, 3), m = r.pf(), f = a + r.i(1, b - 1);
    const [P, vrai, e] = cas === 0 ? [m ? `${a} est un multiple de ${b}` : `${b} est un diviseur de ${a}`, 1, `\`${a} = ${k} × ${b}\``] : cas === 1 ? [m ? `${b} est un multiple de ${a}` : `${a} est un diviseur de ${b}`, 0, `C’est l’inverse : \`${a} = ${k} × ${b}\`, donc ${a} est le multiple et ${b} le diviseur.`] : cas === 2 ? [m ? `${f} est un multiple de ${b}` : `${b} est un diviseur de ${f}`, 0, reste(f, b)] : [m ? `${a} est un multiple de ${a}` : `1 est un diviseur de ${a}`, 1, m ? `\`${a} = 1 × ${a}\` : tout nombre est un multiple de lui-même.` : `\`${a} = ${a} × 1\` : 1 divise tous les entiers.`];
    return { t: 'duel', fixe: 1, q: 'Vrai ou faux ?', g: P, _: { a, b, f, cas, m, vrai }, c: [{ t: 'Vrai', ok: vrai, e }, { t: 'Faux', ok: vrai ? 0 : 1, e }], h: 'Le multiple est le total. Le diviseur est la taille d’une équipe.', x: [e], o: e, v: [1, 391] };
  } },
  { no: 'ℕ et ℤ', f: r => {
    const y = r.i(24, 60), d = r.i(3, 19), x = y - d;
    return { t: 'nb', neg: 1, q: `Au classement, un club a marqué ${x} buts et en a encaissé ${y}. Quelle est sa différence de buts ?`, r: -d, _: { x, y }, h: 'Différence de buts : les buts marqués, moins les buts encaissés.', x: [`\`${x} − ${y} = −${d}\``, `−${d} est négatif : il est dans ℤ, pas dans ℕ.`], o: `\`${x} − ${y} = −${d}\`. Un entier de ℤ, pas de ℕ.`, err: v => v === d ? `Il manque le signe : le club a encaissé plus de buts qu’il n’en a marqué.` : '', v: [1, 175] };
  } },
  { no: '0 et 1', f: r => r.pf()
    ? { t: 'but', q: 'Quel nombre est un diviseur de tous les entiers ?', _: { k: 1 }, c: [{ t: 1, ok: 1 }, { t: 0, e: 'On ne divise jamais par 0.' }, { t: 2, e: '2 ne divise pas 7, par exemple.' }, { t: 10, e: '10 ne divise pas 7, par exemple.' }], h: 'Quelle taille d’équipe marche toujours, même avec 7 joueurs ?', x: ['Prends 7 : `7 = 7 × 1`.', 'Ça marche avec n’importe quel entier : 1 les divise tous.'], o: 'Des équipes d’un seul joueur, ça marche toujours.', v: [1, 400] }
    : { t: 'but', q: 'Quel nombre est un multiple de tous les entiers ?', _: { k: 0 }, c: [{ t: 0, ok: 1 }, { t: 1, e: '1 n’est pas un multiple de 7.' }, { t: 10, e: '10 n’est pas un multiple de 7.' }, { t: 100, e: '100 n’est pas un multiple de 7 : `100 = 14 × 7 + 2`.' }], h: 'Multiplie 7 par quelque chose, puis 12 par la même chose. Quel résultat est toujours pareil ?', x: ['`0 = 0 × 7`, `0 = 0 × 12`, `0 = 0 × 45`…', '0 est donc un multiple de tous les entiers.'], o: 'Zéro fois n’importe quoi, ça fait zéro.', v: [1, 405] } },
  { no: 'Reconnaître un multiple', f: r => {
    const b = r.de([3, 4, 6, 7, 8, 9]), n = r.i(3, 4), bon = r.n(n, () => b * r.i(2, 12)), w = r.n(8 - n, () => r.i(b + 1, b * 12), x => x % b);
    return { t: 'puces', q: `Touche tous les multiples de ${b}.`, _: { b }, c: r.mel([...bon.map(t => ({ t, ok: 1 })), ...w.map(t => ({ t, e: reste(t, b) }))]), h: `Il y en a ${n}. Pour chaque nombre, demande-toi : est-ce qu’il est dans la table de ${b} ?`, x: bon.sort((p, q) => p - q).map(t => `\`${t} = ${t / b} × ${b}\``), o: `${enListe(bon.slice().sort((p, q) => p - q))} sont dans la table de ${b}.`, v: [1, 121] };
  } }
]);

pose('1m', [
  { no: 'Trouver un multiple', f: r => {
    const b = r.i(7, 15), N = r.tq(() => r.i(70, 180), n => n % b > 1), k = Math.floor(N / b), a = k * b;
    return { t: 'nb', q: `Quel est le plus grand multiple de ${b} qui ne dépasse pas ${N} ?`, r: a, _: { b, N }, h: `Divise ${N} par ${b}, garde seulement le nombre entier, puis remultiplie.`, x: [`\`${k} × ${b} = ${a}\` : ça passe.`, `\`${k + 1} × ${b} = ${a + b}\` : ça dépasse ${N}.`, `La réponse est ${a}.`], o: `\`${k} × ${b} = ${a}\`, et le suivant dépasse.`,
      err: v => v > N ? `${nb(v)} dépasse ${N}.` : v % b ? `${v} n’est pas un multiple de ${b}. ${reste(v, b)}` : `${v} est bien un multiple de ${b}, mais il y en a un plus grand.`, v: [1, 121] };
  } },
  { no: 'Trouver tous les diviseurs', f: r => {
    const n = r.de([18, 20, 24, 28, 30, 32, 40, 42, 44, 45, 50, 52, 54, 64, 66, 70, 100]), D = diviseurs(n), P = paires(n), car = Number.isInteger(Math.sqrt(n));
    return { t: 'nb', q: `Combien de diviseurs positifs a le nombre ${n} ?`, ap: 'diviseurs', r: D.length, _: { n }, h: 'Cherche par paires : 1 fois…, 2 fois…, 3 fois… Arrête-toi quand les paires se croisent.', x: [`Les paires : ${P.map(p => `\`${p[0]} × ${p[1]}\``).join(', ')}.`, car ? `Attention : \`${Math.sqrt(n)} × ${Math.sqrt(n)}\` ne donne qu’un seul diviseur.` : 'Chaque paire donne deux diviseurs.', `En tout : ${enListe(D)}. Ça fait ${D.length}.`], o: `${enListe(D)} : ${D.length} diviseurs.`,
      err: v => v === D.length - 2 ? `Tu as sûrement oublié 1 et ${n} : ils comptent aussi.` : v === P.length ? `Tu as compté les paires. Chaque paire donne deux diviseurs.` : car && v === D.length + 1 ? `\`${Math.sqrt(n)} × ${Math.sqrt(n)}\` : c’est deux fois le même diviseur, il compte une seule fois.` : '', v: [1, 203] };
  } },
  { no: 'Trouver tous les diviseurs', f: r => {
    const n = r.de([36, 40, 42, 48, 54, 56, 60, 72, 80, 90]), D = diviseurs(n), bon = r.mel(D.filter(d => d > 1 && d < n)).slice(0, 4), w = r.n(4, () => r.i(4, Math.min(44, n - 1)), x => n % x);
    return { t: 'puces', q: `Touche tous les diviseurs de ${n}.`, _: { n }, c: r.mel([...bon.map(t => ({ t, ok: 1 })), ...w.map(t => ({ t, e: reste(n, t) }))]), h: `Il y en a 4 à trouver. Un diviseur de ${n} partage ${n} sans reste.`, x: bon.sort((p, q) => p - q).map(t => `\`${n} = ${n / t} × ${t}\``), o: `${enListe(bon.slice().sort((p, q) => p - q))} : le partage tombe juste.`, v: [1, 203] };
  } },
  { no: 'Prouver qu’un nombre est multiple', f: r => {
    const b = r.i(11, 19), k = r.tq(() => r.i(6, 16), k => k !== 10 && k !== b), a = b * k;
    return { t: 'nb', q: `Pour prouver que ${a} est un multiple de ${b}, on écrit \`${a} = k × ${b}\`. Combien vaut k ?`, av: 'k =', r: k, _: { a, b }, h: `Pars de \`10 × ${b} = ${10 * b}\`, puis ajoute ou enlève des ${b}.`, x: [`\`10 × ${b} = ${10 * b}\``, k > 10 ? `Il manque ${a - 10 * b}, c’est \`${k - 10} × ${b}\`.` : `C’est trop : on enlève ${10 * b - a}, c’est \`${10 - k} × ${b}\`.`, `\`${a} = ${k} × ${b}\`, donc k = ${k}.`], o: `\`${a} = ${k} × ${b}\`, et ${k} est entier.`, v: [1, 331] };
  } },
  { no: 'Multiple commun', f: r => {
    const [p, q] = r.de([[4, 6], [6, 8], [6, 9], [4, 10], [8, 12], [9, 12], [10, 15], [6, 10], [8, 10]]), L = ppcm(p, q), m = r.i(2, 4), n = m * L, A = n - r.i(4, L - 2), B = n + r.i(4, L - 2);
    return { t: 'nb', q: `Un club a entre ${A} et ${B} joueurs. On peut les ranger par ${p} ou par ${q}, sans que personne ne reste. Combien sont-ils ?`, ap: 'joueurs', r: n, _: { p, q, A, B }, h: `Écris les multiples de ${q} entre ${A} et ${B}. Garde celui qui est aussi dans la table de ${p}.`, x: [`Les multiples de ${p} et de ${q} en même temps : ${[1, 2, 3, 4].map(i => i * L).join(', ')}…`, `Entre ${A} et ${B}, il n’y a que ${n}.`, `\`${n} = ${n / p} × ${p}\` et \`${n} = ${n / q} × ${q}\`.`], o: `\`${n} = ${n / p} × ${p} = ${n / q} × ${q}\``,
      err: v => v % p === 0 && v % q === 0 ? `${nb(v)} se partage bien, mais il n’est pas entre ${A} et ${B}.` : v % p === 0 ? `Par ${p}, ça marche. Mais par ${q} : ${reste(v, q)}` : v % q === 0 ? `Par ${q}, ça marche. Mais par ${p} : ${reste(v, p)}` : '', v: [1, 121] };
  } },
  { no: 'Reste', f: r => {
    const b = r.de([45, 48, 50, 55, 60]), q = r.i(2, 6), re = r.i(3, b - 5), a = b * q + re;
    return { t: 'nb', q: `${a} supporters partent en déplacement. Un car a ${b} places. Combien de cars faut-il au minimum pour que tout le monde parte ?`, ap: 'cars', r: q + 1, _: { a, b }, h: `Combien de cars pleins ? Et ceux qui restent, tu les laisses sur le parking ?`, x: [`\`${a} = ${q} × ${b} + ${re}\``, `Avec ${q} cars, il reste ${re} supporters sur le parking.`, `Il faut un car de plus : ${q + 1} cars.`], o: `${q} cars pleins, plus un pour les ${re} derniers.`, err: v => v === q ? `Avec ${q} cars, ${re} supporters restent sur le parking.` : v > q + 1 ? 'Ça marche, mais on peut en prendre moins.' : `Avec ${v} car${v > 1 ? 's' : ''}, tout le monde ne rentre pas.`, v: [1, 80] };
  } },
  { no: 'Prouver qu’un nombre est multiple', f: r => {
    const b = r.i(7, 14), k = r.tq(() => r.i(8, 15), k => k !== 10 && k !== b), a = b * k;
    return { t: 'ordre', n: 3, q: `Prouve que ${a} est un multiple de ${b}. Touche les 3 bonnes étapes, dans l’ordre.`, _: { a, b, k }, c: r.mel([{ t: `\`${a} = ${k} × ${b}\``, k: 1 }, { t: `${k} est un nombre entier.`, k: 2 }, { t: `Donc ${a} est un multiple de ${b}.`, k: 3 }, { t: r.de([`${a} est plus grand que ${b}.`, `Donc ${b} est un multiple de ${a}.`]), k: 0 }]), h: 'Un calcul, un nombre entier, une conclusion.', x: [`Le calcul : \`${a} = ${k} × ${b}\`.`, `Le mot important : ${k} est un nombre entier.`, `La conclusion : ${a} est un multiple de ${b}.`], o: 'Un calcul, un entier, une conclusion. Ta réponse est complète.', e: 'Au contrôle, l’ordre compte : le calcul, puis « entier », puis « donc ».', v: [1, 342] };
  } },
  { no: '0 et 1', f: r => {
    const n = r.i(5, 19);
    return { t: 'liste', q: 'Une seule de ces phrases est fausse. Laquelle ?', _: { n }, c: [{ t: `${n} est un multiple de 0`, ok: 1 }, { t: `0 est un multiple de ${n}`, e: `Elle est vraie : \`0 = 0 × ${n}\`.` }, { t: `1 est un diviseur de ${n}`, e: `Elle est vraie : \`${n} = ${n} × 1\`.` }, { t: `${n} est un multiple de ${n}`, e: `Elle est vraie : \`${n} = 1 × ${n}\`.` }], h: 'Pour chaque phrase, essaie d’écrire : le total = un entier × la taille.', x: [`Il faudrait un entier k avec \`${n} = k × 0\`.`, `Mais \`k × 0\` fait toujours 0, jamais ${n}.`, `Donc ${n} n’est pas un multiple de 0.`], o: `\`k × 0\` fait toujours 0, jamais ${n}.`, v: [1, 400] };
  } },
  { no: 'ℕ et ℤ', f: r => {
    const b = r.i(4, 9), k = r.i(3, 9), oui = r.pf(), a = oui ? b * k : b * k + r.i(1, b - 1), e = oui ? `\`−${a} = (−${k}) × ${b}\`, et −${k} est un entier.` : `${a} n’est pas dans la table de ${b}, et le signe n’y change rien.`;
    return { t: 'duel', fixe: 1, q: 'Vrai ou faux ?', g: `−${a} est un multiple de ${b}`, _: { a: -a, b, oui }, c: [{ t: 'Vrai', ok: oui ? 1 : 0, e }, { t: 'Faux', ok: oui ? 0 : 1, e }], h: 'La définition dit : k est un entier. Rien n’interdit à k d’être négatif.', x: [e, oui ? `Donc −${a} est un multiple de ${b}.` : `Donc −${a} n’est pas un multiple de ${b}.`], o: e, v: [1, 185] };
  } },
  { no: 'ℕ et ℤ', f: r => {
    const k = r.i(0, 2), b = r.i(2, 9), m = r.i(2, 9), a = k === 2 ? r.tq(() => r.i(5, 40), a => a % b) : b * m, sg = k === 1 ? '−' : k === 2 && r.pf() ? '−' : '';
    const c = [{ t: 'À ℕ et à ℤ' }, { t: 'À ℤ, mais pas à ℕ' }, { t: 'Ni à ℕ, ni à ℤ' }]; c[k].ok = 1; c.forEach(o => { if (!o.ok) o.e = k === 2 ? `Le partage ne tombe pas juste : ${reste(a, b)} Ce n’est pas un entier.` : `Fais d’abord la division : elle donne ${sg}${m}, un entier ${k ? 'négatif' : 'positif'}.`; });
    return { t: 'liste', fixe: 1, q: 'À quelle famille appartient ce nombre ?', g: `${sg}[${a}/${b}]`, c, _: { a, b, k, sg }, h: 'Une fraction peut cacher un entier. Fais la division.', x: k === 2 ? [`${reste(a, b)}`, 'Le résultat n’est pas un entier : il n’est ni dans ℕ, ni dans ℤ.'] : [`\`${a} ÷ ${b} = ${m}\``, k ? `Le nombre vaut −${m} : dans ℤ, mais pas dans ℕ.` : `Le nombre vaut ${m} : dans ℕ, donc aussi dans ℤ.`], o: k === 2 ? 'La division ne tombe pas juste : pas un entier.' : `C’est ${sg}${m} déguisé en fraction.`, v: [1, 185] };
  } }
]);

pose('1d', [
  { no: 'Critères de divisibilité', f: r => {
    const [p, s] = r.tq(() => [r.i(1, 9), r.i(0, 9)], ([p, s]) => (p + s) % 9), c = 9 - (p + s) % 9; // chiffre unique pour 9
    return { t: 'nb', q: `Il manque un chiffre à ce nombre. On sait que c’est un multiple de 9. Quel est ce chiffre ?`, g: `${p} □ ${s}`, r: c, _: { p, s }, h: 'Un nombre est un multiple de 9 quand la somme de ses chiffres est un multiple de 9.', x: [`Les chiffres connus : \`${p} + ${s} = ${p + s}\`.`, `Il faut arriver à ${p + s + c}, qui est un multiple de 9.`, `Le chiffre caché est ${c} : \`${100 * p + 10 * c + s} = ${(100 * p + 10 * c + s) / 9} × 9\`.`], o: `\`${p} + ${c} + ${s} = ${p + s + c}\`, un multiple de 9.`, err: v => v > 9 ? 'On cherche un seul chiffre, entre 0 et 9.' : `Avec ${v}, la somme des chiffres fait ${p + s + v}, qui n’est pas un multiple de 9.`, v: [1, 121] };
  } },
  { no: 'Reste', f: r => {
    const [p, q] = r.de([[4, 5], [5, 6], [3, 7], [4, 7], [5, 7], [6, 7], [5, 8], [4, 9]]), L = p * q, re = r.i(1, p - 1), m = r.i(1, 2), n = L * m + re, A = n - r.i(5, L - 3), B = n + r.i(5, L - 3);
    return { t: 'nb', q: `Par équipes de ${p}, il reste ${re} joueur${re > 1 ? 's' : ''}. Par équipes de ${q}, il en reste aussi ${re}. Ils sont entre ${A} et ${B}. Combien sont-ils ?`, ap: 'joueurs', r: n, _: { p, q, re, A, B }, h: `Fais sortir ${re > 1 ? `les ${re} joueurs` : 'le joueur'} en trop. Ceux qui restent se rangent par ${p} et par ${q}.`, x: [`Sans ${re > 1 ? `les ${re} joueurs` : 'le joueur'} en trop, le total est un multiple de ${p} et de ${q} : ${L}, ${2 * L}, ${3 * L}…`, `On remet ${re} : ${L + re}, ${2 * L + re}, ${3 * L + re}…`, `Entre ${A} et ${B}, c’est ${n}.`], o: `\`${n} − ${re} = ${n - re}\`, un multiple de ${p} et de ${q}.`,
      err: v => v === n - re ? `Tu y es presque : il faut remettre ${re > 1 ? `les ${re} joueurs` : 'le joueur'} en trop.` : v % p !== re ? `Par ${p} : ${v % p ? reste(v, p) : 'il ne reste personne.'} On veut ${re}.` : v % q !== re ? `Par ${q} : ${v % q ? reste(v, q) : 'il ne reste personne.'} On veut ${re}.` : `${v} n’est pas entre ${A} et ${B}.`, v: [1, 80] };
  } },
  { no: 'Compter des multiples', f: r => {
    const b = r.i(6, 13), k1 = r.i(3, 7), k2 = k1 + r.i(5, 11), A = b * k1 - r.de([0, 0, 1, 2]), B = b * k2 + r.de([0, 1, 3]), n = k2 - k1 + 1;
    return { t: 'nb', q: `Combien y a-t-il de multiples de ${b} entre ${A} et ${B}, ces deux nombres compris ?`, r: n, _: { b, A, B }, h: `Trouve le premier et le dernier. Écris-les sous la forme k × ${b}, puis compte les k.`, x: [`Le premier : \`${b * k1} = ${k1} × ${b}\`. Le dernier : \`${b * k2} = ${k2} × ${b}\`.`, `On compte les entiers de ${k1} à ${k2} : \`${k2} − ${k1} + 1 = ${n}\`.`], o: `De \`${k1} × ${b}\` à \`${k2} × ${b}\` : ${n} multiples.`, err: v => v === n - 1 ? `Presque. De ${k1} à ${k2}, il y a \`${k2} − ${k1} + 1\` nombres : le premier compte aussi.` : '', v: [1, 121] };
  } },
  { no: 'Multiple commun', f: r => {
    const [p, q] = r.de([[60, 72], [48, 60], [54, 72], [60, 84], [45, 60], [50, 75], [56, 84], [64, 80], [63, 84], [60, 75]]), L = ppcm(p, q), [J, K] = r.deux();
    return { t: 'nb', q: `${J} fait un tour de terrain en ${p} secondes, ${K} en ${q} secondes. Ils partent ensemble. Au bout de combien de secondes repassent-ils ensemble au départ ?`, s: INVENTE, ap: 's', r: L, _: { p, q }, h: `Cherche le premier nombre qui est à la fois un multiple de ${p} et de ${q}.`, x: [`Les multiples de ${q} : ${Array.from({ length: L / q }, (_, i) => q * (i + 1)).join(', ')}.`, `Le premier qui est aussi un multiple de ${p}, c’est ${L}.`, `${J} a fait ${L / p} tours, ${K} ${L / q} tours.`], o: `${L / p} tours pour l’un, ${L / q} pour l’autre.`, err: v => v === p * q ? 'À ce moment-là, ils sont bien ensemble au départ. Mais ce n’est pas la première fois.' : v % p === 0 && v % q === 0 ? 'Ils sont bien ensemble, mais ce n’est pas la première fois.' : v === p + q ? 'Additionner les temps ne dit pas quand ils se retrouvent. Cherche un multiple commun.' : '', v: [1, 121] };
  } },
  { no: 'Trouver tous les diviseurs', f: r => {
    const p = r.de([3, 5, 7, 11]), n = p * p, pr = r.de([13, 17, 19, 23, 29, 31]), w = r.n(2, () => r.de([8, 10, 12, 14, 15, 18, 21, 26, 27, 33, 35]), x => diviseurs(x).length >= 4);
    return { t: 'but', q: 'Un seul de ces nombres a exactement 3 diviseurs positifs. Lequel ?', _: { n }, c: [{ t: n, ok: 1 }, { t: pr, e: `${pr} n’a que 2 diviseurs : 1 et ${pr}.` }, ...w.map(x => ({ t: x, e: `${x} a ${diviseurs(x).length} diviseurs : ${enListe(diviseurs(x))}.` }))], h: 'Les diviseurs vont par paires. Pour en avoir un nombre impair, il faut une paire double, comme `5 × 5`.', x: [`Les paires de ${n} : \`1 × ${n}\` et \`${p} × ${p}\`.`, `La deuxième paire ne donne qu’un diviseur. En tout : 1, ${p} et ${n}.`], o: `1, ${p} et ${n} : \`${p} × ${p}\` ne compte qu’une fois.`, v: [1, 359] };
  } },
  { no: 'Trouver tous les diviseurs', f: r => {
    const n = r.de([60, 72, 90, 96, 108, 120, 144, 150]), A = r.i(4, 6), B = r.i(13, 18), L = diviseurs(n).filter(d => d >= A && d <= B);
    return { t: 'nb', q: `${n} inscrits au tournoi. Toutes les équipes ont la même taille, entre ${A} et ${B} joueurs, et personne ne reste sur le banc. Combien de tailles sont possibles ?`, r: L.length, _: { n, A, B }, h: `Cherche les diviseurs de ${n} par paires, puis garde ceux qui sont entre ${A} et ${B}.`, x: [`Les diviseurs de ${n} : ${enListe(diviseurs(n))}.`, `Entre ${A} et ${B} : ${enListe(L)}.`, `Ça fait ${L.length} tailles possibles.`], o: `${enListe(L)} : ${L.length} tailles.`, err: v => v > L.length ? `Vérifie chaque taille : ${n} doit se partager sans reste, et la taille doit être entre ${A} et ${B}.` : 'Il en manque. Cherche bien par paires.', v: [1, 193] };
  } },
  { no: 'Trouver tous les diviseurs', f: r => {
    const n = r.i(11, 24), P = n * (n + 1);
    return { t: 'nb', q: `Deux numéros de maillot se suivent. Si on les multiplie, on trouve ${P}. Quel est le plus petit des deux ?`, r: n, _: { P }, h: `Cherche un nombre qui, multiplié par lui-même, donne un peu moins que ${P}.`, x: [`\`${n} × ${n} = ${n * n}\` : un peu moins que ${P}.`, `\`${n} × ${n + 1} = ${P}\` : c’est bon.`, `Le plus petit est ${n}.`], o: `\`${n} × ${n + 1} = ${P}\``, err: v => v === n + 1 ? `${n + 1}, c’est le plus grand des deux.` : v > 0 && P % v === 0 ? `\`${v} × ${P / v} = ${P}\`, mais ces deux nombres ne se suivent pas.` : '', v: [1, 203] };
  } },
  { no: 'Raisonner avec les diviseurs', f: r => {
    const [m, bon, w] = r.de([[12, 6, [8, 5, 24]], [18, 9, [4, 12, 36]], [20, 10, [8, 15, 40]], [28, 14, [8, 21, 56]], [30, 15, [4, 20, 60]], [45, 15, [2, 10, 90]], [24, 12, [16, 9, 48]]]);
    return { t: 'but', q: `n est un multiple de ${m}, mais on ne sait pas lequel. Quel nombre est forcément un diviseur de n ?`, _: { m, bon, w }, c: [{ t: bon, ok: 1 }, ...w.map(x => ({ t: x, e: `Pas forcément. Avec \`n = ${m}\` : ${x > m ? `${m} est plus petit que ${x}, il ne se partage pas par ${x}.` : reste(m, x)}` }))], h: `Teste avec le plus simple : \`n = ${m}\`. Ce qui rate déjà est éliminé.`, x: [`\`n = k × ${m}\`, avec k entier.`, `Or \`${m} = ${m / bon} × ${bon}\`. Donc \`n = k × ${m / bon} × ${bon}\`.`, `${bon} divise n, quel que soit k.`], o: `Ce qui divise ${m} divise tous ses multiples.`, v: [1, 131] };
  } },
  { no: 'Multiple commun', f: r => {
    const { p, q, n, s } = r.tq(() => { const [p, q] = r.de([[4, 7], [3, 8], [4, 9], [5, 6], [3, 7], [6, 8], [4, 5], [2, 9], [3, 5], [4, 6]]), L = ppcm(p, q), T = []; for (let x = L; x < 100; x += L) if (x > 9) T.push(x); const n = r.de(T), so = x => Math.floor(x / 10) + x % 10; return { p, q, n, s: so(n), u: T.filter(x => so(x) === so(n)).length, nb: T.length }; }, o => o.u === 1 && o.nb > 1);
    return { t: 'nb', q: `Qui suis-je ? J’ai deux chiffres. Je suis un multiple de ${p} et de ${q}. La somme de mes chiffres vaut ${s}.`, r: n, _: { p, q, s }, h: `Écris d’abord tous les nombres à deux chiffres qui sont à la fois multiples de ${p} et de ${q}.`, x: [`Multiples de ${p} et de ${q} : ${(() => { const L = ppcm(p, q), T = []; for (let x = L; x < 100; x += L) if (x > 9) T.push(x); return enListe(T); })()}.`, `La somme des chiffres vaut ${s} : c’est ${n}.`], o: `\`${n} = ${n / p} × ${p} = ${n / q} × ${q}\``, err: v => v < 10 || v > 99 ? 'Il faut un nombre à deux chiffres.' : v % p || v % q ? `${v} n’est pas un multiple de ${v % p ? p : q}.` : `${v} est bien un multiple des deux, mais la somme de ses chiffres ne vaut pas ${s}.`, v: [1, 121] };
  } }
]);

const plusPetit = (mods, re, d) => { for (let n = 1; n < 5000; n++) if (mods.every(m => n % m === re) && n % d === 0) return n; };
pose('1l', [
  { no: 'Reste', f: r => {
    const [mods, re, d] = r.de([[[2, 3, 4], 1, 5], [[2, 3, 5], 1, 7], [[3, 4, 6], 1, 7], [[2, 3, 4, 5, 6], 1, 7], [[4, 5], 2, 3], [[4, 6], 3, 5], [[3, 5], 2, 4], [[4, 5, 6], 1, 11], [[4, 6, 9], 3, 5]]), n = plusPetit(mods, re, d), L = mods.reduce(ppcm), T = []; for (let x = L + re; x <= n; x += L) T.push(x);
    return { t: 'nb', q: `Des joueurs se rangent ${enListe(mods.map(m => 'par ' + m), 'ou')} : il en reste toujours ${re}. Mais par ${d}, personne ne reste. Quel est le plus petit nombre de joueurs possible ?`, ap: 'joueurs', r: n, _: { mods, re, d }, h: `Fais sortir ${re > 1 ? `les ${re} joueurs` : 'le joueur'} en trop : ceux qui restent forment un multiple ${enListe(mods.map(m => 'de ' + m))} en même temps.`, x: [`Sans ${re > 1 ? `les ${re} joueurs` : 'le joueur'} en trop, on a un multiple ${enListe(mods.map(m => 'de ' + m))} : ${L}, ${2 * L}, ${3 * L}…`, `On remet ${re} : ${T.length > 6 ? T.slice(0, 5).join(', ') + '… jusqu’à ' + n : enListe(T, 'puis')}.`, `Le premier qui se partage par ${d}, c’est ${n} : \`${n} = ${n / d} × ${d}\`.`], o: `\`${n} = ${n / d} × ${d}\` et \`${n} − ${re} = ${n - re}\`.`, err: v => v % d ? `Par ${d} : ${reste(v, d)} On veut zéro.` : mods.some(m => v % m !== re) ? (m => `Par ${m} : ${v % m ? reste(v, m) : 'il ne reste personne.'} On veut ${re}.`)(mods.find(m => v % m !== re)) : 'Ça marche, mais il y a plus petit.', v: [1, 80] };
  } },
  { no: 'Compter des multiples', f: r => {
    const [a, b] = r.de([[3, 5], [4, 6], [2, 7], [4, 5], [6, 9], [3, 7], [5, 6]]), N = r.de([60, 80, 100, 120, 150]), A = Math.floor(N / a), B = Math.floor(N / b), L = ppcm(a, b), C = Math.floor(N / L), n = A + B - C;
    return { t: 'nb', q: `Combien d’entiers de 1 à ${N} sont des multiples de ${a} ou de ${b} ?`, r: n, _: { a, b, N }, h: `Compte les multiples de ${a}, puis ceux de ${b}. Attention à ceux qui sont dans les deux listes.`, x: [`Multiples de ${a} : ${A}. Multiples de ${b} : ${B}.`, `Ceux qui sont dans les deux listes sont les multiples de ${L} : il y en a ${C}.`, `On les a comptés deux fois : \`${A} + ${B} − ${C} = ${n}\`.`], o: `\`${A} + ${B} − ${C} = ${n}\``, err: v => v === A + B ? `Tu as compté deux fois les multiples de ${L}, comme ${L} lui-même.` : v === C ? 'Tu as compté ceux qui sont dans les deux listes. « Ou » veut dire : au moins une des deux.' : '', v: [1, 121] };
  } },
  { no: 'Raisonner avec les diviseurs', f: r => {
    const N = r.de([20, 30, 40, 50, 60, 70, 90, 100]), n = Math.floor(Math.sqrt(N)), C = Array.from({ length: n }, (_, i) => (i + 1) ** 2);
    return { t: 'nb', q: `${N} casiers fermés, numérotés de 1 à ${N}. Le joueur 1 touche tous les casiers, le joueur 2 les multiples de 2, le joueur 3 les multiples de 3, et ainsi de suite jusqu’au joueur ${N}. Un casier touché s’ouvre, ou se referme s’il était ouvert. Combien sont ouverts à la fin ?`, r: n, _: { N }, h: 'Le casier 12 est touché par les joueurs 1, 2, 3, 4, 6 et 12 : ses diviseurs. Quels numéros sont touchés un nombre impair de fois ?', x: ['Un casier est touché une fois par diviseur de son numéro.', 'Les diviseurs vont par paires : leur nombre est pair, et le casier se referme.', 'Sauf pour les carrés, comme `36 = 6 × 6` : une paire double, donc un nombre impair de diviseurs.', `Restent ouverts : ${enListe(C)}. Ça fait ${n}.`], o: `Seuls les carrés restent ouverts : ${enListe(C)}.`, err: v => v === N / 2 ? 'Le joueur 2 en ferme la moitié, mais les suivants changent encore tout. Regarde les diviseurs de chaque numéro.' : '', v: [1, 203] };
  } },
  { no: 'Raisonner avec les diviseurs', f: r => {
    const n = r.de([10, 14, 15, 18, 20, 24, 25, 28, 30]), c5 = Math.floor(n / 5) + Math.floor(n / 25), M5 = Array.from({ length: Math.floor(n / 5) }, (_, i) => 5 * (i + 1));
    return { t: 'nb', q: `On multiplie tous les entiers de 1 à ${n}. Par combien de zéros se termine le résultat ?`, g: `1 × 2 × 3 × … × ${n}`, r: c5, _: { n }, h: 'Un zéro à la fin, c’est un facteur 10, donc un 2 et un 5. Les 2, il y en a plein. Compte les 5.', x: ['Un zéro à la fin vient de `10 = 2 × 5`.', `Les multiples de 5 : ${enListe(M5)}.${n >= 25 ? ' Et `25 = 5 × 5` en donne deux.' : ''}`, `Ça fait ${c5} facteurs 5. Les 2 sont bien plus nombreux, donc on peut faire ${c5} fois 10.`], o: `${c5} facteurs 5, donc ${c5} zéros.`, err: v => n >= 25 && v === c5 - 1 ? '`25 = 5 × 5` : il apporte deux facteurs 5, pas un seul.' : v === Math.floor(n / 10) ? 'Tu as compté les dizaines. Mais `2 × 5` fait aussi un zéro.' : '', v: [1, 121] };
  } },
  { no: 'Raisonner avec les diviseurs', f: r => {
    const N = r.de([12, 16, 18, 20, 24, 28, 30]), D = diviseurs(N);
    return { t: 'nb', q: 'Pour combien d’entiers naturels n ce nombre est-il un entier ?', g: `[n + ${N + 1}/n + 1]`, r: D.length, _: { N }, h: `Écris \`n + ${N + 1} = (n + 1) + ${N}\`. Que doit faire n + 1 avec ${N} ?`, x: [`\`n + ${N + 1} = (n + 1) + ${N}\`. Le morceau n + 1 se divise toujours par n + 1.`, `Il faut donc que n + 1 divise ${N} : ${enListe(D, 'ou')}.`, `Ça donne n = ${enListe(D.map(d => d - 1), 'ou')} : ${D.length} valeurs.`], o: `n + 1 doit être un diviseur de ${N} : ${D.length} possibilités.`, err: v => v === D.length - 1 ? 'Tu as sûrement oublié n = 0 : c’est un entier naturel, et ça marche.' : '', v: [1, 203] };
  } },
  { no: 'Raisonner avec les diviseurs', f: r => {
    if (r.pf()) { const a = r.tq(() => r.i(12, 98), a => a % 11), R = a * 101; return { t: 'but', q: `On écrit deux fois de suite un nombre à deux chiffres, comme ${a}${a}. Quel nombre divise toujours le résultat ?`, _: { k: 2, bon: 101 }, c: [{ t: 101, ok: 1 }, ...[11, 99, 111].map(x => ({ t: x, e: `Pas toujours. Avec 1212 : ${1212 % x === 0 ? '' : reste(1212, x)}` }))], h: `Décompose : \`${a}${a} = ${a}00 + ${a}\`.`, x: [`\`${a}${a} = ${a} × 100 + ${a}\``, `Donc \`${a}${a} = ${a} × 101\`.`, 'Ça marche avec tous les nombres à deux chiffres.'], o: `\`${a}${a} = ${a} × 101\``, v: [1, 121] }; }
    const a = r.i(123, 987); return { t: 'but', q: `On écrit deux fois de suite un nombre à trois chiffres, comme ${a}${a}. Quel nombre divise toujours le résultat ?`, _: { k: 3, bon: 13 }, c: [{ t: 13, ok: 1 }, ...[9, 17, 19].map(x => ({ t: x, e: `Pas toujours. Avec 101101 : ${reste(101101, x)}` }))], h: `\`${a}${a} = ${a} × 1001\`. À toi de casser 1001 en facteurs.`, x: [`\`${a}${a} = ${a} × 1000 + ${a} = ${a} × 1001\``, 'Et `1001 = 7 × 11 × 13`.', 'Donc 13 divise toujours le résultat (7 et 11 aussi).'], o: '`1001 = 7 × 11 × 13`, et il est toujours caché dedans.', v: [1, 121] };
  } },
  { no: 'Trouver tous les diviseurs', f: r => {
    const d = r.de([4, 5, 6, 8, 9, 10]); let n = 1; while (diviseurs(n).length !== d) n++;
    return { t: 'nb', q: `Quel est le plus petit entier positif qui a exactement ${d} diviseurs positifs ?`, r: n, _: { d }, h: 'Les nombres pleins de petits facteurs, 2 et 3 surtout, ont beaucoup de diviseurs. Essaie dans l’ordre.', x: [`Les diviseurs de ${n} : ${enListe(diviseurs(n))}. Ça fait ${d}.`, `Aucun nombre plus petit n’en a exactement ${d}.`], o: `${enListe(diviseurs(n))} : ${d} diviseurs, et rien de plus petit ne marche.`, err: v => v > 0 && v < 5000 ? (diviseurs(v).length === d ? `${v} a bien ${d} diviseurs, mais il y a plus petit.` : `${v} a ${diviseurs(v).length} diviseur${diviseurs(v).length > 1 ? 's' : ''}.`) : '', v: [1, 203] };
  } }
]);

/* =====================================================================================
   ÉPISODE 2 : pair, impair, démonstrations
   ===================================================================================== */
const PARI = [{ t: 'Toujours pair' }, { t: 'Toujours impair' }, { t: 'Ça dépend' }];
const parite = (k, e) => PARI.map((o, i) => ({ ...o, ok: i === k ? 1 : 0, e: i === k ? '' : (Array.isArray(e) ? e[i] : e) }));

pose('2f', [
  { no: 'Pair ou impair', f: r => {
    const pair = r.pf(), P = () => r.i(2, 9) * 100 + r.i(1, 9) * 10 + r.de([0, 2, 4, 6, 8]), I = () => r.de([2, 4, 6, 8]) * 100 + r.de([2, 4, 6, 8]) * 10 + r.de([1, 3, 5, 7, 9]), I2 = () => r.i(2, 9) * 100 + r.i(1, 9) * 10 + r.de([1, 3, 5, 7, 9]), P2 = () => r.de([3, 5, 7, 9]) * 100 + r.de([1, 3, 5, 7]) * 10 + r.de([2, 4, 6, 8]);
    const b = pair ? P() : I2(), w = r.n(3, pair ? I : P2);
    return { t: 'but', q: `Lequel de ces nombres est ${pair ? 'pair' : 'impair'} ?`, _: { pair, b }, c: [{ t: b, ok: 1 }, ...w.map(x => ({ t: x, e: `Il se termine par ${x % 10} : il est ${pair ? 'impair' : 'pair'}. Seul le dernier chiffre compte.` }))], h: 'Regarde seulement le dernier chiffre.', x: [`${b} se termine par ${b % 10}.`, pair ? `\`${b} = 2 × ${b / 2}\` : il est pair.` : `\`${b} = 2 × ${(b - 1) / 2} + 1\` : il est impair.`], o: pair ? `\`${b} = 2 × ${b / 2}\`` : `\`${b} = 2 × ${(b - 1) / 2} + 1\``, v: [2, 93] };
  } },
  { no: 'Écrire 2k ou 2k + 1', f: r => {
    const k = r.i(8, 49), n = 2 * k + 1;
    return { t: 'nb', q: `On écrit ${n} sous la forme \`2k + 1\`. Combien vaut k ?`, av: 'k =', r: k, _: { n }, h: `Enlève 1 à ${n}, puis partage en deux.`, x: [`\`${n} − 1 = ${n - 1}\``, `\`${n - 1} ÷ 2 = ${k}\``, `Donc \`${n} = 2 × ${k} + 1\`.`], o: `\`${n} = 2 × ${k} + 1\``, err: v => v === k + 1 ? `\`2 × ${k + 1} + 1 = ${2 * k + 3}\` : c’est trop.` : v === n - 1 ? `${n - 1}, c’est 2k. Il reste à diviser par 2.` : `\`2 × ${nb(v)} + 1 = ${nb(2 * v + 1)}\`, pas ${n}.`, v: [2, 108] };
  } },
  { no: 'Écrire 2k ou 2k + 1', f: r => {
    const k = r.i(13, 60), n = 2 * k;
    return { t: 'nb', q: `On écrit ${n} sous la forme \`2k\`. Combien vaut k ?`, av: 'k =', r: k, _: { n }, h: '2k veut dire 2 × k. C’est la moitié qu’on cherche.', x: [`\`${n} ÷ 2 = ${k}\``, `Donc \`${n} = 2 × ${k}\`.`], o: `\`${n} = 2 × ${k}\``, err: v => v === 2 * n ? 'Tu as doublé. On cherche la moitié.' : `\`2 × ${nb(v)} = ${nb(2 * v)}\`, pas ${n}.`, v: [2, 100] };
  } },
  { no: 'Pair ou impair', f: r => {
    const n = r.i(23, 98), p = n % 2 === 0, e = p ? `\`${n} = 2 × ${n / 2}\` : temps pair, donc caisse claire.` : `\`${n} = 2 × ${(n - 1) / 2} + 1\` : temps impair, donc grosse caisse.`;
    return { t: 'duel', fixe: 1, q: `Dans la prod de l’épisode, la grosse caisse tape sur les temps impairs, la caisse claire sur les temps pairs. Qu’est-ce qui tape au ${n}^{e} temps ?`, _: { n }, c: [{ t: 'Grosse caisse', ok: p ? 0 : 1, e }, { t: 'Caisse claire', ok: p ? 1 : 0, e }], h: `${n} est-il pair ou impair ?`, x: [e], o: e, v: [2, 195] };
  } },
  { no: 'Écrire 2k ou 2k + 1', f: r => {
    const p = r.pf();
    return p ? { t: 'but', q: 'k est un entier. Quelle écriture donne toujours un nombre pair ?', _: { p }, c: [{ t: '`2k`', ok: 1 }, { t: '`2k + 1`', e: '`2k + 1`, c’est un nombre pair plus un : il est impair.' }, { t: '`k + 2`', e: 'Avec k = 3, `k + 2 = 5` : c’est impair.' }, { t: '`3k`', e: 'Avec k = 1, `3k = 3` : c’est impair.' }], h: 'Pair veut dire : multiple de 2. Donc 2 fois un entier.', x: ['Un nombre pair est un multiple de 2.', 'Il s’écrit donc `2 × k`, avec k entier.'], o: '2 fois un entier : c’est pair, toujours.', v: [2, 100] }
      : { t: 'but', q: 'k est un entier. Quelle écriture donne toujours un nombre impair ?', _: { p }, c: [{ t: '`2k + 1`', ok: 1 }, { t: '`2k`', e: '`2k` est un multiple de 2 : il est pair.' }, { t: '`k + 1`', e: 'Avec k = 3, `k + 1 = 4` : c’est pair.' }, { t: '`3k`', e: 'Avec k = 2, `3k = 6` : c’est pair.' }], h: 'Un nombre impair, c’est un nombre pair, plus un.', x: ['Un nombre pair s’écrit `2k`.', 'Un impair, c’est un de plus : `2k + 1`.'], o: 'Des paires, plus un tout seul : impair, toujours.', v: [2, 108] };
  } },
  { no: 'Parité d’une somme', f: r => {
    const [a, b, k, ex] = r.de([['deux nombres pairs', '', 0, ['4 + 10 = 14', '6 + 8 = 14']], ['deux nombres impairs', '', 0, ['3 + 5 = 8', '7 + 11 = 18']], ['un nombre pair et un nombre impair', '', 1, ['4 + 7 = 11', '10 + 3 = 13']]]);
    const e = `Essaie : \`${ex[0]}\`, \`${ex[1]}\`.`;
    return { t: 'liste', fixe: 1, q: `On additionne ${a}. Le résultat est…`, _: { a, k }, c: parite(k, e), h: 'Essaie avec de petits nombres pour te faire une idée.', x: [`Des exemples : \`${ex[0]}\`, \`${ex[1]}\`.`, k === 1 ? 'Les paires du premier, les paires du deuxième, et un tout seul : c’est impair.' : a.includes('impairs') ? 'Chacun a un joueur tout seul. Ensemble, ces deux-là font une paire : c’est pair.' : 'Que des paires d’un côté, que des paires de l’autre : c’est pair.'], o: k === 1 ? 'Il reste toujours un joueur tout seul.' : a.includes('impairs') ? 'Les deux joueurs seuls font une paire.' : 'Des paires, plus des paires : que des paires.', v: [2, 331] };
  } },
  { no: 'Pair ou impair', f: r => {
    const n = r.i(17, 87);
    return { t: 'nb', q: `${n} joueurs se mettent par deux pour les passes. Combien restent tout seuls ?`, r: n % 2, _: { n }, h: 'Pair : tout le monde a un partenaire. Impair : il en reste un.', x: [n % 2 ? `\`${n} = 2 × ${(n - 1) / 2} + 1\`` : `\`${n} = 2 × ${n / 2}\``, n % 2 ? 'Il reste un joueur tout seul.' : 'Tout le monde a un partenaire : il en reste 0.'], o: n % 2 ? `${n} est impair : il en reste un.` : `${n} est pair : personne ne reste.`, err: v => v > 1 ? 'S’il en restait deux ou plus, on pourrait encore faire une paire.' : '', v: [2, 93] };
  } },
  { no: 'Écrire 2k ou 2k + 1', f: r => {
    const k = r.i(4, 9), n = 2 * k + 1;
    return { t: 'nb', q: `\`k = ${k}\`. Combien vaut \`2k + 1\` ?`, r: n, _: { k }, h: '2k veut dire 2 × k. On multiplie d’abord, on ajoute 1 ensuite.', x: [`\`2 × ${k} = ${2 * k}\``, `\`${2 * k} + 1 = ${n}\``], o: `\`2 × ${k} + 1 = ${n}\``, err: v => v === 20 + k + 1 ? `2k veut dire 2 × k, pas les chiffres 2 et ${k} côte à côte.` : v === 2 * (k + 1) ? 'Tu as ajouté 1 trop tôt. D’abord 2 × k, ensuite + 1.' : v === k + 3 ? '2k, c’est 2 × k, pas 2 + k.' : '', v: [2, 108] };
  } },
  { no: 'Exemple ou preuve', f: r => r.pf()
    ? { t: 'duel', fixe: 1, q: '« J’ai testé dix exemples, ça marche à chaque fois. Donc c’est démontré. » Vrai ou faux ?', _: { v: 0 }, c: [{ t: 'Vrai', e: 'Le onzième exemple pourrait être faux. Dix exemples ne prouvent rien.' }, { t: 'Faux', ok: 1 }], h: 'Et si le onzième exemple ne marchait pas ?', x: ['Un exemple illustre, il ne prouve pas.', 'Pour démontrer, on prend une lettre : elle représente tous les cas à la fois.'], o: 'Un exemple illustre. Une lettre démontre.', v: [2, 160] }
    : { t: 'duel', fixe: 1, q: '« Un seul contre-exemple suffit pour montrer qu’une règle est fausse. » Vrai ou faux ?', _: { v: 1 }, c: [{ t: 'Vrai', ok: 1 }, { t: 'Faux', e: 'Si une règle rate une seule fois, elle n’est pas toujours vraie. C’est fini pour elle.' }], h: 'Une règle doit marcher à tous les coups.', x: ['Une règle dit : « ça marche toujours ».', 'Si on trouve un cas où ça rate, elle est fausse. Un seul suffit.'], o: 'Un seul raté, et la règle tombe.', v: [2, 160] } },
  { no: 'Pair ou impair', f: r => {
    const n = r.i(3, 4), bon = r.n(n, () => 2 * r.i(7, 60) + 1), w = r.n(8 - n, () => 2 * r.i(7, 60));
    return { t: 'puces', q: 'Touche tous les nombres impairs.', _: { p: 1 }, c: r.mel([...bon.map(t => ({ t, ok: 1 })), ...w.map(t => ({ t, e: `\`${t} = 2 × ${t / 2}\` : il est pair.` }))]), h: `Il y en a ${n}. Regarde le dernier chiffre.`, x: bon.map(t => `\`${t} = 2 × ${(t - 1) / 2} + 1\``), o: 'Ils se terminent par 1, 3, 5, 7 ou 9.', v: [2, 93] };
  } }
]);

pose('2m', [
  { no: 'Parité avec une lettre', f: r => {
    const a = r.i(3, 12), b = r.i(1, 9), k = a % 2 ? 2 : b % 2 ? 1 : 0;
    const dep = `Avec n = 1, ça fait ${a + b}. Avec n = 2, ça fait ${2 * a + b}.`, sur = `${a}n est toujours pair, car ${a} est pair. Et ${b} est ${b % 2 ? 'impair' : 'pair'}.`;
    return { t: 'liste', fixe: 1, q: 'n est un entier. Que peut-on dire de ce nombre ?', g: `${a}n + ${b}`, _: { a, b, k }, c: parite(k, k === 2 ? dep : sur), h: a % 2 ? 'Essaie avec n = 1, puis avec n = 2.' : `${a}n est un multiple de ${a}, donc un multiple de 2. Et ensuite on ajoute ${b}.`, x: k === 2 ? [dep, 'Un pair, un impair : ça dépend de n.'] : [sur, k ? `\`${a}n + ${b} = 2(${a / 2}n${b > 1 ? ` + ${(b - 1) / 2}` : ''}) + 1\` : c’est la forme d’un impair.` : `\`${a}n + ${b} = 2(${a / 2}n + ${b / 2})\` : c’est 2 fois un entier.`], o: k === 2 ? dep : k ? 'Un pair plus un impair : impair, à tous les coups.' : 'Un pair plus un pair : pair, à tous les coups.', v: [2, 394] };
  } },
  { no: 'Mettre 2 en facteur', f: r => {
    const a = 2 * r.i(2, 6), b = 2 * r.i(1, 7);
    return { t: 'liste', q: `Quelle écriture montre que \`${a}n + ${b}\` est toujours pair ?`, _: { a, b }, c: [{ t: `\`2(${a / 2}n + ${b / 2})\``, ok: 1 }, { t: `\`2 × ${a / 2}n + ${b}\``, e: `C’est le bon nombre, mais le + ${b} est resté dehors. On ne voit pas encore « 2 fois un entier ».` }, { t: `\`${a}(n + ${b})\``, e: `Si on développe, on trouve \`${a}n + ${a * b}\`. Ce n’est plus le même nombre.` }, { t: `\`2(${a}n + ${b})\``, e: `Ça, c’est le double : \`${2 * a}n + ${2 * b}\`.` }], h: `On veut 2 × (un entier). Coupe ${a} et ${b} en deux.`, x: [`\`${a}n = 2 × ${a / 2}n\` et \`${b} = 2 × ${b / 2}\`.`, `Le 2 sort devant : \`2(${a / 2}n + ${b / 2})\`.`, `\`${a / 2}n + ${b / 2}\` est un entier, donc le nombre est pair.`], o: '2 fois un entier : la preuve est là.', v: [2, 406] };
  } },
  { no: 'Rédiger une démonstration', f: r => ({ t: 'ordre', n: 4, q: 'Démontre : la somme d’un nombre pair et d’un nombre impair est impaire. Touche les 4 étapes, dans l’ordre.', _: {}, c: r.mel([{ t: 'On pose `a = 2k` et `b = 2m + 1`, avec k et m entiers.', k: 1 }, { t: '`a + b = 2k + 2m + 1`', k: 2 }, { t: '`a + b = 2(k + m) + 1`', k: 3 }, { t: 'k + m est entier, donc a + b est impair.', k: 4 }, { t: 'On teste : `4 + 7 = 11`, c’est impair.', k: 0 }]), h: 'Poser les lettres, calculer, mettre 2 en facteur, conclure.', x: ['On pose les lettres : `2k` et `2m + 1`.', 'On additionne : `2k + 2m + 1`.', 'On met 2 en facteur : `2(k + m) + 1`.', 'On conclut : k + m est entier, donc c’est impair.'], o: 'Poser, calculer, conclure. Et l’exemple reste sur le banc.', e: 'L’ordre : poser les lettres, calculer, factoriser, conclure. Un exemple ne prouve rien.', v: [2, 334] }) },
  { no: 'Poser les lettres', f: r => {
    const c = r.i(0, 2), m = r.i(3, 9);
    const S = [['deux nombres impairs', '`2k + 1` et `2m + 1`', '`2k + 1` et `2k + 1`', '`3` et `5`', '`2k` et `2m`', 'Ces deux nombres sont pairs.'], ['deux nombres pairs', '`2k` et `2m`', '`2k` et `2k`', '`4` et `10`', '`2k + 1` et `2m + 1`', 'Ces deux nombres sont impairs.'], [`deux multiples de ${m}`, `\`${m}k\` et \`${m}m\``, `\`${m}k\` et \`${m}k\``, `\`${m}\` et \`${2 * m}\``, `\`k + ${m}\` et \`m + ${m}\``, `Avec k = 1, \`1 + ${m} = ${m + 1}\` : ce n’est pas un multiple de ${m}.`]][c];
    if (c === 2) { S[1] = `\`${m}k\` et \`${m}p\``; S[4] = `\`k + ${m}\` et \`p + ${m}\``; }
    return { t: 'liste', q: `On veut démontrer une règle sur ${S[0]}. On commence par les écrire :`, _: { c, m }, c: [{ t: S[1], ok: 1 }, { t: S[2], e: 'Avec la même lettre, c’est deux fois le même nombre. Il faut deux lettres différentes.' }, { t: S[3], e: 'Ça, c’est un exemple. Une preuve doit marcher pour tous les nombres.' }, { t: S[4], e: S[5] }], h: 'Deux nombres différents, donc deux lettres différentes.', x: [`${S[0][0].toUpperCase() + S[0].slice(1)} : ${S[1]}.`, 'Deux lettres, parce que ce sont deux nombres différents.'], o: 'Deux nombres, deux lettres.', v: [2, 342] };
  } },
  { no: 'Exemple ou preuve', f: r => {
    const o = r.n(6, () => 2 * r.i(1, 9) + 1), S = [0, 2, 4].map(i => `\`${o[i]} + ${o[i + 1]} = ${o[i] + o[i + 1]}\``);
    return { t: 'liste', q: `Léo calcule ${enListe(S)}. Il écrit : « La somme de deux impairs est toujours paire. C’est démontré. » Qu’en penses-tu ?`, _: {}, c: [{ t: 'Sa règle est vraie, mais il ne l’a pas démontrée.', ok: 1 }, { t: 'C’est démontré : trois exemples suffisent.', e: 'Aucun nombre d’exemples ne suffit. Le suivant pourrait rater.' }, { t: 'Sa règle est fausse.', e: 'Elle est vraie : les deux joueurs qui restent seuls font une paire. Mais il faut le prouver avec des lettres.' }, { t: 'Il lui faut dix exemples de plus.', e: 'Même mille exemples ne prouvent rien. Il faut des lettres.' }], h: 'Il y a deux questions : est-ce que c’est vrai ? Est-ce que c’est prouvé ?', x: ['Trois exemples ne prouvent rien.', 'La vraie preuve : `(2k + 1) + (2m + 1) = 2(k + m + 1)`, et c’est pair.'], o: 'Vrai, mais pas prouvé. Il faut des lettres.', v: [2, 160] };
  } },
  { no: 'Parité d’un produit', f: r => {
    const [a, k, ex, why] = r.de([['un nombre pair par un nombre impair', 0, ['4 × 7 = 28', '6 × 5 = 30'], '`2k × b = 2(kb)` : c’est 2 fois un entier.'], ['deux nombres impairs', 1, ['3 × 5 = 15', '7 × 9 = 63'], '`(2k + 1)(2m + 1) = 2(2km + k + m) + 1` : c’est impair.'], ['un nombre pair par n’importe quel entier', 0, ['4 × 3 = 12', '6 × 8 = 48'], '`2k × b = 2(kb)` : c’est 2 fois un entier.']]);
    return { t: 'liste', fixe: 1, q: `On multiplie ${a}. Le résultat est…`, _: { a, k }, c: parite(k, `Essaie : \`${ex[0]}\`, \`${ex[1]}\`.`), h: 'Dès qu’il y a un facteur 2 quelque part, le produit est pair.', x: [`Des exemples : \`${ex[0]}\`, \`${ex[1]}\`.`, why], o: k ? 'Aucun facteur 2 : le produit reste impair.' : 'Un facteur 2 suffit pour rendre le produit pair.', v: [2, 247] };
  } },
  { no: 'Somme de multiples', f: r => {
    const m = r.i(3, 12);
    return { t: 'but', q: `a et b sont deux multiples de ${m} : \`a = ${m}k\` et \`b = ${m}p\`. Que met-on dans la parenthèse ?`, g: `a + b = ${m} × (…)`, _: { m }, c: [{ t: '`k + p`', ok: 1 }, { t: '`k × p`', e: 'On additionne a et b : on ne multiplie pas k et p.' }, { t: `\`k + p + ${m}\``, e: `Le ${m} est déjà sorti devant. Il ne reste pas dans la parenthèse.` }, { t: `\`${m}k + p\``, e: `Le ${m} sort des deux morceaux, pas d’un seul.` }], h: `Dans \`${m}k + ${m}p\`, le ${m} est dans les deux morceaux. Sors-le devant.`, x: [`\`a + b = ${m}k + ${m}p\``, `\`a + b = ${m}(k + p)\``, `k + p est un entier : a + b est un multiple de ${m}.`], o: `\`${m}k + ${m}p = ${m}(k + p)\`. C’est encore un multiple de ${m}.`, v: [2, 172] };
  } },
  { no: 'Parité d’une somme', f: r => {
    const L = r.n(3, () => r.i(112, 978)), i = L.filter(x => x % 2).length, p = i % 2 === 0, e = `Il y a ${i} nombre${i > 1 ? 's' : ''} impair${i > 1 ? 's' : ''}. ${i === 0 ? 'Que des paires : c’est pair.' : i === 1 ? 'Il reste un joueur tout seul : c’est impair.' : i === 2 ? 'Les deux joueurs seuls font une paire : c’est pair.' : 'Trois joueurs seuls : une paire, et un qui reste. C’est impair.'}`;
    return { t: 'duel', fixe: 1, q: 'Sans calculer la somme : elle est paire ou impaire ?', g: L.join(' + '), _: { L }, c: [{ t: 'Paire', ok: p ? 1 : 0, e }, { t: 'Impaire', ok: p ? 0 : 1, e }], h: 'Compte seulement les nombres impairs. Chacun apporte un joueur tout seul.', x: [e], o: e, v: [2, 331] };
  } },
  { no: 'Carré d’un impair', f: r => ({ t: 'liste', q: 'On termine la preuve : le carré d’un impair est impair. Que met-on dans la parenthèse ?', g: '4k² + 4k + 1 = 2(…) + 1', _: {}, c: [{ t: '`2k² + 2k`', ok: 1 }, { t: '`4k² + 4k`', e: '`2(4k² + 4k)` ferait `8k² + 8k` : c’est le double.' }, { t: '`2k² + 4k`', e: 'Il faut couper en deux les deux morceaux, le 4k aussi.' }, { t: '`k² + k`', e: '`2(k² + k)` ne donne que `2k² + 2k`.' }], h: 'Coupe 4k² en deux, puis 4k en deux.', x: ['`4k² = 2 × 2k²` et `4k = 2 × 2k`.', 'Donc `4k² + 4k + 1 = 2(2k² + 2k) + 1`.', 'C’est la forme `2 × un entier + 1` : c’est impair.'], o: '`2(2k² + 2k) + 1` : 2 fois un entier, plus un.', v: [2, 247] }) },
  { no: 'Rédiger une démonstration', f: r => {
    const m = r.i(3, 9);
    return { t: 'ordre', n: 4, q: `Démontre : la somme de deux multiples de ${m} est un multiple de ${m}. Touche les 4 étapes, dans l’ordre.`, _: { m }, c: r.mel([{ t: `Les deux nombres s’écrivent \`${m}k\` et \`${m}p\`, avec k et p entiers.`, k: 1 }, { t: `Leur somme est \`${m}k + ${m}p\`.`, k: 2 }, { t: `\`${m}k + ${m}p = ${m}(k + p)\``, k: 3 }, { t: `k + p est entier, donc c’est un multiple de ${m}.`, k: 4 }, { t: `\`${m}k + ${m}p = ${2 * m}kp\``, k: 0 }]), h: 'Poser les lettres, additionner, factoriser, conclure.', x: [`On écrit les deux multiples : \`${m}k\` et \`${m}p\`.`, `On additionne, puis on sort ${m} devant : \`${m}(k + p)\`.`, `k + p est entier : c’est un multiple de ${m}.`], o: 'C’est une des deux démonstrations à savoir refaire au contrôle.', e: `L’ordre : poser les lettres, additionner, mettre ${m} en facteur, conclure. Et \`${m}k + ${m}p\` ne fait pas \`${2 * m}kp\`.`, v: [2, 172] };
  } }
]);

pose('2d', [
  { no: 'Entiers qui se suivent', f: r => r.pf()
    ? { t: 'but', q: 'La somme de trois entiers qui se suivent est toujours un multiple de…', _: { n: 3, bon: 3 }, c: [{ t: 3, ok: 1 }, { t: 2, e: '`2 + 3 + 4 = 9` : impair.' }, { t: 6, e: '`2 + 3 + 4 = 9`, et 9 n’est pas un multiple de 6.' }, { t: 4, e: '`1 + 2 + 3 = 6`, et 6 n’est pas un multiple de 4.' }], h: 'Écris les trois nombres : n, n + 1, n + 2. Puis additionne.', x: ['`n + (n + 1) + (n + 2) = 3n + 3`', '`3n + 3 = 3(n + 1)` : c’est un multiple de 3.'], o: '`3n + 3 = 3(n + 1)`', v: [2, 166] }
    : { t: 'but', q: 'La somme de cinq entiers qui se suivent est toujours un multiple de…', _: { n: 5, bon: 5 }, c: [{ t: 5, ok: 1 }, { t: 2, e: '`1 + 2 + 3 + 4 + 5 = 15` : impair.' }, { t: 10, e: '`1 + 2 + 3 + 4 + 5 = 15`, et 15 n’est pas un multiple de 10.' }, { t: 3, e: '`2 + 3 + 4 + 5 + 6 = 20`, et 20 n’est pas un multiple de 3.' }], h: 'Écris-les : n, n + 1, n + 2, n + 3, n + 4. Puis additionne.', x: ['`n + (n + 1) + (n + 2) + (n + 3) + (n + 4) = 5n + 10`', '`5n + 10 = 5(n + 2)` : c’est un multiple de 5.'], o: '`5n + 10 = 5(n + 2)`', v: [2, 166] } },
  { no: 'Entiers qui se suivent', f: () => ({ t: 'liste', q: 'n est un entier. Pourquoi `n(n + 1)` est-il toujours pair ?', _: {}, c: [{ t: 'De deux entiers qui se suivent, l’un est pair.', ok: 1 }, { t: 'Parce que n est pair.', e: 'Pas forcément : n peut valoir 7. Mais alors c’est n + 1 qui est pair.' }, { t: 'Parce que n + 1 est pair.', e: 'Pas forcément : si n = 6, `n + 1 = 7`. Mais alors c’est n qui est pair.' }, { t: 'Parce que `2 × 3 = 6` est pair.', e: 'C’est un exemple. Ça ne prouve rien pour les autres nombres.' }], h: 'Essaie avec n = 6, puis avec n = 7. Où est le nombre pair ?', x: ['Si n est pair, le produit a un facteur 2.', 'Si n est impair, alors n + 1 est pair, et le produit a encore un facteur 2.', 'Dans tous les cas, c’est pair.'], o: 'L’un des deux est pair, donc le produit aussi.', v: [2, 166] }) },
  { no: 'Rédiger une démonstration', f: r => ({ t: 'ordre', n: 4, q: 'Démontre : le carré d’un nombre impair est impair. Touche les 4 étapes, dans l’ordre.', _: {}, c: r.mel([{ t: 'On pose `a = 2k + 1`, avec k entier.', k: 1 }, { t: '`a² = 4k² + 4k + 1`', k: 2 }, { t: '`a² = 2(2k² + 2k) + 1`', k: 3 }, { t: '2k² + 2k est entier, donc a² est impair.', k: 4 }, { t: '`a² = 4k² + 1`', k: 0 }]), h: 'Attention au piège : `(2k + 1)²`, ce n’est pas `4k² + 1`. Pense aux deux bandes du mur d’enceintes.', x: ['On pose : `a = 2k + 1`.', 'On développe : `a² = 4k² + 4k + 1`. Le 4k, ce sont les deux bandes.', 'On met 2 en facteur : `2(2k² + 2k) + 1`.', 'On conclut : c’est la forme d’un impair.'], o: 'La deuxième démonstration à savoir refaire au contrôle.', e: '`(2k + 1)²` donne `4k² + 4k + 1`. Si tu oublies le 4k, tu oublies les deux bandes du mur.', v: [2, 220] }) },
  { no: 'Mettre 2 en facteur', f: () => ({ t: 'liste', q: 'On multiplie deux nombres impairs. Que met-on dans la parenthèse ?', g: '4km + 2k + 2m + 1 = 2(…) + 1', _: {}, c: [{ t: '`2km + k + m`', ok: 1 }, { t: '`4km + k + m`', e: '`2 × 4km` ferait `8km`. Il faut couper le 4 aussi.' }, { t: '`2km + 2k + 2m`', e: '`2 × 2k` ferait `4k`. On a seulement 2k.' }, { t: '`km + k + m`', e: '`2 × km` ne donne que `2km`. On en veut 4.' }], h: 'Coupe chaque morceau en deux : 4km, 2k et 2m.', x: ['`4km = 2 × 2km`, `2k = 2 × k`, `2m = 2 × m`.', 'Donc `(2k + 1)(2m + 1) = 2(2km + k + m) + 1`.', 'Le produit de deux impairs est toujours impair.'], o: '`2(2km + k + m) + 1` : le produit de deux impairs est impair.', v: [2, 254] }) },
  { no: 'Contre-exemple', f: r => {
    const [P, bon, W] = r.de([['Tous les multiples de 3 sont impairs.', 6, [[9, 'est bien un multiple de 3 impair : il ne gêne pas la règle.'], [15, 'est bien un multiple de 3 impair : il ne gêne pas la règle.'], [8, 'n’est pas un multiple de 3 : la règle ne parle pas de lui.']]], ['Tous les nombres pairs sont des multiples de 4.', 6, [[8, 'est pair et multiple de 4 : il ne gêne pas la règle.'], [12, 'est pair et multiple de 4 : il ne gêne pas la règle.'], [9, 'n’est pas pair : la règle ne parle pas de lui.']]], ['Tous les multiples de 5 se terminent par 5.', 20, [[15, 'se termine par 5 : il ne gêne pas la règle.'], [35, 'se termine par 5 : il ne gêne pas la règle.'], [12, 'n’est pas un multiple de 5 : la règle ne parle pas de lui.']]], ['Tous les diviseurs de 30 sont plus petits que 20.', 30, [[10, 'est un diviseur de 30 plus petit que 20 : il ne gêne pas la règle.'], [15, 'est un diviseur de 30 plus petit que 20 : il ne gêne pas la règle.'], [25, 'n’est pas un diviseur de 30 : la règle ne parle pas de lui.']]], ['Le double d’un nombre est toujours plus grand que lui.', -3, [[4, ' : son double est 8, c’est bien plus grand.'], [1, ' : son double est 2, c’est bien plus grand.'], [10, ' : son double est 20, c’est bien plus grand.']]]]);
    return { t: 'but', q: `Quel nombre prouve que cette phrase est fausse ? « ${P} »`, _: { P, bon }, c: [{ t: nb(bon), ok: 1 }, ...W.map(([x, e]) => ({ t: x, e: `${x}${e.startsWith(' ') ? '' : ' '}${e}` }))], h: 'Un contre-exemple respecte le début de la phrase, mais fait rater la fin.', x: bon === -3 ? ['Le double de −3, c’est −6.', '−6 est plus petit que −3 : la phrase est fausse.'] : [bon === 6 && P.includes('3') ? '6 est un multiple de 3, et il est pair.' : bon === 6 ? '6 est pair, mais 6 n’est pas un multiple de 4.' : bon === 20 ? '20 est un multiple de 5, et il se termine par 0.' : '30 est un diviseur de 30, et il est plus grand que 20.', 'Un seul contre-exemple suffit : la phrase est fausse.'], o: 'Un seul contre-exemple, et la phrase tombe.', v: [2, 160] };
  } },
  { no: 'Entiers qui se suivent', f: r => {
    const k = r.i(12, 45), a = 2 * k + 1, S = 2 * a + 2;
    return { t: 'nb', q: `Deux nombres impairs qui se suivent, comme 7 et 9. Leur somme vaut ${S}. Quel est le plus petit des deux ?`, r: a, _: { S }, h: `Juste au milieu des deux, il y a ${S / 2}.`, x: [`Le milieu : \`${S} ÷ 2 = ${S / 2}\`.`, `Les deux impairs autour : ${a} et ${a + 2}.`, `\`${a} + ${a + 2} = ${S}\` : le plus petit est ${a}.`], o: `\`${a} + ${a + 2} = ${S}\``, err: v => v === S / 2 ? `${v}, c’est le milieu. Et il est pair.` : v === a + 2 ? `${v}, c’est le plus grand des deux.` : v % 2 === 0 ? `${v} est pair. On cherche un impair.` : '', v: [2, 108] };
  } },
  { no: 'Pair ou impair', f: r => {
    const A = r.i(11, 40), B = A + r.i(21, 60); let n = 0; for (let i = A; i <= B; i++) n += i % 2; const p = A % 2 ? A : A + 1, d = B % 2 ? B : B - 1;
    return { t: 'nb', q: `Combien y a-t-il de nombres impairs entre ${A} et ${B}, ces deux nombres compris ?`, r: n, _: { A, B }, h: 'Trouve le premier et le dernier. On avance de 2 en 2.', x: [`Le premier impair : ${p}. Le dernier : ${d}.`, `On avance de 2 en 2 : \`(${d} − ${p}) ÷ 2 = ${(d - p) / 2}\` pas.`, `Il faut compter le premier : \`${(d - p) / 2} + 1 = ${n}\`.`], o: `De ${p} à ${d}, de 2 en 2 : ${n} nombres.`, err: v => v === n - 1 ? 'Tu as compté les pas entre les nombres. Ajoute le premier.' : '', v: [2, 108] };
  } },
  { no: 'Parité avec une lettre', f: () => ({ t: 'liste', fixe: 1, q: 'n est un entier. Que peut-on dire de ce nombre ?', g: '(n + 1)² − n²', _: {}, c: parite(1, 'Essaie : `3² − 2² = 5`, `4² − 3² = 7`, `5² − 4² = 9`.'), h: 'Développe `(n + 1)²`. Beaucoup de choses s’en vont.', x: ['`(n + 1)² = n² + 2n + 1`', 'On enlève n² : il reste `2n + 1`.', 'C’est la forme d’un nombre impair.'], o: 'Il reste `2n + 1` : impair, à tous les coups.', v: [2, 247] }) },
  { no: 'Parité avec une lettre', f: r => {
    const a = r.de([3, 5, 7, 9]), b = r.i(1, 12), k = b % 2 ? 1 : 0;
    return { t: 'liste', fixe: 1, q: `n est un entier, et \`${a}n + ${b}\` est pair. Que peut-on dire de n ?`, _: { a, b }, c: [{ t: 'n est pair', ok: k ? 0 : 1 }, { t: 'n est impair', ok: k }, { t: 'On ne peut rien dire' }].map((o, i) => o.ok ? o : { ...o, e: k ? `Avec n = 2 : \`${a} × 2 + ${b} = ${2 * a + b}\`, c’est impair. Avec n = 1 : ${a + b}, c’est pair.` : `Avec n = 1 : \`${a} + ${b} = ${a + b}\`, c’est impair. Avec n = 2 : ${2 * a + b}, c’est pair.` }), h: 'Essaie avec n = 1, puis avec n = 2.', x: [`Le total est pair et ${b} est ${b % 2 ? 'impair' : 'pair'}. Donc ${a}n est ${k ? 'impair' : 'pair'}.`, `Or ${a} est impair : ${a}n est ${k ? 'impair seulement si n est impair' : 'pair seulement si n est pair'}.`], o: k ? 'Il faut un impair pour compenser l’autre impair.' : `${a} est impair : c’est donc n qui apporte le facteur 2.`, v: [2, 394] };
  } },
  { no: 'Compter les matchs', f: r => {
    const [t, m] = r.tq(() => [r.i(8, 24), r.i(3, 9)], ([t, m]) => t * m % 2 === 0 && m < t), n = t * m / 2;
    return { t: 'nb', q: `Dans un tournoi, il y a ${t} équipes. Chaque équipe joue ${m} matchs. Combien de matchs en tout ?`, ap: 'matchs', r: n, _: { t, m }, h: 'Un match, c’est deux équipes. Si tu multiplies, tu comptes chaque match deux fois.', x: [`\`${t} × ${m} = ${t * m}\` : on a compté chaque match deux fois, une fois par équipe.`, `\`${t * m} ÷ 2 = ${n}\` matchs.`], o: `\`${t} × ${m} ÷ 2 = ${n}\``, err: v => v === t * m ? 'Chaque match a deux équipes : tu l’as compté deux fois.' : '', v: [2, 93] };
  } }
]);

pose('2l', [
  { no: 'Entiers qui se suivent', f: r => {
    const c = r.de([3, 5, 7]), n = r.i(9, 40), mi = n + (c - 1) / 2, S = c * mi, mot = { 3: 'trois', 5: 'cinq', 7: 'sept' }[c];
    return { t: 'nb', q: `${mot[0].toUpperCase() + mot.slice(1)} entiers se suivent. Leur somme vaut ${S}. Quel est le plus petit ?`, r: n, _: { c, S }, h: 'Appelle celui du milieu n. Les autres se compensent autour de lui.', x: [`Autour du milieu, tout se compense : la somme vaut ${c} fois celui du milieu.`, `Le milieu : \`${S} ÷ ${c} = ${mi}\`.`, `Le plus petit : \`${mi} − ${(c - 1) / 2} = ${n}\`.`], o: `Le milieu vaut ${mi}, donc le plus petit vaut ${n}.`, err: v => v === mi ? `${v}, c’est celui du milieu.` : v === n + c - 1 ? `${v}, c’est le plus grand.` : '', v: [2, 166] };
  } },
  { no: 'Entiers qui se suivent', f: () => ({ t: 'but', q: 'Le produit de trois entiers qui se suivent est toujours un multiple de…', _: { bon: 6 }, c: [{ t: 6, ok: 1 }, { t: 4, e: '`1 × 2 × 3 = 6`, et 6 n’est pas un multiple de 4.' }, { t: 5, e: '`1 × 2 × 3 = 6`, et 6 n’est pas un multiple de 5.' }, { t: 9, e: '`1 × 2 × 3 = 6`, et 6 n’est pas un multiple de 9.' }], h: 'Sur trois entiers qui se suivent, combien sont pairs ? Combien sont des multiples de 3 ?', x: ['Sur trois entiers qui se suivent, au moins un est pair.', 'Et l’un des trois est un multiple de 3.', 'Le produit contient donc un facteur 2 et un facteur 3 : c’est un multiple de 6.'], o: 'Un pair et un multiple de 3 : ça fait 6 à tous les coups.', v: [2, 166] }) },
  { no: 'Compter les matchs', f: r => {
    const t = r.de([9, 11, 13, 15, 17, 21, 25]), m = r.tq(() => r.de([3, 5, 7]), m => m < t);
    return { t: 'liste', q: `On organise un championnat avec ${t} équipes. Chaque équipe doit jouer exactement ${m} matchs. C’est possible ?`, _: { t, m }, c: [{ t: `Impossible : \`${t} × ${m}\` est impair, et un match compte pour deux équipes.`, ok: 1 }, { t: 'Possible, si on fait bien le calendrier.', e: `Aucun calendrier ne marchera : \`${t} × ${m} = ${t * m}\` ne se partage pas en deux.` }, { t: `Possible : il y aura ${t * m} matchs.`, e: `${t * m} compte chaque match deux fois. Et ${t * m} est impair : on ne peut pas le couper en deux.` }, { t: 'Impossible : il y a trop d’équipes.', e: `Le nombre d’équipes n’est pas le problème. Avec ${t + 1} équipes, ça marcherait.` }], h: `Compte les matchs : \`${t} × ${m}\`, puis pense qu’un match a deux équipes.`, x: [`Si chaque équipe joue ${m} matchs, \`${t} × ${m} = ${t * m}\` compte chaque match deux fois.`, `Le nombre de matchs serait \`${t * m} ÷ 2\`. Ce n’est pas un entier.`, 'Donc c’est impossible, quel que soit le calendrier.'], o: `${t * m} est impair : on ne peut pas le partager en deux.`, v: [2, 172] };
  } },
  { no: 'Raisonner à l’envers', f: () => ({ t: 'liste', q: 'n est un entier, et n² est pair. Que peut-on dire de n ?', _: {}, c: [{ t: 'n est forcément pair', ok: 1 }, { t: 'n est forcément impair', e: 'Si n était impair, n² serait impair aussi. On l’a démontré dans l’épisode 2.' }, { t: 'n est un multiple de 4', e: 'Pas forcément : `6² = 36` est pair, et 6 n’est pas un multiple de 4.' }, { t: 'On ne peut rien dire', e: 'Si ! Regarde ce qui se passerait si n était impair.' }], h: 'Imagine que n soit impair. Que dit la démonstration de l’épisode 2 ?', x: ['Si n était impair, n² serait impair : c’est démontré.', 'Or ici, n² est pair.', 'Donc n ne peut pas être impair : il est pair.'], o: 'Si n était impair, n² le serait aussi. Impossible.', v: [2, 262] }) },
  { no: 'Carré d’un impair', f: () => ({ t: 'but', q: 'a est un nombre impair. `a² − 1` est toujours un multiple de…', _: { bon: 8 }, c: [{ t: 8, ok: 1 }, { t: 16, e: 'Avec a = 3 : `9 − 1 = 8`, et 8 n’est pas un multiple de 16.' }, { t: 6, e: 'Avec a = 3 : `9 − 1 = 8`, et 8 n’est pas un multiple de 6.' }, { t: 12, e: 'Avec a = 3 : `9 − 1 = 8`, et 8 n’est pas un multiple de 12.' }], h: 'Écris `a = 2k + 1`. Tu trouves `4k(k + 1)`. Et `k(k + 1)`, il est comment ?', x: ['`a = 2k + 1`, donc `a² − 1 = 4k² + 4k = 4k(k + 1)`.', 'k et k + 1 se suivent : l’un des deux est pair.', '4 fois un nombre pair : c’est un multiple de 8.'], o: '`4k(k + 1)`, avec un pair caché dedans : multiple de 8.', v: [2, 247] }) },
  { no: 'Parité d’un produit', f: r => {
    const S = r.i(1012, 1030), k = S % 2 ? 0 : 2, e = k === 2 ? 'Essaie en petit, avec une somme de 6 : `1 + 5` donne `1 × 5 = 5`, impair. `2 + 4` donne `2 × 4 = 8`, pair.' : 'La somme est impaire : l’un des deux nombres est pair, l’autre impair. Il y a un facteur 2 dans le produit.';
    return { t: 'liste', fixe: 1, q: `La somme de deux entiers vaut ${nb(S)}. Leur produit est…`, _: { S }, c: parite(k, e), h: `${nb(S)} est ${S % 2 ? 'impair' : 'pair'}. Que peut-on dire des deux nombres ?`, x: [e, k ? 'On ne peut pas savoir : ça dépend des deux nombres.' : 'Un pair fois un impair : c’est pair.'], o: k ? 'Deux pairs ou deux impairs : on ne peut pas savoir.' : 'L’un des deux est forcément pair.', v: [2, 331] };
  } },
  { no: 'Parité d’une somme', f: r => {
    const N = r.i(20, 60), T = N * (N + 1) / 2, p = T % 2 === 0, i = Math.ceil(N / 2), e = `De 1 à ${N}, il y a ${i} nombres impairs. ${i % 2 ? 'Un nombre impair de joueurs seuls : la somme est impaire.' : 'Un nombre pair de joueurs seuls : ils font des paires, la somme est paire.'}`;
    return { t: 'duel', fixe: 1, q: 'On additionne tous les entiers. La somme est paire ou impaire ?', g: `1 + 2 + 3 + … + ${N}`, _: { N }, c: [{ t: 'Paire', ok: p ? 1 : 0, e }, { t: 'Impaire', ok: p ? 0 : 1, e }], h: `Les nombres pairs ne changent rien. Combien y a-t-il de nombres impairs entre 1 et ${N} ?`, x: ['Les nombres pairs n’apportent que des paires. On les oublie.', e], o: e, v: [2, 331] };
  } },
  { no: 'Ce qui ne change pas', f: r => {
    const N = r.de([6, 7, 8, 9, 10, 11]), T = N * (N + 1) / 2, k = T % 2, e = `Quand on remplace a et b par leur différence, la parité de la somme totale ne change pas. Au départ, elle vaut ${T}.`;
    return { t: 'liste', fixe: 1, q: `Au tableau, les entiers de 1 à ${N}. À chaque tour, on efface deux nombres et on écrit leur différence. À la fin, il reste un seul nombre. Il est…`, _: { N }, c: parite(k, e), h: 'Regarde la somme de tous les nombres du tableau. Est-ce que sa parité change quand on joue un tour ?', x: [`Au départ, la somme vaut \`1 + 2 + … + ${N} = ${T}\` : c’est ${k ? 'impair' : 'pair'}.`, 'Effacer a et b et écrire `a − b` enlève `2b` à la somme : un nombre pair.', `La parité ne change donc jamais. Le dernier nombre est ${k ? 'impair' : 'pair'}, quel que soit l’ordre.`], o: `La parité de la somme ne bouge jamais : ${T} est ${k ? 'impair' : 'pair'}.`, v: [2, 331] };
  } }
]);

/* =====================================================================================
   ÉPISODE 3 : fractions irréductibles
   ===================================================================================== */
const irr = (r, max = 9, f = () => true) => r.tq(() => { const q = r.i(3, max); return [r.i(1, q - 1), q]; }, ([p, q]) => pgcd(p, q) === 1 && f(p, q));
const F = (a, b) => `[${a}/${b}]`;
/** simplification pas à pas, par petits diviseurs */
const simplifie = (a, b) => { const E = []; for (const d of [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43]) while (a % d === 0 && b % d === 0) { E.push({ d, a: a / d, b: b / d }); a /= d; b /= d; } return E; };
const etapes = (a, b) => { const E = simplifie(a, b); return E.map((e, i) => `${i ? 'Encore par' : 'On divise en haut et en bas par'} ${e.d} : ${F(e.a, e.b)}.`); };
const errFr = (a, b) => (p, q) => { const g = pgcd(a, b); if (p === b / g && q === a / g) return 'Tu as inversé le haut et le bas.'; if (q && p / q !== a / b) return p === a - (b - q) && b - q > 0 ? 'Tu as soustrait en haut et en bas. Il faut diviser.' : `${F(nb(p), nb(q))} n’est pas égale à ${F(nb(a), nb(b))}. Divise en haut et en bas par le même nombre.`; return ''; };

pose('3f', [
  { no: 'Simplifier', f: r => {
    const [p, q] = irr(r, 9), k = r.i(2, 6), a = p * k, b = q * k;
    return { t: 'fr', q: 'Simplifie cette fraction jusqu’au bout.', g: F(a, b), r: [p, q], _: { a, b }, h: `Cherche un nombre qui divise à la fois ${a} et ${b}.`, x: [...etapes(a, b), `Le seul diviseur commun de ${p} et ${q}, c’est 1 : c’est fini.`], o: `On divise en haut et en bas par ${k}.`, err: errFr(a, b), v: [3, 95] };
  } },
  { no: 'Fractions égales', f: r => {
    const [p, q] = irr(r, 7, (p, q) => p > 1 || q > 3), k = r.i(2, 5), bon = F(p * k, q * k), W = [[p + k, q + k, 'On a ajouté le même nombre en haut et en bas. Ça change la valeur : il faut multiplier.'], [p * k, q * k + r.de([-1, 1, 2]), `En haut, on a multiplié par ${k}. En bas, non.`], [q * k, p * k, 'Le haut et le bas sont inversés.'], [p * (k + 1), q * k, `En haut on a multiplié par ${k + 1}, en bas par ${k}.`]].filter(([a, b]) => a * q !== b * p && b > 0);
    const c = [{ t: bon, ok: 1 }], vu = new Set([bon]); for (const [a, b, e] of W) if (!vu.has(F(a, b)) && c.length < 4) { vu.add(F(a, b)); c.push({ t: F(a, b), e }); }
    return { t: 'but', q: `Quelle fraction est égale à ${F(p, q)} ?`, _: { p, q }, c, h: 'On multiplie, ou on divise, le haut et le bas par le même nombre.', x: [`On multiplie en haut et en bas par ${k} : ${F(p, q)} = ${bon}.`], o: `En haut et en bas : fois ${k}.`, v: [3, 95] };
  } },
  { no: 'Diviseur commun', f: r => {
    const g = r.de([3, 4, 5, 6, 7, 9]), [m, n] = r.tq(() => [r.i(2, 9), r.i(2, 9)], ([m, n]) => m < n && pgcd(m, n) === 1), a = g * m, b = g * n, w = r.n(3, () => r.i(2, 14), x => a % x || b % x);
    return { t: 'but', q: `Quel nombre divise à la fois ${a} et ${b} ?`, _: { a, b }, c: [{ t: g, ok: 1 }, ...w.map(x => ({ t: x, e: a % x === 0 ? `${x} divise ${a}, mais pas ${b}.` : b % x === 0 ? `${x} divise ${b}, mais pas ${a}.` : `${x} ne divise ni ${a}, ni ${b}.` }))], h: 'Il doit être dans les deux tables, sans reste.', x: [`\`${a} = ${m} × ${g}\` et \`${b} = ${n} × ${g}\`.`, `${g} est un diviseur commun de ${a} et ${b}.`], o: `\`${a} = ${m} × ${g}\` et \`${b} = ${n} × ${g}\``, v: [3, 124] };
  } },
  { no: 'Fractions égales', f: r => {
    const [p, q] = irr(r, 9), k = r.i(2, 7), mul = r.pf(), a = p * k, b = q * k;
    return mul ? { t: 'nb', q: 'Quel nombre se cache sous le carré ?', g: `${F(p, q)} = ${F('□', b)}`, r: a, _: { p, q, b }, h: `Pour passer de ${q} à ${b}, on a multiplié par combien ?`, x: [`En bas : \`${q} × ${k} = ${b}\`.`, `On fait pareil en haut : \`${p} × ${k} = ${a}\`.`], o: `En haut et en bas : fois ${k}.`, err: v => v === p + b - q ? `Tu as ajouté ${b - q} en haut et en bas. Il faut multiplier par le même nombre.` : '', v: [3, 95] }
      : { t: 'nb', q: 'Quel nombre se cache sous le carré ?', g: `${F(a, b)} = ${F('□', q)}`, r: p, _: { a, b, q }, h: `Pour passer de ${b} à ${q}, on a divisé par combien ?`, x: [`En bas : \`${b} ÷ ${k} = ${q}\`.`, `On fait pareil en haut : \`${a} ÷ ${k} = ${p}\`.`], o: `En haut et en bas : divisé par ${k}.`, err: v => v === a - (b - q) ? `Tu as enlevé ${b - q} en haut et en bas. Il faut diviser par le même nombre.` : '', v: [3, 95] };
  } },
  { no: 'Vocabulaire', f: r => {
    const [p, q] = irr(r, 9, (p, q) => p > 1), h = r.pf(), n = h ? p : q, e = h ? `${p} est en haut : c’est le numérateur.` : `${q} est en bas : c’est le dénominateur.`;
    return { t: 'duel', fixe: 1, q: `Dans cette fraction, comment s’appelle le nombre ${n} ?`, g: F(p, q), _: { h }, c: [{ t: 'Numérateur', ok: h ? 1 : 0, e }, { t: 'Dénominateur', ok: h ? 0 : 1, e }], h: 'Dénominateur, comme « en Dessous ».', x: ['En haut, le numérateur. En bas, le dénominateur.', e], o: e, v: [3, 87] };
  } },
  { no: 'Irréductible ou pas', f: r => {
    const [p, q] = r.tq(() => [r.i(3, 13), r.i(5, 20)], ([p, q]) => p < q && pgcd(p, q) === 1 && p > 2), bon = F(p, q), W = []; while (W.length < 3) { const g = r.de([2, 3, 5, 7]), m = r.i(2, 5), n = r.i(3, 9); if (m >= n || pgcd(m, n) !== 1) continue; const f = F(m * g, n * g); if (!W.some(w => w.t === f)) W.push({ t: f, e: `On peut encore diviser ${m * g} et ${n * g} par ${g}.` }); }
    return { t: 'but', q: 'Une seule de ces fractions est irréductible. Laquelle ?', _: { p, q }, c: [{ t: bon, ok: 1 }, ...W], h: 'Irréductible : on ne peut plus rien diviser, à part par 1.', x: [`Le seul diviseur commun de ${p} et ${q}, c’est 1.`, 'Les trois autres se simplifient encore.'], o: `${p} et ${q} n’ont que 1 en commun.`, v: [3, 160] };
  } },
  { no: 'Simplifier', f: r => {
    const [p, q] = irr(r, 8, (p, q) => p > 1), k = r.i(3, 6), a = p * k, b = q * k, J = r.joueur();
    return { t: 'fr', q: `À l’entraînement, ${J} marque ${a} penaltys sur ${b}. Écris cette fraction le plus simplement possible.`, s: INVENTE, r: [p, q], _: { a, b }, h: `Fais des paquets : par quel nombre peux-tu diviser ${a} et ${b} ?`, x: [...etapes(a, b), `En clair : ${p} buts tous les ${q} tirs.`], o: `${p} buts tous les ${q} tirs.`, err: errFr(a, b), v: [3, 102] };
  } },
  { no: 'Fractions égales', f: r => {
    const [p, q] = irr(r, 9, (p, q) => p > 1 && q > 3), vrai = r.pf(), k = r.i(2, 5), e = vrai ? `On a divisé en haut et en bas par ${k} : la valeur ne change pas.` : 'Enlever 1 en haut et en bas change la valeur. On a le droit de diviser, pas de soustraire.';
    return { t: 'duel', fixe: 1, q: 'Vrai ou faux ?', g: vrai ? `${F(p * k, q * k)} = ${F(p, q)}` : `${F(p, q)} = ${F(p - 1, q - 1)}`, _: { p, q, vrai }, c: [{ t: 'Vrai', ok: vrai ? 1 : 0, e }, { t: 'Faux', ok: vrai ? 0 : 1, e }], h: 'Pour passer de l’une à l’autre, est-ce qu’on a divisé, ou enlevé quelque chose ?', x: [e], o: e, v: [3, 389] };
  } }
]);

pose('3m', [
  { no: 'Simplifier', f: r => {
    const [p, q] = irr(r, 13, (p, q) => p > 1), k = r.tq(() => r.de([6, 8, 9, 10, 12, 14, 15, 18, 20, 21]), k => q * k <= 200), a = p * k, b = q * k;
    return { t: 'fr', q: 'Rends cette fraction irréductible.', g: F(a, b), r: [p, q], _: { a, b }, h: 'Commence petit : par 2, par 3, par 5… et continue tant que ça marche.', x: [...etapes(a, b), `${p} et ${q} n’ont plus que 1 en commun : elle est irréductible.`], o: `En un coup : on divise en haut et en bas par ${k}.`, err: errFr(a, b), v: [3, 201] };
  } },
  { no: 'Plus grand diviseur commun', f: r => {
    const g = r.i(4, 18), [m, n] = r.tq(() => [r.i(2, 9), r.i(3, 11)], ([m, n]) => m < n && pgcd(m, n) === 1 && g * n <= 144), a = g * m, b = g * n;
    return { t: 'nb', q: `Quel est le plus grand diviseur commun de ${a} et ${b} ?`, r: g, _: { a, b }, h: `Cherche les diviseurs de ${a}, du plus grand au plus petit. Le premier qui divise aussi ${b} est le bon.`, x: [`Les diviseurs de ${a} : ${enListe(diviseurs(a))}.`, `Le plus grand qui divise aussi ${b}, c’est ${g}.`, `\`${a} = ${m} × ${g}\` et \`${b} = ${n} × ${g}\`.`], o: `\`${a} = ${m} × ${g}\` et \`${b} = ${n} × ${g}\``, err: v => v > 0 && a % v === 0 && b % v === 0 ? `${v} divise bien les deux, mais il y en a un plus grand.` : v > 0 && a % v ? `${v} ne divise pas ${a}. ${reste(a, v)}` : v > 0 && b % v ? `${v} ne divise pas ${b}. ${reste(b, v)}` : '', v: [3, 169] };
  } },
  { no: 'Comparer deux tireurs', f: r => {
    const [f1, f2] = r.de([[[3, 4], [3, 4]], [[2, 3], [2, 3]], [[3, 5], [4, 5]], [[2, 3], [5, 6]], [[3, 4], [5, 8]], [[3, 4], [7, 10]], [[4, 5], [7, 10]], [[2, 3], [3, 4]], [[5, 6], [3, 4]]]), sw = r.pf(), A = sw ? f2 : f1, B = sw ? f1 : f2, [k1, k2] = r.tq(() => [r.i(3, 8), r.i(3, 8)], ([a, b]) => A[1] * a !== B[1] * b && A[0] * a !== B[0] * b), [J, K] = r.deux(), a = A[0] * k1, b = A[1] * k1, c = B[0] * k2, d = B[1] * k2, D = ppcm(A[1], B[1]), u = A[0] * D / A[1], w = B[0] * D / B[1], g = u === w ? 2 : u > w ? 0 : 1;
    const e = `${F(a, b)} = ${F(...A)} et ${F(c, d)} = ${F(...B)}.${D !== A[1] || D !== B[1] ? ` Sur ${D} tirs : ${u} buts contre ${w}.` : ''}`;
    return { t: 'liste', fixe: 1, q: `À l’entraînement, ${J} marque ${a} penaltys sur ${b}. ${K} en marque ${c} sur ${d}. Qui est le plus efficace ?`, s: INVENTE, _: { a, b, c, d, g }, c: [{ t: J }, { t: K }, { t: 'Égalité parfaite' }].map((o, i) => ({ ...o, ok: i === g ? 1 : 0, e })), h: 'Simplifie les deux fractions, puis mets-les sur le même dénominateur.', x: [`${J} : ${F(a, b)} = ${F(...A)}.`, `${K} : ${F(c, d)} = ${F(...B)}.`, g === 2 ? 'C’est la même fraction : égalité.' : `Sur ${D} tirs, ça ferait ${u} buts contre ${w}. ${g ? K : J} est devant.`], o: g === 2 ? `Les deux font ${F(...A)}.` : `Sur ${D} tirs : ${Math.max(u, w)} buts contre ${Math.min(u, w)}.`, v: [3, 309] };
  } },
  { no: 'Irréductible ou pas', f: r => {
    const [p, q] = irr(r, 11, (p, q) => p > 1 && q > 4), g = r.de([3, 5, 7]), m = p * g, n = q * g; if (m % 2 === 0 && n % 2 === 0) return Q['3m'][3].f(r);
    return { t: 'liste', q: `Léo simplifie ${F(2 * m, 2 * n)}. Il divise par 2 et s’arrête à ${F(m, n)}. Que lui dis-tu ?`, _: { m, n, g }, c: [{ t: `Continue : ${m} et ${n} se divisent encore par ${g}.`, ok: 1 }, { t: 'C’est fini : on ne peut plus diviser par 2.', e: `On ne peut plus diviser par 2, mais il n’y a pas que 2. Par ${g}, ça marche encore.` }, { t: `C’est faux : ${F(m, n)} n’est pas égal à ${F(2 * m, 2 * n)}.`, e: 'Si, c’est égal : il a divisé en haut et en bas par le même nombre.' }, { t: 'Continue : enlève 1 en haut et en bas.', e: 'On a le droit de diviser, jamais de soustraire.' }], h: 'Après 2, il faut essayer 3, puis 5, puis 7…', x: [`\`${m} = ${p} × ${g}\` et \`${n} = ${q} × ${g}\`.`, `On divise encore par ${g} : ${F(p, q)}.`, 'Là, c’est irréductible.'], o: `Il faut aller jusqu’à ${F(p, q)}.`, v: [3, 381] };
  } },
  { no: 'Fractions égales', f: r => {
    const [p, q] = irr(r, 11, (p, q) => p > 1), k = r.i(6, 15), haut = r.pf();
    return { t: 'nb', q: 'Quel nombre se cache sous le carré ?', g: haut ? `${F(p * k, q * k)} = ${F('□', q)}` : `${F(p * k, q * k)} = ${F(p, '□')}`, r: haut ? p : q, _: { p, q, k, haut }, h: haut ? `Par combien divise-t-on ${q * k} pour trouver ${q} ?` : `Par combien divise-t-on ${p * k} pour trouver ${p} ?`, x: [haut ? `En bas : \`${q * k} ÷ ${k} = ${q}\`.` : `En haut : \`${p * k} ÷ ${k} = ${p}\`.`, haut ? `Pareil en haut : \`${p * k} ÷ ${k} = ${p}\`.` : `Pareil en bas : \`${q * k} ÷ ${k} = ${q}\`.`], o: `En haut et en bas : divisé par ${k}.`, v: [3, 95] };
  } },
  { no: 'Rédiger une simplification', f: r => {
    const [p, q] = r.de([[5, 7], [3, 5], [4, 7], [2, 5], [5, 8], [7, 9], [3, 8], [5, 11]]), a = 12 * p, b = 12 * q;
    return { t: 'ordre', n: 4, q: `Rends ${F(a, b)} irréductible, comme sur ta copie. Touche les 4 étapes, dans l’ordre.`, _: { a, b }, c: r.mel([{ t: `On divise par 2 : ${F(6 * p, 6 * q)}`, k: 1 }, { t: `Encore par 2 : ${F(3 * p, 3 * q)}`, k: 2 }, { t: `On divise par 3 : ${F(p, q)}`, k: 3 }, { t: `${p} et ${q} n’ont que 1 en commun : c’est irréductible.`, k: 4 }, { t: `On enlève 2 en haut et en bas : ${F(a - 2, b - 2)}`, k: 0 }]), h: 'Diviser, vérifier, conclure. Les nombres doivent rétrécir à chaque étape.', x: [`${F(a, b)} = ${F(6 * p, 6 * q)} = ${F(3 * p, 3 * q)} = ${F(p, q)}`, `On vérifie : le seul diviseur commun de ${p} et ${q}, c’est 1.`], o: 'Diviser, vérifier, conclure.', e: 'On divise tant qu’on peut, puis on vérifie. Et on n’enlève jamais un nombre en haut et en bas.', v: [3, 329] };
  } },
  { no: 'Simplifier', f: r => {
    const [quoi, bas, haut] = r.de([['gardiens', .08, .16], ['gauchers', .15, .35], ['défenseurs', .25, .45], ['joueurs de moins de 15 ans', .2, .48]]), [n, m] = r.tq(() => [r.de([60, 72, 80, 84, 90, 96, 100, 120, 140, 150]), r.i(6, 70)], ([n, m]) => pgcd(n, m) >= 4 && m >= n * bas && m <= n * haut), g = pgcd(n, m);
    return { t: 'fr', q: `Dans un club de ${n} joueurs, il y a ${m} ${quoi}. Quelle fraction du club est-ce, le plus simplement possible ?`, r: [m / g, n / g], _: { a: m, b: n }, h: `Écris ${m} sur ${n}, puis simplifie.`, x: [`La fraction : ${F(m, n)}.`, ...etapes(m, n)], o: `${F(m, n)} = ${F(m / g, n / g)}`, err: errFr(m, n), v: [3, 201] };
  } },
  { no: 'Fractions égales', f: r => {
    const [p, q] = irr(r, 7, (p, q) => p > 1), K = r.n(3, () => r.i(2, 9)), k = r.i(3, 8), d = r.de([-1, 1]), t = [p * k + d, q * k], P = K.map(x => ({ t: F(p * x, q * x), e: `Elle vaut ${F(p, q)}, comme deux des autres.` }));
    return { t: 'but', q: 'Trois fractions sont égales, une est différente. Laquelle ?', _: { p, q, t }, c: [{ t: F(...t), ok: 1 }, ...P], h: 'Simplifie-les toutes.', x: [`Les trois autres valent ${F(p, q)}.`, `${F(...t)}, non : \`${p} × ${k} = ${p * k}\`, pas ${t[0]}.`], o: `Les autres valent toutes ${F(p, q)}.`, v: [3, 77] };
  } }
]);

pose('3d', [
  { no: 'Simplifier', f: r => {
    const g = r.de([11, 13, 17, 19, 21, 22, 26, 33, 34, 39]), [p, q] = r.tq(() => [r.i(5, 14), r.i(7, 17)], ([p, q]) => p < q && pgcd(p, q) === 1 && q * g < 480), a = p * g, b = q * g;
    return { t: 'fr', q: 'Rends cette fraction irréductible.', g: F(a, b), r: [p, q], _: { a, b }, h: `Un diviseur commun de ${a} et ${b} divise aussi leur différence : \`${b} − ${a} = ${b - a}\`. Cherche parmi les diviseurs de ${b - a}.`, x: [`\`${b} − ${a} = ${b - a}\` : tout diviseur commun divise aussi ${b - a}.`, `${g} divise ${b - a}, et il divise les deux : \`${a} = ${p} × ${g}\`, \`${b} = ${q} × ${g}\`.`, `Il reste ${F(p, q)}, irréductible.`], o: `Le plus grand diviseur commun était ${g}.`, err: errFr(a, b), v: [3, 169] };
  } },
  { no: 'Fractions égales', f: r => {
    const [p, q] = irr(r, 9, (p, q) => p > 1), k = r.i(4, 14), S = (p + q) * k;
    return { t: 'nb', q: `Une fraction est égale à ${F(p, q)}. Si on additionne son numérateur et son dénominateur, on trouve ${S}. Quel est son numérateur ?`, r: p * k, _: { p, q, S }, h: `Elle s’écrit ${F(`${p}k`, `${q}k`)}. Le haut plus le bas, ça fait ${p + q}k.`, x: [`En haut ${p}k, en bas ${q}k. Le total : ${p + q}k = ${S}.`, `Donc \`k = ${S} ÷ ${p + q} = ${k}\`.`, `Le numérateur : \`${p} × ${k} = ${p * k}\`.`], o: `${F(p * k, q * k)} : \`${p * k} + ${q * k} = ${S}\``, err: v => v === q * k ? `${v}, c’est le dénominateur.` : v === k ? `${k}, c’est le nombre par lequel on multiplie. Il reste à faire \`${p} × ${k}\`.` : '', v: [3, 95] };
  } },
  { no: 'Plus grand diviseur commun', f: r => {
    const g = r.de([30, 35, 40, 45, 50, 60]), [m, n] = r.tq(() => [r.i(5, 9), r.i(6, 13)], ([m, n]) => m < n && pgcd(m, n) === 1), a = g * m, b = g * n;
    return { t: 'nb', q: `Le vestiaire mesure ${a} cm sur ${b} cm. On veut des dalles carrées, les plus grandes possible, sans en couper une seule. Quel est le côté d’une dalle ?`, ap: 'cm', r: g, _: { a, b }, h: `Le côté doit diviser ${a} et ${b}. Et on veut le plus grand.`, x: [`Le côté est un diviseur commun de ${a} et ${b}.`, `Le plus grand, c’est ${g} : \`${a} = ${m} × ${g}\` et \`${b} = ${n} × ${g}\`.`, `Ça fait ${m} dalles sur ${n}.`], o: `${m} dalles sur ${n}, sans aucune découpe.`, err: v => v > 0 && a % v === 0 && b % v === 0 ? `Avec ${v} cm, ça marche. Mais il y a plus grand.` : v > 0 ? 'Avec cette taille, il faut couper des dalles.' : '', v: [3, 169] };
  } },
  { no: 'Irréductible ou pas', f: r => {
    const n = r.de([8, 9, 10, 12, 14, 15]), L = Array.from({ length: n - 1 }, (_, i) => i + 1).filter(i => pgcd(i, n) === 1);
    return { t: 'nb', q: `On écrit toutes les fractions ${F(1, n)}, ${F(2, n)}, … jusqu’à ${F(n - 1, n)}. Combien sont irréductibles ?`, r: L.length, _: { n }, h: `Barre tous les numérateurs qui ont un diviseur commun avec ${n}, à part 1.`, x: [`${F('a', n)} est irréductible si a et ${n} n’ont que 1 en commun.`, `Il reste : ${enListe(L)}.`, `Ça fait ${L.length} fractions.`], o: `Les numérateurs qui marchent : ${enListe(L)}.`, err: v => v === L.length - 1 ? `As-tu compté ${F(1, n)} ? Elle est irréductible aussi.` : '', v: [3, 160] };
  } },
  { no: 'Irréductible ou pas', f: r => {
    const n = r.de([12, 18, 20, 30, 24]), nbon = r.i(3, 4), bon = r.n(nbon, () => r.i(5, 37), x => pgcd(x, n) === 1), w = r.n(8 - nbon, () => r.i(4, 39), x => pgcd(x, n) > 1);
    return { t: 'puces', q: `Touche tous les nombres a pour lesquels la fraction ${F('a', n)} est irréductible.`, _: { n }, c: r.mel([...bon.map(t => ({ t, ok: 1 })), ...w.map(t => ({ t, e: `${t} et ${n} se divisent tous les deux par ${pgcd(t, n)}.` }))]), h: `Il y en a ${nbon}. Élimine ceux qui partagent un diviseur avec ${n}.`, x: [`\`${n} = ${(() => { let m = n, s = []; for (const d of [2, 3, 5]) while (m % d === 0) { s.push(d); m /= d; } return s.join(' × '); })()}\` : il faut éviter les multiples de ${enListe([2, 3, 5].filter(d => n % d === 0), 'et')}.`, `Il reste : ${enListe(bon.slice().sort((a, b) => a - b))}.`], o: `${enListe(bon.slice().sort((a, b) => a - b))} n’ont que 1 en commun avec ${n}.`, v: [3, 160] };
  } },
  { no: 'Comparer deux tireurs', f: r => {
    const S = r.mel(r.de([[[3, 4], [4, 5], [7, 10]], [[2, 3], [5, 6], [3, 4]], [[3, 5], [2, 3], [7, 15]], [[5, 8], [3, 4], [1, 2]], [[5, 6], [7, 9], [2, 3]]])), J = r.trois(), K = r.n(3, () => r.i(2, 5)), D = S.map(s => s[1]).reduce(ppcm), U = S.map(s => s[0] * D / s[1]), g = U.indexOf(Math.max(...U)), P = S.map((s, i) => [s[0] * K[i], s[1] * K[i]]), e = `Sur ${D} tirs : ${J.map((j, i) => `${j} ${U[i]}`).join(', ')}.`;
    return { t: 'liste', fixe: 1, q: `Séance de penaltys. ${J.map((j, i) => `${j} : \`${P[i][0]} sur ${P[i][1]}\``).join('. ')}. Qui est le plus efficace ?`, s: INVENTE, _: { P, g }, c: J.map((t, i) => ({ t, ok: i === g ? 1 : 0, e })), h: 'Simplifie les trois fractions, puis trouve un dénominateur commun aux trois.', x: [J.map((j, i) => `${j} : ${F(...S[i])}`).join(', ') + '.', e, `${J[g]} est devant.`], o: e, v: [3, 309] };
  } },
  { no: 'Plus grand diviseur commun', f: r => {
    const g = r.de([12, 14, 15, 16, 18, 20, 21, 24]), [m, n] = r.tq(() => [r.i(3, 8), r.i(4, 11)], ([m, n]) => m !== n && pgcd(m, n) === 1 && g * Math.max(m, n) < 230), a = g * m, b = g * n;
    return { t: 'nb', q: `On prépare des sacs tous identiques avec ${a} gourdes et ${b} chasubles, sans rien laisser. Combien de sacs peut-on faire au maximum ?`, ap: 'sacs', r: g, _: { a, b }, h: `Le nombre de sacs doit diviser ${a} et ${b}.`, x: [`Le nombre de sacs est un diviseur commun de ${a} et ${b}.`, `Le plus grand, c’est ${g}.`, `Dans chaque sac : ${m} gourdes et ${n} chasubles.`], o: `${g} sacs, avec ${m} gourdes et ${n} chasubles chacun.`, err: v => v > 0 && a % v === 0 && b % v === 0 ? `${v} sac${v > 1 ? 's' : ''}, ça marche. Mais on peut en faire plus.` : v > 0 ? `Avec ${v} sacs, il reste ${a % v ? 'des gourdes' : 'des chasubles'}.` : '', v: [3, 169] };
  } }
]);

/** l'astuce d'Euclide, écrite étape par étape */
const euclide = (a, b) => { const E = []; if (a < b) [a, b] = [b, a]; while (b) { E.push([a, b, a % b]); [a, b] = [b, a % b]; } return E; };
pose('3l', [
  { no: 'Simplifier', f: r => {
    const s = r.i(1, 4), n = r.tq(() => r.i(12, 60), n => n % s === 0 || s === 1), g = pgcd(s, n);
    return { t: 'fr', q: 'Calcule ce produit et simplifie-le jusqu’au bout.', g: `${F(s, s + 1)} × ${F(s + 1, s + 2)} × ${F(s + 2, s + 3)} × … × ${F(n - 1, n)}`, r: [s / g, n / g], _: { s, n }, h: 'Écris tout sur une seule fraction. Le bas de l’une est le haut de la suivante.', x: [`Le ${s + 1} du bas s’en va avec le ${s + 1} du haut, le ${s + 2} avec le ${s + 2}, et ainsi de suite.`, `Il ne reste que ${s} en haut et ${n} en bas : ${F(s, n)}${g > 1 ? ` = ${F(s / g, n / g)}` : ''}.`], o: `Tout s’élimine, sauf ${s} en haut et ${n} en bas.`, err: (p, q) => p === s && q === n && g > 1 ? 'C’est ça, mais on peut encore simplifier.' : '', v: [3, 95] };
  } },
  { no: 'Irréductible ou pas', f: r => {
    const n = r.de([20, 24, 30, 36, 42, 45]), L = Array.from({ length: n - 1 }, (_, i) => i + 1).filter(i => pgcd(i, n) === 1), P = [2, 3, 5, 7].filter(p => n % p === 0);
    return { t: 'nb', q: `Combien de fractions irréductibles entre 0 et 1 ont ${n} comme dénominateur ?`, r: L.length, _: { n }, h: `\`${n}\` a pour facteurs ${enListe(P)}. Élimine tous les numérateurs qui sont des multiples de ${enListe(P, 'ou')}.`, x: [`Les numérateurs vont de 1 à ${n - 1}. On élimine les multiples de ${enListe(P, 'ou')}.`, `Il reste : ${enListe(L)}.`, `Ça fait ${L.length}.`], o: `${L.length} numérateurs n’ont que 1 en commun avec ${n}.`, v: [3, 160] };
  } },
  { no: 'Irréductible ou pas', f: r => {
    const N = r.de([36, 60, 72, 84, 90, 100, 180, 210]), L = paires(N).filter(([a, b]) => a < b && pgcd(a, b) === 1);
    return { t: 'nb', q: `Une fraction est irréductible, plus petite que 1, et son numérateur multiplié par son dénominateur donne ${N}. Combien de fractions sont possibles ?`, r: L.length, _: { N }, h: `Écris les paires de diviseurs de ${N}, puis garde celles qui n’ont que 1 en commun.`, x: [`Les paires de ${N} : ${paires(N).map(p => `\`${p[0]} × ${p[1]}\``).join(', ')}.`, `Celles qui n’ont que 1 en commun : ${L.map(p => F(...p)).join(', ')}.`, `Ça fait ${L.length}.`], o: `${L.map(p => F(...p)).join(', ')}`, err: v => v === paires(N).filter(([a, b]) => a < b).length ? 'Tu as compté toutes les paires. Certaines se simplifient : il faut les enlever.' : v === L.length - 1 ? `As-tu pensé à ${F(1, N)} ?` : '', v: [3, 169] };
  } },
  { no: 'Raisonner sur les fractions', f: () => ({ t: 'liste', q: `n est un entier positif. Pourquoi ${F('n', 'n + 1')} est-elle toujours irréductible ?`, _: {}, c: [{ t: 'Un diviseur commun de n et n + 1 divise aussi leur différence, qui vaut 1.', ok: 1 }, { t: 'Parce que n est plus petit que n + 1.', e: `Ça ne suffit pas : 6 est plus petit que 8, et ${F(6, 8)} se simplifie.` }, { t: 'Parce que n et n + 1 sont impairs tous les deux.', e: 'Impossible : de deux entiers qui se suivent, l’un est pair.' }, { t: `Parce que ${F(2, 3)} et ${F(5, 6)} sont irréductibles.`, e: 'Ce sont des exemples. Ils ne prouvent rien pour les autres.' }], h: 'Imagine un nombre d qui divise n et n + 1. Que fait-il à leur différence ?', x: ['Si d divise n et n + 1, il divise aussi `(n + 1) − n = 1`.', 'Le seul entier positif qui divise 1, c’est 1.', 'Donc n et n + 1 n’ont que 1 en commun : la fraction est irréductible.'], o: 'Leur différence vaut 1, et 1 n’a qu’un diviseur.', v: [3, 374] }) },
  { no: 'L’astuce d’Euclide', f: r => {
    const [p, q, g] = r.de([[11, 17, 91], [37, 43, 31], [31, 37, 29], [23, 31, 29], [17, 23, 53], [13, 19, 47], [19, 27, 37], [29, 41, 23]]), a = p * g, b = q * g, E = euclide(b, a);
    return { t: 'fr', q: 'Personne ne devine celle-là. Rends-la irréductible.', g: F(nb(a), nb(b)), r: [p, q], _: { a, b }, h: `L’astuce d’Euclide : un diviseur commun de ${nb(a)} et ${nb(b)} divise aussi \`${nb(b)} − ${nb(a)} = ${nb(b - a)}\`. Recommence avec les deux plus petits, jusqu’au bout.`, x: ['On divise le plus grand par le plus petit, et on garde le reste. Puis on recommence.', ...E.map(([x, y, z]) => `\`${nb(x)} = ${Math.floor(x / y)} × ${nb(y)} + ${nb(z)}\``), `Le dernier reste avant 0 est ${g} : c’est le plus grand diviseur commun.`, `\`${nb(a)} = ${p} × ${g}\` et \`${nb(b)} = ${q} × ${g}\`. Il reste ${F(p, q)}.`], o: `Le plus grand diviseur commun était ${g}. Merci Euclide.`, err: errFr(a, b), v: [3, 169] };
  } },
  { no: 'Raisonner sur les fractions', f: r => {
    const [p, q] = irr(r, 12, (p, q) => p > 1 && q - p > 1), m = q - p, e = `Regarde ce qui manque pour faire 1 : ${F(m, q)} avant, ${F(m, q + 1)} après. Il manque moins, donc c’est plus grand.`;
    return { t: 'liste', fixe: 1, q: `Tu as marqué ${p} penaltys sur ${q}. Tu en tires un de plus, et tu le marques : ${p + 1} sur ${q + 1}. Ton taux de réussite…`, s: INVENTE, _: { p, q }, c: [{ t: 'augmente', ok: 1 }, { t: 'baisse', e }, { t: 'ne change pas', e: 'Ajouter 1 en haut et en bas, ce n’est pas multiplier. La valeur change. ' + e }], h: 'Regarde ce qui manque pour arriver à 1, avant et après.', x: [`Avant : ${F(p, q)}. Il manque ${F(m, q)} pour faire 1.`, `Après : ${F(p + 1, q + 1)}. Il manque ${F(m, q + 1)}.`, `${F(m, q + 1)} est plus petit que ${F(m, q)} : il manque moins, donc le taux augmente.`], o: `Il manquait ${F(m, q)}, il ne manque plus que ${F(m, q + 1)}.`, v: [3, 389] };
  } },
  { no: 'Raisonner sur les fractions', f: r => {
    const d = r.de([4, 6, 10, 12, 15]), N = r.de([20, 24, 30]), L = Array.from({ length: N }, (_, i) => i + 1).filter(i => pgcd(i, i + d) === 1), P = [2, 3, 5].filter(p => d % p === 0);
    return { t: 'nb', q: `Pour combien d’entiers n, de 1 à ${N}, cette fraction est-elle irréductible ?`, g: F('n', `n + ${d}`), r: L.length, _: { d, N }, h: `Un diviseur commun de n et n + ${d} divise aussi leur différence : ${d}.`, x: [`Un diviseur commun de n et n + ${d} divise ${d}.`, `Il faut donc que n ne soit pas un multiple de ${enListe(P, 'ni de')}.`, `De 1 à ${N}, il reste : ${enListe(L)}. Ça fait ${L.length}.`], o: `Il fallait éviter les multiples de ${enListe(P)}.`, v: [3, 374] };
  } }
]);

/* =====================================================================================
   LES COPIES : à rédiger sur feuille, corrigées par le coach
   e: true = point indispensable
   ===================================================================================== */
const COPIES = {
  1: { titre: 'Multiples et diviseurs', aide: ['Écris le calcul, pas seulement « oui » ou « non ».', 'Cherche les diviseurs par paires.', 'Termine chaque question par une phrase.'], sujets: [
    { q: ['156 est-il un multiple de 13 ? Justifie, comme en contrôle.', 'Donne tous les diviseurs positifs de 48.', 'Un entraîneur a 48 joueurs. Il veut des équipes de 5 à 10 joueurs, sans personne sur le banc. Quelles tailles peut-il choisir ?'],
      r: ['`156 = 12 × 13`. 12 est un entier, donc 156 est un multiple de 13.', 'Par paires : `1 × 48`, `2 × 24`, `3 × 16`, `4 × 12`, `6 × 8`. Les diviseurs de 48 sont 1, 2, 3, 4, 6, 8, 12, 16, 24 et 48.', 'Il faut un diviseur de 48 compris entre 5 et 10 : des équipes de 6 ou de 8 joueurs.'],
      g: [{ t: 'Question 1 : le calcul est écrit (`156 = 12 × 13`).', e: 1, m: 'il manque le calcul qui prouve ta réponse à la question 1' }, { t: 'Question 1 : il précise que 12 est un entier, puis il conclut avec « donc ».', e: 1, m: 'à la question 1, dis que 12 est un entier, puis conclus avec « donc »' }, { t: 'Question 2 : les 10 diviseurs y sont, sans intrus.', e: 1, m: 'il manque des diviseurs de 48 : cherche bien par paires' }, { t: 'Question 2 : on voit la méthode par paires.', m: 'montre ta méthode : écris les paires' }, { t: 'Question 3 : la réponse est 6 ou 8, avec une phrase.', m: 'à la question 3, sers-toi de ta liste et réponds avec une phrase' }] },
    { q: ['170 est-il un multiple de 14 ? Justifie, comme en contrôle.', 'Donne tous les diviseurs positifs de 54.', 'Un club a 54 licenciés. Il veut des groupes de 5 à 10 joueurs, sans que personne ne reste. Quelles tailles peut-il choisir ?'],
      r: ['`12 × 14 = 168`, et il reste 2. `170 = 12 × 14 + 2`, donc 170 n’est pas un multiple de 14.', 'Par paires : `1 × 54`, `2 × 27`, `3 × 18`, `6 × 9`. Les diviseurs de 54 sont 1, 2, 3, 6, 9, 18, 27 et 54.', 'Il faut un diviseur de 54 compris entre 5 et 10 : des groupes de 6 ou de 9 joueurs.'],
      g: [{ t: 'Question 1 : le calcul est écrit (`170 = 12 × 14 + 2`).', e: 1, m: 'il manque le calcul qui prouve ta réponse à la question 1' }, { t: 'Question 1 : il parle du reste, puis il conclut avec « donc ».', e: 1, m: 'à la question 1, dis qu’il reste 2, puis conclus avec « donc »' }, { t: 'Question 2 : les 8 diviseurs y sont, sans intrus.', e: 1, m: 'il manque des diviseurs de 54 : cherche bien par paires' }, { t: 'Question 2 : on voit la méthode par paires.', m: 'montre ta méthode : écris les paires' }, { t: 'Question 3 : la réponse est 6 ou 9, avec une phrase.', m: 'à la question 3, sers-toi de ta liste et réponds avec une phrase' }] }
  ], pieges: 'Il écrit « oui, car ça tombe juste » sans calcul, il oublie 1 et le nombre lui-même, ou il inverse multiple et diviseur.' },
  2: { titre: 'Démontrer avec des lettres', aide: ['Commence par poser tes lettres, et dis que ce sont des entiers.', 'Deux nombres différents : deux lettres différentes.', 'Finis par une phrase avec « donc ».'], sujets: [
    { q: ['Démontre que la somme de deux multiples de 5 est un multiple de 5.', 'Démontre que le carré d’un nombre impair est impair.'],
      r: ['Les deux nombres s’écrivent `5k` et `5m`, avec k et m entiers. `5k + 5m = 5(k + m)`. Comme k + m est entier, la somme est un multiple de 5.', 'Un nombre impair s’écrit `2k + 1`, avec k entier. `(2k + 1)² = 4k² + 4k + 1 = 2(2k² + 2k) + 1`. Comme 2k² + 2k est entier, le carré est impair.'],
      g: [{ t: 'Il pose ses lettres et dit que ce sont des entiers.', e: 1, m: 'commence par poser tes lettres : « k et m sont des entiers »' }, { t: 'Question 1 : il utilise deux lettres différentes.', e: 1, m: 'à la question 1, prends deux lettres différentes : ce sont deux nombres différents' }, { t: 'Question 1 : il met 5 en facteur, `5(k + m)`.', e: 1, m: 'à la question 1, mets 5 en facteur' }, { t: 'Question 2 : le développement est juste, avec le 4k.', e: 1, m: 'à la question 2, revois le développement de (2k + 1)² : il y a un 4k au milieu' }, { t: 'Il conclut chaque question avec « est entier, donc… ».', m: 'conclus chaque question : « … est entier, donc … »' }] },
    { q: ['Démontre que la différence de deux multiples de 7 est un multiple de 7.', 'Démontre que le produit de deux nombres impairs est impair.'],
      r: ['Les deux nombres s’écrivent `7k` et `7m`, avec k et m entiers. `7k − 7m = 7(k − m)`. Comme k − m est entier, la différence est un multiple de 7.', 'Les deux nombres s’écrivent `2k + 1` et `2m + 1`, avec k et m entiers. `(2k + 1)(2m + 1) = 4km + 2k + 2m + 1 = 2(2km + k + m) + 1`. Comme 2km + k + m est entier, le produit est impair.'],
      g: [{ t: 'Il pose ses lettres et dit que ce sont des entiers.', e: 1, m: 'commence par poser tes lettres : « k et m sont des entiers »' }, { t: 'Il utilise deux lettres différentes dans les deux questions.', e: 1, m: 'prends deux lettres différentes : ce sont deux nombres différents' }, { t: 'Question 1 : il met 7 en facteur, `7(k − m)`.', e: 1, m: 'à la question 1, mets 7 en facteur' }, { t: 'Question 2 : le développement est juste, avec les quatre morceaux.', e: 1, m: 'à la question 2, développe bien : il y a quatre morceaux' }, { t: 'Il conclut chaque question avec « est entier, donc… ».', m: 'conclus chaque question : « … est entier, donc … »' }] }
  ], pieges: 'Il prouve avec un exemple, il prend deux fois la même lettre, ou il écrit que (2k + 1)² vaut 4k² + 1.' },
  3: { titre: 'Fractions irréductibles', aide: ['Écris toutes les étapes, avec le nombre par lequel tu divises.', 'À la fin, vérifie qu’on ne peut plus simplifier.', 'Pour comparer, mets les fractions sur le même dénominateur.'], sujets: [
    { q: ['Rends la fraction [90/126] irréductible. Écris chaque étape.', 'Explique pourquoi on ne peut plus la simplifier.', 'À l’entraînement, Greenwood marque 18 penaltys sur 27, et Paixão 16 sur 24. Qui est le plus efficace ? Explique.'], n: INVENTE,
      r: ['[90/126] = [45/63] = [15/21] = [5/7]. On divise par 2, puis par 3, puis par 3. Ou en un coup par 18.', 'Les diviseurs de 5 sont 1 et 5. Ceux de 7 sont 1 et 7. Le seul en commun, c’est 1 : la fraction est irréductible.', '[18/27] = [2/3] et [16/24] = [2/3]. C’est la même fraction : ils sont aussi efficaces l’un que l’autre.'],
      g: [{ t: 'Question 1 : le résultat est [5/7].', e: 1, m: 'à la question 1, continue à simplifier : ce n’est pas fini' }, { t: 'Question 1 : on voit par combien il divise à chaque étape.', e: 1, m: 'à la question 1, écris par combien tu divises à chaque étape' }, { t: 'Question 2 : il parle du seul diviseur commun, 1.', e: 1, m: 'à la question 2, parle des diviseurs de 5 et de 7' }, { t: 'Question 3 : il simplifie les deux fractions.', e: 1, m: 'à la question 3, simplifie les deux fractions avant de comparer' }, { t: 'Question 3 : il répond avec une phrase (égalité).', m: 'à la question 3, réponds avec une phrase' }] },
    { q: ['Rends la fraction [132/168] irréductible. Écris chaque étape.', 'Explique pourquoi on ne peut plus la simplifier.', 'À l’entraînement, Gouiri marque 21 penaltys sur 28, et Nnadi 24 sur 30. Qui est le plus efficace ? Explique.'], n: INVENTE,
      r: ['[132/168] = [66/84] = [33/42] = [11/14]. On divise par 2, encore par 2, puis par 3. Ou en un coup par 12.', 'Les diviseurs de 11 sont 1 et 11. Ceux de 14 sont 1, 2, 7 et 14. Le seul en commun, c’est 1 : la fraction est irréductible.', '[21/28] = [3/4] = [15/20] et [24/30] = [4/5] = [16/20]. Nnadi est plus efficace.'],
      g: [{ t: 'Question 1 : le résultat est [11/14].', e: 1, m: 'à la question 1, continue à simplifier : ce n’est pas fini' }, { t: 'Question 1 : on voit par combien il divise à chaque étape.', e: 1, m: 'à la question 1, écris par combien tu divises à chaque étape' }, { t: 'Question 2 : il parle du seul diviseur commun, 1.', e: 1, m: 'à la question 2, parle des diviseurs de 11 et de 14' }, { t: 'Question 3 : il met les deux fractions sur le même dénominateur.', e: 1, m: 'à la question 3, mets les deux fractions sur le même dénominateur' }, { t: 'Question 3 : il répond avec une phrase (Nnadi).', m: 'à la question 3, réponds avec une phrase' }] }
  ], pieges: 'Il s’arrête trop tôt, il soustrait en haut et en bas au lieu de diviser, ou il compare seulement le nombre de buts.' },
  F: { titre: 'Le contrôle du chapitre', aide: ['20 minutes, sans calculatrice et sans cours, comme en classe.', 'Écris tous tes calculs.', 'Une phrase à la fin de chaque question.'], sujets: [
    { q: ['Donne tous les diviseurs positifs de 60. Un tournoi a 60 joueurs : quelles tailles d’équipe, entre 7 et 16 joueurs, ne laissent personne sur le banc ?', 'Démontre que la somme de trois entiers qui se suivent est un multiple de 3.', 'Rends la fraction [126/198] irréductible, et justifie qu’on ne peut plus la simplifier.'],
      r: ['Par paires : `1 × 60`, `2 × 30`, `3 × 20`, `4 × 15`, `5 × 12`, `6 × 10`. Les diviseurs sont 1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30 et 60. Entre 7 et 16 : des équipes de 10, 12 ou 15.', 'Les trois entiers s’écrivent n, n + 1 et n + 2. Leur somme : `n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1)`. Comme n + 1 est entier, c’est un multiple de 3.', '[126/198] = [63/99] = [21/33] = [7/11]. Le seul diviseur commun de 7 et 11 est 1 : elle est irréductible.'],
      g: [{ t: 'Exercice 1 : les 12 diviseurs de 60 y sont, sans intrus.', e: 1, m: 'exercice 1 : il manque des diviseurs de 60, cherche par paires' }, { t: 'Exercice 1 : il répond 10, 12 ou 15, avec une phrase.', m: 'exercice 1 : garde les diviseurs entre 7 et 16, et réponds avec une phrase' }, { t: 'Exercice 2 : il écrit n, n + 1 et n + 2 (pas des exemples).', e: 1, m: 'exercice 2 : commence par n, n + 1 et n + 2, des exemples ne prouvent rien' }, { t: 'Exercice 2 : il trouve `3(n + 1)` et il conclut.', e: 1, m: 'exercice 2 : mets 3 en facteur, puis conclus avec « donc »' }, { t: 'Exercice 3 : le résultat est [7/11], avec les étapes.', e: 1, m: 'exercice 3 : écris toutes les étapes et va jusqu’au bout' }, { t: 'Exercice 3 : il justifie avec le seul diviseur commun, 1.', m: 'exercice 3 : explique pourquoi on ne peut plus simplifier' }] }
  ], pieges: 'Il oublie des diviseurs, il « démontre » avec 4 + 5 + 6 = 15, ou il s’arrête à 21/33.' }
};

/* =====================================================================================
   LES FICHES : l'essentiel de chaque épisode, à relire avant un match ou un contrôle
   ===================================================================================== */
const FICHES = {
  1: [
    ['La définition', ['a est un multiple de b s’il existe un entier k tel que `a = k × b`. Dans ce cas, b est un diviseur de a.', '`84 = 12 × 7` : 84 est un multiple de 7, et 7 est un diviseur de 84.']],
    ['Les nombres entiers', ['ℕ : 0, 1, 2, 3… Ils servent à compter.', 'ℤ : tous les entiers, avec les négatifs.']],
    ['Trouver tous les diviseurs', ['On cherche par paires : `1 × 84`, `2 × 42`, `3 × 28`… et on s’arrête quand les paires se croisent.', '1 divise tous les entiers. 0 est un multiple de tous les entiers.']],
    ['Aller vite', ['Par 2 : le nombre finit par 0, 2, 4, 6 ou 8.', 'Par 5 : il finit par 0 ou 5.', 'Par 3 ou par 9 : la somme de ses chiffres est un multiple de 3, ou de 9.']],
    ['Au contrôle', ['Un calcul, un nombre entier, une conclusion : « `132 = 12 × 11`. 12 est entier, donc 132 est un multiple de 11. »', 'Le piège : inverser les deux mots. Le multiple, c’est le total.']]
  ],
  2: [
    ['Les deux écritures', ['Un nombre pair s’écrit `2k`, avec k entier.', 'Un nombre impair s’écrit `2k + 1`, avec k entier.']],
    ['Les sommes et les produits', ['`pair + pair` et `impair + impair` : c’est pair. `pair + impair` : c’est impair.', 'Un produit est impair seulement si tous ses facteurs sont impairs.', 'La somme de deux multiples de a est un multiple de a : `ka + ma = (k + m)a`.']],
    ['Le carré d’un impair', ['`(2k + 1)² = 4k² + 4k + 1` `= 2(2k² + 2k) + 1` : il est impair.', 'Le piège : `(2k + 1)²`, ce n’est pas `4k² + 1`.']],
    ['Prouver', ['Dix exemples ne prouvent rien. Un seul contre-exemple suffit pour montrer qu’une règle est fausse.']],
    ['Au contrôle', ['1. Je pose mes lettres : « k et m sont des entiers ». Deux nombres, deux lettres.', '2. Je calcule, et je mets en facteur.', '3. Je conclus : « k + m est entier, donc… »']]
  ],
  3: [
    ['La règle', ['Diviser le haut et le bas par le même nombre ne change pas la valeur : `[18/24] = [3/4]`.', 'Le haut, c’est le numérateur. Le bas, c’est le dénominateur.']],
    ['Irréductible', ['Une fraction est irréductible quand 1 est le seul diviseur commun du haut et du bas.']],
    ['Simplifier', ['Pas à pas : on divise par 2, par 3, par 5… tant que ça marche. `[12/42] = [6/21] = [2/7]`.', 'D’un coup : on divise par le plus grand diviseur commun. Ici, c’est 6.']],
    ['Comparer', ['On simplifie, puis on met tout sur le même dénominateur : `[3/5] = [12/20]` et `[3/4] = [15/20]`. Donc [3/4] est plus grand.']],
    ['Au contrôle', ['On écrit chaque étape, puis la preuve : « 1 est le seul diviseur commun `de 2 et 7` ».', 'Les pièges : s’arrêter trop tôt, ou soustraire en haut et en bas.']]
  ]
};

/* chapitres des vidéos, pour naviguer */
const REPERES = {
  1: [[0, 'L’accroche'], [32, 'Le problème'], [50, 'La découverte'], [104, 'L’explication'], [193, 'Tous les diviseurs'], [254, 'À toi'], [327, 'Comme en contrôle'], [380, 'Le récap']],
  2: [[0, 'L’accroche'], [26, 'Le problème'], [56, 'La découverte'], [100, 'Les preuves'], [195, 'Le mur d’enceintes'], [268, 'À toi'], [331, 'Comme en contrôle'], [369, 'Le récap']],
  3: [[0, 'L’accroche'], [27, 'Le problème'], [52, 'La découverte'], [87, 'L’explication'], [192, 'L’exemple'], [243, 'À toi'], [326, 'Comme en contrôle'], [367, 'Le récap']]
};

if (typeof module !== 'undefined') module.exports = { CHAPITRES, NIVEAUX, FINALE, EPISODES, Q, COPIES, FICHES, REPERES };
(window.LV = window.LV || []).push(12);
