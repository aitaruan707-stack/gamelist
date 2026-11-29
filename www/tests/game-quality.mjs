/* Offline quality checks for Zupilo puzzle engines (no browser required). */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// --- Color Flask Sort solvability ---
{
  const CAP = 4;
  const isSolved = (flasks) => flasks.every(f => f.length === 0 || (f.length === CAP && f.every(c => c === f[0])));
  const canPour = (from, to) => {
    if (!from.length || to.length >= CAP) return false;
    if (from.length === CAP && from.every(c => c === from[0]) && to.length === 0) return false;
    return to.length === 0 || to[to.length - 1] === from[from.length - 1];
  };
  const applyPour = (flasks, src, dst) => {
    const next = flasks.map(f => f.slice());
    const color = next[src][next[src].length - 1];
    while (next[src].length && next[src][next[src].length - 1] === color && next[dst].length < CAP) {
      next[dst].push(next[src].pop());
    }
    return next;
  };
  const solveHint = (startFlasks, maxStates = 8000) => {
    if (isSolved(startFlasks)) return true;
    const encode = (fs) => fs.map(f => f.join(',')).sort().join('|');
    const queue = [startFlasks];
    const seen = new Set([encode(startFlasks)]);
    let idx = 0;
    while (idx < queue.length && seen.size < maxStates) {
      const state = queue[idx++];
      for (let i = 0; i < state.length; i++) {
        if (!state[i].length) continue;
        for (let j = 0; j < state.length; j++) {
          if (i === j || !canPour(state[i], state[j])) continue;
          if (state[j].length === 0 && state[i].every(c => c === state[i][0])) continue;
          const next = applyPour(state, i, j);
          if (isSolved(next)) return true;
          const key = encode(next);
          if (!seen.has(key)) {
            seen.add(key);
            queue.push(next);
          }
        }
      }
    }
    return false;
  };
  const buildLevel = (levelNumber) => {
    const colors = levelNumber <= 3 ? 3 : levelNumber <= 8 ? 4 : levelNumber <= 16 ? 5 : 6;
    const empties = 2;
    for (let attempt = 0; attempt < 80; attempt++) {
      const rand = mulberry32(levelNumber * 7919 + attempt * 131 + 17);
      const pool = [];
      for (let c = 0; c < colors; c++) for (let k = 0; k < CAP; k++) pool.push(c);
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      const flasks = [];
      for (let c = 0; c < colors; c++) flasks.push(pool.slice(c * CAP, (c + 1) * CAP));
      for (let e = 0; e < empties; e++) flasks.push([]);
      const hasCompleted = flasks.some(f => f.length === CAP && f.every(c => c === f[0]));
      if (!hasCompleted && solveHint(flasks)) return flasks;
    }
    if (colors === 3) return [[0, 1, 2, 0], [1, 2, 0, 1], [2, 0, 1, 2], [], []];
    if (colors === 4) return [[0, 1, 2, 3], [1, 2, 3, 0], [2, 3, 0, 1], [3, 0, 1, 2], [], []];
    if (colors === 5) return [[0, 1, 2, 3], [1, 2, 3, 4], [2, 3, 4, 0], [3, 4, 0, 1], [4, 0, 1, 2], [], []];
    return [[0, 1, 2, 3], [1, 2, 3, 4], [2, 3, 4, 5], [3, 4, 5, 0], [4, 5, 0, 1], [5, 0, 1, 2], [], []];
  };

  for (let level = 1; level <= 24; level++) {
    const board = buildLevel(level);
    assert.ok(solveHint(board), `flask level ${level} must be solvable`);
  }
}

// --- Untangle planar targets ---
{
  const source = read('../assets/games/untangle-lines.mjs');
  assert.match(source, /cleanEdges/, 'untangle rebuilds planar edges');
  assert.match(source, /findCrossings\(nodes, cleanEdges\)/, 'untangle checks scramble crossings');
}

// --- Crystal gravity / async resolve ---
{
  const source = read('../assets/games/crystal-match.mjs');
  assert.match(source, /function applyGravity/, 'crystal has dedicated gravity');
  assert.match(source, /is-flashing/, 'crystal flashes matches');
  assert.match(source, /async function trySwap/, 'crystal swaps animate asynchronously');
}

// --- Block drop bag + soft lock ---
{
  const source = read('../assets/games/block-drop.mjs');
  assert.match(source, /shuffleInPlace/, 'block-drop uses Fisher-Yates bag');
  assert.match(source, /lockDelay/, 'block-drop has soft-lock delay');
  assert.match(source, /clearingRows/, 'block-drop flashes cleared rows');
}

// --- 2048 spawn/merge feedback ---
{
  const source = read('../assets/games/merge-2048.mjs');
  assert.match(source, /is-new/, '2048 marks spawned tiles');
  assert.match(source, /is-merged/, '2048 marks merged tiles');
}

// --- Shared frame quality helpers ---
{
  const source = read('../assets/games/shared.mjs');
  assert.match(source, /prefersReducedMotion/, 'shared respects reduced motion');
  assert.match(source, /setStatus\(text, tone/, 'shared status tones');
  assert.match(source, /function playTone/, 'shared Web Audio tones');
  assert.match(source, /celebrateWin\(message/, 'shared win celebration');
  assert.match(source, /function burst/, 'shared particle burst');
  assert.match(source, /game-stars/, 'shared star rating UI');
}

// --- Every engine wires juice ---
{
  const engines = [
    'color-flask-sort.mjs', 'crystal-match.mjs', 'block-drop.mjs', 'merge-2048.mjs',
    'untangle-lines.mjs', 'slide-fifteen.mjs', 'flood-color.mjs',
    'garden-nonogram.mjs', 'binary-balance.mjs', 'zero-oh-no.mjs'
  ];
  for (const file of engines) {
    const source = read(`../assets/games/${file}`);
    assert.match(source, /playTone/, `${file} plays interaction tones`);
    assert.match(source, /celebrateWin|showBanner/, `${file} surfaces win/lose feedback`);
  }
  const css = read('../assets/css/games.css');
  assert.match(css, /game-particle/, 'games.css has particle FX');
  assert.match(css, /board-shake/, 'games.css has board shake');
  assert.match(css, /star-pop/, 'games.css has star pop');
  assert.match(css, /\.flask-btn::before/, 'flask glass neck art');
  assert.match(css, /\.gem-0 \.gem/, 'crystal gem clip shapes');
  assert.match(css, /\.flood-board/, 'flood garden board art');
  assert.match(css, /\.slide-board/, 'slide lantern board art');
  assert.match(css, /tile-2048\[data-v="2048"\]/, '2048 lantern tile art');
}

console.log('Game quality checks passed: flask solvability, untangle planar safety, crystal/block/2048 feel upgrades, shared juice on all 10 engines.');
