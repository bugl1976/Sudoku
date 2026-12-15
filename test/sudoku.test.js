const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../js/sudoku.js');

/** Générateur pseudo-aléatoire seedé, pour des tests reproductibles. */
function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('une grille générée est complète et valide', () => {
  const grid = S.generateSolved(mulberry32(1));
  assert.equal(S.findConflicts(grid).size, 0);
  assert.ok(grid.every((row) => row.every((v) => v >= 1 && v <= 9)));
});

test('un puzzle a une solution unique et respecte ses indices', () => {
  const { puzzle, solution } = S.makePuzzle(30, mulberry32(42));

  assert.equal(S.countSolutions(puzzle, 2), 1);
  assert.equal(S.findConflicts(puzzle).size, 0);

  const clues = puzzle.flat().filter((v) => v !== 0).length;
  assert.ok(clues >= 30, `indices trouvés : ${clues}`);

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (puzzle[r][c] !== 0) assert.equal(puzzle[r][c], solution[r][c]);
    }
  }
});

test('une grille vide admet plusieurs solutions', () => {
  const empty = Array.from({ length: 9 }, () => Array(9).fill(0));
  assert.equal(S.countSolutions(empty, 2), 2);
});

test('détecte un doublon dans une ligne', () => {
  const grid = S.generateSolved(mulberry32(7));
  grid[0][0] = grid[0][1];
  assert.ok(S.findConflicts(grid).size > 0);
});

test('isComplete compare à la solution', () => {
  const solution = S.generateSolved(mulberry32(3));
  const copy = solution.map((row) => row.slice());
  assert.equal(S.isComplete(copy, solution), true);
  copy[4][4] = 0;
  assert.equal(S.isComplete(copy, solution), false);
});
