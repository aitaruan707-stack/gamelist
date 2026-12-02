import { makeElement, playTone, prefersReducedMotion } from './shared.mjs';
import { bootCozyGame } from './cozy-kit.mjs';

const W = 360, H = 520;
const PLATFORM_Y = H - 118;
const CANNON_Y = H - 56;

function shadeHex(hex, amount) {
  const n = hex.replace('#', '');
  const num = parseInt(n.length === 3 ? n.split('').map((c) => c + c).join('') : n, 16);
  const r = Math.max(0, Math.min(255, ((num >> 16) & 255) + amount));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 255) + amount));
  const b = Math.max(0, Math.min(255, (num & 255) + amount));
  return `rgb(${r},${g},${b})`;
}

function starPath(ctx, cx, cy, spikes, outer, inner) {
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i * Math.PI) / spikes - Math.PI / 2;
    const r = i % 2 === 0 ? outer : inner;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function buildTower(level) {
  const blocks = [];
  // Stack from platform upward so pieces start grounded
  const pillarH = 52;
  let y = PLATFORM_Y - pillarH;
  // wood pillars on deck
  for (let i = 0; i < 3; i++) {
    blocks.push({
      kind: 'pillar', x: 98 + i * 58, y, w: 28, h: pillarH,
      vx: 0, vy: 0, rot: 0, vr: 0, color: '#d97706', hp: 1, grounded: true, icon: null
    });
  }
  const stack = [
    { items: [{ kind: 'plank', w: 172, h: 20, color: '#facc15', icon: 'star' }] },
    { items: [
      { kind: 'block', w: 40, h: 34, color: '#2563eb', icon: 'tri' },
      { kind: 'block', w: 40, h: 34, color: '#ef4444', icon: 'star' },
      { kind: 'block', w: 40, h: 34, color: '#2563eb', icon: 'tri' },
      { kind: 'block', w: 40, h: 34, color: '#ef4444', icon: 'star' }
    ]},
    { items: [{ kind: 'plank', w: 152, h: 18, color: '#fde047', icon: 'star' }] },
    { items: [
      { kind: 'block', w: 38, h: 32, color: '#3b82f6', icon: 'tri' },
      { kind: 'block', w: 38, h: 32, color: '#dc2626', icon: 'star' },
      { kind: 'block', w: 38, h: 32, color: '#3b82f6', icon: 'tri' }
    ]}
  ];
  for (const row of stack) {
    const h = row.items[0].h;
    y -= h + 2;
    const total = row.items.reduce((s, it) => s + it.w + 6, -6);
    let x = (W - total) / 2 + (level % 2) * 4;
    for (const it of row.items) {
      blocks.push({
        kind: it.kind, x, y, w: it.w, h: it.h,
        vx: 0, vy: 0, rot: 0, vr: 0, color: it.color, hp: 1, grounded: true, icon: it.icon
      });
      x += it.w + 6;
    }
  }
  // circus cones on top
  y -= 34;
  const coneColors = ['#7c3aed', '#ef4444', '#7c3aed'];
  for (let i = 0; i < 3; i++) {
    blocks.push({
      kind: 'cone', x: 118 + i * 48, y, w: 32, h: 34,
      vx: 0, vy: 0, rot: 0, vr: 0, color: coneColors[i], hp: 1, grounded: true, icon: null
    });
  }
  if (level > 3) {
    y -= 32;
    blocks.push({
      kind: 'block', x: 150, y, w: 44, h: 28,
      vx: 0, vy: 0, rot: 0, vr: 0, color: '#f97316', hp: 1, grounded: true, icon: 'star'
    });
  }
  return blocks;
}

const root = document.getElementById('game-root');
if (root) {
  root.classList.add('theme-carnival-cannon');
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
  let paused = false;
  let t = 0;

  const cozy = bootCozyGame(root, {
    gameId: 'carnival-cannon',
    title: 'Carnival Cannon',
    immersive: true,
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
    muzzleFlash = 0;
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
      const sp = 2 + Math.random() * 5.5;
      sparks.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.4,
        life: 18 + Math.random() * 16, color, r: 1.4 + Math.random() * 3.2,
        glow: Math.random() > 0.45
      });
    }
  }

  function fire() {
    if (ball || shots <= 0 || paused) return;
    shots -= 1;
    const speed = 7.5 + power * 10;
    ball = { x: W / 2, y: CANNON_Y, vx: Math.cos(aim) * speed, vy: Math.sin(aim) * speed, r: 12 };
    ballTrail = [];
    muzzleFlash = 16;
    playTone('drop');
    spawnSparks(W / 2 + Math.cos(aim) * 52, CANNON_Y + Math.sin(aim) * 52, '#fef08a', 18);
    spawnSparks(W / 2 + Math.cos(aim) * 52, CANNON_Y + Math.sin(aim) * 52, '#fb923c', 10);
    renderHud();
  }

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const y = ((e.clientY - rect.top) / rect.height) * H;
    if (x > W - 48 && y < 48) {
      paused = !paused;
      cozy.ui.setStatus(paused ? 'Paused' : 'Aim and fire!');
      return;
    }
    dragging = true;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging || paused) return;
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
    spawnSparks(b.x + b.w / 2, b.y + b.h / 2, b.color, 14);
    if (!prefersReducedMotion()) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = rect.width / W;
      const scaleY = rect.height / H;
      cozy.ui.burst((b.x + b.w / 2) * scaleX, (b.y + b.h / 2) * scaleY, '#fde68a', 8);
    }
  }

  function step() {
    t += 0.016;
    if (!paused) {
      for (const b of blocks) {
        if (b.hp <= 0) continue;
        const onPlat = b.y + b.h >= PLATFORM_Y - 2 && b.y + b.h <= PLATFORM_Y + 10
          && b.x + b.w > 62 && b.x < W - 62;
        let supportY = onPlat ? PLATFORM_Y : null;
        if (!onPlat) {
          for (const o of blocks) {
            if (o === b || o.hp <= 0) continue;
            const overlapX = Math.min(b.x + b.w, o.x + o.w) - Math.max(b.x, o.x);
            if (overlapX < 8) continue;
            const gap = o.y - (b.y + b.h);
            if (gap >= -4 && gap <= 8 && b.vy >= -0.5) {
              supportY = supportY == null ? o.y : Math.min(supportY, o.y);
            }
          }
        }
        b.grounded = supportY != null && Math.abs(b.vy) < 2.5;
        if (!b.grounded) b.vy += 0.2;
        else {
          b.y = supportY - b.h;
          b.vy *= -0.12;
          b.vx *= 0.85;
          b.vr *= 0.9;
        }
        b.x += b.vx;
        b.y += b.vy;
        b.rot += b.vr;
        b.vx *= 0.992;
        if (b.y > H - 4 || b.x + b.w < 4 || b.x > W - 4) markCleared(b);
      }

      if (ball) {
        if (!prefersReducedMotion() && ballTrail.length < 28) {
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
            spawnSparks(ball.x, ball.y, '#fb923c', 18);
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
        ballTrail[i].a -= 0.055;
        if (ballTrail[i].a <= 0) ballTrail.splice(i, 1);
      }
    }
    draw();
    requestAnimationFrame(step);
  }

  function drawTent(x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = 0.78;
    // poles
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-2, 10, 4, 70);
    // canopy stripes
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#ef4444' : '#fef2f2';
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(-52 + i * 10.4, 38);
      ctx.lineTo(-52 + (i + 1) * 10.4, 38);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.moveTo(-54, 38);
    ctx.lineTo(54, 38);
    ctx.lineTo(48, 48);
    ctx.lineTo(-48, 48);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawFerris(cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = 0.72;
    ctx.rotate(t * 0.15);
    ctx.strokeStyle = '#7c3aed';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#a78bfa';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 42, Math.sin(a) * 42);
      ctx.stroke();
      const gx = Math.cos(a) * 42;
      const gy = Math.sin(a) * 42;
      ctx.fillStyle = i % 2 ? '#f472b6' : '#38bdf8';
      ctx.beginPath();
      ctx.roundRect?.(gx - 6, gy - 5, 12, 10, 3);
      if (ctx.roundRect) ctx.fill();
      else ctx.fillRect(gx - 6, gy - 5, 12, 10);
    }
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // stand (unrotated)
    ctx.save();
    ctx.globalAlpha = 0.65;
    ctx.strokeStyle = '#6d28d9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy + 58);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + 18, cy + 58);
    ctx.stroke();
    ctx.restore();
  }

  function drawTicketBooth(x, y) {
    ctx.save();
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.roundRect?.(x, y, 54, 62, 6);
    if (ctx.roundRect) ctx.fill();
    else ctx.fillRect(x, y, 54, 62);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(x + 6, y + 18, 42, 22);
    ctx.fillStyle = '#7f1d1d';
    ctx.font = '800 9px Outfit,sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TICKET', x + 27, y + 32);
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 8);
    ctx.lineTo(x + 27, y - 14);
    ctx.lineTo(x + 58, y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawPark() {
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.55);
    sky.addColorStop(0, '#7dd3fc');
    sky.addColorStop(0.45, '#bae6fd');
    sky.addColorStop(1, '#86efac');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // soft-focus distant scenery
    drawTent(48, 118, 0.95);
    drawFerris(248, 128);
    drawTicketBooth(300, 148);
    drawTent(320, 170, 0.45);

    // grass field
    const grass = ctx.createLinearGradient(0, H * 0.42, 0, H);
    grass.addColorStop(0, '#4ade80');
    grass.addColorStop(0.35, '#22c55e');
    grass.addColorStop(0.7, '#16a34a');
    grass.addColorStop(1, '#15803d');
    ctx.fillStyle = grass;
    ctx.fillRect(0, H * 0.42, W, H * 0.58);

    ctx.fillStyle = '#16653444';
    for (let i = 0; i < 12; i++) ctx.fillRect(0, H * 0.46 + i * 16, W, 2);

    ctx.strokeStyle = '#14532d55';
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 40; i++) {
      const gx = (i * 29 + 5) % W;
      const gy = H * 0.48 + (i % 6) * 18;
      ctx.beginPath();
      ctx.moveTo(gx, gy + 12);
      ctx.quadraticCurveTo(gx + 2, gy - 2, gx + 6, gy + 4);
      ctx.stroke();
    }

    // wheeled carnival platform
    const px = 62, pw = W - 124;
    // undercarriage + wheels
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.roundRect?.(W / 2 - 28, PLATFORM_Y + 14, 56, 18, 6);
    if (ctx.roundRect) ctx.fill();
    else ctx.fillRect(W / 2 - 28, PLATFORM_Y + 14, 56, 18);
    starPath(ctx, W / 2, PLATFORM_Y + 23, 5, 10, 4);
    ctx.fillStyle = '#60a5fa';
    ctx.fill();
    for (const wx of [W / 2 - 36, W / 2 + 36]) {
      ctx.beginPath();
      ctx.arc(wx, PLATFORM_Y + 30, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(wx, PLATFORM_Y + 30, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // platform deck — red top, blue/yellow sides
    ctx.fillStyle = '#00000033';
    ctx.beginPath();
    ctx.roundRect?.(px + 4, PLATFORM_Y + 4, pw, 16, 6);
    if (ctx.roundRect) ctx.fill();
    else ctx.fillRect(px + 4, PLATFORM_Y + 4, pw, 16);

    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.roundRect?.(px, PLATFORM_Y + 6, pw, 12, 5);
    if (ctx.roundRect) ctx.fill();
    else ctx.fillRect(px, PLATFORM_Y + 6, pw, 12);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(px + 4, PLATFORM_Y + 14, pw - 8, 3);

    const deck = ctx.createLinearGradient(px, PLATFORM_Y - 4, px, PLATFORM_Y + 10);
    deck.addColorStop(0, '#f87171');
    deck.addColorStop(0.5, '#dc2626');
    deck.addColorStop(1, '#991b1b');
    ctx.fillStyle = deck;
    ctx.beginPath();
    ctx.roundRect?.(px, PLATFORM_Y - 4, pw, 14, 6);
    if (ctx.roundRect) ctx.fill();
    else ctx.fillRect(px, PLATFORM_Y - 4, pw, 14);
    ctx.fillStyle = '#ffffff55';
    ctx.fillRect(px + 8, PLATFORM_Y - 1, pw - 16, 3);
  }

  function drawBanner() {
    const bw = 228, bh = 40, bx = (W - bw) / 2, by = 12;
    ctx.save();
    ctx.shadowColor = '#00000055';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    const bg = ctx.createLinearGradient(bx, by, bx, by + bh);
    bg.addColorStop(0, '#3b82f6');
    bg.addColorStop(0.5, '#1d4ed8');
    bg.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect?.(bx, by, bw, bh, 12);
    if (ctx.roundRect) ctx.fill();
    else ctx.fillRect(bx, by, bw, bh);
    ctx.shadowColor = 'transparent';
    // gold border
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect?.(bx + 2, by + 2, bw - 4, bh - 4, 10);
    if (ctx.roundRect) ctx.stroke();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect?.(bx + 6, by + 6, bw - 12, bh - 12, 8);
    if (ctx.roundRect) ctx.stroke();
    // stars
    ctx.fillStyle = '#fff';
    for (const sx of [bx + 22, bx + bw - 22]) {
      starPath(ctx, sx, by + bh / 2, 5, 7, 3);
      ctx.fill();
    }
    // 3D extruded text
    ctx.font = '900 18px Outfit,Impact,sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#1e3a8a';
    ctx.fillText('REAL PHYSICS', W / 2 + 1.5, by + bh / 2 + 2.5);
    ctx.fillStyle = '#fff';
    ctx.fillText('REAL PHYSICS', W / 2, by + bh / 2 + 1);
    ctx.restore();
  }

  function drawHudPill() {
    const bx = 10, by = 58, bw = 92, bh = 44;
    ctx.save();
    ctx.shadowColor = '#00000033';
    ctx.shadowBlur = 6;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.roundRect?.(bx, by, bw, bh, 14);
    if (ctx.roundRect) ctx.fill();
    else ctx.fillRect(bx, by, bw, bh);
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect?.(bx + 1, by + 1, bw - 2, bh - 2, 13);
    if (ctx.roundRect) ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.font = '800 11px Outfit,sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Shots', bx + 12, by + 16);
    ctx.fillStyle = '#1d4ed8';
    ctx.font = '900 22px Outfit,Impact,sans-serif';
    ctx.fillText(String(shots), bx + 14, by + 36);
    ctx.fillStyle = '#64748b';
    ctx.font = '700 10px Outfit,sans-serif';
    ctx.fillText(`Lv ${cozy.level}`, bx + 48, by + 36);
    // pause
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.arc(W - 26, 28, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    if (paused) {
      ctx.beginPath();
      ctx.moveTo(W - 30, 22);
      ctx.lineTo(W - 30, 34);
      ctx.lineTo(W - 20, 28);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(W - 31, 22, 3.5, 12);
      ctx.fillRect(W - 24, 22, 3.5, 12);
    }
    ctx.restore();
  }

  function drawIcon(kind, color) {
    if (kind === 'star') {
      starPath(ctx, 0, 0, 5, 9, 4);
      ctx.fillStyle = color === '#ef4444' || color === '#dc2626' ? '#fde047' : '#fff';
      ctx.fill();
    } else if (kind === 'tri') {
      ctx.fillStyle = '#93c5fd';
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(8, 7);
      ctx.lineTo(-8, 7);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawBlock(b) {
    ctx.save();
    ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
    ctx.rotate(b.rot);
    // shadow
    ctx.fillStyle = '#00000040';
    if (b.kind === 'pillar') {
      ctx.beginPath();
      ctx.ellipse(3, b.h / 2 + 2, b.w / 2, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (b.kind === 'cone') {
      ctx.beginPath();
      ctx.moveTo(2, -b.h / 2 + 4);
      ctx.lineTo(b.w / 2 + 2, b.h / 2 + 3);
      ctx.lineTo(-b.w / 2 + 2, b.h / 2 + 3);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.roundRect?.(-b.w / 2 + 3, -b.h / 2 + 4, b.w, b.h, 5);
      if (ctx.roundRect) ctx.fill();
      else ctx.fillRect(-b.w / 2 + 3, -b.h / 2 + 4, b.w, b.h);
    }

    if (b.kind === 'pillar') {
      const wood = ctx.createLinearGradient(-b.w / 2, 0, b.w / 2, 0);
      wood.addColorStop(0, '#92400e');
      wood.addColorStop(0.25, '#f59e0b');
      wood.addColorStop(0.5, '#fbbf24');
      wood.addColorStop(0.75, '#d97706');
      wood.addColorStop(1, '#78350f');
      ctx.fillStyle = wood;
      ctx.beginPath();
      ctx.roundRect?.(-b.w / 2, -b.h / 2, b.w, b.h, 8);
      if (ctx.roundRect) ctx.fill();
      else ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      ctx.fillStyle = '#78350f55';
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(-b.w / 2 + 4, -b.h / 2 + 8 + i * 12, b.w - 8, 2);
      }
      ctx.fillStyle = '#ffffff55';
      ctx.beginPath();
      ctx.ellipse(-b.w / 4, -b.h / 4, 4, b.h * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (b.kind === 'cone') {
      const stripe = b.color;
      ctx.beginPath();
      ctx.moveTo(0, -b.h / 2);
      ctx.lineTo(b.w / 2, b.h / 2);
      ctx.lineTo(-b.w / 2, b.h / 2);
      ctx.closePath();
      ctx.fillStyle = stripe;
      ctx.fill();
      ctx.fillStyle = '#ffffffcc';
      ctx.beginPath();
      ctx.moveTo(0, -b.h / 2);
      ctx.lineTo(b.w / 4, 0);
      ctx.lineTo(-b.w / 8, b.h / 6);
      ctx.closePath();
      ctx.fill();
      // candy stripes
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = '#ffffff88';
      ctx.lineWidth = 4;
      for (let i = -2; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(-b.w / 2, i * 10);
        ctx.lineTo(b.w / 2, i * 10 + 14);
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = '#00000033';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -b.h / 2);
      ctx.lineTo(b.w / 2, b.h / 2);
      ctx.lineTo(-b.w / 2, b.h / 2);
      ctx.closePath();
      ctx.stroke();
    } else {
      const body = ctx.createLinearGradient(-b.w / 2, -b.h / 2, b.w / 2, b.h / 2);
      body.addColorStop(0, shadeHex(b.color, 50));
      body.addColorStop(0.4, b.color);
      body.addColorStop(1, shadeHex(b.color, -40));
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.roundRect?.(-b.w / 2, -b.h / 2, b.w, b.h, b.kind === 'plank' ? 4 : 6);
      if (ctx.roundRect) ctx.fill();
      else ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      ctx.fillStyle = '#ffffff66';
      ctx.beginPath();
      ctx.roundRect?.(-b.w / 2 + 3, -b.h / 2 + 3, b.w * 0.55, b.h * 0.28, 3);
      if (ctx.roundRect) ctx.fill();
      else ctx.fillRect(-b.w / 2 + 3, -b.h / 2 + 3, b.w * 0.55, b.h * 0.28);
      ctx.strokeStyle = '#00000022';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
      if (b.icon) drawIcon(b.icon, b.color);
      if (b.kind === 'plank') {
        ctx.fillStyle = '#ffffff55';
        for (const ox of [-b.w / 3, 0, b.w / 3]) {
          starPath(ctx, ox, 0, 5, 4, 1.8);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  function drawCannon() {
    ctx.save();
    ctx.translate(W / 2, CANNON_Y);
    // concentric ring base
    const rings = [
      [28, '#2563eb'], [22, '#facc15'], [16, '#ef4444'], [10, '#fef08a']
    ];
    for (const [r, c] of rings) {
      ctx.beginPath();
      ctx.arc(0, 16, r, 0, Math.PI * 2);
      ctx.fillStyle = c;
      ctx.fill();
      ctx.strokeStyle = '#00000022';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    starPath(ctx, 0, 16, 5, 8, 3.5);
    ctx.fillStyle = '#1d4ed8';
    ctx.fill();

    ctx.rotate(aim);
    const barrel = ctx.createLinearGradient(4, -12, 64, 12);
    barrel.addColorStop(0, '#fca5a5');
    barrel.addColorStop(0.35, '#ef4444');
    barrel.addColorStop(1, '#991b1b');
    ctx.fillStyle = barrel;
    ctx.beginPath();
    ctx.roundRect?.(6, -12, 58, 24, 8);
    if (ctx.roundRect) ctx.fill();
    else ctx.fillRect(6, -12, 58, 24);
    ctx.fillStyle = '#fecaca';
    ctx.fillRect(10, -9, 42, 6);
    // yellow stars on barrel
    ctx.fillStyle = '#fde047';
    for (const sx of [22, 40, 54]) {
      starPath(ctx, sx, 2, 5, 5, 2.2);
      ctx.fill();
    }
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.arc(64, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(64, 0, 7, 0, Math.PI * 2);
    ctx.fill();

    if (muzzleFlash > 0) {
      const ft = muzzleFlash / 16;
      ctx.globalAlpha = ft;
      const flash = ctx.createRadialGradient(68, 0, 1, 68, 0, 42);
      flash.addColorStop(0, '#fff');
      flash.addColorStop(0.2, '#fef08a');
      flash.addColorStop(0.5, '#fb923c');
      flash.addColorStop(1, 'transparent');
      ctx.fillStyle = flash;
      ctx.beginPath();
      ctx.arc(68, 0, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fffbeb';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(68, 0);
        ctx.lineTo(68 + Math.cos(a) * 34 * ft, Math.sin(a) * 22 * ft);
        ctx.lineTo(68 + Math.cos(a + 0.22) * 12 * ft, Math.sin(a + 0.22) * 10 * ft);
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
    for (const tr of ballTrail) {
      ctx.globalAlpha = tr.a * 0.5;
      const tg = ctx.createRadialGradient(tr.x, tr.y, 1, tr.x, tr.y, 10);
      tg.addColorStop(0, '#fde68a');
      tg.addColorStop(1, 'transparent');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(tr.x, tr.y, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    drawCannon();
    if (ball) {
      ctx.save();
      ctx.shadowColor = '#ea580c88';
      ctx.shadowBlur = 12;
      const grd = ctx.createRadialGradient(ball.x - 4, ball.y - 4, 1, ball.x, ball.y, ball.r);
      grd.addColorStop(0, '#ffedd5');
      grd.addColorStop(0.4, '#fb923c');
      grd.addColorStop(1, '#c2410c');
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
      ctx.fillStyle = grd;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffffcc';
      ctx.beginPath();
      ctx.ellipse(ball.x - 4, ball.y - 5, 4, 2.5, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    for (const s of sparks) {
      ctx.globalAlpha = Math.min(1, s.life / 18);
      if (s.glow) {
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 8;
      }
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;
    if (dragging && !paused) {
      ctx.strokeStyle = '#ffffffaa';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(W / 2, CANNON_Y);
      ctx.lineTo(W / 2 + Math.cos(aim) * (60 + power * 70), CANNON_Y + Math.sin(aim) * (60 + power * 70));
      ctx.stroke();
      ctx.setLineDash([]);
    }
    drawBanner();
    drawHudPill();
    if (paused) {
      ctx.fillStyle = '#0f172a66';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff';
      ctx.font = '900 28px Outfit,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', W / 2, H / 2);
    }
  }

  startLevel(cozy.level);
  requestAnimationFrame(step);
}
