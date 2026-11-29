import { loadState, saveState, makeElement, createGameFrame, bindBoardKeys, playTone } from './shared.mjs';

const EMPTY = 0;
const BLUE = 1;
const RED = 2;

const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];

function sightCount(grid, r, c, n) {
  let count = 0;
  for (const [dr, dc] of DIRS) {
    let nr = r + dr;
    let nc = c + dc;
    while (nr >= 0 && nr < n && nc >= 0 && nc < n) {
      if (grid[nr][nc] !== BLUE) break;
      count++;
      nr += dr;
      nc += dc;
    }
  }
  return count;
}

function canSeeMax(grid, r, c, n) {
  let count = 0;
  for (const [dr, dc] of DIRS) {
    let nr = r + dr;
    let nc = c + dc;
    while (nr >= 0 && nr < n && nc >= 0 && nc < n) {
      if (grid[nr][nc] === RED) break;
      count++;
      nr += dr;
      nc += dc;
    }
  }
  return count;
}

function makeFallback(n) {
  if (n === 4) {
    return {
      solution: [[1, 1, 2, 1], [1, 2, 1, 1], [2, 1, 1, 2], [1, 1, 2, 1]],
      clues: [[2, null, 0, null], [null, 0, null, 3], [0, null, 3, null], [null, 2, null, 1]]
    };
  }
  if (n === 5) {
    return {
      solution: [[1, 1, 2, 1, 1], [1, 2, 1, 1, 2], [2, 1, 1, 2, 1], [1, 1, 2, 1, 1], [1, 2, 1, 1, 2]],
      clues: [[2, null, 0, null, 1], [null, 0, 3, null, 0], [0, 3, null, 0, null], [null, 2, 0, null, 2], [2, 0, null, 2, 0]]
    };
  }
  return {
    solution: [
      [1, 1, 2, 1, 1, 2],
      [1, 2, 1, 1, 2, 1],
      [2, 1, 1, 2, 1, 1],
      [1, 1, 2, 1, 1, 2],
      [1, 2, 1, 1, 2, 1],
      [2, 1, 1, 2, 1, 1]
    ],
    clues: [
      [2, null, 0, null, 2, 0],
      [null, 0, 3, null, 0, 2],
      [0, null, 3, 0, null, 2],
      [2, null, 0, 3, null, 0],
      [null, 0, 3, null, 0, null],
      [0, 2, null, 0, 2, null]
    ]
  };
}

function deduceUnique(clues, n) {
  const g = clues.map(row => row.map(v => (v === null ? EMPTY : v === 0 ? RED : BLUE)));
  let progress = true;
  while (progress) {
    progress = false;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const target = clues[r][c];
        if (!target) continue;
        // If current visible blues == target, immediate adjacent empty cells beyond blues must be RED
        const curBlue = sightCount(g, r, c, n);
        if (curBlue === target) {
          for (const [dr, dc] of DIRS) {
            let nr = r + dr;
            let nc = c + dc;
            while (nr >= 0 && nr < n && nc >= 0 && nc < n && g[nr][nc] === BLUE) {
              nr += dr;
              nc += dc;
            }
            if (nr >= 0 && nr < n && nc >= 0 && nc < n && g[nr][nc] === EMPTY) {
              g[nr][nc] = RED;
              progress = true;
            }
          }
        }
        // Check each direction: if placing RED at the first empty cell in dir d makes max reachable < target, it must be BLUE
        for (const [dr, dc] of DIRS) {
          let nr = r + dr;
          let nc = c + dc;
          while (nr >= 0 && nr < n && nc >= 0 && nc < n && g[nr][nc] === BLUE) {
            nr += dr;
            nc += dc;
          }
          if (nr >= 0 && nr < n && nc >= 0 && nc < n && g[nr][nc] === EMPTY) {
            g[nr][nc] = RED;
            const maxReach = canSeeMax(g, r, c, n);
            g[nr][nc] = EMPTY;
            if (maxReach < target) {
              g[nr][nc] = BLUE;
              progress = true;
            }
          }
        }
      }
    }
    // Any cell that cannot be seen by any clue isn't forced, but if no clue sees it, check remaining
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (g[r][c] === BLUE && clues[r][c] === null) {
          // A blue non-clue cell that sees 0 blues can stay blue only if it has >=1 neighbor blue, which is fine
        }
      }
    }
  }
  return g.every(row => row.every(v => v !== EMPTY));
}

function generateBoard(n) {
  for (let attempt = 0; attempt < 80; attempt++) {
    const sol = Array.from({ length: n }, () =>
      Array.from({ length: n }, () => (Math.random() < 0.62 ? BLUE : RED))
    );
    let ok = true;
    for (let r = 0; r < n && ok; r++) {
      for (let c = 0; c < n; c++) {
        if (sol[r][c] === BLUE && sightCount(sol, r, c, n) === 0) {
          ok = false;
          break;
        }
      }
    }
    if (!ok) continue;

    const clues = sol.map((row, r) => row.map((v, c) => (v === BLUE ? sightCount(sol, r, c, n) : 0)));
    const coords = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) coords.push([r, c]);
    for (let i = coords.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [coords[i], coords[j]] = [coords[j], coords[i]];
    }
    let blanks = 0;
    for (const [r, c] of coords) {
      const prev = clues[r][c];
      clues[r][c] = null;
      if (deduceUnique(clues, n)) blanks++;
      else clues[r][c] = prev;
    }
    if (blanks >= Math.floor(n * n * 0.45)) return { solution: sol, clues };
  }
  return makeFallback(n);
}

const root = document.getElementById('game-root');
if (root) {
  const saved = loadState('zero-oh-no', { size: 4, solved: 0 });
  let size = [4, 5, 6].includes(saved.size) ? saved.size : 4;
  let puzzle = generateBoard(size);
  let board = [];
  let history = [];
  let cursor = [0, 0];
  let errorCells = new Set();
  let hintCell = null;

  const ui = createGameFrame(root, {
    title: '0h n0 Line Sight',
    stats: [
      { id: 'size', label: 'Grid', value: `${size}×${size}` },
      { id: 'left', label: 'Empty', value: '0' },
      { id: 'solved', label: 'Solved', value: String(saved.solved || 0) }
    ],
    controls: [
      { id: 'undo', label: 'Undo', onClick: undo },
      { id: 'hint', label: 'Hint', onClick: showHint },
      { id: 'check', label: 'Check', onClick: checkBoard },
      { id: 'new', label: 'New board', primary: true, onClick: () => resetPuzzle(size) }
    ]
  });

  for (const s of [4, 5, 6]) {
    const btn = makeElement('button', {
      type: 'button',
      class: `game-btn${s === size ? ' is-active' : ''}`,
      text: `${s}×${s}`,
      onClick: () => {
        for (const b of ui.footerControls.querySelectorAll('button')) b.classList.remove('is-active');
        btn.classList.add('is-active');
        resetPuzzle(s);
      }
    });
    ui.footerControls.append(btn);
  }

  function resetPuzzle(newSize) {
    size = newSize;
    puzzle = generateBoard(size);
    board = puzzle.clues.map(row => row.map(v => (v === null ? EMPTY : v === 0 ? RED : BLUE)));
    history = [];
    cursor = [0, 0];
    errorCells.clear();
    hintCell = null;
    ui.hideBanner();
    ui.setStatus(`New ${size}×${size} puzzle ready. Tap cells to place blue dots or red blockers.`);
    saveState('zero-oh-no', { size, solved: saved.solved || 0 });
    render();
  }

  function isComplete() {
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (board[r][c] === EMPTY) return false;
        const clue = puzzle.clues[r][c];
        if (clue !== null && clue > 0 && sightCount(board, r, c, size) !== clue) return false;
        if (board[r][c] === BLUE && sightCount(board, r, c, size) === 0) return false;
      }
    }
    return true;
  }

  function cycleCell(r, c) {
    if (puzzle.clues[r][c] !== null || isComplete()) return;
    history.push(board.map(row => row.slice()));
    board[r][c] = (board[r][c] + 1) % 3;
    cursor = [r, c];
    errorCells.clear();
    hintCell = null;

    if (isComplete()) {
      saved.solved = (saved.solved || 0) + 1;
      saveState('zero-oh-no', { size, solved: saved.solved });
      ui.setStatus('Every sightline matches! Puzzle solved.');
      ui.celebrateWin(`Solved ${size}×${size} Line Sight!`, [
        { label: 'Play another', onClick: () => resetPuzzle(size) }
      ], 3);
    } else {
      playTone(board[r][c] === EMPTY ? 'drop' : 'tap');
      const label = board[r][c] === BLUE ? 'blue dot' : board[r][c] === RED ? 'red wall' : 'empty';
      ui.setStatus(`Row ${r + 1}, Column ${c + 1} set to ${label}.`);
    }
    render();
  }

  function undo() {
    if (!history.length) return;
    board = history.pop();
    errorCells.clear();
    hintCell = null;
    ui.hideBanner();
    ui.setStatus('Undid last change.');
    render();
  }

  function checkBoard() {
    errorCells.clear();
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const clue = puzzle.clues[r][c];
        if (!clue) continue;
        if (sightCount(board, r, c, size) > clue || canSeeMax(board, r, c, size) < clue) {
          errorCells.add(`${r},${c}`);
        }
      }
    }
    playTone(errorCells.size ? 'bad' : 'match');
    if (errorCells.size) ui.shake(0.9);
    ui.setStatus(errorCells.size ? `Highlighted ${errorCells.size} clue(s) with sightline conflicts.` : 'No sightline conflicts found so far.');
    render();
  }

  function showHint() {
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (puzzle.clues[r][c] === null && board[r][c] !== puzzle.solution[r][c]) {
          history.push(board.map(row => row.slice()));
          board[r][c] = puzzle.solution[r][c];
          hintCell = `${r},${c}`;
          ui.setStatus(`Hint placed ${board[r][c] === BLUE ? 'a blue dot' : 'a red blocker'} at Row ${r + 1}, Column ${c + 1}.`);
          if (isComplete()) {
            saved.solved = (saved.solved || 0) + 1;
            saveState('zero-oh-no', { size, solved: saved.solved });
            ui.celebrateWin(`Solved ${size}×${size} Line Sight!`, [{ label: 'Play another', onClick: () => resetPuzzle(size) }], 3);
          }
          render();
          return;
        }
      }
    }
  }

  bindBoardKeys(ui.board, (event) => {
    const [r, c] = cursor;
    if (event.key === 'ArrowUp') cursor = [(r + size - 1) % size, c];
    else if (event.key === 'ArrowDown') cursor = [(r + 1) % size, c];
    else if (event.key === 'ArrowLeft') cursor = [r, (c + size - 1) % size];
    else if (event.key === 'ArrowRight') cursor = [r, (c + 1) % size];
    else if (event.key === ' ' || event.key === 'Enter') { cycleCell(r, c); return true; }
    else return false;
    render();
    return true;
  });

  function render() {
    const emptyCount = board.flat().filter(v => v === EMPTY).length;
    ui.setStat('size', `${size}×${size}`);
    ui.setStat('left', emptyCount);
    ui.setStat('solved', saved.solved || 0);
    ui.actions.undo.disabled = history.length === 0;
    ui.board.innerHTML = '';

    const grid = makeElement('div', {
      class: 'logic-grid',
      style: `grid-template-columns: repeat(${size}, minmax(44px, 56px));`
    });
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const val = board[r][c];
        const clue = puzzle.clues[r][c];
        const key = `${r},${c}`;
        const cls = [
          'logic-cell',
          val === BLUE ? 'cell-blue' : val === RED ? 'cell-red' : '',
          clue !== null ? 'cell-locked' : '',
          cursor[0] === r && cursor[1] === c ? 'is-cursor' : '',
          errorCells.has(key) ? 'is-error' : '',
          hintCell === key ? 'is-hint' : ''
        ].filter(Boolean).join(' ');
        const text = clue !== null ? (clue === 0 ? '×' : String(clue)) : (val === BLUE ? '●' : val === RED ? '×' : '');
        grid.append(makeElement('button', {
          type: 'button',
          class: cls,
          text,
          'aria-label': `Row ${r + 1} Column ${c + 1}: ${clue !== null ? `locked clue ${clue}` : val === BLUE ? 'blue dot' : val === RED ? 'red wall' : 'empty'}`,
          onClick: () => cycleCell(r, c)
        }));
      }
    }
    ui.board.append(grid);
  }

  resetPuzzle(size);
}
