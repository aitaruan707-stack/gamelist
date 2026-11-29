import { loadState, saveState, makeElement, createGameFrame, bindBoardKeys, playTone } from './shared.mjs';

const EMPTY = -1;
const LAV = 0;
const GOLD = 1;

function isValidLine(line) {
  let zeros = 0;
  let ones = 0;
  for (let i = 0; i < line.length; i++) {
    if (line[i] === LAV) zeros++;
    else if (line[i] === GOLD) ones++;
    if (i >= 2 && line[i] !== EMPTY && line[i] === line[i - 1] && line[i] === line[i - 2]) return false;
  }
  return zeros <= line.length / 2 && ones <= line.length / 2;
}

function buildValidGrid(n) {
  const rows = [];
  function genLines(pos, cur) {
    if (pos === n) { rows.push(cur.slice()); return; }
    for (const v of [LAV, GOLD]) {
      cur.push(v);
      if (isValidLine(cur)) genLines(pos + 1, cur);
      cur.pop();
    }
  }
  genLines(0, []);
  const grid = Array.from({ length: n }, () => []);
  const col = (c) => grid.slice(0, filledRows).map(r => r[c]);
  let filledRows = 0;
  const used = new Set();

  function backtrack(r) {
    if (r === n) {
      const colStrings = new Set();
      for (let c = 0; c < n; c++) {
        const s = grid.map(row => row[c]).join('');
        if (colStrings.has(s)) return false;
        colStrings.add(s);
      }
      return true;
    }
    const order = rows.slice().sort(() => Math.random() - 0.5);
    for (const candidate of order) {
      const key = candidate.join('');
      if (used.has(key)) continue;
      grid[r] = candidate;
      filledRows = r + 1;
      let ok = true;
      for (let c = 0; c < n; c++) {
        if (!isValidLine(col(c))) { ok = false; break; }
      }
      if (ok) {
        used.add(key);
        if (backtrack(r + 1)) return true;
        used.delete(key);
      }
    }
    return false;
  }
  backtrack(0);
  return grid;
}

function deduceStep(grid, n) {
  // Check triples & sandwiches & line balance on rows then cols
  for (let isCol = 0; isCol < 2; isCol++) {
    for (let i = 0; i < n; i++) {
      const get = (j) => (isCol ? grid[j][i] : grid[i][j]);
      const pos = (j) => (isCol ? [j, i] : [i, j]);
      let lavCount = 0;
      let goldCount = 0;
      for (let j = 0; j < n; j++) {
        if (get(j) === LAV) lavCount++;
        else if (get(j) === GOLD) goldCount++;
      }
      for (let j = 0; j < n; j++) {
        if (get(j) !== EMPTY) continue;
        if (lavCount === n / 2) return { rc: pos(j), val: GOLD, reason: 'line balance completed' };
        if (goldCount === n / 2) return { rc: pos(j), val: LAV, reason: 'line balance completed' };
        if (j >= 2 && get(j - 1) !== EMPTY && get(j - 1) === get(j - 2)) {
          return { rc: pos(j), val: 1 - get(j - 1), reason: 'prevents three in a row' };
        }
        if (j <= n - 3 && get(j + 1) !== EMPTY && get(j + 1) === get(j + 2)) {
          return { rc: pos(j), val: 1 - get(j + 1), reason: 'prevents three in a row' };
        }
        if (j >= 1 && j <= n - 2 && get(j - 1) !== EMPTY && get(j - 1) === get(j + 1)) {
          return { rc: pos(j), val: 1 - get(j - 1), reason: 'breaks a sandwich gap' };
        }
      }
    }
  }
  return null;
}

function isSolvableLogically(puzzle, n) {
  const g = puzzle.map(r => r.slice());
  while (true) {
    const step = deduceStep(g, n);
    if (!step) break;
    g[step.rc[0]][step.rc[1]] = step.val;
  }
  return g.every(row => row.every(v => v !== EMPTY));
}

function generateBinaryPuzzle(n) {
  const solution = buildValidGrid(n);
  const puzzle = solution.map(r => r.slice());
  const coords = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) coords.push([r, c]);
  coords.sort(() => Math.random() - 0.5);
  for (const [r, c] of coords) {
    const prev = puzzle[r][c];
    puzzle[r][c] = EMPTY;
    if (!isSolvableLogically(puzzle, n)) puzzle[r][c] = prev;
  }
  return { solution, puzzle };
}

const root = document.getElementById('game-root');
if (root) {
  const saved = loadState('binary-balance', { size: 4, solved: 0 });
  let size = [4, 6, 8].includes(saved.size) ? saved.size : 4;
  let data = generateBinaryPuzzle(size);
  let board = [];
  let history = [];
  let cursor = [0, 0];
  let errorCells = new Set();
  let hintCell = null;

  const ui = createGameFrame(root, {
    title: '0h h1 Binary Balance',
    stats: [
      { id: 'size', label: 'Grid', value: `${size}×${size}` },
      { id: 'left', label: 'Empty', value: '0' },
      { id: 'solved', label: 'Solved', value: String(saved.solved || 0) }
    ],
    controls: [
      { id: 'undo', label: 'Undo', onClick: undo },
      { id: 'hint', label: 'Hint', onClick: showHint },
      { id: 'check', label: 'Check', onClick: checkBoard },
      { id: 'new', label: 'New board', primary: true, onClick: () => start(size) }
    ]
  });

  for (const s of [4, 6, 8]) {
    const btn = makeElement('button', {
      type: 'button',
      class: `game-btn${s === size ? ' is-active' : ''}`,
      text: `${s}×${s}`,
      onClick: () => {
        for (const b of ui.footerControls.querySelectorAll('button')) b.classList.remove('is-active');
        btn.classList.add('is-active');
        start(s);
      }
    });
    ui.footerControls.append(btn);
  }

  function start(newSize) {
    size = newSize;
    data = generateBinaryPuzzle(size);
    board = data.puzzle.map(r => r.slice());
    history = [];
    cursor = [0, 0];
    errorCells.clear();
    hintCell = null;
    ui.hideBanner();
    ui.setStatus(`New ${size}×${size} puzzle ready. Balance moons and suns with no triples.`);
    saveState('binary-balance', { size, solved: saved.solved || 0 });
    render();
  }

  function isSolvedBoard() {
    if (board.some(r => r.some(v => v === EMPTY))) return false;
    const rowStrings = new Set();
    const colStrings = new Set();
    for (let i = 0; i < size; i++) {
      const row = board[i];
      const col = board.map(r => r[i]);
      if (!isValidLine(row) || !isValidLine(col)) return false;
      if (row.filter(v => v === LAV).length !== size / 2) return false;
      if (col.filter(v => v === LAV).length !== size / 2) return false;
      const rs = row.join('');
      const cs = col.join('');
      if (rowStrings.has(rs) || colStrings.has(cs)) return false;
      rowStrings.add(rs);
      colStrings.add(cs);
    }
    return true;
  }

  function cycleCell(r, c) {
    if (data.puzzle[r][c] !== EMPTY || isSolvedBoard()) return;
    history.push(board.map(row => row.slice()));
    const nextVal = board[r][c] === EMPTY ? LAV : board[r][c] === LAV ? GOLD : EMPTY;
    board[r][c] = nextVal;
    cursor = [r, c];
    errorCells.clear();
    hintCell = null;

    if (isSolvedBoard()) {
      saved.solved = (saved.solved || 0) + 1;
      saveState('binary-balance', { size, solved: saved.solved });
      ui.setStatus('Balanced! All rows and columns follow every rule.');
      ui.celebrateWin(`Solved ${size}×${size} Binary Balance!`, [{ label: 'Play another', onClick: () => start(size) }], 3);
    } else {
      playTone(nextVal === EMPTY ? 'drop' : 'tap');
      ui.setStatus(`Row ${r + 1}, Column ${c + 1} set to ${nextVal === LAV ? 'lavender moon' : nextVal === GOLD ? 'gold sun' : 'empty'}.`);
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
        if (board[r][c] !== EMPTY && board[r][c] !== data.solution[r][c]) errorCells.add(`${r},${c}`);
      }
    }
    playTone(errorCells.size ? 'bad' : 'match');
    if (errorCells.size) ui.shake(0.9);
    ui.setStatus(errorCells.size ? `Found ${errorCells.size} tile(s) that clash with the unique solution.` : 'All placed tiles look consistent so far.');
    render();
  }

  function showHint() {
    const step = deduceStep(board, size);
    if (step) {
      const [r, c] = step.rc;
      history.push(board.map(row => row.slice()));
      board[r][c] = step.val;
      hintCell = `${r},${c}`;
      ui.setStatus(`Hint at Row ${r + 1}, Column ${c + 1}: ${step.reason}.`);
    } else {
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (board[r][c] !== data.solution[r][c]) {
            history.push(board.map(row => row.slice()));
            board[r][c] = data.solution[r][c];
            hintCell = `${r},${c}`;
            ui.setStatus(`Hint filled Row ${r + 1}, Column ${c + 1}.`);
            render();
            return;
          }
        }
      }
    }
    if (isSolvedBoard()) {
      saved.solved = (saved.solved || 0) + 1;
      saveState('binary-balance', { size, solved: saved.solved });
      ui.celebrateWin(`Solved ${size}×${size} Binary Balance!`, [{ label: 'Play another', onClick: () => start(size) }], 3);
    }
    render();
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
    ui.setStat('size', `${size}×${size}`);
    ui.setStat('left', board.flat().filter(v => v === EMPTY).length);
    ui.setStat('solved', saved.solved || 0);
    ui.actions.undo.disabled = history.length === 0;
    ui.board.innerHTML = '';

    const grid = makeElement('div', {
      class: 'logic-grid',
      style: `grid-template-columns: repeat(${size}, minmax(38px, 54px));`
    });
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const val = board[r][c];
        const locked = data.puzzle[r][c] !== EMPTY;
        const key = `${r},${c}`;
        const cls = [
          'logic-cell',
          val === LAV ? 'cell-blue' : val === GOLD ? 'cell-gold' : '',
          locked ? 'cell-locked' : '',
          cursor[0] === r && cursor[1] === c ? 'is-cursor' : '',
          errorCells.has(key) ? 'is-error' : '',
          hintCell === key ? 'is-hint' : ''
        ].filter(Boolean).join(' ');
        grid.append(makeElement('button', {
          type: 'button',
          class: cls,
          text: val === LAV ? '☾' : val === GOLD ? '☀' : '',
          'aria-label': `Row ${r + 1} Column ${c + 1}: ${val === LAV ? 'lavender moon' : val === GOLD ? 'gold sun' : 'empty'}${locked ? ', locked' : ''}`,
          onClick: () => cycleCell(r, c)
        }));
      }
    }
    ui.board.append(grid);
  }

  start(size);
}
