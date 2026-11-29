import { loadState, saveState, makeElement, createGameFrame, bindBoardKeys } from './shared.mjs';

const CAP = 4;
const LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];
const COLOR_NAMES = ['Violet', 'Rose', 'Mint', 'Amber', 'Cobalt', 'Cocoa'];

// 24 deterministic levels: each has `colors` filled layers balanced across flasks + 2 empty flasks.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function isSolved(flasks) {
  return flasks.every(f => f.length === 0 || (f.length === CAP && f.every(c => c === f[0])));
}

function canPour(from, to) {
  if (!from.length || to.length >= CAP) return false;
  if (from.length === CAP && from.every(c => c === from[0]) && to.length === 0) return false;
  return to.length === 0 || to[to.length - 1] === from[from.length - 1];
}

function applyPour(flasks, src, dst) {
  const next = flasks.map(f => f.slice());
  const color = next[src][next[src].length - 1];
  while (next[src].length && next[src][next[src].length - 1] === color && next[dst].length < CAP) {
    next[dst].push(next[src].pop());
  }
  return next;
}

function solveHint(startFlasks, maxStates = 4000) {
  if (isSolved(startFlasks)) return null;
  const encode = (fs) => fs.map(f => f.join(',')).sort().join('|');
  const queue = [{ state: startFlasks, firstMove: null }];
  const seen = new Set([encode(startFlasks)]);
  let idx = 0;
  while (idx < queue.length && seen.size < maxStates) {
    const { state, firstMove } = queue[idx++];
    for (let i = 0; i < state.length; i++) {
      if (!state[i].length) continue;
      for (let j = 0; j < state.length; j++) {
        if (i === j || !canPour(state[i], state[j])) continue;
        // Avoid pointless pouring of a monochrome flask into an empty flask
        if (state[j].length === 0 && state[i].every(c => c === state[i][0])) continue;
        const next = applyPour(state, i, j);
        const move = firstMove || [i, j];
        if (isSolved(next)) return move;
        const key = encode(next);
        if (!seen.has(key)) {
          seen.add(key);
          queue.push({ state: next, firstMove: move });
        }
      }
    }
  }
  return null;
}

function buildLevel(levelNumber) {
  const colors = levelNumber <= 3 ? 3 : levelNumber <= 8 ? 4 : levelNumber <= 16 ? 5 : 6;
  const empties = 2;
  for (let attempt = 0; attempt < 80; attempt++) {
    const rand = mulberry32(levelNumber * 7919 + attempt * 131 + 17);
    const pool = [];
    for (let c = 0; c < colors; c++) {
      for (let k = 0; k < CAP; k++) pool.push(c);
    }
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const flasks = [];
    for (let c = 0; c < colors; c++) flasks.push(pool.slice(c * CAP, (c + 1) * CAP));
    for (let e = 0; e < empties; e++) flasks.push([]);
    const hasCompleted = flasks.some(f => f.length === CAP && f.every(c => c === f[0]));
    if (!hasCompleted && solveHint(flasks, 8000)) return flasks;
  }
  // Hand-crafted solvable warm-up shaped by color count (never ships an unverified scramble).
  if (colors === 3) return [[0, 1, 2, 0], [1, 2, 0, 1], [2, 0, 1, 2], [], []];
  if (colors === 4) return [[0, 1, 2, 3], [1, 2, 3, 0], [2, 3, 0, 1], [3, 0, 1, 2], [], []];
  if (colors === 5) return [[0, 1, 2, 3], [1, 2, 3, 4], [2, 3, 4, 0], [3, 4, 0, 1], [4, 0, 1, 2], [], []];
  return [[0, 1, 2, 3], [1, 2, 3, 4], [2, 3, 4, 5], [3, 4, 5, 0], [4, 5, 0, 1], [5, 0, 1, 2], [], []];
}

const TOTAL_LEVELS = 24;
const root = document.getElementById('game-root');
if (root) {
  const saved = loadState('color-flask-sort', { level: 1, highest: 1, completed: [] });
  let level = Math.min(TOTAL_LEVELS, Math.max(1, saved.level || 1));
  let flasks = buildLevel(level);
  let history = [];
  let selected = -1;
  let hintPair = null;
  let moves = 0;

  const ui = createGameFrame(root, {
    title: 'Color Flask Sort',
    stats: [
      { id: 'level', label: 'Level', value: `${level} / ${TOTAL_LEVELS}` },
      { id: 'moves', label: 'Moves', value: '0' },
      { id: 'cleared', label: 'Cleared', value: `${saved.completed.length}` }
    ],
    controls: [
      { id: 'undo', label: 'Undo', onClick: undo },
      { id: 'hint', label: 'Hint', onClick: showHint },
      { id: 'restart', label: 'Restart', onClick: () => startLevel(level) }
    ]
  });

  const levelSelect = makeElement('select', { class: 'game-select', 'aria-label': 'Select level' });
  for (let i = 1; i <= TOTAL_LEVELS; i++) {
    levelSelect.append(makeElement('option', { value: String(i), text: `Level ${i}` }));
  }
  levelSelect.value = String(level);
  levelSelect.addEventListener('change', () => startLevel(Number(levelSelect.value)));
  ui.footerControls.append(levelSelect);

  function persist() {
    saveState('color-flask-sort', {
      level,
      highest: Math.max(saved.highest || 1, level),
      completed: saved.completed
    });
  }

  function startLevel(num) {
    level = num;
    flasks = buildLevel(level);
    history = [];
    selected = -1;
    hintPair = null;
    moves = 0;
    levelSelect.value = String(level);
    ui.hideBanner();
    ui.setStatus(`Level ${level} ready. Pick a flask to pour its top layer.`);
    persist();
    render();
  }

  function undo() {
    if (!history.length) return;
    flasks = history.pop();
    moves = Math.max(0, moves - 1);
    selected = -1;
    hintPair = null;
    ui.hideBanner();
    ui.setStatus('Rewound last pour.');
    render();
  }

  function showHint() {
    const move = solveHint(flasks, 6000);
    if (!move) {
      ui.setStatus('No quick hint found from this state—try Undo or Restart.');
      return;
    }
    hintPair = move;
    selected = move[0];
    ui.setStatus(`Hint: pour from Flask ${move[0] + 1} into Flask ${move[1] + 1}.`);
    render();
  }

  function clickFlask(index) {
    if (isSolved(flasks)) return;
    hintPair = null;
    if (selected === -1) {
      if (!flasks[index].length) {
        ui.setStatus(`Flask ${index + 1} is empty. Pick a flask that holds color layers first.`);
        return;
      }
      selected = index;
      const topColor = flasks[index][flasks[index].length - 1];
      ui.setStatus(`Selected Flask ${index + 1} (${COLOR_NAMES[topColor]}). Pick a target flask.`);
      render();
      return;
    }
    if (selected === index) {
      selected = -1;
      ui.setStatus('Selection cleared.');
      render();
      return;
    }
    if (!canPour(flasks[selected], flasks[index])) {
      if (flasks[index].length && !isSolved([flasks[index]])) {
        selected = index;
        ui.setStatus(`Switched selection to Flask ${index + 1}.`);
      } else {
        ui.setStatus(`Cannot pour Flask ${selected + 1} into Flask ${index + 1}. Colors must match or target must be empty.`);
        selected = -1;
      }
      render();
      return;
    }
    history.push(flasks.map(f => f.slice()));
    const from = selected;
    flasks = applyPour(flasks, selected, index);
    moves++;
    selected = -1;
    if (isSolved(flasks)) {
      if (!saved.completed.includes(level)) saved.completed.push(level);
      saved.highest = Math.max(saved.highest || 1, level + 1);
      persist();
      ui.setStatus(`Level ${level} complete in ${moves} moves!`, 'win');
      const buttons = [];
      if (level < TOTAL_LEVELS) buttons.push({ label: `Next: Level ${level + 1}`, onClick: () => startLevel(level + 1) });
      buttons.push({ label: 'Replay', onClick: () => startLevel(level) });
      ui.showBanner(`Solved Level ${level} in ${moves} moves!`, buttons);
    } else {
      ui.setStatus(`Poured Flask ${from + 1} → Flask ${index + 1}.`);
    }
    render({ poured: [from, index] });
  }

  bindBoardKeys(ui.board, (event) => {
    const n = Number(event.key);
    if (n >= 1 && n <= flasks.length) {
      clickFlask(n - 1);
      return true;
    }
    return false;
  });

  function render(opts = {}) {
    ui.setStat('level', `${level} / ${TOTAL_LEVELS}`);
    ui.setStat('moves', moves);
    ui.setStat('cleared', saved.completed.length);
    ui.actions.undo.disabled = history.length === 0;
    ui.board.innerHTML = '';

    const grid = makeElement('div', { class: 'flask-grid' });
    flasks.forEach((flask, idx) => {
      const done = flask.length === CAP && flask.every(c => c === flask[0]);
      const legalTarget = selected >= 0 && selected !== idx && canPour(flasks[selected], flask);
      const poured = Array.isArray(opts.poured) && (opts.poured[0] === idx || opts.poured[1] === idx);
      const cls = [
        'flask-btn',
        selected === idx ? 'is-selected' : '',
        legalTarget ? 'is-legal' : '',
        hintPair && (hintPair[0] === idx || hintPair[1] === idx) ? 'is-hint' : '',
        done ? 'is-complete' : '',
        !flask.length ? 'is-empty' : '',
        poured ? 'is-poured' : ''
      ].filter(Boolean).join(' ');

      const layers = [];
      for (let slot = 0; slot < CAP; slot++) {
        if (slot < flask.length) {
          layers.push(makeElement('span', {
            class: `flask-layer c-${flask[slot]}`,
            text: LABELS[flask[slot]]
          }));
        } else {
          layers.push(makeElement('span', { class: 'flask-layer flask-slot', 'aria-hidden': 'true' }));
        }
      }
      const btn = makeElement('button', {
        type: 'button',
        class: cls,
        'aria-label': `Flask ${idx + 1}: ${flask.length ? flask.map(c => COLOR_NAMES[c]).join(', ') : 'empty'}`,
        onClick: () => clickFlask(idx)
      }, layers);
      grid.append(makeElement('div', { class: 'flask-wrap' }, [
        btn,
        makeElement('span', { class: 'flask-label', text: `${idx + 1}` })
      ]));
    });
    ui.board.append(grid);
  }

  render();
}
