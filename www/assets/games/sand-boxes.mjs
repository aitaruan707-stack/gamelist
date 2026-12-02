import { makeElement, playTone } from './shared.mjs';
import { bootCozyGame } from './cozy-kit.mjs';
import { getWallet } from './economy.mjs';

const COLORS = [
  { name: 'Red', hex: '#ef4444' },
  { name: 'Blue', hex: '#3b82f6' },
  { name: 'Green', hex: '#22c55e' },
  { name: 'Yellow', hex: '#eab308' }
];

/* Fixed seats on a 5×4 tray grid (col, row) — matches ref composition. */
const BOX_SEATS = [
  [1, 0],
  [3, 0],
  [0, 2],
  [2, 3]
];

const LEVEL_SECONDS = 240;

function fmtClock(sec) {
  const s = Math.max(0, sec);
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

const root = document.getElementById('game-root');
if (root) {
  root.classList.add('theme-sand-boxes');
  let boxes = COLORS.map((c, i) => ({ ...c, fill: 0, id: i, col: BOX_SEATS[i][0], row: BOX_SEATS[i][1] }));
  let active = 0;
  let pouring = false;
  let layer = 0;
  let timer = null;
  let clockId = null;
  let timeLeft = LEVEL_SECONDS;
  let particleTick = 0;

  const cozy = bootCozyGame(root, {
    gameId: 'sand-boxes',
    title: 'Sand Boxes',
    immersive: true,
    hideBoosters: true,
    stats: [
      { id: 'level', label: 'Level', value: '1' },
      { id: 'fill', label: 'Fill', value: '0%' },
      { id: 'done', label: 'Done', value: '0/4' },
      { id: 'time', label: 'Time', value: fmtClock(LEVEL_SECONDS) }
    ],
    controls: []
  });

  const handlers = {
    freeze: () => {
      pouring = false;
      clearInterval(timer);
      cozy.ui.setStatus('Pause Dew — stream paused.');
      render();
    },
    hint: () => cozy.ui.setStatus(`Hint: place the ${COLORS[layer % 4].name} box under the spout.`),
    continue: () => startLevel(cozy.level)
  };
  cozy.refreshItems(handlers);

  function clearTimers() {
    clearInterval(timer);
    clearInterval(clockId);
    timer = null;
    clockId = null;
  }

  function startClock() {
    clearInterval(clockId);
    clockId = setInterval(() => {
      if (pouring) timeLeft = Math.max(0, timeLeft - 1);
      cozy.ui.setStat('time', fmtClock(timeLeft));
      const el = root.querySelector('[data-sand-pill="timer"]');
      if (el) el.textContent = fmtClock(timeLeft);
      if (timeLeft <= 0) {
        pouring = false;
        clearInterval(timer);
        cozy.ui.setStatus('Time’s up — try again or continue.');
        render();
      }
    }, 1000);
  }

  function startLevel(level) {
    cozy.setLevel(level);
    boxes = COLORS.map((c, i) => ({
      ...c,
      fill: 0,
      id: i,
      col: BOX_SEATS[i][0],
      row: BOX_SEATS[i][1]
    }));
    active = 0;
    layer = 0;
    pouring = false;
    particleTick = 0;
    timeLeft = Math.max(90, LEVEL_SECONDS - Math.floor(level / 2) * 5);
    clearTimers();
    startClock();
    cozy.armBoosterOffers(handlers);
    cozy.refreshItems(handlers);
    cozy.paintWallet();
    cozy.ui.setStatus('Slide the matching box under the glowing sand.');
    render();
  }

  function togglePour() {
    pouring = !pouring;
    if (pouring) {
      playTone('pour');
      clearInterval(timer);
      timer = setInterval(tick, 120);
    } else clearInterval(timer);
    render();
  }

  function spawnPourParticles(streamEl) {
    const hex = COLORS[layer % 4].hex;
    for (let i = 0; i < 3; i++) {
      const p = makeElement('span', {
        class: 'sand-particle',
        style: `background:${hex};left:${42 + Math.random() * 16}%;animation-delay:${Math.random() * 0.15}s`
      });
      streamEl.append(p);
      setTimeout(() => p.remove(), 900);
    }
  }

  function tick() {
    const colorIdx = layer % 4;
    const box = boxes[active];
    particleTick += 1;
    if (box.id !== colorIdx) return;
    if (box.fill >= 100) return;
    box.fill = Math.min(100, box.fill + 2 + Math.floor(cozy.level / 8));
    const stream = cozy.ui.board.querySelector('.sand-stream');
    if (stream && particleTick % 2 === 0) spawnPourParticles(stream);
    if (box.fill >= 100) {
      playTone('match');
      cozy.ui.floatText('Full!', 'good');
      cozy.ui.burst(undefined, undefined, box.hex, 12);
      if (boxes.every((b) => b.fill >= 100)) {
        pouring = false;
        clearInterval(timer);
        clearInterval(clockId);
        cozy.completeLevel({ baseCoins: 70 + cozy.level * 5, handlers }).then(startLevel);
        return;
      }
      layer += 1;
    }
    render();
  }

  function selectBox(idx) {
    if (active === idx) {
      togglePour();
      return;
    }
    active = idx;
    playTone('tap');
    if (pouring) {
      /* keep pouring into newly selected box */
    }
    render();
  }

  function render() {
    const done = boxes.filter((b) => b.fill >= 100).length;
    const avg = Math.round(boxes.reduce((s, b) => s + b.fill, 0) / 4);
    const pourColor = COLORS[layer % 4];
    const wallet = getWallet();
    cozy.ui.setStat('level', cozy.level);
    cozy.ui.setStat('fill', `${avg}%`);
    cozy.ui.setStat('done', `${done}/4`);
    cozy.ui.setStat('time', fmtClock(timeLeft));
    cozy.ui.board.innerHTML = '';

    const stage = makeElement('div', {
      class: `sand-app${pouring ? ' is-pouring' : ''}`
    });

    const top = makeElement('div', { class: 'sand-topbar' }, [
      makeElement('div', { class: 'sand-pill sand-pill-coin' }, [
        makeElement('span', { class: 'sand-coin-ico', 'aria-hidden': 'true', text: '🪙' }),
        makeElement('strong', { 'data-sand-pill': 'coins', text: String(wallet.coins) })
      ]),
      makeElement('div', { class: 'sand-pill sand-pill-timer' }, [
        makeElement('strong', { 'data-sand-pill': 'timer', text: fmtClock(timeLeft) })
      ]),
      makeElement('div', { class: 'sand-topbar-right' }, [
        makeElement('div', { class: 'sand-pill sand-pill-level' }, [
          makeElement('strong', { text: `Level ${cozy.level}` })
        ]),
        makeElement('button', {
          type: 'button',
          class: 'sand-gear',
          'aria-label': 'Settings',
          onClick: () => {
            playTone('tap');
            cozy.ui.muteBtn?.click();
          },
          html: '<span aria-hidden="true">⚙</span>'
        })
      ])
    ]);

    const tray = makeElement('div', { class: 'sand-tray-frame sand-stage' });

    const tank = makeElement('div', {
      class: 'sand-tank',
      role: 'button',
      tabindex: '0',
      'aria-label': pouring ? 'Pause pour' : 'Start pour',
      onClick: togglePour
    });
    const order = [0, 1, 2, 3].map((i) => (layer + i) % 4);
    order.reverse().forEach((ci, depth) => {
      tank.append(makeElement('div', {
        class: 'sand-layer',
        style: `--sand:${COLORS[ci].hex};flex:${1 + (depth === 3 ? 1.15 : 0)}`
      }));
    });

    const activeBox = boxes[active];
    const streamLeft = ((activeBox.col + 0.5) / 5) * 100;

    const stream = makeElement('div', {
      class: 'sand-stream',
      'aria-hidden': 'true',
      style: `left:${streamLeft}%`
    });
    if (pouring) {
      stream.append(makeElement('div', {
        class: 'sand-stream-core',
        style: `background:linear-gradient(180deg, ${pourColor.hex}, color-mix(in srgb, ${pourColor.hex} 35%, #fff))`
      }));
    }

    const grid = makeElement('div', { class: 'sand-grid-5', role: 'grid' });
    for (let i = 0; i < 20; i++) {
      const col = i % 5;
      const row = Math.floor(i / 5);
      const cell = makeElement('div', {
        class: 'sand-grid-cell',
        role: 'gridcell'
      });
      const boxIdx = boxes.findIndex((b) => b.col === col && b.row === row);
      if (boxIdx >= 0) {
        const box = boxes[boxIdx];
        const btn = makeElement('button', {
          type: 'button',
          class: `sand-box${active === boxIdx ? ' is-active' : ''}${box.fill >= 100 ? ' is-full' : ''}`,
          style: `--box:${box.hex}`,
          'aria-label': `${box.name} box ${box.fill}%`,
          onClick: (e) => {
            e.stopPropagation();
            selectBox(boxIdx);
          }
        });
        btn.append(
          makeElement('div', {
            class: 'fill',
            style: `height:${box.fill}%;background:linear-gradient(180deg, color-mix(in srgb, ${box.hex} 55%, #fff), ${box.hex})`
          }),
          makeElement('span', { class: 'sand-box-rim', 'aria-hidden': 'true' }),
          makeElement('span', { class: 'sand-box-label', text: `${box.fill}%` })
        );
        cell.append(btn);
        cell.classList.add('has-box');
      }
      grid.append(cell);
    }

    tray.append(tank, stream, grid);

    const footer = makeElement('div', { class: 'sand-footer' }, [
      makeElement('p', {
        class: 'sand-banner',
        html: '<span class="sand-banner-fill">FILL EVERY</span> <span class="sand-banner-box">BOX!</span>'
      })
    ]);

    stage.append(top, tray, footer);
    cozy.ui.board.append(stage);
  }

  startLevel(cozy.level);
}
