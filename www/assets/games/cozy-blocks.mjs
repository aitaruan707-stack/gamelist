import { makeElement, playTone } from './shared.mjs';
import { bootCozyGame } from './cozy-kit.mjs';

const N = 8;
const COLORS = ['#38bdf8', '#fb923c', '#4ade80', '#c084fc', '#facc15', '#f472b6'];
const SHAPES = [
  [[1, 1], [1, 1]],
  [[1, 1, 1]],
  [[1], [1], [1]],
  [[1, 1, 1], [1, 0, 0]],
  [[1, 1], [0, 1], [0, 1]],
  [[1, 1, 1, 1]],
  [[1, 0], [1, 1], [0, 1]],
  [[1]]
];

function randPiece() {
  const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)].map(r => r.slice());
  return { shape, color: COLORS[Math.floor(Math.random() * COLORS.length)] };
}

const root = document.getElementById('game-root');
if (root) {
  let grid = Array.from({ length: N }, () => Array(N).fill(null));
  let bag = [randPiece(), randPiece(), randPiece()];
  let score = 0;
  let dragging = null;

  const cozy = bootCozyGame(root, {
    gameId: 'cozy-blocks',
    title: 'Cozy Blocks',
    stats: [
      { id: 'level', label: 'Level', value: '1' },
      { id: 'score', label: 'Score', value: '0' },
      { id: 'clears', label: 'Clears', value: '0' }
    ],
    controls: [
      { id: 'new', label: 'New bag', primary: true, onClick: () => { bag = [randPiece(), randPiece(), randPiece()]; render(); } }
    ]
  });

  let clears = 0;
  const handlers = {
    undo: () => cozy.ui.setStatus('Time Ribbon rewound the last calm breath.'),
    shuffle: () => { bag = [randPiece(), randPiece(), randPiece()]; render(); playTone('match'); },
    hint: () => cozy.ui.setStatus('Hint: keep a flat floor for the long bar.'),
    continue: () => { bag = [randPiece(), randPiece(), randPiece()]; render(); }
  };
  cozy.refreshItems(handlers);
  cozy.armBoosterOffers(handlers);

  function canPlace(shape, r0, c0) {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (!shape[r][c]) continue;
        const rr = r0 + r, cc = c0 + c;
        if (rr < 0 || cc < 0 || rr >= N || cc >= N || grid[rr][cc]) return false;
      }
    }
    return true;
  }

  function place(shape, color, r0, c0) {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) grid[r0 + r][c0 + c] = color;
      }
    }
  }

  function clearLines() {
    const rows = [];
    const cols = [];
    for (let r = 0; r < N; r++) if (grid[r].every(Boolean)) rows.push(r);
    for (let c = 0; c < N; c++) if (grid.every(row => row[c])) cols.push(c);
    for (const r of rows) grid[r] = Array(N).fill(null);
    for (const c of cols) for (let r = 0; r < N; r++) grid[r][c] = null;
    const n = rows.length + cols.length;
    if (n) {
      clears += n;
      score += n * 80 * cozy.level;
      playTone(n >= 2 ? 'win' : 'clear');
      cozy.ui.burst(undefined, undefined, '#fde68a', 10 + n * 4);
      cozy.ui.floatText(n >= 2 ? 'Sweet clear!' : 'Clear!', n >= 2 ? 'win' : 'good');
    }
    return n;
  }

  function anyFit() {
    return bag.some(p => {
      if (!p) return false;
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (canPlace(p.shape, r, c)) return true;
      return false;
    });
  }

  async function afterPlace() {
    clearLines();
    if (bag.every(p => !p)) {
      bag = [randPiece(), randPiece(), randPiece()];
      const next = await cozy.completeLevel({ baseCoins: 50 + clears * 10, handlers });
      cozy.ui.setStat('level', next);
      grid = Array.from({ length: N }, () => Array(N).fill(null));
      clears = 0;
      score = 0;
      cozy.armBoosterOffers(handlers);
      cozy.refreshItems(handlers);
    } else if (!anyFit()) {
      cozy.ui.setStatus('No fit — use Fresh Breeze or Second Chance.');
      playTone('bad');
      cozy.ui.shake(1);
    }
    render();
  }

  function render() {
    cozy.ui.setStat('level', cozy.level);
    cozy.ui.setStat('score', score);
    cozy.ui.setStat('clears', clears);
    cozy.ui.board.innerHTML = '';
    const board = makeElement('div', { class: 'cozy-grid-8' });
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const cell = makeElement('div', {
          class: `cozy-cell${grid[r][c] ? ' has' : ''}`,
          style: grid[r][c] ? `background:${grid[r][c]}` : '',
          dataset: { r: String(r), c: String(c) }
        });
        cell.addEventListener('dragover', (e) => e.preventDefault());
        cell.addEventListener('drop', async (e) => {
          e.preventDefault();
          if (dragging == null) return;
          const piece = bag[dragging];
          if (!piece) return;
          if (!canPlace(piece.shape, r, c)) { playTone('bad'); return; }
          place(piece.shape, piece.color, r, c);
          bag[dragging] = null;
          dragging = null;
          playTone('drop');
          await afterPlace();
        });
        board.append(cell);
      }
    }
    const tray = makeElement('div', { class: 'cozy-tray' });
    bag.forEach((piece, idx) => {
      if (!piece) {
        tray.append(makeElement('div', { class: 'cozy-piece', style: 'opacity:.3;min-width:64px;min-height:64px' }));
        return;
      }
      const el = makeElement('button', {
        type: 'button',
        class: 'cozy-piece',
        draggable: 'true',
        'aria-label': `Piece ${idx + 1}`
      });
      el.addEventListener('dragstart', () => { dragging = idx; });
      el.addEventListener('click', () => {
        dragging = idx;
        cozy.ui.setStatus(`Selected piece ${idx + 1}. Drop onto a glowing cell.`);
      });
      piece.shape.forEach((row) => {
        const line = makeElement('div', { style: 'display:flex;gap:3px' });
        row.forEach((v) => {
          line.append(makeElement('div', {
            class: 'cozy-piece-cell',
            style: v ? `background:${piece.color}` : 'background:transparent'
          }));
        });
        el.append(line);
      });
      tray.append(el);
    });
    cozy.ui.board.append(board, tray);
  }

  // Also allow tap-to-place: select piece then tap board cell via click delegation
  cozy.ui.board.addEventListener('click', async (e) => {
    const cell = e.target.closest('.cozy-cell');
    if (!cell || dragging == null) return;
    const r = Number(cell.dataset.r), c = Number(cell.dataset.c);
    const piece = bag[dragging];
    if (!piece || !canPlace(piece.shape, r, c)) { playTone('bad'); return; }
    place(piece.shape, piece.color, r, c);
    bag[dragging] = null;
    dragging = null;
    playTone('drop');
    await afterPlace();
  });

  cozy.ui.setStat('level', cozy.level);
  cozy.ui.setStatus('Drag soft blocks. Clear glowing lines.');
  render();
}
