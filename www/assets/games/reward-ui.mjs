/* Healing reward / settlement / booster modals for cozy H5 games. */
import { makeElement, playTone } from './shared.mjs';
import {
  addCoins, grantItem, getWallet, saveWallet, catalog, speakPraise, watchRewardedAd, randomRewardBundle
} from './economy.mjs';

function mountModal(node) {
  document.body.append(node);
  requestAnimationFrame(() => node.classList.add('is-open'));
  return {
    close() {
      node.classList.remove('is-open');
      setTimeout(() => node.remove(), 280);
    },
    root: node
  };
}

export function renderWalletChip(host) {
  if (!host) return () => {};
  const chip = makeElement('div', { class: 'cozy-wallet-chip', 'aria-live': 'polite' });
  host.prepend(chip);
  const paint = () => {
    const w = getWallet();
    chip.innerHTML = '';
    chip.append(
      makeElement('span', { class: 'cozy-coin', text: `🪙 ${w.coins}` }),
      makeElement('span', { class: 'cozy-streak', text: w.streak ? `🔥 ${w.streak}` : '🌿 cozy' })
    );
  };
  paint();
  return paint;
}

export async function openLevelRewardModal({ level, policy, onDone }) {
  const bundle = randomRewardBundle(level);
  const canOffer = !policy || policy.canOffer();
  const overlay = makeElement('div', { class: 'cozy-modal-layer', role: 'dialog', 'aria-modal': 'true' });
  const modal = makeElement('div', { class: 'cozy-modal cozy-modal-reward' });
  const stars = makeElement('div', { class: 'cozy-modal-sparkles', 'aria-hidden': 'true' });
  for (let i = 0; i < 12; i++) stars.append(makeElement('span'));
  modal.append(
    stars,
    makeElement('div', { class: 'cozy-modal-hero-orb', 'aria-hidden': 'true' }, [
      makeElement('span', { text: '🎁' })
    ]),
    makeElement('p', { class: 'cozy-modal-kicker', text: `Level ${level} clear` }),
    makeElement('h2', { text: 'A warm little treasure' }),
    makeElement('p', { class: 'cozy-modal-lead', text: 'You played with such a soft, steady heart.' }),
    makeElement('div', { class: 'cozy-reward-pile' }, [
      makeElement('div', { class: 'cozy-reward-pill' }, [
        makeElement('div', { class: 'cozy-reward-coin', text: '🪙' }),
        makeElement('strong', { text: `+${bundle.coins}` }),
        makeElement('span', { text: 'coins' })
      ]),
      makeElement('div', { class: 'cozy-reward-pill is-item' }, [
        makeElement('div', { class: 'cozy-reward-coin', text: bundle.icon }),
        makeElement('strong', { text: `×${bundle.itemCount}` }),
        makeElement('span', { text: bundle.label })
      ])
    ])
  );

  const actions = makeElement('div', { class: 'cozy-modal-actions' });
  const claim = makeElement('button', { type: 'button', class: 'cozy-btn cozy-btn-ghost', text: 'Claim softly' });
  const double = makeElement('button', {
    type: 'button',
    class: 'cozy-btn cozy-btn-glow',
    html: canOffer
      ? '<span class="cozy-btn-shine" aria-hidden="true"></span><strong>Watch · Double the joy</strong><em>治愈翻倍</em>'
      : '<strong>Joy already blooming</strong>'
  });
  if (!canOffer) double.disabled = true;
  actions.append(double, claim);
  modal.append(actions);
  modal.append(makeElement('p', {
    class: 'cozy-modal-footnote',
    text: level <= 10
      ? 'Levels 1–10: one glowing gift each clear.'
      : 'After level 10: up to two gifts per level, at least 60s apart.'
  }));
  overlay.append(modal);
  const ui = mountModal(overlay);
  playTone('win');
  speakPraise();

  function finish(doubled) {
    let coins = bundle.coins;
    if (doubled) coins *= 2;
    addCoins(coins, 'level-reward');
    grantItem(bundle.item, bundle.itemCount);
    if (doubled && policy) policy.markOffer();
    if (doubled) policy?.setDoubled();
    const w = getWallet();
    w.levelsCleared = (w.levelsCleared || 0) + 1;
    w.streak = (w.streak || 0) + 1;
    w.bestStreak = Math.max(w.bestStreak || 0, w.streak);
    saveWallet(w);
    ui.close();
    onDone?.({ coins, doubled, bundle });
  }

  claim.addEventListener('click', () => {
    playTone('tap');
    finish(false);
  });
  double.addEventListener('click', async () => {
    if (double.disabled) return;
    double.disabled = true;
    playTone('star');
    speakPraise('Double the warmth. You deserve it.');
    await watchRewardedAd({ title: 'Doubling your cozy treasure' });
    finish(true);
  });
}

export async function openBoosterOfferModal({ level, policy, onAccept, onSkip }) {
  if (policy && !policy.canOffer()) {
    onSkip?.();
    return;
  }
  const items = Object.values(catalog());
  const pick = items[Math.floor(Math.random() * items.length)];
  const overlay = makeElement('div', { class: 'cozy-modal-layer', role: 'dialog', 'aria-modal': 'true' });
  const modal = makeElement('div', { class: 'cozy-modal cozy-modal-boost' });
  modal.append(
    makeElement('p', { class: 'cozy-modal-kicker', text: 'Timed comfort' }),
    makeElement('h2', { text: `${pick.icon} ${pick.name}` }),
    makeElement('p', { class: 'cozy-modal-lead', text: pick.blurb }),
    makeElement('p', { class: 'cozy-modal-note', text: `Level ${level} · free with a short thank-you moment` })
  );
  const actions = makeElement('div', { class: 'cozy-modal-actions' });
  const skip = makeElement('button', { type: 'button', class: 'cozy-btn cozy-btn-ghost', text: 'Maybe later' });
  const take = makeElement('button', { type: 'button', class: 'cozy-btn cozy-btn-glow', text: 'Watch · Receive gift' });
  actions.append(skip, take);
  modal.append(actions);
  overlay.append(modal);
  const ui = mountModal(overlay);
  playTone('match');

  skip.addEventListener('click', () => {
    playTone('tap');
    ui.close();
    onSkip?.();
  });
  take.addEventListener('click', async () => {
    take.disabled = true;
    speakPraise('A little help, just for you.');
    await watchRewardedAd({ title: `Unlocking ${pick.name}` });
    policy?.markOffer();
    grantItem(pick.id, 1);
    addCoins(15 + level, 'booster-bonus');
    ui.close();
    onAccept?.(pick);
  });
}

export async function openSettleDoubleModal({ baseCoins, level, policy, onDone }) {
  const overlay = makeElement('div', { class: 'cozy-modal-layer', role: 'dialog', 'aria-modal': 'true' });
  const modal = makeElement('div', { class: 'cozy-modal cozy-modal-settle' });
  modal.append(
    makeElement('div', { class: 'cozy-settle-halo', 'aria-hidden': 'true' }),
    makeElement('p', { class: 'cozy-modal-kicker', text: 'Settlement glow' }),
    makeElement('h2', { text: 'Feel it twice as soft' }),
    makeElement('p', { class: 'cozy-modal-lead', text: `You earned ${baseCoins} coins. Double them and keep the calm rolling.` }),
    makeElement('div', { class: 'cozy-settle-compare' }, [
      makeElement('div', {}, [makeElement('span', { text: 'Now' }), makeElement('strong', { text: String(baseCoins) })]),
      makeElement('div', { class: 'is-dream' }, [makeElement('span', { text: 'After a thank-you' }), makeElement('strong', { text: String(baseCoins * 2) })])
    ])
  );
  const actions = makeElement('div', { class: 'cozy-modal-actions' });
  const keep = makeElement('button', { type: 'button', class: 'cozy-btn cozy-btn-ghost', text: 'Keep as is' });
  const doubled = makeElement('button', {
    type: 'button',
    class: 'cozy-btn cozy-btn-glow',
    html: '<span class="cozy-btn-shine" aria-hidden="true"></span><strong>Watch · Double coins</strong><em>治愈翻倍</em>'
  });
  if (policy && !policy.canOffer()) {
    doubled.disabled = true;
    doubled.textContent = 'Already celebrated';
  }
  actions.append(doubled, keep);
  modal.append(actions);
  overlay.append(modal);
  const ui = mountModal(overlay);
  speakPraise('This clear deserves a little extra light.');

  keep.addEventListener('click', () => {
    addCoins(baseCoins, 'settle');
    ui.close();
    onDone?.({ coins: baseCoins, doubled: false });
  });
  doubled.addEventListener('click', async () => {
    if (doubled.disabled) return;
    doubled.disabled = true;
    await watchRewardedAd({ title: 'Doubling your calm coins' });
    policy?.markOffer();
    addCoins(baseCoins * 2, 'settle-double');
    ui.close();
    playTone('win');
    speakPraise('Double joy. You shine.');
    onDone?.({ coins: baseCoins * 2, doubled: true });
  });
}

