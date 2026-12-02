import { makeElement, playTone } from './shared.mjs';
import { bootCozyGame } from './cozy-kit.mjs';
import { useItem, itemCount } from './economy.mjs';

const PALETTE = [
  { hex: '#ef4444', name: 'red' },
  { hex: '#f97316', name: 'orange' },
  { hex: '#eab308', name: 'yellow' },
  { hex: '#22c55e', name: 'green' },
  { hex: '#06b6d4', name: 'cyan' },
  { hex: '#3b82f6', name: 'blue' },
  { hex: '#a855f7', name: 'purple' }
];
const ARROWS = ['↑', '↓', '←', '→'];
const DIR = { '→': [0, 1], '←': [0, -1], '↑': [-1, 0], '↓': [1, 0] };

function makeLevel(level) {
  const count = Math.min(10, 5 + Math.floor(level / 2));
  const occupied = new Set();
  const buses = [];
  while (buses.length < count) {
    const r = Math.floor(Math.random() * 5);
    const c = Math.floor(Math.random() * 5);
    const key = `${r},${c}`;
    if (occupied.has(key)) continue;
    occupied.add(key);
    const pal = PALETTE[buses.length % PALETTE.length];
    const long = buses.length % 3 === 0;
    const capacity = long ? 30 + ((buses.length * 7 + level) % 20) : 12 + ((buses.length * 5 + level) % 16);
    buses.push({
      id: buses.length,
      r, c,
      color: pal.hex,
      arrow: ARROWS[(buses.length + level) % 4],
      long,
      capacity,
      boarded: 0
    });
  }
  const need = Math.min(5, buses.length);
  // grouped color queue: repeat each boarding color in a cluster
  const queue = [];
  for (const b of buses.slice(0, need)) {
    const group = 3 + (b.id % 3);
    for (let i = 0; i < group; i++) queue.push({ id: b.id, color: b.color, busId: b.id });
  }
  return { buses, queue, exits: 0, need, slots: Array(5).fill(null), moving: null };
}

function puffDust(el) {
  el.classList.add('bus-dust');
  const puff = makeElement('span', { class: 'bus-dust-puff', 'aria-hidden': 'true' });
  el.append(puff);
  setTimeout(() => {
    el.classList.remove('bus-dust');
    puff.remove();
  }, 520);
}

function stickFigure(color) {
  return makeElement('span', {
    class: 'bus-stick',
    style: `--stick:${color}`,
    'aria-hidden': 'true',
    html: '<i class="bus-stick-head"></i><i class="bus-stick-body"></i><i class="bus-stick-legs"></i>'
  });
}

function busFace(bus) {
  return makeElement('span', {
    class: `bus-face${bus.long ? ' is-long' : ' is-van'}`,
    'aria-hidden': 'true',
    html: `
      <span class="bus-windshield"></span>
      <span class="bus-cap">${bus.capacity}</span>
      <span class="bus-arrow">${bus.arrow}</span>
      <span class="bus-wheels"><i></i><i></i>${bus.long ? '<i></i>' : ''}</span>
    `
  });
}

function palmTree() {
  return makeElement('span', {
    class: 'bus-palm',
    'aria-hidden': 'true',
    html: '<i class="bus-palm-trunk"></i><i class="bus-palm-frond f1"></i><i class="bus-palm-frond f2"></i><i class="bus-palm-frond f3"></i>'
  });
}

const root = document.getElementById('game-root');
if (root) {
  root.classList.add('theme-bus-parade');
  let state = makeLevel(1);
  const cozy = bootCozyGame(root, {
    gameId: 'bus-parade',
    title: 'Bus Parade',
    immersive: true,
    hideBoosters: true,
    stats: [
      { id: 'level', label: 'Level', value: '1' },
      { id: 'boarded', label: 'Boarded', value: '0' },
      { id: 'left', label: 'Buses', value: '0' }
    ],
    controls: [{ id: 'reset', label: 'Reset lot', onClick: () => startLevel(cozy.level) }]
  });

  const handlers = {
    hint: () => {
      const next = state.queue[0];
      if (!next) return;
      cozy.ui.setStatus('Hint: slide the matching color bus for the front of the queue.');
      highlightNext(next.color);
    },
    shuffle: () => startLevel(cozy.level),
    continue: () => startLevel(cozy.level),
    undo: () => cozy.ui.setStatus('Lot reshuffled via reset if stuck.')
  };
  cozy.refreshItems(handlers);

  function highlightNext(color) {
    root.querySelectorAll('.bus-tile.is-bus').forEach((btn) => {
      btn.classList.toggle('is-hint', btn.style.getPropertyValue('--bus').trim() === color);
    });
    setTimeout(() => {
      root.querySelectorAll('.bus-tile.is-hint').forEach((b) => b.classList.remove('is-hint'));
    }, 1200);
  }

  function startLevel(level) {
    cozy.setLevel(level);
    state = makeLevel(level);
    cozy.armBoosterOffers(handlers);
    cozy.refreshItems(handlers);
    cozy.ui.setStatus(`Level ${level}: free buses for the boarding colors.`);
    render();
  }

  function tryBoard(bus) {
    // board matching queue passengers into a free P slot
    let free = state.slots.findIndex((s) => s === null);
    if (free < 0) {
      playTone('bad');
      cozy.ui.setStatus('Boarding bay full — clear a bus first.');
      return false;
    }
    // consume matching queue group
    let boarded = 0;
    while (state.queue[0]?.busId === bus.id && boarded < bus.capacity) {
      state.queue.shift();
      boarded += 1;
    }
    if (boarded === 0) {
      playTone('bad');
      cozy.ui.setStatus('That bus is not next in the color queue.');
      return false;
    }
    state.buses = state.buses.filter(b => b.id !== bus.id);
    state.slots[free] = { ...bus, boarded };
    state.exits += 1;
    playTone('match');
    cozy.ui.floatText('Boarded!', 'good');
    cozy.ui.burst(undefined, undefined, bus.color, 14);
    // auto-clear slot after short delay when capacity filled or always after board
    setTimeout(() => {
      const idx = state.slots.findIndex((s) => s && s.id === bus.id);
      if (idx >= 0) state.slots[idx] = null;
      render();
      if (state.exits >= state.need || state.queue.length === 0) {
        cozy.completeLevel({ baseCoins: 60 + cozy.level * 6, handlers }).then(startLevel);
      }
    }, 700);
    return true;
  }

  function slide(bus, tileBtn) {
    const [dr, dc] = DIR[bus.arrow];
    let moved = false;
    let guard = 0;
    while (guard++ < 10) {
      const nr = bus.r + dr;
      const nc = bus.c + dc;
      if (nr < 0 || nr > 4 || nc < 0 || nc > 4) {
        tryBoard(bus);
        render();
        return;
      }
      if (state.buses.some(b => b.r === nr && b.c === nc)) break;
      bus.r = nr;
      bus.c = nc;
      moved = true;
    }
    if (moved) {
      playTone('tap');
      if (tileBtn) puffDust(tileBtn);
    } else playTone('tap');
    render();
  }

  function useBooster(id) {
    if (!handlers[id]) return;
    if (itemCount(id) <= 0 && id !== 'settings') return;
    if (id !== 'settings' && !useItem(id)) return;
    playTone('tap');
    handlers[id]?.();
    cozy.refreshItems(handlers);
    cozy.paintWallet();
    render();
  }

  function renderBoosters(stage) {
    const bar = makeElement('div', { class: 'bus-booster-bar', 'aria-label': 'Boosters' });
    const tools = [
      { id: 'shuffle', icon: '🔄', label: 'Shuffle', badge: itemCount('shuffle') },
      { id: 'hint', icon: '🎈', label: 'Hint', badge: itemCount('hint') },
      { id: 'continue', icon: '👥', label: 'Swap', badge: itemCount('continue') },
      { id: 'settings', icon: '⚙️', label: 'Settings', badge: 0, action: () => startLevel(cozy.level) }
    ];
    for (const t of tools) {
      const btn = makeElement('button', {
        type: 'button',
        class: 'bus-booster-btn',
        'aria-label': t.label,
        title: t.label,
        onClick: () => {
          if (t.action) { t.action(); return; }
          useBooster(t.id);
        }
      });
      btn.append(makeElement('span', { class: 'bus-booster-icon', text: t.icon }));
      if (t.badge > 0) {
        btn.append(makeElement('em', { class: 'bus-booster-badge', text: String(Math.min(9, t.badge)) }));
      }
      bar.append(btn);
    }
    stage.append(bar);
  }

  function renderQueue(stage) {
    const wrap = makeElement('div', { class: 'bus-queue-yard', 'aria-label': 'Passenger queue' });
    wrap.append(palmTree());
    const path = makeElement('div', { class: 'bus-queue-path' });
    // show grouped stickmen (cap for layout)
    const shown = state.queue.slice(0, 48);
    let lastColor = null;
    let group = null;
    for (const q of shown) {
      if (q.color !== lastColor) {
        group = makeElement('div', { class: 'bus-queue-group' });
        path.append(group);
        lastColor = q.color;
      }
      group.append(stickFigure(q.color));
    }
    if (state.queue.length > 48) {
      path.append(makeElement('span', { class: 'bus-queue-more', text: `+${state.queue.length - 48}` }));
    }
    wrap.append(path);
    wrap.append(palmTree());
    // turtles
    wrap.append(makeElement('span', { class: 'bus-turtle left', 'aria-hidden': 'true', text: '🐢' }));
    wrap.append(makeElement('span', { class: 'bus-turtle right', 'aria-hidden': 'true', text: '🐢' }));
    stage.append(wrap);
  }

  function renderBay(stage) {
    const bay = makeElement('div', { class: 'bus-asphalt', 'aria-label': 'Boarding zone' });
    for (let i = 0; i < 5; i++) {
      const slot = state.slots[i];
      const el = makeElement('div', {
        class: `bus-p-slot${slot ? ' is-filled is-bus' : ''}`,
        style: slot ? `--bus:${slot.color}` : undefined
      });
      if (slot) {
        el.append(busFace(slot));
      } else {
        el.append(makeElement('span', { class: 'bus-p-mark', text: 'P' }));
      }
      bay.append(el);
    }
    stage.append(bay);
  }

  function render() {
    cozy.ui.setStat('level', cozy.level);
    cozy.ui.setStat('boarded', `${state.exits}/${state.need}`);
    cozy.ui.setStat('left', state.buses.length);
    cozy.ui.board.innerHTML = '';
    const stage = makeElement('div', { class: 'bus-stage bus-beach' });

    stage.append(makeElement('p', { class: 'bus-level-tag', text: `LEVEL ${cozy.level}` }));
    renderQueue(stage);
    renderBay(stage);

    const lot = makeElement('div', { class: 'bus-lot', 'aria-label': 'Parking lot' });
    const grid = makeElement('div', { class: 'bus-grid bus-grid-5' });
    for (let r = 0; r < 5; r++) {
      const row = makeElement('div', { class: 'bus-row' });
      for (let c = 0; c < 5; c++) {
        const bus = state.buses.find(b => b.r === r && b.c === c);
        if (!bus) {
          row.append(makeElement('button', {
            type: 'button',
            class: 'bus-tile is-empty',
            disabled: true,
            html: '<span class="bus-pad"></span>'
          }));
        } else {
          const btn = makeElement('button', {
            type: 'button',
            class: `bus-tile is-bus${bus.long ? ' is-long' : ' is-van'}`,
            style: `--bus:${bus.color}`,
            'aria-label': `Bus ${bus.capacity} facing ${bus.arrow}`
          });
          btn.append(busFace(bus));
          btn.addEventListener('click', () => slide(bus, btn));
          row.append(btn);
        }
      }
      grid.append(row);
    }
    lot.append(grid);
    stage.append(lot);
    renderBoosters(stage);
    cozy.ui.board.append(stage);
  }

  startLevel(cozy.level);
}
