import { makeElement, playTone } from './shared.mjs';
import { bootCozyGame } from './cozy-kit.mjs';

const COLORS = {
  10: '#a78bfa', 20: '#f472b6', 25: '#fb923c', 50: '#facc15',
  100: '#4ade80', 200: '#38bdf8', 400: '#f43f5e'
};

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

  function startLevel(level) {
    cozy.setLevel(level);
    grid = Array(16).fill(null);
    snackMax = 320 + level * 40;
    snackHp = snackMax;
    selected = null;
    for (let i = 0; i < 4; i++) spawn();
    cozy.armBoosterOffers(handlers);
    cozy.refreshItems(handlers);
    cozy.ui.setStatus('Merge matching turrets. Nibble the voxel snack!');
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

  function tick() {
    fireAcc += dps();
    if (fireAcc >= 1) {
      const dmg = Math.floor(fireAcc);
      fireAcc -= dmg;
      if (dmg > 0 && grid.some(Boolean)) {
        snackHp = Math.max(0, snackHp - dmg);
        if (Math.random() < 0.08) playTone('pour');
        if (snackHp <= 0) {
          playTone('win');
          cozy.ui.burst(undefined, undefined, '#fde68a', 20);
          cozy.completeLevel({ baseCoins: 90 + cozy.level * 8, handlers }).then(startLevel);
          return;
        }
        render();
      }
    }
    requestAnimationFrame(tick);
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
      // swap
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
    cozy.ui.board.innerHTML = '';
    const snack = makeElement('div', { class: 'voxel-snack', 'aria-label': 'Voxel snack' });
    const crumbs = Math.ceil((snackHp / snackMax) * 40);
    for (let i = 0; i < crumbs; i++) {
      snack.append(makeElement('span', {
        style: `position:absolute;width:14px;height:14px;border-radius:3px;left:${(i * 47) % 90}%;top:${(i * 31) % 70}%;background:${['#fde68a','#86efac','#fca5a5','#92400e'][i % 4]}`
      }));
    }
    const g = makeElement('div', { class: 'voxel-grid' });
    grid.forEach((v, i) => {
      g.append(makeElement('button', {
        type: 'button',
        class: 'voxel-bot',
        style: v ? `background:${COLORS[v] || '#6366f1'};${selected === i ? 'outline:3px solid #fde68a' : ''}` : 'background:#1e1b4b66;color:transparent',
        text: v ? String(v) : '·',
        onClick: () => clickCell(i)
      }));
    });
    cozy.ui.board.append(snack, g);
  }

  startLevel(cozy.level);
  requestAnimationFrame(tick);
}
