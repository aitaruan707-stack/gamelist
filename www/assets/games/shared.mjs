/* Shared Zupilo game runtime: storage, frame, juice (SFX / particles / float text). */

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
  } catch { /* private mode / quota */ }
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
    else if (k === 'html') node.innerHTML = v;
    else if (k === 'dataset') Object.assign(node.dataset, v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else node.setAttribute(k, v === true ? '' : String(v));
  }
  for (const child of Array.isArray(children) ? children : [children]) {
    if (child !== undefined && child !== null) node.append(child);
  }
  return node;
}

/* ---------- Soft procedural audio (no asset files) ---------- */
const audioPrefs = loadState('audio', { muted: false });
let audioCtx = null;

function ensureAudio() {
  if (audioPrefs.muted) return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

export function isMuted() {
  return !!audioPrefs.muted;
}

export function setMuted(muted) {
  audioPrefs.muted = !!muted;
  saveState('audio', audioPrefs);
}

/** Soft UI tones — tap / pour / match / win / bad / drop */
export function playTone(kind = 'tap') {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const profiles = {
    tap: { type: 'triangle', f0: 520, f1: 440, dur: 0.06, g: 0.035 },
    pour: { type: 'sine', f0: 360, f1: 520, dur: 0.12, g: 0.04 },
    match: { type: 'triangle', f0: 660, f1: 880, dur: 0.1, g: 0.045 },
    clear: { type: 'square', f0: 240, f1: 480, dur: 0.14, g: 0.03 },
    drop: { type: 'sine', f0: 180, f1: 90, dur: 0.08, g: 0.04 },
    bad: { type: 'sawtooth', f0: 180, f1: 120, dur: 0.09, g: 0.025 },
    win: { type: 'triangle', f0: 523, f1: 784, dur: 0.28, g: 0.05 },
    star: { type: 'sine', f0: 880, f1: 1320, dur: 0.16, g: 0.04 }
  };
  const p = profiles[kind] || profiles.tap;
  osc.type = p.type;
  osc.frequency.setValueAtTime(p.f0, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, p.f1), now + p.dur);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(p.g, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + p.dur + 0.02);
}

export function starRating(moves, parMoves) {
  if (!parMoves || moves <= parMoves) return 3;
  if (moves <= parMoves * 1.35) return 2;
  return 1;
}

export function createGameFrame(root, { title, controls = [], stats = [] }) {
  root.innerHTML = '';
  root.classList.add('game-root-live');

  const stageChrome = makeElement('div', { class: 'game-chrome' });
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
    if (control.onClick) btn.addEventListener('click', () => {
      playTone('tap');
      control.onClick();
    });
    actionEls[control.id] = btn;
    actions.append(btn);
  }

  const muteBtn = makeElement('button', {
    type: 'button',
    class: 'game-btn game-btn-mute',
    text: audioPrefs.muted ? 'Sound off' : 'Sound on',
    'aria-pressed': String(audioPrefs.muted),
    'aria-label': 'Toggle game sound'
  });
  muteBtn.addEventListener('click', () => {
    setMuted(!audioPrefs.muted);
    muteBtn.textContent = audioPrefs.muted ? 'Sound off' : 'Sound on';
    muteBtn.setAttribute('aria-pressed', String(audioPrefs.muted));
    if (!audioPrefs.muted) playTone('tap');
  });
  actions.append(muteBtn);

  const boardShell = makeElement('div', { class: 'game-board-shell' });
  const fxLayer = makeElement('div', { class: 'game-fx', 'aria-hidden': 'true' });
  const board = makeElement('div', {
    class: 'game-board-surface',
    tabindex: '0',
    role: 'region',
    'aria-label': `${title} game board`,
    dataset: { gameBoard: 'true' }
  });
  boardShell.append(board, fxLayer);

  const status = makeElement('p', {
    class: 'game-status',
    role: 'status',
    'aria-live': 'polite',
    text: 'Ready to play.'
  });

  const banner = makeElement('div', { class: 'game-banner', hidden: true });
  const footerControls = makeElement('div', { class: 'game-subcontrols' });

  stageChrome.append(hud, actions, banner, boardShell, footerControls, status);

  /* Real-phone presentation: portrait handset frame around every cozy board. */
  const phoneScale = makeElement('div', { class: 'phone-scale-wrap' });
  const phone = makeElement('div', {
    class: 'phone-device',
    role: 'presentation'
  });
  const phoneBezel = makeElement('div', { class: 'phone-bezel' });
  const phoneScreen = makeElement('div', { class: 'phone-screen' });
  const phoneNotch = makeElement('div', { class: 'phone-notch', 'aria-hidden': 'true' }, [
    makeElement('span', { class: 'phone-speaker' }),
    makeElement('span', { class: 'phone-camera' })
  ]);
  const phoneHome = makeElement('div', { class: 'phone-home', 'aria-hidden': 'true' });
  const phoneSideBtn = makeElement('span', { class: 'phone-btn phone-btn-power', 'aria-hidden': 'true' });
  const phoneVolUp = makeElement('span', { class: 'phone-btn phone-btn-vol-up', 'aria-hidden': 'true' });
  const phoneVolDown = makeElement('span', { class: 'phone-btn phone-btn-vol-down', 'aria-hidden': 'true' });
  phoneScreen.append(phoneNotch, stageChrome, phoneHome);
  phoneBezel.append(phoneScreen);
  phone.append(phoneBezel, phoneSideBtn, phoneVolUp, phoneVolDown);
  phoneScale.append(phone);
  root.append(phoneScale);
  root.classList.add('has-phone-frame');

  /* Keep the whole handset (and in-game UI) visible inside the viewport. */
  const isCompactTheme = () => root.classList.contains('theme-sudoku-app')
    || root.classList.contains('theme-sand-boxes')
    || root.classList.contains('theme-immersive');
  if (isCompactTheme()) root.classList.add('theme-compact-chrome');

  const fitPhoneToViewport = () => {
    phone.style.transform = '';
    phoneScale.style.height = '';
    phoneScale.style.width = '';
    const stage = root.closest('.game-stage-phone') || root;
    const stageRect = stage.getBoundingClientRect();
    const bottomPad = isCompactTheme() ? 12 : 20;
    const availH = Math.max(240, window.innerHeight - stageRect.top - bottomPad);
    const natural = phone.getBoundingClientRect();
    if (!natural.height) return;
    const scale = Math.min(1, availH / natural.height, stageRect.width / Math.max(natural.width, 1));
    if (scale < 0.999) {
      const originX = window.matchMedia('(max-width: 680px)').matches ? 'top center' : 'top right';
      phone.style.transformOrigin = originX;
      phone.style.transform = `scale(${scale})`;
      phoneScale.style.height = `${Math.ceil(natural.height * scale)}px`;
      phoneScale.style.width = `${Math.ceil(natural.width * scale)}px`;
      if (!window.matchMedia('(max-width: 680px)').matches) {
        phoneScale.style.marginLeft = 'auto';
      } else {
        phoneScale.style.marginInline = 'auto';
      }
    }
  };
  requestAnimationFrame(() => {
    fitPhoneToViewport();
    requestAnimationFrame(fitPhoneToViewport);
  });
  window.addEventListener('resize', fitPhoneToViewport, { passive: true });
  if (typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver(() => fitPhoneToViewport());
    ro.observe(phone);
    ro.observe(stageChrome);
  }

  function burst(x, y, color = '#c4b5fd', count = 14) {
    if (prefersReducedMotion()) return;
    const rect = boardShell.getBoundingClientRect();
    const originX = x ?? rect.width / 2;
    const originY = y ?? rect.height / 2;
    for (let i = 0; i < count; i++) {
      const p = makeElement('span', { class: 'game-particle' });
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const dist = 36 + Math.random() * 54;
      p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      p.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      p.style.left = `${originX}px`;
      p.style.top = `${originY}px`;
      p.style.background = color;
      fxLayer.append(p);
      setTimeout(() => p.remove(), 650);
    }
  }

  function floatText(text, tone = 'good') {
    if (prefersReducedMotion()) return;
    const el = makeElement('div', { class: `game-float game-float-${tone}`, text });
    fxLayer.append(el);
    setTimeout(() => el.remove(), 900);
  }

  function shake(strength = 1) {
    if (prefersReducedMotion()) return;
    boardShell.classList.remove('is-shake');
    boardShell.style.setProperty('--shake', String(strength));
    void boardShell.offsetWidth;
    boardShell.classList.add('is-shake');
    setTimeout(() => boardShell.classList.remove('is-shake'), 320);
  }

  function pulseBoard() {
    board.classList.remove('is-win-pulse');
    void board.offsetWidth;
    board.classList.add('is-win-pulse');
  }

  return {
    hud,
    stats: statEls,
    actions: actionEls,
    banner,
    board,
    boardShell,
    fxLayer,
    footerControls,
    status,
    muteBtn,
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
    showBanner(htmlOrText, buttons = [], { stars = 0, celebrate = false } = {}) {
      const isWin = celebrate || stars > 0;
      banner.innerHTML = '';
      banner.classList.toggle('is-celebrate', isWin);
      if (stars > 0) {
        const row = makeElement('div', { class: 'game-stars', 'aria-label': `${stars} of 3 stars` });
        for (let i = 1; i <= 3; i++) {
          row.append(makeElement('span', { class: `game-star${i <= stars ? ' is-on' : ''}`, text: '★' }));
        }
        banner.append(row);
      }
      banner.append(makeElement('p', { text: htmlOrText }));
      if (buttons.length) {
        const row = makeElement('div', { class: 'game-banner-actions' });
        for (const b of buttons) {
          const btn = makeElement('button', { type: 'button', class: 'game-btn game-btn-primary', text: b.label });
          btn.addEventListener('click', () => {
            playTone('tap');
            b.onClick();
          });
          row.append(btn);
        }
        banner.append(row);
      }
      banner.hidden = false;
      if (isWin) {
        playTone('win');
        pulseBoard();
        burst();
        if (stars) playTone('star');
      }
    },
    hideBanner() {
      banner.hidden = true;
      banner.classList.remove('is-celebrate');
      banner.innerHTML = '';
    },
    burst,
    floatText,
    shake,
    pulseBoard,
    celebrateWin(message, buttons, stars = 3) {
      this.showBanner(message, buttons, { stars, celebrate: true });
      floatText(stars === 3 ? 'Perfect!' : stars === 2 ? 'Great!' : 'Clear!', 'win');
    }
  };
}

export function bindBoardKeys(board, handler) {
  board.addEventListener('keydown', (event) => {
    const handled = handler(event);
    if (handled) event.preventDefault();
  });
}
