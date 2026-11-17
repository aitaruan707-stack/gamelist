import { escapeHtml as esc, icon, gameUrl, coverUrl, gameCard } from './site-navigation.mjs';

const spotlight = (game, style, eyebrow, title, description, primary = false) => `<a class="spotlight ${style}" href="${gameUrl(game)}" aria-label="Play ${esc(game.title)}">
  <div class="spotlight-copy"><span class="spotlight-label">${eyebrow}</span><h2>${title}</h2><p>${description}</p><span class="spotlight-play">${primary ? 'Let’s play' : 'Play now'} ${icon('arrow')}</span></div>
  <img class="spotlight-art" src="${coverUrl(game)}" alt="${esc(game.title)} artwork" width="512" height="512" ${primary ? 'fetchpriority="high"' : 'loading="eager"'} decoding="async">
${primary ? '<span class="spotlight-caption">LihuaDoku · Cat logic puzzle</span>' : ''}
</a>`;

export const homeContent = ({ site, games, categories, articles, faq }) => {
  const find = (slug) => games.find(g => g.slug === slug);
  return `<main class="container home-main" id="main-content" tabindex="-1">
  <section class="welcome" aria-labelledby="welcome-title"><div><span class="eyebrow-text">FREE ONLINE GAMES. INSTANT GOOD TIMES.</span><h1 id="welcome-title">A little break.<span> A lot of play.</span></h1><p>Find something fun. Get a little lost. Play your way.</p></div><a class="welcome-link" href="#all">Explore all ${games.length} games ${icon('arrow')}</a></section>
  <section class="spotlight-grid" aria-label="Featured games" id="featured">
    ${spotlight(find('lihuadoku'), 'spotlight-main', 'THE COZY PICK', 'Purr. Play.<br>Repeat.', 'A clever little cat puzzle for your next “just one more” moment.', true)}
    <div class="spotlight-stack">${spotlight(find('mahjongvalley'), 'spotlight-mint', 'CLEAR YOUR MIND', 'Match tiles.<br>Find your zen.', 'Mahjong Valley')}${spotlight(find('acestrike'), 'spotlight-peach', 'TURN IT UP', 'Ready for<br>takeoff?', 'Ace Strike')}</div>
  </section>
  <div class="play-perks" aria-label="Play without the fuss"><span>${icon('bolt')}Instant browser play</span><span>${icon('game')}No downloads needed</span><span>${icon('heart')}Free. Every single game.</span><span class="perks-device">Made for mobile & desktop ${icon('arrow')}</span></div>
  <section class="block library-shelf" id="recent" aria-labelledby="recent-heading"><div class="section-head"><div><span class="eyebrow-text">PICK UP WHERE YOU LEFT OFF</span><h2 id="recent-heading">Your next round awaits</h2></div><a class="more" href="#all">Find a game ${icon('arrow')}</a></div><div class="grid" id="continue-grid"></div><div class="empty-block show" id="continue-empty">${icon('clock')}<div><b>A fresh start, every time.</b><p>Play a game and it’ll be waiting here when you come back.</p></div><a href="#all">Let’s find one ${icon('arrow')}</a></div></section>
  <section class="block" aria-labelledby="start-heading">
    <div class="section-head"><div><span class="eyebrow-text">A QUICK START</span><h2 id="start-heading">Pick a puzzle by its first move</h2></div><a class="more" href="/guides.html">All playing guides ${icon('arrow')}</a></div>
    <div class="home-editorial">
      <a href="${gameUrl(find('lihuadoku'))}#game-controls"><h3>Place a cat in a one-cell region</h3><p>In LihuaDoku, that region has only one possible home. Use it to rule out the neighboring cells before guessing.</p></a>
      <a href="${gameUrl(find('mahjongvalley'))}#game-controls"><h3>Start with two tiles that touch</h3><p>Mahjong Valley uses a flat board. Clear an adjacent pair and look down the row or column it opens.</p></a>
      <a href="${gameUrl(find('nutssnake'))}#game-controls"><h3>Plan where to turn before the edge</h3><p>Nuts Snake gives you one route to a single nut. The first board teaches you to drop into a dip and climb out.</p></a>
    </div>
  </section>
  <section class="block catalog-section" id="all" aria-labelledby="all-heading">
    <div class="section-head"><div><span class="eyebrow-text">PICK A GAME. MAKE YOUR DAY.</span><h2 id="all-heading">Find your next favorite<span class="section-count">${games.length}</span></h2></div><span class="catalog-count" role="status" aria-live="polite" id="catalog-count">${games.length} games to explore</span></div>
    <div class="catalog-toolbar"><div class="chips" data-filter role="group" aria-label="Filter games by category"><button class="active" type="button" data-cat="all" aria-pressed="true">${icon('grid')}All games</button>${categories.map(c => `<button type="button" data-cat="${c.slug}" aria-pressed="false">${icon(c.slug === 'action' ? 'bolt' : c.slug === 'arcade' ? 'game' : 'puzzle')}${esc(c.name)}</button>`).join('')}</div><label class="sort-control">Sort by <select id="game-sort" aria-label="Sort games"><option value="picks">Our picks</option><option value="az">Name: A–Z</option><option value="newest">Newest first</option></select></label></div>
    <div class="grid" id="all-grid">${games.map(g => gameCard(g)).join('')}</div>
  </section>
  <section class="block" id="categories" aria-labelledby="categories-heading"><div class="section-head"><div><span class="eyebrow-text">THERE’S A GAME FOR THAT</span><h2 id="categories-heading">What’s your play mood?</h2></div><a class="more" href="/tags.html">All game tags ${icon('arrow')}</a></div><div class="cat-grid">${categories.map(c => {
    const descriptions = { puzzle: 'A little brain stretch. A big aha moment.', action: 'Quick reflexes. Full-on fun.', arcade: 'One more round? Always.' };
    const slugs = { puzzle: 'puzzlewatersort', action: 'tankera', arcade: 'shiftdashreac' };
    return `<a class="cat-tile g-${c.slug}" href="/c/${c.slug}.html"><div><span class="cc">${games.filter(g => g.category.toLowerCase() === c.slug).length} free games</span><h3 class="cn">${esc(c.name)}</h3><p>${descriptions[c.slug]}</p><span class="category-arrow">Explore ${icon('arrow')}</span></div><img src="${coverUrl(find(slugs[c.slug]))}" alt="" width="144" height="144" loading="lazy"></a>`;
  }).join('')}</div></section>
  <section class="block library-shelf" id="favorites" aria-labelledby="favorites-heading"><div class="section-head"><div><span class="eyebrow-text">THE ONES YOU KEEP COMING BACK TO</span><h2 id="favorites-heading">Made for your favorites</h2></div><span class="local-note">Saved on this device</span></div><div class="grid" id="fav-grid"></div><div class="empty-block show" id="fav-empty">${icon('heart')}<div><b>Good games are worth keeping.</b><p>Tap the heart on a game to save your own little collection.</p></div><a href="#all">Find a favorite ${icon('arrow')}</a></div></section>
  <section class="block" id="guides" aria-labelledby="guides-heading"><div class="section-head"><div><span class="eyebrow-text">A LITTLE KNOW-HOW GOES A LONG WAY</span><h2 id="guides-heading">Less stuck. More fun.</h2></div><a class="more" href="/guides.html">All guides ${icon('arrow')}</a></div><div class="guides-grid">${articles.slice(0, 3).map((a, i) => `<a href="/guides/${a.slug}.html"><div class="guide-art guide-art-${i}">${icon(i === 0 ? 'puzzle' : i === 1 ? 'grid' : 'book')}<span>${i === 0 ? 'SORT IT OUT' : i === 1 ? 'MAKE YOUR MOVE' : 'PLAY WITH CONFIDENCE'}</span></div><div class="guide-copy"><em>${esc(a.kicker)} · ${a.minutes} min read</em><h3>${esc(a.title)}</h3><span>Read the guide ${icon('arrow')}</span></div></a>`).join('')}</div></section>
  <section class="block seo-intro"><div><span class="eyebrow-text">WELCOME TO YOUR HAPPY PLACE</span><h2>Free online games.<br>Room for every kind of player.</h2></div><div><p>${esc(site.name)} is a collection of ${games.length} free browser games for life’s little breaks. Match tiles, sort colors, solve puzzles or jump into arcade action. Every game plays on mobile and desktop, with no downloads or account required.</p><p>Start with <a href="/c/puzzle.html">puzzle games</a> for a relaxed challenge, try <a href="/c/action.html">action games</a> for a change of pace, or go for one more round in our <a href="/c/arcade.html">arcade</a>. Each game has its own controls, screenshots and playing guide.</p></div></section>
  <section class="block home-faq" id="faq"><div class="section-head"><div><span class="eyebrow-text">BEFORE YOU PRESS PLAY</span><h2>A few things to know</h2></div></div><div class="faq">${faq.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div></section>
</main>`;
};
