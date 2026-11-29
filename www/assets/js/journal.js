/* Navigation and guide search enhance the complete server-rendered journal. */
const menu = document.getElementById('menu-toggle');
const navigation = document.getElementById('main-nav');
if (menu && navigation) {
  document.documentElement.classList.add('menu-ready');
  const closeMenu = () => {
    menu.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
  };
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    navigation.classList.toggle('is-open', open);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menu.focus();
    }
  });
  navigation.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
  });
}

const hero = document.querySelector('[data-hero]');
if (hero && hero.querySelector('[data-hero-slide]')) {
  const slides = [...hero.querySelectorAll('[data-hero-slide]')];
  // Warm the remaining scenes so the first manual change has artwork ready.
  for (const image of hero.querySelectorAll('[data-hero-slide][hidden] img')) {
    image.fetchPriority = 'low';
    image.loading = 'eager';
  }
  const dots = [...hero.querySelectorAll('button[data-hero-index]')];
  const stepButtons = [...hero.querySelectorAll('button[data-hero-step]')];
  const pause = hero.querySelector('button[data-hero-pause]');
  const status = hero.querySelector('[data-hero-status]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = Math.max(0, slides.findIndex(slide => !slide.hidden));
  let pausedByUser = reducedMotion.matches;
  let hovered = window.matchMedia('(hover: hover)').matches && hero.matches(':hover');
  let timer;

  function showSlide(index, announce = false) {
    if (!Number.isInteger(index)) return;
    current = ((index % slides.length) + slides.length) % slides.length;
    for (const [i, slide] of slides.entries()) {
      slide.hidden = i !== current;
      slide.classList.toggle('is-active', i === current);
    }
    for (const dot of dots) {
      dot.setAttribute('aria-pressed', String(Number(dot.dataset.heroIndex) === current));
    }
    if (status && announce) status.textContent = `Slide ${current + 1} of ${slides.length}.`;
  }

  function scheduleRotation() {
    window.clearTimeout(timer);
    if (pause) {
      pause.setAttribute('aria-pressed', String(pausedByUser));
      const label = pausedByUser ? 'Resume rotation' : 'Pause rotation';
      pause.textContent = label;
      pause.setAttribute('aria-label', label);
    }
    if (slides.length < 2 || pausedByUser || hovered || document.hidden || hero.contains(document.activeElement)) return;
    timer = window.setTimeout(() => {
      showSlide(current + 1);
      scheduleRotation();
    }, 7000);
  }

  function navigateTo(index) {
    showSlide(index, true);
    scheduleRotation();
  }

  for (const control of hero.querySelectorAll('[data-hero-controls], button[data-hero-index], button[data-hero-step], button[data-hero-pause]')) {
    control.hidden = slides.length < 2;
  }
  for (const dot of dots) {
    dot.addEventListener('click', () => navigateTo(Number(dot.dataset.heroIndex)));
  }
  for (const button of stepButtons) {
    button.addEventListener('click', () => navigateTo(current + Number(button.dataset.heroStep)));
  }
  if (pause) {
    pause.addEventListener('click', () => {
      pausedByUser = !pausedByUser;
      scheduleRotation();
    });
  }
  hero.addEventListener('keydown', event => {
    if (!event.target.closest('button[data-hero-index], button[data-hero-step], button[data-hero-pause]')) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    navigateTo(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
  hero.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch') return;
    hovered = true;
    scheduleRotation();
  });
  hero.addEventListener('pointerleave', () => {
    hovered = false;
    scheduleRotation();
  });
  hero.addEventListener('focusin', scheduleRotation);
  hero.addEventListener('focusout', () => queueMicrotask(scheduleRotation));
  document.addEventListener('visibilitychange', scheduleRotation);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) pausedByUser = true;
    scheduleRotation();
  });
  showSlide(current);
  scheduleRotation();
}

const search = document.getElementById('find');
if (search) {
  const query = document.getElementById('guide-query');
  const results = [...document.querySelectorAll('#guide-results .story')];
  const status = document.getElementById('search-status');
  const empty = document.getElementById('search-empty');
  const filter = () => {
    const terms = query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let count = 0;
    for (const card of results) {
      card.hidden = !terms.every(term => card.dataset.search.includes(term));
      if (!card.hidden) count++;
    }
    status.textContent = terms.length ? `${count} ${count === 1 ? 'guide' : 'guides'} found` : `${count} guides to explore`;
    empty.hidden = count !== 0;
  };
  query.value = new URL(location.href).searchParams.get('q') || '';
  filter();
  query.addEventListener('input', filter);
  search.addEventListener('submit', event => {
    event.preventDefault();
    const url = new URL(location.href);
    if (query.value.trim()) url.searchParams.set('q', query.value.trim());
    else url.searchParams.delete('q');
    url.hash = 'find';
    history.replaceState(null, '', url);
    filter();
  });
  document.getElementById('clear-search').addEventListener('click', () => {
    query.value = '';
    const url = new URL(location.href);
    url.searchParams.delete('q');
    history.replaceState(null, '', url);
    filter();
    query.focus();
  });
}

const progress = document.getElementById('reading-progress');
if (progress) {
  const article = document.querySelector('.article-shell');
  const updateProgress = () => {
    const bounds = article.getBoundingClientRect();
    const distance = Math.max(1, bounds.height - window.innerHeight);
    const fraction = Math.min(1, Math.max(0, -bounds.top / distance));
    progress.style.transform = `scaleX(${fraction})`;
  };
  document.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();
}

const copy = document.querySelector('.copy-link');
if (copy) {
  if (!navigator.clipboard?.writeText) copy.hidden = true;
  copy.addEventListener('click', async () => {
    const status = document.querySelector('.copy-status');
    try {
      await navigator.clipboard.writeText(document.querySelector('link[rel="canonical"]').href);
      status.textContent = 'Link copied';
    } catch {
      status.textContent = 'Copy the address from your browser';
    }
  });
}

const gameFilterRow = document.querySelector('.game-filter-pills');
if (gameFilterRow) {
  const buttons = [...gameFilterRow.querySelectorAll('[data-game-filter]')];
  const cards = [...document.querySelectorAll('#game-catalog .game-card')];
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const selected = button.dataset.gameFilter;
      for (const b of buttons) {
        const active = b === button;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      }
      for (const card of cards) {
        card.hidden = selected !== 'all' && card.dataset.category !== selected;
      }
    });
  }
}
