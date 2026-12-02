import { makeElement, playTone } from './shared.mjs';
import { bootCozyGame } from './cozy-kit.mjs';

/** Jigsaw Card Puzzle — vintage collage sliced into a 5x6 grid; tap two tiles to swap. */
const COLS = 5;
const ROWS = 6;
const COUNT = COLS * ROWS;
const TILE_W = 100;
const TILE_H = 110;
const CANVAS_W = COLS * TILE_W;
const CANVAS_H = ROWS * TILE_H;

/** Muted vintage paper palette (felt-friendly). */
const PAPER = ['#e9d8b4', '#d9c39a', '#c9d6b0', '#e6c9a8', '#b8cfc4', '#e3b9a0', '#cfc3df', '#d8d29c'];
const INK = '#3a2a1c';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleInPlace(arr, rnd) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* ---------- Procedural vintage collage (single offscreen canvas) ---------- */
function stroke(ctx, w = 3) {
  ctx.lineWidth = w;
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

function drawBicycle(ctx, x, y, s) {
  const r = s * 0.3;
  const lx = x - s * 0.34;
  const rx = x + s * 0.34;
  const wy = y + s * 0.18;
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (const cx of [lx, rx]) {
    ctx.beginPath();
    ctx.arc(cx, wy, r, 0, Math.PI * 2);
    ctx.fill();
    stroke(ctx, 4);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.moveTo(cx, wy);
      ctx.lineTo(cx + Math.cos(a) * r, wy + Math.sin(a) * r);
    }
    stroke(ctx, 1);
  }
  ctx.beginPath();
  ctx.moveTo(lx, wy);
  ctx.lineTo(x - s * 0.05, y - s * 0.12);
  ctx.lineTo(rx, wy);
  ctx.lineTo(x + s * 0.02, wy);
  ctx.lineTo(x - s * 0.05, y - s * 0.12);
  ctx.moveTo(x + s * 0.12, y - s * 0.26);
  ctx.lineTo(rx, wy);
  ctx.moveTo(x + s * 0.06, y - s * 0.26);
  ctx.lineTo(x + s * 0.2, y - s * 0.26);
  ctx.moveTo(x - s * 0.18, y - s * 0.2);
  ctx.lineTo(x - s * 0.05, y - s * 0.2);
  stroke(ctx, 4);
  ctx.fillStyle = '#8b3a2a';
  ctx.fillRect(x - s * 0.24, y - s * 0.24, s * 0.16, s * 0.05);
}

function drawSuit(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x - s * 0.34, y - s * 0.3);
  ctx.lineTo(x - s * 0.12, y - s * 0.38);
  ctx.lineTo(x + s * 0.12, y - s * 0.38);
  ctx.lineTo(x + s * 0.34, y - s * 0.3);
  ctx.lineTo(x + s * 0.4, y + s * 0.4);
  ctx.lineTo(x - s * 0.4, y + s * 0.4);
  ctx.closePath();
  ctx.fillStyle = '#35404f';
  ctx.fill();
  stroke(ctx, 3);
  ctx.beginPath();
  ctx.moveTo(x - s * 0.12, y - s * 0.38);
  ctx.lineTo(x, y + s * 0.1);
  ctx.lineTo(x + s * 0.12, y - s * 0.38);
  ctx.closePath();
  ctx.fillStyle = '#f5efe0';
  ctx.fill();
  stroke(ctx, 2);
  ctx.beginPath();
  ctx.moveTo(x - s * 0.03, y - s * 0.34);
  ctx.lineTo(x + s * 0.03, y - s * 0.34);
  ctx.lineTo(x + s * 0.05, y + s * 0.02);
  ctx.lineTo(x, y + s * 0.1);
  ctx.lineTo(x - s * 0.05, y + s * 0.02);
  ctx.closePath();
  ctx.fillStyle = '#9b2c2c';
  ctx.fill();
  ctx.fillStyle = '#e7d9a8';
  for (const dy of [0.2, 0.3]) {
    ctx.beginPath();
    ctx.arc(x + s * 0.12, y + s * dy, s * 0.02, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawClock(ctx, x, y, s, hours = 10, mins = 8) {
  const r = s * 0.4;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#f4ead0';
  ctx.fill();
  stroke(ctx, 5);
  ctx.beginPath();
  ctx.arc(x, y, r * 0.88, 0, Math.PI * 2);
  stroke(ctx, 1.5);
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.moveTo(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72);
    ctx.lineTo(x + Math.cos(a) * r * 0.84, y + Math.sin(a) * r * 0.84);
  }
  stroke(ctx, 2);
  const ha = ((hours % 12) / 12) * Math.PI * 2 - Math.PI / 2;
  const ma = (mins / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(ha) * r * 0.5, y + Math.sin(ha) * r * 0.5);
  stroke(ctx, 4);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(ma) * r * 0.74, y + Math.sin(ma) * r * 0.74);
  stroke(ctx, 2.5);
}

function drawSewing(ctx, x, y, s) {
  // spool
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(x - s * 0.2, y - s * 0.18, s * 0.4, s * 0.36);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.strokeRect(x - s * 0.2, y - s * 0.18, s * 0.4, s * 0.36);
  ctx.fillStyle = '#d7b98a';
  ctx.fillRect(x - s * 0.26, y - s * 0.26, s * 0.52, s * 0.08);
  ctx.fillRect(x - s * 0.26, y + s * 0.18, s * 0.52, s * 0.08);
  ctx.strokeRect(x - s * 0.26, y - s * 0.26, s * 0.52, s * 0.08);
  ctx.strokeRect(x - s * 0.26, y + s * 0.18, s * 0.52, s * 0.08);
  // needle
  ctx.beginPath();
  ctx.moveTo(x + s * 0.34, y - s * 0.34);
  ctx.lineTo(x + s * 0.06, y + s * 0.36);
  stroke(ctx, 2.5);
  // scissors
  ctx.beginPath();
  ctx.ellipse(x - s * 0.34, y + s * 0.3, s * 0.07, s * 0.1, 0.5, 0, Math.PI * 2);
  ctx.ellipse(x - s * 0.18, y + s * 0.34, s * 0.07, s * 0.1, -0.4, 0, Math.PI * 2);
  stroke(ctx, 3);
  ctx.beginPath();
  ctx.moveTo(x - s * 0.3, y + s * 0.22);
  ctx.lineTo(x + s * 0.1, y + s * 0.4 - s * 0.5);
  ctx.moveTo(x - s * 0.2, y + s * 0.26);
  ctx.lineTo(x - s * 0.02, y - s * 0.12);
  stroke(ctx, 3);
}

function drawPerfume(ctx, x, y, s) {
  ctx.beginPath();
  ctx.roundRect(x - s * 0.25, y - s * 0.08, s * 0.5, s * 0.46, s * 0.08);
  const g = ctx.createLinearGradient(x - s * 0.25, y, x + s * 0.25, y);
  g.addColorStop(0, '#e8b4c8');
  g.addColorStop(0.5, '#fbe3ec');
  g.addColorStop(1, '#d58aa7');
  ctx.fillStyle = g;
  ctx.fill();
  stroke(ctx, 3);
  ctx.fillStyle = '#d7b98a';
  ctx.fillRect(x - s * 0.07, y - s * 0.2, s * 0.14, s * 0.13);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.strokeRect(x - s * 0.07, y - s * 0.2, s * 0.14, s * 0.13);
  ctx.beginPath();
  ctx.arc(x, y - s * 0.32, s * 0.11, 0, Math.PI * 2);
  ctx.fillStyle = '#8b5e34';
  ctx.fill();
  stroke(ctx, 2.5);
  ctx.fillStyle = '#fffaf0';
  ctx.fillRect(x - s * 0.15, y + s * 0.06, s * 0.3, s * 0.18);
  ctx.beginPath();
  ctx.moveTo(x - s * 0.1, y + s * 0.15);
  ctx.lineTo(x + s * 0.1, y + s * 0.15);
  stroke(ctx, 1.5);
}

function drawCamera(ctx, x, y, s) {
  ctx.beginPath();
  ctx.roundRect(x - s * 0.36, y - s * 0.2, s * 0.72, s * 0.46, s * 0.06);
  ctx.fillStyle = '#4a4036';
  ctx.fill();
  stroke(ctx, 3);
  ctx.fillStyle = '#c9b88f';
  ctx.fillRect(x - s * 0.3, y - s * 0.28, s * 0.16, s * 0.08);
  ctx.beginPath();
  ctx.arc(x, y + s * 0.03, s * 0.17, 0, Math.PI * 2);
  ctx.fillStyle = '#1f2a3a';
  ctx.fill();
  stroke(ctx, 4);
  ctx.beginPath();
  ctx.arc(x - s * 0.05, y - s * 0.02, s * 0.05, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fill();
}

function drawHat(ctx, x, y, s) {
  ctx.beginPath();
  ctx.ellipse(x, y + s * 0.2, s * 0.44, s * 0.11, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#2f2a28';
  ctx.fill();
  stroke(ctx, 3);
  ctx.beginPath();
  ctx.moveTo(x - s * 0.25, y + s * 0.2);
  ctx.lineTo(x - s * 0.22, y - s * 0.28);
  ctx.quadraticCurveTo(x, y - s * 0.38, x + s * 0.22, y - s * 0.28);
  ctx.lineTo(x + s * 0.25, y + s * 0.2);
  ctx.closePath();
  ctx.fill();
  stroke(ctx, 3);
  ctx.fillStyle = '#8b3a2a';
  ctx.fillRect(x - s * 0.245, y + s * 0.02, s * 0.49, s * 0.1);
}

function drawKey(ctx, x, y, s) {
  ctx.beginPath();
  ctx.arc(x - s * 0.25, y, s * 0.14, 0, Math.PI * 2);
  ctx.fillStyle = '#c9a24a';
  ctx.fill();
  stroke(ctx, 3.5);
  ctx.beginPath();
  ctx.moveTo(x - s * 0.11, y);
  ctx.lineTo(x + s * 0.36, y);
  ctx.moveTo(x + s * 0.24, y);
  ctx.lineTo(x + s * 0.24, y + s * 0.12);
  ctx.moveTo(x + s * 0.34, y);
  ctx.lineTo(x + s * 0.34, y + s * 0.09);
  stroke(ctx, 5);
}

function drawRose(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.1);
  ctx.quadraticCurveTo(x + s * 0.05, y + s * 0.25, x - s * 0.02, y + s * 0.42);
  ctx.strokeStyle = '#3e6b3a';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#a8324a';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * s * 0.1, y + Math.sin(a) * s * 0.1 - s * 0.05, s * 0.11, 0, Math.PI * 2);
    ctx.fill();
    stroke(ctx, 1.5);
  }
  ctx.beginPath();
  ctx.arc(x, y - s * 0.05, s * 0.07, 0, Math.PI * 2);
  ctx.fillStyle = '#7a1f33';
  ctx.fill();
}

const ITEM_DRAWERS = [
  drawBicycle,
  drawSuit,
  (ctx, x, y, s) => drawClock(ctx, x, y, s, 10, 8),
  drawSewing,
  drawPerfume,
  (ctx, x, y, s) => drawClock(ctx, x, y, s, 3, 40),
  drawCamera,
  drawHat,
  drawKey,
  drawRose,
  (ctx, x, y, s) => drawClock(ctx, x, y, s, 7, 20)
];

/** Fractions of the canvas where collage items sit (overlapping, varied sizes). */
const ANCHORS = [
  [0.2, 0.12, 190], [0.72, 0.1, 150], [0.5, 0.3, 200], [0.16, 0.38, 150],
  [0.82, 0.38, 170], [0.34, 0.58, 190], [0.75, 0.6, 160], [0.14, 0.8, 150],
  [0.5, 0.86, 180], [0.84, 0.86, 140], [0.52, 0.55, 120]
];

function drawCollage(level) {
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const rnd = mulberry32(level * 7919 + 13);
  const palShift = Math.floor(rnd() * PAPER.length);

  // Unique paper tint + pattern per cell so every slice is recognisable.
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const x = c * TILE_W;
      const y = r * TILE_H;
      ctx.fillStyle = PAPER[(r * 3 + c * 5 + palShift) % PAPER.length];
      ctx.fillRect(x, y, TILE_W, TILE_H);
      ctx.strokeStyle = 'rgba(58,42,28,0.16)';
      ctx.fillStyle = 'rgba(58,42,28,0.14)';
      ctx.lineWidth = 1.5;
      const kind = (r + c * 2) % 4;
      if (kind === 0) {
        for (let i = -TILE_H; i < TILE_W; i += 12) {
          ctx.beginPath();
          ctx.moveTo(x + i, y + TILE_H);
          ctx.lineTo(x + i + TILE_H, y);
          ctx.stroke();
        }
      } else if (kind === 1) {
        for (let i = 6; i < TILE_W; i += 14) {
          for (let j = 6; j < TILE_H; j += 14) {
            ctx.beginPath();
            ctx.arc(x + i, y + j, 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (kind === 2) {
        for (let i = 0; i < TILE_H; i += 14) {
          ctx.beginPath();
          ctx.moveTo(x, y + i);
          ctx.lineTo(x + TILE_W, y + i);
          ctx.stroke();
        }
      } else {
        for (let i = 0; i < TILE_W; i += 16) {
          ctx.beginPath();
          ctx.moveTo(x + i, y);
          ctx.lineTo(x + i, y + TILE_H);
          ctx.stroke();
        }
      }
    }
  }

  // Items (shuffled assignment per level).
  const order = shuffleInPlace(ITEM_DRAWERS.map((_, i) => i), rnd);
  ANCHORS.forEach(([fx, fy, size], i) => {
    const draw = ITEM_DRAWERS[order[i % order.length]];
    const jx = (rnd() - 0.5) * 24;
    const jy = (rnd() - 0.5) * 20;
    ctx.save();
    ctx.translate(fx * CANVAS_W + jx, fy * CANVAS_H + jy);
    ctx.rotate((rnd() - 0.5) * 0.35);
    ctx.shadowColor = 'rgba(40,24,10,0.35)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    draw(ctx, 0, 0, size);
    ctx.restore();
  });

  // Sepia wash + grain for the vintage look.
  ctx.fillStyle = 'rgba(120,80,30,0.12)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  for (let i = 0; i < 700; i++) {
    ctx.fillStyle = `rgba(60,40,20,${(rnd() * 0.12).toFixed(3)})`;
    ctx.fillRect(rnd() * CANVAS_W, rnd() * CANVAS_H, 2, 2);
  }
  return canvas;
}

/* ---------- Styles (self-contained; engine file only) ---------- */
function injectStyles() {
  if (document.getElementById('jigsaw-cards-style')) return;
  const style = document.createElement('style');
  style.id = 'jigsaw-cards-style';
  style.textContent = `
.theme-jigsaw-cards .game-chrome,
.theme-jigsaw-cards .game-board-shell,
.theme-jigsaw-cards .game-board-surface { background: transparent; border: 0; box-shadow: none; }
.theme-jigsaw-cards .game-hud { display: none; }
.theme-jigsaw-cards .game-status { color: #d5eadb; }
.jigsaw-stage {
  width: 100%; box-sizing: border-box; padding: 10px 10px 12px; border-radius: 16px;
  display: flex; flex-direction: column; align-items: center; gap: 8px;
  color: #fff;
  background-color: #0f4a2e;
  background-image:
    radial-gradient(circle at 50% 0%, rgba(255,255,255,0.12), transparent 60%),
    repeating-linear-gradient(45deg, rgba(255,255,255,0.035) 0 2px, transparent 2px 6px),
    repeating-linear-gradient(-45deg, rgba(0,0,0,0.07) 0 2px, transparent 2px 6px);
  box-shadow: inset 0 0 40px rgba(0,0,0,0.45);
}
.jigsaw-title { margin: 2px 0 0; font: 800 22px/1.15 Georgia, 'Times New Roman', serif; color: #fff; text-align: center; letter-spacing: 0.3px; text-shadow: 0 2px 4px rgba(0,0,0,0.45); }
.jigsaw-pills { display: flex; gap: 6px; justify-content: center; flex-wrap: wrap; font-size: 12px; }
.jigsaw-pills span { background: rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.18); border-radius: 999px; padding: 2px 10px; color: #e8f5ec; }
.jigsaw-pills strong { color: #fff; }
.jigsaw-deck { width: 100%; max-width: 330px; display: grid; grid-template-columns: repeat(${COLS}, 1fr); gap: 5px; }
.jigsaw-deck i { aspect-ratio: 100 / 56; }
.jigsaw-grid { width: 100%; max-width: 330px; display: grid; grid-template-columns: repeat(${COLS}, 1fr); gap: 3px; }
.jigsaw-tile, .jigsaw-deck i {
  display: block; box-sizing: border-box; padding: 0; margin: 0; min-width: 0;
  border: 2px solid #f6f0dc; border-radius: 5px; cursor: pointer; position: relative;
  box-shadow: 0 2px 4px rgba(0,0,0,0.4);
  transition: transform 0.14s ease, box-shadow 0.14s ease, filter 0.14s ease;
}
.jigsaw-tile { aspect-ratio: ${TILE_W} / ${TILE_H}; background-repeat: no-repeat; background-size: ${COLS * 100}% ${ROWS * 100}%; -webkit-tap-highlight-color: transparent; }
.jigsaw-back, .jigsaw-deck i {
  background-color: #f4ead0;
  background-image:
    repeating-linear-gradient(45deg, transparent 0 5px, rgba(21,94,56,0.8) 5px 6px),
    repeating-linear-gradient(-45deg, transparent 0 5px, rgba(21,94,56,0.8) 5px 6px);
  background-size: auto !important;
  outline: 3px solid #f4ead0; outline-offset: -6px;
}
.jigsaw-deck i { cursor: default; }
.jigsaw-tile.is-correct { filter: saturate(1.15); box-shadow: 0 0 0 2px rgba(250,224,120,0.75), 0 2px 4px rgba(0,0,0,0.4); }
.jigsaw-tile.is-selected { transform: scale(1.08); z-index: 2; border-color: #ffd54a; box-shadow: 0 0 0 3px rgba(255,213,74,0.7), 0 6px 12px rgba(0,0,0,0.5); }
.jigsaw-tile:focus-visible { outline: 3px solid #ffd54a; outline-offset: 1px; }
.jigsaw-stage.is-locked .jigsaw-tile { pointer-events: none; }
.jigsaw-tip { margin: 0; font-size: 12px; color: #cfe6d6; text-align: center; }
@media (max-width: 420px) { .jigsaw-title { font-size: 19px; } .jigsaw-stage { padding: 8px 6px 10px; } }
@media (prefers-reduced-motion: reduce) { .jigsaw-tile { transition: none; } }
`;
  document.head.append(style);
}

const root = document.getElementById('game-root');
if (root) {
  root.classList.add('theme-jigsaw-cards');
  injectStyles();

  /** tiles[pos] = tile id (home position). Solved when tiles[pos] === pos for all. */
  let tiles = [];
  let hidden = new Set();
  let revealed = new Set();
  let history = [];
  let selected = -1;
  let hintsUsed = 0;
  let locked = false;
  let peeking = false;
  let peekTimer = null;
  let textureUrl = '';

  const cozy = bootCozyGame(root, {
    gameId: 'jigsaw-cards',
    title: 'Jigsaw Card Puzzle',
    stats: [
      { id: 'level', label: 'Level', value: '1' },
      { id: 'placed', label: 'Placed', value: `0/${COUNT}` },
      { id: 'hints', label: 'Hints', value: '0' }
    ],
    controls: [
      { id: 'peek', label: 'Peek', onClick: () => peek() },
      { id: 'reshuffle', label: 'Reshuffle', primary: true, onClick: () => reshuffle() }
    ]
  });

  const countPlaced = () => tiles.reduce((n, id, pos) => n + (id === pos ? 1 : 0), 0);
  const isSolved = () => tiles.length === COUNT && countPlaced() === COUNT;

  function syncRevealed() {
    tiles.forEach((id, pos) => {
      if (id === pos) revealed.add(id);
    });
  }

  function makeShuffle(level) {
    const rnd = mulberry32(level * 104729 + Date.now() % 100000);
    let arr;
    let guard = 0;
    do {
      arr = shuffleInPlace(Array.from({ length: COUNT }, (_, i) => i), rnd);
      guard += 1;
    } while (guard < 50 && arr.filter((id, pos) => id === pos).length > 2);
    if (arr.every((id, pos) => id === pos)) [arr[0], arr[1]] = [arr[1], arr[0]];
    const faceDown = Math.min(8, 2 + level);
    const ids = shuffleInPlace(Array.from({ length: COUNT }, (_, i) => i), rnd).slice(0, faceDown);
    return { arr, hiddenSet: new Set(ids) };
  }

  function reshuffle() {
    if (locked) return;
    // Re-deal only the wrongly placed tiles so progress is kept.
    const wrong = tiles.map((id, pos) => (id === pos ? -1 : pos)).filter((p) => p >= 0);
    if (wrong.length < 2) return;
    const rnd = mulberry32(Date.now() % 1000003);
    const ids = shuffleInPlace(wrong.map((p) => tiles[p]), rnd);
    wrong.forEach((p, i) => { tiles[p] = ids[i]; });
    history = [];
    selected = -1;
    syncRevealed();
    playTone('drop');
    cozy.ui.setStatus('Wrong tiles were re-dealt.');
    afterChange();
  }

  function peek() {
    if (locked) return;
    peeking = true;
    clearTimeout(peekTimer);
    peekTimer = setTimeout(() => { peeking = false; render(); }, 1600);
    cozy.ui.setStatus('Memorise the collage!');
    render();
  }

  const handlers = {
    hint: () => {
      if (locked) return;
      const pos = tiles.findIndex((id, p) => id !== p);
      if (pos < 0) return;
      // Put the tile that belongs in `pos` into `pos` (fixes 1, often 2, tiles).
      const from = tiles.indexOf(pos);
      [tiles[pos], tiles[from]] = [tiles[from], tiles[pos]];
      revealed.add(pos);
      if (tiles[from] === from) revealed.add(from);
      hintsUsed += 1;
      selected = -1;
      history = [];
      playTone('star');
      cozy.ui.setStatus('Hint: tiles snapped into place.');
      afterChange();
    },
    undo: () => {
      if (locked) return;
      const last = history.pop();
      if (!last) return;
      [tiles[last[0]], tiles[last[1]]] = [tiles[last[1]], tiles[last[0]]];
      selected = -1;
      playTone('tap');
      afterChange();
    },
    shuffle: () => reshuffle(),
    continue: () => {
      locked = false;
      render();
    }
  };
  cozy.refreshItems(handlers);

  function startLevel(level) {
    cozy.setLevel(level);
    clearTimeout(peekTimer);
    peeking = false;
    locked = false;
    selected = -1;
    history = [];
    hintsUsed = 0;
    revealed = new Set();
    const shuffled = makeShuffle(level);
    tiles = shuffled.arr;
    hidden = shuffled.hiddenSet;
    try {
      textureUrl = drawCollage(level).toDataURL('image/png');
    } catch (err) {
      textureUrl = '';
    }
    syncRevealed();
    cozy.armBoosterOffers(handlers);
    cozy.refreshItems(handlers);
    cozy.ui.setStatus('Tap two tiles to swap them. Face-down cards flip when placed correctly.');
    render();
  }

  function afterChange() {
    syncRevealed();
    render();
    if (isSolved()) win();
  }

  function win() {
    locked = true;
    playTone('win');
    cozy.ui.burst(undefined, undefined, '#ffd54a', 22);
    cozy.ui.setStatus('Picture complete!');
    hidden.forEach((id) => revealed.add(id));
    render();
    cozy.completeLevel({ baseCoins: 70 + cozy.level * 5, handlers }).then(startLevel);
  }

  function onTile(pos) {
    if (locked || peeking) return;
    if (selected === -1) {
      selected = pos;
      playTone('tap');
      render();
      return;
    }
    if (selected === pos) {
      selected = -1;
      render();
      return;
    }
    const a = selected;
    [tiles[a], tiles[pos]] = [tiles[pos], tiles[a]];
    history.push([a, pos]);
    if (history.length > 50) history.shift();
    selected = -1;
    playTone(tiles[pos] === pos || tiles[a] === a ? 'match' : 'drop');
    afterChange();
  }

  function render() {
    cozy.ui.setStat('level', cozy.level);
    cozy.ui.setStat('placed', `${countPlaced()}/${COUNT}`);
    cozy.ui.setStat('hints', hintsUsed);
    cozy.ui.board.innerHTML = '';

    const stage = makeElement('div', { class: `jigsaw-stage${locked ? ' is-locked' : ''}` });
    const title = makeElement('h2', { class: 'jigsaw-title', text: 'Jigsaw Card Puzzle' });
    const pills = makeElement('div', { class: 'jigsaw-pills' }, [
      makeElement('span', { html: `Level <strong>${cozy.level}</strong>` }),
      makeElement('span', { html: `Placed <strong>${countPlaced()}/${COUNT}</strong>` }),
      makeElement('span', { html: `Hints <strong>${hintsUsed}</strong>` })
    ]);

    // Two decorative rows of face-down cards (the "deck").
    const deck = makeElement('div', { class: 'jigsaw-deck', 'aria-hidden': 'true' });
    for (let i = 0; i < COLS * 2; i++) deck.append(makeElement('i'));

    const grid = makeElement('div', { class: 'jigsaw-grid', role: 'group', 'aria-label': 'Puzzle tiles' });
    tiles.forEach((id, pos) => {
      const faceDown = hidden.has(id) && !revealed.has(id) && !peeking;
      const correct = id === pos;
      const col = id % COLS;
      const row = Math.floor(id / COLS);
      const cls = ['jigsaw-tile'];
      if (faceDown) cls.push('jigsaw-back');
      if (correct && !faceDown) cls.push('is-correct');
      if (pos === selected) cls.push('is-selected');
      const btn = makeElement('button', {
        type: 'button',
        class: cls.join(' '),
        'aria-label': `Row ${Math.floor(pos / COLS) + 1} column ${(pos % COLS) + 1}${faceDown ? ', face-down card' : ''}${correct ? ', placed' : ''}`,
        'aria-pressed': String(pos === selected),
        onClick: () => onTile(pos)
      });
      if (!faceDown && textureUrl) {
        btn.style.backgroundImage = `url(${textureUrl})`;
        btn.style.backgroundPosition = `${(col / (COLS - 1)) * 100}% ${(row / (ROWS - 1)) * 100}%`;
      } else if (!faceDown) {
        btn.style.background = `hsl(${(id * 47) % 360} 40% 70%)`;
      }
      grid.append(btn);
    });

    const tip = makeElement('p', { class: 'jigsaw-tip', text: 'Tap two tiles to swap · rebuild the vintage collage' });
    stage.append(title, pills, deck, grid, tip);
    cozy.ui.board.append(stage);
  }

  startLevel(cozy.level);
}
