import { makeElement, playTone } from './shared.mjs';
import { bootCozyGame } from './cozy-kit.mjs';

/** Voxel Burger Merge — deep blue stage, floating voxel burger, laser turrets, merge bots. */
const COLS = 4;
const ROWS = 3;
const SLOT = COLS * ROWS;
const BOT_COLORS = {
  4: '#4ade80',
  8: '#fb923c',
  16: '#38bdf8',
  32: '#a78bfa',
  44: '#a16207',
  48: '#facc15',
  50: '#facc15',
  64: '#f97316',
  100: '#ef4444',
  131: '#eab308'
};

function colorFor(v) {
  const keys = Object.keys(BOT_COLORS).map(Number).sort((a, b) => a - b);
  let c = BOT_COLORS[keys[0]];
  for (const k of keys) if (v >= k) c = BOT_COLORS[k];
  return c;
}

function spawnValue(level) {
  const pool = level < 3 ? [4, 4, 8, 50] : level < 8 ? [4, 8, 16, 44, 50] : [8, 16, 44, 48, 50];
  return pool[Math.floor(Math.random() * pool.length)];
}

/** Deterministic hash so melt state is stable across re-renders. */
function cubeHash(x, y) {
  return ((x * 17 + y * 31 + 101) >>> 0) % 1000 / 1000;
}

/** Build a chunky voxel burger silhouette as absolute-positioned cubes. */
function burgerCubePlan(hpRatio) {
  const layers = [
    { y: 0, color: '#fbbf24', shade: '#d97706', rows: [[0, 1, 1, 1, 1, 1, 1, 0], [1, 1, 1, 1, 1, 1, 1, 1], [0, 1, 1, 1, 1, 1, 1, 0]] },
    { y: 3, color: '#4ade80', shade: '#16a34a', rows: [[0, 1, 1, 1, 1, 1, 0], [1, 1, 1, 1, 1, 1, 1]] },
    { y: 5, color: '#f87171', shade: '#dc2626', rows: [[0, 1, 1, 1, 1, 0], [1, 1, 1, 1, 1, 1]] },
    { y: 7, color: '#78350f', shade: '#451a03', rows: [[0, 1, 1, 1, 1, 1, 0], [1, 1, 1, 1, 1, 1, 1], [0, 1, 1, 1, 1, 1, 0]] },
    { y: 10, color: '#f59e0b', shade: '#b45309', rows: [[0, 1, 1, 1, 1, 1, 1, 0], [1, 1, 1, 1, 1, 1, 1, 1]] }
  ];
  const maxY = 12;
  const damage = 1 - Math.max(0.08, Math.min(1, hpRatio));
  const cubes = [];
  for (const layer of layers) {
    layer.rows.forEach((row, ri) => {
      const y = layer.y + ri;
      const w = row.length;
      row.forEach((on, ci) => {
        if (!on) return;
        const x = ci - (w - 1) / 2;
        // Prefer melting bottom-left cubes as HP drops
        const meltBias = (ci / Math.max(1, w - 1)) * 0.32 + (y / maxY) * 0.68;
        const gone = meltBias < damage && cubeHash(ci, y) < damage * 1.15;
        if (gone) return;
        cubes.push({
          x,
          y,
          color: layer.color,
          shade: layer.shade,
          melt: meltBias < damage + 0.18 && cubeHash(ci + 3, y + 5) < 0.55
        });
      });
    });
  }
  return cubes;
}

function robotMascotSvg() {
  return `<svg class="voxel-mascot-svg" viewBox="0 0 96 110" aria-hidden="true">
    <ellipse cx="48" cy="102" rx="28" ry="6" fill="#0b1e4a88"/>
    <rect x="22" y="38" width="52" height="48" rx="14" fill="#38bdf8"/>
    <rect x="22" y="38" width="52" height="48" rx="14" fill="url(#vmg)" opacity=".55"/>
    <rect x="18" y="28" width="60" height="28" rx="12" fill="#0f172a"/>
    <circle cx="36" cy="42" r="8" fill="#fff"/><circle cx="60" cy="42" r="8" fill="#fff"/>
    <circle cx="38" cy="43" r="3.2" fill="#0f172a"/><circle cx="62" cy="43" r="3.2" fill="#0f172a"/>
    <rect x="34" y="58" width="28" height="10" rx="5" fill="#7dd3fc"/>
    <rect x="14" y="52" width="12" height="22" rx="6" fill="#0ea5e9"/>
    <rect x="70" y="48" width="18" height="10" rx="4" fill="#67e8f9"/>
    <rect x="84" y="46" width="10" height="14" rx="3" fill="#e0f2fe"/>
    <rect x="28" y="84" width="14" height="16" rx="5" fill="#0284c7"/>
    <rect x="54" y="84" width="14" height="16" rx="5" fill="#0284c7"/>
    <defs><linearGradient id="vmg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fff"/><stop offset="100%" stop-color="#0284c7"/>
    </linearGradient></defs>
  </svg>`;
}

function botFaceHtml(v, isTurret) {
  const glow = isTurret
    ? '<span class="voxel-cannon-glow" aria-hidden="true"></span><span class="voxel-barrel" aria-hidden="true"></span>'
    : '<span class="voxel-bot-legs" aria-hidden="true"><i></i><i></i></span>';
  return `${glow}<strong class="voxel-cannon-val">${v}</strong>`;
}

const root = document.getElementById('game-root');
if (root) {
  root.classList.add('theme-voxel-feast');

  let grid = Array(SLOT).fill(null);
  let snackHp = 100;
  let snackMax = 100;
  let selected = null;
  let firing = [];
  let crumbs = [];

  const cozy = bootCozyGame(root, {
    gameId: 'voxel-feast',
    title: 'Voxel Burger Merge',
    stats: [
      { id: 'level', label: 'Level', value: '1' },
      { id: 'snack', label: 'Snack', value: '100%' },
      { id: 'bots', label: 'Bots', value: '0' }
    ],
    controls: [{ id: 'reset', label: 'Reset', onClick: () => startLevel(cozy.level) }]
  });

  const handlers = {
    shuffle: () => {
      const vals = grid.filter(Boolean);
      for (let i = vals.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [vals[i], vals[j]] = [vals[j], vals[i]];
      }
      grid = Array(SLOT).fill(null);
      vals.forEach((v, i) => { grid[i] = v; });
      playTone('match');
      render();
    },
    hint: () => cozy.ui.setStatus('Hint: merge equal bots, park big guns on the front row.'),
    magnet: () => {
      for (let i = 0; i < SLOT; i++) {
        if (!grid[i]) continue;
        for (let j = i + 1; j < SLOT; j++) {
          if (grid[j] === grid[i]) {
            grid[i] *= 2;
            grid[j] = null;
            playTone('win');
            render();
            return;
          }
        }
      }
    },
    continue: () => {
      const empty = grid.findIndex((x) => !x);
      if (empty >= 0) grid[empty] = spawnValue(cozy.level);
      render();
    }
  };
  cozy.refreshItems(handlers);

  function startLevel(level) {
    cozy.setLevel(level);
    snackMax = 160 + level * 45;
    snackHp = snackMax;
    grid = Array(SLOT).fill(null);
    for (let i = 0; i < 5; i++) {
      const idx = Math.floor(Math.random() * SLOT);
      grid[idx] = spawnValue(level);
    }
    // Ensure at least one front gun so lasers appear without melting the burger instantly
    if (!grid[0] && !grid[1] && !grid[2] && !grid[3]) {
      grid[0] = level < 4 ? 16 : 32;
    }
    selected = null;
    firing = [];
    crumbs = [];
    cozy.armBoosterOffers(handlers);
    cozy.refreshItems(handlers);
    cozy.ui.setStatus('Merge matching turrets. Melt the voxel burger!');
    render();
  }

  function frontTurrets() {
    return grid.slice(0, COLS).map((v, i) => (v ? { v, i } : null)).filter(Boolean);
  }

  function tryMerge(from, to) {
    if (from === to || grid[from] == null || grid[to] == null) return false;
    if (grid[from] !== grid[to]) return false;
    grid[to] = grid[from] * 2;
    if (grid[to] > 200) grid[to] = 200;
    grid[from] = null;
    playTone('match');
    cozy.ui.floatText(`Merge ${grid[to]}!`, 'combo');
    return true;
  }

  function spawnIfNeeded() {
    if (grid.every(Boolean)) {
      cozy.ui.setStatus('Grid full — merge or continue.');
      return;
    }
    const empties = grid.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
    const pick = empties[Math.floor(Math.random() * empties.length)];
    grid[pick] = spawnValue(cozy.level);
  }

  function tickFire() {
    const guns = frontTurrets();
    if (!guns.length || snackHp <= 0) return;
    let dmg = 0;
    firing = guns.map((g) => {
      dmg += Math.max(1, Math.floor(g.v / 12));
      return g;
    });
    snackHp = Math.max(0, snackHp - dmg);
    crumbs = Array.from({ length: Math.min(10, 3 + dmg) }, (_, i) => ({
      x: 18 + Math.random() * 40,
      y: 55 + Math.random() * 25,
      color: ['#fbbf24', '#4ade80', '#f87171', '#78350f'][i % 4],
      delay: i * 0.05
    }));
    if (dmg) playTone('tap');
    if (snackHp <= 0) {
      playTone('win');
      cozy.ui.burst(undefined, undefined, '#fde68a', 22);
      cozy.completeLevel({ baseCoins: 90 + cozy.level * 8, handlers }).then(startLevel);
      return;
    }
    render();
  }

  setInterval(tickFire, 900);

  function render() {
    cozy.ui.setStat('level', cozy.level);
    cozy.ui.setStat('snack', `${Math.round((snackHp / snackMax) * 100)}%`);
    cozy.ui.setStat('bots', grid.filter(Boolean).length);
    cozy.ui.board.innerHTML = '';

    const stage = makeElement('div', { class: 'voxel-stage' });
    const arena = makeElement('div', { class: 'voxel-arena' });

    const snack = makeElement('div', {
      class: 'voxel-snack-burger',
      'aria-label': `Voxel burger ${Math.round((snackHp / snackMax) * 100)} percent`
    });
    const stack = makeElement('div', { class: 'voxel-burger-stack' });
    const plan = burgerCubePlan(snackHp / snackMax);
    for (const cube of plan) {
      stack.append(makeElement('span', {
        class: `voxel-cube is-chunky${cube.melt ? ' is-melting' : ''}`,
        style: [
          `--vx:${cube.x}`,
          `--vy:${cube.y}`,
          `background:linear-gradient(145deg,#fff8 0%,${cube.color} 38%,${cube.shade} 100%)`,
          `animation-delay:${((cube.x + cube.y) % 5) * 0.07}s`
        ].join(';')
      }));
    }
    snack.append(stack);

    if (crumbs.length) {
      const crumbLayer = makeElement('div', { class: 'voxel-crumb-layer', 'aria-hidden': 'true' });
      crumbs.forEach((c) => {
        crumbLayer.append(makeElement('span', {
          class: 'voxel-crumb-bit',
          style: `left:${c.x}%;top:${c.y}%;background:${c.color};animation-delay:${c.delay}s`
        }));
      });
      snack.append(crumbLayer);
    }

    if (firing.length) {
      const beams = makeElement('div', { class: 'voxel-beams is-strong', 'aria-hidden': 'true' });
      firing.forEach((g) => {
        const left = ((g.i + 0.5) / COLS) * 100;
        beams.append(makeElement('span', {
          class: 'voxel-beam is-laser',
          style: `left:${left}%`
        }));
        beams.append(makeElement('span', {
          class: 'voxel-beam-impact',
          style: `left:${left}%`
        }));
      });
      snack.append(beams);
    }

    const active = makeElement('div', { class: 'voxel-active-line', 'aria-label': 'Laser turrets' });
    for (let i = 0; i < COLS; i++) {
      const v = grid[i];
      if (!v) {
        active.append(makeElement('div', { class: 'voxel-turret is-empty' }));
        continue;
      }
      active.append(makeElement('div', {
        class: 'voxel-turret is-firing is-cannon',
        style: `--bot:${colorFor(v)}`,
        html: botFaceHtml(v, true)
      }));
    }

    const g = makeElement('div', { class: 'voxel-grid', 'aria-label': 'Merge grid' });
    for (let i = 0; i < SLOT; i++) {
      const v = grid[i];
      const btn = makeElement('button', {
        type: 'button',
        class: `voxel-bot${selected === i ? ' is-selected' : ''}${!v ? ' is-empty' : ' is-cannon'}`,
        style: v ? `--bot:${colorFor(v)}` : '',
        html: v ? botFaceHtml(v, false) : '',
        'aria-label': v ? `Bot ${v}` : `Empty ${i + 1}`,
        onClick: () => {
          if (!v) {
            if (selected != null && grid[selected]) {
              grid[i] = grid[selected];
              grid[selected] = null;
              selected = null;
              playTone('drop');
              spawnIfNeeded();
              render();
            }
            return;
          }
          if (selected == null) {
            selected = i;
            playTone('tap');
            render();
            return;
          }
          if (selected === i) {
            selected = null;
            render();
            return;
          }
          if (tryMerge(selected, i)) {
            selected = null;
            spawnIfNeeded();
            render();
            return;
          }
          const tmp = grid[i];
          grid[i] = grid[selected];
          grid[selected] = tmp;
          selected = null;
          playTone('drop');
          render();
        }
      });
      g.append(btn);
    }

    arena.append(snack, active, g);

    const foot = makeElement('div', { class: 'voxel-footer' }, [
      makeElement('div', { class: 'voxel-mascot', 'aria-hidden': 'true', html: robotMascotSvg() }),
      makeElement('p', { class: 'voxel-vibe', text: 'ENDLESS FUN!' })
    ]);
    const floor = makeElement('div', { class: 'voxel-checkered', 'aria-hidden': 'true' });

    stage.append(arena, foot, floor);
    cozy.ui.board.append(stage);
  }

  startLevel(cozy.level);
}
