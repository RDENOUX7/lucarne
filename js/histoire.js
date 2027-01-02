/* LUCARNE : l'histoire (les textes et les règles ; les dessins et les écrans sont dans cinema.js).
   Chaque saison est une enquête complète : aucune ne raconte ce qui se passe dans une autre. */
'use strict';

/* ---------- les six mots laissés sur les copies, un par finale ---------- */
const MOTS = ['Je', 't’attends', 'sous', 'le', 'sixième', 'projecteur.'];
/** la première page du cahier déchiré ; les cinq autres arrivent avec les autres saisons */
const PAGES = { 1: { t: 'Page 1', p: ['Aujourd’hui, je me remets aux maths pour de vrai.', 'Première question : juste.', 'Deuxième question : juste !', 'Ce soir, je vais toutes les faire.', 'Même la dernière.'] } };

/* ---------- les scènes ----------
   f : le décor [nom, …] ; l : les projecteurs allumés (un nombre, ou 'n' : ceux que le joueur a rallumés) ; a : qui est là { nom: [x, y, options] }, 0 pour faire sortir ;
   q + t : quelqu'un parle (al : le nom affiché, quand on ne le connaît pas encore) ; n : le récit ; trace : le nouveau décor se dessine par-dessus l'ancien ; c : le joueur choisit sa réplique [[ce qu'il dit, qui répond, sa réponse], …] ; pap : un papier en gros plan ; s : un son ; w : on attend (ms) ; cam : [x, y, zoom] */
const QUI = { gege: ['Tonton Gégé', '#7a2f45'], nox: ['Nox', '#6a35a0'], sel: ['Le Sélectionneur', '#39414f'], euclide: ['Euclide', '#8a5a1c'], pythagore: ['Pythagore', '#6a35a0'], archimede: ['Archimède', '#14706f'], viete: ['François Viète', '#4a1f3c'], khwarizmi: ['Al-Khwarizmi', '#1a5f6c'], harriot: ['Thomas Harriot', '#25305c'], chasles: ['Michel Chasles', '#3a2f4a'], descartes: ['René Descartes', '#1f5f52'], moi: ['Toi', '#1f56b8'] };
/** les deux personnages face à face : le gardien à gauche, le joueur à droite */
const FACE = (k, p = 'hanches') => ({ [k]: [-36, 0, { p, r: .5 }], moi: [36, 4, { p: 'debout', r: -.5 }] });
const SCENES = {
  p: { ti: 'La lettre', so: 'Le club du Quartier, un soir', L: [
    { f: ['club'], l: 6, a: { gege: [-30, 4, { p: 'hanches', r: .5 }], moi: [30, 6, { p: 'debout', r: -.5 }] }, n: 'Ce soir-là, après l’entraînement, tu restes un peu au club avec Tonton Gégé.' },
    { q: 'gege', t: 'Tu vois nos six projecteurs ? Ils ont quarante ans, et ils éclairent encore très bien le terrain.' },
    { q: 'gege', t: 'Dans notre club, on accepte tout le monde. Même les joueurs qui ratent souvent, parce qu’ils peuvent progresser.' },
    { s: 'papier', n: 'Tout à coup, quelqu’un glisse une enveloppe sous la porte du club.' },
    { pap: 'lettre' },
    { f: ['club'], a: { gege: [-30, 4, { p: 'debout', r: .5, h: 'triste' }], moi: [30, 6, { p: 'debout', r: -.5 }] }, eteint: 1, n: 'Au même moment, les six projecteurs s’éteignent, l’un après l’autre.' },
    { q: 'gege', t: 'Le Sélectionneur, c’est lui qui décide qui a le droit de jouer. S’il le veut, notre club ferme pour toujours.' },
    { q: 'gege', t: 'Il nous demande six coupes en une seule saison. Aucun joueur n’a jamais réussi ça.' },
    { c: [['Je vais essayer.', 'gege', 'Merci, petit. Le Sélectionneur pense que personne n’osera essayer. Il se trompe.'], ['C’est impossible, non ?', 'gege', 'Personne n’a encore réussi. Mais ça ne veut pas dire que c’est impossible.']] },
    { a: { gege: [-30, 4, { p: 'poing', r: .5, h: 'content' }] }, q: 'gege', t: 'À chaque coupe gagnée, un projecteur se rallumera. La première finale se joue à Alexandrie.' },
    { a: { gege: 0, moi: [-24, 10, { p: 'debout', dos: 1 }], nox: [20, 'toit', { p: 'bras', e: .62, ombre: 1 }] }, cam: [4, -46, 1.5], s: 'boum', n: 'En partant, tu lèves les yeux. Un inconnu est debout sur le toit du club. Il a tout entendu.' },
    { a: { nox: 0 }, cam: 0, n: 'Tu clignes des yeux, et il a déjà disparu.' }
  ] },
  a1: { ti: 'Le deuxième joueur', so: 'Alexandrie, avant la finale', L: [
    { f: ['stade', 5], a: FACE('euclide'), q: 'euclide', t: 'Bienvenue à Alexandrie ! Tu es le deuxième joueur qui vient me défier cette semaine.' },
    { q: 'euclide', t: 'Le premier est venu hier. C’était un garçon masqué, avec un maillot noir et le numéro 10 dans le dos.' },
    { c: [['Il a gagné ?', 'euclide', 'Il a répondu juste aux neuf premières questions. Je n’avais jamais vu un joueur aussi fort.'], ['C’était qui ?', 'euclide', 'Il n’a pas voulu dire son nom. Mais il a répondu juste aux neuf premières questions.']] },
    { a: { euclide: [-36, 0, { p: 'bras', r: .5 }] }, q: 'euclide', t: 'Il ne restait plus que la dixième question. Il a posé le ballon par terre, et il est parti sans répondre.' },
    { q: 'euclide', t: 'Je l’ai attendu toute la nuit, mais il n’est pas revenu. Et toi, est-ce que tu iras jusqu’à la dernière question ?' }
  ] },
  b1: { ti: 'La copie oubliée', so: 'Alexandrie, après la finale', L: [
    { f: ['stade', 5], a: { euclide: [-36, 0, { p: 'debout', r: .5, h: 'content' }], moi: [34, 4, { p: 'porte', coupe: 1, h: 'content' }] }, q: 'euclide', t: 'Toi, tu es resté jusqu’au bout. Tu as bien mérité cette coupe.' },
    { q: 'euclide', t: 'Le garçon masqué a laissé sa copie ici. Regarde ce qu’il a écrit sur la dernière ligne.' },
    { pap: 'copie', m: 1 },
    { q: 'euclide', t: 'Il n’a pas répondu à la question. À la place, il a écrit un seul mot. Garde bien cette copie : elle te servira peut-être.' },
    { f: ['club'], l: 'n', allume: 1, a: { gege: [-30, 4, { p: 'joie2', r: .4, h: 'content' }], moi: [30, 6, { p: 'debout', r: -.4 }] }, q: 'gege', t: 'Un projecteur vient de se rallumer ! Le Sélectionneur a tenu sa promesse. Bravo, petit !' },
    { a: { gege: [-30, 4, { p: 'debout', r: .5 }] }, c: [['Tu connais un garçon masqué ?', 'gege', '… Euh. Tu as faim ? J’ai préparé des sandwichs.'], ['Tu connais un joueur avec le numéro 10 ?', 'gege', '… Euh. Il fait froid, non ? Je vais chercher ma veste.']] },
    { a: { gege: [-120, 4, { p: 'debout' }] }, n: 'D’habitude, Gégé répond à toutes tes questions. Ce soir, il a changé de sujet. C’est bizarre.' }
  ] },
  a2: { ti: 'Le silence', so: 'Crotone, avant la finale', L: [
    { f: ['stade', 10], a: FACE('pythagore', 'silence'), q: 'pythagore', t: 'Chut ! Dans mon école, les élèves se taisent et ils écoutent.' },
    { a: { pythagore: [-36, 0, { p: 'bras', r: .5 }] }, q: 'pythagore', t: 'Hier, un joueur masqué est venu me défier. Il n’a pas dit un seul mot. J’ai beaucoup aimé.' },
    { c: [['Il est parti avant la fin ?', 'pythagore', 'Oui, juste avant la dernière question. Comment as-tu deviné ?'], ['Il avait peur de perdre ?', 'pythagore', 'Non, il n’avait pas l’air d’avoir peur. Il avait l’air découragé.']] },
    { q: 'pythagore', t: 'Pourtant, il connaissait la dernière réponse. Il a commencé à l’écrire, puis il a posé son stylo et il est parti.' },
    { a: { pythagore: [-36, 0, { p: 'hanches', r: .5 }] }, q: 'pythagore', t: 'Maintenant, c’est ton tour. Montre-moi que toi, tu sais aller jusqu’au bout.' }
  ] },
  b2: { ti: 'Le crochet vide', so: 'Crotone, après la finale', L: [
    { f: ['stade', 10], a: { pythagore: [-36, 0, { p: 'bras', r: .5 }], moi: [34, 4, { p: 'porte', coupe: 2, h: 'content' }] }, q: 'pythagore', t: 'Tu m’as battu avec des nombres, et pourtant les nombres, c’est ma spécialité. Bien joué !' },
    { q: 'pythagore', t: 'Le joueur masqué a aussi laissé sa copie chez moi. Voici le mot qu’il a écrit à la fin.' },
    { pap: 'copie', m: 2 },
    { q: 'pythagore', t: 'Au dos de la feuille, il a dessiné un crochet de vestiaire, sans maillot. À ta place, j’irais voir dans ton club.' },
    { f: ['vestiaire'], a: { moi: [34, 6, { p: 'debout', r: -.5 }] }, n: 'Tu vas voir dans le vestiaire du club. Il y a un maillot sur chaque crochet, sauf sur un seul.' },
    { a: { gege: [-34, 4, { p: 'hanches', r: .5 }] }, q: 'gege', t: 'N’accroche rien à ce crochet, s’il te plaît. Il doit rester vide.' },
    { c: [['Il est à qui ?', 'gege', 'Euh… À personne. Allez, rentre chez toi, il est tard.'], ['Pourquoi il doit rester vide ?', 'gege', 'Parce que c’est comme ça. Allez, rentre chez toi, il est tard.']] },
    { cam: [0, -96, 1.7], n: 'Tu regardes le crochet de plus près. Il est très propre : quelqu’un le nettoie tous les jours.' }
  ] },
  a3: { ti: 'Les gradins', so: 'Syracuse, avant la finale', L: [
    { f: ['stade', 15], a: FACE('archimede'), q: 'archimede', t: 'Attention, tu marches sur les cercles que j’ai dessinés par terre !' },
    { q: 'archimede', t: 'Hier, le garçon masqué a fait attention à mes cercles. Mais il regardait sans arrêt les gradins.' },
    { c: [['Il cherchait quelqu’un ?', 'archimede', 'Je crois que oui. Mais personne n’était venu le voir jouer.'], ['Il avait des supporters ?', 'archimede', 'Aucun. Il a donné neuf bonnes réponses, et personne ne l’a applaudi.']] },
    { a: { archimede: [-36, 0, { p: 'bras', r: .5 }] }, q: 'archimede', t: 'Avant la dernière question, il m’a demandé : « À quoi ça sert de finir ? » Et il est parti.' },
    { q: 'archimede', t: 'D’habitude, j’ai réponse à tout. Cette fois, je n’ai pas su quoi lui dire. Joue contre moi, ça va m’aider à réfléchir.' }
  ] },
  b3: { ti: 'Trois applaudissements', so: 'Syracuse, après la finale', L: [
    { f: ['stade', 15], a: { archimede: [-36, 0, { p: 'joie2', r: .4, h: 'content' }], moi: [34, 4, { p: 'porte', coupe: 3, h: 'content' }] }, q: 'archimede', t: 'J’ai trouvé ! Quand on va jusqu’au bout, on découvre qu’on en était capable. Voilà à quoi ça sert de finir.' },
    { a: { archimede: [-36, 0, { p: 'debout', r: .5 }] }, q: 'archimede', t: 'Tiens, voici la copie du garçon masqué. Il l’avait pliée en quatre.' },
    { pap: 'copie', m: 3 },
    { a: { archimede: 0, moi: [20, 8, { p: 'debout', dos: 1 }], nox: [-44, 'gradin', { p: 'bras', e: .6, ombre: 1 }] }, cam: [-28, -40, 1.45], s: 'contre', n: 'Dans les gradins, quelqu’un t’applaudit trois fois. Il porte un maillot noir, avec le numéro 10.' },
    { a: { nox: 0 }, cam: 0, n: 'Tu veux lui parler, mais il est déjà parti.' },
    { f: ['club'], l: 'n', allume: 3, a: { gege: [-30, 4, { p: 'hanches', r: .4 }], moi: [30, 6, { p: 'debout', r: -.4 }] }, q: 'gege', t: 'Le garçon masqué t’a applaudi ? Ça m’étonne. D’habitude, il n’applaudit personne.' },
    { c: [['Donc, tu le connais !', 'gege', 'Non, non ! … Bon, d’accord, je l’ai déjà vu. Mais je ne veux pas en parler.'], ['Comment tu le sais ?', 'gege', 'Euh… Je dis ça au hasard. Ne me regarde pas comme ça.']] },
    { a: { gege: [-30, 4, { p: 'debout', r: -.6 }] }, n: 'Gégé cache vite une photo dans sa poche. Tu n’as pas le temps de voir qui est dessus.' }
  ] },
  a4: { ti: 'Le décodeur', so: 'Tours, avant la finale', L: [
    { f: ['stade', 20], a: FACE('viete'), q: 'viete', t: 'Tu as trouvé des mots sur des copies ? Montre-les-moi. J’ai l’habitude : je décode les messages secrets du roi.' },
    { a: { viete: [-36, 0, { p: 'silence', r: .5 }] }, q: 'viete', t: 'Ce n’est pas un code secret. Si on met les mots bout à bout, c’est une phrase. Il te donne un rendez-vous.' },
    { c: [['Où est le rendez-vous ?', 'viete', 'Je ne sais pas encore : il manque des mots. Il y en a un dans chaque ville où se joue une finale.'], ['C’est un piège ?', 'viete', 'Je ne crois pas. Il veut te rencontrer, mais seulement si tu gagnes les six finales.']] },
    { a: { viete: [-36, 0, { p: 'bras', r: .5 }] }, q: 'viete', t: 'Chez moi aussi, il a donné neuf bonnes réponses. Puis il est parti, alors que la dixième question était la plus facile.' },
    { q: 'viete', t: 'C’est ça qui m’inquiète. Il ne part pas parce que c’est trop dur. Il part pour une autre raison.' }
  ] },
  b4: { ti: 'Le visiteur', so: 'Tours, après la finale', L: [
    { f: ['stade', 20], a: { viete: [-36, 0, { p: 'hanches', r: .5 }], moi: [34, 4, { p: 'porte', coupe: 4, h: 'content' }] }, q: 'viete', t: 'Belle victoire ! Et voici le mot que le garçon masqué a écrit chez moi.' },
    { pap: 'copie', m: 4 },
    { q: 'viete', t: 'C’est un tout petit mot. Mais sans lui, la phrase ne voudrait rien dire.' },
    { f: ['club'], l: 'n', allume: 4, a: { gege: [-48, 4, { p: 'hanches', r: .5 }], moi: [-14, 8, { p: 'debout', r: .5 }] }, n: 'De retour au club, tu vois un homme en costume. Il regarde les projecteurs, et il n’a pas l’air content.' },
    { a: { sel: [42, 2, { p: 'bras', r: -.5 }] }, q: 'sel', t: 'Je suis le Sélectionneur. Alors, vous avez encore gagné une coupe ? Vous avez beaucoup de chance, cette saison.' },
    { q: 'gege', t: 'Ce n’est pas de la chance. Ce petit s’entraîne tous les jours.' },
    { q: 'sel', t: 'S’entraîner ne sert à rien. Un joueur faible reste faible. Vous le savez très bien, Gégé.' },
    { c: [['Vous vous connaissez, tous les deux ?', 'gege', 'Euh… Dans le foot, tout le monde se connaît. Parlons d’autre chose.'], ['Moi, j’ai progressé en m’entraînant.', 'sel', 'C’est ce que nous verrons. Vous n’avez pas encore les six coupes.']] },
    { a: { sel: [130, 2, { p: 'debout' }] }, n: 'Le Sélectionneur s’en va sans dire au revoir. Gégé a l’air inquiet.' }
  ] },
  a5: { ti: 'La voix', so: 'Bagdad, avant la finale', L: [
    { f: ['stade', 25], a: FACE('khwarizmi'), q: 'khwarizmi', t: 'Hier, le garçon masqué est venu chez moi. Je lui ai donné une équation très difficile.' },
    { a: { khwarizmi: [-36, 0, { p: 'bras', r: .5 }] }, q: 'khwarizmi', t: 'Il l’a presque résolue. Il ne restait qu’une seule étape pour trouver x. Et là, il est parti.' },
    { c: [['Pourquoi s’arrêter si près de la fin ?', 'khwarizmi', 'Celui qui va au bout peut se tromper. Celui qui s’arrête avant peut toujours se dire qu’il aurait réussi.'], ['Il n’était pas assez fort ?', 'khwarizmi', 'Au contraire : aujourd’hui, il est plus fort que toi. Mais toi, tu vas jusqu’au bout.']] },
    { q: 'khwarizmi', t: 'Je crois même qu’il est encore ici. Ne te retourne pas tout de suite : il est derrière toi.' },
    { a: { khwarizmi: [-58, 0, { p: 'debout', r: .5 }], moi: [-6, 8, { p: 'debout', r: .6 }], nox: [48, 0, { p: 'bras', r: -.5, ombre: 1 }] }, noir: 1, s: 'boum', q: 'nox', al: 'Le garçon masqué', t: 'Tu devrais abandonner. Un jour ou l’autre, tout le monde abandonne.' },
    { a: { nox: 0, moi: [20, 6, { p: 'poing', r: -.5 }] }, noir: 0, n: 'Il disparaît aussitôt. C’est bizarre : tu as l’impression de connaître cette voix.' }
  ] },
  b5: { ti: 'Un soir, au club', so: 'Bagdad, après la finale', L: [
    { f: ['stade', 25], a: { khwarizmi: [-36, 0, { p: 'joie2', r: .4, h: 'content' }], moi: [34, 4, { p: 'porte', coupe: 5, h: 'content' }] }, q: 'khwarizmi', t: 'Bravo ! Toi, tu as fait la dernière étape. Et voici le mot que le garçon masqué a laissé.' },
    { pap: 'copie', m: 5 },
    { f: ['stade', 25], noir: 1, a: { khwarizmi: 0, moi: [-26, 6, { p: 'debout', r: .5 }], nox: [34, 0, { p: 'hanches', r: -.5 }] }, q: 'nox', al: 'Le garçon masqué', t: 'Pourquoi est-ce que tu continues à jouer ?' },
    { al: 'Le garçon masqué', c: [['Parce qu’il reste une finale.', 'nox', 'Et après cette finale, il y en aura une autre. Ça ne s’arrête jamais.'], ['Pour sauver mon club.', 'nox', 'Ton club fermera quand même. Tu perds ton temps.']] },
    { q: 'nox', al: 'Le garçon masqué', t: 'Moi aussi, j’avais un club. Il m’a oublié. Un jour, le tien t’oubliera aussi.' },
    { f: ['club'], noir: 0, l: 'n', allume: 5, a: { nox: 0, gege: [-30, 4, { p: 'debout', r: .5, h: 'triste' }], moi: [30, 6, { p: 'debout', r: -.5 }] }, q: 'gege', t: 'Il t’a dit que son club l’avait oublié ? C’est faux. Je pense à lui tous les jours.' },
    { q: 'gege', t: 'Ce garçon jouait ici. Un soir, il faisait ses exercices de maths au club, et la dernière question était dure.' },
    { q: 'gege', t: 'Il a dit : « À quoi bon ? » Puis il est parti, et il n’est jamais revenu. Le crochet vide, c’était le sien.' }
  ] },
  a6: { ti: 'La lunette', so: 'Londres, avant la finale', L: [
    { f: ['stade', 30], a: FACE('harriot'), q: 'harriot', t: 'Ce soir, c’est la pleine lune. C’est une belle nuit pour jouer la dernière finale de la saison.' },
    { a: { harriot: [-36, 0, { p: 'bras', r: .5 }] }, q: 'harriot', t: 'Hier, le garçon masqué a utilisé ma lunette pendant une heure. Il ne regardait pas la Lune : il regardait ton club.' },
    { q: 'harriot', t: 'Ensuite, il m’a parlé de toi. Il m’a demandé : « Est-ce qu’il est plus fort que moi ? »' },
    { c: [['Qu’avez-vous répondu ?', 'harriot', 'J’ai répondu que je ne savais pas. Pour le savoir, il faut que vous jouiez l’un contre l’autre.'], ['Il a peur de moi ?', 'harriot', 'Il n’a pas peur de toi. Il a peur de la dernière question.']] },
    { a: { harriot: [-36, 0, { p: 'hanches', r: .5 }] }, q: 'harriot', t: 'Mais pour le rencontrer, il faut d’abord me battre, moi. Tu es prêt ?' }
  ] },
  b6: { ti: 'Le sixième projecteur', so: 'Londres, après la finale', L: [
    { f: ['stade', 30], a: { harriot: [-36, 0, { p: 'hanches', r: .5, h: 'content' }], moi: [34, 4, { p: 'porte', coupe: 6, h: 'content' }] }, q: 'harriot', t: 'Tu as joué six finales, et tu les as toutes terminées. Voici le dernier mot de la phrase.' },
    { pap: 'copie', m: 6 },
    { q: 'harriot', t: 'Maintenant, tu sais où le garçon masqué t’attend. Rentre vite à ton club !' },
    { f: ['club'], l: 'n', allume: 6, a: { gege: [-30, 4, { p: 'joie', r: .3, h: 'content' }], moi: [30, 6, { p: 'joie2', r: -.3, h: 'content' }] }, s: 'hymne', q: 'gege', t: 'Ça y est, les six projecteurs sont rallumés ! On y voit comme en plein jour !' },
    { a: { gege: [-48, 4, { p: 'hanches', r: .5 }], moi: [-14, 8, { p: 'hanches', r: .5 }], sel: [42, 2, { p: 'debout', r: -.5 }] }, q: 'sel', t: 'Vous avez eu de la chance pendant une saison. Ça ne prouve rien du tout.' },
    { c: [['Vous vouliez six coupes. Les voilà.', 'sel', '… Bon. J’avais promis, alors je tiens ma promesse : votre club reste ouvert.'], ['J’ai commencé faible, et j’ai fini fort.', 'sel', '… Bon. J’avais promis, alors je tiens ma promesse : votre club reste ouvert.']] },
    { a: { sel: [130, 2, { p: 'debout' }] }, q: 'gege', t: 'Il est parti sans dire au revoir, mais le club est sauvé ! Et c’est grâce à toi, petit.' },
    { a: { sel: 0, gege: 0, moi: [-8, 12, { p: 'debout', dos: 1 }], nox: [62, 'mat', { p: 'bras', e: .8, ombre: 1 }] }, cam: [44, -18, 1.4], s: 'boum', n: '« Je t’attends sous le sixième projecteur. » Tu te retournes. Le garçon masqué est là, sous le projecteur.' }
  ] },
  n: { ti: 'Le match de nuit', so: 'Le club du Quartier, minuit', L: [
    { f: ['club'], l: 6, a: { moi: [-32, 6, { p: 'debout', r: .5 }], nox: [32, 2, { p: 'bras', r: -.5 }] }, q: 'nox', t: 'Tu as compris mon message, et tu es venu. Je m’appelle Nox.' },
    { q: 'nox', t: 'J’ai joué les six finales, moi aussi. Mais à chaque fois, je suis parti avant la dernière question.' },
    { a: { nox: [32, 2, { p: 'hanches', r: -.5 }] }, q: 'nox', t: 'On va jouer dix questions, sur tout ce que tu as appris. Tu verras : toi aussi, tu vas abandonner.' },
    { c: [['Non, je n’abandonnerai pas.', 'nox', 'Avant, moi aussi, je disais ça.'], ['Et toi, tu iras jusqu’au bout ?', 'nox', '… Ça ne te regarde pas. Joue.']] },
    { a: { o1: [60, -6, { p: 'debout', r: -.5 }], o2: [82, 2, { p: 'bras', r: -.5 }] }, s: 'boum', n: 'Derrière lui, ses coéquipiers entrent sur le terrain. On dirait des ombres.' },
    { a: { o1: 0, o2: 0, nox: 0, gege: [26, 4, { p: 'hanches', r: -.5 }] }, q: 'gege', t: 'Il est très fort, petit. Mais il a un point faible : il abandonne toujours avant la dernière question. Pas toi.' }
  ] },
  c: { ti: 'La dernière question', so: '', L: [
    { f: ['club'], l: 6, a: { nox: [0, 4, { p: 'debout', h: '' }], balle: [15, 8] }, cam: [0, -18, 1.25], n: 'Il ne reste qu’une question, et c’est à Nox de jouer. Mais il ne bouge pas. Il regarde le ballon.' },
    { q: 'nox', t: 'C’est toujours pareil. J’arrive à la dernière question, et je n’ose plus répondre.' },
    { a: { nox: [0, 4, { p: 'debout', r: .6 }] }, q: 'nox', t: 'Et si je me trompe, devant tout le monde ? À quoi bon essayer ?' },
    { a: { nox: [140, 0, { p: 'debout' }] }, cam: 0, n: 'Il laisse le ballon par terre, et il s’en va. Les ombres partent avec lui.' },
    { a: { nox: 0, gege: [-34, 4, { p: 'hanches', r: .5 }], moi: [30, 6, { p: 'debout', r: -.5 }] }, q: 'gege', t: 'Alors c’est toi qui vas répondre à cette question. Je me mets dans le but, et je ne te ferai pas de cadeau !' },
    { c: [['D’accord, je vais la finir.', 'gege', 'Prends ton temps. Si tu te trompes, tu pourras recommencer.'], ['Et si je me trompe ?', 'gege', 'Tu recommences, autant de fois qu’il faut. C’est comme ça qu’on progresse.']] }
  ] },
  d: { ti: 'La place vide', so: 'Le club du Quartier, après le match', L: [
    { f: ['club'], l: 6, a: { moi: [-32, 6, { p: 'joie2', r: .3, h: 'content' }], nox: [44, 0, { p: 'debout', r: -.5 }] }, s: 'but', n: 'Tu as répondu à la dernière question ! Au bord du terrain, Nox t’a regardé jusqu’à la fin.' },
    { a: { moi: [-26, 6, { p: 'debout', r: .5 }], nox: [32, 2, { p: 'debout', r: -.5 }] }, q: 'nox', t: 'Tu es allé jusqu’au bout. … Qu’est-ce que ça fait ?' },
    { c: [['C’était dur, mais je suis fier de moi.', 'nox', '… Moi, je n’ai jamais ressenti ça.'], ['Essaie, et tu verras.', 'nox', '… Pas ce soir. Je ne suis pas prêt.']] },
    { a: { nox: [140, 0, { p: 'debout' }] }, s: 'papier', n: 'Nox s’enfuit. Une feuille tombe de sa poche : c’est une page arrachée à un cahier.' },
    { pap: 'page', m: 1 },
    { f: ['vestiaire'], a: { nox: 0, gege: [-34, 4, { p: 'debout', r: .5 }], moi: [34, 6, { p: 'debout', r: -.5 }] }, q: 'gege', t: 'Je gardais ce crochet pour Nox. Je voulais qu’il retrouve sa place, s’il revenait un jour.' },
    { q: 'gege', t: 'Mais toi, tu viens tous les jours, et tu n’as même pas de crochet. Prends celui-là, et accroche ton maillot.' },
    { f: ['vestiaire', 1], s: 'tampon', q: 'gege', t: 'Voilà, maintenant, c’est ta place. Elle reste à toi, même les jours où tu rates tout.' },
    { c: [['Et si Nox revient ?', 'gege', 'Ce jour-là, j’ajouterai un crochet pour lui, juste à côté du tien.'], ['Il manque des pages à ce cahier.', 'gege', 'Oui, il en manque cinq. Je suis sûr que tu vas les retrouver.']] },
    { n: 'Le soir, tu relis la page du cahier. C’est bizarre : tu as l’impression de connaître cette écriture.' }
  ], fin: 'Fin de la saison 1', fin2: 'Il manque cinq pages au cahier.' },

  /* ---- saison 2 : les lignes effacées. On peut commencer par elle : rien de la saison 1 n'y est raconté ---- */
  p2: { ti: 'Un terrain sans lignes', so: 'Chartres, un soir', L: [
    { f: ['stade', 37, 'nu'], a: { gege: [-34, 4, { p: 'hanches', r: .5 }], moi: [30, 6, { p: 'debout', r: -.5 }] }, n: 'Tu arrives à Chartres avec Tonton Gégé, ton entraîneur. Tu viens pour jouer un tournoi.' },
    { q: 'gege', t: 'Attends… Regarde la pelouse. Il manque quelque chose, non ?' },
    { a: { moi: [10, 12, { p: 'debout', dos: 1 }] }, s: 'boum', n: 'Il n’y a plus une seule ligne blanche ! Le rond central, les surfaces, les lignes de touche : tout a disparu.' },
    { a: { moi: [-4, 8, { p: 'debout', r: .5 }], gege: [-42, 4, { p: 'bras', r: .5 }], sel: [44, 2, { p: 'bras', r: -.5 }] }, q: 'sel', t: 'Je suis le Sélectionneur. C’est moi qui décide qui a le droit de jouer. Et sans les lignes, personne ne peut jouer.' },
    { q: 'sel', t: 'La nuit dernière, quelqu’un a effacé les lignes de quatre stades. Je sais déjà qui c’est. Regardez cette affiche.' },
    { pap: 'avis' },
    { c: [['Qui est Nox ?', 'sel', 'Un joueur qui cache son visage. Il est très fort, mais il quitte toujours le terrain avant la fin du match.'], ['Comment savez-vous que c’est lui ?', 'sel', 'Quelqu’un a vu un joueur masqué ici, à minuit. Pour moi, c’est suffisant.']] },
    { a: { sel: [130, 2, { p: 'debout' }] }, n: 'Le Sélectionneur s’en va coller son affiche partout dans la ville.' },
    { a: { gege: [-34, 4, { p: 'debout', r: .5 }], moi: [30, 6, { p: 'debout', r: -.5 }] }, q: 'gege', t: 'Ce n’est pas parce que Nox était là qu’il a effacé les lignes. Il faut découvrir ce qui s’est vraiment passé.' },
    { q: 'gege', t: 'Dans chaque ville, le gardien a gardé le plan de son terrain. Si tu le bats en finale, il t’aidera à retracer les lignes.' },
    { c: [['Toi, tu connais Nox ?', 'gege', 'Moi ? Euh… Il est tard, on devrait aller s’entraîner.'], ['D’accord, je mène l’enquête !', 'gege', 'Parfait ! Commence par apprendre les vecteurs : tu en auras besoin pour battre le gardien de Chartres.']] },
    { n: 'Ton enquête commence. Il y a quatre stades à sauver, et le premier est ici, à Chartres.' }
  ] },
  a7: { ti: 'Le collectionneur', so: 'Chartres, avant la finale', L: [
    { f: ['stade', 37, 'nu'], a: FACE('chasles'), q: 'chasles', t: 'Bienvenue à Chartres ! Je m’appelle Michel Chasles. Je suis mathématicien, et je collectionne les vieux papiers.' },
    { a: { chasles: [-36, 0, { p: 'bras', r: .5 }] }, q: 'chasles', t: 'Un jour, un homme m’a vendu des milliers de lettres écrites par des gens célèbres. Elles étaient toutes fausses !' },
    { q: 'chasles', t: 'Je l’avais cru sans vérifier. Depuis, avant de croire quelqu’un, je demande toujours une preuve.' },
    { c: [['On dit que Nox a effacé les lignes.', 'chasles', 'On le dit, oui. Mais est-ce que quelqu’un l’a vu le faire ? Non. On a seulement vu passer un joueur masqué.'], ['Vous croyez que Nox est coupable ?', 'chasles', 'Je n’en sais rien. Personne ne l’a vu effacer les lignes. Il faut trouver une preuve.']] },
    { a: { chasles: [-36, 0, { p: 'hanches', r: .5 }] }, q: 'chasles', t: 'J’ai le vrai plan de ce terrain dans ma collection. Gagne la finale, et on retracera les lignes ensemble.' }
  ] },
  b7: { ti: 'La ligne en trop', so: 'Chartres, après la finale', L: [
    { f: ['stade', 37, 'nu'], a: { chasles: [-36, 0, { p: 'joie2', r: .4, h: 'content' }], moi: [34, 4, { p: 'porte', coupe: 7, h: 'content' }] }, q: 'chasles', t: 'Bravo, tu as gagné ! Comme promis, voici le plan de mon terrain.' },
    { pap: 'plan' },
    { f: ['stade', 37], trace: 1, a: { chasles: [-36, 0, { p: 'debout', r: .5, h: 'content' }], moi: [34, 4, { p: 'porte', coupe: 7, h: 'content' }] }, s: 'ouvre', n: 'Vous retracez les lignes toute la soirée. Le terrain est enfin comme avant !' },
    { f: ['stade', 37, 'trop'], trace: 1, a: { chasles: [-40, 2, { p: 'debout', r: .5 }], moi: [-10, 10, { p: 'debout', dos: 1 }] }, s: 'boum', n: 'Soudain, une autre ligne apparaît toute seule dans l’herbe. Elle traverse tout le terrain, et elle sort du stade.' },
    { a: { moi: [30, 6, { p: 'debout', r: -.5 }] }, q: 'chasles', t: 'C’est étrange : cette ligne n’est pas sur mon plan. Elle est toute droite. On dirait qu’elle montre une direction.' },
    { c: [['Où est-ce qu’elle va ?', 'chasles', 'Avec une seule ligne, on ne peut pas le savoir. Trouve une deuxième ligne : l’endroit est là où les deux se croisent.'], ['C’est Nox qui l’a tracée ?', 'chasles', 'Peut-être. Mais on n’a pas de preuve. Note cette ligne dans ton carnet, et continue ton enquête.']] },
    { pap: 'carnet', m: 1 },
    { f: ['stade', 37, 'trop'], noir: 1, a: { chasles: 0, moi: [16, 8, { p: 'debout', dos: 1 }], nox: [-44, 'gradin', { p: 'bras', e: .6, ombre: 1 }] }, cam: [-28, -40, 1.45], s: 'boum', q: 'nox', t: 'Ne suis pas cette ligne. Tu n’aimerais pas ce qu’il y a au bout.' },
    { a: { nox: 0 }, cam: 0, noir: 0, n: 'C’était Nox ! Tu cours vers lui, mais il a déjà disparu. Maintenant, tu en es sûr : il sait quelque chose.' }
  ] },
  a8: { ti: 'L’homme qui doute', so: 'La Haye, avant la finale', L: [
    { f: ['stade', 42, 'nu'], a: FACE('descartes'), q: 'descartes', t: 'Bienvenue à La Haye, en Touraine. Je m’appelle René Descartes, et je suis né ici. J’ai une habitude : je doute de tout.' },
    { a: { descartes: [-36, 0, { p: 'bras', r: .5 }] }, q: 'descartes', t: 'Ici aussi, les lignes ont été effacées. Tout le monde accuse Nox. Moi, je crois seulement ce qui est prouvé.' },
    { a: { descartes: [-44, 0, { p: 'hanches', r: .5 }], moi: [0, 8, { p: 'debout', r: .5 }], sel: [44, 2, { p: 'bras', r: -.5 }] }, q: 'sel', t: 'Une preuve ? J’en ai une ! La caméra du stade a filmé Nox, cette nuit-là. Regardez cette image.' },
    { pap: 'camera', m: 1 },
    { q: 'sel', t: 'Il est à genoux sur la pelouse, et il frotte une ligne. Pour moi, c’est prouvé : il a effacé toutes les lignes !' },
    { c: [['Une image, ça suffit ?', 'descartes', 'Non. Une image peut nous tromper. Il faut regarder chaque détail, et se demander ce qu’il prouve vraiment.'], ['C’est vrai, il a l’air coupable.', 'descartes', 'Avoir l’air coupable, ce n’est pas être coupable. Il faut regarder chaque détail de cette image.']] },
    { a: { sel: [130, 2, { p: 'debout' }], moi: [36, 4, { p: 'debout', r: -.5 }] }, q: 'descartes', t: 'Bats-moi en finale, et nous étudierons cette image ensemble. Nous saurons ce qu’elle prouve, et ce qu’elle ne prouve pas.' }
  ] },
  b8: { ti: 'Ce que la caméra a vu', so: 'La Haye, après la finale', L: [
    { f: ['stade', 42, 'nu'], a: { descartes: [-36, 0, { p: 'joie2', r: .4, h: 'content' }], moi: [34, 4, { p: 'porte', coupe: 8, h: 'content' }] }, q: 'descartes', t: 'Bravo ! Tu ne réponds jamais au hasard : tu prouves tout. Maintenant, regardons bien cette image.' },
    { pap: 'camera', m: 2 },
    { a: { descartes: [-36, 0, { p: 'bras', r: .5 }], moi: [34, 4, { p: 'debout', r: -.5 }] }, q: 'descartes', t: 'Regarde l’heure : minuit douze. Et regarde la pelouse, derrière Nox : les lignes du terrain sont déjà effacées !' },
    { c: [['Donc ce n’est pas lui ?', 'descartes', 'Quand Nox est arrivé, c’était déjà fait. Quelqu’un d’autre est passé avant lui. Voilà ce que l’image prouve.'], ['Alors, qu’est-ce qu’il frotte ?', 'descartes', 'Une ligne qui n’est pas sur le plan du terrain. Les vraies lignes, quelqu’un d’autre les a effacées avant lui.']] },
    { f: ['stade', 42], trace: 1, a: { descartes: [-36, 0, { p: 'debout', r: .5, h: 'content' }], moi: [34, 4, { p: 'porte', coupe: 8, h: 'content' }] }, s: 'ouvre', n: 'Descartes te donne le plan de son terrain. Vous retracez les lignes, carreau par carreau. Le deuxième stade est sauvé !' },
    { f: ['stade', 42, 'trop'], trace: 1, a: { descartes: [-40, 2, { p: 'debout', r: .5 }], moi: [-10, 10, { p: 'debout', dos: 1 }] }, s: 'boum', n: 'Soudain, une ligne de plus apparaît dans l’herbe. C’est celle que Nox voulait effacer.' },
    { a: { moi: [30, 6, { p: 'debout', r: -.5 }] }, q: 'descartes', t: 'Comparons-la avec celle de Chartres. Là-bas, la ligne suivait le vecteur ⟨5¦−6⟩. Ici, elle suit ⟨10¦−12⟩.' },
    { c: [['Je calcule le déterminant !', 'descartes', 'Oui : `5 × (−12) − (−6) × 10 = 0`. Les deux lignes ont la même direction. Elles sont parallèles.'], ['C’est la même direction.', 'descartes', 'Exact, et le calcul le prouve : `5 × (−12) − (−6) × 10 = 0`. Les deux lignes sont parallèles.']] },
    { pap: 'carnet', m: 2 },
    { q: 'descartes', t: 'Deux lignes parallèles ne se croisent jamais. Il nous en faut une troisième, qui va dans une autre direction.' },
    { f: ['stade', 42, 'trop'], noir: 1, a: { descartes: 0, moi: [16, 8, { p: 'debout', dos: 1 }], nox: [-44, 'gradin', { p: 'bras', e: .6, ombre: 1 }] }, cam: [-28, -40, 1.45], s: 'boum', q: 'nox', t: 'Tu as regardé l’image jusqu’au bout. Personne n’avait jamais fait ça pour moi.' },
    { c: [['Pourquoi tu effaces cette ligne ?', 'nox', 'Parce qu’elle mène à un endroit où plus personne ne doit aller. Arrête de la suivre, s’il te plaît.'], ['Aide-moi à trouver le coupable !', 'nox', 'Non. Si tu le cherches, tu suivras les lignes. Et je ne veux pas que tu ailles là-bas.']] },
    { a: { nox: 0 }, cam: 0, noir: 0, n: 'Nox est parti. Tu sais maintenant qu’il est innocent. Mais il te cache encore quelque chose…' }
  ] }
};
/** l'ordre de l'histoire ; c se joue pendant le match de nuit */
const ORDRE = ['p', ...[1, 2, 3, 4, 5, 6].flatMap(n => ['a' + n, 'b' + n]), 'n', 'd'];
/** la saison 2 a sa propre enquête ; elle grandit avec les chapitres */
const ORDRE2 = ['p2', 'a7', 'b7', 'a8', 'b8'], TOUTES = [...ORDRE, ...ORDRE2];
/** le chapitre d'une scène (0 : aucun), et sa saison */
const chScene = id => /^[ab]\d+$/.test(id) ? +id.slice(1) : 0, saisonScene = id => ORDRE2.includes(id) ? 2 : 1;
/** la scène qui ouvre une saison, et le titre de son histoire */
const OUVRE = { 1: 'p', 2: 'p2' }, TITRE_S = { 1: 'Saison 1 : la place vide', 2: 'Saison 2 : les lignes effacées' };

/* ---------- les règles ---------- */
const coupe = (E, n) => { const C = CHAPITRES[n - 1]; return !!(C && C.pret && E[C.fin] && E[C.fin].ok); };
const nbCoupes = E => [1, 2, 3, 4, 5, 6].filter(n => coupe(E, n)).length;
const sceneVue = (E, id) => !!E.hi[id];
/** dans l'enquête, une ville raconte ce qu'on a trouvé dans la précédente : on attend d'avoir vu la fin de celle-ci */
const sceneSuit = (E, id) => { const n = chScene(id); return n < 8 || sceneVue(E, 'b' + (n - 1)); };
/** cette scène a-t-elle déjà eu lieu dans la partie ? */
const sceneAtteinte = (E, id) => id === 'p2' ? EPS.some(n => n >= 27 && ['f', 'm', 'd', 'l'].some(c => E.ep[n][c].ok)) || coupe(E, 7) : id === 'p' ? EPS1.some(n => ['f', 'm', 'd', 'l'].some(c => E.ep[n][c].ok)) || nbCoupes(E) > 0 : id === 'n' ? E.nox.j > 0 || !!E.hi.n : id === 'd' ? !!E.nox.ok : !sceneSuit(E, id) ? false : coupe(E, chScene(id)) || (id[0] === 'a' && !!E.hi[id]);
/** les scènes qui attendent le joueur, dans l'ordre ; celle d'avant le match de nuit se lance avec le match */
const scenesDues = (E, L = TOUTES) => L.filter(id => id !== 'n' && !sceneVue(E, id) && sceneAtteinte(E, id));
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
  if (scenesDues(E, ORDRE).length) return ''; if (!sceneVue(E, 'p')) return 'Elle commence après ta première victoire en saison 1.'; if (nuitAJouer(E)) return 'Le garçon masqué t’attend sous le sixième projecteur.';
  const n = [1, 2, 3, 4, 5, 6].find(k => !coupe(E, k)); if (n) return `La suite t’attend à la finale du chapitre ${n} de la saison 1.`; return E.nox.ok ? 'Il manque cinq pages au cahier. Il y en a une à trouver dans chaque saison.' : '';
}
/** la même chose, pour la saison 2 */
function suiteEnquete(E) {
  if (scenesDues(E, ORDRE2).length) return ''; if (!sceneVue(E, 'p2')) return 'Elle commence après ta première victoire en saison 2.'; if (!coupe(E, 7)) return 'La suite t’attend à la finale de Chartres.'; if (!coupe(E, 8)) return 'La suite t’attend à la finale de La Haye.'; return 'La suite arrive avec le chapitre 3 de la saison 2.';
}
/** les indices trouvés pendant l'enquête */
const INDICES = [['p2', 'Les lignes ont disparu', 'En une nuit, les lignes de quatre terrains ont été effacées.'], ['p2', 'Un seul témoin', 'Quelqu’un a vu un joueur masqué à minuit. Personne ne l’a vu effacer les lignes.'], ['b7', 'Une ligne en trop', 'À Chartres, une ligne qui n’est pas sur le plan traverse tout le terrain. Elle montre une direction.'], ['b7', 'Nox sait quelque chose', 'Il ne veut pas que tu suives cette ligne.'], ['b8', 'L’image de la caméra', 'À minuit douze, les lignes étaient déjà effacées. Nox est innocent : quelqu’un est passé avant lui.'], ['b8', 'Deux lignes parallèles', 'Les lignes de Chartres et de La Haye ont la même direction. Elles ne se croisent jamais.']];
const indicesDe = E => INDICES.filter(x => sceneVue(E, x[0]));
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
const ENCORE = ['Ce n’est pas grave, on recommence. Nox, lui, s’arrête toujours ici. Pas toi.', 'Lis bien la correction, puis reprends le ballon. Je t’attends dans le but.', 'Essaie encore une fois. Tu es tout près de la réponse.', 'Prends une feuille, et écris chaque étape. On a toute la nuit.'];
(window.LV = window.LV || []).push(12);
