import { makeElement, playTone } from './shared.mjs';
import { bootCozyGame } from './cozy-kit.mjs';

function shuffled(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function basePattern(r, c) {
  return (3 * (r % 3) + Math.floor(r / 3) + c) % 9;
}

function generate(level) {
  const rows = shuffled([0, 1, 2]);
  const cols = shuffled([0, 1, 2]);
  const bands = shuffled([0, 1, 2]);
  const stacks = shuffled([0, 1, 2]);
  const nums = shuffled([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const sol = Array.from({ length: 9 }, (_, r) => Array.from({ length: 9 }, (_, c) => {
    const rr = bands[Math.floor(r / 3)] * 3 + rows[r % 3];
    const cc = stacks[Math.floor(c / 3)] * 3 + cols[c % 3];
    return nums[basePattern(rr, cc)];
  }));
  const puzzle = sol.map(row => row.slice());
  const holes = Math.min(52, 36 + Math.floor(level / 2));
  let removed = 0;
  while (removed < holes) {
    const r = Math.floor(Math.random() * 9);
    const c = Math.floor(Math.random() * 9);
    if (puzzle[r][c] === 0) continue;
    puzzle[r][c] = 0;
    removed++;
  }
  return { sol, puzzle };
}

const root = document.getElementById('game-root');
if (root) {
  let data = generate(1);
  let board = data.puzzle.map(r => r.slice());
  let fixed = data.puzzle.map(r => r.map(v => v !== 0));
  let sel = [0, 0];
  let notesOn = false;
  let mistakes = 0;

  const cozy = bootCozyGame(root, {
    gameId: 'lantern-sudoku',
    title: 'Lantern Sudoku',
    stats: [
      { id: 'level', label: 'Level', value: '1' },
      { id: 'mistakes', label: 'Mistakes', value: '0/3' },
      { id: 'score', label: 'Score', value: '0' }
    ],
    controls: [
      { id: 'notes', label: 'Notes: Off', onClick: () => { notesOn = !notesOn; cozy.ui.actions.notes.textContent = notesOn ? 'Notes: On' : 'Notes: Off'; } },
      { id: 'erase', label: 'Erase', onClick: erase }
    ]
  });
  const handlers = {
    hint: () => {
      for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
        if (!fixed[r][c] && board[r][c] !== data.sol[r][c]) {
          board[r][c] = data.sol[r][c];
          playTone('star');
          render();
          return;
        }
      }
    },
    undo: erase,
    continue: () => { mistakes = 0; render(); }
  };
  cozy.refreshItems(handlers);

  function startLevel(level) {
    cozy.setLevel(level);
    data = generate(level);
    board = data.puzzle.map(r => r.slice());
    fixed = data.puzzle.map(r => r.map(v => v !== 0));
    mistakes = 0;
    sel = [0, 0];
    cozy.armBoosterOffers(handlers);
    cozy.refreshItems(handlers);
    cozy.ui.setStatus('Classic nines with lantern light. Fill every cell.');
    render();
  }

  function erase() {
    const [r, c] = sel;
    if (fixed[r][c]) return;
    board[r][c] = 0;
    playTone('tap');
    render();
  }

  function place(n) {
    const [r, c] = sel;
    if (fixed[r][c]) return;
    if (notesOn) {
      cozy.ui.setStatus(`Note ${n} marked in mind — keep scanning.`);
      playTone('tap');
      return;
    }
    if (data.sol[r][c] !== n) {
      mistakes += 1;
      playTone('bad');
      cozy.ui.shake(0.8);
      if (mistakes >= 3) {
        cozy.ui.setStatus('Three mistakes — use Second Chance or retry.');
      }
      render();
      return;
    }
    board[r][c] = n;
    playTone('match');
    if (board.every((row, ri) => row.every((v, ci) => v === data.sol[ri][ci]))) {
      cozy.completeLevel({ baseCoins: 100 + cozy.level * 5, handlers }).then(startLevel);
      return;
    }
    render();
  }

  function render() {
    cozy.ui.setStat('level', cozy.level);
    cozy.ui.setStat('mistakes', `${mistakes}/3`);
    cozy.ui.setStat('score', Math.max(0, 300 - mistakes * 40));
    cozy.ui.board.innerHTML = '';
    const grid = makeElement('div', { class: 'sudoku-board' });
    const [sr, sc] = sel;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const house = r === sr || c === sc || (Math.floor(r / 3) === Math.floor(sr / 3) && Math.floor(c / 3) === Math.floor(sc / 3));
        grid.append(makeElement('button', {
          type: 'button',
          class: `sudoku-cell${fixed[r][c] ? ' is-fixed' : ''}${r === sr && c === sc ? ' is-sel' : ''}${house ? ' is-house' : ''}`,
          text: board[r][c] ? String(board[r][c]) : '',
          style: ((r % 3 === 0 && r) || (c % 3 === 0 && c)) ? 'box-shadow: inset 1px 0 0 #94a3b8, inset 0 1px 0 #94a3b8' : '',
          onClick: () => { sel = [r, c]; render(); }
        }));
      }
    }
    const nums = makeElement('div', { class: 'sudoku-nums' });
    for (let n = 1; n <= 9; n++) {
      nums.append(makeElement('button', { type: 'button', text: String(n), onClick: () => place(n) }));
    }
    cozy.ui.board.append(grid, nums);
  }

  startLevel(cozy.level);
}
