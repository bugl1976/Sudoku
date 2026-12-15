/**
 * Logique du Sudoku (sans dépendance, sans DOM).
 * Fonctionne dans le navigateur (window.Sudoku) et avec Node.js (require).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Sudoku = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const SIZE = 9;
  const BOX = 3;

  function emptyGrid() {
    return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
  }

  function copyGrid(grid) {
    return grid.map((row) => row.slice());
  }

  /** Vrai si la valeur n peut être placée en (r, c) sans conflit. */
  function canPlace(grid, r, c, n) {
    for (let i = 0; i < SIZE; i++) {
      if (grid[r][i] === n || grid[i][c] === n) return false;
    }
    const br = Math.floor(r / BOX) * BOX;
    const bc = Math.floor(c / BOX) * BOX;
    for (let i = 0; i < BOX; i++) {
      for (let j = 0; j < BOX; j++) {
        if (grid[br + i][bc + j] === n) return false;
      }
    }
    return true;
  }

  function shuffle(array, rng) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  /**
   * Compte les solutions d'une grille (s'arrête à `limit`).
   * Heuristique : on remplit d'abord la case qui a le moins de candidats.
   */
  function countSolutions(grid, limit = 2) {
    const g = copyGrid(grid);
    let count = 0;

    function search() {
      if (count >= limit) return;

      let bestR = -1;
      let bestC = -1;
      let bestCands = null;

      for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
          if (g[r][c] !== 0) continue;
          const cands = [];
          for (let n = 1; n <= SIZE; n++) {
            if (canPlace(g, r, c, n)) cands.push(n);
          }
          if (bestCands === null || cands.length < bestCands.length) {
            bestR = r;
            bestC = c;
            bestCands = cands;
          }
        }
      }

      if (bestCands === null) {
        // Plus de case vide : une solution trouvée.
        count++;
        return;
      }

      for (const n of bestCands) {
        g[bestR][bestC] = n;
        search();
        g[bestR][bestC] = 0;
        if (count >= limit) return;
      }
    }

    search();
    return count;
  }

  /** Génère une grille complète et valide. */
  function generateSolved(rng = Math.random) {
    const g = emptyGrid();

    function fill(pos) {
      if (pos === SIZE * SIZE) return true;
      const r = Math.floor(pos / SIZE);
      const c = pos % SIZE;
      for (const n of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rng)) {
        if (canPlace(g, r, c, n)) {
          g[r][c] = n;
          if (fill(pos + 1)) return true;
          g[r][c] = 0;
        }
      }
      return false;
    }

    fill(0);
    return g;
  }

  /**
   * Crée un puzzle à solution unique avec au moins `clues` indices.
   * Retourne { puzzle, solution } ; 0 = case vide.
   */
  function makePuzzle(clues = 32, rng = Math.random) {
    const solution = generateSolved(rng);
    const puzzle = copyGrid(solution);
    const order = shuffle([...Array(SIZE * SIZE).keys()], rng);
    const toRemove = SIZE * SIZE - clues;
    let removed = 0;

    for (const index of order) {
      if (removed >= toRemove) break;
      const r = Math.floor(index / SIZE);
      const c = index % SIZE;
      const backup = puzzle[r][c];
      puzzle[r][c] = 0;
      if (countSolutions(puzzle, 2) !== 1) {
        puzzle[r][c] = backup; // retirer ferait perdre l'unicité
      } else {
        removed++;
      }
    }

    return { puzzle, solution };
  }

  /** Retourne un Set de "r,c" pour les cases en conflit (doublon dans ligne, colonne ou bloc). */
  function findConflicts(grid) {
    const bad = new Set();

    function check(cells) {
      for (let a = 0; a < cells.length; a++) {
        for (let b = a + 1; b < cells.length; b++) {
          const [r1, c1] = cells[a];
          const [r2, c2] = cells[b];
          const v = grid[r1][c1];
          if (v !== 0 && v === grid[r2][c2]) {
            bad.add(`${r1},${c1}`);
            bad.add(`${r2},${c2}`);
          }
        }
      }
    }

    for (let i = 0; i < SIZE; i++) {
      check(Array.from({ length: SIZE }, (_, j) => [i, j]));
      check(Array.from({ length: SIZE }, (_, j) => [j, i]));
      const br = Math.floor(i / BOX) * BOX;
      const bc = (i % BOX) * BOX;
      check(Array.from({ length: SIZE }, (_, k) => [br + Math.floor(k / BOX), bc + (k % BOX)]));
    }
    return bad;
  }

  /** Vrai si la grille correspond entièrement à la solution. */
  function isComplete(grid, solution) {
    return grid.every((row, r) => row.every((v, c) => v === solution[r][c]));
  }

  return {
    SIZE,
    canPlace,
    countSolutions,
    generateSolved,
    makePuzzle,
    findConflicts,
    isComplete,
  };
});
