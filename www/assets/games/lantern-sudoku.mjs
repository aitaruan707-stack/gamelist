import { makeElement, playTone } from './shared.mjs';
import { bootCozyGame } from './cozy-kit.mjs';
import { itemCount, useItem } from './economy.mjs';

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
  const puzzle = sol.map((row) => row.slice());
  const holes = Math.min(52, 36 + Math.floor(level / 2));
  let removed = 0;
  while (removed < holes) {
    const r = Math.floor(Math.random() * 9);
    const c = Math.floor(Math.random() * 9);
    if (puzzle[r][c] === 0) continue;
    puzzle[r][c] = 0;
    removed += 1;
  }
  return { sol, puzzle };
}

function emptyNotes() {
  return Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => new Set()));
}

function cloneNotes(src) {
  return src.map((row) => row.map((set) => new Set(set)));
}

function difficultyLabel(level) {
  if (level <= 3) return 'Easy';
  if (level <= 10) return 'Medium';
  if (level <= 20) return 'Hard';
  return 'Expert';
}

function fmtTime(sec) {
  const mm = String(Math.floor(sec / 60)).padStart(2, '0');
  const ss = String(sec % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

const root = document.getElementById('game-root');
if (root) {
  root.classList.add('theme-sudoku-app');

  let data = generate(1);
  let board = data.puzzle.map((r) => r.slice());
  let fixed = data.puzzle.map((r) => r.map((v) => v !== 0));
  let notes = emptyNotes();
  let sel = [0, 0];
  let notesOn = false;
  let mistakes = 0;
  let startedAt = Date.now();
  let paused = false;
  let pausedAccum = 0;
  let pauseStarted = 0;
  let history = [];
  let cozy;
  let timerId = null;

  function pushHistory() {
    history.push({
      board: board.map((r) => r.slice()),
      notes: cloneNotes(notes),
      mistakes
    });
    if (history.length > 40) history.shift();
  }

  function undo() {
    if (paused || !history.length) return;
    const prev = history.pop();
    board = prev.board;
    notes = prev.notes;
    mistakes = prev.mistakes;
    playTone('tap');
    render();
  }

  function erase() {
    if (paused) return;
    const [r, c] = sel;
    if (fixed[r][c]) return;
    if (!board[r][c] && !notes[r][c].size) return;
    pushHistory();
    board[r][c] = 0;
    notes[r][c].clear();
    playTone('tap');
    render();
  }

  function togglePause() {
    paused = !paused;
    if (paused) {
      pauseStarted = Date.now();
      clearInterval(timerId);
      timerId = null;
      cozy.ui.setStatus('Paused');
    } else {
      pausedAccum += Date.now() - pauseStarted;
      timerId = setInterval(tickTime, 1000);
      cozy.ui.setStatus('Enjoy Classic Sudoku');
    }
    playTone('tap');
    render();
  }

  const handlers = {
    hint: () => {
      if (paused) return;
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (!fixed[r][c] && board[r][c] !== data.sol[r][c]) {
            pushHistory();
            board[r][c] = data.sol[r][c];
            notes[r][c].clear();
            sel = [r, c];
            playTone('star');
            cozy.ui.floatText('Hint', 'combo');
            render();
            return;
          }
        }
      }
      cozy.ui.setStatus('Grid looks consistent — keep scanning.');
    },
    undo,
    continue: () => {
      mistakes = 0;
      render();
    }
  };

  cozy = bootCozyGame(root, {
    gameId: 'lantern-sudoku',
    title: 'Classic Lantern Sudoku',
    hideBoosters: true,
    stats: [
      { id: 'diff', label: 'Difficulty', value: 'Medium' },
      { id: 'mistakes', label: 'Mistakes', value: '0/3' },
      { id: 'score', label: 'Score', value: '300' },
      { id: 'time', label: 'Time', value: '00:00' }
    ],
    controls: []
  });
  cozy.refreshItems(handlers);

  function elapsedSec() {
    const raw = Date.now() - startedAt - pausedAccum - (paused ? Date.now() - pauseStarted : 0);
    return Math.max(0, Math.floor(raw / 1000));
  }

  function tickTime() {
    cozy.ui.setStat('time', fmtTime(elapsedSec()));
    const live = root.querySelector('[data-sudoku-stat="time"]');
    if (live) live.textContent = fmtTime(elapsedSec());
  }

  function startLevel(level) {
    cozy.setLevel(level);
    data = generate(level);
    board = data.puzzle.map((r) => r.slice());
    fixed = data.puzzle.map((r) => r.map((v) => v !== 0));
    notes = emptyNotes();
    mistakes = 0;
    sel = [0, 0];
    notesOn = false;
    history = [];
    paused = false;
    pausedAccum = 0;
    startedAt = Date.now();
    clearInterval(timerId);
    timerId = setInterval(tickTime, 1000);
    cozy.armBoosterOffers(handlers);
    cozy.refreshItems(handlers);
    cozy.ui.setStatus('Enjoy Classic Sudoku');
    render();
  }

  function place(n) {
    if (paused) return;
    const [r, c] = sel;
    if (fixed[r][c]) return;
    if (notesOn) {
      if (board[r][c]) return;
      pushHistory();
      if (notes[r][c].has(n)) notes[r][c].delete(n);
      else notes[r][c].add(n);
      playTone('tap');
      render();
      return;
    }
    if (data.sol[r][c] !== n) {
      pushHistory();
      mistakes += 1;
      playTone('bad');
      cozy.ui.shake(0.8);
      if (mistakes >= 3) cozy.ui.setStatus('Three mistakes — use Second Chance or retry.');
      render();
      return;
    }
    pushHistory();
    board[r][c] = n;
    notes[r][c].clear();
    playTone('match');
    if (board.every((row, ri) => row.every((v, ci) => v === data.sol[ri][ci]))) {
      clearInterval(timerId);
      cozy.completeLevel({ baseCoins: 100 + cozy.level * 5, handlers }).then(startLevel);
      return;
    }
    render();
  }

  function applyHint() {
    if (paused) return;
    if (!useItem('hint')) {
      cozy.ui.setStatus('No hints left — earn more from level rewards.');
      playTone('bad');
      render();
      return;
    }
    handlers.hint();
    cozy.paintWallet();
    cozy.refreshItems(handlers);
  }

  function notesMarkup(r, c) {
    if (board[r][c] || !notes[r][c].size) return '';
    const bits = [];
    for (let n = 1; n <= 9; n++) bits.push(notes[r][c].has(n) ? String(n) : '·');
    return bits.join('');
  }

  function render() {
    const score = Math.max(0, 300 - mistakes * 40);
    const timeStr = fmtTime(elapsedSec());
    const hintsLeft = itemCount('hint');
    cozy.ui.setStat('diff', difficultyLabel(cozy.level));
    cozy.ui.setStat('mistakes', `${mistakes}/3`);
    cozy.ui.setStat('score', score);
    cozy.ui.setStat('time', timeStr);
    cozy.ui.board.innerHTML = '';

    const wrap = makeElement('div', { class: `sudoku-app${paused ? ' is-paused' : ''}` });
    wrap.append(makeElement('h2', {
      class: 'sudoku-app-title',
      html: '<span>Enjoy</span><span>Classic Sudoku</span>'
    }));

    const meta = makeElement('div', { class: 'sudoku-meta' }, [
      makeElement('div', { class: 'sudoku-meta-stat' }, [
        makeElement('span', { text: 'Difficulty' }),
        makeElement('strong', { 'data-sudoku-stat': 'diff', text: difficultyLabel(cozy.level) })
      ]),
      makeElement('div', { class: 'sudoku-meta-stat' }, [
        makeElement('span', { text: 'Mistakes' }),
        makeElement('strong', { 'data-sudoku-stat': 'mistakes', text: `${mistakes}/3` })
      ]),
      makeElement('div', { class: 'sudoku-meta-stat' }, [
        makeElement('span', { text: 'Score' }),
        makeElement('strong', { 'data-sudoku-stat': 'score', text: String(score) })
      ]),
      makeElement('div', { class: 'sudoku-meta-stat' }, [
        makeElement('span', { text: 'Time' }),
        makeElement('strong', { 'data-sudoku-stat': 'time', text: timeStr })
      ]),
      makeElement('button', {
        type: 'button',
        class: `sudoku-pause-btn${paused ? ' is-on' : ''}`,
        'aria-label': paused ? 'Resume' : 'Pause',
        onClick: togglePause,
        html: paused
          ? '<span class="sudoku-pause-play" aria-hidden="true"></span>'
          : '<span class="sudoku-pause-bars" aria-hidden="true"></span>'
      })
    ]);

    const grid = makeElement('div', { class: 'sudoku-board' });
    const [sr, sc] = sel;
    const selVal = board[sr][sc];
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const house = r === sr || c === sc;
        const sameDigit = selVal && board[r][c] === selVal;
        const wrong = !fixed[r][c] && board[r][c] && board[r][c] !== data.sol[r][c];
        const cellNotes = notesMarkup(r, c);
        grid.append(makeElement('button', {
          type: 'button',
          class: [
            'sudoku-cell',
            fixed[r][c] ? 'is-fixed' : '',
            r === sr && c === sc ? 'is-sel' : '',
            house ? 'is-house' : '',
            sameDigit ? 'is-peer' : '',
            wrong ? 'is-wrong' : '',
            cellNotes ? 'has-notes' : ''
          ].filter(Boolean).join(' '),
          html: cellNotes
            ? `<span class="sudoku-notes" aria-hidden="true">${cellNotes.split('').map((ch) =>
              `<em class="${ch === '·' ? 'is-empty' : ''}">${ch}</em>`).join('')}</span>`
            : (board[r][c] ? String(board[r][c]) : ''),
          'aria-label': `Row ${r + 1} column ${c + 1}`,
          dataset: {
            thickL: c > 0 && c % 3 === 0 ? '1' : '',
            thickT: r > 0 && r % 3 === 0 ? '1' : ''
          },
          onClick: () => {
            if (paused) return;
            sel = [r, c];
            render();
          }
        }));
      }
    }

    const tools = makeElement('div', { class: 'sudoku-tools' }, [
      makeElement('button', {
        type: 'button',
        class: 'sudoku-tool',
        'aria-label': 'Undo',
        disabled: paused || !history.length ? true : undefined,
        onClick: undo,
        html: '<span class="sudoku-tool-ico" aria-hidden="true">↺</span><em>Undo</em>'
      }),
      makeElement('button', {
        type: 'button',
        class: 'sudoku-tool',
        'aria-label': 'Erase',
        disabled: paused ? true : undefined,
        onClick: erase,
        html: '<span class="sudoku-tool-ico" aria-hidden="true">⌫</span><em>Erase</em>'
      }),
      makeElement('button', {
        type: 'button',
        class: `sudoku-tool${notesOn ? ' is-on' : ''}`,
        'aria-label': 'Notes',
        disabled: paused ? true : undefined,
        onClick: () => {
          if (paused) return;
          notesOn = !notesOn;
          playTone('tap');
          render();
        },
        html: `<span class="sudoku-tool-ico" aria-hidden="true">✎</span><em>Notes</em><i class="sudoku-tool-badge${notesOn ? ' is-on' : ' is-off'}">${notesOn ? 'ON' : 'OFF'}</i>`
      }),
      makeElement('button', {
        type: 'button',
        class: 'sudoku-tool',
        'aria-label': `Hint (${hintsLeft})`,
        disabled: paused ? true : undefined,
        onClick: applyHint,
        html: `<span class="sudoku-tool-ico" aria-hidden="true">💡</span><em>Hint</em><i class="sudoku-tool-badge is-count">${hintsLeft}</i>`
      })
    ]);

    const nums = makeElement('div', { class: 'sudoku-nums' });
    for (let n = 1; n <= 9; n++) {
      nums.append(makeElement('button', {
        type: 'button',
        class: `sudoku-num${selVal === n ? ' is-active' : ''}`,
        text: String(n),
        disabled: paused ? true : undefined,
        onClick: () => place(n)
      }));
    }

    wrap.append(meta, grid, tools, nums);
    if (paused) {
      const veil = makeElement('div', {
        class: 'sudoku-pause-veil',
        html: '<p>Paused</p><button type="button" class="sudoku-resume-cta">Resume</button>'
      });
      wrap.append(veil);
      veil.querySelector('.sudoku-resume-cta')?.addEventListener('click', togglePause);
    }

    cozy.ui.board.append(wrap);
  }

  startLevel(cozy.level);
}
