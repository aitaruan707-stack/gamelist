import { makeElement, playTone, prefersReducedMotion } from './shared.mjs';
import { bootCozyGame } from './cozy-kit.mjs';

const W = 360, H = 560;
const BANNER_H = 78;
const PLAY_BOTTOM = H - BANNER_H;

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

const root = document.getElementById('game-root');
if (root) {
  root.classList.add('theme-calm-beads');
  let pegs = [];
  let beads = [];
  let moves = 30;
  let score = 0;
  let cups = [];
  let dust = [];
  let paused = false;
  let hopper = [];

  const cozy = bootCozyGame(root, {
    gameId: 'calm-beads',
    title: 'Calm Beads',
    immersive: true,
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

  function makePeg(x, y, rot, size = 22) {
    // right-angle triangle peg with collision center
    return { x, y, rot, size, bolts: true };
  }

  function startLevel(level) {
    cozy.setLevel(level);
    moves = 28 + Math.min(12, level);
    score = 0;
    beads = [];
    dust = [];
    pegs = [];
    // scattered right-triangle pegs (ref style)
    const layout = [
      [48, 120, 0], [110, 108, Math.PI], [178, 128, 0.2], [250, 112, Math.PI * 0.5],
      [310, 130, -0.4],
      [70, 188, Math.PI * 1.2], [140, 200, 0.6], [210, 178, Math.PI], [280, 195, -0.8],
      [40, 260, 0.3], [100, 278, Math.PI * 0.7], [168, 250, -0.2], [236, 270, Math.PI],
      [300, 255, 0.9],
      [60, 340, Math.PI], [130, 328, 0.15], [200, 350, Math.PI * 0.4], [270, 335, -0.5],
      [330, 348, 0.7],
      [90, 410, 0.4], [180, 400, Math.PI], [260, 415, -0.3]
    ];
    for (const [x, y, rot] of layout) {
      pegs.push(makePeg(x, y, rot, 18 + (level % 3) * 2));
    }
    cups = [
      { x: 36, y: PLAY_BOTTOM - 40, w: 88, h: 26, score: 0 },
      { x: 136, y: PLAY_BOTTOM - 40, w: 88, h: 26, score: 0 },
      { x: 236, y: PLAY_BOTTOM - 40, w: 88, h: 26, score: 0 }
    ];
    hopper = [];
    for (let i = 0; i < 18; i++) {
      hopper.push({
        x: 40 + (i % 9) * 32 + (Math.random() - 0.5) * 8,
        y: -10 + Math.floor(i / 9) * 18 + Math.random() * 6,
        r: 8 + Math.random() * 6,
        hue: Math.random() > 0.5 ? '#c084fc' : '#f9a8d4'
      });
    }
    cozy.armBoosterOffers(handlers);
    cozy.refreshItems(handlers);
    cozy.ui.setStatus('Tap to drop glossy star beads — relieve stress!');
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
    if (paused) return;
    if (moves <= 0) {
      cozy.ui.setStatus('Out of moves — claim a comfort gift or continue.');
      return;
    }
    moves -= 1;
    const r = 13 + Math.random() * 5;
    beads.push({
      x: W / 2 + (Math.random() - 0.5) * 40,
      y: 70,
      vx: (Math.random() - 0.5) * 1.5,
      vy: 0,
      r,
      alive: true,
      spin: Math.random() * Math.PI * 2
    });
    playTone('drop');
    renderHud();
  }

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const y = ((e.clientY - rect.top) / rect.height) * H;
    if (x > W - 52 && y < 52) {
      paused = !paused;
      cozy.ui.setStatus(paused ? 'Paused — breathe.' : 'Drop when ready.');
      return;
    }
    if (y > PLAY_BOTTOM) return;
    drop();
  });

  function pegVerts(p) {
    const s = p.size;
    // right triangle local verts, then rotate
    const local = [
      { x: -s, y: -s * 0.7 },
      { x: s, y: -s * 0.7 },
      { x: -s, y: s * 0.85 }
    ];
    const c = Math.cos(p.rot), sn = Math.sin(p.rot);
    return local.map((v) => ({
      x: p.x + v.x * c - v.y * sn,
      y: p.y + v.x * sn + v.y * c
    }));
  }

  function collideTriangle(b, p) {
    const verts = pegVerts(p);
    // approximate with circle at centroid + edge pushes
    let cx = 0, cy = 0;
    for (const v of verts) { cx += v.x; cy += v.y; }
    cx /= 3; cy /= 3;
    const dx = b.x - cx;
    const dy = b.y - cy;
    const dist = Math.hypot(dx, dy);
    const min = b.r + p.size * 0.72;
    if (dist < min && dist > 0.001) {
      const nx = dx / dist;
      const ny = dy / dist;
      b.x = cx + nx * min;
      b.y = cy + ny * min;
      const dot = b.vx * nx + b.vy * ny;
      b.vx = (b.vx - 1.65 * dot * nx) * 0.88;
      b.vy = (b.vy - 1.65 * dot * ny) * 0.88;
      if (Math.abs(dot) > 0.8) playTone('tap');
      return true;
    }
    return false;
  }

  function step() {
    if (!paused) {
      for (const b of beads) {
        if (!b.alive) continue;
        b.vy += 0.26;
        b.x += b.vx;
        b.y += b.vy;
        b.spin += 0.06;
        for (const p of pegs) collideTriangle(b, p);
        // bead-bead soft packing
        for (const o of beads) {
          if (o === b || !o.alive) continue;
          const dx = b.x - o.x;
          const dy = b.y - o.y;
          const dist = Math.hypot(dx, dy);
          const min = b.r + o.r;
          if (dist < min && dist > 0.001) {
            const nx = dx / dist, ny = dy / dist;
            const overlap = (min - dist) * 0.5;
            b.x += nx * overlap; b.y += ny * overlap;
            o.x -= nx * overlap; o.y -= ny * overlap;
            const dvx = b.vx - o.vx, dvy = b.vy - o.vy;
            const dot = dvx * nx + dvy * ny;
            if (dot < 0) {
              b.vx -= dot * nx * 0.55; b.vy -= dot * ny * 0.55;
              o.vx += dot * nx * 0.55; o.vy += dot * ny * 0.55;
            }
          }
        }
        if (b.x < b.r) { b.x = b.r; b.vx *= -0.78; }
        if (b.x > W - b.r) { b.x = W - b.r; b.vx *= -0.78; }
        if (b.y + b.r > PLAY_BOTTOM - 44 && b.vy > 0) {
          for (const cup of cups) {
            if (b.x > cup.x + 6 && b.x < cup.x + cup.w - 6) {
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
    }
    draw();
    requestAnimationFrame(step);
  }

  function drawPeg(p) {
    const verts = pegVerts(p);
    ctx.save();
    // soft shadow
    ctx.fillStyle = '#0f172a33';
    ctx.beginPath();
    ctx.moveTo(verts[0].x + 3, verts[0].y + 4);
    ctx.lineTo(verts[1].x + 3, verts[1].y + 4);
    ctx.lineTo(verts[2].x + 3, verts[2].y + 4);
    ctx.closePath();
    ctx.fill();

    const g = ctx.createLinearGradient(verts[0].x, verts[0].y, verts[2].x, verts[2].y);
    g.addColorStop(0, '#60a5fa');
    g.addColorStop(0.35, '#2563eb');
    g.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(verts[0].x, verts[0].y);
    ctx.lineTo(verts[1].x, verts[1].y);
    ctx.lineTo(verts[2].x, verts[2].y);
    ctx.closePath();
    ctx.fill();

    // diagonal plastic grooves
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(verts[0].x, verts[0].y);
    ctx.lineTo(verts[1].x, verts[1].y);
    ctx.lineTo(verts[2].x, verts[2].y);
    ctx.closePath();
    ctx.clip();
    ctx.strokeStyle = '#1e40af66';
    ctx.lineWidth = 1.4;
    for (let i = -4; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(p.x - 30, p.y - 20 + i * 6);
      ctx.lineTo(p.x + 30, p.y - 8 + i * 6);
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(verts[0].x, verts[0].y);
    ctx.lineTo(verts[1].x, verts[1].y);
    ctx.lineTo(verts[2].x, verts[2].y);
    ctx.closePath();
    ctx.stroke();

    // bolt details at vertices
    for (const v of verts) {
      ctx.beginPath();
      ctx.arc(v.x, v.y, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = '#93c5fd';
      ctx.fill();
      ctx.strokeStyle = '#1e3a8a';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#1e40af';
      ctx.beginPath();
      ctx.arc(v.x, v.y, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    // gloss
    ctx.fillStyle = '#ffffff55';
    ctx.beginPath();
    ctx.ellipse(p.x - 4, p.y - 6, 5, 3, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBead(b) {
    ctx.save();
    ctx.translate(b.x, b.y);
    // soft ground shadow
    ctx.fillStyle = '#0f172a28';
    ctx.beginPath();
    ctx.ellipse(2, b.r * 0.55, b.r * 0.9, b.r * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(b.spin);
    // luxo yellow body
    const body = ctx.createRadialGradient(-b.r * 0.35, -b.r * 0.4, 1, 0, 0, b.r);
    body.addColorStop(0, '#fffbeb');
    body.addColorStop(0.35, '#fde047');
    body.addColorStop(0.7, '#facc15');
    body.addColorStop(1, '#ca8a04');
    ctx.beginPath();
    ctx.arc(0, 0, b.r, 0, Math.PI * 2);
    ctx.fillStyle = body;
    ctx.fill();

    // thick blue equatorial stripe
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, b.r, 0, Math.PI * 2);
    ctx.clip();
    const stripe = ctx.createLinearGradient(0, -b.r * 0.28, 0, b.r * 0.28);
    stripe.addColorStop(0, '#60a5fa');
    stripe.addColorStop(0.5, '#2563eb');
    stripe.addColorStop(1, '#1e40af');
    ctx.fillStyle = stripe;
    ctx.fillRect(-b.r, -b.r * 0.28, b.r * 2, b.r * 0.56);
    ctx.fillStyle = '#93c5fd88';
    ctx.fillRect(-b.r, -b.r * 0.28, b.r * 2, 3);
    ctx.restore();

    // red five-point star
    starPath(ctx, 0, 0, 5, b.r * 0.42, b.r * 0.18);
    ctx.fillStyle = '#ef4444';
    ctx.fill();
    ctx.strokeStyle = '#b91c1c';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // specular luxo highlight
    ctx.fillStyle = '#ffffffee';
    ctx.beginPath();
    ctx.ellipse(-b.r * 0.35, -b.r * 0.4, b.r * 0.28, b.r * 0.16, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff66';
    ctx.beginPath();
    ctx.arc(b.r * 0.35, b.r * 0.3, b.r * 0.12, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#a1620788';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, b.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawCup(cup) {
    ctx.fillStyle = '#0f172a22';
    ctx.beginPath();
    ctx.moveTo(cup.x + 2, cup.y + cup.h + 2);
    ctx.lineTo(cup.x + 10, cup.y + 2);
    ctx.lineTo(cup.x + cup.w - 8, cup.y + 2);
    ctx.lineTo(cup.x + cup.w + 2, cup.y + cup.h + 2);
    ctx.closePath();
    ctx.fill();
    const body = ctx.createLinearGradient(cup.x, cup.y, cup.x, cup.y + cup.h);
    body.addColorStop(0, '#3b82f6');
    body.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(cup.x, cup.y + cup.h);
    ctx.lineTo(cup.x + 10, cup.y);
    ctx.lineTo(cup.x + cup.w - 10, cup.y);
    ctx.lineTo(cup.x + cup.w, cup.y + cup.h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.font = '800 14px Outfit,sans-serif';
    ctx.fillText('★', cup.x + cup.w / 2 - 6, cup.y + 15);
    ctx.fillStyle = '#fff';
    ctx.font = '800 10px Outfit,sans-serif';
    ctx.fillText(String(cup.score), cup.x + cup.w / 2 - 4, cup.y + cup.h - 4);
  }

  function drawMovesHud() {
    const bx = 10, by = 10, bw = 108, bh = 52;
    ctx.save();
    ctx.shadowColor = '#1d4ed855';
    ctx.shadowBlur = 8;
    const bg = ctx.createLinearGradient(bx, by, bx, by + bh);
    bg.addColorStop(0, '#fff');
    bg.addColorStop(1, '#dbeafe');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect?.(bx, by, bw, bh, 18);
    if (ctx.roundRect) ctx.fill();
    else ctx.fillRect(bx, by, bw, bh);
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect?.(bx + 1, by + 1, bw - 2, bh - 2, 17);
    if (ctx.roundRect) ctx.stroke();

    ctx.fillStyle = '#facc15';
    ctx.font = '800 12px Outfit,sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Moves', bx + 14, by + 18);
    // dagger icon
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(bx + 72, by + 10, 4, 14);
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.moveTo(bx + 74, by + 10);
    ctx.lineTo(bx + 70, by + 4);
    ctx.lineTo(bx + 78, by + 4);
    ctx.closePath();
    ctx.fill();

    ctx.font = '900 26px Outfit,Impact,sans-serif';
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 3;
    ctx.strokeText(String(moves), bx + 16, by + 42);
    ctx.fillStyle = '#fff';
    ctx.fillText(String(moves), bx + 16, by + 42);
    ctx.restore();

    // pause button
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.arc(W - 28, 28, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    if (paused) {
      ctx.beginPath();
      ctx.moveTo(W - 32, 21);
      ctx.lineTo(W - 32, 35);
      ctx.lineTo(W - 20, 28);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(W - 33, 21, 4, 14);
      ctx.fillRect(W - 25, 21, 4, 14);
    }
  }

  function drawMascot(x, y) {
    ctx.save();
    ctx.translate(x, y);
    // body
    const body = ctx.createRadialGradient(-6, -8, 2, 0, 4, 28);
    body.addColorStop(0, '#fef08a');
    body.addColorStop(0.6, '#facc15');
    body.addColorStop(1, '#eab308');
    ctx.beginPath();
    ctx.arc(0, 8, 26, 0, Math.PI * 2);
    ctx.fillStyle = body;
    ctx.fill();
    // shirt
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.ellipse(0, 22, 18, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // hat
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.ellipse(0, -18, 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#fde047' : '#2563eb';
      ctx.fillRect(-14 + i * 5, -28, 5, 12);
    }
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.ellipse(0, -28, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    starPath(ctx, 0, -30, 5, 6, 2.5);
    ctx.fillStyle = '#ef4444';
    ctx.fill();
    // face
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-8, 2, 3.5, 0, Math.PI * 2);
    ctx.arc(8, 2, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-7, 1, 1.2, 0, Math.PI * 2);
    ctx.arc(9, 1, 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 8, 8, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.restore();
  }

  function drawBottomBanner() {
    const by = H - BANNER_H;
    const g = ctx.createLinearGradient(0, by, 0, H);
    g.addColorStop(0, '#fdba74');
    g.addColorStop(0.4, '#f97316');
    g.addColorStop(1, '#ea580c');
    ctx.fillStyle = g;
    ctx.fillRect(0, by, W, BANNER_H);
    ctx.fillStyle = '#ffffff33';
    ctx.fillRect(0, by, W, 3);
    drawMascot(48, by + 40);
    // RELIEVE STRESS!
    ctx.save();
    ctx.font = '900 22px Outfit,Impact,sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#7c2d12';
    ctx.fillText('RELIEVE STRESS!', 100, by + BANNER_H / 2 + 2);
    ctx.fillStyle = '#fff';
    ctx.fillText('RELIEVE STRESS!', 98, by + BANNER_H / 2);
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#bfdbfe';
    ctx.fillRect(0, 0, W, PLAY_BOTTOM);

    // soft vignette
    const vig = ctx.createRadialGradient(W / 2, H * 0.4, 40, W / 2, H * 0.45, H * 0.7);
    vig.addColorStop(0, 'transparent');
    vig.addColorStop(1, '#1e3a8a18');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, PLAY_BOTTOM);

    // out-of-focus hopper beads at top
    ctx.save();
    ctx.filter = prefersReducedMotion() ? 'none' : 'blur(2.5px)';
    ctx.globalAlpha = 0.55;
    for (const h of hopper) {
      const hg = ctx.createRadialGradient(h.x - 2, h.y - 2, 1, h.x, h.y, h.r);
      hg.addColorStop(0, '#fff');
      hg.addColorStop(0.5, h.hue);
      hg.addColorStop(1, '#6b21a8');
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
      ctx.fillStyle = hg;
      ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.filter = 'none';

    for (const cup of cups) drawCup(cup);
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

    drawBottomBanner();
    drawMovesHud();

    if (paused) {
      ctx.fillStyle = '#0f172a55';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff';
      ctx.font = '900 26px Outfit,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', W / 2, H / 2);
    }
  }

  startLevel(cozy.level);
  requestAnimationFrame(step);
}
