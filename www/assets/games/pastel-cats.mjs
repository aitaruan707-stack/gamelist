import { makeElement, playTone } from './shared.mjs';
import { bootCozyGame } from './cozy-kit.mjs';

/** Find the Cats — cream UI, pastel regions, rule chips, hearts, paw-hill footer. */
const SIZE = 5;
/** Soft pastels matching the reference: pink / mint / peach / sky / lilac. */
const PASTELS = ['#f9a8d4', '#fcd34d', '#93c5fd', '#86efac', '#d8b4fe'];

/** Fixed region map (row-major): contiguous pastel territories. */
const REGION = [
  [0, 1, 1, 2, 4],
  [0, 1, 2, 2, 4],
  [0, 2, 2, 3, 4],
  [0, 2, 3, 3, 4],
  [0, 3, 3, 3, 4]
];

function emptyBoard() {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(false));
}

function tuxedoCatSvg(size = 28) {
  return `<svg class="cat-face-svg" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
    <ellipse cx="32" cy="36" rx="22" ry="20" fill="#1e1b4b"/>
    <ellipse cx="32" cy="40" rx="14" ry="12" fill="#f8fafc"/>
    <path d="M12 28 L18 8 L28 26 Z" fill="#1e1b4b"/>
    <path d="M52 28 L46 8 L36 26 Z" fill="#1e1b4b"/>
    <path d="M16 24 L20 12 L26 24 Z" fill="#fda4af"/>
    <path d="M48 24 L44 12 L38 24 Z" fill="#fda4af"/>
    <circle cx="24" cy="34" r="3.2" fill="#0f172a"/>
    <circle cx="40" cy="34" r="3.2" fill="#0f172a"/>
    <circle cx="25.2" cy="33" r="1" fill="#fff"/>
    <circle cx="41.2" cy="33" r="1" fill="#fff"/>
    <ellipse cx="32" cy="40" rx="3" ry="2.2" fill="#fb7185"/>
    <path d="M32 42 v6" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M18 40 H10 M18 44 H8 M46 40 H54 M46 44 H56" stroke="#64748b" stroke-width="1.4" stroke-linecap="round"/>
  </svg>`;
}

function heartSvg(on) {
  return `<svg class="cat-heart-svg${on ? '' : ' is-off'}" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 21s-7.2-4.35-9.6-8.55C.6 9.3 2.1 5.4 5.7 4.5c1.95-.5 3.9.3 5.1 1.8 1.2-1.5 3.15-2.3 5.1-1.8 3.6.9 5.1 4.8 3.3 7.95C19.2 16.65 12 21 12 21z"
      fill="${on ? '#ef4444' : '#e2e8f0'}"/>
  </svg>`;
}

const root = document.getElementById('game-root');
if (root) {
  root.classList.add('theme-pastel-cats');

  let placed = emptyBoard();
  let hearts = 3;

  const cozy = bootCozyGame(root, {
    gameId: 'pastel-cats',
    title: 'Find the Cats',
    stats: [
      { id: 'level', label: 'Level', value: '1' },
      { id: 'cats', label: 'Cats', value: '0/5' },
      { id: 'hearts', label: 'Hearts', value: '❤❤❤' }
    ],
    controls: [
      {
        id: 'clear',
        label: 'Clear',
        onClick: () => {
          placed = emptyBoard();
          render();
        }
      },
      {
        id: 'check',
        label: 'Check',
        primary: true,
        onClick: () => check()
      }
    ]
  });

  const handlers = {
    hint: () => {
      for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
          if (placed[r][c]) continue;
          placed[r][c] = true;
          if (isValidPartial() && countCats() <= 5) {
            playTone('star');
            cozy.ui.setStatus(`Hint placed a cat on row ${r + 1}.`);
            render();
            return;
          }
          placed[r][c] = false;
        }
      }
      cozy.ui.setStatus('No safe hint cell right now — clear a crowded row.');
    },
    undo: () => {
      for (let r = SIZE - 1; r >= 0; r--) {
        for (let c = SIZE - 1; c >= 0; c--) {
          if (placed[r][c]) {
            placed[r][c] = false;
            playTone('tap');
            render();
            return;
          }
        }
      }
    },
    continue: () => {
      hearts = 3;
      startLevel(cozy.level);
    }
  };
  cozy.refreshItems(handlers);

  function startLevel(level) {
    cozy.setLevel(level);
    placed = emptyBoard();
    hearts = 3;
    cozy.armBoosterOffers(handlers);
    cozy.refreshItems(handlers);
    cozy.ui.setStatus('Find the cats: one per color, row & column — never adjacent.');
    render();
  }

  function countCats() {
    let n = 0;
    for (const row of placed) for (const v of row) if (v) n += 1;
    return n;
  }

  function isAdjacent(r, c) {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const rr = r + dr;
        const cc = c + dc;
        if (rr < 0 || cc < 0 || rr >= SIZE || cc >= SIZE) continue;
        if (placed[rr][cc]) return true;
      }
    }
    return false;
  }

  function isValidPartial() {
    const rows = Array(SIZE).fill(0);
    const cols = Array(SIZE).fill(0);
    const colors = Array(5).fill(0);
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (!placed[r][c]) continue;
        rows[r] += 1;
        cols[c] += 1;
        colors[REGION[r][c]] += 1;
        if (rows[r] > 1 || cols[c] > 1 || colors[REGION[r][c]] > 1) return false;
        if (isAdjacent(r, c)) return false;
      }
    }
    return true;
  }

  function isSolved() {
    if (countCats() !== 5) return false;
    if (!isValidPartial()) return false;
    const rows = Array(SIZE).fill(0);
    const cols = Array(SIZE).fill(0);
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (!placed[r][c]) continue;
        rows[r] += 1;
        cols[c] += 1;
      }
    }
    return rows.every((n) => n === 1) && cols.every((n) => n === 1);
  }

  function check() {
    if (isSolved()) {
      playTone('win');
      cozy.ui.burst(undefined, undefined, '#fda4af', 18);
      cozy.completeLevel({ baseCoins: 80 + cozy.level * 4, handlers }).then(startLevel);
      return;
    }
    hearts -= 1;
    playTone('bad');
    cozy.ui.shake(1);
    cozy.ui.setStatus(hearts > 0 ? 'Not quite — hearts left.' : 'Out of hearts — use Second Chance.');
    if (hearts <= 0) {
      cozy.ui.showBanner('Hearts empty', [{ label: 'Retry', onClick: () => startLevel(cozy.level) }]);
    }
    render();
  }

  function render() {
    cozy.ui.setStat('level', cozy.level);
    cozy.ui.setStat('cats', `${countCats()}/5`);
    cozy.ui.setStat('hearts', '❤'.repeat(Math.max(0, hearts)) || '0');
    cozy.ui.board.innerHTML = '';

    const stage = makeElement('div', { class: 'cat-stage' });

    const nav = makeElement('div', { class: 'cat-nav' }, [
      makeElement('button', {
        type: 'button',
        class: 'cat-nav-btn',
        'aria-label': 'Back',
        html: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="#64748b" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
        onClick: () => {
          playTone('tap');
          if (window.history.length > 1) window.history.back();
        }
      }),
      makeElement('p', { class: 'cat-level-title', text: `关卡 ${cozy.level}` }),
      makeElement('button', {
        type: 'button',
        class: 'cat-nav-btn',
        'aria-label': 'Settings',
        html: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 8.4a3.6 3.6 0 100 7.2 3.6 3.6 0 000-7.2z" fill="none" stroke="#64748b" stroke-width="2"/><path d="M4.5 12h2.2M17.3 12h2.2M12 4.5v2.2M12 17.3v2.2M6.4 6.4l1.6 1.6M16 16l1.6 1.6M17.6 6.4L16 8M8 16l-1.6 1.6" stroke="#64748b" stroke-width="2" stroke-linecap="round"/></svg>`,
        onClick: () => {
          playTone('tap');
          cozy.ui.setStatus(`Level ${cozy.level} · place 5 cats without breaking the rules.`);
        }
      })
    ]);

    const heartsHtml = [0, 1, 2].map((i) => heartSvg(i < hearts)).join('');
    const progress = makeElement('div', { class: 'cat-progress-pill' }, [
      makeElement('span', { class: 'cat-progress-icon', html: tuxedoCatSvg(22) }),
      makeElement('strong', { text: `${countCats()}/5` }),
      makeElement('span', { class: 'cat-hearts', html: heartsHtml })
    ]);

    const rules = makeElement('div', { class: 'cat-rules' }, [
      makeElement('span', { class: 'is-active', text: '每种颜色1只' }),
      makeElement('span', { text: '每行每列各1只' }),
      makeElement('span', { text: '猫咪不能相邻' })
    ]);

    const board = makeElement('div', { class: 'cat-board' });
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const on = placed[r][c];
        board.append(makeElement('button', {
          type: 'button',
          class: `cat-cell${on ? ' has-cat' : ''}`,
          style: `background:${PASTELS[REGION[r][c]]}`,
          html: on ? tuxedoCatSvg(30) : '',
          'aria-label': `Row ${r + 1} Col ${c + 1}`,
          'aria-pressed': String(on),
          onClick: () => {
            placed[r][c] = !placed[r][c];
            playTone('tap');
            if (placed[r][c] && !isValidPartial()) {
              cozy.ui.setStatus('That breaks a rule — try another cell.');
            }
            render();
            if (isSolved()) check();
          }
        }));
      }
    }

    const foot = makeElement('div', { class: 'cat-foot-hill' }, [
      makeElement('span', { class: 'cat-ear-peek', 'aria-hidden': 'true' }),
      makeElement('p', { class: 'cat-cta', text: '找出猫咪' }),
      makeElement('p', { class: 'cat-cta-en', text: 'Find the Cats' })
    ]);

    stage.append(nav, progress, rules, board, foot);
    cozy.ui.board.append(stage);
  }

  startLevel(cozy.level);
}
