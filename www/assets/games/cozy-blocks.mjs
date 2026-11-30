import { makeElement, playTone } from './shared.mjs';
import { bootCozyGame } from './cozy-kit.mjs';

/** Relaxing Block Puzzle — visual bar: glossy candy blocks on deep navy 10×10. */
const N = 10;
const PALETTE = [
  { id: 'sky', fill: '#3b9eff', hi: '#9ad0ff', lo: '#1d6fd4' },
  { id: 'orange', fill: '#ff8a3d', hi: '#ffc08a', lo: '#d45a12' },
  { id: 'lime', fill: '#4ade80', hi: '#b8f7c8', lo: '#16a34a' },
  { id: 'violet', fill: '#c084fc', hi: '#e9d5ff', lo: '#7c3aed' },
  { id: 'gold', fill: '#facc15', hi: '#fef08a', lo: '#ca8a04' },
  { id: 'rose', fill: '#fb7185', hi: '#fecdd3', lo: '#e11d48' },
  { id: 'cyan', fill: '#22d3ee', hi: '#a5f3fc', lo: '#0891b2' },
  { id: 'red', fill: '#f87171', hi: '#fecaca', lo: '#dc2626' }
];

const SHAPES = [
  [[1, 1], [1, 1]],
  [[1, 1, 1]],
  [[1], [1], [1]],
  [[1, 1, 1], [1, 0, 0]],
  [[1, 1], [0, 1], [0, 1]],
  [[1, 1, 1, 1]],
  [[1, 0], [1, 1], [0, 1]],
  [[1, 1, 1], [0, 1, 0]],
  [[1, 1], [1, 0]],
  [[1]]
];

function randPiece() {
  const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)].map((r) => r.slice());
  const swatch = PALETTE[Math.floor(Math.random() * PALETTE.length)];
  return { shape, swatch };
}

function canPlace(grid, shape, r0, c0) {
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) continue;
      const rr = r0 + r;
      const cc = c0 + c;
      if (rr < 0 || cc < 0 || rr >= N || cc >= N || grid[rr][cc]) return false;
    }
  }
  return true;
}

function place(grid, shape, swatch, r0, c0) {
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c]) grid[r0 + r][c0 + c] = swatch;
    }
  }
}

function jewelStyle(swatch) {
  return `background:linear-gradient(145deg,${swatch.hi} 0%,${swatch.fill} 42%,${swatch.lo} 100%);`;
}

const root = document.getElementById('game-root');
if (root) {
  root.classList.add('theme-zen-blocks');

  let grid = Array.from({ length: N }, () => Array(N).fill(null));
  let bag = [randPiece(), randPiece(), randPiece()];
  let score = 0;
  let best = Number(localStorage.getItem('zen-blocks-best') || 0);
  let clears = 0;
  let selected = null;
  let hover = null;

  const cozy = bootCozyGame(root, {
    gameId: 'cozy-blocks',
    title: 'Relaxing Block Puzzle',
    stats: [
      { id: 'crowns', label: 'Crowns', value: String(best) },
      { id: 'score', label: 'Score', value: '0' },
      { id: 'level', label: 'Level', value: '1' }
    ],
    controls: [
      {
        id: 'new',
        label: 'New bag',
        primary: true,
        onClick: () => {
          bag = [randPiece(), randPiece(), randPiece()];
          selected = null;
          hover = null;
          render();
        }
      }
    ]
  });

  const handlers = {
    undo: () => cozy.ui.setStatus('Time Ribbon — soft rewind is ready next clear.'),
    shuffle: () => {
      bag = [randPiece(), randPiece(), randPiece()];
      selected = null;
      playTone('match');
      render();
    },
    hint: () => cozy.ui.setStatus('Hint: keep a flat bottom row for the long bar.'),
    hammer: () => {
      for (let r = N - 1; r >= 0; r--) {
        for (let c = 0; c < N; c++) {
          if (grid[r][c]) {
            grid[r][c] = null;
            playTone('clear');
            cozy.ui.burst(undefined, undefined, '#fde68a', 12);
            render();
            return;
          }
        }
      }
    },
    continue: () => {
      bag = [randPiece(), randPiece(), randPiece()];
      selected = null;
      render();
    }
  };
  cozy.refreshItems(handlers);
  cozy.armBoosterOffers(handlers);

  function clearLines() {
    const rows = [];
    const cols = [];
    for (let r = 0; r < N; r++) if (grid[r].every(Boolean)) rows.push(r);
    for (let c = 0; c < N; c++) if (grid.every((row) => row[c])) cols.push(c);
    for (const r of rows) grid[r] = Array(N).fill(null);
    for (const c of cols) for (let r = 0; r < N; r++) grid[r][c] = null;
    const n = rows.length + cols.length;
    if (n) {
      clears += n;
      score += n * 100 * cozy.level + (n >= 2 ? 120 : 0);
      if (score > best) {
        best = score;
        localStorage.setItem('zen-blocks-best', String(best));
      }
      playTone(n >= 2 ? 'win' : 'clear');
      cozy.ui.burst(undefined, undefined, '#fde68a', 14 + n * 6);
      cozy.ui.floatText(n >= 3 ? 'Amazing!' : n >= 2 ? 'Sweet clear!' : 'Clear!', n >= 2 ? 'win' : 'good');
      cozy.ui.pulseBoard();
    }
    return n;
  }

  function anyFit() {
    return bag.some((p) => {
      if (!p) return false;
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (canPlace(grid, p.shape, r, c)) return true;
      return false;
    });
  }

  async function afterPlace() {
    clearLines();
    if (bag.every((p) => !p)) {
      bag = [randPiece(), randPiece(), randPiece()];
      const next = await cozy.completeLevel({ baseCoins: 60 + clears * 12, handlers });
      cozy.ui.setStat('level', next);
      grid = Array.from({ length: N }, () => Array(N).fill(null));
      clears = 0;
      score = 0;
      cozy.armBoosterOffers(handlers);
      cozy.refreshItems(handlers);
    } else if (!anyFit()) {
      cozy.ui.setStatus('No fit — Fresh Breeze or Second Chance keeps the calm going.');
      playTone('bad');
      cozy.ui.shake(1);
    }
    render();
  }

  async function tryDrop(r, c) {
    if (selected == null) return;
    const piece = bag[selected];
    if (!piece || !canPlace(grid, piece.shape, r, c)) {
      playTone('bad');
      return;
    }
    place(grid, piece.shape, piece.swatch, r, c);
    bag[selected] = null;
    selected = null;
    hover = null;
    playTone('drop');
    await afterPlace();
  }

  function ghostMap() {
    const map = new Map();
    if (selected == null || !hover || !bag[selected]) return map;
    const piece = bag[selected];
    const ok = canPlace(grid, piece.shape, hover.r, hover.c);
    for (let r = 0; r < piece.shape.length; r++) {
      for (let c = 0; c < piece.shape[r].length; c++) {
        if (!piece.shape[r][c]) continue;
        map.set(`${hover.r + r},${hover.c + c}`, ok ? 'valid' : 'invalid');
      }
    }
    return map;
  }

  function render() {
    cozy.ui.setStat('level', cozy.level);
    cozy.ui.setStat('score', score);
    cozy.ui.setStat('crowns', best);
    cozy.ui.board.innerHTML = '';

    const stage = makeElement('div', { class: 'zen-blocks-stage' });
    const top = makeElement('div', { class: 'zen-blocks-top' }, [
      makeElement('div', { class: 'zen-crown' }, [
        makeElement('span', { class: 'zen-crown-icon', text: '👑', 'aria-hidden': 'true' }),
        makeElement('strong', { text: String(best) })
      ]),
      makeElement('div', { class: 'zen-score-big', text: String(score) }),
      makeElement('div', { class: 'zen-level-pill', text: `Lv ${cozy.level}` })
    ]);

    const ghosts = ghostMap();
    const board = makeElement('div', { class: 'zen-blocks-grid', 'aria-label': '10 by 10 block board' });
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const key = `${r},${c}`;
        const filled = grid[r][c];
        const ghost = ghosts.get(key);
        const cell = makeElement('button', {
          type: 'button',
          class: `zen-cell${filled ? ' has' : ''}${ghost ? ` ghost-${ghost}` : ''}`,
          style: filled ? jewelStyle(filled) : '',
          'aria-label': `Row ${r + 1} column ${c + 1}`,
          dataset: { r: String(r), c: String(c) }
        });
        cell.addEventListener('pointerenter', () => {
          hover = { r, c };
          if (selected != null) render();
        });
        cell.addEventListener('click', () => tryDrop(r, c));
        board.append(cell);
      }
    }

    const tray = makeElement('div', { class: 'zen-tray' });
    bag.forEach((piece, idx) => {
      if (!piece) {
        tray.append(makeElement('div', { class: 'zen-piece is-empty', 'aria-hidden': 'true' }));
        return;
      }
      const el = makeElement('button', {
        type: 'button',
        class: `zen-piece${selected === idx ? ' is-selected' : ''}`,
        'aria-label': `Piece ${idx + 1}`,
        'aria-pressed': String(selected === idx)
      });
      el.addEventListener('click', () => {
        selected = selected === idx ? null : idx;
        playTone('tap');
        cozy.ui.setStatus(selected == null ? 'Pick a glossy piece.' : 'Hover the board — drop on the glowing ghost.');
        render();
      });
      piece.shape.forEach((row) => {
        const line = makeElement('div', { class: 'zen-piece-row' });
        row.forEach((v) => {
          line.append(makeElement('div', {
            class: `zen-piece-cell${v ? ' on' : ''}`,
            style: v ? jewelStyle(piece.swatch) : ''
          }));
        });
        el.append(line);
      });
      tray.append(el);
    });

    const vibe = makeElement('p', { class: 'zen-vibe', text: 'Relaxing!' });
    stage.append(top, board, tray, vibe);
    cozy.ui.board.append(stage);
  }

  cozy.ui.setStatus('Drag soft candy blocks. Clear glowing lines.');
  render();
}
