import { makeElement, playTone } from './shared.mjs';
import { bootCozyGame } from './cozy-kit.mjs';

const PASTELS = ['#fda4af', '#86efac', '#93c5fd', '#fde68a', '#d8b4fe'];
const SIZE = 5;

function solutionFor(level) {
  // Place 5 cats: one per row/col, no adjacent (including diagonal) — like a spaced permutation
  const patterns = [
    [0, 2, 4, 1, 3],
    [1, 3, 0, 2, 4],
    [2, 4, 1, 3, 0],
    [4, 1, 3, 0, 2],
    [3, 0, 2, 4, 1]
  ];
  return patterns[(level - 1) % patterns.length];
}

const root = document.getElementById('game-root');
if (root) {
  let placed = Array.from({ length: SIZE }, () => Array(SIZE).fill(false));
  let target = solutionFor(1);
  let hearts = 3;

  const cozy = bootCozyGame(root, {
    gameId: 'pastel-cats',
    title: 'Pastel Cats',
    stats: [
      { id: 'level', label: 'Level', value: '1' },
      { id: 'cats', label: 'Cats', value: '0/5' },
      { id: 'hearts', label: 'Hearts', value: '3' }
    ],
    controls: [
      { id: 'clear', label: 'Clear', onClick: () => { placed = Array.from({ length: SIZE }, () => Array(SIZE).fill(false)); render(); } },
      { id: 'check', label: 'Check', primary: true, onClick: check }
    ]
  });
  const handlers = {
    hint: () => {
      for (let r = 0; r < SIZE; r++) {
        const c = target[r];
        if (!placed[r][c]) {
          placed[r][c] = true;
          playTone('star');
          cozy.ui.setStatus(`Hint placed a cat on row ${r + 1}.`);
          render();
          return;
        }
      }
    },
    undo: () => {
      for (let r = SIZE - 1; r >= 0; r--) for (let c = SIZE - 1; c >= 0; c--) {
        if (placed[r][c]) { placed[r][c] = false; render(); return; }
      }
    },
    continue: () => { hearts = 3; startLevel(cozy.level); }
  };
  cozy.refreshItems(handlers);

  function startLevel(level) {
    cozy.setLevel(level);
    target = solutionFor(level);
    placed = Array.from({ length: SIZE }, () => Array(SIZE).fill(false));
    hearts = 3;
    cozy.armBoosterOffers(handlers);
    cozy.refreshItems(handlers);
    cozy.ui.setStatus('Find the cats: one per row/column, never adjacent.');
    render();
  }

  function countCats() {
    return placed.flat().filter(Boolean).length;
  }

  function adjacentOk() {
    const cells = [];
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) if (placed[r][c]) cells.push([r, c]);
    for (let i = 0; i < cells.length; i++) {
      for (let j = i + 1; j < cells.length; j++) {
        if (Math.abs(cells[i][0] - cells[j][0]) <= 1 && Math.abs(cells[i][1] - cells[j][1]) <= 1) return false;
      }
    }
    return true;
  }

  function matchesSolution() {
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const should = target[r] === c;
        if (placed[r][c] !== should) return false;
      }
    }
    return true;
  }

  function check() {
    if (countCats() !== 5 || !adjacentOk()) {
      hearts -= 1;
      playTone('bad');
      cozy.ui.shake(1);
      cozy.ui.setStatus(hearts > 0 ? 'Not quite — hearts left.' : 'Out of hearts — use Second Chance.');
      if (hearts <= 0) cozy.ui.showBanner('Hearts empty', [{ label: 'Retry', onClick: () => startLevel(cozy.level) }]);
      render();
      return;
    }
    if (matchesSolution() || (countCats() === 5 && adjacentOk() && onePerRowCol())) {
      playTone('win');
      cozy.completeLevel({ baseCoins: 80 + cozy.level * 4, handlers }).then(startLevel);
    } else {
      hearts -= 1;
      playTone('bad');
      cozy.ui.setStatus('Cute try — rules not fully met.');
      render();
    }
  }

  function onePerRowCol() {
    for (let r = 0; r < SIZE; r++) if (placed[r].filter(Boolean).length !== 1) return false;
    for (let c = 0; c < SIZE; c++) if (placed.map(row => row[c]).filter(Boolean).length !== 1) return false;
    return true;
  }

  function render() {
    cozy.ui.setStat('level', cozy.level);
    cozy.ui.setStat('cats', `${countCats()}/5`);
    cozy.ui.setStat('hearts', '❤'.repeat(Math.max(0, hearts)) || '0');
    cozy.ui.board.innerHTML = '';
    const rules = makeElement('div', { class: 'cat-rules' }, [
      makeElement('span', { text: '每种颜色思路 · 1 / row-col' }),
      makeElement('span', { text: '每行每列各1只' }),
      makeElement('span', { text: '猫咪不能相邻' })
    ]);
    const board = makeElement('div', { class: 'cat-board' });
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        board.append(makeElement('button', {
          type: 'button',
          class: 'cat-cell',
          style: `background:${PASTELS[(r + c) % PASTELS.length]}`,
          text: placed[r][c] ? '🐱' : '',
          'aria-label': `Row ${r + 1} Col ${c + 1}`,
          onClick: () => {
            placed[r][c] = !placed[r][c];
            playTone('tap');
            render();
          }
        }));
      }
    }
    cozy.ui.board.append(rules, board);
  }

  startLevel(cozy.level);
}
