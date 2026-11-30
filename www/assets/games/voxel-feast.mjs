import { makeElement, playTone } from './shared.mjs';
import { bootCozyGame } from './cozy-kit.mjs';

/** Voxel Burger Merge — ref: floating voxel burger, laser turrets, merge grid, ENDLESS FUN! */
const COLS = 4;
const ROWS = 3;
const SLOT = COLS * ROWS;
const BOT_COLORS = {
  4: '#a78bfa',
  8: '#fb923c',
  16: '#4ade80',
  32: '#38bdf8',
  44: '#f472b6',
  50: '#facc15',
  100: '#f97316',
  131: '#eab308'
};

function colorFor(v) {
  const keys = Object.keys(BOT_COLORS).map(Number).sort((a, b) => a - b);
  let c = BOT_COLORS[keys[0]];
  for (const k of keys) if (v >= k) c = BOT_COLORS[k];
  return c;
}

function spawnValue(level) {
  const pool = level < 3 ? [4, 4, 8] : level < 8 ? [4, 8, 16, 50] : [8, 16, 44, 50];
  return pool[Math.floor(Math.random() * pool.length)];
}

const root = document.getElementById('game-root');
if (root) {
  root.classList.add('theme-voxel-feast');

  let grid = Array(SLOT).fill(null);
  let snackHp = 100;
  let snackMax = 100;
  let selected = null;
  let firing = [];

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
    hint: () => cozy.ui.setStatus('Hint: merge two equal numbers, park big guns on the front row.'),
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
    snackMax = 90 + level * 35;
    snackHp = snackMax;
    grid = Array(SLOT).fill(null);
    for (let i = 0; i < 5; i++) {
      const idx = Math.floor(Math.random() * SLOT);
      grid[idx] = spawnValue(level);
    }
    selected = null;
    firing = [];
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
      dmg += Math.max(1, Math.floor(g.v / 8));
      return g;
    });
    snackHp = Math.max(0, snackHp - dmg);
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

  function burgerLayers() {
    const pct = snackHp / snackMax;
    const layers = [
      { name: 'bun-top', color: '#fbbf24' },
      { name: 'lettuce', color: '#4ade80' },
      { name: 'tomato', color: '#f87171' },
      { name: 'patty', color: '#78350f' },
      { name: 'bun-bot', color: '#f59e0b' }
    ];
    const visible = Math.max(1, Math.ceil(layers.length * pct));
    return layers.slice(0, visible);
  }

  function turretHtml(v) {
    return `<span class="voxel-cannon-glow" aria-hidden="true"></span>`
      + `<span class="voxel-cannon-icon" aria-hidden="true">⚡</span>`
      + `<strong class="voxel-cannon-val">${v}</strong>`;
  }

  function render() {
    cozy.ui.setStat('level', cozy.level);
    cozy.ui.setStat('snack', `${Math.round((snackHp / snackMax) * 100)}%`);
    cozy.ui.setStat('bots', grid.filter(Boolean).length);
    cozy.ui.board.innerHTML = '';

    const stage = makeElement('div', { class: 'voxel-stage' });
    const snack = makeElement('div', { class: 'voxel-snack-burger', 'aria-label': 'Voxel burger' });
    for (const layer of burgerLayers()) {
      const row = makeElement('div', { class: `voxel-burger-layer is-${layer.name}` });
      const cubes = Math.max(5, Math.floor(10 * (snackHp / snackMax) + 3));
      for (let i = 0; i < cubes; i++) {
        row.append(makeElement('span', {
          class: 'voxel-cube is-chunky',
          style: `background:${layer.color};animation-delay:${(i % 5) * 0.08}s`
        }));
      }
      snack.append(row);
    }
    if (firing.length) {
      const beams = makeElement('div', { class: 'voxel-beams is-strong', 'aria-hidden': 'true' });
      firing.forEach((g, idx) => {
        const left = 12.5 + (g.i + 0.5) * (100 / COLS);
        beams.append(makeElement('span', {
          class: 'voxel-beam is-laser',
          style: `left:${left}%;opacity:${0.75 + (g.v % 10) / 40}`
        }));
      });
      snack.append(beams);
    }

    const active = makeElement('div', { class: 'voxel-active-line' });
    for (let i = 0; i < COLS; i++) {
      const v = grid[i];
      if (!v) {
        active.append(makeElement('div', { class: 'voxel-turret is-empty' }));
        continue;
      }
      active.append(makeElement('div', {
        class: 'voxel-turret is-firing is-cannon',
        style: `--bot:${colorFor(v)};background:linear-gradient(160deg,#fff8,#0000),${colorFor(v)}`,
        html: turretHtml(v)
      }));
    }

    const g = makeElement('div', { class: 'voxel-grid' });
    for (let i = 0; i < SLOT; i++) {
      const v = grid[i];
      const btn = makeElement('button', {
        type: 'button',
        class: `voxel-bot${selected === i ? ' is-selected' : ''}${!v ? ' is-empty' : ' is-cannon'}`,
        style: v ? `--bot:${colorFor(v)};background:linear-gradient(145deg,#ffffff66,transparent 42%),${colorFor(v)}` : '',
        html: v ? turretHtml(v) : '',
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

    const vibe = makeElement('p', { class: 'voxel-vibe', text: 'ENDLESS FUN!' });
    const mascot = makeElement('div', { class: 'voxel-mascot', 'aria-hidden': 'true', text: '🤖' });
    stage.append(snack, active, g, makeElement('div', { class: 'voxel-footer' }, [mascot, vibe]));
    cozy.ui.board.append(stage);
  }

  startLevel(cozy.level);
}
