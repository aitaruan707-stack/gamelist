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

function shadeHex(hex, amount) {
  const n = hex.replace('#', '');
  const num = parseInt(n.length === 3 ? n.split('').map((c) => c + c).join('') : n, 16);
  const r = Math.max(0, Math.min(255, ((num >> 16) & 255) + amount));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 255) + amount));
  const b = Math.max(0, Math.min(255, (num & 255) + amount));
  return `rgb(${r},${g},${b})`;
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

  function drawBalloon(x, y, color, sway) {
    ctx.save();
    ctx.translate(x + Math.sin(sway) * 3, y);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 18);
    ctx.quadraticCurveTo(4, 40, -2, 62);
    ctx.stroke();
    const g = ctx.createRadialGradient(-4, -6, 2, 0, 2, 16);
    g.addColorStop(0, '#ffffffcc');
    g.addColorStop(0.35, color);
    g.addColorStop(1, shadeHex(color, -40));
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 15, 0, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-3, 14);
    ctx.lineTo(0, 18);
    ctx.lineTo(3, 14);
    ctx.closePath();
    ctx.fillStyle = shadeHex(color, -20);
    ctx.fill();
    ctx.restore();
  }

  function drawBooth(x, y, w, h) {
    // canopy stripes
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#ef4444' : '#fef2f2';
      ctx.beginPath();
      ctx.moveTo(x + (i / 8) * w - 4, y);
      ctx.lineTo(x + ((i + 1) / 8) * w + 4, y);
      ctx.lineTo(x + ((i + 1) / 8) * w, y + 18);
      ctx.lineTo(x + (i / 8) * w, y + 18);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(x + 6, y + 18, w - 12, h - 18);
    ctx.fillStyle = '#fbbf2488';
    ctx.fillRect(x + 10, y + 28, w - 20, h - 36);
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 6, y + 18, w - 12, h - 18);
    ctx.fillStyle = '#fff';
    ctx.font = '800 10px Outfit,sans-serif';
    ctx.fillText('PRIZES', x + w / 2 - 20, y + 14);
  }

  function drawPark() {
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.62);
    sky.addColorStop(0, '#7dd3fc');
    sky.addColorStop(0.4, '#bae6fd');
    sky.addColorStop(1, '#bbf7d0');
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

    // distant striped booths
    drawBooth(8, 148, 72, 70);
    drawBooth(W - 78, 152, 70, 66);

    // balloons
    drawBalloon(36, 118, '#ef4444', 0.4);
    drawBalloon(58, 108, '#3b82f6', 1.1);
    drawBalloon(W - 42, 112, '#fbbf24', 0.7);
    drawBalloon(W - 64, 124, '#a855f7', 1.6);

    // grass with richer bands + blades
    const grass = ctx.createLinearGradient(0, H * 0.48, 0, H);
    grass.addColorStop(0, '#86efac');
    grass.addColorStop(0.35, '#4ade80');
    grass.addColorStop(0.7, '#22c55e');
    grass.addColorStop(1, '#15803d');
    ctx.fillStyle = grass;
    ctx.fillRect(0, H * 0.48, W, H * 0.52);

    ctx.fillStyle = '#16653433';
    for (let i = 0; i < 10; i++) {
      ctx.fillRect(0, H * 0.52 + i * 18, W, 3);
    }

    ctx.strokeStyle = '#14532d66';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 36; i++) {
      const gx = (i * 23 + 7) % W;
      const gy = H * 0.52 + (i % 5) * 14;
      ctx.beginPath();
      ctx.moveTo(gx, gy + 10);
      ctx.quadraticCurveTo(gx + 3, gy - 4, gx + 7, gy + 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(gx + 4, gy + 10);
      ctx.quadraticCurveTo(gx + 8, gy - 2, gx + 11, gy + 6);
      ctx.stroke();
    }

    // platform
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.roundRect?.(68, PLATFORM_Y, W - 136, 18, 6);
    if (ctx.roundRect) ctx.fill();
    else ctx.fillRect(68, PLATFORM_Y, W - 136, 18);
    ctx.fillStyle = '#ffffff55';
    ctx.fillRect(72, PLATFORM_Y + 3, W - 144, 4);
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(68, PLATFORM_Y + 14, W - 136, 4);
  }

  function drawBanner() {
    const bw = 210, bh = 34, bx = (W - bw) / 2, by = 10;
    ctx.save();
    ctx.shadowColor = '#00000044';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    const bg = ctx.createLinearGradient(bx, by, bx, by + bh);
    bg.addColorStop(0, '#fef08a');
    bg.addColorStop(0.5, '#facc15');
    bg.addColorStop(1, '#eab308');
    ctx.fillStyle = bg;
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 10);
      ctx.fill();
    } else ctx.fillRect(bx, by, bw, bh);
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2.5;
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(bx + 2, by + 2, bw - 4, bh - 4, 8);
      ctx.stroke();
    }
    ctx.fillStyle = '#7c2d12';
    ctx.font = '900 18px Outfit,Impact,sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('REAL PHYSICS', W / 2, by + bh / 2 + 1);
    ctx.restore();
  }

  function drawBlock(b) {
    ctx.save();
    ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
    ctx.rotate(b.rot);
    // drop shadow
    ctx.fillStyle = '#00000033';
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(-b.w / 2 + 3, -b.h / 2 + 4, b.w, b.h, 5);
      ctx.fill();
    } else ctx.fillRect(-b.w / 2 + 3, -b.h / 2 + 4, b.w, b.h);

    const body = ctx.createLinearGradient(-b.w / 2, -b.h / 2, b.w / 2, b.h / 2);
    body.addColorStop(0, shadeHex(b.color, 45));
    body.addColorStop(0.45, b.color);
    body.addColorStop(1, shadeHex(b.color, -35));
    ctx.fillStyle = body;
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(-b.w / 2, -b.h / 2, b.w, b.h, 5);
      ctx.fill();
    } else ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);

    // gloss highlight
    ctx.fillStyle = '#ffffff77';
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(-b.w / 2 + 3, -b.h / 2 + 3, b.w * 0.55, b.h * 0.28, 4);
      ctx.fill();
    } else ctx.fillRect(-b.w / 2 + 3, -b.h / 2 + 3, b.w * 0.55, b.h * 0.28);

    ctx.strokeStyle = '#00000028';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
    ctx.fillStyle = '#ffffffaa';
    ctx.fillRect(-b.w / 2 + 4, -b.h / 2 + 5, b.w * 0.38, 3);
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
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(0, -8);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 16 : 7;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r - 4);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.rotate(aim);
    const barrel = ctx.createLinearGradient(4, -10, 62, 10);
    barrel.addColorStop(0, '#f87171');
    barrel.addColorStop(0.5, '#ef4444');
    barrel.addColorStop(1, '#b91c1c');
    ctx.fillStyle = barrel;
    ctx.fillRect(4, -10, 58, 20);
    ctx.fillStyle = '#fecaca';
    ctx.fillRect(8, -8, 40, 5);
    ctx.fillStyle = '#fca5a5';
    ctx.fillRect(50, -6, 10, 12);
    if (muzzleFlash > 0) {
      const t = muzzleFlash / 12;
      ctx.globalAlpha = t;
      const flash = ctx.createRadialGradient(62, 0, 1, 62, 0, 36);
      flash.addColorStop(0, '#fff');
      flash.addColorStop(0.25, '#fef08a');
      flash.addColorStop(0.55, '#fb923c');
      flash.addColorStop(1, 'transparent');
      ctx.fillStyle = flash;
      ctx.beginPath();
      ctx.arc(62, 0, 36, 0, Math.PI * 2);
      ctx.fill();
      // star burst spikes
      ctx.fillStyle = '#fffbebaa';
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(62, 0);
        ctx.lineTo(62 + Math.cos(a) * 28 * t, Math.sin(a) * 18 * t);
        ctx.lineTo(62 + Math.cos(a + 0.25) * 10 * t, Math.sin(a + 0.25) * 8 * t);
        ctx.closePath();
        ctx.fill();
      }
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
    drawBanner();
  }

  startLevel(cozy.level);
  requestAnimationFrame(step);
}
