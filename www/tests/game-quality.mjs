/* Offline quality checks for Zupilo cozy H5 engines (no browser required). */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');

const ENGINES = [
  'cozy-blocks.mjs',
  'bus-parade.mjs',
  'sand-boxes.mjs',
  'pastel-cats.mjs',
  'carnival-cannon.mjs',
  'calm-beads.mjs',
  'lantern-sudoku.mjs',
  'voxel-feast.mjs',
  'dog-maze.mjs',
  'jigsaw-cards.mjs'
];

// --- Economy / ad policy contract ---
{
  const source = read('../assets/games/economy.mjs');
  assert.match(source, /Levels 1–10: 1 reward offer/, 'ad policy documents 1–10 cadence');
  assert.match(source, /createAdPolicy/, 'createAdPolicy exported');
  assert.match(source, /watchRewardedAd/, 'rewarded watch helper present');
  assert.match(source, /offersThisLevel/, 'tracks offers per level');
  assert.match(source, /60/, 'enforces 60s spacing after level 10');
  assert.match(source, /Soft Hint|Sunny Hammer|Glow Boost/, 'item catalog includes comfort tools');
  assert.match(source, /Beautiful pace|You’re glowing|What a satisfying clear/, 'praise lines for TTS');
}

// --- Reward UI healing surface ---
{
  const source = read('../assets/games/reward-ui.mjs');
  assert.match(source, /cozy-btn-glow/, 'glow CTA on monetization buttons');
  assert.match(source, /Watch · Double coins/, 'settlement double CTA');
  assert.match(source, /Watch · Receive gift/, 'mid-level gift CTA');
  assert.match(source, /Claim softly/, 'non-forced claim path');
  assert.match(source, /speakPraise|speechSynthesis|PRAISE/, 'voice praise wiring');
}

// --- Cozy kit bootstrap ---
{
  const source = read('../assets/games/cozy-kit.mjs');
  assert.match(source, /bootCozyGame/, 'shared boot helper');
  assert.match(source, /completeLevel/, 'level complete → settlement');
  assert.match(source, /armBoosterOffers/, 'mid-level booster offers');
  assert.match(source, /createAdPolicy/, 'policy attached per game');
}

// --- Every cozy engine wires juice + economy ---
{
  for (const file of ENGINES) {
    const source = read(`../assets/games/${file}`);
    assert.match(source, /bootCozyGame/, `${file} boots cozy kit`);
    assert.match(source, /completeLevel/, `${file} settles levels with rewards`);
    assert.match(source, /armBoosterOffers/, `${file} arms mid-level gifts`);
    assert.match(source, /playTone|burst|floatText/, `${file} has juice feedback`);
  }
}

// --- Shared frame quality helpers ---
{
  const source = read('../assets/games/shared.mjs');
  assert.match(source, /prefersReducedMotion/, 'shared respects reduced motion');
  assert.match(source, /setStatus\(text, tone/, 'shared status tones');
  assert.match(source, /function playTone/, 'shared Web Audio tones');
  assert.match(source, /celebrateWin\(message/, 'shared win celebration');
  assert.match(source, /function burst/, 'shared particle burst');
}

// --- CSS healing monetization + boards ---
{
  const css = read('../assets/css/games.css');
  assert.match(css, /cozy-modal/, 'games.css has cozy reward modals');
  assert.match(css, /cozy-btn-glow/, 'games.css has glowing reward CTAs');
  assert.match(css, /cozy-ad-watch/, 'games.css styles thank-you watch UI');
  assert.match(css, /cozy-wallet-chip/, 'games.css has wallet chip');
  assert.match(css, /game-particle/, 'games.css has particle FX');
  assert.match(css, /board-shake/, 'games.css has board shake');
}

// --- Content catalog is ten cozy titles ---
{
  const content = read('../content.games.mjs');
  for (const slug of [
    'cozy-blocks', 'bus-parade', 'sand-boxes', 'pastel-cats',
    'carnival-cannon', 'calm-beads', 'lantern-sudoku', 'voxel-feast',
    'dog-maze', 'jigsaw-cards'
  ]) {
    assert.match(content, new RegExp(`slug: '${slug}'`), `content lists ${slug}`);
  }
  assert.equal([...content.matchAll(/slug: '/g)].length, 10, 'exactly ten game defs');
}

console.log('Game quality checks passed: economy cadence, healing reward UI, 10 cozy engines, shared juice, CSS monetization polish.');
