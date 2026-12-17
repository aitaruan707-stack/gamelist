import { gameTile, gallery, previewIcon, coverPath } from './game-art.mjs';
/* Static editorial pages. Keep every article readable without JavaScript. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ARTICLES as ORIGINAL_ARTICLES } from './content.articles.mjs';
import { NEW_ARTICLES, ARTICLE_DETAILS } from './content.expansion.mjs';
import { FEATURED } from './content.featured.mjs';
import { EVIDENCE } from './content.evidence.mjs';
import { genreLinks, genrePage, genreInfo } from './genre-pages.mjs';
import { library, groups, keywords } from './library.mjs';

// Home, games, articles and discovery files share the English catalogue.
export function renderPlatform(folder, games, stages, base, discovery = {}) {
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const write = (path, contents) => {
  const file = folder + path;
  if (!existsSync(file) || readFileSync(file, 'utf8') !== contents) writeFileSync(file, contents);
};
const site = JSON.parse(read('site.json'));
const origin = base.replace(/\/$/, '');
for (const dir of ['guides','topics','collections']) mkdirSync(folder + dir, {recursive:true});
const displayDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });
const e = (value) => String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const json = (value) => JSON.stringify(value).replace(/</g, '\\u003c');
const articleUrl = (article) => `/guides/${article.slug}.html`;
const topics = [
  { slug: 'game-strategy', title: 'Game strategy', short: 'Game strategy', description: 'Try a move on a real level, then see what it opens up.', paragraphs: [
    'Try a two-cut puzzle in Jelly Orchard, find the first three pairs in Bamboo Mist Mahjong or decide where to put your first two towers in Corgi Crystal Guard.',
    'Each walkthrough names the level it uses. Open the game from the guide and choose that level from the level menu once you have unlocked it.'
  ] },
  { slug: 'puzzle-mechanics', title: 'Puzzle mechanics', short: 'Puzzle strategy', description: 'Find the next move by understanding the board.', paragraphs: [
    'A legal move and a useful move can be different things. Puzzle games ask you to manage something scarce, such as an empty bottle, an unvisited square or the last few moves on a counter. The guides in this collection make that resource visible before you spend it.',
    'Start with the empty-slot example if you like sorting games. Move to the match-three guide to compare guaranteed progress with a cascade that might change the board. Route planning introduces another constraint, where walking through a square can remove it from every future path.',
    'The examples describe their own rules. Check the rules on your board before carrying a tactic across to another game. Gravity, undo limits, legal transfers and the treatment of a failed move can all change which choice makes sense.'
  ] },
  { slug: 'controls-and-devices', title: 'Controls & devices', short: 'Controls & devices', description: 'Make touch, keyboard and browser settings work together.', paragraphs: [
    'Before judging a difficult round, check the input. A missed drag, an unfocused board or an arrow key that scrolls the page can make a clear idea fail on screen. This collection gives you small tests that isolate the control from the challenge.',
    'The touch guide compares tapping, dragging and swiping on the same device. The keyboard guide follows focus from the page into the board and back out again. The settings guide looks for visible labels, useful contrast and alternatives to fast or precise actions.',
    'Change one setting at a time and repeat the same move. That makes it easier to tell whether orientation, input or an in-game option changed the result. Keep a working setting until you have a reason to test another one.'
  ] },
  { slug: 'playing-on-the-web', title: 'Playing on the web', short: 'Browser essentials', description: 'Know what happens around the game, from saves to site permissions.', paragraphs: [
    'Your browser is part of the playing experience. It manages tabs, permissions, stored data and the page around a game. Knowing which part you are interacting with helps when progress disappears, a permission prompt appears or the page slows down.',
    'Begin with the first-play checklist for downloads and unexpected pop-ups. The save-data guide explains what to check before clearing a site or switching profiles. The performance guide takes a measured route through background activity, connection trouble and game settings.',
    'For a shared device, read the first-round guide together before committing to a session. Note where progress is kept, how to leave the page and which controls open something outside the board. Those details are easier to discover before the next level starts.'
  ] },
  { slug: 'editorial', title: 'From the editors', short: 'Editorial', description: 'How we explain games and choose details worth publishing.', paragraphs: [
    'Zupilo is a journal for readers who want to understand the decisions behind a round. Our articles focus on concrete situations, readable instructions and details you can use on your own device.',
    'A strategy explanation should name the rules it assumes. A technical guide should help you isolate a problem and point to relevant browser documentation. When a behavior depends on a particular game, we say what needs checking before applying the advice.',
    'Our editorial policy describes how we use examples, sources and AI assistance. Send a page link with a correction if a rule or browser setting needs attention. Clear reports help us update the right passage.'
  ] }
];
const searchTitles = {
  'controls-and-progress': 'Game controls and saving progress in your browser',
  'sorting-puzzles': 'Sorting puzzle strategy and the value of an empty slot',
  'match-3-move-budget': 'Match-3 strategy for puzzles with limited moves',
  'touch-controls-portrait-vs-landscape': 'Touch controls for browser games on a phone',
  'are-free-browser-games-safe': 'Browser game checks before you play',
  'how-we-curate-games': 'How Zupilo writes useful game guides',
  'a-parents-guide': 'A parent’s first-round guide to browser games',
  'browser-game-save-data': 'Where browser games save progress and how to check it',
  'keyboard-controls-not-working': 'Browser game keyboard controls and focus troubleshooting',
  'browser-game-lag': 'How to troubleshoot lag in browser games',
  'plan-a-puzzle-route': 'Logic puzzle route planning with checkpoints',
  'timed-vs-move-limited-puzzles': 'Timed vs move-limited puzzles and how to plan',
  'accessible-browser-game-settings': 'Accessible browser game settings for controls and visuals'
};
const ARTICLES = [...FEATURED, ...ORIGINAL_ARTICLES, ...NEW_ARTICLES].map((article) => {
  const detail = ARTICLE_DETAILS[article.slug] || {};
  if (!(detail.answer || article.answer)) throw new Error(`Missing article details for ${article.slug}`);
  const sections = [...article.sections, ...(detail.sections || [])];
  const entry = {...article, ...detail, sections};
  const evidence = EVIDENCE[article.slug];
  const evidenceText = evidence ? [evidence.heading, evidence.summary, evidence.html.replace(/<[^>]*>/g, ' ')].join(' ') : '';
  const words = [entry.answer, evidenceText, ...entry.takeaways, ...sections.flatMap(([title, paragraphs]) => [title, ...paragraphs]), ...entry.faq.flatMap(q => [q.question, q.answer])].join(' ').trim().split(/\s+/).length;
  const references = [...new Map([...entry.references, ...(evidence?.references || [])].map(ref => [ref.url, ref])).values()];
  return { ...entry, references, evidence, words, minutes: Math.max(2, Math.ceil(words / 220)), topicData: topics.find(t => t.title === article.topic) };
});
discovery.guides = ARTICLES.map(a=>({title:a.title, url:origin+articleUrl(a), description:a.description}));
discovery.collections = [];
const findArticle = (slug) => {
  const article = ARTICLES.find(a => a.slug === slug);
  if (!article) throw new Error(`Unknown article ${slug}`);
  return article;
};
const topicUrl = (topic) => `/topics/${topic.slug}.html`;
const gameArt = (id, alt) => ({ src:'/assets/'+id+'.webp', width:1050, height:700, alt });
const artworks = {
  bay: {src:'/assets/brand/puffin-bay.webp', width:2172, height:724, small:1086, alt:'Puffins in flight through a gold hoop above a sunny island bay'},
  tennis: {src:'/assets/padel.webp',width:1200,height:800,alt:'A tennis racket and ball on the red clay at Riviera Tennis'},
  sea: gameArt('puffin', 'A flock of puffins flying through a golden hoop over a tropical bay'),
  pool: gameArt('velvet', 'A black eight ball rolling across a teal pool table')
};
const capture = (file, width, alt) => ({src:'/assets/guides/'+file+'.webp', width, height:width*2/3, alt});
const photo = (file,height,alt,caption) => ({
  src:'/assets/guides/'+file+'.webp', small:720, width:1440, height, alt, caption
});
const drawing = (file,alt,caption) => ({
  src:'/assets/guides/'+file+'.webp', diagram:'/assets/guides/'+file+'.svg', width:1200, height:720, alt, caption
});
const covers = {
  'jelly-orchard-slicing': {...capture('jelly-orchard', 1080, 'The crossing cut in Jelly Orchard level 3'), video:'/assets/guides/jelly-orchard.mp4'},
  'bamboo-mist-mahjong-pairs': capture('lotus-pair', 936, 'Matching pink lotuses above the two green coins'),
  'corgi-crystal-guard-towers': capture('two-towers', 1080, 'A corgi wizard between two level-one towers'),
  'controls-and-progress': capture('level-save', 1368, 'Level 1 with three stars, level 2 available and later levels locked'),
  'keyboard-controls-not-working': photo('keyboard',2160,'Hands on a keyboard and mouse at a gaming station','Click the game board once, then check whether the arrow keys move the game or scroll the page.'),
  'plan-a-puzzle-route': drawing('route','On a four-by-four board a route goes from A1 through B1 to C1, then through C2 and B2 to A2.','The route reaches C1 in two steps. It still has a clear path of three steps to A2.'),
  'timed-vs-move-limited-puzzles': drawing('limits','A stopwatch alongside four arrows pointing to four pairs of puzzle pieces.','With eight targets and four moves left, aim to clear an average of two targets per move.'),
  'accessible-browser-game-settings': {...capture('controls-guide',1200,'Glowcap Grove settings with sound effects on, music and haptics off, and a Full screen button.'),caption:'In Glowcap Grove, pause to adjust sound, music, vibration or full screen.'},
  'match-3-move-budget': drawing('swap','A white arrow marks a vertical swap that brings a blue diamond between two others.','Slide the blue diamond up to finish a row of three. The two wooden crates are still on the board.'),
  'a-parents-guide': {...capture('first-round',1200,'A three-star Mesa Moto result shows the coins earned, optional video bonus and Next level button.'),height:750,caption:'Mesa Moto awards the first 30 coins for this finish. The video bonus is optional.'},
  'browser-game-lag': drawing('lag','A tennis ball follows the same arc twice, with even frames above and three missing frames marked below.','Missing frames can make a smooth path look like a series of jumps.'),
  'how-we-curate-games': photo('workspace',811,'A laptop and phone set up together on a desk','A control that works with a mouse may need a separate check on a phone.'),
  'touch-controls-portrait-vs-landscape': photo('mobile',960,'A person holding a phone in both hands and using the screen with their thumbs','Check your thumb reach in each orientation before starting a timed round.'),
  'are-free-browser-games-safe': drawing('permission','A magnifying glass highlights a location pin beside a browser game.','If a game asks for your location, check what action prompted the request.'),
  'sorting-puzzles': drawing('sorting','Five bottles and an arrow from the red marble on top of A to empty E. Bottle D holds two yellow marbles.','Moving red from A to E exposes blue while keeping the gold pair together.'),
  'browser-game-save-data': drawing('storage','A pixel art save disk and a question mark inside a cloud.','A local save can work on one device without syncing to any other device.')
};
function picture(art, priority = false, sizes = '(max-width: 700px) 100vw, 33vw', eager = false) {
  const src = art.diagram || art.src;
  const responsive = art.small ? ` srcset="${src.replace('.webp','-small.webp')} ${art.small}w, ${src} ${art.width}w" sizes="${sizes}"` : '';
  return `<img src="${src}"${responsive} width="${art.width}" height="${art.height}" alt="${e(art.alt)}" ${priority ? 'fetchpriority="high"' : eager ? 'loading="eager"' : 'loading="lazy"'} decoding="async">`;
}
const iconPaths = {
  home: '<path d="m3 11 9-8 9 8"/><path d="M5 10v11h5v-7h4v7h5V10"/>',
  book: '<path d="M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1Z"/><path d="M12 5v15"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.2"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  left: '<path d="m14 5-7 7 7 7"/>',
  right: '<path d="m10 5 7 7-7 7"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  sparkle: '<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/>',
  gamepad: '<rect x="2.5" y="6.5" width="19" height="11" rx="5"/><path d="M6.5 12h4m-2-2v4m6.5-2.8h.01M17.5 12.8h.01"/>'
};
function uiIcon(name) {
  return `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]}</svg>`;
}
const brand = '<a class="brand" href="/" aria-label="Zupilo home"><img src="/assets/brand/zupilo-logo-dark.svg" width="248" height="74" alt=""></a>';
const author = { '@type': 'Organization', '@id': origin + '/#editorial', name: 'Zupilo Editorial', url: origin + '/about.html#editors' };
const organization = { '@type': 'Organization', '@id': origin + '/#organization', name: site.name, url: origin + '/', logo: { '@type': 'ImageObject', url: origin + '/assets/brand/zupilo-icon-512.png', width:512, height:512 }, email: site.contact };
const website = { '@type': 'WebSite', '@id': origin + '/#website', name: site.name, url: origin + '/', inLanguage: 'en', publisher: { '@id': organization['@id'] }, description: 'Free puzzles, pool, action and management games with guides for mobile and desktop.' };
const pages = [];

function nav(active, path) {
  const links = [['/', 'Home', 'home', 'home'], ['/games.html', 'Games', 'games', 'gamepad'], ['/guides.html', 'Guides', 'guides', 'book'], ['/topics.html', 'Topics', 'topics', 'grid'], ['/about.html', 'About', 'about', 'info']];
  const inGames = active === 'games';
  const search = inGames
    ? `<form class="catalog-search" id="game-search" action="/games.html" role="search" hidden>
      <button type="submit" aria-label="Search games">${uiIcon('search')}</button>
      <input id="game-query" type="search" name="q" autocomplete="off" placeholder="Search games" aria-label="Search games" aria-controls="game-list">
      <kbd aria-hidden="true">/</kbd>
    </form>`
    : active === 'home' || active === 'collections' || path === '/guides.html' || path === '/404.html' ? `<form class="header-search home-search" id="header-search" action="/games.html" role="search" aria-label="Games and guides">
      <label for="site-query" class="visually-hidden">Search games and guides</label>
      <input id="site-query" name="q" type="search" autocomplete="off" enterkeyhint="search" placeholder="Games &amp; guides" role="combobox" aria-autocomplete="list" aria-controls="site-results" aria-expanded="false">
      <button type="submit" aria-label="Search">${uiIcon('search')}</button>
      <div class="home-suggestions" hidden>
        <p id="site-summary"></p>
        <div id="site-results" role="listbox" aria-label="Games and guides"></div>
      </div>
      <span class="visually-hidden" id="site-status" role="status"></span>
      <script type="application/json" id="site-index">${json({
        games:games.map(game=>[gameUrl(game), game.en.name, game.genre, Object.keys(groups).find(key=>groups[key].includes(game.id)), keywords[game.id]]),
        guides:ARTICLES.map(article=>[articleUrl(article), article.title, article.shortTitle, article.topic])
      })}</script>
    </form>`
    : `<form class="header-search" id="header-search" action="/guides.html" role="search"><label for="site-query" class="visually-hidden">Search the journal</label><input id="site-query" name="q" type="search" placeholder="Search guides…"><button type="submit" aria-label="Search">${uiIcon('search')}</button></form>`;
  return `<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><div class="wrap header-wrap">${brand}
<button class="menu-toggle" id="menu-toggle" type="button" aria-label="Menu" aria-controls="main-nav${inGames?'':' header-search'}" aria-expanded="false">${uiIcon('menu')}</button>
<nav id="main-nav" aria-label="Main navigation">${links.map(([url, label, id, icon]) => `<a href="${url}"${active === id ? ' aria-current="page"' : active === 'collections' && id === 'games' ? ' aria-current="true"' : ''}>${uiIcon(icon)}<span>${label}</span></a>`).join('')}</nav>
${search}
</div></header>`;
}

function footer() {
  return `<footer class="site-footer"><div class="wrap"><div class="footer-main"><div>${brand.replace('logo-dark','logo-light')}<p>Free browser games<br> and illustrated guides.</p></div>
<div><p class="footer-label">Explore</p><nav aria-label="Footer navigation"><a href="/games.html">Playable games</a><a href="/guides.html">All guides</a><a href="/topics.html">Browse topics</a><a href="/about.html">About Zupilo</a></nav></div>
<div><p class="footer-label">Information</p><nav aria-label="Editorial and legal"><a href="/editorial-policy.html">Editorial policy</a><a href="/contact.html">Contact & corrections</a><a href="/privacy-policy.html">Privacy</a><a href="/terms-of-service.html">Terms</a></nav></div>
<div class="footer-description"><p class="footer-label">Games by genre</p>${genreLinks('',true)}</div></div>
<div class="footer-bottom"><span>© 2026 Zupilo</span><span>Independent browser games & guides</span><a href="/rss.xml">RSS feed</a></div></div></footer>`;
}
function analyticsTag() {
  return `<script>
if (location.hostname === ${json(site.domain)}) {
const script = document.createElement('script');
script.async = true;
script.src = 'https://www.googletagmanager.com/gtag/js?id=' + ${json(site.analytics)};
document.head.append(script);
window.dataLayer=window.dataLayer||[];
function gtag(){window.dataLayer.push(arguments);}
gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
gtag('js',new Date());
gtag('config',${json(site.analytics)},{allow_google_signals:false,allow_ad_personalization_signals:false});
}
</script>`;
}
function breadcrumbs(items) {
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li>${items.map(([name, path]) => `<li>${path ? `<a href="${path}">${e(name)}</a>` : `<span aria-current="page">${e(name)}</span>`}</li>`).join('')}</ol></nav>`;
}
function publish({ path, title, description, main, active = '', index = true, measure = true, schema = [], crumbs = [], type = 'website', art, evidence = false }) {
  const language = 'en';
  const hasShelf = active === 'home' || active === 'games';
  const canonical = origin + path;
  art ||= path === '/guides.html' ? covers['jelly-orchard-slicing'] : covers['how-we-curate-games'];
  const pageType = path === '/about.html' ? 'AboutPage' : path === '/contact.html' ? 'ContactPage' :
    path === '/guides.html' || hasShelf || path.startsWith('/topics') || active === 'collections' ? 'CollectionPage' : 'WebPage';
  const entities = schema.map((entity,i) => ({'@id':canonical+'#list-'+(i+1), ...entity}));
  const webPage = {
    '@type':pageType, '@id':canonical+'#webpage', name:title, description, url:canonical, inLanguage:language,
    isPartOf:{'@id':website['@id']}, publisher:{'@id':organization['@id']},
    primaryImageOfPage:{'@type':'ImageObject',url:origin+art.src,width:art.width,height:art.height,caption:art.alt},
    ...(entities.length ? {mainEntity:{'@id':entities[0]['@id']}} : {}),
    ...(crumbs.length ? {breadcrumb:{'@id':canonical+'#breadcrumb'}} : {})
  };
  if (index && (path.startsWith('/topics/') || path.startsWith('/collections/'))) {
    discovery.collections.push({title,url:canonical,description});
  }
  const trail = { '@type': 'BreadcrumbList', '@id': canonical + '#breadcrumb', itemListElement: [['Home', '/'], ...crumbs].map(([name, route], i) => ({ '@type': 'ListItem', position: i + 1, name, item: origin + route })) };
  const graph = [organization, author, website, webPage, ...entities, ...(crumbs.length ? [trail] : [])];
  write(path === '/' ? 'index.html' : path.slice(1), `<!doctype html>
<html lang="${language}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${e(title)} | Zupilo</title><meta name="description" content="${e(description)}"><meta name="theme-color" content="#ffffff">
<meta name="robots" content="${index ? 'index, follow, max-image-preview:large' : 'noindex, follow'}">
${index ? `<link rel="canonical" href="${canonical}">` : ''}
<link rel="icon" href="/assets/brand/zupilo-mark.svg" type="image/svg+xml"><link rel="manifest" href="/site.webmanifest">

<link rel="preload" href="/assets/fonts/outfit-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/portal.css">${evidence ? '<link rel="stylesheet" href="/assets/css/evidence.css">' : ''}<link rel="stylesheet" href="/assets/css/edition.css">${active === 'games' ? '<link rel="stylesheet" href="/assets/css/library.css">' : ''}
${hasShelf ? '<link rel="stylesheet" href="/assets/css/game-art.css"><script src="/assets/js/game-gallery.js" defer></script>' : ''}
<link rel="alternate" type="application/rss+xml" title="Zupilo journal" href="/rss.xml">
<link rel="alternate" type="application/json" title="Zupilo games" href="/api/v1/games.json">
<meta property="og:site_name" content="Zupilo"><meta property="og:locale" content="en_US"><meta property="og:type" content="${type}"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(description)}"><meta property="og:url" content="${canonical}">
<meta property="og:image" content="${origin}${art.src}"><meta property="og:image:type" content="image/webp"><meta property="og:image:alt" content="${e(art.alt)}"><meta property="og:image:width" content="${art.width}"><meta property="og:image:height" content="${art.height}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e(title)}"><meta name="twitter:description" content="${e(description)}">
<meta name="twitter:image" content="${origin}${art.src}"><meta name="twitter:image:alt" content="${e(art.alt)}">
${index ? `<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': graph })}</script>` : ''}
${index ? `<meta name="google-adsense-account" content="${e(site.publisher)}">` : ''}
${measure ? analyticsTag() : ''}

<script src="/assets/js/journal.js" defer></script>${active==='games'?'<script type="module" src="/assets/js/library.js"></script>':''}
</head><body class="${active==='home'?'home-page':active==='games'?'catalog-page':'inner-page'}">${nav(active,path)}
${active==='games'?main:`<main id="main" tabindex="-1">${main}</main>`}
${footer()}${hasShelf ? gallery() : ''}</body></html>
`);
  if (index) pages.push(canonical);
}
function demo(art, eager=false) {
  return `<div class="cut-demo">
    ${picture(art,eager)}
    <video preload="none" hidden muted playsinline src="${art.video}" aria-label="Two crossing cuts make four pieces in Jelly Orchard"></video>
    <button hidden type="button" class="demo-toggle">Watch the cuts</button>
  </div>`;
}
function featuredCard(article) {
  const art = covers[article.slug];
  const meta = e(article.label) + (article.context ? `<span>${e(article.context)}</span>` : '');
  return `<article class="story story-featured pick-${article.gameId || 'progress'}">
  ${art.video ? demo(art) : ''}<a class="pick-link" href="${articleUrl(article)}">
    ${art.video ? '' : picture(art)}<div class="pick-copy"><div class="pick-meta">${meta}</div>
    <h3>${e(article.shortTitle)}</h3>
    <p>${e(article.teaser)}</p></div>
  </a></article>`;
}
function card(article, level=3) {
  return `<article class="story" data-search="${e([article.title, article.shortTitle, article.description, article.topic, article.answer].join(' ').toLowerCase())}">
<a class="story-photo" href="${articleUrl(article)}" tabindex="-1" aria-hidden="true">${picture(covers[article.slug], false, '(max-width: 680px) calc(100vw - 80px), (max-width: 920px) 44vw, (min-width: 1600px) 440px, 29vw')}</a>
<div class="story-body"><a class="category" href="${topicUrl(article.topicData)}">${e(article.topicData.short)}</a>
<h${level}><a href="${articleUrl(article)}">${e(article.title)}</a></h${level}>
<p>${e(article.description)}</p><div class="story-meta"><span>Zupilo Editorial</span><span>${article.minutes} min read</span></div></div></article>`;
}
function sectionHeader(title, label, link = '') {
  return `<div class="section-title"><div>${label ? `<p class="eyebrow">${label}</p>` : ''}<h2>${title}</h2></div>${link}</div>`;
}
const topicFeatures = {
  'game-strategy': ['bamboo-mist-mahjong-pairs', 'Game Strategy and Level Walkthroughs', 'Plan a first move in Jelly Orchard, Bamboo Mist Mahjong or Corgi Crystal Guard. Each guide shows which level to open and how to check the result.'],
  'puzzle-mechanics': ['plan-a-puzzle-route', 'Puzzle Strategy for Sorting, Matching and Routes', 'See when to keep an empty slot, how to count moves in a match-three puzzle and which paths leave space to reach the next checkpoint.'],
  'controls-and-devices': ['touch-controls-portrait-vs-landscape', 'Browser Game Controls on Mobile and Desktop', 'Check keyboard focus, touch gestures, screen orientation and accessibility settings. Find out what to try when a game stutters or a swipe misses.'],
  'playing-on-the-web': ['browser-game-save-data', 'Playing Browser Games • Saves and Permissions', 'Learn where your game saves live, what to check before clearing site data and how to review browser permissions with a child.'],
  editorial: ['how-we-curate-games', 'How Zupilo Selects and Checks Game Guides', 'See how the Zupilo editorial team verifies controls, tests puzzle examples and uses browser documentation to check technical explanations.']
};
function topicTiles() {
  return topics.map(t => {
    const demo = findArticle(topicFeatures[t.slug][0]);
    const count = ARTICLES.filter(a => a.topic === t.title).length;
    if (demo.topic !== t.title) throw new Error('Featured guide does not belong in ' + t.slug);
    return `<section class="topic-tile">
      <a href="${topicUrl(t)}">${picture({...covers[demo.slug],alt:''},false,'(max-width:740px) 112px, 250px',true)}
      <h2>${e(t.short)}</h2><p>${e(t.description)}</p>
      <span class="topic-count">${count} ${count===1?'guide':'guides'} ${uiIcon('right')}</span></a>
      <a class="example-guide" href="${articleUrl(demo)}">${e(demo.shortTitle || demo.title)}</a>
    </section>`;
  }).join('');
}
const publisherRecord = `google.com, ${site.publisher.slice(3)}, DIRECT, f08c47fec0942fa0`;
if (read('ads.txt').trim() !== publisherRecord) throw new Error('Publisher and ads.txt must match');
const gameUrl = game => '/' + game.slug + '.html';
const gameList = {
  '@type':'ItemList', name:'Free browser games', numberOfItems:games.length,
  itemListElement:games.map((game,index)=>({
    '@type':'ListItem', position:index+1, name:game.en.name, url:origin+gameUrl(game),
    item:{'@type':'VideoGame','@id':origin+gameUrl(game)+'#game',name:game.en.name,
      url:origin+gameUrl(game),description:game.en.summary,image:origin+'/'+coverPath(game.id),
      genre:game.genre,gamePlatform:'Web browser',inLanguage:'en',isAccessibleForFree:true}
  }))
};
publish({path:'/games.html',title:'Play Free Online Games on Mobile & Desktop',
  description:`Browse ${games.length} free games with gameplay previews. Choose puzzles, pool, tennis, racing, strategy or arcade games and play on your phone or computer.`,
  active:'games',art:artworks.sea,schema:[gameList],crumbs:[['Games','/games.html']],main:library(games,stages)});
const sortingDiagram = `<figure class="sorting-diagram" aria-label="Worked sorting example with four bottles">
<div class="diagram-heading"><span>THE OPENING POSITION</span><span>2 pieces per bottle</span></div>
<div class="bottles">
<div class="bottle-group"><div class="bottle"><span class="piece piece-blue">Blue</span><span class="piece piece-red">Red</span></div><strong>A</strong></div>
<div class="bottle-group"><div class="bottle"><span class="piece piece-red">Red</span><span class="piece piece-blue">Blue</span></div><strong>B</strong></div>
<div class="bottle-group"><div class="bottle bottle-empty"><span>Empty</span></div><strong>C</strong></div>
<div class="bottle-group"><div class="bottle bottle-empty"><span>Empty</span></div><strong>D</strong></div>
</div><figcaption>Move one top piece onto a matching color or into an empty bottle. Keep a spare space for what comes next.</figcaption></figure>`;
const sortingTable = '<div class="example-table" role="region" aria-label="Sorting example before and after" tabindex="0"><table><caption>Three moves, with bottle D still free</caption><thead><tr><th scope="col">Bottle</th><th scope="col">Before, top to bottom</th><th scope="col">After the three moves</th></tr></thead><tbody><tr><th scope="row">A</th><td>Blue, red</td><td>Red, red</td></tr><tr><th scope="row">B</th><td>Red, blue</td><td>Empty</td></tr><tr><th scope="row">C</th><td>Empty</td><td>Blue, blue</td></tr><tr><th scope="row">D</th><td>Empty</td><td>Empty</td></tr></tbody></table></div>';

const quickReads = [
  ['keyboard-controls-not-working', 'Why do the arrow keys scroll the page?'],
  ['browser-game-lag', 'What to check when a game stutters'],
  ['plan-a-puzzle-route', 'How to spot a dead end before you move'],
  ['timed-vs-move-limited-puzzles', 'Playing against a clock or a move limit'],
  ['accessible-browser-game-settings', 'Making tiles and controls easier to see'],
  ['are-free-browser-games-safe', 'What to check before pressing Play']
];
const itemList = (articles) => ({ '@type': 'ItemList', numberOfItems: articles.length, itemListElement: articles.map((a, i) => ({ '@type': 'ListItem', position: i + 1, name: a.title, url: origin + articleUrl(a) })) });
for (const label of Object.keys(genreInfo)) {
  publish(genrePage(label,{games,gameList,gameUrl,findArticle,articleUrl,breadcrumbs,e}));
}
const scenes = [['bay','puffin'],['pool','velvet'],['tennis','padel']].map(([image,id])=>({
  image, game:games.find(game=>game.id===id)
}));
const pool = gameUrl(scenes[1].game);
publish({path:'/',title:'Free Online Games & Illustrated Guides',description:`Play ${games.length} free browser games, from eight-ball pool and mahjong to dirt bike racing. Preview the action or open an illustrated guide. No account needed.`,active:'home',art:artworks.sea,schema:[gameList, {...itemList(FEATURED), name:'Editor’s picks'}],main:`
<section class="front-feature wrap" data-hero aria-label="Featured games" aria-roledescription="carousel">
${scenes.map(({image,game},i)=>`<div class="featured-scene scene-${image}" data-hero-slide role="group" aria-label="${e(game.en.name)}"${i?' hidden':''}>${picture(artworks[image],!i,'(max-width: 670px) 660px, (max-width: 1550px) 96vw, 1440px')}</div>`).join('')}
<div class="front-intro">
<h1>Free online<br> <em>games</em></h1>
<p>Play ${games.length} games on mobile or desktop.<br> No downloads or sign-up.</p>
<div class="front-actions">
${scenes.map(({game},i)=>`<a class="play-feature" data-hero-cta href="${gameUrl(game)}"${i?' hidden':''}><svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M2 2.5Q2 0 4 1l10 5.6q2 1.4 0 2.8L4 15q-2 1-2-1.5Z"/></svg>Play ${e(game.en.name)}</a>`).join('')}
<a href="/games.html">Browse games${uiIcon('right')}</a></div></div>
<div class="feature-controls" data-hero-controls hidden>
<button type="button" data-hero-step="-1" aria-label="Previous game">${uiIcon('left')}</button>
${scenes.map(({game},i) => `<button type="button" data-hero-index="${i}" aria-pressed="${!i}" aria-label="Show ${e(game.en.name)}"></button>`).join('')}
<button type="button" data-hero-step="1" aria-label="Next game">${uiIcon('right')}</button></div>
<span class="visually-hidden" data-hero-status role="status"></span>
</section>
<div class="main-panel">
${genreLinks()}
<section class="section-block game-picks" aria-labelledby="games-heading">
<div class="section-title">
<h2 id="games-heading">Play now</h2>
<button type="button" class="open-gallery" aria-haspopup="dialog" hidden>${previewIcon}Gameplay<span> previews</span></button>
<a class="text-link" href="/games.html">All games ${uiIcon('right')}</a>
</div>
<div class="spotlights">${games.map((game,index)=>gameTile(game,index,e)).join('')}</div></section>
<section class="section-block editor-picks" id="editors-picks" aria-labelledby="reading-heading">${sectionHeader('<span id="reading-heading">Editor’s picks</span>', '', '<a class="text-link" href="/guides.html">View all guides</a>')}<div class="stories-featured">${FEATURED.map(featuredCard).join('')}</div></section>
<section class="section-block quick-section" aria-labelledby="quick-heading">${sectionHeader('<span id="quick-heading">Quick reads</span>')}
<div class="quick-reads">${quickReads.map(([slug,label]) => `<a class="quick-read" href="${articleUrl(findArticle(slug))}">${e(label)}<span>${findArticle(slug).minutes} min</span></a>`).join('')}</div></section>
<nav class="subject-nav" aria-label="Explore guide subjects">
<a href="/topics.html">All topics</a>${topics.map(t=>`<a href="${topicUrl(t)}">${e(t.short)}</a>`).join('')}<a href="/guides/a-parents-guide.html">For families</a>
</nav>
<section class="play-help" aria-labelledby="play-help"><h2 id="play-help">Playing on Zupilo</h2>
<div><h3>Do I need an account?</h3><p>No. Pick a game and play in your browser. You can skip video bonuses and still move on to the next level after a win.</p></div>
<div><h3>Where is my progress?</h3><p>Levels and scores stay in this browser on this device. Clearing site data can erase them. <a href="/guides/browser-game-save-data.html">Learn about local saves</a>.</p></div>
<div><h3>Can two people play?</h3><p>Yes. Open <a href="${pool}#details">Velvet Eight</a> and choose the local two-player mode. Take turns lining up shots on the same screen.</p></div>
</section>
</div>` });

publish({ path: '/guides.html', title: 'Browser game guides & puzzle strategy', description: 'Read level guides for Jelly Orchard, Bamboo Mist Mahjong and Corgi Crystal Guard. Find tips on puzzle strategy, browser saves and controls.', active: 'guides', crumbs: [['Guides', '/guides.html']], schema: [itemList(ARTICLES)], main: `
<div class="wrap library">${breadcrumbs([['Guides']])}<div class="guide-heading"><header class="page-intro"><h1>Game guides</h1><p class="lead">Look up a level, check the controls or find out where your progress is saved.</p></header>
<form class="guide-search" id="find" action="/guides.html" role="search" aria-label="Filter guides"><label for="guide-query">Find a guide</label><div><input id="guide-query" type="search" name="q" placeholder="Try “saves” or “puzzles”" autocomplete="off"><button class="button" type="submit">Search</button></div><p id="search-status" role="status">${ARTICLES.length} guides to explore</p></form></div>
<nav class="topic-pills" aria-label="Guide topics"><a href="/guides.html" aria-current="page">All guides</a>${topics.map(t => `<a href="${topicUrl(t)}">${t.short}</a>`).join('')}</nav>
<section aria-label="Guide results"><div class="stories" id="guide-results">${ARTICLES.map(a => card(a,2)).join('')}</div><div id="search-empty" class="search-empty" hidden><h2>No guides found</h2><p>Try a broader word, such as “controls” or “browser”.</p><button class="button" id="clear-search" type="button">Show all guides</button></div></section></div>` });

publish({ path: '/topics.html', title: 'Explore game strategy, puzzles and browser essentials', description: 'Browse Zupilo’s guide collections for game strategy, puzzle mechanics, controls and devices, playing on the web, and editorial practice.', active: 'topics', art: covers['plan-a-puzzle-route'], schema: [{'@type':'ItemList',numberOfItems:topics.length,itemListElement:topics.map((topic,i)=>({'@type':'ListItem',position:i+1,name:topic.short,url:origin+topicUrl(topic)}))}], crumbs: [['Topics', '/topics.html']], main: `
<div class="wrap library">${breadcrumbs([['Topics']])}<header class="page-intro"><h1>Guide topics</h1><p class="lead">Find a walkthrough, practice a puzzle technique or check how your browser saves progress.</p></header><div class="topic-grid topic-index">${topicTiles()}</div></div>` });
for (const topic of topics) {
  const collection = ARTICLES.filter(a => a.topic === topic.title);
  publish({ path: topicUrl(topic), title: topicFeatures[topic.slug][1], description: topicFeatures[topic.slug][2], active: 'topics', art:covers[topicFeatures[topic.slug][0]], crumbs: [['Topics', '/topics.html'], [topic.short, topicUrl(topic)]], schema: [itemList(collection)], main: `
<div class="wrap library">${breadcrumbs([['Topics', '/topics.html'], [topic.short]])}<header class="page-intro"><h1>${e(topic.short)}</h1><p class="lead">${e(topicFeatures[topic.slug][2])}</p></header><div class="collection-intro"><details><summary>About this collection</summary>${topic.paragraphs.map(p => `<p>${p}</p>`).join('')}</details></div><div class="stories">${collection.map(a => card(a,2)).join('')}</div></div>` });
}

for (const article of ARTICLES) {
  const path = articleUrl(article);
  const sectionId = (i) => 'section-' + i;
  const related = article.related.map(findArticle);
  const art = covers[article.slug];
  const isPick = FEATURED.some(item => item.slug === article.slug);
  const updated = isPick ? '2026-12-16' : '2026-11-29';
  const game = games.find(g => g.id === article.gameId);
  const about = game ? {about: {'@type':'VideoGame','@id':origin + gameUrl(game) + '#game',name:game.en.name, url:origin + gameUrl(game)}} : {};
  const action = game ? `<a class="button" href="${gameUrl(game)}">${uiIcon('gamepad')}Play ${e(game.en.name)}</a>` : `<a class="button" href="/games.html">${uiIcon('gamepad')}Browse games</a>`;
  const exampleNote = game
    ? `These moves use the levels in <a href="${gameUrl(game)}#details">${e(game.en.name)}</a> on Zupilo. Start the level from the beginning to follow along.`
    : 'These controls and save instructions apply to <a href="/games.html">Zupilo’s browser games</a>. Other sites may store progress differently.';
  const schema = { '@type': 'Article', '@id': origin + path + '#article', headline: article.title, description: article.description, abstract: article.answer, inLanguage: 'en', articleSection: article.topic, author: { '@id': author['@id'] }, publisher: { '@id': organization['@id'] }, mainEntityOfPage: { '@id': origin + path + '#webpage' }, image: origin + art.src, ...about, dateModified: updated, wordCount: article.words, citation: article.references.map(r => r.url) };
  publish({ path, title: searchTitles[article.slug] || article.title, description: article.description, active: 'guides', type: 'article', art, evidence: !!article.evidence, schema: [schema], crumbs: [['Guides', '/guides.html'], [article.topicData.short, topicUrl(article.topicData)], [article.title, path]], main: `
<div class="reading-progress" aria-hidden="true"><span id="reading-progress"></span></div>
<article class="wrap article-shell">${breadcrumbs([['Guides', '/guides.html'], [article.topicData.short, topicUrl(article.topicData)], [article.title]])}
<div class="guide-opening"><div class="guide-intro"><header class="article-header"><a class="category" href="${topicUrl(article.topicData)}">${article.topicData.short}</a><h1>${e(article.title)}</h1><p class="lead">${e(article.description)}</p><div class="article-byline"><a href="/about.html#editors">By Zupilo Editorial</a><span>Updated <time datetime="${updated}">${displayDate.format(new Date(updated))}</time></span><span>${article.minutes} min read</span><button class="copy-link" type="button">Copy link</button><span class="copy-status" role="status"></span></div></header>

<section class="quick-answer article-summary" id="quick-answer" aria-label="The short answer"><p class="eyebrow">The short answer</p><p>${e(article.answer)}</p>${isPick ? action : ''}</section>
</div><figure class="article-cover${isPick ? ' guide-cover' : ''}">${art.video ? demo(art,true) : picture(art, true, '(max-width: 700px) 100vw, 75vw')}<figcaption>${e(article.caption || art.caption || 'Illustration · Zupilo')}</figcaption></figure></div>
<div class="article-layout"><aside class="article-toc" aria-label="On this page"><p>In this guide</p><nav><a href="#quick-answer">The short answer</a>${article.evidence ? `<a href="#worked-example">${e(article.evidence.heading)}</a>` : ''}${article.sections.map(([title], i) => `<a href="#${sectionId(i)}">${e(title)}</a>`).join('')}<a href="#questions">Common questions</a><a href="#sources">${article.references.length ? 'Sources & further reading' : 'About the examples'}</a></nav></aside>
<div class="prose">${article.evidence ? `<section class="evidence-section evidence-block" id="worked-example" aria-labelledby="worked-example-heading"><p class="eyebrow">An original Zupilo explainer</p><h2 id="worked-example-heading">${e(article.evidence.heading)}</h2><p>${e(article.evidence.summary)}</p>${article.evidence.html}</section>` : ''}
<section class="takeaways"><h2>Keep these in mind</h2><ul>${article.takeaways.map(t => `<li>${e(t)}</li>`).join('')}</ul></section>
${article.sections.map(([title, paragraphs], i) => `<section class="article-section" id="${sectionId(i)}"><h2>${e(title)}</h2>${paragraphs.map(p => `<p>${e(p)}</p>`).join('')}${article.slug === 'sorting-puzzles' && i === 0 ? sortingDiagram : ''}${article.slug === 'sorting-puzzles' && i === 1 ? sortingTable : ''}</section>`).join('')}
<section id="questions" class="faq"><h2>Common questions</h2>${article.faq.map(q => `<details><summary>${e(q.question)}</summary><p>${e(q.answer)}</p></details>`).join('')}</section>
<section id="sources" class="sources"><h2>${article.references.length ? 'Sources & further reading' : 'About the examples'}</h2><p>${isPick ? exampleNote : article.references.length ? 'The technical explanations in this guide draw on the official browser and accessibility documentation below.' : 'This guide uses constructed examples with their own starting conditions and rules. Follow those assumptions when checking each step, then compare them with the rules of your game.'}</p><ul>${article.references.map(r => `<li><a href="${e(r.url)}" rel="noopener noreferrer">${e(r.title)}</a></li>`).join('')}</ul></section>
<div class="correction-note"><p>Spotted a rule or setting that needs checking? <a href="/contact.html">Send a correction</a> with this page’s address.</p><a href="/editorial-policy.html">Read our editorial policy</a></div></div></div>
</article><section class="wrap section-block related">${sectionHeader('Keep exploring', 'Related reading')}<div class="stories stories-two">${related.map(a => card(a)).join('')}</div></section>` });
}

const info = [
  ['/about.html', 'About Zupilo', 'Play free browser games and read illustrated guides on Zupilo. Learn how the editorial team checks examples, explains controls and handles corrections.', 'about',
    `<section><h2>Games and illustrated guides</h2><p>Zupilo offers <a href="/games.html">${games.length} free games</a> and <a href="/guides.html">${ARTICLES.length} illustrated guides</a> in English. Open a game on your phone or computer to play without an account. Each game has a guide to its controls and a preview of the action.</p><p>Our guides look at everyday details. How much is an empty sorting slot worth? Why do arrow keys move the page? What happens to a save when you switch browsers? Each article starts with a question and follows it through a concrete example.</p></section><section id="editors"><h2>Zupilo Editorial</h2><p>Articles are credited to Zupilo Editorial, the site’s publishing identity. We use worked examples for puzzle explanations and official browser documentation for technical guidance. We distinguish the rules in an example from behavior that depends on a particular game.</p><p>AI tools assist with drafting and illustration. The journal’s <a href="/editorial-policy.html">editorial policy</a> explains our checks and approach to corrections.</p></section><section><h2>See the reasoning</h2><p>Follow an original <a href="/guides/sorting-puzzles.html#worked-example">four-move sorting example</a>, compare <a href="/guides/browser-game-save-data.html#worked-example">isolated browser-storage observations</a>, or trace <a href="/guides/keyboard-controls-not-working.html#worked-example">where a keyboard event went</a>. Each explanation gives its starting conditions, steps and limits. The browser checks include the tested engine versions and a method note.</p></section><section><h2>Start with a question</h2><p>The <a href="/topics/puzzle-mechanics.html">puzzle-thinking collection</a> explains constraints and choices. <a href="/topics/controls-and-devices.html">Controls and devices</a> covers input and settings. <a href="/topics/playing-on-the-web.html">Browser essentials</a> explains saves, performance and site permissions.</p><p>For a correction or question about an article, use our <a href="/contact.html">contact page</a>.</p></section><section><h2>A little visual wonder</h2><p>Our garden, mascot and editorial illustrations are created with AI assistance to accompany the guides. Worked examples explain their own rules in the article text.</p></section>`],
  ['/editorial-policy.html', 'Editorial policy', 'How Zupilo selects examples, checks game instructions and browser documentation, and handles reader corrections.', '',
    '<section><h2>Explain something a reader can use</h2><p>Every guide should answer a specific question. We state the assumptions behind a puzzle example, explain the effect of a move and give the reader a way to check whether the reasoning applies to their board. Browser guides follow a small sequence of observable checks.</p></section><section><h2>Sources and examples</h2><p>Technical passages link to relevant browser help or web-platform documentation. The source list sits beside each article. Original worked examples are illustrations of rules, with enough detail to follow the reasoning. A play-test claim should identify the release, device and conditions observed.</p><p>Controls, menus and storage behavior can vary by browser and game. When advice depends on a setting, the guide should tell readers what to look for and what might change.</p></section><section><h2>AI assistance and attribution</h2><p>We use AI assistance for drafting and illustration. We check example steps, source relevance, internal consistency and the connection between the article and its title before publication. Articles use the Zupilo Editorial byline. Worked examples state their own rules.</p></section><section><h2>Dates and corrections</h2><p>The update date reflects a substantive edit to the guide. We do not refresh it automatically each time a page is built. To report an issue, send the article URL, the passage in question and a short description of what happened. We use that information to check the source or example and amend the relevant guidance.</p><p>Our <a href="/contact.html">contact page</a> lists the editorial email address.</p></section>'],
  ['/contact.html', 'Contact & corrections', 'Tell us about an article, a broken link or a browser setting that needs checking.', '',
    `<section><h2>Write to Zupilo</h2><p>Email <a href="mailto:${e(site.contact)}">${e(site.contact)}</a> for editorial questions, corrections and problems with the website.</p></section><section><h2>Help us find the issue</h2><p>Include the page address and the sentence or step you are asking about. For a browser problem, mention the device and browser you used, what you expected to happen and what happened instead.</p><p>For a rule example, point to the move or assumption that needs checking. A clear description helps us reproduce the situation and correct the relevant passage.</p></section><section><h2>What happens next</h2><p>We check the report against the article and its sources. A substantive change receives an updated date on the page. Our <a href="/editorial-policy.html">editorial policy</a> describes how we handle sources and corrections.</p></section>`],
  ['/privacy-policy.html', 'Privacy policy', 'How the Zupilo journal handles site measurement, advertising cookies and contact messages.', '',
    '<section><h2>Site measurement</h2><p>Zupilo has no account or payment system. We use Google Analytics on public pages. Analytics storage, advertising storage and advertising personalization default to denied until consent is granted where required. <a href="https://policies.google.com/technologies/partner-sites">Read how Google processes data from partner sites.</a></p></section><section><h2>Local game saves and search</h2><p>Each game saves unlocked levels, scores, stars, coins, boosters, reward history and settings in this browser using IndexedDB or local storage. Clearing site data erases these local saves. An unfinished round may restart when you reload. Guide search filters titles and descriptions locally in your browser.</p></section><section><h2>Player comments</h2><p>When shared comments are enabled, the name you choose, your comment and its posting time are public. Use a nickname and leave out personal information. A cookie identifies your browser so you can delete your own messages for up to 180 days. If you clear it or lose access to the device, contact us for help with removal. Where the form says comments are private to this browser, they stay in its local storage.</p></section><section><h2>Advertising and contact</h2><p>Zupilo uses Google AdSense and an authorized <code>ads.txt</code> publisher record to support free browser puzzles and strategy guides. Google and its partners may use cookies or storage to serve and measure ads in line with regional consent rules. Manage ad personalization in <a href="https://myadcenter.google.com/">Google My Ad Center</a> or learn more in <a href="https://policies.google.com/technologies/ads">Google’s advertising policies</a>. If you email us, we receive only the information you send. Use the <a href="/contact.html">contact page</a> for privacy questions.</p></section>'],
  ['/terms-of-service.html', 'Terms of use', 'Read the terms for using Zupilo guides, linking to articles and checking examples against your game or browser.', '',
    '<section><h2>Reading and linking</h2><p>Zupilo makes its guides available for personal reading. The writing and art remain the property of their respective owners. You may link to journal pages. Reuse beyond applicable exceptions requires permission.</p></section><section><h2>Examples and browser behavior</h2><p>Articles describe specific worked examples and general browser behavior. Game rules, device settings and browser interfaces can vary. Read the assumptions in an example and check relevant settings on your own device.</p></section><section><h2>Corrections</h2><p><a href="/contact.html">Contact Zupilo</a> if you believe a passage needs correction or a link is broken. The <a href="/editorial-policy.html">editorial policy</a> explains the approach to sources and updates.</p></section>']
];
for (const [path, title, description, active, body] of info) publish({ path, title, description, active, measure: active === 'about', crumbs: [[title, path]], main: `<article class="wrap info">${breadcrumbs([[title]])}<header class="page-intro"><p class="eyebrow">Zupilo</p><h1>${e(title)}</h1><p class="lead">${e(description)}</p></header><div class="prose">${body}</div></article>` });
publish({ path: '/404.html', title: 'Page not found', description: 'Find a free browser game or search illustrated guides on Zupilo.', index: false, measure: false, main: '<section class="wrap missing"><p class="eyebrow">404 · Page not found</p><h1>We couldn’t find that page.</h1><p class="lead">Choose a game to play or <a href="/guides.html">find a guide</a> by title or topic.</p><a class="button" href="/games.html">Browse games</a></section>' });
write('rss.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Zupilo journal</title><link>${origin}/</link><description>Browser puzzles, strategy and web know-how.</description><language>en</language>${ARTICLES.map(a => `<item><title>${e(a.title)}</title><link>${origin}${articleUrl(a)}</link><guid>${origin}${articleUrl(a)}</guid><description>${e(a.answer)}</description></item>`).join('')}</channel></rss>\n`);
write('site.webmanifest', JSON.stringify({ name: 'Zupilo', short_name: 'Zupilo', start_url: '/', display: 'standalone', theme_color: '#ffffff', background_color: '#fffcf8', icons: [{ src: '/assets/brand/zupilo-mark.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }, { src: '/assets/brand/zupilo-icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' }, { src: '/assets/brand/zupilo-icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }] }, null, 2) + '\n');
return pages;
}
