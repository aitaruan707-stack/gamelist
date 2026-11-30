import { makeElement, playTone, prefersReducedMotion } from './shared.mjs';
import { bootCozyGame } from './cozy-kit.mjs';

const W = 360, H = 500;

const root = document.getElementById('game-root');
if (root) {
  let pegs = [];
  let beads = [];
  let moves = 30;
  let score = 0;
  let cups = [];
  let dust = [];

  const cozy = bootCozyGame(root, {
    gameId: 'calm-beads',
    title: 'Calm Beads',
    stats: [
      { id: 'level', label: 'Level', value: '1' },
      { id: 'moves', label: 'Moves', value: '30' },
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

  const canvas = makeElement('canvas', { class: 'game-canvas calm-beads-canvas', width: W, height: H });
  const ctx = canvas.getContext('2d');
  cozy.ui.board.classList.add('calm-beads-board');
  cozy.ui.board.append(canvas);

  function scoreGoal() {
    return 180 + cozy.level * 20;
  }

  function startLevel(level) {
    cozy.setLevel(level);
    moves = 28 + Math.min(12, level);
    score = 0;
    beads = [];
    dust = [];
    pegs = [];
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 8; c++) {
        pegs.push({ x: 28 + c * 40 + (r % 2) * 18, y: 88 + r * 44, size: 11 });
      }
    }
    cups = [
      { x: 52, y: H - 44, w: 82, h: 28, score: 0 },
      { x: 144, y: H - 44, w: 82, h: 28, score: 0 },
      { x: 236, y: H - 44, w: 82, h: 28, score: 0 }
    ];
    cozy.armBoosterOffers(handlers);
    cozy.refreshItems(handlers);
    cozy.ui.setStatus('Tap Drop bead — watch glossy beads settle into the star cups.');
    renderHud();
  }

  function renderHud() {
    cozy.ui.setStat('level', cozy.level);
    cozy.ui.setStat('moves', moves);
    cozy.ui.setStat('score', score);
  }

  function spawnDust(x, y, n = 12) {
    for (let i = 0; i < n; i++) {
      dust.push({
        x: x + (Math.random() - 0.5) * 20,
        y: y + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 1.8,
        vy: -Math.random() * 2.2,
        life: 22 + Math.random() * 18,
        color: Math.random() > 0.5 ? '#fef08a' : '#93c5fd'
      });
    }
  }

  function drop() {
    if (moves <= 0) {
      cozy.ui.setStatus('Out of moves — claim a comfort gift or continue.');
      return;
    }
    moves -= 1;
    beads.push({
      x: W / 2 + (Math.random() - 0.5) * 36,
      y: 34,
      vx: (Math.random() - 0.5) * 1.4,
      vy: 0,
      r: 15,
      alive: true,
      spin: Math.random() * Math.PI * 2
    });
    playTone('drop');
    renderHud();
  }

  canvas.addEventListener('pointerdown', drop);

  function step() {
    for (const b of beads) {
      if (!b.alive) continue;
      b.vy += 0.26;
      b.x += b.vx;
      b.y += b.vy;
      b.spin += 0.08;
      for (const p of pegs) {
        const cx = p.x;
        const cy = p.y + p.size * 0.35;
        const dx = b.x - cx;
        const dy = b.y - cy;
        const dist = Math.hypot(dx, dy);
        const min = b.r + p.size * 0.85;
        if (dist < min && dist > 0.001) {
          const nx = dx / dist;
          const ny = dy / dist;
          b.x = cx + nx * min;
          b.y = cy + ny * min;
          const dot = b.vx * nx + b.vy * ny;
          b.vx = (b.vx - 1.7 * dot * nx) * 0.88;
          b.vy = (b.vy - 1.7 * dot * ny) * 0.88;
          if (Math.abs(dot) > 0.8) playTone('tap');
        }
      }
      if (b.x < b.r) { b.x = b.r; b.vx *= -0.78; }
      if (b.x > W - b.r) { b.x = W - b.r; b.vx *= -0.78; }
      for (const cup of cups) {
        if (b.y + b.r > cup.y + 4 && b.x > cup.x + 6 && b.x < cup.x + cup.w - 6 && b.vy > 0) {
          b.alive = false;
          cup.score += 1;
          score += 20;
          playTone('match');
          cozy.ui.floatText('+20', 'good');
          spawnDust(b.x, cup.y);
          if (!prefersReducedMotion()) cozy.ui.burst(b.x, cup.y + 10, '#fef08a', 6);
          if (score >= scoreGoal()) {
            cozy.completeLevel({ baseCoins: 65 + Math.floor(score / 10), handlers }).then(startLevel);
          }
        }
      }
      if (b.y > H + 30) b.alive = false;
    }
    beads = beads.filter(b => b.alive || b.y < H + 40);

    for (let i = dust.length - 1; i >= 0; i--) {
      const d = dust[i];
      d.x += d.vx;
      d.y += d.vy;
      d.vy += 0.06;
      d.life -= 1;
      if (d.life <= 0) dust.splice(i, 1);
    }

    draw();
    requestAnimationFrame(step);
  }

  function drawPeg(p) {
    const h = p.size * 2.1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.55);
    ctx.lineTo(p.size, h * 0.45);
    ctx.lineTo(-p.size, h * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#93c5fd';
    ctx.beginPath();
    ctx.arc(0, -h * 0.15, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBead(b) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.spin);
    const grd = ctx.createRadialGradient(-4, -4, 1, 0, 0, b.r);
    grd.addColorStop(0, '#fef9c3');
    grd.addColorStop(0.35, '#facc15');
    grd.addColorStop(0.7, '#3b82f6');
    grd.addColorStop(1, '#1d4ed8');
    ctx.beginPath();
    ctx.arc(0, 0, b.r, 0, Math.PI * 2);
    ctx.fillStyle = grd;
    ctx.fill();
    ctx.strokeStyle = '#1e40af';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.strokeStyle = '#ffffff99';
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(-b.r + 2, i * 4);
      ctx.lineTo(b.r - 2, i * 4);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffffffaa';
    ctx.beginPath();
    ctx.ellipse(-5, -6, 4, 2.5, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#dbeafe');
    g.addColorStop(0.55, '#bfdbfe');
    g.addColorStop(1, '#7dd3fc');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#ffffff55';
    ctx.fillRect(0, H - 56, W, 56);

    for (const cup of cups) {
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath();
      ctx.moveTo(cup.x, cup.y + cup.h);
      ctx.lineTo(cup.x + 10, cup.y);
      ctx.lineTo(cup.x + cup.w - 10, cup.y);
      ctx.lineTo(cup.x + cup.w, cup.y + cup.h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.font = '800 14px Outfit,sans-serif';
      ctx.fillText('★', cup.x + cup.w / 2 - 6, cup.y + 18);
      ctx.fillStyle = '#fff';
      ctx.font = '700 11px Outfit,sans-serif';
      ctx.fillText(String(cup.score), cup.x + cup.w / 2 - 4, cup.y + cup.h - 4);
    }

    const meter = Math.min(1, score / scoreGoal());
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(24, 12, W - 48, 8);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(24, 12, (W - 48) * meter, 8);

    for (const p of pegs) drawPeg(p);
    for (const b of beads) {
      if (!b.alive && b.y > H) continue;
      drawBead(b);
    }
    for (const d of dust) {
      ctx.globalAlpha = d.life / 35;
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.arc(d.x, d.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  startLevel(cozy.level);
  requestAnimationFrame(step);
}