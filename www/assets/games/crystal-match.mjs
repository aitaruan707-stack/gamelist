import { loadState, saveState, makeElement, createGameFrame, bindBoardKeys, wait, playTone, starRating } from './shared.mjs';

const SIZE = 6;
const CRATE = -1;
const GEMS = [
  { name: 'Violet', symbol: '♦', bg: '#7444d6' },
  { name: 'Rose', symbol: '♥', bg: '#d44e7a' },
  { name: 'Mint', symbol: '♣', bg: '#2d8f75' },
  { name: 'Amber', symbol: '★', bg: '#df8b18' },
  { name: 'Cobalt', symbol: '●', bg: '#3874c9' }
];

const LEVELS = Array.from({ length: 20 }, (_, i) => {
  const lv = i + 1;
  const crateCount = lv >= 4 ? Math.min(6, Math.floor((lv - 2) / 2)) : 0;
  const goals = [
    { type: 0, count: 8 + Math.floor(lv * 0.8) },
    { type: (lv % 4) + 1, count: 8 + Math.floor(lv * 0.7) }
  ];
  if (crateCount > 0) goals.push({ type: CRATE, count: crateCount });
  // Slightly generous budgets so goal-counting skill matters more than RNG droughts.
  return { level: lv, moves: 16 + Math.floor(lv * 0.55), goals, crateCount };
});

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function findMatches(grid) {
  const matched = new Set();
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE - 2; c++) {
      const v = grid[r][c];
      if (v >= 0 && v === grid[r][c + 1] && v === grid[r][c + 2]) {
        let k = c;
        while (k < SIZE && grid[r][k] === v) { matched.add(`${r},${k}`); k++; }
      }
    }
  }
  for (let c = 0; c < SIZE; c++) {
    for (let r = 0; r < SIZE - 2; r++) {
      const v = grid[r][c];
      if (v >= 0 && v === grid[r + 1][c] && v === grid[r + 2][c]) {
        let k = r;
        while (k < SIZE && grid[k][c] === v) { matched.add(`${k},${c}`); k++; }
      }
    }
  }
  return matched;
}

function findValidMove(grid) {
  const dirs = [[0, 1], [1, 0]];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (grid[r][c] < 0) continue;
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= SIZE || nc >= SIZE || grid[nr][nc] < 0) continue;
        [grid[r][c], grid[nr][nc]] = [grid[nr][nc], grid[r][c]];
        const hasMatch = findMatches(grid).size > 0;
        [grid[r][c], grid[nr][nc]] = [grid[nr][nc], grid[r][c]];
        if (hasMatch) return [[r, c], [nr, nc]];
      }
    }
  }
  return null;
}

function createBoard(levelIdx, crateCount) {
  for (let attempt = 0; attempt < 40; attempt++) {
    const rand = mulberry32((levelIdx + 1) * 4099 + attempt * 97);
    const grid = Array.from({ length: SIZE }, () => Array.from({ length: SIZE }, () => 0));
    const crateSlots = [];
    for (let r = 2; r < SIZE - 1; r++) for (let c = 1; c < SIZE - 1; c++) crateSlots.push([r, c]);
    crateSlots.sort(() => rand() - 0.5);
    const crateSet = new Set(crateSlots.slice(0, crateCount).map(([r, c]) => `${r},${c}`));

    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (crateSet.has(`${r},${c}`)) {
          grid[r][c] = CRATE;
          continue;
        }
        const options = [0, 1, 2, 3, 4].filter(g => {
          if (c >= 2 && grid[r][c - 1] === g && grid[r][c - 2] === g) return false;
          if (r >= 2 && grid[r - 1][c] === g && grid[r - 2][c] === g) return false;
          return true;
        });
        grid[r][c] = options[Math.floor(rand() * options.length)];
      }
    }
    if (findValidMove(grid)) return grid;
  }
  return createBoard(0, 0);
}

const root = document.getElementById('game-root');
if (root) {
  const saved = loadState('crystal-match', { level: 1, cleared: [], stars: {}, highest: 1 });
  let levelNum = Math.min(LEVELS.length, Math.max(1, saved.level || 1));
  let grid = [];
  let movesLeft = 0;
  let startMoves = 0;
  let progress = {};
  let history = [];
  let selected = null;
  let cursor = [0, 0];
  let hintPair = null;
  let rand = mulberry32(101);
  let score = 0;
  let cascadeDepth = 0;

  const ui = createGameFrame(root, {
    title: 'Crystal Move Match',
    stats: [
      { id: 'level', label: 'Level', value: `${levelNum} / ${LEVELS.length}` },
      { id: 'moves', label: 'Moves Left', value: '14' },
      { id: 'score', label: 'Score', value: '0' }
    ],
    controls: [
      { id: 'undo', label: 'Undo', onClick: undo },
      { id: 'hint', label: 'Hint', onClick: showHint },
      { id: 'restart', label: 'Restart', onClick: () => startLevel(levelNum) }
    ]
  });

  const goalsRow = makeElement('div', { class: 'goal-row' });
  ui.hud.after(goalsRow);

  const select = makeElement('select', { class: 'game-select', 'aria-label': 'Select level' });
  LEVELS.forEach(l => select.append(makeElement('option', { value: String(l.level), text: `Level ${l.level}` })));
  select.value = String(levelNum);
  select.addEventListener('change', () => startLevel(Number(select.value)));
  ui.footerControls.append(select);

  function startLevel(num) {
    levelNum = num;
    const cfg = LEVELS[levelNum - 1];
    rand = mulberry32(levelNum * 8191 + 7);
    grid = createBoard(levelNum - 1, cfg.crateCount);
    movesLeft = cfg.moves;
    startMoves = cfg.moves;
    progress = {};
    for (const g of cfg.goals) progress[g.type] = 0;
    history = [];
    selected = null;
    hintPair = null;
    score = 0;
    cascadeDepth = 0;
    select.value = String(levelNum);
    ui.hideBanner();
    saveState('crystal-match', { level: levelNum, cleared: saved.cleared, stars: saved.stars, highest: saved.highest });
    ui.setStatus(`Level ${levelNum}: clear every target within ${movesLeft} moves.`);
    render();
  }

  function goalsComplete() {
    const cfg = LEVELS[levelNum - 1];
    return cfg.goals.every(g => (progress[g.type] || 0) >= g.count);
  }

  function applyGravity() {
    for (let c = 0; c < SIZE; c++) {
      let write = SIZE - 1;
      for (let r = SIZE - 1; r >= 0; r--) {
        if (grid[r][c] === CRATE) {
          write = r - 1;
          continue;
        }
        if (grid[r][c] !== null) {
          if (write !== r) {
            grid[write][c] = grid[r][c];
            grid[r][c] = null;
          }
          write--;
        }
      }
      for (let r = 0; r < SIZE; r++) {
        if (grid[r][c] === null) grid[r][c] = Math.floor(rand() * GEMS.length);
      }
    }
  }

  function reshufflePlayable() {
    let guard = 0;
    do {
      for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
          if (grid[r][c] !== CRATE) grid[r][c] = Math.floor(rand() * GEMS.length);
        }
      }
      // Avoid opening cascades after a free reshuffle.
      for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
          if (grid[r][c] === CRATE) continue;
          while (
            (c >= 2 && grid[r][c] === grid[r][c - 1] && grid[r][c] === grid[r][c - 2]) ||
            (r >= 2 && grid[r][c] === grid[r - 1][c] && grid[r][c] === grid[r - 2][c])
          ) {
            grid[r][c] = (grid[r][c] + 1) % GEMS.length;
          }
        }
      }
      guard++;
    } while ((!findValidMove(grid) || findMatches(grid).size > 0) && guard < 60);
  }

  let busy = false;
  let flashCells = new Set();

  async function resolveCascades() {
    let totalCleared = 0;
    cascadeDepth = 0;
    while (true) {
      const matched = findMatches(grid);
      if (!matched.size) break;
      cascadeDepth++;
      flashCells = matched;
      playTone(cascadeDepth > 1 ? 'clear' : 'match');
      if (cascadeDepth > 1) ui.floatText(`Combo ×${cascadeDepth}`, 'combo');
      ui.burst(undefined, undefined, '#f0abfc', 8 + cascadeDepth * 2);
      render();
      await wait(170);
      totalCleared += matched.size;
      score += matched.size * 10 * cascadeDepth;
      const cratesToBreak = new Set();
      for (const key of matched) {
        const [r, c] = key.split(',').map(Number);
        const v = grid[r][c];
        if (v >= 0 && v in progress) progress[v]++;
        grid[r][c] = null;
        for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && grid[nr][nc] === CRATE) {
            cratesToBreak.add(`${nr},${nc}`);
          }
        }
      }
      for (const ck of cratesToBreak) {
        const [r, c] = ck.split(',').map(Number);
        grid[r][c] = null;
        if (CRATE in progress) progress[CRATE]++;
        score += 25;
      }
      flashCells = new Set();
      applyGravity();
      render();
      await wait(100);
    }
    if (!findValidMove(grid)) {
      reshufflePlayable();
      ui.setStatus('Board reshuffled for free — no legal swaps were left.');
      playTone('tap');
    }
    return totalCleared;
  }

  async function trySwap(a, b) {
    if (busy) return false;
    const [r1, c1] = a;
    const [r2, c2] = b;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return false;
    if (grid[r1][c1] === CRATE || grid[r2][c2] === CRATE) return false;
    const snapshot = { grid: grid.map(r => r.slice()), movesLeft, progress: { ...progress } };
    [grid[r1][c1], grid[r2][c2]] = [grid[r2][c2], grid[r1][c1]];
    if (findMatches(grid).size === 0) {
      [grid[r1][c1], grid[r2][c2]] = [grid[r2][c2], grid[r1][c1]];
      ui.setStatus('Need a match of 3+. No move spent.');
      playTone('bad');
      ui.shake(0.5);
      render();
      return false;
    }
    busy = true;
    history.push({ ...snapshot, score });
    movesLeft--;
    hintPair = null;
    playTone('tap');
    render();
    const cleared = await resolveCascades();
    if (goalsComplete()) {
      if (!saved.cleared.includes(levelNum)) saved.cleared.push(levelNum);
      const movesUsed = startMoves - movesLeft;
      const stars = starRating(movesUsed, Math.max(6, Math.floor(startMoves * 0.55)));
      saved.stars = saved.stars || {};
      saved.stars[levelNum] = Math.max(saved.stars[levelNum] || 0, stars);
      saved.highest = Math.max(saved.highest || 1, Math.min(LEVELS.length, levelNum + 1));
      saveState('crystal-match', { level: levelNum, cleared: saved.cleared, stars: saved.stars, highest: saved.highest });
      ui.setStatus(`Level ${levelNum} clear · ${movesLeft} moves left · score ${score}`, 'win');
      const buttons = [];
      if (levelNum < LEVELS.length) buttons.push({ label: 'Next level', onClick: () => startLevel(levelNum + 1) });
      buttons.push({ label: 'Replay', onClick: () => startLevel(levelNum) });
      ui.celebrateWin(`Targets complete · ${score} pts`, buttons, stars);
    } else if (movesLeft <= 0) {
      playTone('bad');
      ui.setStatus('Out of moves — Undo or Restart.');
      ui.showBanner('Out of moves before clearing all targets.', [
        { label: 'Undo last swap', onClick: undo },
        { label: 'Restart level', onClick: () => startLevel(levelNum) }
      ]);
    } else {
      ui.setStatus(`+${cleared} cleared · ${movesLeft} moves left · ${score} pts`);
    }
    busy = false;
    render();
    return true;
  }

  function clickTile(r, c) {
    if (busy || goalsComplete() || movesLeft <= 0 || grid[r][c] === CRATE) return;
    cursor = [r, c];
    if (!selected) {
      selected = [r, c];
      ui.setStatus(`Selected ${GEMS[grid[r][c]].name}. Tap an adjacent crystal to swap.`);
      render();
      return;
    }
    if (selected[0] === r && selected[1] === c) {
      selected = null;
      ui.setStatus('Selection cleared.');
      render();
      return;
    }
    if (Math.abs(selected[0] - r) + Math.abs(selected[1] - c) === 1) {
      const prev = selected;
      selected = null;
      trySwap(prev, [r, c]);
      return;
    }
    selected = [r, c];
    ui.setStatus(`Switched selection to ${GEMS[grid[r][c]].name}.`);
    render();
  }

  function undo() {
    if (busy || !history.length) return;
    const snap = history.pop();
    grid = snap.grid;
    movesLeft = snap.movesLeft;
    progress = snap.progress;
    score = snap.score || 0;
    selected = null;
    hintPair = null;
    ui.hideBanner();
    ui.setStatus('Undid last swap.');
    playTone('tap');
    render();
  }

  function showHint() {
    const move = findValidMove(grid);
    if (!move) return;
    hintPair = move;
    selected = move[0];
    ui.setStatus(`Hint: swap Row ${move[0][0] + 1}, Col ${move[0][1] + 1} with Row ${move[1][0] + 1}, Col ${move[1][1] + 1}.`);
    render();
  }

  bindBoardKeys(ui.board, (event) => {
    const [r, c] = cursor;
    let next = null;
    if (event.key === 'ArrowUp') next = [Math.max(0, r - 1), c];
    else if (event.key === 'ArrowDown') next = [Math.min(SIZE - 1, r + 1), c];
    else if (event.key === 'ArrowLeft') next = [r, Math.max(0, c - 1)];
    else if (event.key === 'ArrowRight') next = [r, Math.min(SIZE - 1, c + 1)];
    else if (event.key === 'Enter' || event.key === ' ') { clickTile(r, c); return true; }
    else return false;
    if (selected) {
      const prev = selected;
      selected = null;
      trySwap(prev, next);
      cursor = next;
    } else {
      cursor = next;
    }
    render();
    return true;
  });

  function render() {
    const cfg = LEVELS[levelNum - 1];
    ui.setStat('level', `${levelNum} / ${LEVELS.length}`);
    ui.setStat('moves', movesLeft);
    ui.setStat('score', score);
    ui.actions.undo.disabled = history.length === 0;

    goalsRow.innerHTML = '';
    for (const g of cfg.goals) {
      const cur = Math.min(g.count, progress[g.type] || 0);
      const done = cur >= g.count;
      const color = g.type === CRATE ? '#8f6440' : GEMS[g.type].bg;
      const label = g.type === CRATE ? 'Crates' : GEMS[g.type].name;
      goalsRow.append(makeElement('span', { class: `goal-pill${done ? ' is-done' : ''}` }, [
        makeElement('span', { class: 'goal-dot', style: `background:${color}` }),
        document.createTextNode(`${label}: ${cur}/${g.count}`)
      ]));
    }

    ui.board.innerHTML = '';
    const gridEl = makeElement('div', { class: 'crystal-grid' });
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const val = grid[r][c];
        const isSel = selected && selected[0] === r && selected[1] === c;
        const isHint = hintPair && ((hintPair[0][0] === r && hintPair[0][1] === c) || (hintPair[1][0] === r && hintPair[1][1] === c));
        const isCur = cursor[0] === r && cursor[1] === c;
        const flashing = flashCells.has(`${r},${c}`);
        const cls = [
          'crystal-cell',
          val === CRATE ? 'is-crate' : (val == null ? '' : `gem-${val}`),
          isSel ? 'is-selected' : '',
          isHint ? 'is-hint' : '',
          isCur ? 'is-cursor' : '',
          flashing ? 'is-flashing' : ''
        ].filter(Boolean).join(' ');
        const face = makeElement('span', {
          class: 'gem',
          'aria-hidden': 'true'
        }, [makeElement('span', { text: val === CRATE ? '#' : (val == null ? '' : GEMS[val].symbol) })]);
        const btn = makeElement('button', {
          type: 'button',
          class: cls,
          'aria-label': `Row ${r + 1} Column ${c + 1}: ${val === CRATE ? 'crate' : (val == null ? 'empty' : GEMS[val].name)}`,
          onClick: () => clickTile(r, c)
        }, [face]);
        gridEl.append(btn);
      }
    }
    ui.board.append(gridEl);
  }

  startLevel(levelNum);
}
