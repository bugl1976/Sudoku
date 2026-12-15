(() => {
  'use strict';

  const S = window.Sudoku;
  const CLUES = { facile: 40, moyen: 32, difficile: 26 };

  const boardEl = document.getElementById('board');
  const levelEl = document.getElementById('level');
  const timerEl = document.getElementById('timer');
  const messageEl = document.getElementById('message');

  const cells = [];
  let game = null;       // { solution, values, given }
  let selected = null;   // [r, c]
  let checkMode = false; // affiche les erreurs après "Vérifier"
  let finished = false;
  let startTime = 0;
  let timerId = null;

  // Construction de la grille (81 cases)
  for (let i = 0; i < 81; i++) {
    const r = Math.floor(i / 9);
    const c = i % 9;
    const input = document.createElement('input');
    input.type = 'text';
    input.readOnly = true;      // saisie gérée par le script, pas par le clavier natif
    input.inputMode = 'none';
    input.className = 'cell';
    if (c % 3 === 2 && c < 8) input.classList.add('border-right');
    if (r % 3 === 2 && r < 8) input.classList.add('border-bottom');
    input.setAttribute('aria-label', `Ligne ${r + 1}, colonne ${c + 1}`);
    input.addEventListener('focus', () => select(r, c));
    input.addEventListener('keydown', onKeyDown);
    boardEl.appendChild(input);
    cells.push(input);
  }

  function select(r, c) {
    selected = [r, c];
    const cell = cells[r * 9 + c];
    if (document.activeElement !== cell) cell.focus();
    render();
  }

  function render() {
    if (!game) return;
    const conflicts = S.findConflicts(game.values);
    const [sr, sc] = selected || [-1, -1];

    cells.forEach((input, i) => {
      const r = Math.floor(i / 9);
      const c = i % 9;
      const v = game.values[r][c];
      const isSelected = r === sr && c === sc;
      const isRelated = sr >= 0 && (
        r === sr || c === sc ||
        (Math.floor(r / 3) === Math.floor(sr / 3) && Math.floor(c / 3) === Math.floor(sc / 3))
      );

      input.value = v ? String(v) : '';
      input.classList.toggle('given', game.given[r][c]);
      input.classList.toggle('conflict', conflicts.has(`${r},${c}`));
      input.classList.toggle('wrong', checkMode && v !== 0 && v !== game.solution[r][c]);
      input.classList.toggle('selected', isSelected);
      input.classList.toggle('related', isRelated && !isSelected);
    });
  }

  function setValue(value) {
    if (!game || !selected || finished) return;
    const [r, c] = selected;
    if (game.given[r][c]) return;
    game.values[r][c] = value;
    checkMode = false;
    render();
    if (S.isComplete(game.values, game.solution)) win();
  }

  function onKeyDown(e) {
    if (!game || !selected) return;
    const [r, c] = selected;
    let handled = true;

    if (/^[1-9]$/.test(e.key)) setValue(Number(e.key));
    else if (['Backspace', 'Delete', '0', ' '].includes(e.key)) setValue(0);
    else if (e.key === 'ArrowUp') select(Math.max(0, r - 1), c);
    else if (e.key === 'ArrowDown') select(Math.min(8, r + 1), c);
    else if (e.key === 'ArrowLeft') select(r, Math.max(0, c - 1));
    else if (e.key === 'ArrowRight') select(r, Math.min(8, c + 1));
    else handled = false;

    if (handled) e.preventDefault();
  }

  function check() {
    if (!game) return;
    checkMode = true;
    let wrong = 0;
    let empty = 0;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const v = game.values[r][c];
        if (v === 0) empty++;
        else if (v !== game.solution[r][c]) wrong++;
      }
    }
    if (wrong > 0) messageEl.textContent = `${wrong} case(s) incorrecte(s).`;
    else if (empty > 0) messageEl.textContent = 'Aucune erreur pour l\'instant.';
    else messageEl.textContent = '';
    render();
  }

  function elapsedSeconds() {
    return Math.floor((Date.now() - startTime) / 1000);
  }

  function formatTime(totalSeconds) {
    const m = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const s = String(totalSeconds % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function startTimer() {
    stopTimer();
    startTime = Date.now();
    timerEl.textContent = '00:00';
    timerId = setInterval(() => {
      timerEl.textContent = formatTime(elapsedSeconds());
    }, 1000);
  }

  function stopTimer() {
    clearInterval(timerId);
    timerId = null;
  }

  function win() {
    finished = true;
    stopTimer();
    timerEl.textContent = formatTime(elapsedSeconds());
    messageEl.textContent = `Bravo ! Grille résolue en ${formatTime(elapsedSeconds())}.`;
  }

  function newGame() {
    const level = levelEl.value;
    messageEl.textContent = 'Génération de la grille…';
    // Léger délai pour que le message s'affiche avant le calcul
    setTimeout(() => {
      const { puzzle, solution } = S.makePuzzle(CLUES[level]);
      game = {
        solution,
        values: puzzle.map((row) => row.slice()),
        given: puzzle.map((row) => row.map((v) => v !== 0)),
      };
      selected = null;
      checkMode = false;
      finished = false;
      messageEl.textContent = '';
      startTimer();
      select(0, 0);
    }, 20);
  }

  document.getElementById('numpad').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-value]');
    if (btn) setValue(Number(btn.dataset.value));
  });
  document.getElementById('new-game').addEventListener('click', newGame);
  document.getElementById('check').addEventListener('click', check);

  newGame();
})();
