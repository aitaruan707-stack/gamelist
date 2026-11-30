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
  let boxes = COLORS.map((c, i) => ({ ...c, fill: 0, id: i }));
  let active = 0;
  let pouring = false;
  let layer = 0;
  let timer = null;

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
    freeze: () => { pouring = false; cozy.ui.setStatus('Pause Dew — stream paused.'); },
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
    clearInterval(timer);
    cozy.armBoosterOffers(handlers);
    cozy.refreshItems(handlers);
    cozy.ui.setStatus('Drag the matching box under the glowing sand.');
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
  }

  function tick() {
    const colorIdx = layer % 4;
    const box = boxes[active];
    if (box.id !== colorIdx) {
      // mismatch waste slight
      return;
    }
    if (box.fill >= 100) return;
    box.fill = Math.min(100, box.fill + 2 + Math.floor(cozy.level / 8));
    if (box.fill >= 100) {
      playTone('match');
      cozy.ui.floatText('Full!', 'good');
      if (boxes.every(b => b.fill >= 100)) {
        pouring = false;
        clearInterval(timer);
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
    cozy.ui.setStat('level', cozy.level);
    cozy.ui.setStat('fill', `${avg}%`);
    cozy.ui.setStat('done', `${done}/4`);
    cozy.ui.board.innerHTML = '';
    const stage = makeElement('div', { class: 'sand-stage' });
    const tank = makeElement('div', { class: 'sand-tank' });
    // show current layer color dominant
    const order = [0, 1, 2, 3].map(i => (layer + i) % 4);
    order.reverse().forEach((ci) => {
      tank.append(makeElement('div', { class: 'sand-layer', style: `background:${COLORS[ci].hex}` }));
    });
    const slots = makeElement('div', { class: 'sand-slots' });
    boxes.forEach((box, idx) => {
      const btn = makeElement('button', {
        type: 'button',
        class: `sand-box${active === idx ? ' is-active' : ''}`,
        'aria-label': `${box.name} box ${box.fill}%`,
        text: `${box.fill}%`,
        onClick: () => { active = idx; playTone('tap'); render(); }
      });
      btn.append(makeElement('div', {
        class: 'fill',
        style: `height:${box.fill}%;background:${box.hex}`
      }));
      slots.append(btn);
    });
    stage.append(tank, slots);
    cozy.ui.board.append(stage);
  }

  startLevel(cozy.level);
}
