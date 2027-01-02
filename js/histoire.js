/* LUCARNE : l'histoire (les textes et les règles ; les dessins et les écrans sont dans cinema.js).
   Chaque saison est une enquête complète : aucune ne raconte ce qui se passe dans une autre. */
'use strict';

/* ---------- les six mots laissés sur les copies, un par finale ---------- */
const MOTS = ['Je', 't’attends', 'sous', 'le', 'sixième', 'projecteur.'];
/** la première page du cahier déchiré ; les cinq autres arrivent avec les autres saisons */
const PAGES = { 1: { t: 'Page 1', p: ['Aujourd’hui, je me remets aux maths pour de vrai.', 'Première question : juste.', 'Deuxième question : juste !', 'Ce soir, je vais toutes les faire.', 'Même la dernière.'] } };

/* ---------- les scènes ----------
   f : le décor [nom, …] ; l : les projecteurs allumés (un nombre, ou 'n' : ceux que le joueur a rallumés) ; a : qui est là { nom: [x, y, options] }, 0 pour faire sortir ;
   q + t : quelqu'un parle ; n : le récit ; c : le joueur choisit sa réplique [[ce qu'il dit, qui répond, sa réponse], …] ; pap : un papier en gros plan ; s : un son ; w : on attend (ms) ; cam : [x, y, zoom] */
const QUI = { gege: ['Tonton Gégé', '#7a2f45'], nox: ['Nox', '#6a35a0'], sel: ['Le Sélectionneur', '#39414f'], euclide: ['Euclide', '#8a5a1c'], pythagore: ['Pythagore', '#6a35a0'], archimede: ['Archimède', '#14706f'], viete: ['François Viète', '#4a1f3c'], khwarizmi: ['Al-Khwarizmi', '#1a5f6c'], harriot: ['Thomas Harriot', '#25305c'], moi: ['Toi', '#1f56b8'] };
/** les deux personnages face à face : le gardien à gauche, le joueur à droite */
const FACE = (k, p = 'hanches') => ({ [k]: [-36, 0, { p, r: .5 }], moi: [36, 4, { p: 'debout', r: -.5 }] });
const SCENES = {
  p: { ti: 'La lettre', so: 'Le club du Quartier, un soir', L: [
    { f: ['club'], l: 6, a: { gege: [-30, 4, { p: 'hanches', r: .5 }], moi: [30, 6, { p: 'debout', r: -.5 }] }, n: 'Ce soir-là, tu restes un peu après l’entraînement.' },
    { q: 'gege', t: 'Regarde-les, nos six projecteurs. Ils ont quarante ans, et ils éclairent encore.' },
    { q: 'gege', t: 'Ici, on prend tout le monde. Les grands, les petits, et ceux qui ratent. Surtout ceux qui ratent.' },
    { s: 'papier', n: 'Une enveloppe est glissée sous la porte du club.' },
    { pap: 'lettre' },
    { f: ['club'], a: { gege: [-30, 4, { p: 'debout', r: .5, h: 'triste' }], moi: [30, 6, { p: 'debout', r: -.5 }] }, eteint: 1, n: 'Un par un, les projecteurs s’éteignent.' },
    { q: 'gege', t: 'Six coupes en une saison. Personne n’a jamais fait ça.' },
    { c: [['Je vais essayer.', 'gege', 'Essayer, c’est déjà plus que ce qu’il imagine.'], ['C’est impossible, non ?', 'gege', 'Impossible, non. Jamais fait, oui. Ce n’est pas pareil.']] },
    { a: { gege: [-30, 4, { p: 'poing', r: .5, h: 'content' }] }, q: 'gege', t: 'Une coupe gagnée, un projecteur rallumé. Le premier se joue à Alexandrie.' },
    { a: { gege: 0, moi: [-24, 10, { p: 'debout', dos: 1 }], nox: [20, 'toit', { p: 'bras', e: .62, ombre: 1 }] }, cam: [4, -46, 1.5], s: 'boum', n: 'En partant, tu lèves les yeux. Sur le toit, quelqu’un a tout écouté.' },
    { a: { nox: 0 }, cam: 0, n: 'Le temps de cligner des yeux, il n’y a plus personne.' }
  ] },
  a1: { ti: 'Le deuxième', so: 'Alexandrie, avant la finale', L: [
    { f: ['stade', 5], a: FACE('euclide'), q: 'euclide', t: 'Bienvenue à Alexandrie. Tu es le deuxième à venir me défier.' },
    { q: 'euclide', t: 'Hier, c’était un garçon masqué. Un maillot noir, le numéro 10 dans le dos.' },
    { c: [['Il a gagné ?', 'euclide', 'Neuf réponses justes sur neuf. Je n’avais jamais vu ça.'], ['C’était qui ?', 'euclide', 'Il n’a pas dit son nom. Mais il a eu neuf réponses justes sur neuf.']] },
    { a: { euclide: [-36, 0, { p: 'bras', r: .5 }] }, q: 'euclide', t: 'Il en restait une. Il a posé le ballon, et il est parti.' },
    { q: 'euclide', t: 'J’ai attendu toute la nuit. Et toi, tu resteras jusqu’au bout ?' }
  ] },
  b1: { ti: 'La copie du masque', so: 'Alexandrie, après la finale', L: [
    { f: ['stade', 5], a: { euclide: [-36, 0, { p: 'debout', r: .5, h: 'content' }], moi: [34, 4, { p: 'porte', coupe: 1, h: 'content' }] }, q: 'euclide', t: 'Tu es resté, toi. Cette coupe est à toi.' },
    { q: 'euclide', t: 'Le garçon masqué a oublié sa copie. Regarde la dernière ligne.' },
    { pap: 'copie', m: 1 },
    { q: 'euclide', t: 'Un seul mot à la place de la réponse. Garde-le. On ne sait jamais.' },
    { f: ['club'], l: 'n', allume: 1, a: { gege: [-30, 4, { p: 'joie2', r: .4, h: 'content' }], moi: [30, 6, { p: 'debout', r: -.4 }] }, q: 'gege', t: 'Un projecteur ! Ça faisait longtemps qu’on n’y voyait plus aussi clair.' },
    { a: { gege: [-30, 4, { p: 'debout', r: .5 }] }, c: [['Tu connais un garçon masqué ?', 'gege', '… Tu as faim ? J’ai fait des sandwichs.'], ['Un numéro 10, ça te dit quelque chose ?', 'gege', '… Il fait froid, non ? Je vais chercher ma veste.']] },
    { a: { gege: [-120, 4, { p: 'debout' }] }, n: 'Gégé a toujours réponse à tout. Ce soir, c’est la première fois qu’il ne répond pas.' }
  ] },
  a2: { ti: 'Le silence', so: 'Crotone, avant la finale', L: [
    { f: ['stade', 10], a: FACE('pythagore', 'silence'), q: 'pythagore', t: 'Chut ! Chez moi, mes élèves se taisent et ils écoutent.' },
    { a: { pythagore: [-36, 0, { p: 'bras', r: .5 }] }, q: 'pythagore', t: 'Hier, un joueur masqué est venu. Il n’a pas dit un mot. J’ai beaucoup aimé.' },
    { c: [['Il s’est arrêté avant la fin ?', 'pythagore', 'Juste avant la dernière question. Comment le sais-tu ?'], ['Il avait peur ?', 'pythagore', 'Non. La peur, je la reconnais. Lui, il était fatigué d’essayer.']] },
    { q: 'pythagore', t: 'Le pire, c’est qu’il savait. Sa main a commencé à écrire. Et puis elle s’est arrêtée.' },
    { a: { pythagore: [-36, 0, { p: 'hanches', r: .5 }] }, q: 'pythagore', t: 'Assez parlé. Montre-moi si la tienne va jusqu’au bout.' }
  ] },
  b2: { ti: 'Le crochet vide', so: 'Crotone, après la finale', L: [
    { f: ['stade', 10], a: { pythagore: [-36, 0, { p: 'bras', r: .5 }], moi: [34, 4, { p: 'porte', coupe: 2, h: 'content' }] }, q: 'pythagore', t: 'Battu avec mes propres nombres. C’est bien joué.' },
    { q: 'pythagore', t: 'Voici ce que le masque a laissé.' },
    { pap: 'copie', m: 2 },
    { q: 'pythagore', t: 'Tu veux savoir qui il est ? Va donc compter les crochets, dans ton vestiaire.' },
    { f: ['vestiaire'], a: { moi: [34, 6, { p: 'debout', r: -.5 }] }, n: 'Dans le vestiaire du club, chaque crochet porte un maillot. Sauf un.' },
    { a: { gege: [-34, 4, { p: 'hanches', r: .5 }] }, q: 'gege', t: 'Celui-là, on n’y touche pas.' },
    { c: [['Il est à qui ?', 'gege', 'À personne. C’est bien pour ça qu’il est vide.'], ['Pourquoi il est vide ?', 'gege', 'Parce que personne n’y accroche rien. Allez, file, il est tard.']] },
    { cam: [0, -96, 1.7], n: 'Le crochet est vide. Pourtant, il n’a pas un grain de poussière.' }
  ] },
  a3: { ti: 'Les gradins', so: 'Syracuse, avant la finale', L: [
    { f: ['stade', 15], a: FACE('archimede'), q: 'archimede', t: 'Attention ! Tu marches sur mes cercles.' },
    { q: 'archimede', t: 'Le garçon masqué, lui, il a fait le tour. Il est poli. Mais il regardait sans arrêt les gradins.' },
    { c: [['Il cherchait quelqu’un ?', 'archimede', 'Je crois, oui. Mais il n’y avait personne pour lui.'], ['Il avait des supporters ?', 'archimede', 'Aucun. Neuf réponses justes, et pas un applaudissement.']] },
    { a: { archimede: [-36, 0, { p: 'bras', r: .5 }] }, q: 'archimede', t: 'Avant la dernière question, il m’a demandé : « À quoi ça sert, de finir ? »' },
    { q: 'archimede', t: 'Moi, je trouve toujours une réponse. Pas cette fois. Tu m’aides à la chercher ?' }
  ] },
  b3: { ti: 'Trois applaudissements', so: 'Syracuse, après la finale', L: [
    { f: ['stade', 15], a: { archimede: [-36, 0, { p: 'joie2', r: .4, h: 'content' }], moi: [34, 4, { p: 'porte', coupe: 3, h: 'content' }] }, q: 'archimede', t: 'J’ai trouvé ! On finit pour voir ce qu’il y a après.' },
    { a: { archimede: [-36, 0, { p: 'debout', r: .5 }] }, q: 'archimede', t: 'Tiens, sa copie. Elle était pliée en quatre.' },
    { pap: 'copie', m: 3 },
    { a: { archimede: 0, moi: [20, 8, { p: 'debout', dos: 1 }], nox: [-44, 'gradin', { p: 'bras', e: .6, ombre: 1 }] }, cam: [-28, -40, 1.45], s: 'contre', n: 'Dans les gradins, quelqu’un applaudit. Trois fois. Un maillot noir, le numéro 10.' },
    { a: { nox: 0 }, cam: 0, n: 'Puis plus rien.' },
    { f: ['club'], l: 'n', allume: 3, a: { gege: [-30, 4, { p: 'hanches', r: .4 }], moi: [30, 6, { p: 'debout', r: -.4 }] }, q: 'gege', t: 'Il t’a applaudi ? Lui ? Il n’applaudit jamais personne.' },
    { c: [['Donc, tu le connais !', 'gege', 'Je n’ai pas dit ça. … Si, je l’ai dit. Oublie.'], ['Comment tu le sais ?', 'gege', 'Une intuition de gardien. Ne fais pas cette tête.']] },
    { a: { gege: [-30, 4, { p: 'debout', r: -.6 }] }, n: 'Gégé range vite une photo dans sa poche.' }
  ] },
  a4: { ti: 'Le décodeur', so: 'Tours, avant la finale', L: [
    { f: ['stade', 20], a: FACE('viete'), q: 'viete', t: 'Des mots écrits sur des copies ? Montre-moi. J’ai décodé les messages secrets du roi.' },
    { a: { viete: [-36, 0, { p: 'silence', r: .5 }] }, q: 'viete', t: 'Ce n’est pas un code. C’est un rendez-vous, découpé en six.' },
    { c: [['Un rendez-vous avec qui ?', 'viete', 'Avec celui qui ira au bout des six finales. Pour l’instant, il n’existe pas.'], ['C’est un piège ?', 'viete', 'Un piège attire. Celui-là fait tout pour que tu laisses tomber.']] },
    { a: { viete: [-36, 0, { p: 'bras', r: .5 }] }, q: 'viete', t: 'Chez moi aussi, il a répondu neuf fois juste. La dixième question était la plus facile.' },
    { q: 'viete', t: 'C’est ce qui m’inquiète. Ce n’est pas la difficulté qui l’arrête.' }
  ] },
  b4: { ti: 'Le visiteur', so: 'Tours, après la finale', L: [
    { f: ['stade', 20], a: { viete: [-36, 0, { p: 'hanches', r: .5 }], moi: [34, 4, { p: 'porte', coupe: 4, h: 'content' }] }, q: 'viete', t: 'Belle victoire. Et voici le mot de ta quatrième copie.' },
    { pap: 'copie', m: 4 },
    { q: 'viete', t: 'Il est tout petit. Mais enlève-le, et la phrase tombe.' },
    { f: ['club'], l: 'n', allume: 4, a: { gege: [-48, 4, { p: 'hanches', r: .5 }], moi: [-14, 8, { p: 'debout', r: .5 }] }, n: 'Un homme attend devant le club. Il regarde les projecteurs comme on regarde une facture.' },
    { a: { sel: [42, 2, { p: 'bras', r: -.5 }] }, q: 'sel', t: 'Encore une coupe. Vous avez de la chance, cette saison.' },
    { q: 'gege', t: 'Ce n’est pas de la chance. C’est du travail.' },
    { q: 'sel', t: 'Le travail ne change personne. Vous le savez très bien, Gégé.' },
    { c: [['Vous vous connaissez ?', 'gege', 'Dans le foot, tout le monde se connaît. Hein ? Voilà.'], ['Moi, ça m’a changé.', 'sel', 'Nous verrons cela à la sixième coupe.']] },
    { a: { sel: [130, 2, { p: 'debout' }] }, n: 'Il s’en va sans se retourner. Gégé, lui, n’a plus du tout envie de rire.' }
  ] },
  a5: { ti: 'La voix', so: 'Bagdad, avant la finale', L: [
    { f: ['stade', 25], a: FACE('khwarizmi'), q: 'khwarizmi', t: 'Dans ma bibliothèque, tous les livres ont une fin. Le garçon masqué, lui, n’en veut pas.' },
    { a: { khwarizmi: [-36, 0, { p: 'bras', r: .5 }] }, q: 'khwarizmi', t: 'Il avait presque isolé x. Il restait un geste. Un seul.' },
    { c: [['Pourquoi s’arrêter si près ?', 'khwarizmi', 'Quand on s’arrête avant la fin, on peut toujours dire qu’on aurait réussi.'], ['Il n’était pas assez fort ?', 'khwarizmi', 'Il est plus fort que toi. Pour l’instant.']] },
    { q: 'khwarizmi', t: 'Il n’est pas loin, je crois. Ne te retourne pas tout de suite.' },
    { a: { khwarizmi: [-58, 0, { p: 'debout', r: .5 }], moi: [-6, 8, { p: 'debout', r: .6 }], nox: [48, 0, { p: 'bras', r: -.5, ombre: 1 }] }, noir: 1, s: 'boum', q: 'nox', t: 'Laisse tomber. Tout le monde s’arrête un jour.' },
    { a: { nox: 0, moi: [20, 6, { p: 'poing', r: -.5 }] }, noir: 0, n: 'Sa voix te fait un drôle d’effet. Comme si tu l’avais déjà entendue.' }
  ] },
  b5: { ti: 'Un soir', so: 'Bagdad, après la finale', L: [
    { f: ['stade', 25], a: { khwarizmi: [-36, 0, { p: 'joie2', r: .4, h: 'content' }], moi: [34, 4, { p: 'porte', coupe: 5, h: 'content' }] }, q: 'khwarizmi', t: 'Un geste de plus, et c’était fini. Tu vois, ce n’était pas si loin.' },
    { pap: 'copie', m: 5 },
    { f: ['stade', 25], noir: 1, a: { khwarizmi: 0, moi: [-26, 6, { p: 'debout', r: .5 }], nox: [34, 0, { p: 'hanches', r: -.5 }] }, q: 'nox', t: 'Pourquoi tu continues ?' },
    { c: [['Parce qu’il en reste une.', 'nox', '… Il en reste toujours une.'], ['Pour mon club.', 'nox', 'Ton club éteindra, comme les autres.']] },
    { q: 'nox', t: 'Moi, mon club m’a oublié. Tu verras.' },
    { f: ['club'], noir: 0, l: 'n', allume: 5, a: { nox: 0, gege: [-30, 4, { p: 'debout', r: .5, h: 'triste' }], moi: [30, 6, { p: 'debout', r: -.5 }] }, q: 'gege', t: 'Il a dit ça ? Que je l’avais oublié ?' },
    { q: 'gege', t: 'Un soir, un gamin a posé son stylo, juste avant la dernière question. Il a dit : « À quoi bon ? » Et il est parti.' },
    { q: 'gege', t: 'Je n’ai pas su quoi lui répondre. Depuis, j’essuie son crochet tous les matins.' }
  ] },
  a6: { ti: 'La lunette', so: 'Londres, avant la finale', L: [
    { f: ['stade', 30], a: FACE('harriot'), q: 'harriot', t: 'Pleine lune. C’est le soir parfait pour une dernière finale.' },
    { a: { harriot: [-36, 0, { p: 'bras', r: .5 }] }, q: 'harriot', t: 'Ton garçon masqué a passé une heure devant ma lunette. Il ne regardait pas la Lune. Il regardait ton club.' },
    { q: 'harriot', t: 'Puis il m’a demandé : « Est-ce qu’il est plus fort que moi ? » Il parlait de toi.' },
    { c: [['Vous avez répondu quoi ?', 'harriot', 'Que je ne savais pas encore quel signe écrire entre vous deux. `<` ou `>` ?'], ['Il a peur de moi ?', 'harriot', 'De toi, non. De la dernière question, oui.']] },
    { a: { harriot: [-36, 0, { p: 'hanches', r: .5 }] }, q: 'harriot', t: 'Joue. Un signe, ça se prouve.' }
  ] },
  b6: { ti: 'Le sixième projecteur', so: 'Londres, après la finale', L: [
    { f: ['stade', 30], a: { harriot: [-36, 0, { p: 'hanches', r: .5, h: 'content' }], moi: [34, 4, { p: 'porte', coupe: 6, h: 'content' }] }, q: 'harriot', t: 'Six finales, et tu les as toutes finies. Voici le dernier mot.' },
    { pap: 'copie', m: 6 },
    { q: 'harriot', t: 'Ton signe, je l’écrirai quand tu l’auras vu, lui. File.' },
    { f: ['club'], l: 'n', allume: 6, a: { gege: [-30, 4, { p: 'joie', r: .3, h: 'content' }], moi: [30, 6, { p: 'joie2', r: -.3, h: 'content' }] }, s: 'hymne', q: 'gege', t: 'Six sur six ! Regarde-moi ça. On y voit comme en plein jour !' },
    { a: { gege: [-48, 4, { p: 'hanches', r: .5 }], moi: [-14, 8, { p: 'hanches', r: .5 }], sel: [42, 2, { p: 'debout', r: -.5 }] }, q: 'sel', t: 'Une saison ne prouve rien.' },
    { c: [['Vous aviez dit six coupes. Comptez.', 'sel', '… Gardez vos ampoules.'], ['Celui qui commence faible peut finir fort.', 'sel', '… Gardez vos ampoules.']] },
    { a: { sel: [130, 2, { p: 'debout' }] }, q: 'gege', t: 'Il n’a même pas dit au revoir. Le club est sauvé, petit. Grâce à toi.' },
    { a: { sel: 0, gege: 0, moi: [-8, 12, { p: 'debout', dos: 1 }], nox: [62, 'mat', { p: 'bras', e: .8, ombre: 1 }] }, cam: [44, -18, 1.4], s: 'boum', n: '« Je t’attends sous le sixième projecteur. » Tu te retournes. Il est là.' }
  ] },
  n: { ti: 'Le match de nuit', so: 'Le club du Quartier, minuit', L: [
    { f: ['club'], l: 6, a: { moi: [-32, 6, { p: 'debout', r: .5 }], nox: [32, 2, { p: 'bras', r: -.5 }] }, q: 'nox', t: 'Tu es venu.' },
    { q: 'nox', t: 'J’ai joué les six finales, moi aussi. Je n’en ai fini aucune.' },
    { a: { nox: [32, 2, { p: 'hanches', r: -.5 }] }, q: 'nox', t: 'Dix questions, sur tout ce que tu as appris. On va voir à laquelle tu t’arrêtes.' },
    { c: [['Je ne m’arrête pas.', 'nox', 'C’est exactement ce que je disais.'], ['Et toi, tu iras au bout ?', 'nox', '… Joue.']] },
    { a: { o1: [60, -6, { p: 'debout', r: -.5 }], o2: [82, 2, { p: 'bras', r: -.5 }] }, s: 'boum', n: 'Derrière lui, des ombres entrent sur le terrain.' },
    { a: { o1: 0, o2: 0, nox: 0, gege: [26, 4, { p: 'hanches', r: -.5 }] }, q: 'gege', t: 'Petit ! Il est très fort. Mais il a un défaut, un seul. Et tu le connais.' }
  ] },
  c: { ti: 'La dernière question', so: '', L: [
    { f: ['club'], l: 6, a: { nox: [0, 4, { p: 'debout', h: '' }], balle: [15, 8] }, cam: [0, -18, 1.25], n: 'Il reste une question. Nox a le ballon. Il le regarde longtemps.' },
    { q: 'nox', t: 'Voilà. C’est toujours ici que ça fait mal.' },
    { a: { nox: [0, 4, { p: 'debout', r: .6 }] }, q: 'nox', t: 'À quoi bon ?' },
    { a: { nox: [140, 0, { p: 'debout' }] }, cam: 0, n: 'Il laisse le ballon, et il s’en va. Les ombres disparaissent avec lui.' },
    { a: { nox: 0, gege: [-34, 4, { p: 'hanches', r: .5 }], moi: [30, 6, { p: 'debout', r: -.5 }] }, q: 'gege', t: 'Cette question, il ne l’a jamais finie. Je prends le but. Et je ne te ferai pas de cadeau !' },
    { c: [['Je la finis.', 'gege', 'Prends ton temps. Si tu rates, tu recommences.'], ['Et si je rate ?', 'gege', 'Tu recommences. C’est tout le secret, et il n’y en a pas d’autre.']] }
  ] },
  d: { ti: 'La place vide', so: 'Le club du Quartier, après le match', L: [
    { f: ['club'], l: 6, a: { moi: [-32, 6, { p: 'joie2', r: .3, h: 'content' }], nox: [44, 0, { p: 'debout', r: -.5 }] }, s: 'but', n: 'Tu l’as finie. Au bord du terrain, Nox n’est pas parti. Il a tout vu.' },
    { a: { moi: [-26, 6, { p: 'debout', r: .5 }], nox: [32, 2, { p: 'debout', r: -.5 }] }, q: 'nox', t: 'Tu as fini. … C’était comment ?' },
    { c: [['Dur. Et puis, d’un coup, c’était fait.', 'nox', '… C’est tout ?'], ['Viens essayer, tu verras.', 'nox', '… Pas ce soir.']] },
    { a: { nox: [140, 0, { p: 'debout' }] }, s: 'papier', n: 'Il s’enfuit. Un papier tombe de sa poche : une page arrachée à un cahier.' },
    { pap: 'page', m: 1 },
    { f: ['vestiaire'], a: { nox: 0, gege: [-34, 4, { p: 'debout', r: .5 }], moi: [34, 6, { p: 'debout', r: -.5 }] }, q: 'gege', t: 'Ce crochet, je le gardais pour lui. J’ai cru qu’il fallait le laisser vide.' },
    { q: 'gege', t: 'Mais un crochet vide, ça n’aide personne. Accroche ton maillot.' },
    { f: ['vestiaire', 1], s: 'tampon', q: 'gege', t: 'Voilà. Ici, tu as ta place. Même les jours où tu rates. Surtout ces jours-là.' },
    { c: [['Et Nox ?', 'gege', 'On ajoutera un crochet. Le jour où il poussera la porte.'], ['Il en manque, des pages.', 'gege', 'Cinq. Et je parie que tu vas les trouver.']] },
    { n: 'Le soir, tu relis la page. C’est bizarre : cette écriture te dit quelque chose.' }
  ], fin: 'Fin de la saison 1' }
};
/** l'ordre de l'histoire ; c se joue pendant le match de nuit */
const ORDRE = ['p', ...[1, 2, 3, 4, 5, 6].flatMap(n => ['a' + n, 'b' + n]), 'n', 'd'];

/* ---------- les règles ---------- */
const coupe = (E, n) => { const C = CHAPITRES[n - 1]; return !!(C && C.pret && E[C.fin] && E[C.fin].ok); };
const nbCoupes = E => [1, 2, 3, 4, 5, 6].filter(n => coupe(E, n)).length;
const sceneVue = (E, id) => !!E.hi[id];
/** cette scène a-t-elle déjà eu lieu dans la partie ? */
const sceneAtteinte = (E, id) => id === 'p' ? EPS1.some(n => ['f', 'm', 'd', 'l'].some(c => E.ep[n][c].ok)) || nbCoupes(E) > 0 : id === 'n' ? E.nox.j > 0 || !!E.hi.n : id === 'd' ? !!E.nox.ok : coupe(E, +id[1]) || (id[0] === 'a' && !!E.hi[id]);
/** les scènes qui attendent le joueur, dans l'ordre ; celle d'avant le match de nuit se lance avec le match */
const scenesDues = E => ORDRE.filter(id => id !== 'n' && !sceneVue(E, id) && sceneAtteinte(E, id));
/** le match de nuit s'ouvre avec les six coupes, quand on a vu le rendez-vous */
const nuitOuverte = E => nbCoupes(E) === 6 && sceneVue(E, 'b6');
const nuitAJouer = E => nuitOuverte(E) && !E.nox.ok;
/** les mots déjà trouvés : un par finale gagnée dont on a vu la fin */
const motsDe = E => MOTS.map((m, i) => sceneVue(E, 'b' + (i + 1)) ? m : '');
/** les projecteurs rallumés */
const litsDe = E => [1, 2, 3, 4, 5, 6].filter(n => sceneVue(E, 'b' + n));
const pagesDe = E => E.nox.ok && sceneVue(E, 'd') ? [1] : [];
/** le masque de Nox se fissure un peu plus à chaque erreur battue (6 fissures au maximum, et jamais assez pour voir dessous) */
const fissures = E => { const n = E.ebn || 0; return n >= 40 ? 6 : n >= 25 ? 5 : n >= 15 ? 4 : n >= 8 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0; };
const PALIERS_MASQUE = [1, 3, 8, 15, 25, 40];
/** ce qu'il faut faire pour connaître la suite */
function suiteHistoire(E) {
  if (scenesDues(E).length) return ''; if (!sceneVue(E, 'p')) return 'Elle commence après ta première victoire.'; if (nuitAJouer(E)) return 'Quelqu’un t’attend sous le sixième projecteur.';
  const n = [1, 2, 3, 4, 5, 6].find(k => !coupe(E, k)); if (n) return `La suite t’attend à la finale du chapitre ${n}.`; return E.nox.ok ? 'Il manque cinq pages au cahier. Elles arriveront avec les autres saisons.' : '';
}
/** note qu'une scène a été vue ; rend les trophées gagnés */
function noteScene(E, id, j = jourDe()) { const T = []; if (!E.hi[id]) E.hi[id] = j; trophees(E, T, j); return T; }

/* ---------- le match de nuit ---------- */
const NUIT = { c: 'nuit', nom: 'Le match de nuit', lieu: 'Le club du Quartier', stade: 32, tirs: 10, seuil: 8 }, PRIME_NUIT = 100;
/** dix questions, au moins une par chapitre, du Moyen vers le Difficile ; à la revanche, tout est plus dur */
function questionsNuit(E, r = tirage()) {
  const dur = !!E.nox.ok, un = (ch, c, deja) => choisit(E, r.mel(epsDe(ch).flatMap(n => Q[n + c])).filter(q => !deja.includes(q)), 1, r)[0], L = [];
  for (const ch of r.mel([1, 2, 3, 4, 5, 6])) L.push(un(ch, dur ? 'd' : 'm', L)); for (const ch of r.mel([2, 3, 4, 5, 6]).slice(0, 3)) L.push(un(ch, dur ? 'l' : 'd', L)); L.push(derniereQuestion(E, L.map(q => q.id), r)); return L;
}
/** la dernière question : difficile, jamais celle qu'on vient de rater */
const derniereQuestion = (E, deja, r = tirage()) => { const ch = r.de([2, 3, 4, 5, 6]); return choisit(E, r.mel(epsDe(ch).flatMap(n => Q[n + 'd'])).filter(q => !deja.includes(q.id)), 1, r)[0]; };
/** ce que dit Gégé quand la dernière question résiste */
const ENCORE = ['Raté ? Alors on recommence. C’est ici que les autres s’arrêtent.', 'Lis la correction, respire, et reprends le ballon. Je ne bouge pas.', 'Encore une. Tu n’as jamais été aussi près.', 'Prends une feuille, écris chaque étape. On a toute la nuit.'];
(window.LV = window.LV || []).push(10);
