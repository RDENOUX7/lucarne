# Lucarne

Le jeu de révision de maths de seconde où chaque question est un tir au but. Saison 1 : le chapitre 1 est jouable en entier.

## Le mettre en ligne avec GitHub Pages

1. Sur GitHub, crée un dépôt public vide nommé `lucarne`.
2. Dans ce dossier, lance :

   ```
   git init -b main
   git add .
   git commit -m "Lucarne, chapitre 1"
   git remote add origin https://github.com/TON-COMPTE/lucarne.git
   git push -u origin main
   ```

   Passe bien par `git push` : le site de GitHub refuse les fichiers de plus de 25 Mo, et les vidéos dépassent.
3. Sur la page du dépôt : Settings, Pages, « Deploy from a branch », branche `main`, dossier `/ (root)`, Save.
4. Une minute plus tard, le jeu est sur `https://TON-COMPTE.github.io/lucarne/`.

## L'installer sur le téléphone

Ouvre cette adresse sur le téléphone, puis ajoute-la à l'écran d'accueil (menu de Chrome sur Android, bouton de partage de Safari sur iPhone). Le jeu s'ouvre alors en plein écran, avec son icône. Une fois ouvert une première fois, il marche aussi sans connexion, sauf les vidéos.

La partie est gardée sur le téléphone. Pour changer d'appareil : onglet Coach, Sauvegarde, Copier, puis « Coller une partie » sur l'autre.

## Ajouter un chapitre plus tard

- `js/saison1.js` : les épisodes, les questions, les copies et leurs grilles.
- `js/sous-titres.js` : les sous-titres. `videos/` : les vidéos. `img/` : les affiches.
- `js/etat.js` : les règles (ce qui s'ouvre, les pourcentages, les trophées, les tenues).

Tout est dessiné et mis en musique par le code. Polices Jersey 10 et Jersey 15 : licence OFL, dans `fonts/LICENCE-Jersey.txt`.
