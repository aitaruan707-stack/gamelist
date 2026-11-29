import { loadState, saveState, makeElement, createGameFrame, bindBoardKeys, shuffleInPlace, playTone } from './shared.mjs';

const COLS = 10;
const ROWS = 20;
const CELL = 24;
const W = COLS * CELL + 110;
const H = ROWS * CELL;

const SHAPES = [
  { color: '#2dd4bf', light: '#99f6e4', dark: '#0f766e', cells: [[0, 1], [1, 1], [2, 1], [3, 1]] },
  { color: '#fbbf24', light: '#fde68a', dark: '#b45309', cells: [[0, 0], [1, 0], [0, 1], [1, 1]] },
  { color: '#a78bfa', light: '#ddd6fe', dark: '#6d28d9', cells: [[1, 0], [0, 1], [1, 1], [2, 1]] },
  { color: '#4ade80', light: '#bbf7d0', dark: '#15803d', cells: [[1, 0], [2, 0], [0, 1], [1, 1]] },
  { color: '#fb7185', light: '#fecdd3', dark: '#be123c', cells: [[0, 0], [1, 0], [1, 1], [2, 1]] },
  { color: '#60a5fa', light: '#bfdbfe', dark: '#1d4ed8', cells: [[0, 0], [0, 1], [1, 1], [2, 1]] },
  { color: '#fb923c', light: '#fed7aa', dark: '#c2410c', cells: [[2, 0], [0, 1], [1, 1], [2, 1]] }
];

const root = document.getElementById('game-root');
if (root) {
  const saved = loadState('block-drop', { best: 0, maxLines: 0 });
  let grid = [];
  let bag = [];
  let current = null;
  let nextIdx = 0;
  let holdIdx = null;
  let canHold = true;
  let score = 0;
  let lines = 0;
  let level = 1;
  let paused = false;
  let gameOver = false;
  let dropAcc = 0;
  let lastTime = 0;
  let lockDelay = 0;
  let clearingRows = null;
  let clearTimer = 0;

  const ui = createGameFrame(root, {
    title: 'Block Drop',
    stats: [
      { id: 'score', label: 'Score', value: '0' },
      { id: 'lines', label: 'Lines', value: '0' },
      { id: 'best', label: 'Best', value: String(saved.best || 0) }
    ],
    controls: [
      { id: 'pause', label: 'Pause', onClick: togglePause },
      { id: 'restart', label: 'New game', primary: true, onClick: start }
    ]
  });

  const canvas = makeElement('canvas', { class: 'game-canvas', width: W, height: H });
  const ctx = canvas.getContext('2d');
  ui.board.append(canvas);

  const touchControls = [
    ['◀', () => move(-1, 0), 'Move left'],
    ['↻', rotate, 'Rotate piece'],
    ['▶', () => move(1, 0), 'Move right'],
    ['▼', () => { if (move(0, 1)) score += 1; }, 'Soft drop'],
    ['Drop', hardDrop, 'Hard drop'],
    ['Hold', holdPiece, 'Hold piece']
  ];
  for (const [label, fn, aria] of touchControls) {
    ui.footerControls.append(makeElement('button', {
      type: 'button',
      class: 'game-btn',
      text: label,
      'aria-label': aria,
      onClick: () => { fn(); draw(); }
    }));
  }

  function refillBag() {
    bag = shuffleInPlace([0, 1, 2, 3, 4, 5, 6]);
  }

  function popBag() {
    if (!bag.length) refillBag();
    return bag.pop();
  }

  function spawn(idx = nextIdx) {
    nextIdx = popBag();
    const shape = SHAPES[idx];
    current = {
      idx,
      color: shape,
      cells: shape.cells.map(([x, y]) => [x, y]),
      x: 3,
      y: 0
    };
    canHold = true;
    if (collides(current.cells, current.x, current.y)) {
      gameOver = true;
      playTone('bad');
      ui.shake(1);
      ui.setStatus(`Well full! Final score: ${score}.`);
      ui.showBanner(`Game over · Score ${score}`, [{ label: 'Play again', onClick: start }]);
    }
  }

  function collides(cells, ox, oy) {
    return cells.some(([x, y]) => {
      const nx = ox + x;
      const ny = oy + y;
      return nx < 0 || nx >= COLS || ny >= ROWS || (ny >= 0 && grid[ny][nx] !== null);
    });
  }

  function move(dx, dy) {
    if (paused || gameOver || !current || clearingRows) return false;
    if (!collides(current.cells, current.x + dx, current.y + dy)) {
      current.x += dx;
      current.y += dy;
      if (dy === 0) lockDelay = 0;
      return true;
    }
    return false;
  }

  function rotate() {
    if (paused || gameOver || !current || clearingRows || current.idx === 1) return;
    const maxC = Math.max(...current.cells.map(([x, y]) => Math.max(x, y)));
    const rotated = current.cells.map(([x, y]) => [maxC - y, x]);
    for (const kick of [0, -1, 1, -2, 2]) {
      if (!collides(rotated, current.x + kick, current.y)) {
        current.cells = rotated;
        current.x += kick;
        lockDelay = 0;
        return;
      }
    }
  }

  function finishClear(cleared) {
    clearingRows = null;
    if (cleared) {
      lines += cleared;
      score += [0, 100, 300, 500, 800][cleared] * level;
      level = Math.floor(lines / 10) + 1;
      playTone(cleared >= 3 ? 'win' : 'clear');
      ui.floatText(cleared === 4 ? 'QUAD!' : cleared === 3 ? 'Triple!' : `+${cleared}`, cleared >= 3 ? 'win' : 'combo');
      ui.burst(undefined, undefined, '#fde68a', 10 + cleared * 4);
      ui.setStatus(cleared === 4 ? 'Quad clear!' : `Cleared ${cleared} line${cleared > 1 ? 's' : ''}.`);
    }
    if (score > (saved.best || 0) || lines > (saved.maxLines || 0)) {
      saved.best = Math.max(saved.best || 0, score);
      saved.maxLines = Math.max(saved.maxLines || 0, lines);
      saveState('block-drop', saved);
    }
    spawn();
    syncStats();
  }

  function lock() {
    for (const [x, y] of current.cells) {
      if (current.y + y >= 0) grid[current.y + y][current.x + x] = current.color;
    }
    current = null;
    lockDelay = 0;
    const full = [];
    for (let r = 0; r < ROWS; r++) {
      if (grid[r].every(c => c !== null)) full.push(r);
    }
    if (full.length) {
      clearingRows = new Set(full);
      clearTimer = 140;
      draw();
      return;
    }
    finishClear(0);
  }

  function resolveClears() {
    if (!clearingRows) return;
    const cleared = clearingRows.size;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (clearingRows.has(r)) {
        grid.splice(r, 1);
        grid.unshift(Array(COLS).fill(null));
      }
    }
    finishClear(cleared);
  }

  function hardDrop() {
    if (paused || gameOver || !current || clearingRows) return;
    while (move(0, 1)) score += 2;
    playTone('drop');
    lock();
  }

  function holdPiece() {
    if (paused || gameOver || clearingRows || !canHold || !current) return;
    const prevHold = holdIdx;
    holdIdx = current.idx;
    if (prevHold === null) spawn();
    else {
      const shape = SHAPES[prevHold];
      current = { idx: prevHold, color: shape, cells: shape.cells.map(c => [...c]), x: 3, y: 0 };
    }
    canHold = false;
  }

  function togglePause() {
    if (gameOver) return;
    paused = !paused;
    ui.actions.pause.textContent = paused ? 'Resume' : 'Pause';
    ui.setStatus(paused ? 'Paused.' : 'Playing.');
    draw();
  }

  function start() {
    grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    bag = [];
    holdIdx = null;
    score = 0;
    lines = 0;
    level = 1;
    paused = false;
    gameOver = false;
    dropAcc = 0;
    ui.actions.pause.textContent = 'Pause';
    ui.hideBanner();
    nextIdx = popBag();
    spawn();
    syncStats();
    ui.setStatus('Use arrow keys or touch pads to place falling blocks.');
    draw();
  }

  function syncStats() {
    ui.setStat('score', score);
    ui.setStat('lines', lines);
    ui.setStat('best', Math.max(saved.best || 0, score));
  }

  bindBoardKeys(ui.board, (event) => {
    const k = event.key.toLowerCase();
    if (event.key === 'ArrowLeft' || k === 'a') move(-1, 0);
    else if (event.key === 'ArrowRight' || k === 'd') move(1, 0);
    else if (event.key === 'ArrowUp' || k === 'w') rotate();
    else if (event.key === 'ArrowDown' || k === 's') { if (move(0, 1)) score += 1; }
    else if (event.key === ' ') hardDrop();
    else if (k === 'c' || event.key === 'Shift') holdPiece();
    else if (k === 'p') togglePause();
    else return false;
    syncStats();
    draw();
    return true;
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !paused && !gameOver) togglePause();
  });

  function roundCell(x, y, size, shapeOrColor, glow = false) {
    const r = 5;
    const isObj = shapeOrColor && typeof shapeOrColor === 'object';
    const color = isObj ? shapeOrColor.color : shapeOrColor;
    const light = isObj ? shapeOrColor.light : '#ffffff55';
    const dark = isObj ? shapeOrColor.dark : '#00000044';
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + size, y, x + size, y + size, r);
    ctx.arcTo(x + size, y + size, x, y + size, r);
    ctx.arcTo(x, y + size, x, y, r);
    ctx.arcTo(x, y, x + size, y, r);
    ctx.closePath();
    const grad = ctx.createLinearGradient(x, y, x + size, y + size);
    grad.addColorStop(0, light);
    grad.addColorStop(0.45, color);
    grad.addColorStop(1, dark);
    ctx.fillStyle = grad;
    ctx.fill();
    if (glow) {
      ctx.fillStyle = '#ffffff55';
      ctx.fillRect(x + 3, y + 3, size * 0.42, 4);
      ctx.strokeStyle = '#ffffff22';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 1.5, y + 1.5, size - 3, size - 3);
    }
  }

  function drawPreview(idx, ox, oy, label) {
    ctx.fillStyle = '#e9d5ff';
    ctx.font = '700 12px Outfit, sans-serif';
    ctx.fillText(label, ox, oy);
    const panel = ctx.createLinearGradient(ox, oy + 8, ox + 78, oy + 78);
    panel.addColorStop(0, '#5b3d82');
    panel.addColorStop(1, '#3b2163');
    ctx.fillStyle = panel;
    ctx.fillRect(ox - 4, oy + 8, 78, 70);
    if (idx === null) return;
    const shape = SHAPES[idx];
    for (const [x, y] of shape.cells) {
      roundCell(ox + x * 16, oy + 16 + y * 16, 14, shape, true);
    }
  }

  function draw() {
    ctx.fillStyle = '#1a0c2e';
    ctx.fillRect(0, 0, W, H);
    const wellGrad = ctx.createLinearGradient(0, 0, 0, H);
    wellGrad.addColorStop(0, '#3b2163');
    wellGrad.addColorStop(0.5, '#2a1548');
    wellGrad.addColorStop(1, '#1a0c2e');
    ctx.fillStyle = wellGrad;
    ctx.fillRect(0, 0, COLS * CELL, H);
    const side = ctx.createLinearGradient(COLS * CELL, 0, W, H);
    side.addColorStop(0, '#4a2f6d');
    side.addColorStop(1, '#2e1065');
    ctx.fillStyle = side;
    ctx.fillRect(COLS * CELL, 0, W - COLS * CELL, H);

    ctx.strokeStyle = '#ffffff10';
    ctx.lineWidth = 1;
    for (let x = 0; x <= COLS; x++) {
      ctx.beginPath(); ctx.moveTo(x * CELL + 0.5, 0); ctx.lineTo(x * CELL + 0.5, H); ctx.stroke();
    }
    for (let y = 0; y <= ROWS; y++) {
      ctx.beginPath(); ctx.moveTo(0, y * CELL + 0.5); ctx.lineTo(COLS * CELL, y * CELL + 0.5); ctx.stroke();
    }

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (grid[r][c]) {
          const flash = clearingRows && clearingRows.has(r);
          roundCell(c * CELL + 1, r * CELL + 1, CELL - 2, flash ? '#fff4c4' : grid[r][c], !flash);
        }
      }
    }

    if (current && !gameOver && !clearingRows) {
      let gy = current.y;
      while (!collides(current.cells, current.x, gy + 1)) gy++;
      for (const [x, y] of current.cells) {
        roundCell((current.x + x) * CELL + 2, (gy + y) * CELL + 2, CELL - 4, '#ffffff28');
      }
      for (const [x, y] of current.cells) {
        roundCell((current.x + x) * CELL + 1, (current.y + y) * CELL + 1, CELL - 2, current.color, true);
      }
    }

    drawPreview(nextIdx, COLS * CELL + 16, 30, 'NEXT');
    drawPreview(holdIdx, COLS * CELL + 16, 140, 'HOLD');
    ctx.fillStyle = '#e7d5f7';
    ctx.font = '700 12px Outfit, sans-serif';
    ctx.fillText(`LVL ${level}`, COLS * CELL + 16, 260);
    if (paused) {
      ctx.fillStyle = '#00000066';
      ctx.fillRect(0, 0, COLS * CELL, H);
      ctx.fillStyle = '#fff4d6';
      ctx.font = '800 28px Outfit, sans-serif';
      ctx.fillText('PAUSED', COLS * CELL / 2 - 58, H / 2);
    }
  }

  function tick(ts) {
    const dt = Math.min(100, ts - lastTime);
    lastTime = ts;
    if (clearingRows) {
      clearTimer -= dt;
      if (clearTimer <= 0) resolveClears();
      draw();
      requestAnimationFrame(tick);
      return;
    }
    if (!paused && !gameOver && current) {
      dropAcc += dt;
      const interval = Math.max(120, 720 - (level - 1) * 55);
      if (dropAcc >= interval) {
        dropAcc = 0;
        if (!move(0, 1)) {
          lockDelay += interval;
          if (lockDelay >= 380) lock();
        } else {
          lockDelay = 0;
        }
        draw();
      }
    }
    requestAnimationFrame(tick);
  }

  start();
  requestAnimationFrame(tick);
}
