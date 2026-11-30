import { makeElement, playTone } from './shared.mjs';
import { bootCozyGame } from './cozy-kit.mjs';

const COLORS = [
  { name: 'Red', hex: '#ef4444' },
  { name: 'Blue', hex: '#3b82f6' },
  { name: 'Green', hex: '#22c55e' },
  { name: 'Yellow', hex: '#eab308' }
];

const root = document.getElementById('game-root');
if (root) {
  root.classList.add('theme-sand-boxes');
  let boxes = COLORS.map((c, i) => ({ ...c, fill: 0, id: i }));
  let active = 0;
  let pouring = false;
  let layer = 0;
  let timer = null;
  let particleTick = 0;

  const cozy = bootCozyGame(root, {
    gameId: 'sand-boxes',
    title: 'Sand Boxes',
    stats: [
      { id: 'level', label: 'Level', value: '1' },
      { id: 'fill', label: 'Fill', value: '0%' },
      { id: 'done', label: 'Done', value: '0/4' }
    ],
    controls: [
      { id: 'pour', label: 'Pour', primary: true, onClick: togglePour },
      { id: 'reset', label: 'Reset', onClick: () => startLevel(cozy.level) }
    ]
  });
  const handlers = {
    freeze: () => {
      pouring = false;
      if (cozy.ui.actions?.pour) cozy.ui.actions.pour.textContent = 'Pour';
      clearInterval(timer);
      cozy.ui.setStatus('Pause Dew — stream paused.');
      render();
    },
    hint: () => cozy.ui.setStatus(`Hint: place the ${COLORS[layer % 4].name} box under the spout.`),
    continue: () => startLevel(cozy.level)
  };
  cozy.refreshItems(handlers);

  function startLevel(level) {
    cozy.setLevel(level);
    boxes = COLORS.map((c, i) => ({ ...c, fill: 0, id: i }));
    active = 0;
    layer = 0;
    pouring = false;
    particleTick = 0;
    clearInterval(timer);
    if (cozy.ui.actions?.pour) cozy.ui.actions.pour.textContent = 'Pour';
    cozy.armBoosterOffers(handlers);
    cozy.refreshItems(handlers);
    cozy.ui.setStatus('Slide the matching box under the glowing sand.');
    render();
  }

  function togglePour() {
    pouring = !pouring;
    cozy.ui.actions.pour.textContent = pouring ? 'Pause' : 'Pour';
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
      if (boxes.every(b => b.fill >= 100)) {
        pouring = false;
        clearInterval(timer);
        if (cozy.ui.actions?.pour) cozy.ui.actions.pour.textContent = 'Pour';
        cozy.completeLevel({ baseCoins: 70 + cozy.level * 5, handlers }).then(startLevel);
        return;
      }
      layer += 1;
    }
    render();
  }

  function render() {
    const done = boxes.filter(b => b.fill >= 100).length;
    const avg = Math.round(boxes.reduce((s, b) => s + b.fill, 0) / 4);
    const pourColor = COLORS[layer % 4];
    cozy.ui.setStat('level', cozy.level);
    cozy.ui.setStat('fill', `${avg}%`);
    cozy.ui.setStat('done', `${done}/4`);
    cozy.ui.board.innerHTML = '';
    const stage = makeElement('div', { class: `sand-stage sand-tray-frame${pouring ? ' is-pouring' : ''}` });

    stage.append(makeElement('p', { class: 'sand-banner', text: 'FILL EVERY BOX!' }));

    const tank = makeElement('div', { class: 'sand-tank' });
    const order = [0, 1, 2, 3].map(i => (layer + i) % 4);
    order.reverse().forEach((ci, depth) => {
      tank.append(makeElement('div', {
        class: 'sand-layer',
        style: `background:linear-gradient(180deg, color-mix(in srgb, ${COLORS[ci].hex} 70%, #fff), ${COLORS[ci].hex});flex:${1 + (depth === 3 ? 1.2 : 0)}`
      }));
    });

    const spout = makeElement('div', {
      class: 'sand-spout',
      'aria-hidden': 'true',
      html: `<span class="sand-spout-rim" style="border-color:${pourColor.hex}"></span>`
    });

    const stream = makeElement('div', { class: 'sand-stream', 'aria-hidden': 'true' });
    if (pouring) {
      stream.append(makeElement('div', {
        class: 'sand-stream-core',
        style: `background:linear-gradient(180deg, ${pourColor.hex}, color-mix(in srgb, ${pourColor.hex} 40%, #fff))`
      }));
    }

    const grid5 = makeElement('div', { class: 'sand-grid-5', 'aria-hidden': 'true' });
    for (let i = 0; i < 25; i++) grid5.append(makeElement('div', { class: 'sand-grid-cell' }));

    const slots = makeElement('div', { class: 'sand-slots' });
    boxes.forEach((box, idx) => {
      const btn = makeElement('button', {
        type: 'button',
        class: `sand-box${active === idx ? ' is-active' : ''}${box.fill >= 100 ? ' is-full' : ''}`,
        style: `--box:${box.hex}`,
        'aria-label': `${box.name} box ${box.fill}%`,
        onClick: () => { active = idx; playTone('tap'); render(); }
      });
      btn.append(
        makeElement('div', {
          class: 'fill',
          style: `height:${box.fill}%;background:linear-gradient(180deg, color-mix(in srgb, ${box.hex} 65%, #fff), ${box.hex})`
        }),
        makeElement('span', { class: 'sand-box-label', text: `${box.fill}%` }),
        makeElement('span', { class: 'sand-box-rim', 'aria-hidden': 'true' })
      );
      slots.append(btn);
    });

    stage.append(tank, spout, stream, grid5, slots);
    cozy.ui.board.append(stage);
  }

  startLevel(cozy.level);
}
