# Lucarne

Le jeu de révision de maths de seconde où chaque question est une action de match : un but, une passe, un arrêt, un tacle. Saison 1 : les chapitres 1 (arithmétique), 2 (nombres réels et intervalles), 3 (puissances, racines et fractions), 4 (calcul littéral), 5 (équations) et 6 (inégalités et signes) sont jouables en entier. Saison 2 (géométrie) : les chapitres 1 (vecteurs) et 2 (coordonnées) sont jouables en entier. On y trace ses passes au doigt, on place ses joueurs sur une carte, et on vérifie les décisions de l'arbitre dans la salle VAR. Une carte du monde permet de choisir directement sa saison et son chapitre.

La bonne réponse décide toujours de l'action. Il y a plus de quarante actions différentes, un vrai score, des coéquipiers à recruter, des célébrations à collectionner, et une finale à la fin de chaque chapitre. Les six coupes réunies, c’est la parade des champions.

Chaque jour, une flamme grandit quand on joue, et un défi de cinq questions fait revenir les anciennes erreurs. Tonton Gégé, l'entraîneur, explique le jeu et dit comment gagner chaque objet.

Les joueurs et les clubs cités existent, les matchs sont imaginaires. Tout est dessiné en pixels : pas de logo, pas de photo, pas de statistique.

## L'installer sur le téléphone

L'adresse du jeu est affichée sur GitHub dans Settings, Pages. Ouvre-la sur le téléphone, puis ajoute-la à l'écran d'accueil (menu de Chrome sur Android, bouton de partage de Safari sur iPhone). Le jeu s'ouvre alors en plein écran, avec son icône. Une fois ouvert une première fois, il marche aussi sans connexion, sauf les vidéos. Il prend moins de 5 Mo sur le téléphone : les vidéos sont lues en ligne, elles n'y restent pas.

La partie est gardée sur le téléphone. Pour changer d'appareil : onglet Coach, Sauvegarde, Copier, puis « Coller une partie » sur l'autre.

## Les mises à jour

Ce qui est envoyé sur la branche `main` arrive en ligne en quelques minutes. Sur le téléphone, il n'y a rien à faire : à la prochaine ouverture avec internet, le jeu prend la nouvelle version et garde la partie.

- Ne change ni le nom du dépôt ni celui du compte : la partie est attachée à l'adresse du site.
- Avant de modifier les fichiers depuis un ordinateur, lance `git pull`.
- Passe par `git push` : le site de GitHub refuse les fichiers de plus de 25 Mo, et les vidéos dépassent.
- À chaque nouvelle version, le numéro de version change partout en même temps : `V` et la liste des fichiers dans `sw.js`, `INDEX_V` et les `?v=` dans `index.html`, `--version` et la police `signes` dans `style.css`, `VERSION` dans `js/depart.js`, et la dernière ligne de chaque autre script. Sans ça, un téléphone déjà installé garde l'ancienne version.

## Où se trouve quoi

- `js/saison1.js` : la liste des chapitres et des épisodes, les questions du chapitre 1. `js/chapitre2.js` à `js/chapitre6.js` : celles des chapitres 2 à 6, avec les copies, les fiches et les repères des vidéos. `js/chapitre7.js` et `js/chapitre7b.js` : le chapitre 1 de la saison 2 ; `js/chapitre8.js` et `js/chapitre8b.js` : son chapitre 2. `js/meneur.js` : le terrain vu du dessus et les flèches tracées au doigt, les joueurs qu'on place. `js/var.js` : la salle VAR. `js/monde.js` : la carte du monde. `js/beauce.js`, `js/chartres.js` et `js/touraine.js` : les décors de la saison 2. `js/dessins.js` : les petits dessins de maths.
- `js/bonus.js` : les épisodes bonus et leur match amical.
- `js/sous-titres.js` : les sous-titres. `videos/` : les vidéos. `img/` : les affiches.
- `js/etat.js` : les règles (ce qui s'ouvre, les pourcentages, les trophées, les pièces). `js/jour.js` : la flamme, les anciennes erreurs, le défi du jour et le match du dimanche. `js/histoire.js` : les scènes de l'histoire et les règles du match de nuit. `js/objets.js` : la collection du vestiaire. `js/equipes.js` : les coéquipiers et les équipes adverses.
- `js/actions.js` : les actions de match. `js/fetes.js` : les célébrations. `js/finale.js` : le couloir, la remise de la coupe, la une du journal.
- `js/pixel.js`, `js/joueurs.js`, `js/stades.js`, `js/decor.js`, `js/scene.js`, `js/terrain.js` : tout ce qui est dessiné.
- `js/jeu.js`, `js/match.js`, `js/coach.js`, `js/gege.js`, `js/cinema.js`, `js/depart.js` : les écrans.

Tout est dessiné et mis en musique par le code. Polices Jersey 10 et Jersey 15 : licence OFL, dans `fonts/LICENCE-Jersey.txt`.

## Licence

**Tous droits réservés.** Ce projet n'est pas libre de droits. Tu peux jouer sur le site officiel, mais il est interdit de copier, de modifier, de redistribuer, de vendre ou de réutiliser le code, les questions, les dessins, les sons et les vidéos sans accord écrit. Le texte complet est dans [`LICENSE`](LICENSE).
