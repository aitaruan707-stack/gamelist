import { loadState, saveState, makeElement, createGameFrame, bindBoardKeys, playTone } from './shared.mjs';

const PALETTE = [
  { name: 'Violet', color: '#7444d6' },
  { name: 'Rose', color: '#d44e7a' },
  { name: 'Mint', color: '#2d8f75' },
  { name: 'Amber', color: '#df8b18' },
  { name: 'Cobalt', color: '#3874c9' },
  { name: 'Cocoa', color: '#8f5c38' }
];

function getRegion(grid) {
  const n = grid.length;
  const target = grid[0][0];
  const seen = new Set(['0,0']);
  const stack = [[0, 0]];
  while (stack.length) {
    const [r, c] = stack.pop();
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const nr = r + dr;
      const nc = c + dc;
      const key = `${nr},${nc}`;
      if (nr >= 0 && nr < n && nc >= 0 && nc < n && !seen.has(key) && grid[nr][nc] === target) {
        seen.add(key);
        stack.push([nr, nc]);
      }
    }
  }
  return seen;
}

function floodApply(grid, color) {
  const next = grid.map(r => r.slice());
  const region = getRegion(next);
  for (const key of region) {
    const [r, c] = key.split(',').map(Number);
    next[r][c] = color;
  }
  return next;
}

function bestGreedyColor(grid, colorCount) {
  const baseSize = getRegion(grid).size;
  let bestColor = -1;
  let bestGain = -1;
  for (let c = 0; c < colorCount; c++) {
    if (c === grid[0][0]) continue;
    const after = getRegion(floodApply(grid, c)).size;
    if (after - baseSize > bestGain) {
      bestGain = after - baseSize;
      bestColor = c;
    }
  }
  return bestColor;
}

function estimateMoves(grid, colorCount) {
  let sim = grid.map(r => r.slice());
  let steps = 0;
  const total = sim.length * sim.length;
  while (getRegion(sim).size < total && steps < 60) {
    const c = bestGreedyColor(sim, colorCount);
    if (c === -1) break;
    sim = floodApply(sim, c);
    steps++;
  }
  return steps;
}

const root = document.getElementById('game-root');
if (root) {
  const saved = loadState('flood-color', { size: 8, solved: 0, best: {} });
  let size = [8, 10, 12].includes(saved.size) ? saved.size : 8;
  let colorCount = size === 8 ? 5 : 6;
  let grid = [];
  let history = [];
  let moves = 0;
  let maxMoves = 18;

  const ui = createGameFrame(root, {
    title: 'Flood Garden',
    stats: [
      { id: 'moves', label: 'Moves', value: '0 / 18' },
      { id: 'percent', label: 'Flooded', value: '1%' },
      { id: 'solved', label: 'Solved', value: String(saved.solved || 0) }
    ],
    controls: [
      { id: 'undo', label: 'Undo', onClick: undo },
      { id: 'hint', label: 'Hint', onClick: showHint },
      { id: 'new', label: 'New board', primary: true, onClick: () => start(size) }
    ]
  });

  const swatches = makeElement('div', { class: 'game-actions', 'aria-label': 'Color swatches' });
  ui.board.after(swatches);

  for (const s of [8, 10, 12]) {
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
    colorCount = size === 8 ? 5 : 6;
    grid = Array.from({ length: size }, () => Array.from({ length: size }, () => Math.floor(Math.random() * colorCount)));
    maxMoves = Math.max(12, estimateMoves(grid, colorCount) + 2);
    history = [];
    moves = 0;
    ui.hideBanner();
    ui.setStatus(`Flood the entire ${size}×${size} garden in ${maxMoves} moves or fewer.`);
    saveState('flood-color', { size, solved: saved.solved || 0, best: saved.best || {} });
    render();
  }

  function pickColor(color) {
    const total = size * size;
    if (getRegion(grid).size === total || moves >= maxMoves) return;
    if (color === grid[0][0] || color >= colorCount) return;
    history.push(grid.map(r => r.slice()));
    grid = floodApply(grid, color);
    moves++;
    const regionSize = getRegion(grid).size;
    if (regionSize === total) {
      saved.solved = (saved.solved || 0) + 1;
      const key = String(size);
      saved.best[key] = saved.best[key] ? Math.min(saved.best[key], moves) : moves;
      saveState('flood-color', { size, solved: saved.solved, best: saved.best });
      ui.setStatus(`Flooded 100% in ${moves} moves!`);
      ui.celebrateWin(`Garden flooded in ${moves}/${maxMoves} moves!`, [{ label: 'New board', onClick: () => start(size) }], moves <= Math.ceil(maxMoves * 0.7) ? 3 : 2);
    } else if (moves >= maxMoves) {
      playTone('bad');
      ui.shake(1.2);
      ui.setStatus('Move cap reached! Undo a turn or try a fresh board.');
      ui.showBanner('Reached move limit before 100% flood.', [
        { label: 'Undo', onClick: undo },
        { label: 'New board', onClick: () => start(size) }
      ]);
    } else {
      playTone(regionSize > size * size * 0.45 ? 'match' : 'pour');
      ui.setStatus(`Flooded with ${PALETTE[color].name} (${Math.round((regionSize / total) * 100)}%).`);
    }
    render();
  }

  function undo() {
    if (!history.length) return;
    grid = history.pop();
    moves = Math.max(0, moves - 1);
    ui.hideBanner();
    ui.setStatus('Undid last flood move.');
    render();
  }

  function showHint() {
    const best = bestGreedyColor(grid, colorCount);
    if (best !== -1) {
      ui.setStatus(`Hint: try ${best + 1} (${PALETTE[best].name}) to capture the most tiles next.`);
    }
  }

  bindBoardKeys(ui.board, (event) => {
    const n = Number(event.key);
    if (n >= 1 && n <= colorCount) {
      pickColor(n - 1);
      return true;
    }
    return false;
  });

  function render() {
    const region = getRegion(grid);
    const total = size * size;
    ui.setStat('moves', `${moves} / ${maxMoves}`);
    ui.setStat('percent', `${Math.round((region.size / total) * 100)}%`);
    ui.setStat('solved', saved.solved || 0);
    ui.actions.undo.disabled = history.length === 0;

    swatches.innerHTML = '';
    for (let c = 0; c < colorCount; c++) {
      const active = c === grid[0][0];
      swatches.append(makeElement('button', {
        type: 'button',
        class: 'game-btn',
        disabled: active,
        style: `background:${PALETTE[c].color}; color:#fff; border-color:${active ? '#35214f' : '#ffffff66'}; min-width:54px;`,
        text: `${c + 1}`,
        'aria-label': `Flood with ${PALETTE[c].name} (key ${c + 1})`,
        onClick: () => pickColor(c)
      }));
    }

    ui.board.innerHTML = '';
    const tilePx = size === 8 ? '38px' : size === 10 ? '31px' : '26px';
    const boardEl = makeElement('div', {
      class: 'logic-grid',
      style: `grid-template-columns: repeat(${size}, minmax(22px, ${tilePx})); gap: 3px;`
    });
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const colorIdx = grid[r][c];
        const inRegion = region.has(`${r},${c}`);
        boardEl.append(makeElement('button', {
          type: 'button',
          class: 'logic-cell',
          style: `min-width:22px; min-height:22px; background:${PALETTE[colorIdx].color}; color:#ffffffcc; font-size:11px; border-radius:6px; border:${inRegion ? '2px solid #ffffffbb' : '1px solid #ffffff33'};`,
          text: String(colorIdx + 1),
          'aria-label': `Tile ${r + 1},${c + 1}: ${PALETTE[colorIdx].name}`,
          onClick: () => pickColor(colorIdx)
        }));
      }
    }
    ui.board.append(boardEl);
  }

  start(size);
}
