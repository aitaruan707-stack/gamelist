import {
  loadState, saveState, makeElement, createGameFrame, bindBoardKeys,
  playTone, starRating, wait
} from './shared.mjs';

const CAP = 4;
const LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];
const COLOR_NAMES = ['Violet', 'Rose', 'Mint', 'Amber', 'Cobalt', 'Cocoa'];
const LAYER_COLORS = ['#7c3aed', '#e11d72', '#0d9488', '#d97706', '#2563eb', '#92400e'];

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
  let poured = 0;
  while (next[src].length && next[src][next[src].length - 1] === color && next[dst].length < CAP) {
    next[dst].push(next[src].pop());
    poured++;
  }
  return { flasks: next, poured, color };
}

function solveHint(startFlasks, maxStates = 8000) {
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
        if (state[j].length === 0 && state[i].every(c => c === state[i][0])) continue;
        const { flasks: next } = applyPour(state, i, j);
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

/** Hand-authored opening campaign — teaches space, then ramps pressure. */
const CRAFTED = [
  { par: 4, flasks: [[0, 0, 1, 1], [1, 1, 0, 0], [], []] },
  { par: 6, flasks: [[0, 1, 0, 1], [1, 0, 1, 0], [], []] },
  { par: 8, flasks: [[0, 1, 2, 0], [1, 2, 0, 1], [2, 0, 1, 2], [], []] },
  { par: 10, flasks: [[0, 1, 2, 1], [2, 0, 1, 0], [1, 2, 0, 2], [], []] },
  { par: 12, flasks: [[0, 1, 2, 3], [1, 2, 3, 0], [2, 3, 0, 1], [3, 0, 1, 2], [], []] },
  { par: 14, flasks: [[0, 0, 1, 2], [1, 2, 3, 3], [2, 3, 0, 1], [3, 1, 2, 0], [], []] },
  { par: 15, flasks: [[0, 1, 1, 2], [2, 3, 0, 0], [1, 2, 3, 3], [3, 0, 2, 1], [], []] },
  { par: 16, flasks: [[0, 1, 2, 3], [3, 2, 1, 0], [0, 3, 1, 2], [2, 0, 3, 1], [], []] }
];

function scrambleLevel(levelNumber) {
  const colors = levelNumber <= 12 ? 4 : levelNumber <= 18 ? 5 : 6;
  const empties = 2;
  for (let attempt = 0; attempt < 80; attempt++) {
    const rand = mulberry32(levelNumber * 7919 + attempt * 131 + 17);
    const pool = [];
    for (let c = 0; c < colors; c++) for (let k = 0; k < CAP; k++) pool.push(c);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const flasks = [];
    for (let c = 0; c < colors; c++) flasks.push(pool.slice(c * CAP, (c + 1) * CAP));
    for (let e = 0; e < empties; e++) flasks.push([]);
    const hasCompleted = flasks.some(f => f.length === CAP && f.every(c => c === f[0]));
    if (!hasCompleted && solveHint(flasks, 8000)) {
      return { flasks, par: 10 + colors * 3 + Math.floor(levelNumber / 2) };
    }
  }
  return { flasks: [[0, 1, 2, 3], [1, 2, 3, 0], [2, 3, 0, 1], [3, 0, 1, 2], [], []], par: 18 };
}

function buildLevel(levelNumber) {
  if (levelNumber <= CRAFTED.length) {
    const c = CRAFTED[levelNumber - 1];
    return { flasks: c.flasks.map(f => f.slice()), par: c.par };
  }
  return scrambleLevel(levelNumber);
}

const TOTAL_LEVELS = 24;
const root = document.getElementById('game-root');
if (root) {
  const saved = loadState('color-flask-sort', { level: 1, highest: 1, completed: [], stars: {} });
  let level = Math.min(TOTAL_LEVELS, Math.max(1, saved.level || 1));
  let pack = buildLevel(level);
  let flasks = pack.flasks;
  let par = pack.par;
  let history = [];
  let selected = -1;
  let hintPair = null;
  let moves = 0;
  let busy = false;

  const ui = createGameFrame(root, {
    title: 'Color Flask Sort',
    stats: [
      { id: 'level', label: 'Level', value: `${level} / ${TOTAL_LEVELS}` },
      { id: 'moves', label: 'Moves', value: '0' },
      { id: 'stars', label: 'Stars', value: '0' }
    ],
    controls: [
      { id: 'undo', label: 'Undo', onClick: undo },
      { id: 'hint', label: 'Hint', onClick: showHint },
      { id: 'restart', label: 'Restart', onClick: () => startLevel(level) }
    ]
  });

  const levelSelect = makeElement('select', { class: 'game-select', 'aria-label': 'Select level' });
  for (let i = 1; i <= TOTAL_LEVELS; i++) {
    const locked = i > (saved.highest || 1);
    levelSelect.append(makeElement('option', {
      value: String(i),
      text: locked ? `Level ${i} 🔒` : `Level ${i}${saved.stars?.[i] ? ` · ${'★'.repeat(saved.stars[i])}` : ''}`,
      disabled: locked || undefined
    }));
  }
  levelSelect.value = String(level);
  levelSelect.addEventListener('change', () => startLevel(Number(levelSelect.value)));
  ui.footerControls.append(levelSelect);

  function totalStars() {
    return Object.values(saved.stars || {}).reduce((a, b) => a + (b || 0), 0);
  }

  function persist() {
    saveState('color-flask-sort', {
      level,
      highest: Math.max(saved.highest || 1, level),
      completed: saved.completed,
      stars: saved.stars
    });
  }

  function refreshLevelOptions() {
    [...levelSelect.options].forEach((opt, i) => {
      const n = i + 1;
      const locked = n > (saved.highest || 1);
      opt.disabled = locked;
      opt.textContent = locked
        ? `Level ${n} 🔒`
        : `Level ${n}${saved.stars?.[n] ? ` · ${'★'.repeat(saved.stars[n])}` : ''}`;
    });
  }

  function startLevel(num) {
    if (busy) return;
    level = num;
    pack = buildLevel(level);
    flasks = pack.flasks;
    par = pack.par;
    history = [];
    selected = -1;
    hintPair = null;
    moves = 0;
    levelSelect.value = String(level);
    ui.hideBanner();
    ui.setStatus(`Level ${level} · Aim for ≤ ${par} moves for ★★★`);
    persist();
    render();
  }

  function undo() {
    if (busy || !history.length) return;
    flasks = history.pop();
    moves = Math.max(0, moves - 1);
    selected = -1;
    hintPair = null;
    ui.hideBanner();
    ui.setStatus('Rewound last pour.');
    playTone('tap');
    render();
  }

  function showHint() {
    if (busy) return;
    const move = solveHint(flasks, 8000);
    if (!move) {
      ui.setStatus('No quick hint from here — try Undo.');
      playTone('bad');
      return;
    }
    hintPair = move;
    selected = move[0];
    ui.setStatus(`Hint: pour Flask ${move[0] + 1} → Flask ${move[1] + 1}`);
    playTone('tap');
    render();
  }

  async function clickFlask(index) {
    if (busy || isSolved(flasks)) return;
    hintPair = null;
    if (selected === -1) {
      if (!flasks[index].length) {
        ui.setStatus(`Flask ${index + 1} is empty.`);
        playTone('bad');
        ui.shake(0.6);
        return;
      }
      selected = index;
      playTone('tap');
      const topColor = flasks[index][flasks[index].length - 1];
      ui.setStatus(`Holding ${COLOR_NAMES[topColor]} — tap a matching or empty flask.`);
      render();
      return;
    }
    if (selected === index) {
      selected = -1;
      ui.setStatus('Selection cleared.');
      playTone('tap');
      render();
      return;
    }
    if (!canPour(flasks[selected], flasks[index])) {
      if (flasks[index].length && !(flasks[index].length === CAP && flasks[index].every(c => c === flasks[index][0]))) {
        selected = index;
        playTone('tap');
        ui.setStatus(`Switched to Flask ${index + 1}.`);
      } else {
        playTone('bad');
        ui.shake(0.7);
        ui.setStatus('Colors must match, or the target must be empty.');
        selected = -1;
      }
      render();
      return;
    }

    busy = true;
    history.push(flasks.map(f => f.slice()));
    const from = selected;
    const result = applyPour(flasks, selected, index);
    flasks = result.flasks;
    moves++;
    selected = -1;
    playTone('pour');
    ui.floatText(result.poured > 1 ? `×${result.poured}` : 'Pour', 'good');
    render({ poured: [from, index], color: result.color });

    const completedNow = flasks.filter(f => f.length === CAP && f.every(c => c === f[0])).length;
    if (completedNow) ui.burst(undefined, undefined, LAYER_COLORS[result.color], 10);

    await wait(180);

    if (isSolved(flasks)) {
      if (!saved.completed.includes(level)) saved.completed.push(level);
      const stars = starRating(moves, par);
      saved.stars = saved.stars || {};
      saved.stars[level] = Math.max(saved.stars[level] || 0, stars);
      saved.highest = Math.max(saved.highest || 1, Math.min(TOTAL_LEVELS, level + 1));
      persist();
      refreshLevelOptions();
      const buttons = [];
      if (level < TOTAL_LEVELS) buttons.push({ label: `Next level`, onClick: () => startLevel(level + 1) });
      buttons.push({ label: 'Replay', onClick: () => startLevel(level) });
      ui.setStatus(`Cleared in ${moves} moves (par ${par}).`, 'win');
      ui.celebrateWin(`Level ${level} clear · ${moves} moves`, buttons, stars);
    } else {
      ui.setStatus(`Move ${moves} · Par ${par} for three stars`);
    }
    busy = false;
    render();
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
    ui.setStat('moves', `${moves}${par ? ` / ${par}` : ''}`);
    ui.setStat('stars', totalStars());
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
            text: LABELS[flask[slot]],
            style: `background:${LAYER_COLORS[flask[slot]]}`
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

  refreshLevelOptions();
  render();
  ui.setStatus(`Level ${level} · Aim for ≤ ${par} moves for ★★★`);
}
