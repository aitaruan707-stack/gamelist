import { makeElement, playTone } from './shared.mjs';
import { bootCozyGame } from './cozy-kit.mjs';

/** Find the Cats — ref: cream UI, pastel regions, rule chips, hearts, “找出猫咪”. */
const SIZE = 5;
const PASTELS = ['#f9a8d4', '#86efac', '#fde68a', '#93c5fd', '#d8b4fe'];

/** Fixed region map (row-major): pastel “territories” like the reference. */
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
    cozy.ui.setStatus('Find the cats: one per row & column, never adjacent.');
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
    const head = makeElement('div', { class: 'cat-headbar' }, [
      makeElement('p', { class: 'cat-level-title', text: `关卡 ${cozy.level}` }),
      makeElement('div', { class: 'cat-progress-pill' }, [
        makeElement('span', { text: '🐱' }),
        makeElement('strong', { text: `${countCats()}/5` }),
        makeElement('span', { class: 'cat-hearts', text: '❤'.repeat(Math.max(0, hearts)) })
      ])
    ]);

    const rules = makeElement('div', { class: 'cat-rules' }, [
      makeElement('span', { class: 'is-active', text: '每种颜色1只' }),
      makeElement('span', { text: '每行每列各1只' }),
      makeElement('span', { text: '猫咪不能相邻' })
    ]);

    const board = makeElement('div', { class: 'cat-board' });
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        board.append(makeElement('button', {
          type: 'button',
          class: `cat-cell${placed[r][c] ? ' has-cat' : ''}`,
          style: `background:${PASTELS[REGION[r][c]]}`,
          text: placed[r][c] ? '🐱' : '',
          'aria-label': `Row ${r + 1} Col ${c + 1}`,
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
      makeElement('p', { class: 'cat-cta', text: '找出猫咪' }),
      makeElement('p', { class: 'cat-cta-en', text: 'Find the cats' })
    ]);

    stage.append(head, rules, board, foot);
    cozy.ui.board.append(stage);
  }

  startLevel(cozy.level);
}
