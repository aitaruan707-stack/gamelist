import { makeElement, playTone } from './shared.mjs';
import { bootCozyGame } from './cozy-kit.mjs';

const PALETTE = ['#ef4444', '#eab308', '#22c55e', '#3b82f6', '#a855f7', '#f97316'];
const ARROWS = ['↑', '↓', '←', '→'];
const DIR = { '→': [0, 1], '←': [0, -1], '↑': [-1, 0], '↓': [1, 0] };

function makeLevel(level) {
  const count = Math.min(8, 4 + Math.floor(level / 3));
  const occupied = new Set();
  const buses = [];
  while (buses.length < count) {
    const r = Math.floor(Math.random() * 4);
    const c = Math.floor(Math.random() * 4);
    const key = `${r},${c}`;
    if (occupied.has(key)) continue;
    occupied.add(key);
    const color = PALETTE[buses.length % PALETTE.length];
    buses.push({
      id: buses.length,
      r, c,
      color,
      arrow: ARROWS[(buses.length + level) % 4]
    });
  }
  const need = Math.min(4, buses.length);
  const queue = buses.slice(0, need).map(b => ({ id: b.id, color: b.color }));
  return { buses, queue, exits: 0, need };
}

function puffDust(btn) {
  btn.classList.add('bus-dust');
  const puff = makeElement('span', { class: 'bus-dust-puff', 'aria-hidden': 'true' });
  btn.append(puff);
  setTimeout(() => {
    btn.classList.remove('bus-dust');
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
    class: 'bus-face',
    'aria-hidden': 'true',
    html: `
      <span class="bus-windshield"></span>
      <span class="bus-arrow">${bus.arrow}</span>
      <span class="bus-wheels"><i></i><i></i></span>
    `
  });
}

const root = document.getElementById('game-root');
if (root) {
  root.classList.add('theme-bus-parade');
  let state = makeLevel(1);
  const cozy = bootCozyGame(root, {
    gameId: 'bus-parade',
    title: 'Bus Parade',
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
      cozy.ui.setStatus(`Hint: slide the matching color bus for the front of the queue.`);
    },
    shuffle: () => startLevel(cozy.level),
    continue: () => startLevel(cozy.level)
  };
  cozy.refreshItems(handlers);

  function startLevel(level) {
    cozy.setLevel(level);
    state = makeLevel(level);
    cozy.armBoosterOffers(handlers);
    cozy.refreshItems(handlers);
    cozy.ui.setStatus(`Level ${level}: free buses for the boarding colors.`);
    render();
  }

  function slide(bus, tileBtn) {
    const [dr, dc] = DIR[bus.arrow];
    let moved = false;
    let guard = 0;
    while (guard++ < 8) {
      const nr = bus.r + dr;
      const nc = bus.c + dc;
      if (nr < 0 || nr > 3 || nc < 0 || nc > 3) {
        if (state.queue[0]?.id === bus.id) {
          state.buses = state.buses.filter(b => b.id !== bus.id);
          state.queue.shift();
          state.exits += 1;
          playTone('match');
          cozy.ui.floatText('Boarded!', 'good');
          cozy.ui.burst(undefined, undefined, bus.color, 14);
          if (state.exits >= state.need) {
            cozy.completeLevel({ baseCoins: 60 + cozy.level * 6, handlers }).then(startLevel);
            return;
          }
        } else {
          playTone('bad');
          cozy.ui.setStatus('That bus is not next in the color queue.');
        }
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

  function render() {
    cozy.ui.setStat('level', cozy.level);
    cozy.ui.setStat('boarded', `${state.exits}/${state.need}`);
    cozy.ui.setStat('left', state.buses.length);
    cozy.ui.board.innerHTML = '';
    const stage = makeElement('div', { class: 'bus-stage' });

    stage.append(makeElement('p', { class: 'bus-banner', text: 'COLOR BUS ESCAPE' }));

    const queueBar = makeElement('div', { class: 'bus-queue', 'aria-label': 'Color queue' });
    state.queue.forEach((q, i) => {
      const chip = makeElement('span', {
        class: `bus-queue-chip${i === 0 ? ' is-next' : ''}`,
        title: 'Next boarding color'
      });
      chip.append(stickFigure(q.color));
      queueBar.append(chip);
    });
    stage.append(queueBar);

    const parking = makeElement('div', { class: 'bus-parking', 'aria-label': 'Parking bay' });
    for (let i = 0; i < state.need; i++) {
      const filled = i < state.exits;
      parking.append(makeElement('div', {
        class: `bus-p-slot${filled ? ' is-filled' : ''}`,
        text: filled ? '✓' : 'P'
      }));
    }
    stage.append(parking);

    const grid = makeElement('div', { class: 'bus-grid' });
    for (let r = 0; r < 4; r++) {
      const row = makeElement('div', { class: 'bus-row' });
      for (let c = 0; c < 4; c++) {
        const bus = state.buses.find(b => b.r === r && b.c === c);
        if (!bus) {
          row.append(makeElement('button', {
            type: 'button',
            class: 'bus-tile is-empty',
            disabled: true,
            html: '<span class="bus-pad">P</span>'
          }));
        } else {
          const btn = makeElement('button', {
            type: 'button',
            class: 'bus-tile is-bus',
            style: `--bus:${bus.color}`,
            'aria-label': `Bus facing ${bus.arrow}`
          });
          btn.append(busFace(bus));
          btn.addEventListener('click', () => slide(bus, btn));
          row.append(btn);
        }
      }
      grid.append(row);
    }
    stage.append(grid);
    stage.append(makeElement('div', { class: 'bus-shore', 'aria-hidden': 'true' }));
    cozy.ui.board.append(stage);
  }

  startLevel(cozy.level);
}
