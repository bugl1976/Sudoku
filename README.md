# Sudoku

Jeu de Sudoku en JavaScript pur (HTML, CSS, JS), sans dépendance.

## Lancer le jeu

Ouvrez `index.html` dans un navigateur, ou utilisez une extension de serveur local dans VS Code
(par exemple **Live Server**) pour recharger la page automatiquement.

Commandes :
- Clic sur une case, puis chiffre `1` à `9` (ou le pavé numérique)
- `Retour arrière`, `Suppr` ou `0` pour effacer
- Flèches du clavier pour se déplacer
- **Vérifier** met en évidence les erreurs ; les doublons apparaissent en rouge en continu

## Lancer les tests

Prérequis : [Node.js](https://nodejs.org) 18 ou plus récent.

```bash
npm test
```

## Structure

```
sudoku/
├── index.html         Page principale
├── css/style.css      Mise en forme
├── js/sudoku.js       Logique : génération, unicité de la solution, conflits
├── js/main.js         Interface : grille, clavier, chrono
└── test/sudoku.test.js  Tests unitaires (node:test)
```

## Git

```bash
git log --oneline   # historique
git status          # fichiers modifiés
```

Les fichiers ignorés sont listés dans `.gitignore`.
