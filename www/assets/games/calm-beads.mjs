import { makeElement, playTone } from './shared.mjs';
import { bootCozyGame } from './cozy-kit.mjs';

const W = 360, H = 480;

const root = document.getElementById('game-root');
if (root) {
  let pegs = [];
  let beads = [];
  let moves = 30;
  let score = 0;
  let cups = [];

  const cozy = bootCozyGame(root, {
    gameId: 'calm-beads',
    title: 'Calm Beads',
    stats: [
      { id: 'level', label: 'Level', value: '1' },
      { id: 'moves', label: 'Drops', value: '30' },
      { id: 'score', label: 'Score', value: '0' }
    ],
    controls: [{ id: 'drop', label: 'Drop bead', primary: true, onClick: drop }]
  });
  const handlers = {
    freeze: () => { moves += 5; renderHud(); cozy.ui.setStatus('+5 calm drops'); },
    hint: () => cozy.ui.setStatus('Hint: drop when the center lane opens.'),
    continue: () => { moves += 8; renderHud(); }
  };
  cozy.refreshItems(handlers);

  const canvas = makeElement('canvas', { class: 'game-canvas', width: W, height: H });
  const ctx = canvas.getContext('2d');
  cozy.ui.board.append(canvas);

  function startLevel(level) {
    cozy.setLevel(level);
    moves = 28 + Math.min(12, level);
    score = 0;
    beads = [];
    pegs = [];
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 7; c++) {
        pegs.push({ x: 40 + c * 46 + (r % 2) * 22, y: 90 + r * 48, r: 10 });
      }
    }
    cups = [
      { x: 70, y: H - 36, w: 70, h: 24, score: 0 },
      { x: 160, y: H - 36, w: 70, h: 24, score: 0 },
      { x: 250, y: H - 36, w: 70, h: 24, score: 0 }
    ];
    cozy.armBoosterOffers(handlers);
    cozy.refreshItems(handlers);
    cozy.ui.setStatus('Tap Drop for shiny stress-relief beads.');
    renderHud();
  }

  function renderHud() {
    cozy.ui.setStat('level', cozy.level);
    cozy.ui.setStat('moves', moves);
    cozy.ui.setStat('score', score);
  }

  function drop() {
    if (moves <= 0) {
      cozy.ui.setStatus('Out of drops — claim a comfort gift or continue.');
      return;
    }
    moves -= 1;
    beads.push({ x: W / 2 + (Math.random() - 0.5) * 40, y: 36, vx: (Math.random() - 0.5) * 1.2, vy: 0, r: 14, alive: true });
    playTone('drop');
    renderHud();
  }

  canvas.addEventListener('pointerdown', drop);

  function step() {
    for (const b of beads) {
      if (!b.alive) continue;
      b.vy += 0.28;
      b.x += b.vx;
      b.y += b.vy;
      for (const p of pegs) {
        const dx = b.x - p.x, dy = b.y - p.y;
        const dist = Math.hypot(dx, dy);
        const min = b.r + p.r;
        if (dist < min && dist > 0) {
          const nx = dx / dist, ny = dy / dist;
          b.x = p.x + nx * min;
          b.y = p.y + ny * min;
          const dot = b.vx * nx + b.vy * ny;
          b.vx = (b.vx - 1.6 * dot * nx) * 0.9;
          b.vy = (b.vy - 1.6 * dot * ny) * 0.9;
        }
      }
      if (b.x < b.r) { b.x = b.r; b.vx *= -0.8; }
      if (b.x > W - b.r) { b.x = W - b.r; b.vx *= -0.8; }
      for (const cup of cups) {
        if (b.y + b.r > cup.y && b.x > cup.x && b.x < cup.x + cup.w) {
          b.alive = false;
          cup.score += 1;
          score += 20;
          playTone('match');
          cozy.ui.floatText('+20', 'good');
          if (score >= 180 + cozy.level * 20) {
            cozy.completeLevel({ baseCoins: 65 + Math.floor(score / 10), handlers }).then(startLevel);
          }
        }
      }
      if (b.y > H + 30) b.alive = false;
    }
    beads = beads.filter(b => b.alive || b.y < H + 40);
    draw();
    requestAnimationFrame(step);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#bfdbfe');
    g.addColorStop(1, '#60a5fa');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    for (const p of pegs) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = '#1d4ed8';
      ctx.fill();
      ctx.fillStyle = '#ffffff44';
      ctx.beginPath();
      ctx.arc(p.x - 3, p.y - 3, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const cup of cups) {
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(cup.x, cup.y, cup.w, cup.h);
      ctx.fillStyle = '#fde68a';
      ctx.font = '800 12px Outfit,sans-serif';
      ctx.fillText('★', cup.x + cup.w / 2 - 5, cup.y + 16);
    }
    for (const b of beads) {
      if (!b.alive && b.y > H) continue;
      const grd = ctx.createRadialGradient(b.x - 4, b.y - 4, 2, b.x, b.y, b.r);
      grd.addColorStop(0, '#fef08a');
      grd.addColorStop(0.5, '#facc15');
      grd.addColorStop(1, '#2563eb');
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = grd;
      ctx.fill();
    }
  }

  startLevel(cozy.level);
  requestAnimationFrame(step);
}
