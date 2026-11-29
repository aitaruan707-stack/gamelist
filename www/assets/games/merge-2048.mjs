import { loadState, saveState, makeElement, createGameFrame, bindBoardKeys, playTone } from './shared.mjs';

const N = 4;

function rotateCW(board) {
  return Array.from({ length: N }, (_, r) => Array.from({ length: N }, (_, c) => board[N - 1 - c][r]));
}

function canMove(board) {
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (board[r][c] === 0) return true;
      if (r + 1 < N && board[r][c] === board[r + 1][c]) return true;
      if (c + 1 < N && board[r][c] === board[r][c + 1]) return true;
    }
  }
  return false;
}

function spawnTile(board) {
  const empties = [];
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (board[r][c] === 0) empties.push([r, c]);
  if (!empties.length) return null;
  const [r, c] = empties[Math.floor(Math.random() * empties.length)];
  board[r][c] = Math.random() < 0.9 ? 2 : 4;
  return `${r},${c}`;
}

const root = document.getElementById('game-root');
if (root) {
  const saved = loadState('merge-2048', { best: 0, board: null, score: 0, wonShown: false });
  let board = Array.isArray(saved.board) && saved.board.length === N ? saved.board : null;
  let score = saved.score || 0;
  let best = saved.best || 0;
  let wonShown = !!saved.wonShown;
  let history = [];
  let spawnedKey = null;
  let mergedKeys = new Set();

  const ui = createGameFrame(root, {
    title: '2048 Lantern Merge',
    stats: [
      { id: 'score', label: 'Score', value: String(score) },
      { id: 'best', label: 'Best', value: String(best) },
      { id: 'max', label: 'Top Tile', value: '2' }
    ],
    controls: [
      { id: 'undo', label: 'Undo', onClick: undo },
      { id: 'new', label: 'New game', primary: true, onClick: start }
    ]
  });

  // Directional controls for reliable one-handed mobile play
  const dpad = makeElement('div', { class: 'dpad-controls', 'aria-label': 'Slide direction buttons' }, [
    makeElement('span', { class: 'dpad-spacer' }),
    makeElement('button', { type: 'button', class: 'game-btn', text: '↑', 'aria-label': 'Slide up', onClick: () => move('up') }),
    makeElement('span', { class: 'dpad-spacer' }),
    makeElement('button', { type: 'button', class: 'game-btn', text: '←', 'aria-label': 'Slide left', onClick: () => move('left') }),
    makeElement('button', { type: 'button', class: 'game-btn', text: '↓', 'aria-label': 'Slide down', onClick: () => move('down') }),
    makeElement('button', { type: 'button', class: 'game-btn', text: '→', 'aria-label': 'Slide right', onClick: () => move('right') })
  ]);
  ui.footerControls.append(dpad);

  function persist() {
    saveState('merge-2048', { best, board, score, wonShown });
  }

  function start() {
    board = Array.from({ length: N }, () => Array(N).fill(0));
    spawnTile(board);
    spawnedKey = spawnTile(board);
    mergedKeys = new Set();
    score = 0;
    wonShown = false;
    history = [];
    ui.hideBanner();
    ui.setStatus('New board ready. Slide tiles to merge up to 2048.');
    persist();
    render();
  }

  function move(dir) {
    const rotations = { left: 0, down: 1, right: 2, up: 3 }[dir];
    if (rotations === undefined) return;

    let work = board.map(r => r.slice());
    for (let i = 0; i < rotations; i++) work = rotateCW(work);

    let gained = 0;
    let changed = false;
    const mergeMarks = Array.from({ length: N }, () => Array(N).fill(false));
    const slid = work.map((row, r) => {
      const nonZero = row.filter(v => v !== 0);
      const out = [];
      for (let i = 0; i < nonZero.length; i++) {
        if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
          const merged = nonZero[i] * 2;
          mergeMarks[r][out.length] = true;
          out.push(merged);
          gained += merged;
          i++;
        } else {
          out.push(nonZero[i]);
        }
      }
      while (out.length < N) out.push(0);
      if (out.some((v, c) => v !== work[r][c])) changed = true;
      return out;
    });
    if (!changed) return;

    let nextBoard = slid;
    let nextMarks = mergeMarks;
    for (let i = 0; i < (4 - rotations) % 4; i++) {
      nextBoard = rotateCW(nextBoard);
      nextMarks = rotateCW(nextMarks);
    }

    history.push({ board: board.map(r => r.slice()), score });
    if (history.length > 10) history.shift();

    board = nextBoard;
    score += gained;
    best = Math.max(best, score);
    mergedKeys = new Set();
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (nextMarks[r][c]) mergedKeys.add(`${r},${c}`);
    spawnedKey = spawnTile(board);
    persist();

    const maxTile = Math.max(...board.flat());
    if (gained) {
      playTone(gained >= 64 ? 'clear' : 'match');
      ui.floatText(`+${gained}`, gained >= 128 ? 'win' : 'good');
      ui.burst(undefined, undefined, '#fbbf24', Math.min(18, 8 + Math.log2(gained)));
    } else {
      playTone('tap');
    }

    if (maxTile >= 2048 && !wonShown) {
      wonShown = true;
      persist();
      ui.setStatus('2048 lantern reached — keep going if you like.', 'win');
      ui.celebrateWin('You built the 2048 Lantern tile!', [
        { label: 'Keep playing', onClick: () => ui.hideBanner() },
        { label: 'New game', onClick: start }
      ], 3);
    } else if (!canMove(board)) {
      playTone('bad');
      ui.shake(1);
      ui.setStatus(`No moves left. Final score: ${score}.`);
      ui.showBanner(`Game over · Score ${score}`, [
        { label: 'Undo', onClick: undo },
        { label: 'New game', onClick: start }
      ]);
    } else {
      ui.setStatus(gained ? `Merged +${gained} · score ${score}` : `Slid ${dir}.`);
    }
    render();
  }

  function undo() {
    if (!history.length) return;
    const prev = history.pop();
    board = prev.board;
    score = prev.score;
    ui.hideBanner();
    persist();
    ui.setStatus('Undid last slide.');
    render();
  }

  // Touch swipe inside board
  let touchStart = null;
  ui.board.addEventListener('pointerdown', (e) => {
    touchStart = { x: e.clientX, y: e.clientY };
  });
  ui.board.addEventListener('pointerup', (e) => {
    if (!touchStart) return;
    const dx = e.clientX - touchStart.x;
    const dy = e.clientY - touchStart.y;
    touchStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return;
    if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
    else move(dy > 0 ? 'down' : 'up');
  });

  bindBoardKeys(ui.board, (event) => {
    const k = event.key.toLowerCase();
    if (event.key === 'ArrowLeft' || k === 'a') move('left');
    else if (event.key === 'ArrowRight' || k === 'd') move('right');
    else if (event.key === 'ArrowUp' || k === 'w') move('up');
    else if (event.key === 'ArrowDown' || k === 's') move('down');
    else return false;
    return true;
  });

  function render() {
    const maxTile = Math.max(...board.flat());
    ui.setStat('score', score);
    ui.setStat('best', best);
    ui.setStat('max', maxTile);
    ui.actions.undo.disabled = history.length === 0;
    ui.board.innerHTML = '';

    const el = makeElement('div', { class: 'board-2048' });
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const v = board[r][c];
        const key = `${r},${c}`;
        const cls = [
          'tile-2048',
          v > 2048 ? 'is-big' : '',
          key === spawnedKey ? 'is-new' : '',
          mergedKeys.has(key) ? 'is-merged' : ''
        ].filter(Boolean).join(' ');
        el.append(makeElement('div', {
          class: cls,
          'data-v': String(v),
          text: v ? String(v) : ''
        }));
      }
    }
    ui.board.append(el);
  }

  if (!board) start();
  else render();
}
