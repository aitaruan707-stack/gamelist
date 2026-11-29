import { loadState, saveState, makeElement, createGameFrame, bindBoardKeys, playTone } from './shared.mjs';

function makeSolved(n) {
  return Array.from({ length: n * n }, (_, i) => (i + 1) % (n * n));
}

function isSolved(tiles) {
  for (let i = 0; i < tiles.length - 1; i++) if (tiles[i] !== i + 1) return false;
  return tiles[tiles.length - 1] === 0;
}

function manhattan(tiles, n) {
  let dist = 0;
  for (let idx = 0; idx < tiles.length; idx++) {
    const v = tiles[idx];
    if (!v) continue;
    const goal = v - 1;
    dist += Math.abs(Math.floor(idx / n) - Math.floor(goal / n)) + Math.abs((idx % n) - (goal % n));
  }
  return dist;
}

function scrambleLegal(n) {
  const tiles = makeSolved(n);
  let blank = n * n - 1;
  let prevBlank = -1;
  const steps = n === 3 ? 65 : n === 4 ? 130 : 210;
  for (let s = 0; s < steps; s++) {
    const r = Math.floor(blank / n);
    const c = blank % n;
    const neighbors = [];
    if (r > 0) neighbors.push(blank - n);
    if (r < n - 1) neighbors.push(blank + n);
    if (c > 0) neighbors.push(blank - 1);
    if (c < n - 1) neighbors.push(blank + 1);
    const filtered = neighbors.filter(nb => nb !== prevBlank);
    const pick = filtered[Math.floor(Math.random() * filtered.length)];
    [tiles[blank], tiles[pick]] = [tiles[pick], tiles[blank]];
    prevBlank = blank;
    blank = pick;
  }
  return isSolved(tiles) ? scrambleLegal(n) : tiles;
}

const root = document.getElementById('game-root');
if (root) {
  const saved = loadState('slide-fifteen', { size: 4, best: {} });
  let size = [3, 4, 5].includes(saved.size) ? saved.size : 4;
  let tiles = [];
  let history = [];
  let moves = 0;
  let hintTile = null;

  const ui = createGameFrame(root, {
    title: '15-Tile Slide',
    stats: [
      { id: 'size', label: 'Frame', value: `${size}×${size}` },
      { id: 'moves', label: 'Moves', value: '0' },
      { id: 'best', label: 'Best', value: saved.best?.[size] ? String(saved.best[size]) : '—' }
    ],
    controls: [
      { id: 'undo', label: 'Undo', onClick: undo },
      { id: 'hint', label: 'Hint', onClick: showHint },
      { id: 'new', label: 'Shuffle', primary: true, onClick: () => start(size) }
    ]
  });

  for (const s of [3, 4, 5]) {
    const btn = makeElement('button', {
      type: 'button',
      class: `game-btn${s === size ? ' is-active' : ''}`,
      text: `${s}×${s}`,
      onClick: () => {
        for (const b of ui.footerControls.querySelectorAll('button')) b.classList.remove('is-active');
        btn.classList.add('is-active');
        start(s);
      }
    });
    ui.footerControls.append(btn);
  }

  function start(newSize) {
    size = newSize;
    tiles = scrambleLegal(size);
    history = [];
    moves = 0;
    hintTile = null;
    ui.hideBanner();
    ui.setStatus(`Shuffled ${size}×${size} frame. Click any tile aligned with the gap to slide.`);
    saveState('slide-fifteen', { size, best: saved.best || {} });
    render();
  }

  function slideIndex(idx) {
    if (isSolved(tiles) || tiles[idx] === 0) return;
    const blank = tiles.indexOf(0);
    const r = Math.floor(idx / size);
    const c = idx % size;
    const br = Math.floor(blank / size);
    const bc = blank % size;
    if (r !== br && c !== bc) return;

    history.push(tiles.slice());
    hintTile = null;
    if (r === br) {
      const step = c < bc ? -1 : 1;
      for (let col = bc; col !== c; col += step) {
        const dst = br * size + col;
        const src = br * size + col + step;
        tiles[dst] = tiles[src];
      }
      tiles[idx] = 0;
      moves += Math.abs(bc - c);
    } else {
      const step = r < br ? -1 : 1;
      for (let row = br; row !== r; row += step) {
        const dst = row * size + bc;
        const src = (row + step) * size + bc;
        tiles[dst] = tiles[src];
      }
      tiles[idx] = 0;
      moves += Math.abs(br - r);
    }

    if (isSolved(tiles)) {
      const key = String(size);
      saved.best = saved.best || {};
      saved.best[key] = saved.best[key] ? Math.min(saved.best[key], moves) : moves;
      saveState('slide-fifteen', { size, best: saved.best });
      ui.setStatus(`Solved ${size}×${size} frame in ${moves} moves!`);
      ui.celebrateWin(`Solved in ${moves} moves!`, [{ label: 'Shuffle another', onClick: () => start(size) }], moves <= size * size ? 3 : 2);
    } else {
      playTone('tap');
      ui.setStatus(`Slid tile(s). Total moves: ${moves}.`);
    }
    render();
  }

  function undo() {
    if (!history.length) return;
    tiles = history.pop();
    moves = Math.max(0, moves - 1);
    hintTile = null;
    ui.hideBanner();
    ui.setStatus('Undid last slide.');
    render();
  }

  function showHint() {
    const blank = tiles.indexOf(0);
    const r = Math.floor(blank / size);
    const c = blank % size;
    const candidates = [];
    if (r > 0) candidates.push(blank - size);
    if (r < size - 1) candidates.push(blank + size);
    if (c > 0) candidates.push(blank - 1);
    if (c < size - 1) candidates.push(blank + 1);
    let bestNb = candidates[0];
    let bestScore = Infinity;
    for (const nb of candidates) {
      const copy = tiles.slice();
      [copy[blank], copy[nb]] = [copy[nb], copy[blank]];
      const score = manhattan(copy, size);
      if (score < bestScore) { bestScore = score; bestNb = nb; }
    }
    hintTile = tiles[bestNb];
    ui.setStatus(`Hint: slide tile ${hintTile} into the empty space.`);
    render();
  }

  bindBoardKeys(ui.board, (event) => {
    const blank = tiles.indexOf(0);
    const r = Math.floor(blank / size);
    const c = blank % size;
    let target = -1;
    if (event.key === 'ArrowUp' && r < size - 1) target = blank + size;
    else if (event.key === 'ArrowDown' && r > 0) target = blank - size;
    else if (event.key === 'ArrowLeft' && c < size - 1) target = blank + 1;
    else if (event.key === 'ArrowRight' && c > 0) target = blank - 1;
    else return false;
    slideIndex(target);
    return true;
  });

  function render() {
    ui.setStat('size', `${size}×${size}`);
    ui.setStat('moves', moves);
    ui.setStat('best', saved.best?.[size] ? String(saved.best[size]) : '—');
    ui.actions.undo.disabled = history.length === 0;
    ui.board.innerHTML = '';

    const grid = makeElement('div', {
      class: 'slide-board',
      style: `grid-template-columns: repeat(${size}, minmax(48px, 68px));`
    });
    tiles.forEach((val, idx) => {
      const isHome = val !== 0 && val === idx + 1;
      const cls = [
        'slide-tile',
        val === 0 ? 'is-empty' : '',
        isHome ? 'is-home' : '',
        hintTile === val ? 'is-hint' : ''
      ].filter(Boolean).join(' ');
      grid.append(makeElement('button', {
        type: 'button',
        class: cls,
        disabled: val === 0,
        text: val ? String(val) : '',
        'aria-label': val ? `Tile ${val}` : 'Empty slot',
        onClick: () => slideIndex(idx)
      }));
    });
    ui.board.append(grid);
  }

  start(size);
}
