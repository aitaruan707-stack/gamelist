import { makeElement, playTone } from './shared.mjs';
import { bootCozyGame } from './cozy-kit.mjs';

const W = 360, H = 420;

function buildTower(level) {
  const blocks = [];
  const rows = 3 + Math.min(4, Math.floor(level / 4));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < 3; c++) {
      blocks.push({
        x: 110 + c * 48 + (r % 2) * 10,
        y: 80 + r * 42,
        w: 44, h: 36,
        vx: 0, vy: 0,
        rot: 0, vr: 0,
        color: ['#fbbf24', '#3b82f6', '#f97316', '#a855f7'][(r + c) % 4],
        hp: 1
      });
    }
  }
  return blocks;
}

const root = document.getElementById('game-root');
if (root) {
  let blocks = buildTower(1);
  let shots = 5;
  let cleared = 0;
  let aim = -Math.PI / 2.4;
  let power = 0.55;
  let ball = null;
  let dragging = false;

  const cozy = bootCozyGame(root, {
    gameId: 'carnival-cannon',
    title: 'Carnival Cannon',
    stats: [
      { id: 'level', label: 'Level', value: '1' },
      { id: 'shots', label: 'Shots', value: '5' },
      { id: 'down', label: 'Down', value: '0' }
    ],
    controls: [{ id: 'reset', label: 'Reset tower', onClick: () => startLevel(cozy.level) }]
  });
  const handlers = {
    continue: () => { shots += 2; renderHud(); },
    boost: () => { power = Math.min(1, power + 0.15); },
    hint: () => cozy.ui.setStatus('Hint: clip the lower support blocks.')
  };
  cozy.refreshItems(handlers);

  const canvas = makeElement('canvas', { class: 'game-canvas', width: W, height: H });
  const ctx = canvas.getContext('2d');
  cozy.ui.board.append(canvas);

  function startLevel(level) {
    cozy.setLevel(level);
    blocks = buildTower(level);
    shots = 4 + Math.min(4, Math.floor(level / 5));
    cleared = 0;
    ball = null;
    cozy.armBoosterOffers(handlers);
    cozy.refreshItems(handlers);
    cozy.ui.setStatus('Drag to aim the carnival cannon. Topple the toys!');
    renderHud();
  }

  function renderHud() {
    cozy.ui.setStat('level', cozy.level);
    cozy.ui.setStat('shots', shots);
    cozy.ui.setStat('down', cleared);
  }

  function fire() {
    if (ball || shots <= 0) return;
    shots -= 1;
    const speed = 7 + power * 9;
    ball = { x: W / 2, y: H - 48, vx: Math.cos(aim) * speed, vy: Math.sin(aim) * speed, r: 10 };
    playTone('drop');
    renderHud();
  }

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const y = ((e.clientY - rect.top) / rect.height) * H;
    aim = Math.atan2(y - (H - 48), x - W / 2);
    power = Math.min(1, Math.hypot(x - W / 2, y - (H - 48)) / 160);
  });
  canvas.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    fire();
  });

  function step() {
    // gravity on blocks
    for (const b of blocks) {
      if (b.hp <= 0) continue;
      b.vy += 0.18;
      b.x += b.vx;
      b.y += b.vy;
      b.rot += b.vr;
      b.vx *= 0.99;
      if (b.y + b.h > H - 30) {
        // fell off platform zone counts as cleared if past midline
        if (b.y > H - 10 || b.x < 20 || b.x > W - 20) {
          if (b.hp > 0) { b.hp = 0; cleared += 1; playTone('clear'); }
        } else {
          b.y = H - 30 - b.h;
          b.vy *= -0.2;
          b.vx *= 0.7;
        }
      }
    }
    if (ball) {
      ball.vy += 0.22;
      ball.x += ball.vx;
      ball.y += ball.vy;
      for (const b of blocks) {
        if (b.hp <= 0) continue;
        if (ball.x > b.x && ball.x < b.x + b.w && ball.y > b.y && ball.y < b.y + b.h) {
          b.vx += ball.vx * 0.35;
          b.vy += ball.vy * 0.25 - 2;
          b.vr = (Math.random() - 0.5) * 0.3;
          ball.vx *= -0.3;
          ball.vy *= -0.4;
          playTone('match');
          cozy.ui.burst(ball.x, ball.y, '#fde68a', 8);
        }
      }
      if (ball.y > H + 20 || ball.x < -40 || ball.x > W + 40) {
        ball = null;
        if (cleared >= Math.max(4, Math.floor(blocks.length * 0.55))) {
          cozy.completeLevel({ baseCoins: 75 + cleared * 4, handlers }).then(startLevel);
        } else if (shots <= 0) {
          cozy.ui.setStatus('Shots empty — use Second Chance for +2.');
          playTone('bad');
        }
      }
    }
    draw();
    requestAnimationFrame(step);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#7dd3fc');
    sky.addColorStop(0.55, '#bbf7d0');
    sky.addColorStop(1, '#4ade80');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    // platform
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(70, H - 30, W - 140, 16);
    for (const b of blocks) {
      if (b.hp <= 0) continue;
      ctx.save();
      ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
      ctx.rotate(b.rot);
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.roundRect?.(-b.w / 2, -b.h / 2, b.w, b.h, 6);
      if (!ctx.roundRect) ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      else ctx.fill();
      ctx.fillStyle = '#ffffff55';
      ctx.fillRect(-b.w / 2 + 4, -b.h / 2 + 4, b.w * 0.4, 5);
      ctx.restore();
    }
    // cannon
    ctx.save();
    ctx.translate(W / 2, H - 48);
    ctx.rotate(aim);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(0, -12, 54, 24);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(W / 2, H - 48, 22, 0, Math.PI * 2);
    ctx.fillStyle = '#fbbf24';
    ctx.fill();
    if (ball) {
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
      ctx.fillStyle = '#fb923c';
      ctx.fill();
    }
  }

  startLevel(cozy.level);
  requestAnimationFrame(step);
}
