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
  const actions = [...hero.querySelectorAll('[data-hero-cta]')];
  const dots = [...hero.querySelectorAll('button[data-hero-index]')];
  const controls = hero.querySelector('[data-hero-controls]');
  let current = 0;
  function showSlide(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide,i) => {
      slide.hidden = actions[i].hidden = i !== current;
      dots[i].setAttribute('aria-pressed', String(i === current));
    });
    hero.querySelector('[data-hero-status]').textContent =
      `${slides[current].getAttribute('aria-label')}, ${current + 1} of ${slides.length}`;
  }
  controls.hidden = slides.length < 2;
  controls.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const {heroStep,heroIndex} = button.dataset;
    showSlide(heroStep ? current + Number(heroStep) : Number(heroIndex));
  });
  controls.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    showSlide(current + (event.key === 'ArrowRight' ? 1 : -1));
    dots[current].focus();
  });
}

// Home uses the same game names, genres, categories and aliases as the catalogue.
// Keep the native games form as a fallback and only build suggestions on input.
const homeSearch = document.querySelector('.home-search');
if (homeSearch) {
  const query = homeSearch.querySelector('input');
  const panel = homeSearch.querySelector('.home-suggestions');
  const list = document.getElementById('site-results');
  const summary = document.getElementById('site-summary');
  const status = document.getElementById('site-status');
  const normalize = value => value.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const resultsUrl = (page, raw) => '/' + page + '.html?' + new URLSearchParams({q:raw});
  let catalogue, selected = -1;

  function matches(raw) {
    catalogue ??= JSON.parse(document.getElementById('site-index').textContent);
    const term = normalize(raw);
    const words = term.split(' ');
    const match = fields => {
      const terms = normalize(fields.join(' '));
      return term && words.every(word => terms.includes(word));
    };
    const rank = ([,name,genre]) => normalize(name) === term ? 0 :
      normalize(name).startsWith(term) ? 1 : normalize(genre).startsWith(term) ? 2 : 3;
    const games = catalogue.games.filter(([, ...tags]) => match(tags)).sort((a,b) => rank(a)-rank(b));
    const guides = catalogue.guides.filter(([url, ...tags]) => match([...tags,url.slice('/guides/'.length,-5)]));
    return {games, guides};
  }

  function close() {
    panel.hidden = true;
    query.setAttribute('aria-expanded','false');
    query.removeAttribute('aria-activedescendant');
    status.textContent = '';
    selected = -1;
  }

  // On phones the keyboard may cover part of a sticky header's dropdown
  // without changing the layout viewport or the CSS viewport units.
  const viewport = window.visualViewport;
  function fitSuggestions() {
    if (panel.hidden || !viewport) return;
    const space = viewport.offsetTop + viewport.height - panel.getBoundingClientRect().top;
    panel.style.maxHeight = Math.max(72, Math.min(455, space - 12)) + 'px';
  }
  viewport?.addEventListener('resize', fitSuggestions);
  viewport?.addEventListener('scroll', fitSuggestions);

  function option(href, title, kind) {
    const link = document.createElement('a');
    link.href = href;
    link.tabIndex = -1;
    link.id = 'suggestion-' + list.childElementCount;
    link.setAttribute('role','option');
    link.setAttribute('aria-selected','false');
    const name = document.createElement('span');
    name.textContent = title;
    link.append(name);
    if (kind === 'Play') {
      const cover = document.querySelector('.spotlight[href="' + href + '"] img');
      if (cover) {
        const thumbnail = new Image(48,36);
        thumbnail.alt = '';
        thumbnail.src = cover.currentSrc || cover.src;
        link.prepend(thumbnail);
      }
    }
    if (kind) {
      const badge = document.createElement('small');
      badge.textContent = kind;
      link.append(badge);
    } else {
      link.className = 'search-more';
    }
    list.append(link);
  }

  function suggest() {
    const raw = query.value.trim();
    close();
    if (!raw) return;
    const {games, guides} = matches(raw);
    const count = (rows, noun) => rows.length + ' ' + noun + (rows.length === 1 ? '' : 's');
    const found = games.length || guides.length;
    const message = found ? count(games,'game') + ' · ' + count(guides,'guide') :
      'No matches. Try a game title, genre or topic.';
    summary.textContent = status.textContent = message;
    list.replaceChildren();
    for (const [url, name] of games.slice(0,4)) option(url, name, 'Play');
    for (const [url, title] of guides.slice(0,2)) option(url, title, 'Guide');
    if (games.length > 4 || !found) {
      option(found ? resultsUrl('games',raw) : '/games.html', found ? 'See all matching games' : 'Browse all games');
    }
    option(guides.length ? resultsUrl('guides',raw) + '#find' : '/guides.html', guides.length ? 'Search all guides' : 'Browse all guides');
    panel.hidden = false;
    panel.scrollTop = 0;
    fitSuggestions();
    query.setAttribute('aria-expanded','true');
  }

  query.addEventListener('input', suggest);
  query.addEventListener('focus', suggest);
  query.addEventListener('click', () => { if (panel.hidden) suggest(); });
  query.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Escape' && !panel.hidden) {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    if (panel.hidden) suggest();
    if (panel.hidden) return;
    event.preventDefault();
    const size = list.childElementCount;
    list.children[selected]?.setAttribute('aria-selected','false');
    selected = event.key === 'ArrowDown' ? (selected + 1) % size : (selected <= 0 ? size - 1 : selected - 1);
    const current = list.children[selected];
    current.setAttribute('aria-selected','true');
    query.setAttribute('aria-activedescendant', current.id);
    current.scrollIntoView({block:'nearest',behavior:'instant'});
  });
  homeSearch.addEventListener('submit', event => {
    const raw = query.value.trim();
    if (!raw) return;
    const {games, guides} = matches(raw);
    const choice = list.children[selected];
    // Leave broad game queries to the filterable games page. A full game
    // title, or a selected row, opens the destination directly.
    const exact = games.find(([,name]) => normalize(name) === normalize(raw));
    if (choice || exact || (!games.length && guides.length)) {
      event.preventDefault();
      location.assign(choice?.href || exact?.[0] || (guides.length === 1 ? guides[0][0] : resultsUrl('guides',raw) + '#find'));
    }
  });
  const dismiss = event => { if (!homeSearch.contains(event.target)) close(); };
  document.addEventListener('pointerdown', dismiss);
  document.addEventListener('focusin', dismiss);
  window.addEventListener('pagehide', close);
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

// Manual playback keeps the guide readable with reduced motion or without video support.
for (const demo of document.querySelectorAll('.cut-demo')) {
  const video = demo.querySelector('video');
  const toggle = demo.querySelector('.demo-toggle');
  if (!video.canPlayType('video/mp4')) continue;
  toggle.hidden = false;
  const reflect = () => {
    const playing = !video.paused && !video.ended;
    toggle.classList.toggle('playing', playing);
    toggle.textContent = playing ? 'Pause' : video.ended ? 'Replay' : video.currentTime ? 'Resume' : 'Watch the cuts';
  };
  video.addEventListener('playing', () => { video.hidden = false; reflect(); });
  video.addEventListener('pause', reflect);
  video.addEventListener('ended', reflect);
  demo.addEventListener('click', async () => {
    if (toggle.hidden) return;
    if (!video.paused) { video.pause(); return; }
    try {
      await video.play();
    } catch (error) {
      if (error.name === 'AbortError') return;
      video.hidden = true;
      toggle.hidden = true;
    }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); });
}
