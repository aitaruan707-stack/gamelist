/* Bootstrap for cozy H5 games: frame + wallet + ad policy helpers. */
import { createGameFrame, makeElement, playTone, loadState, saveState } from './shared.mjs';
import { createAdPolicy, getWallet, useItem, itemCount, speakPraise } from './economy.mjs';
import {
  renderWalletChip, openLevelRewardModal, openBoosterOfferModal, openSettleDoubleModal
} from './reward-ui.mjs';

export function bootCozyGame(root, {
  gameId,
  title,
  stats,
  controls,
  maxLevel = 40,
  /** Hide generic HUD/actions so the board owns the phone like a native app. */
  immersive = false,
  /** Hide the shared booster dock (game provides its own tools). */
  hideBoosters = false
}) {
  const saved = loadState(gameId, { level: 1 });
  const policy = createAdPolicy(gameId);
  let level = Math.min(maxLevel, Math.max(1, saved.level || 1));
  let boosterTimer = null;
  let secondOfferArmed = false;

  const ui = createGameFrame(root, { title, stats, controls });
  if (immersive) root.classList.add('theme-immersive');
  if (hideBoosters || immersive) root.classList.add('theme-compact-chrome');
  const paintWallet = renderWalletChip(ui.hud.parentElement || ui.hud);
  paintWallet();

  /* Booster dock sits under the board like a real casual app. */
  const toolbar = makeElement('div', {
    class: `cozy-item-bar cozy-booster-dock${hideBoosters || immersive ? ' is-hidden' : ''}`,
    'aria-label': 'Comfort items',
    hidden: hideBoosters || immersive ? true : undefined
  });
  ui.boardShell.after(toolbar);

  const ITEM_META = {
    hint: { icon: '💡', name: 'Hint' },
    undo: { icon: '↩️', name: 'Undo' },
    shuffle: { icon: '🔄', name: 'Shuffle' },
    hammer: { icon: '🔨', name: 'Hammer' },
    freeze: { icon: '❄️', name: 'Freeze' },
    continue: { icon: '💖', name: 'Continue' }
  };

  function refreshItems(handlers = {}) {
    toolbar.innerHTML = '';
    for (const id of ['hint', 'undo', 'shuffle', 'hammer', 'freeze', 'continue']) {
      const count = itemCount(id);
      const meta = ITEM_META[id];
      const btn = makeElement('button', {
        type: 'button',
        class: `cozy-item-btn cozy-booster${count > 0 && handlers[id] ? '' : ' is-empty'}`,
        disabled: count <= 0 || !handlers[id],
        'aria-label': `${meta.name} ×${count}`,
        title: meta.name,
        onClick: () => {
          if (!handlers[id]) return;
          if (!useItem(id)) return;
          playTone('tap');
          handlers[id]();
          refreshItems(handlers);
          paintWallet();
        }
      }, [
        makeElement('span', { class: 'cozy-booster-icon', text: meta.icon }),
        makeElement('em', { class: 'cozy-booster-badge', text: String(Math.max(0, count)) })
      ]);
      toolbar.append(btn);
    }
  }

  function persistLevel(next) {
    level = next;
    saveState(gameId, { level });
  }

  function armBoosterOffers(handlers) {
    clearTimeout(boosterTimer);
    secondOfferArmed = false;
    policy.enterLevel(level);
    // First mid-level offer after a short cozy delay on harder stages, or after clear for low levels via settlement.
    if (level > 10) {
      boosterTimer = setTimeout(() => {
        if (!policy.canOffer()) return;
        openBoosterOfferModal({
          level,
          policy,
          onAccept: () => {
            speakPraise('A gift for the road.');
            refreshItems(handlers);
            paintWallet();
            // Second offer 60s later
            secondOfferArmed = true;
            boosterTimer = setTimeout(() => {
              if (!policy.canOffer()) return;
              openBoosterOfferModal({
                level,
                policy,
                onAccept: () => {
                  refreshItems(handlers);
                  paintWallet();
                }
              });
            }, 60_000);
          }
        });
      }, 45_000);
    }
  }

  async function completeLevel({ baseCoins = 50, handlers } = {}) {
    clearTimeout(boosterTimer);
    paintWallet();
    await new Promise((resolve) => {
      openLevelRewardModal({
        level,
        policy,
        onDone: async () => {
          // Extra settlement double opportunity if policy still allows (esp. levels ≤10 used chest not double)
          if (policy.canOffer()) {
            await openSettleDoubleModal({
              baseCoins,
              level,
              policy,
              onDone: () => {
                paintWallet();
                resolve();
              }
            });
          } else {
            resolve();
          }
        }
      });
    });
    const next = Math.min(maxLevel, level + 1);
    persistLevel(next);
    paintWallet();
    return next;
  }

  function statusPraise(text) {
    ui.setStatus(text);
    speakPraise(text);
  }

  return {
    ui,
    policy,
    get level() { return level; },
    setLevel: persistLevel,
    paintWallet,
    refreshItems,
    armBoosterOffers,
    completeLevel,
    statusPraise,
    getWallet,
    maxLevel
  };
}
