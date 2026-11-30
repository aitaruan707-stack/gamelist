import { makeElement, playTone, prefersReducedMotion } from './shared.mjs';
import { bootCozyGame } from './cozy-kit.mjs';

const W = 360, H = 440;
const PLATFORM_Y = H - 34;
const CANNON_Y = H - 52;

function buildTower(level) {
  const blocks = [];
  const rows = 3 + Math.min(4, Math.floor(level / 4));
  const palette = ['#fbbf24', '#3b82f6', '#f97316', '#a855f7', '#22c55e', '#f472b6'];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < 3; c++) {
      blocks.push({
        x: 108 + c * 50 + (r % 2) * 8,
        y: 72 + r * 40,
        w: 46, h: 34,
        vx: 0, vy: 0,
        rot: 0, vr: 0,
        color: palette[(r + c + level) % palette.length],
        hp: 1,
        grounded: true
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
  let aim = -Math.PI / 2.35;
  let power = 0.55;
  let ball = null;
  let ballTrail = [];
  let dragging = false;
  let sparks = [];
  let muzzleFlash = 0;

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
    continue: () => { shots += 2; renderHud(); cozy.ui.setStatus('Two bonus shots loaded!'); },
    boost: () => { power = Math.min(1, power + 0.15); cozy.ui.setStatus('Glow boost — extra punch.'); },
    hint: () => cozy.ui.setStatus('Hint: clip the lower support blocks first.')
  };
  cozy.refreshItems(handlers);

  const canvas = makeElement('canvas', { class: 'game-canvas carnival-canvas', width: W, height: H });
  const ctx = canvas.getContext('2d');
  cozy.ui.board.classList.add('carnival-board');
  cozy.ui.board.append(canvas);

  function winQuota() {
    return Math.max(4, Math.floor(blocks.length * 0.55));
  }

  function startLevel(level) {
    cozy.setLevel(level);
    blocks = buildTower(level);
    shots = 4 + Math.min(4, Math.floor(level / 5));
    cleared = 0;
    ball = null;
    ballTrail = [];
    sparks = [];
    cozy.armBoosterOffers(handlers);
    cozy.refreshItems(handlers);
    cozy.ui.setStatus('REAL PHYSICS — drag to aim the star cannon, topple the toy tower!');
    renderHud();
  }

  function renderHud() {
    cozy.ui.setStat('level', cozy.level);
    cozy.ui.setStat('shots', shots);
    cozy.ui.setStat('down', cleared);
  }

  function spawnSparks(x, y, color, n = 10) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 2 + Math.random() * 5;
      sparks.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1,
        life: 18 + Math.random() * 14, color, r: 1.5 + Math.random() * 2.5
      });
    }
  }

  function fire() {
    if (ball || shots <= 0) return;
    shots -= 1;
    const speed = 7.5 + power * 10;
    ball = { x: W / 2, y: CANNON_Y, vx: Math.cos(aim) * speed, vy: Math.sin(aim) * speed, r: 11 };
    ballTrail = [];
    muzzleFlash = 12;
    playTone('drop');
    spawnSparks(W / 2 + Math.cos(aim) * 48, CANNON_Y + Math.sin(aim) * 48, '#fef08a', 14);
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
    aim = Math.atan2(y - CANNON_Y, x - W / 2);
    power = Math.min(1, Math.hypot(x - W / 2, y - CANNON_Y) / 155);
  });
  canvas.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    fire();
  });

  function markCleared(b) {
    if (b.hp <= 0) return;
    b.hp = 0;
    cleared += 1;
    playTone('clear');
    spawnSparks(b.x + b.w / 2, b.y + b.h / 2, b.color, 12);
    if (!prefersReducedMotion()) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = rect.width / W;
      const scaleY = rect.height / H;
      cozy.ui.burst((b.x + b.w / 2) * scaleX, (b.y + b.h / 2) * scaleY, '#fde68a', 8);
    }
  }

  function step() {
    for (const b of blocks) {
      if (b.hp <= 0) continue;
      const onPlat = b.y + b.h >= PLATFORM_Y - 2 && b.y + b.h <= PLATFORM_Y + 8
        && b.x + b.w > 72 && b.x < W - 72;
      b.grounded = onPlat && Math.abs(b.vy) < 2;
      if (!b.grounded) b.vy += 0.2;
      else if (b.y + b.h > PLATFORM_Y) {
        b.y = PLATFORM_Y - b.h;
        b.vy *= -0.15;
        b.vx *= 0.82;
      }
      b.x += b.vx;
      b.y += b.vy;
      b.rot += b.vr;
      b.vx *= 0.992;
      if (b.y > H - 4 || b.x + b.w < 4 || b.x > W - 4) markCleared(b);
    }

    if (ball) {
      if (!prefersReducedMotion() && ballTrail.length < 24) {
        ballTrail.push({ x: ball.x, y: ball.y, a: 1 });
      }
      ball.vy += 0.24;
      ball.x += ball.vx;
      ball.y += ball.vy;
      for (const b of blocks) {
        if (b.hp <= 0) continue;
        if (ball.x + ball.r > b.x && ball.x - ball.r < b.x + b.w
          && ball.y + ball.r > b.y && ball.y - ball.r < b.y + b.h) {
          b.vx += ball.vx * 0.4;
          b.vy += ball.vy * 0.28 - 2.2;
          b.vr = (Math.random() - 0.5) * 0.35;
          b.grounded = false;
          ball.vx *= -0.28;
          ball.vy *= -0.42;
          playTone('match');
          spawnSparks(ball.x, ball.y, '#fb923c', 16);
          cozy.ui.burst(ball.x, ball.y, '#fbbf24', 10);
        }
      }
      if (ball.y > H + 24 || ball.x < -50 || ball.x > W + 50) {
        ball = null;
        ballTrail = [];
        if (cleared >= winQuota()) {
          cozy.completeLevel({ baseCoins: 75 + cleared * 4, handlers }).then(startLevel);
        } else if (shots <= 0) {
          cozy.ui.setStatus('Shots empty — use Second Chance for +2.');
          playTone('bad');
        }
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.12;
      s.life -= 1;
      if (s.life <= 0) sparks.splice(i, 1);
    }
    if (muzzleFlash > 0) muzzleFlash -= 1;
    for (let i = ballTrail.length - 1; i >= 0; i--) {
      ballTrail[i].a -= 0.06;
      if (ballTrail[i].a <= 0) ballTrail.splice(i, 1);
    }

    draw();
    requestAnimationFrame(step);
  }

  function drawPark() {
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.62);
    sky.addColorStop(0, '#93c5fd');
    sky.addColorStop(0.45, '#bae6fd');
    sky.addColorStop(1, '#dcfce7');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

  // soft park bokeh
    ctx.save();
    ctx.globalAlpha = 0.35;
    const blooms = [[40, 90, 38], [120, 60, 28], [290, 75, 42], [220, 110, 22], [310, 140, 30]];
    for (const [bx, by, br] of blooms) {
      const g = ctx.createRadialGradient(bx, by, 2, bx, by, br);
      g.addColorStop(0, '#4ade80');
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // grass
    const grass = ctx.createLinearGradient(0, H * 0.48, 0, H);
    grass.addColorStop(0, '#86efac');
    grass.addColorStop(0.4, '#4ade80');
    grass.addColorStop(1, '#16a34a');
    ctx.fillStyle = grass;
    ctx.fillRect(0, H * 0.48, W, H * 0.52);

    ctx.strokeStyle = '#15803d44';
    ctx.lineWidth = 1;
    for (let i = 0; i < 18; i++) {
      const gx = (i * 41) % W;
      ctx.beginPath();
      ctx.moveTo(gx, H * 0.55 + (i % 3) * 8);
      ctx.quadraticCurveTo(gx + 6, H * 0.55 - 6, gx + 12, H * 0.55 + (i % 2) * 5);
      ctx.stroke();
    }

    // platform
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.roundRect?.(68, PLATFORM_Y, W - 136, 18, 6);
    if (ctx.roundRect) ctx.fill();
    else ctx.fillRect(68, PLATFORM_Y, W - 136, 18);
    ctx.fillStyle = '#ffffff44';
    ctx.fillRect(72, PLATFORM_Y + 3, W - 144, 4);
  }

  function drawBlock(b) {
    ctx.save();
    ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
    ctx.rotate(b.rot);
    ctx.fillStyle = b.color;
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(-b.w / 2, -b.h / 2, b.w, b.h, 5);
      ctx.fill();
    } else ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
    ctx.strokeStyle = '#00000022';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
    ctx.fillStyle = '#ffffff66';
    ctx.fillRect(-b.w / 2 + 3, -b.h / 2 + 3, b.w * 0.45, 4);
    ctx.restore();
  }

  function drawCannon() {
    ctx.save();
    ctx.translate(W / 2, CANNON_Y);
    // wheel base
    ctx.beginPath();
    ctx.arc(0, 14, 20, 0, Math.PI * 2);
    ctx.fillStyle = '#dc2626';
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(0, -8);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      ctx.lineTo(Math.cos(a) * 14, Math.sin(a) * 14 - 4);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.rotate(aim);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(4, -10, 58, 20);
    ctx.fillStyle = '#fca5a5';
    ctx.fillRect(50, -6, 10, 12);
    if (muzzleFlash > 0) {
      ctx.globalAlpha = muzzleFlash / 12;
      const flash = ctx.createRadialGradient(62, 0, 2, 62, 0, 22);
      flash.addColorStop(0, '#fff');
      flash.addColorStop(0.4, '#fde68a');
      flash.addColorStop(1, 'transparent');
      ctx.fillStyle = flash;
      ctx.beginPath();
      ctx.arc(62, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    drawPark();
    for (const b of blocks) {
      if (b.hp > 0) drawBlock(b);
    }
    for (const t of ballTrail) {
      ctx.globalAlpha = t.a * 0.55;
      ctx.beginPath();
      ctx.arc(t.x, t.y, ball?.r * 0.65 || 7, 0, Math.PI * 2);
      ctx.fillStyle = '#fdba74';
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    drawCannon();
    if (ball) {
      const grd = ctx.createRadialGradient(ball.x - 3, ball.y - 3, 1, ball.x, ball.y, ball.r);
      grd.addColorStop(0, '#fed7aa');
      grd.addColorStop(0.45, '#fb923c');
      grd.addColorStop(1, '#ea580c');
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
      ctx.fillStyle = grd;
      ctx.fill();
      ctx.strokeStyle = '#c2410c';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    for (const s of sparks) {
      ctx.globalAlpha = Math.min(1, s.life / 20);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (dragging) {
      ctx.strokeStyle = '#ffffff88';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(W / 2, CANNON_Y);
      ctx.lineTo(W / 2 + Math.cos(aim) * (60 + power * 70), CANNON_Y + Math.sin(aim) * (60 + power * 70));
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  startLevel(cozy.level);
  requestAnimationFrame(step);
}