import { makeElement, playTone } from './shared.mjs';
import { bootCozyGame } from './cozy-kit.mjs';

/** Relaxing Block Puzzle — 8×8 glossy candy blocks, crown score, ghost drop, Relaxing! */
const N = 8;
const PALETTE = [
  { id: 'sky', fill: '#3b9eff', hi: '#9ad0ff', lo: '#1d6fd4' },
  { id: 'orange', fill: '#ff8a3d', hi: '#ffc08a', lo: '#d45a12' },
  { id: 'lime', fill: '#4ade80', hi: '#b8f7c8', lo: '#16a34a' },
  { id: 'violet', fill: '#c084fc', hi: '#e9d5ff', lo: '#7c3aed' },
  { id: 'gold', fill: '#facc15', hi: '#fef08a', lo: '#ca8a04' },
  { id: 'rose', fill: '#fb7185', hi: '#fecdd3', lo: '#e11d48' },
  { id: 'cyan', fill: '#22d3ee', hi: '#a5f3fc', lo: '#0891b2' },
  { id: 'red', fill: '#ef4444', hi: '#fca5a5', lo: '#b91c1c' }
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
  [[1]],
  [[1, 1, 0], [0, 1, 1]],
  [[0, 1], [1, 1], [1, 0]]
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
  return [
    `background:linear-gradient(145deg,${swatch.hi} 0%,${swatch.fill} 42%,${swatch.lo} 100%)`,
    `--block-hi:${swatch.hi}`,
    `--block-fill:${swatch.fill}`,
    `--block-lo:${swatch.lo}`
  ].join(';');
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
  let sparkles = [];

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
            spawnSparkles(r, c);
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

  function spawnSparkles(aroundR = 3, aroundC = 3) {
    sparkles = Array.from({ length: 12 }, (_, i) => ({
      r: Math.max(0, Math.min(N - 1, aroundR + Math.floor(Math.random() * 3) - 1)),
      c: Math.max(0, Math.min(N - 1, aroundC + Math.floor(Math.random() * 5) - 2)),
      delay: i * 0.04,
      size: 4 + Math.random() * 6
    }));
    setTimeout(() => {
      sparkles = [];
      render();
    }, 700);
  }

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
      const midR = rows[0] ?? Math.floor(N / 2);
      const midC = cols[0] ?? Math.floor(N / 2);
      spawnSparkles(midR, midC);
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
        makeElement('span', {
          class: 'zen-crown-icon',
          'aria-hidden': 'true',
          html: `<svg viewBox="0 0 24 24" width="18" height="18"><path d="M3 17l2-9 5 4 2-6 2 6 5-4 2 9H3z" fill="#fbbf24" stroke="#b45309" stroke-width="1"/><rect x="3" y="17" width="18" height="3" rx="1" fill="#f59e0b"/></svg>`
        }),
        makeElement('strong', { text: String(best) })
      ]),
      makeElement('div', { class: 'zen-score-big', text: String(score) }),
      makeElement('button', {
        type: 'button',
        class: 'zen-gear-btn',
        'aria-label': 'Settings',
        html: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 8.2a3.8 3.8 0 100 7.6 3.8 3.8 0 000-7.6z" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M4.2 12h2.4M17.4 12h2.4M12 4.2v2.4M12 17.4v2.4M6.2 6.2l1.7 1.7M16.1 16.1l1.7 1.7M17.8 6.2l-1.7 1.7M7.9 16.1l-1.7 1.7" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>`,
        onClick: () => {
          playTone('tap');
          cozy.ui.setStatus(`Best ${best} · Level ${cozy.level} · pick a piece and ghost-drop.`);
        }
      })
    ]);

    const ghosts = ghostMap();
    const boardWrap = makeElement('div', { class: 'zen-blocks-grid-wrap' });
    const board = makeElement('div', { class: 'zen-blocks-grid', 'aria-label': '8 by 8 block board' });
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
        if (filled) {
          cell.append(makeElement('span', { class: 'zen-cell-gloss', 'aria-hidden': 'true' }));
        }
        cell.addEventListener('pointerenter', () => {
          hover = { r, c };
          if (selected != null) render();
        });
        cell.addEventListener('click', () => tryDrop(r, c));
        board.append(cell);
      }
    }
    boardWrap.append(board);

    if (sparkles.length) {
      const fx = makeElement('div', { class: 'zen-sparkle-layer', 'aria-hidden': 'true' });
      sparkles.forEach((s) => {
        fx.append(makeElement('span', {
          class: 'zen-sparkle',
          style: `left:${((s.c + 0.5) / N) * 100}%;top:${((s.r + 0.5) / N) * 100}%;width:${s.size}px;height:${s.size}px;animation-delay:${s.delay}s`
        }));
      });
      boardWrap.append(fx);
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
          const cell = makeElement('div', {
            class: `zen-piece-cell${v ? ' on' : ''}`,
            style: v ? jewelStyle(piece.swatch) : ''
          });
          if (v) cell.append(makeElement('span', { class: 'zen-cell-gloss', 'aria-hidden': 'true' }));
          line.append(cell);
        });
        el.append(line);
      });
      tray.append(el);
    });

    const vibe = makeElement('p', { class: 'zen-vibe', text: 'Relaxing!' });
    stage.append(top, boardWrap, tray, vibe);
    cozy.ui.board.append(stage);
  }

  cozy.ui.setStatus('Pick a glossy piece. Clear glowing lines.');
  render();
}
