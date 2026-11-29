/* Shared helpers for self-hosted Zupilo puzzle games: safe localStorage, accessible focus, and controls. */

export function loadState(key, fallback) {
  try {
    const raw = localStorage.getItem(`zupilo:${key}:v1`);
    return raw ? { ...fallback, ...JSON.parse(raw) } : structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
}

export function saveState(key, data) {
  try {
    localStorage.setItem(`zupilo:${key}:v1`, JSON.stringify(data));
  } catch {
    /* Private browsing or storage quota full — keep game playable in memory. */
  }
}

export function prefersReducedMotion() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function wait(ms) {
  if (prefersReducedMotion()) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function shuffleInPlace(list, rand = Math.random) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export function makeElement(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'dataset') Object.assign(node.dataset, v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else node.setAttribute(k, v === true ? '' : String(v));
  }
  for (const child of Array.isArray(children) ? children : [children]) {
    if (child !== undefined && child !== null) node.append(child);
  }
  return node;
}

export function createGameFrame(root, { title, controls = [], stats = [] }) {
  root.innerHTML = '';
  root.classList.add('game-root-live');
  const hud = makeElement('div', { class: 'game-hud' });
  const statEls = {};
  for (const stat of stats) {
    const valueEl = makeElement('strong', { text: stat.value ?? '0' });
    statEls[stat.id] = valueEl;
    hud.append(makeElement('div', { class: 'game-stat' }, [
      makeElement('span', { text: stat.label }),
      valueEl
    ]));
  }

  const actions = makeElement('div', { class: 'game-actions' });
  const actionEls = {};
  for (const control of controls) {
    const btn = makeElement('button', {
      type: 'button',
      class: `game-btn${control.primary ? ' game-btn-primary' : ''}`,
      text: control.label,
      'aria-label': control.ariaLabel || control.label
    });
    if (control.onClick) btn.addEventListener('click', control.onClick);
    actionEls[control.id] = btn;
    actions.append(btn);
  }

  const board = makeElement('div', {
    class: 'game-board-surface',
    tabindex: '0',
    role: 'region',
    'aria-label': `${title} game board`,
    dataset: { gameBoard: 'true' }
  });

  const status = makeElement('p', {
    class: 'game-status',
    role: 'status',
    'aria-live': 'polite',
    text: 'Ready to play.'
  });

  const banner = makeElement('div', { class: 'game-banner', hidden: true });
  const footerControls = makeElement('div', { class: 'game-subcontrols' });

  root.append(hud, actions, banner, board, footerControls, status);

  return {
    hud,
    stats: statEls,
    actions: actionEls,
    banner,
    board,
    footerControls,
    status,
    setStat(id, value) {
      if (!statEls[id]) return;
      const next = String(value);
      if (statEls[id].textContent !== next) {
        statEls[id].textContent = next;
        statEls[id].classList.remove('is-tick');
        void statEls[id].offsetWidth;
        statEls[id].classList.add('is-tick');
      }
    },
    setStatus(text, tone = '') {
      status.textContent = text;
      status.dataset.tone = tone || '';
      status.classList.remove('is-flash');
      void status.offsetWidth;
      status.classList.add('is-flash');
    },
    showBanner(htmlOrText, buttons = []) {
      banner.innerHTML = '';
      banner.classList.add('is-celebrate');
      banner.append(makeElement('p', { text: htmlOrText }));
      if (buttons.length) {
        const row = makeElement('div', { class: 'game-banner-actions' });
        for (const b of buttons) {
          const btn = makeElement('button', { type: 'button', class: 'game-btn game-btn-primary', text: b.label });
          btn.addEventListener('click', b.onClick);
          row.append(btn);
        }
        banner.append(row);
      }
      banner.hidden = false;
    },
    hideBanner() {
      banner.hidden = true;
      banner.classList.remove('is-celebrate');
      banner.innerHTML = '';
    }
  };
}

export function bindBoardKeys(board, handler) {
  board.addEventListener('keydown', (event) => {
    const handled = handler(event);
    if (handled) event.preventDefault();
  });
}
