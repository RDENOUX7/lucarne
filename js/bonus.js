/* LUCARNE : les épisodes bonus. Une vidéo et un match amical : des pièces et un trophée, sans toucher au pourcentage des chapitres.
   Les questions suivent les mêmes règles que celles des épisodes (voir saison1.js) ; leurs noms commencent par b. */
'use strict';

const BONUS = {
  b1: { n: 'b1', apres: 12, titre: 'Parler la même langue', sujet: 'Convertir les unités', video: 'b1', duree: 503, promesse: 'Passer des kilomètres par heure aux mètres par seconde, des aires aux volumes, et des heures aux minutes.' }
};
/** un épisode ou un bonus */
const episodeDe = ep => BONUS[ep] || EPISODES[ep - 1];
const nomEp = ep => BONUS[ep] ? 'Bonus' : `Épisode ${ep}`;

const M2 = 'm²', CM2 = 'cm²', M3 = 'm³';
/** une durée en heures et minutes */
const hm = (h, m) => `${h} h ${String(m).padStart(2, '0')}`;
pose('b1m', [
  { no: 'De km/h à m/s', f: r => {
    const s = r.i(3, 25), k = ar(s * 3.6), J = r.de(['Jason', 'Lucia', 'Une voiture', 'Un scooter']), lent = s < 11; return { t: 'nb', q: `${lent ? 'Un sprinteur court' : `${J} roule`} à ${nb(k)} km/h. Ça fait combien de mètres par seconde ?`, ap: 'm/s', r: s, _: { k }, h: 'Des km/h aux m/s, on divise par 3,6.', x: ['Je passe des km/h aux m/s : je divise par 3,6.', `\`${nb(k)} ÷ 3,6 = ${s}\``], o: `\`${nb(k)} ÷ 3,6 = ${s}\``, err: v => Math.abs(v - k * 3.6) < 1 ? 'Tu as multiplié. En une seconde, on fait moins de mètres que ça.' : '', v: ['b1', 72] };
  } },
  { no: 'De m/s à km/h', f: r => {
    const s = r.i(2, 18) * 5, k = ar(s * 3.6), q = s / 5; return { t: 'nb', q: s > 30 ? `Un TGV roule à ${s} m/s. Ça fait combien de km/h ?` : `Un ballon part à ${s} m/s. Ça fait combien de km/h ?`, s: INVENTE, ap: 'km/h', r: k, _: { s }, h: 'Des m/s aux km/h, on multiplie par 3,6. Commence par 5 fois 3,6, ça fait 18.', x: ['Je passe des m/s aux km/h : je multiplie par 3,6.', `\`5 × 3,6 = 18\`, et ${s}, c’est ${q} fois 5. Donc \`${q} × 18 = ${nb(k)}\`.`], o: `\`${s} × 3,6 = ${nb(k)}\``, err: v => v === s * 36 || v === s * 3 ? 'L’idée est bonne, mais c’est 3,6.' : '', v: ['b1', 78] };
  } },
  { no: 'Qui est le plus rapide ?', f: r => {
    const s = r.i(5, 15), k = ar(s * 3.6), d = r.de([-8, -6, 5, 7, 9]), auto = Math.round(k + d), jo = k > auto; return { t: 'duel', q: 'Lequel va le plus vite ?', c: [{ t: `${s} m/s`, ok: jo ? 1 : 0, e: `${s} m/s, ça fait ${nb(k)} km/h. C’est moins que ${auto} km/h.` }, { t: `${auto} km/h`, ok: jo ? 0 : 1, e: `${s} m/s, ça fait ${nb(k)} km/h. C’est plus que ${auto} km/h.` }], _: { s, auto }, h: 'On ne compare pas deux unités différentes. Traduis d’abord.', x: [`Je traduis : \`${s} × 3,6 = ${nb(k)}\`, donc ${nb(k)} km/h.`, `${nb(k)} est plus ${jo ? 'grand' : 'petit'} que ${auto}.`], o: `${s} m/s, ça fait ${nb(k)} km/h.`, v: ['b1', 481] };
  } },
  { no: 'Les aires', f: r => {
    const s = r.pf(), a = r.de([1.5, 2, 2.5, 3, 4, 0.5, 6, 7.5]); return s ? { t: 'but', q: `Combien de ${CM2} dans ${nb(a)} ${M2} ?`, c: [{ t: nb(a * 10000), ok: 1 }, { t: nb(a * 100), e: 'Ça, c’est pour une longueur. Une aire, ça compte deux fois : 100 fois 100.' }, { t: nb(a * 1000), e: 'Dans un mètre carré, il y a 100 lignes de 100 carrés.' }, { t: nb(a * 1000000), e: 'Ça, c’est pour un volume. Une aire, ça compte deux fois, pas trois.' }], _: { a, s: 1 }, h: 'Un mètre carré, c’est 100 cm sur 100 cm.', x: [`\`100 × 100 = ${nb(10000)}\`, donc ${nb(10000)} ${CM2} dans un mètre carré.`, `\`${nb(a)} × ${nb(10000)} = ${nb(a * 10000)}\``], o: `Une aire, ça compte deux fois : 100 fois 100.`, v: ['b1', 96] }
      : { t: 'nb', q: `Une affiche mesure ${nb(a * 10000)} ${CM2}. Ça fait combien de ${M2} ?`, ap: M2, vir: 1, r: a, _: { a, s: 0 }, h: `Dans un ${M2}, il y a ${nb(10000)} ${CM2}.`, x: [`Un ${M2}, c’est ${nb(10000)} ${CM2}.`, `\`${nb(a * 10000)} ÷ ${nb(10000)} = ${nb(a)}\``], o: `\`${nb(a * 10000)} ÷ ${nb(10000)} = ${nb(a)}\``, err: v => v === a * 100 ? 'Tu as divisé par 100. Une aire, ça compte deux fois.' : '', v: ['b1', 104] };
  } },
  { no: 'Les volumes et les litres', f: r => {
    const [n, t] = r.de([[1000, 'Une cuve'], [1000, 'Une piscine'], [1000, 'Un camion-citerne']]), a = r.de([1.5, 2, 2.5, 3, 4.5, 6, 8, 12]); return { t: 'nb', q: `${t} contient ${nb(a)} ${M3}. Ça fait combien de litres ?`, ap: 'L', lg: 6, r: a * n, _: { a }, h: 'Un mètre cube contient 1 000 litres.', x: ['Un mètre cube, c’est 1 000 litres.', `\`${nb(a)} × ${nb(1000)} = ${nb(a * 1000)}\``], o: `\`${nb(a)} × ${nb(1000)} = ${nb(a * 1000)}\``, err: v => v === a * 100 || v === a * 10 ? 'Dans un mètre cube, il y a 1 000 litres.' : '', v: ['b1', 125] };
  } },
  { no: 'Les durées à virgule', f: r => {
    const [d, m] = r.de([[.25, 15], [.5, 30], [.75, 45], [.1, 6], [.2, 12], [.4, 24], [.8, 48]]), h = r.i(1, 4), t = ar(h + d); return { t: 'but', q: `${nb(t)} heures, c’est :`, c: [{ t: hm(h, m), ok: 1 }, { t: hm(h, Math.round(d * 100)), e: 'Une heure, c’est 60 minutes, et pas 100.' }, { t: hm(h, m + 5), e: `\`${nb(d)} × 60 = ${m}\`. Il y a 5 minutes de trop.` }, { t: hm(h + 1, m), e: `Il y a ${pluriel_(h, 'heure entière', 'heures entières')}, pas ${h + 1}.` }], _: { t }, h: `${nb(d)} heure, c’est \`${nb(d)} × 60\` minutes.`, x: [`Il y a ${pluriel_(h, 'heure entière', 'heures entières')}.`, `\`${nb(d)} × 60 = ${m}\`, donc ${m} minutes.`], o: `\`${nb(d)} × 60 = ${m}\` minutes.`, v: ['b1', 128] };
  } },
  { no: 'Des minutes aux heures', f: r => {
    const [m, d] = r.de([[15, .25], [30, .5], [45, .75], [6, .1], [12, .2], [18, .3], [24, .4], [36, .6], [42, .7], [48, .8]]), h = r.i(1, 3), t = ar(h + d); return { t: 'nb', q: `Écris ${hm(h, m)} en heures, avec une virgule.`, ap: 'h', vir: 1, r: t, _: { h, m }, h: `${m} minutes, c’est \`[${m}/60]\` d’heure.`, x: [`\`${m} ÷ 60 = ${nb(d)}\``, `Donc ${hm(h, m)}, c’est ${nb(t)} h.`], o: `\`${m} ÷ 60 = ${nb(d)}\``, err: v => Math.abs(v - (h + m / 100)) < 1e-9 ? 'Tu as mis les minutes après la virgule. Une heure, c’est 60 minutes, et pas 100.' : '', v: ['b1', 455] };
  } },
  { no: 'Additionner des durées', f: r => {
    const [a, b, c, d] = r.de([[3, 4, 1, 6], [2, 3, 1, 4], [1, 2, 1, 3], [1, 4, 2, 5], [5, 12, 1, 3], [1, 2, 1, 5], [3, 4, 1, 5], [1, 3, 1, 4], [5, 6, 1, 12]]), x = 60 * a / b, y = 60 * c / d; return { t: 'nb', q: `Tu t’entraînes \`[${a}/${b}]\` d’heure, puis encore \`[${c}/${d}]\` d’heure. Ça fait combien de minutes en tout ?`, ap: 'min', r: x + y, _: { a, b, c, d }, h: 'Traduis chaque fraction en minutes : une heure, c’est 60 minutes.', x: [`\`[${a}/${b}] × 60 = ${x}\` minutes, et \`[${c}/${d}] × 60 = ${y}\` minutes.`, `\`${x} + ${y} = ${x + y}\``], o: `\`${x} + ${y} = ${x + y}\` minutes.`, err: v => v === a * 10 + c * 10 ? 'Passe par les minutes : une heure, c’est 60.' : '', v: ['b1', 142] };
  } },
  { no: 'Remplir la piscine', f: r => {
    const [V, p] = r.de([[12, 50], [6, 50], [9, 30], [18, 60], [24, 80], [15, 50], [36, 100], [27, 90], [30, 50], [12, 40]]), m = V * 1000 / p, H = m / 60; return { t: 'nb', q: `Une piscine contient ${V} ${M3}. Une pompe verse ${p} litres par minute. Il faut combien d’heures pour la remplir ?`, ap: 'h', r: H, vir: Number.isInteger(H) ? 0 : 1, _: { V, p }, h: `D’abord, tout en litres : ${V} ${M3}, c’est ${nb(V * 1000)} litres.`, x: [`${V} ${M3}, c’est ${nb(V * 1000)} litres.`, `\`${nb(V * 1000)} ÷ ${p} = ${nb(m)}\` minutes.`, `\`${nb(m)} ÷ 60 = ${nb(H)}\` heures.`], o: `${nb(m)} minutes, donc ${nb(H)} heures.`, err: v => v === m ? 'Ça, ce sont des minutes. On demande des heures.' : '', v: ['b1', 352] };
  } },
  { no: 'Les bonnes étapes', f: r => {
    const k = r.de([18, 36, 54, 72, 90, 108, 126, 144]), s = k / 3.6, n = r.i(3, 9), d = Math.round(s * n); return { t: 'ordre', n: 3, q: `Une voiture roule à ${k} km/h. En combien de secondes fait-elle ${d} mètres ? Range les étapes.`, c: [{ t: `Je traduis en m/s : \`${k} ÷ 3,6 = ${Math.round(s)}\``, k: 1 }, { t: `Je divise la distance par la vitesse : \`${d} ÷ ${Math.round(s)}\``, k: 2 }, { t: `Je conclus : ${n} secondes`, k: 3 }, { t: `Je divise tout de suite : \`${d} ÷ ${k}\`` }], _: { k, d }, h: 'On ne calcule jamais avec deux unités différentes.', x: ['D’abord, la même langue : des mètres et des secondes.', `Ensuite, \`${d} ÷ ${Math.round(s)} = ${n}\`.`], o: 'La même langue d’abord, le calcul ensuite.', e: 'Traduis d’abord. Diviser des mètres par des km/h ne veut rien dire.', v: ['b1', 58] };
  } },
  { no: 'La plaque de métal', f: r => {
    const [L, l] = r.de([[40, 25], [50, 20], [30, 20], [50, 40], [25, 20], [60, 50]]), e = r.de([2, 4, 5]), d = r.de([2, 5, 8]), v = L * l * e / 10, g = v * d; return { t: 'nb', q: `Une plaque mesure ${L} cm sur ${l} cm, et ${e} mm d’épaisseur. Quel est son volume ?`, ap: 'cm³', r: v, _: { L, l, e }, h: `D’abord, la même unité partout : ${e} mm, c’est ${nb(e / 10)} cm.`, x: [`${e} mm, c’est ${nb(e / 10)} cm.`, `\`${L} × ${l} = ${nb(L * l)}\``, `\`${nb(L * l)} × ${nb(e / 10)} = ${nb(v)}\``], o: `\`${L} × ${l} × ${nb(e / 10)} = ${nb(v)}\``, err: x => x === L * l * e ? 'Tu as mélangé des centimètres et des millimètres.' : '', v: ['b1', 393] };
  } },
  { no: 'Vrai ou faux', f: r => {
    const V = r.de([['Dans 1 m², il y a 100 cm².', 0, 'Il y en a 10 000 : 100 lignes de 100 carrés.'], ['1,5 heure, c’est 1 heure et 50 minutes.', 0, 'C’est 1 heure 30 : la moitié de 60, c’est 30.'], ['Un cube de 10 cm de côté contient 1 litre.', 1, '`10 × 10 × 10 = 1 000` cm³, et c’est un litre.'], ['Dans 1 m³, il y a un million de cm³.', 1, '100 fois 100, fois 100, ça fait un million.'], ['10 m/s, c’est plus rapide que 30 km/h.', 1, '10 m/s, ça fait 36 km/h.'], ['0,2 heure, c’est 20 minutes.', 0, '`0,2 × 60 = 12` minutes.'], ['20 m/s, c’est plus lent que 70 km/h.', 0, '20 m/s, ça fait 72 km/h.'], ['2 mm, c’est 0,2 cm.', 1, 'Un centimètre, c’est 10 millimètres.']]); return { t: 'duel', fixe: 1, q: V[0], c: [{ t: 'Vrai', ok: V[1] ? 1 : 0, e: V[2] }, { t: 'Faux', ok: V[1] ? 0 : 1, e: V[2] }], _: { p: V[0] }, h: 'Traduis tout dans la même unité avant de répondre.', x: [V[2]], o: V[2], v: ['b1', 440] };
  } }
]);
function pluriel_(n, a, b) { return n > 1 ? `${n} ${b}` : `${n} ${a}`; }

Object.assign(FICHES, {
  b1: [
    ['Les vitesses', ['Des km/h aux m/s : je divise par 3,6. `36 ÷ 3,6 = 10`.', 'Des m/s aux km/h : je multiplie par 3,6. `10 × 3,6 = 36`.']],
    ['Longueur, aire, volume', ['Une longueur compte une fois : 1 m, c’est 100 cm.', 'Une aire compte deux fois : 1 m², c’est 10 000 cm².', 'Un volume compte trois fois : 1 m³, c’est 1 000 000 cm³.']],
    ['Les litres et les masses', ['Un cube de 10 cm de côté contient 1 litre. Un mètre cube contient 1 000 litres.', 'Un kilo, c’est 1 000 grammes.']],
    ['Les durées', ['1,5 h, c’est 1 h 30 : `0,5 × 60 = 30`.', '1 h 45, c’est 1,75 h : `45 ÷ 60 = 0,75`.']],
    ['Les pièges', ['Calculer avec deux unités différentes.', 'Convertir une aire comme une longueur.', 'Lire 1,5 h comme 1 h 50.']]
  ]
});
Object.assign(REPERES, { b1: [[0, 'L’accroche'], [20, 'Le problème'], [39, 'La découverte'], [70, 'L’explication'], [139, 'Un exemple'], [165, 'À toi'], [367, 'Comme en contrôle'], [427, 'Le récap']] });
Object.assign(SOUS_TITRES, {
  b1: [
    [0.9, 6.23, "Un attaquant part en sprint. Le radar affiche 36 kilomètres à l'heure !"],
    [6.48, 11.64, "Le but est à 50 mètres. Il lui faut combien de secondes pour y arriver ?"],
    [11.99, 17.01, "Là, tu es bloqué. Des kilomètres, des heures, des mètres, des secondes :"],
    [17.01, 18.72, "rien ne va ensemble !"],
    [20.25, 23.99, "Épisode bonus de la saison 1 : parler la même langue."],
    [24.64, 30.06, "D'un côté, des kilomètres et des heures. De l'autre, des mètres et des secondes."],
    [30.06, 31.53, "Il faut traduire !"],
    [32.08, 34.85, "Traduire, ça change le nombre et l'unité."],
    [34.85, 38.02, "Mais ça ne change pas la vitesse du joueur."],
    [39.32, 45.3, "En une heure, il ferait 36 kilomètres. Un kilomètre, c'est 1 000 mètres."],
    [45.3, 47.96, "Donc il ferait 36 000 mètres."],
    [48.61, 57.32, "Et une heure, c'est 60 minutes de 60 secondes. 60 fois 60, ça fait 3 600 secondes."],
    [57.97, 64.81, "36 000 divisé par 3 600, ça fait 10. Il court à 10 mètres par seconde."],
    [64.81, 68.38, "Donc 50 mètres, c'est 5 secondes !"],
    [69.88, 71.58, "Voici le raccourci."],
    [71.58, 77.55, "Des kilomètres par heure aux mètres par seconde, je divise par 3,6."],
    [77.55, 81.64, "Et dans l'autre sens, je multiplie par 3,6."],
    [82.29, 85.48, "Pour les longueurs, chaque marche vaut 10."],
    [85.48, 90.95, "Du mètre au centimètre, je descends deux marches : je multiplie par 100."],
    [90.95, 94.92, "Et pour les masses, un kilo, c'est 1 000 grammes."],
    [95.57, 100.73, "Mais pour les aires, attention ! Ce carré mesure 1 mètre de côté."],
    [100.73, 103.99, "Donc 100 centimètres sur 100 centimètres."],
    [103.99, 107.98, "Ça fait 10 000 centimètres carrés, et pas 100 !"],
    [108.63, 111.43, "Et pour un volume, je compte trois fois."],
    [111.43, 117.92, "100 fois 100, fois 100, ça fait un million de centimètres cubes dans un seul mètre cube !"],
    [118.57, 121.17, "Pour les litres, retiens deux choses."],
    [121.17, 124.75, "Un cube de 10 centimètres de côté contient 1 litre."],
    [124.75, 127.74, "Et un mètre cube contient 1 000 litres."],
    [128.39, 133.29, "Enfin, les durées. 1,5 heure, ce n'est pas 1 heure 50 !"],
    [133.29, 138.08, "La moitié de 60 minutes, c'est 30. Donc 1 heure 30."],
    [139.68, 141.64, "Un exemple avec de la musique."],
    [141.64, 146.86, "Tu écoutes du rap pendant trois quarts d'heure, puis pendant un sixième d'heure."],
    [146.86, 148.94, "Combien de minutes en tout ?"],
    [149.39, 153.48, "J'additionne les fractions. Je coupe l'heure en 12 :"],
    [153.48, 157.83, "9 douzièmes, plus 2 douzièmes, ça fait 11 douzièmes."],
    [158.38, 163.83, "Un douzième d'heure, c'est 5 minutes. Et 11 fois 5, ça fait 55 minutes."],
    [165.35, 167.78, "À toi de jouer. Prends une feuille."],
    [168.03, 173.3, "Numéro un. Dans GTA 6, Lucia roule à 90 kilomètres à l'heure."],
    [173.3, 176.92, "Ça fait combien de mètres par seconde ?"],
    [177.47, 183.58, "Numéro deux. Convertis 2,5 mètres carrés en centimètres carrés."],
    [183.58, 187.9, "Puis 2,25 heures, en heures et en minutes."],
    [188.45, 193.33, "Numéro trois, plus difficile. Une piscine contient 12 mètres cubes."],
    [193.33, 199.42, "Une pompe verse 50 litres par minute. Il faut combien d'heures pour la remplir ?"],
    [199.87, 204.49, "Tu as deux minutes. Mets sur pause si tu veux plus de temps."],
    [326.24, 337.58, "Correction. Un. Je divise par 3,6. 90 divisé par 3,6, ça fait 25 mètres par seconde."],
    [338.43, 344.12, "Deux. 2,5 fois 10 000, ça fait 25 000 centimètres carrés."],
    [344.12, 351.05, "Et 0,25 heure, c'est un quart d'heure. Donc 2 heures et 15 minutes."],
    [351.9, 356.38, "Trois. 12 mètres cubes, c'est 12 000 litres."],
    [356.38, 364.98, "12 000 divisé par 50, ça fait 240 minutes. Et 240 divisé par 60, ça fait 4 heures."],
    [366.88, 368.54, "Sans foot, comme en contrôle."],
    [368.89, 375.45, "Une plaque de métal mesure 40 centimètres sur 25, et 2 millimètres d'épaisseur."],
    [375.45, 379.6, "Un centimètre cube de ce métal pèse 8 grammes."],
    [379.6, 384.3, "Un : calculer son volume. Deux : calculer sa masse, en kilos."],
    [384.3, 389.14, "Trois : elle avance sur un tapis, à 0,5 mètre par seconde."],
    [389.14, 392.88, "Donner sa vitesse en kilomètres par heure."],
    [401.15, 406.36, "40 fois 25, fois 0,2, ça fait 200 centimètres cubes."],
    [407.11, 413.97, "Question deux. 200 fois 8, ça fait 1 600 grammes. Donc 1,6 kilo."],
    [414.72, 424.89, "Question trois. Je multiplie par 3,6. 0,5 fois 3,6, ça fait 1,8 kilomètre par heure."],
    [427.22, 430.67, "On récapitule. Je mets tout dans la même unité."],
    [430.67, 434.87, "Je regarde si c'est une longueur, une aire, ou un volume."],
    [434.87, 438.28, "Et je vérifie que le résultat est possible."],
    [439.03, 443.42, "Première erreur : convertir une aire comme une longueur."],
    [443.42, 449.7, "Une longueur, je compte une fois. Une aire, deux fois. Un volume, trois fois."],
    [450.45, 455.17, "Deuxième erreur : lire 1,5 heure comme 1 heure 50."],
    [455.17, 460.04, "Une heure, c'est 60 minutes, et pas 100 minutes !"],
    [460.89, 466.64, "Dernière question, avec un piège. Un joueur court à 10 mètres par seconde."],
    [466.64, 472.23, "Une voiture roule à 30 kilomètres à l'heure. La voiture est plus rapide."],
    [472.23, 473.65, "Vrai, ou faux ?"],
    [480.4, 488.04, "C'est faux ! 10 fois 3,6, ça fait 36. Le joueur court à 36 kilomètres à l'heure."],
    [488.04, 490.39, "Il double la voiture !"],
    [491.74, 496.26, "Bravo ! Maintenant, tu parles toutes les langues. Dans un autre bonus :"],
    [496.26, 501.29, "combien de litres d'air y a-t-il dans un ballon de football ? À très vite !"]
  ]
});
(window.LV = window.LV || []).push(12);
