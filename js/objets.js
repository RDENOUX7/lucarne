/* LUCARNE : la collection. Tout se gagne en jouant : par un exploit (si, ok) ou avec les pièces gagnées en marquant (prix).
   Jamais de hasard, jamais d'argent. Une clé = lettre du rayon + ':' + id.
   rar : 0 commun, 1 rare, 2 épique, 3 légendaire ; va(E) : [où on en est, le but] ; secret : l'indice d'un objet caché */
'use strict';

/* ---------- les compteurs d'exploits ---------- */
const PAS = ['passe', 'contre', 'unedeux'], ARR = ['arret', 'reflexe', 'face', 'poings'], TAC = ['tacle', 'interception', 'ligne', 'mur'], AIR = ['volee', 'retourne', 'tete'], COUPS = ['coupfranc', 'frappe'], DRI = ['dribble', 'petitpont'];
const total = (E, L) => L.reduce((t, k) => t + ((E.st || {})[k] || 0), 0);
const gagnes = (E, L, c) => L.filter(n => E.ep[n][c].ok).length;
const battue = (E, k, niv = 0) => { const b = (E.bat || {})[k]; return b && b[1] >= niv ? 1 : 0; };
/** un exploit qui se compte : le texte, la mesure, le nombre à atteindre */
const exploit = (si, f, n = 1) => ({ si, va: E => [Math.min(n, f(E)), n], ok: E => f(E) >= n });

const TENUES = [
  { id: 'domicile', nom: 'Domicile', k: { c1: '#fbfbf4', c2: '#4fb3e8', m: 'manches', short: '#fbfbf4', bas: '#fbfbf4', bas2: '#4fb3e8', pieds: '#f0512d', c3: '#4fb3e8', manche: '#4fb3e8', short2: '#4fb3e8' } },
  { id: 'exterieur', nom: 'Extérieur', k: { c1: '#1f2a4d', c2: '#ffd23e', m: 'echarpe', short: '#1f2a4d', bas: '#1f2a4d', bas2: '#ffd23e', pieds: '#ffd23e', manche: '#1f2a4d', sponsor: false } },
  { id: 'bleu', nom: 'Bleu, blanc, rouge', k: { c1: '#2b5fd9', c2: '#fbfbf4', m: 'bande', short: '#fbfbf4', bas: '#e0412f', bas2: '#fbfbf4', pieds: '#20202c', manche: '#2b5fd9', sponsor: false } },
  { id: 'city', nom: 'Le city', k: { c1: '#f07b2c', c2: '#2a2f3d', m: 'eclats', short: '#2a2f3d', bas: '#f07b2c', bas2: '#2a2f3d', pieds: '#6cc067', manche: '#2a2f3d', sponsor: false }, si: 'Gagne le Facile de l’épisode 1', ok: E => E.ep[1].f.ok },
  { id: 'gazon', nom: 'Gazon', k: { c1: '#3f9d4c', c2: '#fbfbf4', m: 'cerceaux', short: '#fbfbf4', bas: '#3f9d4c', bas2: '#fbfbf4', pieds: '#20202c', manche: '#3f9d4c', sponsor: false }, si: 'Gagne le Moyen de l’épisode 1', ok: E => E.ep[1].m.ok },
  { id: 'retro', nom: 'Rétro', k: { c1: '#d8352f', c2: '#20202c', m: 'raies', short: '#20202c', bas: '#20202c', bas2: '#d8352f', pieds: '#fbfbf4', sponsor: false, col: 'v' }, si: 'Gagne le Moyen de l’épisode 2', ok: E => E.ep[2].m.ok },
  { id: 'quartiers', nom: 'Quartiers', k: { c1: '#f3b6c8', c2: '#20202c', m: 'quartiers', short: '#20202c', bas: '#f3b6c8', bas2: '#20202c', pieds: '#fbfbf4', sponsor: false }, si: 'Gagne le Moyen de l’épisode 3', ok: E => E.ep[3].m.ok },
  { id: 'soir', nom: 'Coucher de soleil', k: { c1: '#5a3f98', c2: '#f79a4c', m: 'fondu', short: '#3a2a6a', bas: '#f79a4c', bas2: '#5a3f98', pieds: '#ffd23e', manche: '#5a3f98' }, si: 'Gagne un match Difficile', ok: E => EPS.some(n => E.ep[n].d.ok) },
  { id: 'damier', nom: 'Damier', k: { c1: '#fbfbf4', c2: '#e0412f', m: 'damier', short: '#fbfbf4', bas: '#2b5fd9', bas2: '#fbfbf4', pieds: '#2b5fd9', manche: '#e0412f', sponsor: false }, si: 'Gagne les trois Difficile du chapitre 1', ok: E => [1, 2, 3].every(n => E.ep[n].d.ok) },
  { id: 'mur', nom: 'Le Mur', k: { c1: '#c65a3c', c2: '#e9c9a8', m: 'briques', short: '#7c2f22', bas: '#c65a3c', bas2: '#e9c9a8', pieds: '#20202c', manche: '#c65a3c', sponsor: false }, si: 'Gagne un match Légende', ok: E => EPS.some(n => E.ep[n].l.ok) },
  { id: 'toge', nom: 'La toge d’Euclide', k: { c1: '#f4eedb', c2: '#c9a24a', m: 'uni', short: '#f4eedb', bas: '#f4eedb', bas2: '#c9a24a', pieds: '#8a5a2b', toge: 1 }, si: 'Bats Euclide à Alexandrie', ok: E => E.x.ok },
  { id: 'or', nom: 'Tenue en or', k: { c1: '#ffd23e', c2: '#d08e1c', m: 'chevron', short: '#20202c', bas: '#ffd23e', bas2: '#20202c', pieds: '#fbfbf4', manche: '#ffd23e', c3: '#20202c' }, si: 'Termine le chapitre 1 à 100 %', ok: E => pourcent(E, 1) === 100 },
  // chapitre 2
  { id: 'etoiles', nom: 'Nuit étoilée', k: { c1: '#14204a', c2: '#ffe9a0', m: 'etoiles', short: '#14204a', bas: '#14204a', bas2: '#ffe9a0', pieds: '#ffe9a0', sponsor: false }, si: 'Gagne le Facile de l’épisode 4, au city de nuit', ok: E => E.ep[4].f.ok },
  { id: 'poupees', nom: 'Poupées russes', k: { c1: '#0f7a6a', c2: '#0a5c52', m: 'triangles', short: '#f4efe0', bas: '#0f7a6a', bas2: '#f4efe0', pieds: '#e0412f', col: 'v', c3: '#f4efe0' }, si: 'Gagne le Moyen de l’épisode 4', ok: E => E.ep[4].m.ok },
  { id: 'alibi', nom: 'Contradiction', k: { c1: '#fbfbf4', c2: '#20202c', m: 'moitie', short: '#20202c', bas: '#fbfbf4', bas2: '#20202c', pieds: '#d8352f', c3: '#d8352f', num: '#d8352f', sponsor: false }, si: 'Gagne le Moyen de l’épisode 5', ok: E => E.ep[5].m.ok },
  { id: 'filtre', nom: 'Double filtre', k: { c1: '#2b5fd9', c2: '#8a4fd0', m: 'centre', short: '#1f2a4d', bas: '#2b5fd9', bas2: '#8a4fd0', pieds: '#fbfbf4', c3: '#fbfbf4', manche: '#2b5fd9', sponsor: false }, si: 'Gagne le Moyen de l’épisode 6', ok: E => E.ep[6].m.ok },
  { id: 'tempete', nom: 'Dans la zone', k: { c1: '#3a1f6a', c2: '#c86af0', m: 'vagues', short: '#2a1650', bas: '#c86af0', bas2: '#3a1f6a', pieds: '#7ff0e0', c3: '#c86af0', sponsor: false }, si: 'Gagne le Moyen de l’épisode 7', ok: E => E.ep[7].m.ok },
  { id: 'volee', nom: 'La volée', k: { c1: '#fbfbf4', c2: '#4f9ad8', m: 'fines', short: '#fbfbf4', bas: '#fbfbf4', bas2: '#4f9ad8', pieds: '#20202c', col: 'v', c3: '#2b5fd9', manche: '#fbfbf4', sponsor: false }, si: 'Gagne le Moyen de l’épisode 8', ok: E => E.ep[8].m.ok },
  { id: 'racine', nom: 'Racine de deux', k: { c1: '#2f5746', c2: '#eef4e6', m: 'radical', short: '#24463a', bas: '#2f5746', bas2: '#eef4e6', pieds: '#eef4e6', sponsor: false, ecusson: false }, si: 'Fais valider la copie de l’épisode 5', ok: E => copieOk(E, 5) },
  { id: 'togep', nom: 'La toge de Pythagore', k: { c1: '#efe6cc', c2: '#7a3fa0', m: 'uni', short: '#efe6cc', bas: '#efe6cc', bas2: '#7a3fa0', pieds: '#6b4423', toge: 1 }, si: 'Bats Pythagore à Crotone', ok: E => E.y.ok },
  { id: 'platine', nom: 'Tenue de platine', k: { c1: '#dfe8f0', c2: '#8fb4d8', m: 'eclair', short: '#2a3a5c', bas: '#dfe8f0', bas2: '#8fb4d8', pieds: '#8fd0ee', c3: '#2a3a5c', manche: '#c9d6e2', sponsor: false }, si: 'Termine le chapitre 2 à 100 %', ok: E => pourcent(E, 2) === 100 },
  // chapitre 3
  { id: 'plage', nom: 'Maillot de plage', k: { c1: '#ffd23e', c2: '#2fb0c8', m: 'vagues', short: '#2fb0c8', bas: '#ffd23e', bas2: '#2fb0c8', pieds: '#fbfbf4', c3: '#2fb0c8', sponsor: false }, si: 'Gagne le Facile de l’épisode 9, à la plage', ok: E => E.ep[9].f.ok },
  { id: 'viral', nom: 'Viral', k: { c1: '#e8386a', c2: '#ffd0dc', m: 'pixels', short: '#8a1c44', bas: '#e8386a', bas2: '#ffd0dc', pieds: '#ffd23e', manche: '#e8386a', sponsor: false }, si: 'Gagne le Moyen de l’épisode 9', ok: E => E.ep[9].m.ok },
  { id: 'disque', nom: 'Disque d’or', k: { c1: '#20202c', c2: '#ffd23e', m: 'disque', short: '#20202c', bas: '#20202c', bas2: '#ffd23e', pieds: '#ffd23e', sponsor: false, ecusson: false }, si: 'Gagne le Moyen de l’épisode 10', ok: E => E.ep[10].m.ok },
  { id: 'carres', nom: 'Le côté du carré', k: { c1: '#12356e', c2: '#7ff0e0', m: 'carres', short: '#12356e', bas: '#7ff0e0', bas2: '#12356e', pieds: '#c86af0', sponsor: false, ecusson: false }, si: 'Gagne le Moyen de l’épisode 11', ok: E => E.ep[11].m.ok },
  { id: 'route', nom: 'L’aller-retour', k: { c1: '#ff7ab0', c2: '#20283a', m: 'route', short: '#20283a', bas: '#ff7ab0', bas2: '#20283a', pieds: '#7ff0e0', manche: '#ff7ab0', c3: '#7ff0e0', sponsor: false, ecusson: false }, si: 'Gagne le Moyen de l’épisode 12', ok: E => E.ep[12].m.ok },
  { id: 'grecque', nom: 'Frise grecque', k: { c1: '#fbf6e6', c2: '#1f9a9a', m: 'grecque', short: '#1f9a9a', bas: '#fbf6e6', bas2: '#1f9a9a', pieds: '#8a5a2b', col: 'v', sponsor: false, ecusson: false }, si: 'Fais valider la copie de l’épisode 11', ok: E => copieOk(E, 11) },
  { id: 'togea', nom: 'La toge d’Archimède', k: { c1: '#eef4f2', c2: '#1f9a9a', m: 'uni', short: '#eef4f2', bas: '#eef4f2', bas2: '#1f9a9a', pieds: '#6b4423', toge: 1 }, si: 'Bats Archimède à Syracuse', ok: E => E.z.ok },
  { id: 'diamant', nom: 'Tenue de diamant', k: { c1: '#8fdcf4', c2: '#e8fbff', m: 'losanges', short: '#1c4a78', bas: '#8fdcf4', bas2: '#e8fbff', pieds: '#ffffff', c3: '#1c4a78', manche: '#8fdcf4', sponsor: false }, si: 'Termine le chapitre 3 à 100 %', ok: E => pourcent(E, 3) === 100 },
  // à la boutique
  { id: 'coeur', nom: 'Coup de cœur', k: { c1: '#fbfbf4', c2: '#e0412f', m: 'coeur', short: '#e0412f', bas: '#fbfbf4', bas2: '#e0412f', pieds: '#e0412f', sponsor: false, ecusson: false }, prix: 30 },
  { id: 'banquise', nom: 'Banquise', k: { c1: '#123a5e', c2: '#3fd0c9', m: 'vagues', short: '#123a5e', bas: '#3fd0c9', bas2: '#123a5e', pieds: '#fbfbf4', c3: '#3fd0c9', sponsor: false }, prix: 40 },
  { id: 'camo', nom: 'Camouflage', k: { c1: '#7a8a4a', c2: '#4a5a34', m: 'camo', short: '#3a4428', bas: '#4a5a34', bas2: '#7a8a4a', pieds: '#20202c' }, prix: 50 },
  { id: 'volt', nom: 'Foudre', k: { c1: '#20202c', c2: '#ffd23e', m: 'eclair', short: '#20202c', bas: '#20202c', bas2: '#ffd23e', pieds: '#ffd23e', sponsor: false }, prix: 60 },
  { id: 'pixels', nom: '8 bits', k: { c1: '#f4efe0', c2: '#7a3fa0', m: 'pixels', short: '#7a3fa0', bas: '#7a3fa0', bas2: '#f4efe0', pieds: '#20202c', sponsor: false }, prix: 75 },
  { id: 'lave', nom: 'Volcan', k: { c1: '#2a1418', c2: '#ff5a2c', m: 'pixels', short: '#2a1418', bas: '#ff5a2c', bas2: '#ffd23e', pieds: '#ffd23e', c3: '#ff5a2c', manche: '#2a1418', num: '#ffd23e', sponsor: false }, prix: 90 }
];
const BALLONS = [
  { id: 'blanc', nom: 'Classique', c: ['#fffdf5', '#2a3040'] },
  { id: 'orange', nom: 'Neige', c: ['#ff8a3c', '#5a2410'], si: 'Réussis un décrassage à 3 sur 3', ok: E => E.deca.parfait > 0 },
  { id: 'ciel', nom: 'Grand bleu', c: ['#7cc9f2', '#1c4a78'], si: 'Réussis 8 actions d’affilée', ok: E => E.serieMax >= 8 },
  { id: 'nuit', nom: 'Nocturne', c: ['#3a4470', '#ffd23e'], si: 'Réussis 50 actions en tout', ok: E => E.buts >= 50 },
  { id: 'rose', nom: 'Bonbon', c: ['#ff9ec2', '#8a2450'], si: 'Fais valider deux copies', ok: E => nbCopies(E) >= 2 },
  { id: 'or', nom: 'Doré', c: ['#ffd23e', '#7a4a12'], si: 'Réussis les 5 actions au niveau Légende', ok: E => EPS.some(n => E.ep[n].l.m >= 5) },
  { id: 'racine', nom: 'Irrationnel', c: ['#2f5746', '#eef4e6'], m: 'racine', si: 'Gagne le Difficile de l’épisode 5', ok: E => E.ep[5].d.ok },
  { id: 'lune', nom: 'Pleine lune', c: ['#e9e4d2', '#b9b19a'], m: 'lune', si: 'Réussis 200 actions en tout', ok: E => E.buts >= 200 },
  { id: 'disque', nom: 'Vinyle', c: ['#24242e', '#e0412f', '#5a5a70'], m: 'disque', si: 'Gagne le Difficile de l’épisode 10', ok: E => E.ep[10].d.ok },
  { id: 'spirale', nom: 'La spirale d’Archimède', c: ['#f4efe0', '#1f9a9a'], m: 'spirale', si: 'Fais valider la copie du chapitre 3', ok: E => copieOk(E, 'H') },
  { id: 'bandes', nom: 'Vieux cuir', c: ['#b0713a', '#6b4020'], m: 'bandes', prix: 20 },
  { id: 'damier', nom: 'Grand prix', c: ['#fbfbf4', '#20202c'], m: 'damier', prix: 25 },
  { id: 'etoiles', nom: 'Étoilé', c: ['#fbfbf4', '#2b5fd9'], m: 'etoiles', prix: 30 },
  { id: 'plage', nom: 'Ballon de plage', c: ['#fbfbf4', '#e0412f', '#4fb3e8'], m: 'plage', prix: 40 },
  { id: 'planete', nom: 'La Terre', c: ['#2b7fd0', '#5fae4a', '#f4f8fb'], m: 'planete', prix: 65 },
  { id: 'flammes', nom: 'En feu', c: ['#ffd23e', '#b0201c', '#ff7a2c'], m: 'flammes', prix: 80 }
];
const COUPES_ = [
  { id: 'degrade', nom: 'Dégradé' }, { id: 'court', nom: 'Court' }, { id: 'boucles', nom: 'Boucles' }, { id: 'afro', nom: 'Afro' }, { id: 'tresses', nom: 'Tresses' }, { id: 'crete', nom: 'Crête' }, { id: 'long', nom: 'Long' }, { id: 'rase', nom: 'Rasé' },
  { id: 'eclair', nom: 'Dégradé éclair', si: 'Réussis 10 actions d’affilée', ok: E => E.serieMax >= 10 },
  { id: 'frange', nom: 'Raie au milieu', prix: 25 }, { id: 'vagues', nom: 'Vagues', prix: 30 }, { id: 'mulet', nom: 'Mulet', prix: 35 }, { id: 'queue', nom: 'Queue de cheval', prix: 35 }, { id: 'chignon', nom: 'Chignon', prix: 45 }, { id: 'locks', nom: 'Locks', prix: 60 }, { id: 'pics', nom: 'Pointes', prix: 85 }
];
const TEINTES = [
  ...Object.entries(CHEVEUX).map(([id, c]) => ({ id, c, nom: { noir: 'Noir', brun: 'Brun', chatain: 'Châtain', blond: 'Blond', roux: 'Roux', platine: 'Platine', ciel: 'Bleu ciel', rouge: 'Rouge' }[id] })),
  { id: 'marine', nom: 'Bleu nuit', c: '#2b4a9c', prix: 15 }, { id: 'vert', nom: 'Vert', c: '#4fc06a', prix: 15 }, { id: 'rose', nom: 'Rose', c: '#f07ab0', prix: 15 }, { id: 'violet', nom: 'Violet', c: '#8a4fd0', prix: 15 }, { id: 'argent', nom: 'Argent', c: '#b9c4d2', prix: 25 },
  { id: 'dore', nom: 'Or', c: '#ffcf3a', si: 'Réussis 100 actions en tout', ok: E => E.buts >= 100 }
];
const BARBES = [{ id: 'rien', nom: 'Sans barbe' }, { id: 'ombre', nom: 'Barbe de 3 jours' }, { id: 'bouc', nom: 'Bouc', prix: 15 }, { id: 'moustache', nom: 'Moustache', prix: 20 }, { id: 'collier', nom: 'Collier', prix: 25 }, { id: 'pleine', nom: 'Grosse barbe', prix: 35 }];
const CHAPEAUX = [
  { id: 'rien', nom: 'Rien sur la tête' }, { id: 'serre', nom: 'Serre-tête', c: '#fffdf2', prix: 10 }, { id: 'bandeau', nom: 'Bandeau', c: '#e0412f', prix: 20 }, { id: 'casquette', nom: 'Casquette', c: '#2b5fd9', prix: 30 }, { id: 'envers', nom: 'Casquette à l’envers', c: '#20283a', prix: 35 },
  { id: 'bonnet', nom: 'Bonnet du froid', c: '#d8352f', c2: '#fffdf2', si: 'Gagne un match sous la neige', ok: E => epsDe(2).some(n => E.ep[n].d.ok) },
  { id: 'casque', nom: 'Casque audio', c: '#e0412f', prix: 70 }, { id: 'viking', nom: 'Casque de viking', prix: 110 },
  { id: 'lauriers', nom: 'Lauriers d’Euclide', si: 'Bats Euclide à Alexandrie', ok: E => E.x.ok }, { id: 'turban', nom: 'Turban de Pythagore', c: '#fbf6e6', si: 'Bats Pythagore à Crotone', ok: E => E.y.ok }, { id: 'bain', nom: 'Bonnet de bain d’Archimède', c: '#1f9a9a', c2: '#fffdf2', si: 'Bats Archimède à Syracuse', ok: E => E.z.ok },
  { id: 'bob', nom: 'Bob de Tonton Gégé', c: '#fffdf2', c2: '#e0412f', si: 'Gagne deux matchs à la plage', ok: E => gagnes(E, epsDe(3), 'f') >= 2 },
  { id: 'couronne', nom: 'Couronne', si: 'Gagne 5 matchs au niveau Légende', ok: E => EPS.filter(n => E.ep[n].l.ok).length >= 5 }
];
const VISAGES = [
  { id: 'rien', nom: 'Rien sur le visage' }, { id: 'peinture', nom: 'Peinture de guerre', c: '#2b5fd9', c2: '#fffdf2', prix: 10 }, { id: 'lunettes', nom: 'Lunettes de sport', c: '#ffd23e', prix: 25 }, { id: 'soleil', nom: 'Lunettes de soleil', c: '#7a3fa0', prix: 40 }, { id: 'masque', nom: 'Masque de protection', c: '#2a2f3d', prix: 55 }, { id: 'brillants', nom: 'Brillants', prix: 100 }
];
const CRAMPONS = [
  { id: 'kit', nom: 'Assortis à la tenue' }, { id: 'noirs', nom: 'Cuir noir', c: '#20202c', c2: '#fffdf2', s: '#fffdf2' }, { id: 'blancs', nom: 'Tout blancs', c: '#fbfbf4', c2: '#c3ccd6', s: '#c3ccd6' },
  { id: 'fluo', nom: 'Fluo', c: '#c8f03a', c2: '#20202c', s: '#20202c', prix: 15 }, { id: 'rubis', nom: 'Rubis', c: '#c2183a', c2: '#ffd7de', s: '#fffdf2', prix: 15 }, { id: 'menthe', nom: 'Menthe', c: '#6fe0c0', c2: '#0f5a4c', s: '#fffdf2', prix: 20 }, { id: 'minuit', nom: 'Minuit', c: '#24307a', c2: '#ffd23e', s: '#ffd23e', prix: 30 }, { id: 'lave', nom: 'Lave', c: '#ff5a2c', c2: '#ffd23e', s: '#2a1418', prix: 40 },
  { id: 'fusee', nom: 'Fusée', c: '#8a4fd0', c2: '#7ff0e0', s: '#7ff0e0', si: 'Réussis 12 actions d’affilée', ok: E => E.serieMax >= 12 }, { id: 'boue', nom: 'Tout-terrain', c: '#6b5a3a', c2: '#a8c86a', s: '#3a2a1c', si: 'Gagne un match sous la pluie', ok: E => epsDe(2).some(n => E.ep[n].m.ok) }, { id: 'espadrilles', nom: 'Espadrilles', c: '#f0dfb8', c2: '#2b6fc0', s: '#c9a24a', si: 'Gagne un match au port', ok: E => epsDe(3).some(n => E.ep[n].m.ok) },
  { id: 'or', nom: 'Soulier d’or', c: '#ffd23e', c2: '#fff6cf', s: '#b8801c', si: 'Réussis 150 actions en tout', ok: E => E.buts >= 150 }, { id: 'diamant', nom: 'Diamant', c: '#aee6f8', c2: '#ffffff', s: '#5fb0d8', prix: 95 }
];
const GESTES = [
  { id: 'saut', nom: 'Bras au ciel' }, { id: 'avion', nom: 'L’avion' },
  { id: 'glissade', nom: 'La glissade', ...exploit('Réussis 20 actions en tout', E => E.buts, 20) }, { id: 'silence', nom: 'Chut !', rar: 1, si: 'Gagne un Difficile sans demander d’indice', ok: E => !!E.tro.aveugle }, { id: 'salto', nom: 'Le salto', rar: 1, si: 'Réussis les 5 actions d’un match Difficile', ok: E => EPS.some(n => E.ep[n].d.m >= 5) }, { id: 'patron', nom: 'Le patron', rar: 1, si: 'Gagne une finale', ok: E => FINS.some(c => E[c].ok) },
  { id: 'oreille', nom: 'J’entends rien', prix: 25 }, { id: 'muscles', nom: 'Gros bras', prix: 30 }, { id: 'danse', nom: 'Pas de danse', prix: 45 }, { id: 'freestyle', nom: 'Freestyle au micro', prix: 70, rar: 1 }, { id: 'dj', nom: 'Le DJ', prix: 70, rar: 1 },
  // celles des grands joueurs
  { id: 'brasleve', nom: 'Le bras levé', de: 'Alan Shearer', prix: 20 }, { id: 'tempe', nom: 'Le doigt sur la tempe', de: 'Marcus Rashford', prix: 30 }, { id: 'coeur', nom: 'Le cœur', de: 'Gareth Bale', prix: 35 }, { id: 'yoga', nom: 'La pose de yoga', de: 'Mohamed Salah', prix: 35 }, { id: 'sourd', nom: 'Les doigts dans les oreilles', de: 'Memphis Depay', prix: 35 }, { id: 'giroud', nom: 'Les deux index au ciel', de: 'Olivier Giroud', prix: 40 }, { id: 'chiesa', nom: 'Genoux au sol, poing levé', de: 'Federico Chiesa', prix: 40 }, { id: 'baiser', nom: 'Le baiser sur les doigts', de: 'Luis Suárez', prix: 45 }, { id: 'mdemira', nom: 'Le M avec les doigts', de: 'Mesut Özil', prix: 45 },
  { id: 'robot', nom: 'Le robot', de: 'Peter Crouch', prix: 55, rar: 1 }, { id: 'dimaria', nom: 'Le cœur au-dessus de la tête', de: 'Ángel Di María', prix: 60, rar: 1 }, { id: 'samba', nom: 'La samba', de: 'Neymar', prix: 70, rar: 1 }, { id: 'bling', nom: 'Hotline Bling', de: 'Antoine Griezmann', prix: 75, rar: 1 }, { id: 'james', nom: 'La danse de la Colombie', de: 'James Rodríguez', prix: 80, rar: 1 }, { id: 'vini', nom: 'La danse au drapeau', de: 'Vinícius Júnior', prix: 85, rar: 1 }, { id: 'photo', nom: 'L’appareil photo', de: 'Son Heung-min', prix: 90, rar: 1 }, { id: 'takel', nom: 'Take the L', de: 'Antoine Griezmann', prix: 100, rar: 1 },
  { id: 'henry', nom: 'La glissade, poings serrés', de: 'Thierry Henry', rar: 1, ...exploit('Gagne un match sans prendre de but', E => E.cs) }, { id: 'mbappe', nom: 'Les bras croisés', de: 'Kylian Mbappé', rar: 1, ...exploit('Gagne 3 matchs d’affilée', E => E.vsMax, 3) }, { id: 'corner', nom: 'La danse du poteau de corner', de: 'Roger Milla', rar: 1, ...exploit('Marque 5 buts sur un centre ou un corner', E => total(E, AIR), 5) }, { id: 'drogba', nom: 'Les bras écartés', de: 'Didier Drogba', rar: 1, ...exploit('Gagne un match après avoir été mené', E => E.rem1) }, { id: 'banc', nom: 'La course vers Kolo Touré', de: 'Mamadou Sakho', rar: 1, ...exploit('Réussis 10 passes décisives', E => total(E, PAS), 10) }, { id: 'adebayor', nom: 'La traversée du terrain', de: 'Emmanuel Adebayor', rar: 1, ...exploit('Bats Arsenal', E => battue(E, 'arsenal')) }, { id: 'glissebras', nom: 'Glissade, bras croisés', de: 'Kylian Mbappé', rar: 1, ...exploit('Bats Paris', E => battue(E, 'psg')) },
  { id: 'siu', nom: 'SIUUU', de: 'Cristiano Ronaldo', rar: 2, ...exploit('Réussis 7 gestes parfaits', E => E.gp, 7) }, { id: 'arc', nom: 'Le tir à l’arc', de: 'Edinson Cavani', rar: 2, ...exploit('Marque 5 coups francs', E => total(E, ['coupfranc']), 5) }, { id: 'roue', nom: 'La roue et la mitraillette', de: 'Robbie Keane', rar: 2, ...exploit('Marque 3 retournés', E => total(E, ['retourne']), 3) }, { id: 'ko', nom: 'Le KO de boxe', de: 'Wayne Rooney', rar: 2, ...exploit('Marque 5 buts dans le même match', E => E.b5) }, { id: 'heros', nom: 'Le masque de super-héros', de: 'Pierre-Emerick Aubameyang', rar: 2, ...exploit('Fais 20 arrêts', E => total(E, ARR), 20) }, { id: 'froid', nom: 'Le frisson', de: 'Cole Palmer', rar: 2, prix: 150 },
  { id: 'cantona', nom: 'Le regard immobile', de: 'Éric Cantona', rar: 2, ...exploit('Bats Manchester United', E => battue(E, 'united')) }, { id: 'dybala', nom: 'Le masque de gladiateur', de: 'Paulo Dybala', rar: 2, ...exploit('Bats la Juventus', E => battue(E, 'juve')) }, { id: 'selfie', nom: 'Le selfie', de: 'Francesco Totti', rar: 2, ...exploit('Bats l’AS Rome', E => battue(E, 'rome')) }, { id: 'bebe', nom: 'Le bébé', de: 'Bebeto, avec Romário et Mazinho', rar: 2, ...exploit('Bats le Brésil', E => battue(E, 'bresil')) }, { id: 'panthere', nom: 'La panthère', de: 'Bafétimbi Gomis', rar: 2, ...exploit('Gagne un match Légende sans prendre de but', E => E.csl) },
  { id: 'zen', nom: 'La méditation', de: 'Erling Haaland', rar: 3, ...exploit('Gagne 9 matchs d’affilée', E => E.vsMax, 9) }, { id: 'maillot', nom: 'Le maillot face au Bernabéu', de: 'Lionel Messi', rar: 3, ...exploit('Bats le Real Madrid au niveau Difficile ou plus', E => battue(E, 'real', 2)) }, { id: 'kaka', nom: 'I Belong to Jesus', de: 'Kaká', rar: 3, si: 'Gagne une finale sans une seule erreur', ok: E => FINS.some(c => E[c].m >= 10) },
  // avec le chapitre 3
  { id: 'plongeon', nom: 'Le plongeon', de: 'Jürgen Klinsmann', rar: 1, prix: 65 }, { id: 'ravanelli', nom: 'Le maillot sur la tête', de: 'Fabrizio Ravanelli', rar: 1, prix: 90 }, { id: 'tardelli', nom: 'Le cri', de: 'Marco Tardelli', rar: 2, ...exploit('Bats l’AC Milan', E => battue(E, 'milan')) }, { id: 'eureka', nom: 'Eurêka !', de: 'Archimède, sorti de son bain', rar: 3, si: 'Bats Archimède à Syracuse', ok: E => E.z.ok },
  { id: 'why', nom: 'Why Always Me ?', de: 'Mario Balotelli', rar: 2, secret: 'Toujours lui. Il perd, il revient, il gagne. Trois fois.', ...exploit('Perds un match puis reviens le gagner, trois fois', E => E.ret, 3) }, { id: 'dentiste', nom: 'La chaise du dentiste', de: 'Paul Gascoigne', rar: 3, secret: 'Une finale qui se joue aux tirs au but, ça donne soif.', ...exploit('Gagne une finale aux tirs au but', E => E.tab) }
];
/** les coéquipiers : quatre de départ, les autres à recruter */
const R_ = (id, rar, o) => ({ id, nom: VEDETTES[id][0], rar, ...o });
const RECRUES = [
  R_('greenwood', 0, {}), R_('paixao', 0, {}), R_('gouiri', 0, {}), R_('nnadi', 0, {}),
  R_('rooney', 0, { prix: 45 }), R_('suarez', 0, { prix: 45 }), R_('totti', 0, { prix: 50 }), R_('gerrard', 0, { prix: 50 }), R_('griezmann', 0, { prix: 50 }), R_('etoo', 0, { prix: 50 }), R_('drogba', 0, { prix: 55 }),
  R_('lewandowski', 1, { prix: 80 }), R_('debruyne', 1, { prix: 85 }), R_('ramos', 1, { prix: 85 }), R_('salah', 1, { prix: 90 }), R_('kaka', 1, { prix: 90 }), R_('modric', 1, { prix: 95 }), R_('vandijk', 1, { prix: 95 }), R_('benzema', 1, { prix: 100 }), R_('beckham', 1, { prix: 100 }), R_('vinicius', 1, { prix: 110 }), R_('neymar', 1, { prix: 120 }), R_('haaland', 1, { prix: 120 }),
  R_('best', 2, exploit('Réussis 7 dribbles', E => total(E, DRI), 7)), R_('vanbasten', 2, exploit('Marque 9 buts sur un centre ou un corner', E => total(E, AIR), 9)), R_('xavi', 2, exploit('Réussis 20 passes décisives', E => total(E, PAS), 20)), R_('robertocarlos', 2, exploit('Marque 10 coups francs ou frappes de loin', E => total(E, COUPS), 10)), R_('maldini', 2, exploit('Récupère 15 ballons : tacles, contres, sauvetages', E => total(E, TAC), 15)), R_('buffon', 2, exploit('Fais 30 arrêts', E => total(E, ARR), 30)),
  R_('iniesta', 2, exploit('Gagne 8 matchs sans demander d’indice', E => E.si, 8)), R_('mbappe', 2, exploit('Gagne 10 matchs', E => E.mg, 10)), R_('ronaldinho', 2, exploit('Joue 10 jours différents', E => E.jours.length, 10)), R_('henry', 2, exploit('Bats 8 équipes différentes', E => Object.keys(E.bat).length, 8)), R_('zico', 2, exploit('Fais valider 3 copies', E => nbCopies(E), 3)), R_('platini', 2, exploit('Gagne les trois Difficile du chapitre 1', E => gagnes(E, epsDe(1), 'd'), 3)), R_('distefano', 2, exploit('Gagne les cinq Difficile du chapitre 2', E => gagnes(E, epsDe(2), 'd'), 5)),
  R_('beckenbauer', 3, { si: 'Gagne la finale d’Alexandrie', ok: E => !!E.x.ok }), R_('zidane', 3, { si: 'Gagne la finale de Crotone', ok: E => !!E.y.ok }), R_('baggio', 3, { si: 'Gagne la finale de Syracuse', ok: E => !!E.z.ok }), R_('pirlo', 2, exploit('Gagne les quatre Difficile du chapitre 3', E => gagnes(E, epsDe(3), 'd'), 4)), R_('delpiero', 3, exploit('Gagne les quatre Légende du chapitre 3', E => gagnes(E, epsDe(3), 'l'), 4)), R_('cruyff', 3, exploit('Réussis 14 actions d’affilée', E => E.serieMax, 14)), R_('ronaldo', 3, exploit('Gagne les trois Légende du chapitre 1', E => gagnes(E, epsDe(1), 'l'), 3)), R_('maradona', 3, exploit('Gagne les cinq Légende du chapitre 2', E => gagnes(E, epsDe(2), 'l'), 5)), R_('cristiano', 3, exploit('Réussis 300 actions en tout', E => E.buts, 300)), R_('messi', 3, { si: 'Termine les chapitres 1 et 2 à 100 %', ok: E => pourcent(E, 1) === 100 && pourcent(E, 2) === 100 }), R_('pele', 3, { si: 'Gagne les six finales de la saison', va: E => [PRETS.filter(C => E[C.fin].ok).length, 6], ok: E => PRETS.length >= 6 && PRETS.every(C => E[C.fin].ok) })
];
const EQUIPE0 = ['greenwood', 'paixao', 'gouiri'];
const BRASSARDS = [{ id: 'rien', nom: 'Sans brassard' }, { id: 'jaune', nom: 'Capitaine', c: '#ffd23e', si: 'Gagne tous les Moyen du chapitre 1', ok: E => epsDe(1).every(n => E.ep[n].m.ok) }, { id: 'rouge', nom: 'Capitaine de la saison', c: '#e0412f', si: 'Gagne tous les Moyen du chapitre 2', ok: E => epsDe(2).every(n => E.ep[n].m.ok) }, { id: 'azur', nom: 'Capitaine du large', c: '#2fa8b8', si: 'Gagne tous les Moyen du chapitre 3', ok: E => epsDe(3).every(n => E.ep[n].m.ok) }, { id: 'violet', nom: 'Brassard violet', c: '#8a4fd0', prix: 20 }];

/** les rayons : lettre, nom, liste, champ du joueur */
const RAYONS = { t: { nom: 'Nouvelle tenue', L: TENUES, ch: 'tenue', ic: 'maillot' }, b: { nom: 'Nouveau ballon', L: BALLONS, ch: 'ballon', ic: 'ballon' }, h: { nom: 'Nouvelle coupe', L: COUPES_, ch: 'coupe', ic: 'visage' }, c: { nom: 'Nouvelle couleur', L: TEINTES, ch: 'teinte', ic: 'visage' }, r: { nom: 'Nouvelle barbe', L: BARBES, ch: 'barbe', ic: 'visage' }, a: { nom: 'Nouvel accessoire', L: CHAPEAUX, ch: 'chapeau', ic: 'visage' }, v: { nom: 'Nouvel accessoire', L: VISAGES, ch: 'visage', ic: 'visage' }, p: { nom: 'Nouveaux crampons', L: CRAMPONS, ch: 'crampons', ic: 'chaussure' }, f: { nom: 'Nouvelle fête', L: GESTES, ch: 'fete', ic: 'fete' }, s: { nom: 'Nouveau brassard', L: BRASSARDS, ch: 'brassard', ic: 'maillot' }, j: { nom: 'Nouveau coéquipier', L: RECRUES, ch: 'equipe', ic: 'copain' } };
const RARETES = [{ nom: 'Commun', c: '#9fb0c2' }, { nom: 'Rare', c: '#4f9ff0' }, { nom: 'Épique', c: '#b06af0' }, { nom: 'Légendaire', c: '#ffb52e' }];
const FORTS = { 't:toge': 2, 't:or': 3, 't:togep': 2, 't:platine': 3, 't:racine': 2, 't:mur': 2, 'b:or': 2, 'b:lune': 2, 'c:dore': 1, 'a:couronne': 3, 'a:lauriers': 2, 'a:turban': 2, 'a:bonnet': 1, 'p:or': 2, 'p:fusee': 2, 's:rouge': 2, 's:azur': 2, 's:jaune': 1, 't:togea': 2, 't:diamant': 3, 't:grecque': 2, 'a:bain': 2, 'b:spirale': 2, 'h:eclair': 1 };
const rarete = (r, o) => o.rar ?? FORTS[r + ':' + o.id] ?? (o.prix ? (o.prix >= 90 ? 2 : o.prix >= 55 ? 1 : 0) : o.ok ? 1 : 0);
/** un objet secret reste caché tant qu'on ne l'a pas */
const cache_ = (E, r, o) => !!o.secret && !possede(E, r, o);
const objet = cle => { const R = RAYONS[cle[0]]; return R && R.L.find(o => o.id === cle.slice(2)); };
const possede = (E, r, o) => o.ok ? !!o.ok(E) : o.prix ? !!E.ach[r + ':' + o.id] : true;
/** ce qui se gagne : ni les objets de départ, ni les cases « rien » */
const COLLECTION = Object.entries(RAYONS).flatMap(([r, R]) => R.L.filter(o => o.ok || o.prix).map(o => [r, o]));
/** les trois coéquipiers choisis, parmi ceux qu'on a */
const equipeDe = E => { const L = (E.eq || []).filter((id, i, T) => T.indexOf(id) === i && RECRUES.some(o => o.id === id && possede(E, 'j', o))); for (const id of [...EQUIPE0, 'nnadi']) if (L.length < 3 && !L.includes(id)) L.push(id); return L.slice(0, 3); };
const nbObjets = E => COLLECTION.filter(([r, o]) => possede(E, r, o)).length;
const trouve = (L, id) => L.find(o => o.id === id) || L[0];
const tenueDe = id => trouve(TENUES, id).k;
const ballonDe = id => { const b = trouve(BALLONS, id); return { c: b.c, m: b.m || 'pentagones' }; };
/** rassemble tout ce que porte un joueur, prêt à dessiner */
function habille(j) {
  const cr = trouve(CRAMPONS, j.crampons), te = tenueDe(j.tenue), tn = cr.c ? { ...te, pieds: cr.c, pieds2: cr.c2, semelle: cr.s } : te, ch = trouve(CHAPEAUX, j.chapeau), vi = trouve(VISAGES, j.visage), br = trouve(BRASSARDS, j.brassard), naturel = ['noir', 'brun', 'chatain', 'blond', 'roux', 'platine'].some(n => CHEVEUX[n] === j.coiffe.c), accs = [ch, vi].filter(a => a.id !== 'rien');
  return { peau: j.peau, num: j.num, nom: j.nom, coiffe: { ...j.coiffe, fantaisie: !naturel }, tenue: te.toge ? te : tn, accs, barbe: j.barbe && j.barbe !== 'rien' ? { t: j.barbe, c: naturel ? j.coiffe.c : '#3a2a24' } : null, brassard: te.toge ? null : br.c };
}

if (typeof module !== 'undefined') module.exports = { TENUES, BALLONS, COLLECTION, RAYONS, RECRUES, GESTES, objet, possede, nbObjets, rarete, equipeDe, exploit };
(window.LV = window.LV || []).push(4);
