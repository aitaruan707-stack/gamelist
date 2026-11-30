/* Zupilo cozy-casual economy + rewarded-ad policy (local-first, SDK-ready). */
import { loadState, saveState, makeElement, playTone, prefersReducedMotion } from './shared.mjs';

const ITEM_CATALOG = {
  hint: { id: 'hint', name: 'Soft Hint', icon: '💡', blurb: 'A gentle nudge when you need warmth.', price: 80 },
  undo: { id: 'undo', name: 'Time Ribbon', icon: '↩️', blurb: 'Rewind one calm breath.', price: 60 },
  shuffle: { id: 'shuffle', name: 'Fresh Breeze', icon: '🌬️', blurb: 'Reshuffle stuck pieces kindly.', price: 120 },
  hammer: { id: 'hammer', name: 'Sunny Hammer', icon: '🔨', blurb: 'Clear one stubborn cell.', price: 150 },
  freeze: { id: 'freeze', name: 'Pause Dew', icon: '❄️', blurb: 'Freeze the timer for 15s.', price: 100 },
  continue: { id: 'continue', name: 'Second Chance', icon: '💖', blurb: 'Keep the streak glowing.', price: 200 },
  magnet: { id: 'magnet', name: 'Joy Magnet', icon: '🧲', blurb: 'Pull matching pieces together.', price: 140 },
  boost: { id: 'boost', name: 'Glow Boost', icon: '✨', blurb: 'Next clear pays +50% coins.', price: 110 }
};

const PRAISE = [
  'Beautiful pace. You’re glowing.',
  'So calm. So clever.',
  'That felt wonderful.',
  'You’re doing amazing.',
  'Soft and perfect.',
  'What a satisfying clear.',
  'Keep that cozy rhythm.',
  'Pure delight. Well played.'
];

const defaultWallet = () => ({
  coins: 280,
  items: { hint: 2, undo: 2, shuffle: 1, hammer: 1, freeze: 1, continue: 1, magnet: 0, boost: 0 },
  totalAds: 0,
  sessionAds: 0,
  sessionStartedAt: Date.now(),
  levelsCleared: 0,
  bestStreak: 0,
  streak: 0
});

export function getWallet() {
  const w = loadState('cozy-wallet', defaultWallet());
  if (!w.sessionStartedAt || Date.now() - w.sessionStartedAt > 3 * 60 * 60 * 1000) {
    w.sessionStartedAt = Date.now();
    w.sessionAds = 0;
  }
  return w;
}

export function saveWallet(wallet) {
  saveState('cozy-wallet', wallet);
}

export function addCoins(amount, reason = '') {
  const w = getWallet();
  w.coins = Math.max(0, (w.coins || 0) + amount);
  saveWallet(w);
  return { wallet: w, reason };
}

export function spendCoins(amount) {
  const w = getWallet();
  if ((w.coins || 0) < amount) return false;
  w.coins -= amount;
  saveWallet(w);
  return true;
}

export function grantItem(id, count = 1) {
  const w = getWallet();
  w.items = w.items || {};
  w.items[id] = (w.items[id] || 0) + count;
  saveWallet(w);
  return w;
}

export function useItem(id) {
  const w = getWallet();
  if (!(w.items?.[id] > 0)) return false;
  w.items[id] -= 1;
  saveWallet(w);
  return true;
}

export function itemCount(id) {
  return getWallet().items?.[id] || 0;
}

export function catalog() {
  return ITEM_CATALOG;
}

/** Levels 1–10: 1 reward offer / level. After 10: 2 offers / level, ≥60s apart. */
export function createAdPolicy(gameId) {
  const key = `ad-policy:${gameId}`;
  let state = loadState(key, { level: 1, offersThisLevel: 0, lastOfferAt: 0, doubledThisLevel: false });

  function persist() {
    saveState(key, state);
  }

  function enterLevel(level) {
    state.level = level;
    state.offersThisLevel = 0;
    state.lastOfferAt = 0;
    state.doubledThisLevel = false;
    persist();
  }

  function maxOffers() {
    return state.level <= 10 ? 1 : 2;
  }

  function canOffer(now = Date.now()) {
    if (state.offersThisLevel >= maxOffers()) return false;
    if (state.offersThisLevel >= 1 && now - state.lastOfferAt < 60_000) return false;
    return true;
  }

  function markOffer(now = Date.now()) {
    state.offersThisLevel += 1;
    state.lastOfferAt = now;
    persist();
    const w = getWallet();
    w.totalAds = (w.totalAds || 0) + 1;
    w.sessionAds = (w.sessionAds || 0) + 1;
    saveWallet(w);
  }

  function sessionIpu() {
    const w = getWallet();
    const hours = Math.max(1 / 60, (Date.now() - (w.sessionStartedAt || Date.now())) / 3_600_000);
    return (w.sessionAds || 0) / hours;
  }

  return {
    enterLevel,
    canOffer,
    markOffer,
    maxOffers,
    get offersThisLevel() { return state.offersThisLevel; },
    get level() { return state.level; },
    get doubledThisLevel() { return state.doubledThisLevel; },
    setDoubled() { state.doubledThisLevel = true; persist(); },
    sessionIpu
  };
}

export function speakPraise(custom) {
  const line = custom || PRAISE[Math.floor(Math.random() * PRAISE.length)];
  try {
    if (!('speechSynthesis' in window)) return line;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(line);
    u.rate = 0.92;
    u.pitch = 1.15;
    u.volume = 0.85;
    const voices = window.speechSynthesis.getVoices();
    const soft = voices.find(v => /female|samantha|victoria|karen|moira|zira|google us english/i.test(v.name))
      || voices.find(v => v.lang.startsWith('en'));
    if (soft) u.voice = soft;
    window.speechSynthesis.speak(u);
  } catch { /* ignore */ }
  return line;
}

/** Simulated rewarded placement — swap body with real AdSense/AdMob rewarded unit later. */
export function watchRewardedAd({ title = 'A little gift is waiting', seconds = 2.6 } = {}) {
  return new Promise((resolve) => {
    const overlay = makeElement('div', { class: 'cozy-ad-watch', role: 'dialog', 'aria-modal': 'true', 'aria-label': title });
    const card = makeElement('div', { class: 'cozy-ad-watch-card' }, [
      makeElement('p', { class: 'cozy-ad-watch-kicker', text: 'Rewarding moment' }),
      makeElement('h3', { text: title }),
      makeElement('div', { class: 'cozy-ad-watch-orb', 'aria-hidden': 'true' }),
      makeElement('p', { class: 'cozy-ad-watch-status', text: 'Gathering something lovely…' }),
      makeElement('div', { class: 'cozy-ad-watch-bar' }, [makeElement('span')])
    ]);
    overlay.append(card);
    document.body.append(overlay);
    playTone('star');
    const bar = card.querySelector('.cozy-ad-watch-bar span');
    const started = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - started) / (seconds * 1000));
      bar.style.transform = `scaleX(${p})`;
      if (p < 1) requestAnimationFrame(tick);
      else {
        overlay.classList.add('is-done');
        setTimeout(() => {
          overlay.remove();
          resolve({ ok: true, simulated: true });
        }, prefersReducedMotion() ? 80 : 280);
      }
    };
    requestAnimationFrame(tick);
  });
}

export function randomRewardBundle(level = 1) {
  const coins = 40 + level * 8 + Math.floor(Math.random() * 25);
  const pool = ['hint', 'undo', 'shuffle', 'hammer', 'freeze', 'boost', 'magnet'];
  const item = pool[Math.floor(Math.random() * pool.length)];
  return {
    coins,
    item,
    itemCount: level >= 12 && Math.random() < 0.35 ? 2 : 1,
    label: ITEM_CATALOG[item].name,
    icon: ITEM_CATALOG[item].icon
  };
}
