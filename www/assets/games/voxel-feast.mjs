import { makeElement, playTone, prefersReducedMotion } from './shared.mjs';
import { bootCozyGame } from './cozy-kit.mjs';

const COLORS = {
  10: '#a78bfa', 20: '#f472b6', 25: '#fb923c', 50: '#facc15',
  100: '#4ade80', 200: '#38bdf8', 400: '#f43f5e'
};

const BURGER_CUBES = [
  { x: 38, y: 52, w: 18, h: 14, c: '#92400e' },
  { x: 58, y: 52, w: 18, h: 14, c: '#92400e' },
  { x: 78, y: 52, w: 18, h: 14, c: '#92400e' },
  { x: 48, y: 38, w: 38, h: 12, c: '#86efac' },
  { x: 44, y: 24, w: 46, h: 12, c: '#fbbf24' },
  { x: 50, y: 10, w: 34, h: 12, c: '#fca5a5' },
  { x: 58, y: 0, w: 18, h: 10, c: '#fef08a' }
];

function spawnValue(level) {
  const pool = level < 5 ? [10, 10, 20] : level < 12 ? [10, 20, 25] : [20, 25, 50];
  return pool[Math.floor(Math.random() * pool.length)];
}

const root = document.getElementById('game-root');
if (root) {
  let grid = Array(16).fill(null);
  let snackHp = 400;
  let snackMax = 400;
  let selected = null;
  let fireAcc = 0;
  let lasers = [];
  let crumbs = [];

  const cozy = bootCozyGame(root, {
    gameId: 'voxel-feast',
    title: 'Voxel Feast',
    stats: [
      { id: 'level', label: 'Level', value: '1' },
      { id: 'snack', label: 'Snack', value: '100%' },
      { id: 'bots', label: 'Bots', value: '0' }
    ],
    controls: [
      { id: 'spawn', label: 'Spawn bot', primary: true, onClick: spawn },
      { id: 'reset', label: 'Reset', onClick: () => startLevel(cozy.level) }
    ]
  });
  const handlers = {
    shuffle: () => {
      const vals = grid.filter(Boolean);
      grid = Array(16).fill(null);
      vals.forEach((v, i) => { grid[i] = v; });
      render();
    },
    hint: () => cozy.ui.setStatus('Hint: merge two equal numbers near the front row.'),
    continue: () => { snackHp = Math.min(snackMax, snackHp + 80); render(); }
  };
  cozy.refreshItems(handlers);

  const stage = makeElement('div', { class: 'voxel-feast-stage' });
  const snackEl = makeElement('div', { class: 'voxel-snack', 'aria-label': 'Voxel snack' });
  const laserCanvas = makeElement('canvas', { class: 'voxel-laser-canvas', width: 320, height: 140 });
  const laserCtx = laserCanvas.getContext('2d');
  const gridHost = makeElement('div', { class: 'voxel-grid-host' });
  cozy.ui.board.classList.add('voxel-feast-board');
  stage.append(snackEl, laserCanvas);
  cozy.ui.board.append(stage, gridHost);

  function buildBurger() {
    snackEl.innerHTML = '';
    snackEl.append(makeElement('p', { class: 'voxel-endless-tag', text: 'ENDLESS FUN' }));
    const burger = makeElement('div', { class: 'voxel-burger' });
    const pct = snackHp / snackMax;
    BURGER_CUBES.forEach((cube, i) => {
      if (i / BURGER_CUBES.length > pct + 0.12) return;
      burger.append(makeElement('span', {
        class: 'voxel-cube',
        style: `left:${cube.x}px;top:${cube.y}px;width:${cube.w}px;height:${cube.h}px;background:${cube.c}`
      }));
    });
    snackEl.append(burger);
    for (const crumb of crumbs) {
      snackEl.append(makeElement('span', {
        class: 'voxel-crumb',
        style: `left:${crumb.x}%;top:${crumb.y}%;background:${crumb.c};transform:rotate(${crumb.rot}deg)`
      }));
    }
  }

  function startLevel(level) {
    cozy.setLevel(level);
    grid = Array(16).fill(null);
    snackMax = 320 + level * 40;
    snackHp = snackMax;
    selected = null;
    lasers = [];
    crumbs = Array.from({ length: 8 }, (_, i) => ({
      x: 15 + (i * 19) % 70, y: 55 + (i * 11) % 35,
      c: ['#fde68a', '#86efac', '#fca5a5'][i % 3],
      rot: (i * 37) % 90
    }));
    for (let i = 0; i < 4; i++) spawn();
    cozy.armBoosterOffers(handlers);
    cozy.refreshItems(handlers);
    cozy.ui.setStatus('ENDLESS FUN — merge turrets, lasers chip the voxel snack!');
    render();
  }

  function spawn() {
    const empties = grid.map((v, i) => v == null ? i : -1).filter(i => i >= 0);
    if (!empties.length) {
      cozy.ui.setStatus('Grid full — merge or continue.');
      playTone('bad');
      return;
    }
    const i = empties[Math.floor(Math.random() * empties.length)];
    grid[i] = spawnValue(cozy.level);
    playTone('tap');
    render();
  }

  function dps() {
    return grid.reduce((s, v) => s + (v || 0) * 0.05, 0);
  }

  function fireLasers() {
    lasers = [];
    const cols = 4;
    grid.forEach((v, i) => {
      if (!v) return;
      const col = i % cols;
      const row = Math.floor(i / cols);
      lasers.push({
        x: 20 + col * 76 + 34,
        y: 130 - row * 4,
        power: Math.min(1, v / 100),
        hue: v >= 50 ? '#fde047' : '#facc15'
      });
    });
  }

  function tick() {
    fireAcc += dps();
    if (fireAcc >= 1) {
      const dmg = Math.floor(fireAcc);
      fireAcc -= dmg;
      if (dmg > 0 && grid.some(Boolean)) {
        snackHp = Math.max(0, snackHp - dmg);
        fireLasers();
        if (Math.random() < 0.12) playTone('pour');
        if (!prefersReducedMotion() && dmg > 2) {
          crumbs.push({
            x: 20 + Math.random() * 60,
            y: 20 + Math.random() * 50,
            c: '#fde68a',
            rot: Math.random() * 90
          });
          if (crumbs.length > 16) crumbs.shift();
        }
        if (snackHp <= 0) {
          playTone('win');
          cozy.ui.burst(undefined, undefined, '#fde68a', 20);
          cozy.completeLevel({ baseCoins: 90 + cozy.level * 8, handlers }).then(startLevel);
          return;
        }
        render();
      }
    }
    drawLasers();
    requestAnimationFrame(tick);
  }

  function drawLasers() {
    const w = laserCanvas.width;
    const h = laserCanvas.height;
    laserCtx.clearRect(0, 0, w, h);
    if (prefersReducedMotion()) return;
    for (const beam of lasers) {
      const g = laserCtx.createLinearGradient(beam.x, beam.y, beam.x, 8);
      g.addColorStop(0, beam.hue);
      g.addColorStop(0.6, '#fff59e88');
      g.addColorStop(1, 'transparent');
      laserCtx.strokeStyle = g;
      laserCtx.lineWidth = 2 + beam.power * 4;
      laserCtx.beginPath();
      laserCtx.moveTo(beam.x, beam.y);
      laserCtx.lineTo(beam.x + (Math.random() - 0.5) * 6, 6);
      laserCtx.stroke();
      laserCtx.fillStyle = '#fef08a';
      laserCtx.beginPath();
      laserCtx.arc(beam.x, beam.y, 4, 0, Math.PI * 2);
      laserCtx.fill();
    }
    lasers = lasers.map(b => ({ ...b, y: b.y - 0.8 }));
    lasers = lasers.filter(b => b.y > 20);
  }

  function clickCell(idx) {
    if (grid[idx] == null) {
      if (selected != null) { selected = null; render(); }
      return;
    }
    if (selected == null) {
      selected = idx;
      playTone('tap');
      render();
      return;
    }
    if (selected === idx) { selected = null; render(); return; }
    if (grid[selected] === grid[idx]) {
      const next = grid[selected] * 2;
      grid[idx] = next;
      grid[selected] = null;
      selected = null;
      playTone('match');
      cozy.ui.floatText(`Merge ${next}!`, 'combo');
      spawn();
    } else {
      [grid[selected], grid[idx]] = [grid[idx], grid[selected]];
      selected = null;
      playTone('drop');
    }
    render();
  }

  function render() {
    cozy.ui.setStat('level', cozy.level);
    cozy.ui.setStat('snack', `${Math.round((snackHp / snackMax) * 100)}%`);
    cozy.ui.setStat('bots', grid.filter(Boolean).length);
    buildBurger();
    gridHost.innerHTML = '';
    const g = makeElement('div', { class: 'voxel-grid' });
    grid.forEach((v, i) => {
      const isTurret = v != null;
      g.append(makeElement('button', {
        type: 'button',
        class: `voxel-bot${selected === i ? ' is-selected' : ''}${isTurret ? ' is-turret' : ''}`,
        style: v ? `background:${COLORS[v] || '#6366f1'}` : '',
        text: v ? String(v) : '·',
        onClick: () => clickCell(i)
      }));
    });
    gridHost.append(g);
  }

  startLevel(cozy.level);
  requestAnimationFrame(tick);
}