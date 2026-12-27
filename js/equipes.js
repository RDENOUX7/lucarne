/* LUCARNE : les coéquipiers à recruter et les équipes adverses.
   Les noms et les numéros sont vrais ; les équipes de légende réunissent des joueurs qui ont porté ce maillot à des époques différentes, les matchs sont imaginaires.
   Aucune statistique, aucun écusson, aucun visage : des petits bonshommes avec un maillot floqué. */
'use strict';

const _n = '#23191a', _b = '#4a2c1c', _c = '#7a4a28', _j = '#d9a441', _r = '#b5531f';
/** id : [nom, nom sur le maillot, pays, poste, numéro, peau, coupe, cheveux, barbe] */
const VEDETTES = {
  greenwood: ['Greenwood', 'Greenwood', 'Angleterre', 'Attaquant', 10, 3, 'degrade', _n], paixao: ['Paixão', 'Paixao', 'Brésil', 'Attaquant', 14, 3, 'crete', _n], gouiri: ['Gouiri', 'Gouiri', 'Algérie', 'Attaquant', 9, 2, 'boucles', _n, 'ombre'], nnadi: ['Nnadi', 'Nnadi', 'Nigeria', 'Milieu', 6, 5, 'court', _n],
  messi: ['Lionel Messi', 'Messi', 'Argentine', 'Attaquant', 10, 1, 'court', _b, 'pleine'], cristiano: ['Cristiano Ronaldo', 'Ronaldo', 'Portugal', 'Attaquant', 7, 2, 'degrade', _n], pele: ['Pelé', 'Pele', 'Brésil', 'Attaquant', 10, 5, 'court', _n], maradona: ['Diego Maradona', 'Maradona', 'Argentine', 'Milieu offensif', 10, 2, 'boucles', _n],
  zidane: ['Zinédine Zidane', 'Zidane', 'France', 'Milieu offensif', 10, 2, 'couronne', _n], ronaldo: ['Ronaldo Nazário', 'Ronaldo', 'Brésil', 'Attaquant', 9, 3, 'rase', _n], ronaldinho: ['Ronaldinho', 'Ronaldinho', 'Brésil', 'Milieu offensif', 10, 3, 'long', _n], cruyff: ['Johan Cruyff', 'Cruyff', 'Pays-Bas', 'Attaquant', 14, 0, 'mulet', _c],
  mbappe: ['Kylian Mbappé', 'Mbappe', 'France', 'Attaquant', 10, 4, 'degrade', _n], neymar: ['Neymar', 'Neymar', 'Brésil', 'Attaquant', 10, 3, 'crete', _b], beckenbauer: ['Franz Beckenbauer', 'Beckenbauer', 'Allemagne', 'Défenseur', 5, 0, 'court', _b], distefano: ['Alfredo Di Stéfano', 'Di Stefano', 'Argentine', 'Attaquant', 9, 0, 'couronne', _j],
  platini: ['Michel Platini', 'Platini', 'France', 'Milieu offensif', 10, 1, 'boucles', _b], henry: ['Thierry Henry', 'Henry', 'France', 'Attaquant', 14, 4, 'rase', _n], iniesta: ['Andrés Iniesta', 'Iniesta', 'Espagne', 'Milieu', 8, 0, 'couronne', _b], xavi: ['Xavi', 'Xavi', 'Espagne', 'Milieu', 6, 1, 'court', _n],
  modric: ['Luka Modrić', 'Modric', 'Croatie', 'Milieu', 10, 0, 'long', _j], benzema: ['Karim Benzema', 'Benzema', 'France', 'Attaquant', 9, 2, 'rase', _n, 'pleine'], lewandowski: ['Robert Lewandowski', 'Lewandowski', 'Pologne', 'Attaquant', 9, 0, 'court', _b], haaland: ['Erling Haaland', 'Haaland', 'Norvège', 'Attaquant', 9, 0, 'chignon', _j],
  salah: ['Mohamed Salah', 'Salah', 'Égypte', 'Attaquant', 11, 3, 'afro', _n, 'pleine'], debruyne: ['Kevin De Bruyne', 'De Bruyne', 'Belgique', 'Milieu', 17, 0, 'court', _r], suarez: ['Luis Suárez', 'Suarez', 'Uruguay', 'Attaquant', 9, 2, 'court', _n], ramos: ['Sergio Ramos', 'Ramos', 'Espagne', 'Défenseur', 4, 1, 'crete', _b, 'pleine'],
  maldini: ['Paolo Maldini', 'Maldini', 'Italie', 'Défenseur', 3, 1, 'frange', _b], robertocarlos: ['Roberto Carlos', 'R. Carlos', 'Brésil', 'Défenseur', 3, 4, 'aucun', _n], kaka: ['Kaká', 'Kaka', 'Brésil', 'Milieu offensif', 22, 1, 'court', _b], rooney: ['Wayne Rooney', 'Rooney', 'Angleterre', 'Attaquant', 10, 0, 'court', _b, 'ombre'],
  drogba: ['Didier Drogba', 'Drogba', 'Côte d’Ivoire', 'Attaquant', 11, 5, 'queue', _n], etoo: ['Samuel Eto’o', 'Etoo', 'Cameroun', 'Attaquant', 9, 5, 'court', _n], beckham: ['David Beckham', 'Beckham', 'Angleterre', 'Milieu', 7, 0, 'crete', _j], zico: ['Zico', 'Zico', 'Brésil', 'Milieu offensif', 10, 1, 'frange', _b],
  best: ['George Best', 'Best', 'Irlande du Nord', 'Attaquant', 7, 0, 'long', _n, 'pleine'], vanbasten: ['Marco van Basten', 'Van Basten', 'Pays-Bas', 'Attaquant', 9, 0, 'court', _b], buffon: ['Gianluigi Buffon', 'Buffon', 'Italie', 'Gardien', 1, 1, 'frange', _n], vandijk: ['Virgil van Dijk', 'Van Dijk', 'Pays-Bas', 'Défenseur', 4, 3, 'chignon', _n, 'pleine'],
  vinicius: ['Vinícius Júnior', 'Vini Jr', 'Brésil', 'Attaquant', 7, 4, 'degrade', _n], totti: ['Francesco Totti', 'Totti', 'Italie', 'Milieu offensif', 10, 1, 'frange', _c], gerrard: ['Steven Gerrard', 'Gerrard', 'Angleterre', 'Milieu', 8, 0, 'court', _b], griezmann: ['Antoine Griezmann', 'Griezmann', 'France', 'Attaquant', 7, 0, 'frange', _j],
  // adversaires seulement
  cantona: ['Éric Cantona', 'Cantona', 'France', '', 7, 1, 'court', _b, 'ombre'], lampard: ['Frank Lampard', 'Lampard', 'Angleterre', '', 8, 0, 'court', _b], terry: ['John Terry', 'Terry', 'Angleterre', '', 26, 0, 'court', _c], hazard: ['Eden Hazard', 'Hazard', 'Belgique', '', 10, 1, 'degrade', _b], bergkamp: ['Dennis Bergkamp', 'Bergkamp', 'Pays-Bas', '', 10, 0, 'court', _c], vieira: ['Patrick Vieira', 'Vieira', 'France', '', 4, 5, 'rase', _n], pires: ['Robert Pirès', 'Pires', 'France', '', 7, 1, 'mulet', _n, 'bouc'],
  aguero: ['Sergio Agüero', 'Aguero', 'Argentine', '', 10, 2, 'court', _n], ytoure: ['Yaya Touré', 'Y. Toure', 'Côte d’Ivoire', '', 42, 5, 'rase', _n], gullit: ['Ruud Gullit', 'Gullit', 'Pays-Bas', '', 10, 4, 'locks', _n, 'moustache'], shevchenko: ['Andriy Chevtchenko', 'Shevchenko', 'Ukraine', '', 7, 0, 'court', _c], delpiero: ['Alessandro Del Piero', 'Del Piero', 'Italie', 'Attaquant', 10, 1, 'court', _b], nedved: ['Pavel Nedvěd', 'Nedved', 'Tchéquie', '', 11, 0, 'long', _j], trezeguet: ['David Trezeguet', 'Trezeguet', 'France', '', 17, 2, 'court', _n],
  gmuller: ['Gerd Müller', 'Muller', 'Allemagne', '', 9, 1, 'boucles', _n], ribery: ['Franck Ribéry', 'Ribery', 'France', '', 7, 1, 'court', _b, 'ombre'], robben: ['Arjen Robben', 'Robben', 'Pays-Bas', '', 10, 0, 'aucun', _b], ibra: ['Zlatan Ibrahimović', 'Ibrahimovic', 'Suède', '', 10, 2, 'chignon', _n, 'bouc'], cavani: ['Edinson Cavani', 'Cavani', 'Uruguay', '', 9, 2, 'long', _b], dimaria: ['Ángel Di María', 'Di Maria', 'Argentine', '', 11, 1, 'court', _n], batistuta: ['Gabriel Batistuta', 'Batistuta', 'Argentine', '', 18, 1, 'long', _c], cafu: ['Cafu', 'Cafu', 'Brésil', '', 2, 4, 'rase', _n], owen: ['Michael Owen', 'Owen', 'Angleterre', '', 10, 0, 'court', _b], silva: ['David Silva', 'D. Silva', 'Espagne', '', 21, 0, 'court', _b], kompany: ['Vincent Kompany', 'Kompany', 'Belgique', '', 4, 4, 'rase', _n], zola: ['Gianfranco Zola', 'Zola', 'Italie', '', 25, 1, 'frange', _n], adebayor: ['Emmanuel Adebayor', 'Adebayor', 'Togo', '', 25, 5, 'tresses', _n], rijkaard: ['Frank Rijkaard', 'Rijkaard', 'Pays-Bas', '', 8, 4, 'boucles', _n], scholes: ['Paul Scholes', 'Scholes', 'Angleterre', '', 18, 0, 'court', _r],
  falcao: ['Paulo Roberto Falcão', 'Falcao', 'Brésil', '', 5, 1, 'boucles', _j], derossi: ['Daniele De Rossi', 'De Rossi', 'Italie', '', 16, 0, 'court', _j, 'pleine'],
  // avec la finale de Syracuse
  baggio: ['Roberto Baggio', 'Baggio', 'Italie', 'Attaquant', 10, 1, 'queue', _b], pirlo: ['Andrea Pirlo', 'Pirlo', 'Italie', 'Milieu', 21, 1, 'long', _b, 'pleine'], cannavaro: ['Fabio Cannavaro', 'Cannavaro', 'Italie', '', 5, 1, 'rase', _n]
};
const vedette = id => { const v = VEDETTES[id]; return { id, nom: v[0], dos: v[1], pays: v[2], poste: v[3], num: v[4], peau: v[5], coiffe: { s: v[6], c: v[7] }, barbe: v[8] ? { t: v[8], c: v[7] } : null }; };
/** le nom court, tel qu'on le dit au micro : « Messi », « De Bruyne », « Cristiano Ronaldo » */
const COURT = { cristiano: 'Cristiano Ronaldo', ronaldo: 'Ronaldo', distefano: 'Di Stéfano', debruyne: 'De Bruyne', vanbasten: 'Van Basten', vandijk: 'Van Dijk', robertocarlos: 'Roberto Carlos', vinicius: 'Vinícius', ytoure: 'Yaya Touré', delpiero: 'Del Piero', dimaria: 'Di María', derossi: 'De Rossi', etoo: 'Eto’o' };
const nomCourt = id => COURT[id] || VEDETTES[id][0].split(' ').pop();

const uni = (c1, c2, short, bas, o = {}) => ({ c1, c2, m: 'uni', short, bas, bas2: c2, pieds: '#20202c', c3: c2, sponsor: false, ecusson: false, ...o });
/** les équipes : nom, couleurs, joueurs ; N : le numéro porté dans ce club, quand ce n'est pas le plus connu */
const EQUIPES = {
  quartier: { court: 'Le Quartier', nom: 'Le Quartier', art: 'le Quartier', k: uni('#6a7a8c', '#ffd23e', '#2a2f3d', '#6a7a8c'), L: [] },
  real: { court: 'Real', nom: 'Real Madrid', art: 'le Real Madrid', k: uni('#fbfbf6', '#b79a4c', '#fbfbf6', '#fbfbf6', { num: '#2b2f6a' }), L: ['zidane', 'cristiano', 'ronaldo', 'distefano', 'benzema', 'modric', 'ramos', 'robertocarlos', 'beckham', 'kaka', 'vinicius', 'mbappe'], N: { zidane: 5, beckham: 23, kaka: 8 } },
  barca: { court: 'Barcelone', nom: 'FC Barcelone', art: 'le FC Barcelone', k: { ...uni('#a3203c', '#1d3f8f', '#1d3f8f', '#1d3f8f'), m: 'raies', manche: '#1d3f8f', num: '#ffd23e', c3: '#ffd23e' }, L: ['messi', 'maradona', 'cruyff', 'ronaldinho', 'iniesta', 'xavi', 'etoo', 'neymar', 'suarez', 'henry', 'lewandowski', 'griezmann'], N: { cruyff: 9, neymar: 11 } },
  united: { court: 'Man United', nom: 'Manchester United', art: 'Manchester United', k: uni('#d0242c', '#fbfbf6', '#fbfbf6', '#20202c'), L: ['rooney', 'beckham', 'best', 'cristiano', 'cantona', 'scholes'] },
  liverpool: { court: 'Liverpool', nom: 'Liverpool', art: 'Liverpool', k: uni('#b81a24', '#f2c14e', '#b81a24', '#b81a24', { num: '#fbfbf6' }), L: ['gerrard', 'salah', 'vandijk', 'suarez', 'owen'], N: { suarez: 7 } },
  city: { court: 'Man City', nom: 'Manchester City', art: 'Manchester City', k: uni('#7cc0ea', '#fbfbf6', '#fbfbf6', '#7cc0ea', { num: '#1c2c5b' }), L: ['haaland', 'debruyne', 'aguero', 'ytoure', 'silva', 'kompany'] },
  chelsea: { court: 'Chelsea', nom: 'Chelsea', art: 'Chelsea', k: uni('#1f4bb0', '#fbfbf6', '#1f4bb0', '#fbfbf6'), L: ['drogba', 'lampard', 'terry', 'hazard', 'zola'] },
  arsenal: { court: 'Arsenal', nom: 'Arsenal', art: 'Arsenal', k: uni('#d8232a', '#fbfbf6', '#fbfbf6', '#d8232a', { manche: '#fbfbf6' }), L: ['henry', 'bergkamp', 'vieira', 'pires', 'adebayor'] },
  milan: { court: 'Milan', nom: 'AC Milan', art: 'l’AC Milan', k: { ...uni('#c8202c', '#20202c', '#fbfbf6', '#20202c'), m: 'raies', manche: '#20202c', num: '#fbfbf6' }, L: ['maldini', 'vanbasten', 'kaka', 'gullit', 'shevchenko', 'rijkaard'] },
  juve: { court: 'Juventus', nom: 'Juventus', art: 'la Juventus', k: { ...uni('#fbfbf6', '#20202c', '#fbfbf6', '#fbfbf6'), m: 'raies', manche: '#20202c', num: '#d0242c' }, L: ['platini', 'zidane', 'delpiero', 'nedved', 'trezeguet', 'cristiano'], N: { zidane: 21 } },
  bayern: { court: 'Bayern', nom: 'Bayern Munich', art: 'le Bayern Munich', k: uni('#cf1f34', '#fbfbf6', '#cf1f34', '#cf1f34'), L: ['beckenbauer', 'lewandowski', 'gmuller', 'ribery', 'robben'] },
  psg: { court: 'Paris', nom: 'Paris', art: 'Paris', k: { ...uni('#152448', '#c8202c', '#152448', '#152448'), m: 'centre', manche: '#152448', num: '#fbfbf6' }, L: ['mbappe', 'neymar', 'messi', 'ibra', 'cavani', 'dimaria', 'ramos', 'beckham', 'ronaldinho'], N: { mbappe: 7, messi: 30, beckham: 32 } },
  rome: { court: 'Rome', nom: 'AS Rome', art: 'l’AS Rome', k: uni('#8c1a2c', '#f2a93b', '#fbfbf6', '#20202c', { num: '#f2a93b' }), L: ['totti', 'batistuta', 'cafu', 'derossi', 'falcao'] },
  bresil: { court: 'Brésil', nom: 'Brésil', art: 'le Brésil', k: uni('#ffd83a', '#1f9a4c', '#2b5fd9', '#fbfbf6', { num: '#1f7a3c' }), L: ['pele', 'zico', 'ronaldo', 'ronaldinho', 'robertocarlos', 'kaka', 'neymar', 'vinicius'], N: { robertocarlos: 6, kaka: 8 } },
  euclide: { court: 'Anciens', nom: 'Les Anciens', art: 'les Anciens', k: uni('#f3ecd6', '#e0a43a', '#c9a24a', '#f3ecd6', { num: '#8a5a34' }), L: ['pele', 'maradona', 'cruyff', 'beckenbauer', 'platini', 'distefano'], fin: 1 },
  pythagore: { court: 'Modernes', nom: 'Les Modernes', art: 'les Modernes', k: uni('#4a2a78', '#e0a43a', '#2c1a4c', '#4a2a78', { num: '#ffd23e' }), L: ['messi', 'cristiano', 'zidane', 'ronaldo', 'ronaldinho', 'mbappe'], fin: 1 },
  archimede: { court: 'Squadra', nom: 'La Squadra', art: 'la Squadra', k: uni('#2f6fd0', '#fbfbf6', '#fbfbf6', '#2f6fd0', { num: '#fbfbf6' }), L: ['maldini', 'cannavaro', 'derossi', 'pirlo', 'totti', 'baggio', 'delpiero'], N: { derossi: 4, delpiero: 7 }, fin: 1 }
};
/** les équipes qu'on peut rencontrer dans un match normal */
const CLUBS = Object.keys(EQUIPES).filter(k => !EQUIPES[k].fin && k !== 'quartier');
/** les remplaçants sans nom qui complètent une équipe */
const ANONYMES = [['Théo', 1, 'court', _b], ['Sami', 2, 'degrade', _n], ['Lucas', 0, 'frange', _c], ['Nassim', 3, 'boucles', _n], ['Moussa', 5, 'court', _n], ['Karim', 2, 'crete', _n]].map(([nom, peau, s, c]) => ({ nom, dos: nom, peau, coiffe: { s, c } }));

/** choisit l'adversaire : pas un des derniers rencontrés */
function tireEquipe(E, c, rnd = Math.random) { const F = chFin(c); if (F) return CHAPITRES[F - 1].boss; const vus = (E.adv || []).slice(-5), L = CLUBS.filter(k => !vus.includes(k)); return L[Math.floor(rnd() * L.length)]; }
/** redistribue les rôles entre deux actions : ce n'est pas toujours le même qui tire ou qui centre */
function melangeRoles(R, r) { const N = { ...R }, adv = r.mel(['adv0', 'adv1', 'adv2', 'adv3']), ami = r.mel(['ami0', 'ami1', 'ami2']); adv.forEach((k, i) => { N['adv' + i] = R[k]; }); ami.forEach((k, i) => { N['ami' + i] = R[k]; }); return N; }
/** les rôles d'un match, prêts à dessiner. J : notre joueur ; equipe : nos coéquipiers (3 identifiants) ; adv : clé d'une équipe */
function distribue(J, equipe, adv, rnd = Math.random) {
  const T = EQUIPES[adv], mel = L => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, R = { moi: J };
  const te = J.tenue.toge ? { ...TENUES[0].k } : { ...J.tenue }, L = mel(T.L.filter(id => !equipe.includes(id))), an = mel(ANONYMES);
  for (let i = 0; i < 4; i++) { const v = L[i] ? vedette(L[i]) : { ...an[i % an.length], num: [5, 8, 11, 2][i] }; R['adv' + i] = { id: 'x' + i, dit: L[i] ? nomCourt(L[i]) : v.nom, peau: v.peau, coiffe: v.coiffe, barbe: v.barbe, tenue: T.k, num: (T.N && T.N[L[i]]) || v.num, nom: v.dos }; }
  equipe.forEach((id, i) => { const v = vedette(id); R['ami' + i] = { id: 'y' + i, dit: nomCourt(id), peau: v.peau, coiffe: v.coiffe, barbe: v.barbe, tenue: te, num: v.num, nom: v.dos }; });
  const g = equipe.includes('buffon') ? vedette('buffon') : an[4]; R.goalAmi = { peau: g.peau, coiffe: g.coiffe, tenue: { c1: '#5fc06a', c2: '#fbfbf4', m: 'uni', short: '#20202c', bas: '#5fc06a', bas2: '#20202c', pieds: '#fbfbf4', manche: '#5fc06a', long: 1, sponsor: false, ecusson: false }, gants: '#fffdf2', gants2: '#e0412f', num: 1 };
  return R;
}
if (typeof module !== 'undefined') module.exports = { VEDETTES, EQUIPES, CLUBS, nomCourt };
(window.LV = window.LV || []).push(4);
