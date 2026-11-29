import { loadState, saveState, makeElement, createGameFrame, bindBoardKeys, playTone } from './shared.mjs';

const PUZZLES = [
  { name: 'Lantern', grid: ['..#..', '.###.', '.#.#.', '.###.', '..#..'] },
  { name: 'Heart', grid: ['.#.#.', '#####', '#####', '.###.', '..#..'] },
  { name: 'Leaf', grid: ['...##', '..###', '.###.', '.##..', '#....'] },
  { name: 'Moon', grid: ['..###', '.##..', '.#...', '.##..', '..###'] },
  { name: 'Key', grid: ['.###.', '.#.#.', '.###.', '..#..', '..##.'] },
  { name: 'Flask', grid: ['..##..', '..##..', '.####.', '######', '######', '.####.'] },
  { name: 'Crown', grid: ['#.#.#.', '######', '######', '.####.', '######', '......'].slice(0, 5).map(r => r) },
  { name: 'Star', grid: ['..#...', '.###..', '######', '.####.', '.#..#.', '#....#'] },
  { name: 'Mushroom', grid: ['.####.', '######', '######', '..##..', '..##..', '.####.'] },
  { name: 'Gem', grid: ['..##..', '.####.', '######', '######', '.####.', '..##..'] },
  { name: 'Kitten', grid: ['#....#..', '##..##..', '######..', '#.##.#..', '######..', '.####...', '..##..##', '.#####..'] },
  { name: 'Owl', grid: ['.#....#.', '########', '#.##.##.', '########', '.######.', '.#.##.#.', '.######.', '..#..#..'] },
  { name: 'Bell', grid: ['...##...', '..####..', '..####..', '.######.', '.######.', '########', '...##...', '...##...'] },
  { name: 'Flower', grid: ['..####..', '.#.##.#.', '########', '.#.##.#.', '..####..', '...##...', '.#.##.#.', '..####..'] },
  { name: 'Lantern Gate', grid: ['.######.', '########', '.#....#.', '.#.##.#.', '.#.##.#.', '.#....#.', '.#....#.', '##....##'] }
];

function runs(arr) {
  const res = [];
  let run = 0;
  for (const v of arr) {
    if (v) run++;
    else if (run) { res.push(run); run = 0; }
  }
  if (run) res.push(run);
  return res.length ? res : [0];
}

const root = document.getElementById('game-root');
if (root) {
  const saved = loadState('garden-nonogram', { index: 0, solved: [] });
  let index = Math.min(PUZZLES.length - 1, Math.max(0, saved.index || 0));
  let tool = 'fill'; // 'fill' | 'cross'
  let grid = [];
  let history = [];
  let cursor = [0, 0];

  const ui = createGameFrame(root, {
    title: 'Garden Nonogram',
    stats: [
      { id: 'puzzle', label: 'Picture', value: `1 / ${PUZZLES.length}` },
      { id: 'size', label: 'Grid', value: '5×5' },
      { id: 'solved', label: 'Solved', value: String(saved.solved.length) }
    ],
    controls: [
      { id: 'tool', label: 'Mode: Fill', primary: true, onClick: toggleTool },
      { id: 'undo', label: 'Undo', onClick: undo },
      { id: 'hint', label: 'Hint', onClick: showHint },
      { id: 'restart', label: 'Clear', onClick: () => startPuzzle(index) }
    ]
  });

  const select = makeElement('select', { class: 'game-select', 'aria-label': 'Select picture puzzle' });
  PUZZLES.forEach((p, i) => select.append(makeElement('option', { value: String(i), text: `${i + 1}. ${p.name} (${p.grid.length}×${p.grid[0].length})` })));
  select.value = String(index);
  select.addEventListener('change', () => startPuzzle(Number(select.value)));
  ui.footerControls.append(select);

  function solution() {
    return PUZZLES[index].grid.map(row => [...row].map(ch => ch === '#'));
  }

  function startPuzzle(idx) {
    index = idx;
    const sol = solution();
    grid = sol.map(r => r.map(() => 0)); // 0 empty, 1 fill, 2 cross
    history = [];
    cursor = [0, 0];
    select.value = String(index);
    ui.hideBanner();
    ui.setStatus(`Puzzle ${index + 1}: ${PUZZLES[index].name}. Follow row and column clues.`);
    saveState('garden-nonogram', { index, solved: saved.solved });
    render();
  }

  function toggleTool() {
    tool = tool === 'fill' ? 'cross' : 'fill';
    ui.actions.tool.textContent = tool === 'fill' ? 'Mode: Fill' : 'Mode: Mark ×';
    ui.setStatus(`Switched tool to ${tool === 'fill' ? 'Fill squares' : 'Mark × blanks'}.`);
  }

  function isSolved() {
    const sol = solution();
    const rows = sol.length;
    const cols = sol[0].length;
    for (let r = 0; r < rows; r++) {
      if (runs(grid[r].map(v => v === 1)).join(',') !== runs(sol[r]).join(',')) return false;
    }
    for (let c = 0; c < cols; c++) {
      const userCol = grid.map(row => row[c] === 1);
      const solCol = sol.map(row => row[c]);
      if (runs(userCol).join(',') !== runs(solCol).join(',')) return false;
    }
    return true;
  }

  function applyCell(r, c, mode = tool) {
    if (isSolved()) return;
    const target = mode === 'fill' ? 1 : 2;
    history.push(grid.map(row => row.slice()));
    grid[r][c] = grid[r][c] === target ? 0 : target;
    cursor = [r, c];
    if (isSolved()) {
      if (!saved.solved.includes(index)) saved.solved.push(index);
      saveState('garden-nonogram', { index, solved: saved.solved });
      ui.setStatus(`Revealed "${PUZZLES[index].name}"!`);
      const buttons = [];
      if (index + 1 < PUZZLES.length) buttons.push({ label: `Next: ${PUZZLES[index + 1].name}`, onClick: () => startPuzzle(index + 1) });
      buttons.push({ label: 'Replay', onClick: () => startPuzzle(index) });
      ui.celebrateWin(`Picture revealed: ${PUZZLES[index].name}!`, buttons, 3);
    } else {
      playTone(target === 1 ? 'tap' : 'drop');
      ui.setStatus(`Row ${r + 1}, Column ${c + 1} updated.`);
    }
    render();
  }

  function undo() {
    if (!history.length) return;
    grid = history.pop();
    ui.hideBanner();
    ui.setStatus('Undid last square.');
    render();
  }

  function showHint() {
    const sol = solution();
    for (let r = 0; r < sol.length; r++) {
      for (let c = 0; c < sol[0].length; c++) {
        if (sol[r][c] && grid[r][c] !== 1) {
          history.push(grid.map(row => row.slice()));
          grid[r][c] = 1;
          ui.setStatus(`Hint filled Row ${r + 1}, Column ${c + 1}.`);
          if (isSolved()) {
            if (!saved.solved.includes(index)) saved.solved.push(index);
            saveState('garden-nonogram', { index, solved: saved.solved });
            ui.celebrateWin(`Picture revealed: ${PUZZLES[index].name}!`, index + 1 < PUZZLES.length ? [{ label: `Next: ${PUZZLES[index + 1].name}`, onClick: () => startPuzzle(index + 1) }] : [], 3);
          }
          render();
          return;
        }
      }
    }
  }

  bindBoardKeys(ui.board, (event) => {
    const rows = grid.length;
    const cols = grid[0].length;
    const [r, c] = cursor;
    if (event.key === 'ArrowUp') cursor = [(r + rows - 1) % rows, c];
    else if (event.key === 'ArrowDown') cursor = [(r + 1) % rows, c];
    else if (event.key === 'ArrowLeft') cursor = [r, (c + cols - 1) % cols];
    else if (event.key === 'ArrowRight') cursor = [r, (c + 1) % cols];
    else if (event.key === ' ' || event.key === 'Enter') { applyCell(r, c); return true; }
    else if (event.key.toLowerCase() === 'x') { applyCell(r, c, 'cross'); return true; }
    else return false;
    render();
    return true;
  });

  function render() {
    const sol = solution();
    const rows = sol.length;
    const cols = sol[0].length;
    ui.setStat('puzzle', `${index + 1} / ${PUZZLES.length}`);
    ui.setStat('size', `${rows}×${cols}`);
    ui.setStat('solved', saved.solved.length);
    ui.actions.undo.disabled = history.length === 0;
    ui.board.innerHTML = '';

    const wrap = makeElement('div', { class: 'nono-wrap' });
    const table = makeElement('div', {
      class: 'nono-grid',
      style: `grid-template-columns: auto repeat(${cols}, auto);`
    });
    table.append(makeElement('div', { class: 'nono-clue', text: '' }));
    for (let c = 0; c < cols; c++) {
      const target = runs(sol.map(r => r[c]));
      const cur = runs(grid.map(r => r[c] === 1));
      const done = target.join(',') === cur.join(',');
      table.append(makeElement('div', { class: `nono-clue${done ? ' is-done' : ''}` }, target.map(n => makeElement('span', { text: String(n) }))));
    }

    for (let r = 0; r < rows; r++) {
      const target = runs(sol[r]);
      const cur = runs(grid[r].map(v => v === 1));
      const done = target.join(',') === cur.join(',');
      table.append(makeElement('div', { class: `nono-clue nono-clue-row${done ? ' is-done' : ''}` }, target.map(n => makeElement('span', { text: String(n) }))));
      for (let c = 0; c < cols; c++) {
        const v = grid[r][c];
        const cls = [
          'nono-cell',
          v === 1 ? 'is-filled' : v === 2 ? 'is-crossed' : '',
          cursor[0] === r && cursor[1] === c ? 'is-cursor' : ''
        ].filter(Boolean).join(' ');
        const btn = makeElement('button', {
          type: 'button',
          class: cls,
          text: v === 2 ? '×' : '',
          'aria-label': `Row ${r + 1} Column ${c + 1}: ${v === 1 ? 'filled' : v === 2 ? 'marked empty' : 'blank'}`,
          onClick: () => applyCell(r, c)
        });
        btn.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          applyCell(r, c, 'cross');
        });
        table.append(btn);
      }
    }
    wrap.append(table);
    ui.board.append(wrap);
  }

  startPuzzle(index);
}
