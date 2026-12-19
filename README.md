# Sudoku

Jeu de Sudoku en JavaScript pur (HTML, CSS, JS), sans framework.
Il fonctionne sur ordinateur et sur téléphone, peut être installé sur l'écran d'accueil, et propose un classement partagé (Firebase).

## Lancer le jeu en local

Avec VS Code, installe l'extension **Live Server** (auteur : Ritwick Dey), puis fais un clic droit sur `index.html` > **Open with Live Server**.
Le jeu s'ouvre sur une adresse du type `http://127.0.0.1:5500`, et se recharge à chaque sauvegarde.

Tu peux aussi ouvrir directement `index.html` dans le navigateur. Le classement fonctionne dans les deux cas.

### Mode test
Ajoute `?test` à l'adresse, par exemple `http://127.0.0.1:5500/index.html?test`.
La grille est alors presque remplie : il ne reste que deux cases à compléter, ce qui permet de tester rapidement l'enregistrement d'un score.

## Commandes du jeu
- Clic sur une case, puis chiffre `1` à `9` (ou le pavé numérique).
- `Retour arrière`, `Suppr` ou `0` pour effacer.
- Flèches du clavier pour se déplacer.
- **Vérifier** met en évidence les erreurs. Les doublons apparaissent en rouge en continu.
- **Meilleurs scores** affiche les 5 meilleurs temps de chaque niveau.

## Classement partagé (Firebase)
- Projet Firebase : `sudoku-5a147` (nom affiché : « Sudoku »).
- Base Firestore, collection `scores` : `{ pseudo, niveau, temps, date }`.
- La configuration est dans `js/firebase-config.js`. Ces identifiants sont publics : la sécurité repose sur les règles Firestore.
- Les règles autorisent la lecture et l'ajout de scores valides, et interdisent la modification et la suppression.
- La requête « 5 meilleurs temps par niveau » demande un index composite (`niveau` + `temps`). Il se crée depuis le lien affiché dans la console du navigateur, ou dans Firestore > Index.

## Installer sur téléphone
L'application doit être publiée en HTTPS, par exemple avec GitHub Pages :
1. Dans le dépôt GitHub, va dans **Settings > Pages**.
2. Choisis la branche `main` et le dossier racine, puis enregistre.
3. Ouvre l'adresse indiquée (par exemple `https://bugl1976.github.io/Sudoku/`) sur le téléphone.
   - **Android (Chrome)** : menu **⋮** > **Installer l'application**.
   - **iPhone (Safari)** : **Partager** > **Sur l'écran d'accueil**.

Le fichier `manifest.json` décrit l'application, `icons/` contient les icônes, et `sw.js` est le service worker minimal exigé pour l'installation. Il ne fait pas de cache : le jeu a besoin d'internet.

## Lancer les tests

Prérequis : [Node.js](https://nodejs.org) 18 ou plus récent.

```bash
npm test
```

Sous Windows PowerShell, si `npm` est bloqué, utilise `npm.cmd test`.
Résultat attendu : 5 tests réussis.

## Structure

```
Sudoku/
├── index.html               Page principale
├── manifest.json            Description de l'application installable
├── sw.js                    Service worker minimal (installation)
├── css/style.css            Mise en forme
├── icons/                   Icônes de l'application
├── js/sudoku.js             Logique : génération, unicité de la solution, conflits
├── js/main.js               Interface : grille, clavier, chrono, fin de partie, classement
├── js/firebase-config.js    Configuration Firebase
├── js/scores.js             Enregistrement et lecture des scores (Firestore)
├── test/sudoku.test.js      Tests unitaires (node:test)
├── package.json             Scripts npm (test, start)
└── resume_projet_sudoku.md  Résumé du projet pour reprendre le travail
```

## Git

```bash
git status              # fichiers modifiés
git add .               # indexer tous les fichiers
git commit -m "..."     # créer un commit
git push                # envoyer sur GitHub
git log --oneline       # historique
```

Les fichiers ignorés sont listés dans `.gitignore`.
