# Résumé du projet Sudoku (pour reprendre dans une nouvelle conversation)

## Contexte
- Jeu de Sudoku en JavaScript pur (HTML, CSS, JS), sans framework ni dépendance npm.
- Dossier sur le PC de l'utilisateur : `C:\VS Code Workspace\Sudoku`
- Utilisateur sous Windows, travaille dans VS Code, parle français.
- Le jeu doit aussi être jouable sur téléphone (interface tactile : grille cliquable + pavé numérique).

## Structure des fichiers
```
Sudoku/
├── index.html                 Page principale (grille, pavé, dialogues, scripts)
├── css/style.css              Mise en forme (grille, dialogues, responsive)
├── js/sudoku.js               Logique pure : génération, unicité de la solution, conflits
├── js/main.js                 Interface : grille, clavier, chrono, fin de partie, classement
├── js/firebase-config.js      Configuration Firebase (identifiants publics)
├── js/scores.js               Accès Firestore : enregistrer un score, lire le top 5
├── test/sudoku.test.js        Tests unitaires (node:test) sur la logique
├── package.json               Script "npm test" (node --test) et "npm start"
├── README.md                  Documentation à jour (lancement, Firebase, installation)
├── manifest.json              Description de l'application installable (PWA)
├── sw.js                      Service worker minimal (requis pour l'installation)
├── icons/                     Icônes de l'application (SVG, PNG 192, 512, 180)
├── .gitignore                 node_modules/, .DS_Store, Thumbs.db, .vscode/, *.log
└── .git/                      Dépôt Git
```

## Fonctionnalités actuelles
- Trois niveaux : facile (40 indices), moyen (32), difficile (26). Chaque grille a une solution unique (vérifiée).
- Saisie au pavé numérique ou au clavier (chiffres, Retour arrière/Suppr/0, flèches).
- Bouton « Vérifier » : signale les erreurs. Les doublons apparaissent en rouge en continu.
- Chronomètre. Fin de partie : fenêtre « Bravo ! » avec saisie du pseudo.
- Le pseudo est mémorisé dans `localStorage` (clé `sudoku-pseudo`).
- Bouton « Meilleurs scores » : affiche les 5 meilleurs temps de chaque niveau.
- Installable sur téléphone (PWA) : manifest, icônes et service worker minimal. Android : menu ⋮ > Installer l'application. iPhone : Partager > Sur l'écran d'accueil.
- Mode test : ouvrir la page avec `?test` (ex. `http://127.0.0.1:5500/index.html?test`) lance une grille presque remplie, avec 2 cases à compléter.

## Classement partagé (Firebase)
- Projet Firebase : identifiant **`sudoku-5a147`** (nom affiché : « Sudoku »). Le code utilise l'identifiant, pas le nom affiché.
- Base : **Firestore** (mode production), collection **`scores`**.
- Document : `{ pseudo, niveau, temps (secondes), date (serverTimestamp) }`.
- SDK chargé par CDN (Firebase 10.12.2, versions compat) dans `index.html`.
- Le score est envoyé à la fin d'une partie, uniquement si la grille est complète et correcte.
- Lecture : `where('niveau', '==', niveau).orderBy('temps', 'asc').limit(3)`. Cette requête exige un **index composite**.

### Règles Firestore à publier (onglet Règles)
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /scores/{id} {
      allow read: if true;
      allow create: if request.resource.data.keys().hasOnly(['pseudo', 'niveau', 'temps', 'date'])
        && request.resource.data.pseudo is string
        && request.resource.data.pseudo.size() >= 1
        && request.resource.data.pseudo.size() <= 20
        && request.resource.data.niveau in ['facile', 'moyen', 'difficile']
        && request.resource.data.temps is int
        && request.resource.data.temps > 0
        && request.resource.data.date == request.time;
      allow update, delete: if false;
    }
  }
}
```

## État actuel (à la date du résumé)
- L'enregistrement d'un score **fonctionne** : l'utilisateur a vu l'erreur d'**index** en ouvrant les meilleurs scores, ce qui prouve que l'écriture est passée.
- L'erreur « The query requires an index » vient de la **lecture** du classement. Il faut créer l'index via le lien fourni par la console (Firestore > Index), puis attendre qu'il soit **Activé**.
- L'index Firestore est **créé** (confirmé par l'utilisateur). Reste à vérifier que le classement s'affiche correctement après rechargement.
- Des scores de test ont été enregistrés. Ils doivent être supprimés avant de partager le jeu : Firestore > Données > collection `scores` > trois points > **Supprimer la collection**. Les règles interdisent la suppression depuis le site, mais la console Firebase la permet.

## Git
- Le dépôt local a été initialisé par l'utilisateur dans `C:\VS Code Workspace\Sudoku`.
- Remote configuré : `https://github.com/bugl1976/Sudoku.git`, branche `main`.
- Les commits ont été faits sur le PC et **poussés sur GitHub** (confirmé par l'utilisateur).
- Commandes utiles : `git add .`, `git commit -m "..."`, `git push -u origin main` (le `-u` une seule fois).

## Installation sur téléphone
- Exige une adresse HTTPS : GitHub Pages (`https://bugl1976.github.io/Sudoku/`), pas Live Server.
- Le service worker ne fait aucun cache : le jeu et le classement demandent toujours internet.
- Problème rencontré : « Impossible d'installer cette appli » sur Chrome Android. Cause : le service worker manquait. Corrigé en ajoutant `sw.js`. Il faut pousser sur GitHub, puis réessayer avec l'adresse HTTPS.
- Le test sur téléphone n'a pas encore été confirmé à la date de ce résumé.

## Lancer et tester
- Lancer : clic droit sur `index.html` > **Open with Live Server** (extension Live Server dans VS Code). Pas de commande à taper.
- Tests unitaires : `npm test` (Node.js requis, `npm.cmd test` si PowerShell bloque `npm`). Résultat attendu : 5 tests réussis.
- Déploiement possible : GitHub Pages sur le dépôt `bugl1976/Sudoku` (Settings > Pages > branche `main`, dossier racine).

## Points d'attention
- Les identifiants Firebase sont publics par conception. La sécurité repose sur les règles Firestore.
- Un joueur averti peut envoyer un faux score depuis la console du navigateur. Acceptable pour un jeu entre amis.
- Le mode `?test` peut être retiré ultérieurement si besoin.
- Le design s'est fait sans test sur téléphone réel. Les boutons du pavé peuvent être petits sur petit écran.

## Prochaines étapes suggérées
1. Recharger le jeu et tester « Meilleurs scores » avec l'index créé.
2. Supprimer les scores de test dans la collection `scores`.
3. Pour les prochaines modifications : `git add .`, `git commit`, `git push`.
4. Installer l'application sur téléphone depuis l'adresse GitHub Pages, et confirmer le fonctionnement.
5. Optionnel : retirer le mode `?test`, ou améliorer l'ergonomie tactile.

## Historique utile
- Premier commit « Initialise le projet Sudoku » : README, .gitignore, package.json.
- Deuxième commit : logique et tests. Troisième : interface.
- Quatrième (sandbox) : classement Firestore. Cinquième (sandbox) : mode `?test`.
- Erreur rencontrée : PowerShell bloque `npm` (solution : `npm.cmd` ou `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`).
- Erreur rencontrée : « Impossible d'enregistrer le score » au début, résolue : l'écriture passe, seule la lecture demande l'index.
