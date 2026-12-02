import { makeElement, playTone } from './shared.mjs';
import { bootCozyGame } from './cozy-kit.mjs';
import { itemCount, useItem } from './economy.mjs';

/** Dog Maze Challenge — a recursive-backtracker maze clipped to a sitting-dog silhouette. */

const MAX_DROPS = 3;
const BROWN = '#7c4a21';
const INK = '#111111';
const CREAM = '#f7efe0';
const DOG_FILL = '#efdcbc';
const TRAIL = '#2f7bf6';
const HINT = '#f59e0b';

const N = 1;
const E = 2;
const S = 4;
const W = 8;
const DIRS = [
  { bit: N, opp: S, dr: -1, dc: 0 },
  { bit: E, opp: W, dr: 0, dc: 1 },
  { bit: S, opp: N, dr: 1, dc: 0 },
  { bit: W, opp: E, dr: 0, dc: -1 }
];

/**
 * Sitting dog facing left (normalized 0..1 box): floppy ear on top,
 * chest + front legs on the left, big haunch, curled tail on the right.
 */
const DOG = [
  [0.02, 0.30], [0.08, 0.22], [0.16, 0.16], [0.20, 0.06], [0.24, 0.01],
  [0.40, 0.01], [0.48, 0.10], [0.50, 0.22], [0.52, 0.34], [0.62, 0.42],
  [0.72, 0.50], [0.78, 0.40], [0.77, 0.28], [0.74, 0.20], [0.80, 0.11],
  [0.93, 0.13], [0.99, 0.28], [0.99, 0.50], [0.96, 0.64], [0.93, 0.74],
  [0.96, 0.88], [0.95, 0.98], [0.22, 0.98], [0.22, 0.80], [0.16, 0.68],
  [0.15, 0.52], [0.12, 0.44], [0.06, 0.42], [0.01, 0.38]
];
/** Ear = start, tail tip = goal (normalized). */
const START_PT = [0.36, 0.08];
const END_PT = [0.84, 0.18];

function pointInPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function gridFor(level) {
  const cols = Math.min(22, 14 + Math.floor((level - 1) / 3));
  const rows = Math.round((cols * 18) / 14);
  return { cols, rows };
}

function difficultyLabel(level) {
  if (level < 4) return 'Easy';
  if (level < 9) return 'Medium';
  if (level < 16) return 'Hard';
  return 'Super Hard';
}

/** Build a perfect maze over the cells that fall inside the dog silhouette. */
function generateMaze(level) {
  const { cols, rows } = gridFor(level);
  const total = cols * rows;
  const active = new Array(total).fill(false);
  const probe = [[0, 0], [-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let hits = 0;
      let center = false;
      probe.forEach(([dx, dy], i) => {
        const ok = pointInPoly((c + 0.5 + dx) / cols, (r + 0.5 + dy) / rows, DOG);
        if (ok) hits += 1;
        if (i === 0) center = ok;
      });
      active[r * cols + c] = center && hits >= 3;
    }
  }

  // Keep only the largest 4-connected component so the maze is always solvable.
  const comp = new Array(total).fill(-1);
  const sizes = [];
  for (let i = 0; i < total; i++) {
    if (!active[i] || comp[i] >= 0) continue;
    const id = sizes.length;
    let size = 0;
    const queue = [i];
    comp[i] = id;
    while (queue.length) {
      const cur = queue.pop();
      size += 1;
      const r = Math.floor(cur / cols);
      const c = cur % cols;
      for (const d of DIRS) {
        const nr = r + d.dr;
        const nc = c + d.dc;
        if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;
        const ni = nr * cols + nc;
        if (active[ni] && comp[ni] < 0) {
          comp[ni] = id;
          queue.push(ni);
        }
      }
    }
    sizes.push(size);
  }
  let best = 0;
  sizes.forEach((s, i) => { if (s > sizes[best]) best = i; });
  const cell = new Array(total).fill(false);
  for (let i = 0; i < total; i++) cell[i] = active[i] && comp[i] === best;

  const nearest = (pt, exclude = -1) => {
    let bestIdx = -1;
    let bestD = Infinity;
    for (let i = 0; i < total; i++) {
      if (!cell[i] || i === exclude) continue;
      const x = ((i % cols) + 0.5) / cols;
      const y = (Math.floor(i / cols) + 0.5) / rows;
      const d = (x - pt[0]) ** 2 + (y - pt[1]) ** 2;
      if (d < bestD) {
        bestD = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  };
  const start = nearest(START_PT);
  const end = nearest(END_PT, start);

  // Recursive backtracker (iterative stack).
  const open = new Array(total).fill(0);
  const seen = new Array(total).fill(false);
  const stack = [start];
  seen[start] = true;
  while (stack.length) {
    const cur = stack[stack.length - 1];
    const r = Math.floor(cur / cols);
    const c = cur % cols;
    const options = [];
    for (const d of DIRS) {
      const nr = r + d.dr;
      const nc = c + d.dc;
      if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;
      const ni = nr * cols + nc;
      if (cell[ni] && !seen[ni]) options.push({ d, ni });
    }
    if (!options.length) {
      stack.pop();
      continue;
    }
    const pick = options[Math.floor(Math.random() * options.length)];
    open[cur] |= pick.d.bit;
    open[pick.ni] |= pick.d.opp;
    seen[pick.ni] = true;
    stack.push(pick.ni);
  }

  return { cols, rows, cell, open, start, end };
}

/** Shortest path (inclusive) between two cells through carved passages. */
function solve(maze, from, to) {
  const { cols, open } = maze;
  const prev = new Map([[from, -1]]);
  const queue = [from];
  while (queue.length) {
    const cur = queue.shift();
    if (cur === to) break;
    const r = Math.floor(cur / cols);
    const c = cur % cols;
    for (const d of DIRS) {
      if (!(open[cur] & d.bit)) continue;
      const ni = (r + d.dr) * cols + (c + d.dc);
      if (!prev.has(ni)) {
        prev.set(ni, cur);
        queue.push(ni);
      }
    }
  }
  if (!prev.has(to)) return [];
  const path = [];
  for (let at = to; at !== -1; at = prev.get(at)) path.push(at);
  return path.reverse();
}

function dropSvg(on) {
  return `<svg class="dog-maze-drop-svg${on ? '' : ' is-off'}" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" style="display:block">
    <path d="M12 2.5C12 2.5 5 10.2 5 15a7 7 0 0014 0c0-4.800-7-12.500-7-12.500z" fill="${on ? '#2f7bf6' : '#d6d3d1'}"/>
    ${on ? '<path d="M9 15.500a3.200 3.200 0 002.400 3" fill="none" stroke="#bfdbfe" stroke-width="1.600" stroke-linecap="round"/>' : ''}
  </svg>`;
}

const gridIcon = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" style="display:block"><g fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 12h16M12 4v16"/></g></svg>';
const bulbIcon = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" style="display:block"><path d="M12 3a6 6 0 00-3.500 10.900c.7.600 1 1.200 1 2.100h5c0-.9.300-1.500 1-2.100A6 6 0 0012 3z" fill="#fde68a" stroke="#fff" stroke-width="1.600" stroke-linejoin="round"/><path d="M10 19.500h4M10.800 21.500h2.400" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/></svg>';

const roundBtnStyle = 'position:relative;width:58px;height:58px;border-radius:50%;border:0;padding:0;'
  + 'display:inline-flex;align-items:center;justify-content:center;cursor:pointer;'
  + 'background:#3b82f6;box-shadow:0 4px 0 #1d4ed8,0 8px 14px rgba(59,130,246,.35);';

const root = document.getElementById('game-root');
if (root) {
  root.classList.add('theme-dog-maze');

  let maze = null;
  let trail = [];
  let drops = MAX_DROPS;
  let dragging = false;
  let locked = false;
  let lastBlock = null;
  let hintPath = [];
  let hintTimer = null;
  let flash = null; // { idx, dir, until }
  let ctx = null;
  let canvas = null;
  let dropsEl = null;
  let hintBadge = null;
  let levelNum = null;
  let pill = null;
  let dpr = 1;

  const handlers = {
    hint: () => revealHint(),
    undo: () => {
      if (locked || trail.length <= 1) return;
      trail.length = Math.max(1, trail.length - 3);
      playTone('tap');
      draw();
    },
    continue: () => {
      drops = MAX_DROPS;
      locked = false;
      cozy.ui.hideBanner();
      cozy.ui.setStatus('Back in the maze — drag from the glowing dot.');
      syncHud();
    }
  };

  const cozy = bootCozyGame(root, {
    gameId: 'dog-maze',
    title: 'Dog Maze Challenge',
    immersive: true,
    stats: [
      { id: 'level', label: 'Level', value: '1' },
      { id: 'drops', label: 'Drops', value: `${MAX_DROPS}/${MAX_DROPS}` },
      { id: 'hint', label: 'Hint', value: String(itemCount('hint')) }
    ],
    controls: [
      { id: 'restart', label: 'Restart', onClick: () => resetTrail() },
      { id: 'hint', label: 'Hint', primary: true, onClick: () => useHintItem() }
    ]
  });
  cozy.refreshItems(handlers);

  function startLevel(level) {
    cozy.setLevel(level);
    clearTimeout(hintTimer);
    hintPath = [];
    flash = null;
    drops = MAX_DROPS;
    locked = false;
    dragging = false;
    lastBlock = null;
    maze = generateMaze(cozy.level);
    trail = [maze.start];
    cozy.ui.hideBanner();
    cozy.armBoosterOffers(handlers);
    cozy.refreshItems(handlers);
    cozy.ui.setStatus('Drag from the ear to the tail. Walls cost a drop.');
    buildStage();
    syncHud();
    draw();
  }

  function resetTrail() {
    if (!maze || locked) return;
    trail = [maze.start];
    lastBlock = null;
    dragging = false;
    playTone('tap');
    cozy.ui.setStatus('Trail cleared — start again from the ear.');
    draw();
  }

  function syncHud() {
    cozy.ui.setStat('level', cozy.level);
    cozy.ui.setStat('drops', `${drops}/${MAX_DROPS}`);
    cozy.ui.setStat('hint', itemCount('hint'));
    if (dropsEl) dropsEl.innerHTML = Array.from({ length: MAX_DROPS }, (_, i) => dropSvg(i < drops)).join('');
    if (hintBadge) hintBadge.textContent = String(itemCount('hint'));
    if (levelNum) levelNum.textContent = String(cozy.level);
    if (pill) pill.textContent = difficultyLabel(cozy.level);
  }

  function useHintItem() {
    if (!maze || locked) return;
    if (!useItem('hint')) {
      cozy.ui.setStatus('No hints left — earn more from level rewards.');
      playTone('bad');
      syncHud();
      return;
    }
    handlers.hint();
    cozy.paintWallet();
    cozy.refreshItems(handlers);
    syncHud();
  }

  function revealHint() {
    if (!maze) return;
    const head = trail[trail.length - 1];
    const path = solve(maze, head, maze.end);
    hintPath = path.slice(1, 13);
    playTone('star');
    cozy.ui.floatText('Hint', 'combo');
    cozy.ui.setStatus('Follow the amber glow for a few steps.');
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => {
      hintPath = [];
      draw();
    }, 2200);
    draw();
  }

  function buildStage() {
    const { cols, rows } = maze;
    cozy.ui.board.innerHTML = '';

    const stage = makeElement('div', {
      class: 'dog-maze-stage',
      style: `display:flex;flex-direction:column;align-items:center;gap:8px;box-sizing:border-box;width:100%;padding:8px 8px 10px;background:${CREAM};border-radius:18px;color:${BROWN};`
    });

    const banner = makeElement('p', {
      class: 'dog-maze-banner',
      text: 'CHALLENGE YOURSELF',
      style: `margin:2px 0 0;font-weight:900;font-size:15px;letter-spacing:.14em;text-align:center;color:${BROWN};`
    });

    dropsEl = makeElement('div', {
      class: 'dog-maze-drops',
      'aria-label': 'Drops left',
      style: 'display:flex;gap:4px;align-items:center;'
    });
    levelNum = makeElement('strong', {
      class: 'dog-maze-level-num',
      text: String(cozy.level),
      style: `font-size:30px;line-height:1;font-weight:900;color:${BROWN};`
    });
    pill = makeElement('span', {
      class: 'dog-maze-pill',
      text: difficultyLabel(cozy.level),
      style: 'justify-self:end;padding:5px 12px;border-radius:999px;background:#ef4444;color:#fff;font-weight:800;font-size:12px;white-space:nowrap;'
    });
    const hud = makeElement('div', {
      class: 'dog-maze-hud',
      style: 'display:grid;grid-template-columns:1fr auto 1fr;align-items:center;width:100%;max-width:330px;'
    }, [
      dropsEl,
      makeElement('div', { class: 'dog-maze-level', style: 'text-align:center;padding:0 8px;' }, [levelNum]),
      pill
    ]);

    canvas = makeElement('canvas', {
      class: 'dog-maze-canvas',
      role: 'img',
      'aria-label': 'Dog-shaped maze. Drag from the ear to the tail.',
      style: `display:block;width:100%;max-width:330px;height:auto;aspect-ratio:${cols} / ${rows};touch-action:none;user-select:none;-webkit-user-select:none;cursor:crosshair;`
    });
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(330 * dpr);
    canvas.height = Math.round((330 * dpr * rows) / cols);
    ctx = canvas.getContext('2d');
    bindPointer(canvas);

    hintBadge = makeElement('em', {
      class: 'dog-maze-badge',
      text: String(itemCount('hint')),
      style: 'position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;padding:0 5px;box-sizing:border-box;border-radius:999px;background:#ef4444;color:#fff;font-style:normal;font-size:12px;font-weight:800;line-height:20px;text-align:center;'
    });

    const foot = makeElement('div', {
      class: 'dog-maze-foot',
      style: 'display:flex;gap:28px;justify-content:center;margin-top:2px;'
    }, [
      makeElement('button', {
        type: 'button',
        class: 'dog-maze-btn dog-maze-btn-grid',
        'aria-label': 'Restart trail',
        style: roundBtnStyle,
        html: gridIcon,
        onClick: () => resetTrail()
      }),
      makeElement('button', {
        type: 'button',
        class: 'dog-maze-btn dog-maze-btn-hint',
        'aria-label': 'Hint',
        style: roundBtnStyle,
        html: bulbIcon,
        onClick: () => useHintItem()
      }, [hintBadge])
    ]);

    stage.append(banner, hud, canvas, foot);
    cozy.ui.board.append(stage);
  }

  /* ---------- Input ---------- */
  function toCellSpace(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      fx: ((event.clientX - rect.left) / rect.width) * maze.cols,
      fy: ((event.clientY - rect.top) / rect.height) * maze.rows
    };
  }

  function bindPointer(el) {
    el.addEventListener('pointerdown', (event) => {
      if (locked || !maze) return;
      const { fx, fy } = toCellSpace(event);
      const head = trail[trail.length - 1];
      const hr = Math.floor(head / maze.cols);
      const hc = head % maze.cols;
      if (Math.hypot(fx - (hc + 0.5), fy - (hr + 0.5)) > 2.2) {
        cozy.ui.setStatus('Touch the glowing dot to keep drawing.');
        return;
      }
      dragging = true;
      lastBlock = null;
      try { el.setPointerCapture(event.pointerId); } catch (_) { /* older browsers */ }
      event.preventDefault();
    });
    el.addEventListener('pointermove', (event) => {
      if (!dragging || locked) return;
      event.preventDefault();
      const events = typeof event.getCoalescedEvents === 'function' ? event.getCoalescedEvents() : [];
      for (const e of (events.length ? events : [event])) {
        const { fx, fy } = toCellSpace(e);
        follow(fx, fy);
        if (locked) break;
      }
      draw();
    });
    const end = (event) => {
      dragging = false;
      lastBlock = null;
      try { el.releasePointerCapture(event.pointerId); } catch (_) { /* ignore */ }
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  }

  /** Walk the head toward the pointer one cell at a time. */
  function follow(fx, fy) {
    for (let guard = 0; guard < 14 && !locked; guard++) {
      const head = trail[trail.length - 1];
      const r = Math.floor(head / maze.cols);
      const c = head % maze.cols;
      const ox = fx - (c + 0.5);
      const oy = fy - (r + 0.5);
      const ax = Math.abs(ox);
      const ay = Math.abs(oy);
      if (Math.max(ax, ay) < 0.55) return;

      const cands = [];
      if (ax >= 0.55) cands.push({ main: ax, perp: ay, d: ox > 0 ? DIRS[1] : DIRS[3] });
      if (ay >= 0.55) cands.push({ main: ay, perp: ax, d: oy > 0 ? DIRS[2] : DIRS[0] });
      cands.sort((a, b) => b.main - a.main);

      const passage = cands.find((cand) => maze.open[head] & cand.d.bit);
      if (passage) {
        stepTo(head, passage.d);
        lastBlock = null;
        continue;
      }
      // Only count a bump when the finger is clearly pushing into a wall.
      const bump = cands[0];
      if (bump.main >= 0.85 && bump.perp < 0.55) {
        const key = `${head}:${bump.d.bit}`;
        if (key !== lastBlock) {
          lastBlock = key;
          hitWall(head, bump.d);
        }
      }
      return;
    }
  }

  function stepTo(head, d) {
    const next = (Math.floor(head / maze.cols) + d.dr) * maze.cols + ((head % maze.cols) + d.dc);
    if (trail.length > 1 && trail[trail.length - 2] === next) {
      trail.pop(); // retracing erases the trail
      return;
    }
    if (trail.includes(next)) return;
    trail.push(next);
    if (hintPath.length && hintPath[0] === next) hintPath.shift();
    if (next === maze.end) win();
  }

  function hitWall(head, d) {
    drops -= 1;
    flash = { idx: head, bit: d.bit, until: Date.now() + 450 };
    setTimeout(draw, 470);
    playTone('bad');
    cozy.ui.shake(0.8);
    syncHud();
    if (drops <= 0) {
      locked = true;
      dragging = false;
      cozy.ui.setStatus('Out of drops — retry or use Second Chance.');
      const buttons = [{ label: 'Retry', onClick: () => startLevel(cozy.level) }];
      if (itemCount('continue') > 0) {
        buttons.push({
          label: 'Second Chance',
          onClick: () => {
            if (!useItem('continue')) return;
            handlers.continue();
            cozy.paintWallet();
            cozy.refreshItems(handlers);
          }
        });
      }
      cozy.ui.showBanner('Drops empty', buttons);
    } else {
      cozy.ui.setStatus(`Ouch! ${drops} drop${drops === 1 ? '' : 's'} left.`);
    }
  }

  function win() {
    locked = true;
    dragging = false;
    hintPath = [];
    clearTimeout(hintTimer);
    playTone('win');
    cozy.ui.burst(undefined, undefined, '#fbbf24', 20);
    cozy.ui.setStatus('Tail reached! Good dog!');
    draw();
    cozy.completeLevel({ baseCoins: 70 + cozy.level * 5, handlers }).then(startLevel);
  }

  /* ---------- Rendering ---------- */
  function centerOf(idx, size) {
    return [((idx % maze.cols) + 0.5) * size, (Math.floor(idx / maze.cols) + 0.5) * size];
  }

  function draw() {
    if (!ctx || !maze) return;
    const { cols, rows, cell, open } = maze;
    const size = canvas.width / cols;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Dog silhouette (cells inside the clip).
    ctx.fillStyle = DOG_FILL;
    for (let i = 0; i < cols * rows; i++) {
      if (!cell[i]) continue;
      ctx.fillRect((i % cols) * size - 0.5, Math.floor(i / cols) * size - 0.5, size + 1, size + 1);
    }

    // Hint glow.
    if (hintPath.length) {
      ctx.save();
      ctx.strokeStyle = HINT;
      ctx.lineWidth = size * 0.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalAlpha = 0.75;
      ctx.setLineDash([size * 0.55, size * 0.45]);
      ctx.beginPath();
      const head = trail[trail.length - 1];
      let [px, py] = centerOf(head, size);
      ctx.moveTo(px, py);
      for (const idx of hintPath) {
        [px, py] = centerOf(idx, size);
        ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Player trail.
    if (trail.length > 1) {
      ctx.save();
      ctx.strokeStyle = TRAIL;
      ctx.lineWidth = size * 0.42;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      trail.forEach((idx, i) => {
        const [x, y] = centerOf(idx, size);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.restore();
    }

    // Walls (black ink) — outer silhouette is the wall between active and inactive cells.
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(2, size * 0.11);
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < cols * rows; i++) {
      if (!cell[i]) continue;
      const x = (i % cols) * size;
      const y = Math.floor(i / cols) * size;
      if (!(open[i] & N)) { ctx.moveTo(x, y); ctx.lineTo(x + size, y); }
      if (!(open[i] & W)) { ctx.moveTo(x, y); ctx.lineTo(x, y + size); }
      if (!(open[i] & S)) { ctx.moveTo(x, y + size); ctx.lineTo(x + size, y + size); }
      if (!(open[i] & E)) { ctx.moveTo(x + size, y); ctx.lineTo(x + size, y + size); }
    }
    ctx.stroke();
    ctx.restore();

    // Wall bump flash.
    if (flash && flash.until > Date.now()) {
      const x = (flash.idx % cols) * size;
      const y = Math.floor(flash.idx / cols) * size;
      ctx.save();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = Math.max(3, size * 0.2);
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (flash.bit === N) { ctx.moveTo(x, y); ctx.lineTo(x + size, y); }
      if (flash.bit === S) { ctx.moveTo(x, y + size); ctx.lineTo(x + size, y + size); }
      if (flash.bit === W) { ctx.moveTo(x, y); ctx.lineTo(x, y + size); }
      if (flash.bit === E) { ctx.moveTo(x + size, y); ctx.lineTo(x + size, y + size); }
      ctx.stroke();
      ctx.restore();
    }

    // Markers: start (ear), goal (tail), head.
    const marker = (idx, fill, label) => {
      const [x, y] = centerOf(idx, size);
      ctx.beginPath();
      ctx.arc(x, y, size * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineWidth = Math.max(1.5, size * 0.07);
      ctx.strokeStyle = '#fff';
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = `800 ${Math.round(size * 0.46)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x, y + size * 0.03);
    };
    marker(maze.start, BROWN, 'S');
    marker(maze.end, '#ef4444', '★');
    const head = trail[trail.length - 1];
    if (head !== maze.end) {
      const [hx, hy] = centerOf(head, size);
      ctx.beginPath();
      ctx.arc(hx, hy, size * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = TRAIL;
      ctx.fill();
      ctx.lineWidth = Math.max(1.5, size * 0.08);
      ctx.strokeStyle = '#fff';
      ctx.stroke();
    }
  }

  startLevel(cozy.level);
}
