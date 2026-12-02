/* Static editorial pages. Keep every article readable without JavaScript. */
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { ARTICLES as ORIGINAL_ARTICLES } from './content.articles.mjs';
import { NEW_ARTICLES, ARTICLE_DETAILS } from './content.expansion.mjs';
import { EVIDENCE } from './content.evidence.mjs';
import { GAMES } from './content.games.mjs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const write = (path, contents) => {
  const file = new URL(path, import.meta.url);
  if (!existsSync(file) || readFileSync(file, 'utf8') !== contents) writeFileSync(file, contents);
};
const site = JSON.parse(read('site.json'));
const origin = `https://${site.domain}`;
const updated = '2026-11-29';
const displayDate = 'November 29, 2026';
const e = (value) => String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const json = (value) => JSON.stringify(value).replace(/</g, '\\u003c');
const articleUrl = (article) => `/guides/${article.slug}.html`;
const topics = [
  { slug: 'puzzle-mechanics', title: 'Puzzle mechanics', short: 'Puzzle strategy', description: 'Find the next move by understanding the board.', image: 'puzzle', color: 'lavender', paragraphs: [
    'A legal move and a useful move can be different things. Puzzle games ask you to manage something scarce, such as an empty bottle, an unvisited square or the last few moves on a counter. The guides in this collection make that resource visible before you spend it.',
    'Start with the empty-slot example if you like sorting games. Move to the match-three guide to compare guaranteed progress with a cascade that might change the board. Route planning introduces another constraint, where walking through a square can remove it from every future path.',
    'The examples describe their own rules. Check the rules on your board before carrying a tactic across to another game. Gravity, undo limits, legal transfers and the treatment of a failed move can all change which choice makes sense.'
  ] },
  { slug: 'controls-and-devices', title: 'Controls & devices', short: 'Controls & devices', description: 'Make touch, keyboard and browser settings work together.', image: 'controls', color: 'blue', paragraphs: [
    'Before judging a difficult round, check the input. A missed drag, an unfocused board or an arrow key that scrolls the page can make a clear idea fail on screen. This collection gives you small tests that isolate the control from the challenge.',
    'The touch guide compares tapping, dragging and swiping on the same device. The keyboard guide follows focus from the page into the board and back out again. The settings guide looks for visible labels, useful contrast and alternatives to fast or precise actions.',
    'Change one setting at a time and repeat the same move. That makes it easier to tell whether orientation, input or an in-game option changed the result. Keep a working setting until you have a reason to test another one.'
  ] },
  { slug: 'playing-on-the-web', title: 'Playing on the web', short: 'Browser essentials', description: 'Know what happens around the game, from saves to site permissions.', image: 'browser', color: 'mint', paragraphs: [
    'Your browser is part of the playing experience. It manages tabs, permissions, stored data and the page around a game. Knowing which part you are interacting with helps when progress disappears, a permission prompt appears or the page slows down.',
    'Begin with the first-play checklist for downloads and unexpected pop-ups. The save-data guide explains what to check before clearing a site or switching profiles. The performance guide takes a measured route through background activity, connection trouble and game settings.',
    'For a shared device, read the first-round guide together before committing to a session. Note where progress is kept, how to leave the page and which controls open something outside the board. Those details are easier to discover before the next level starts.'
  ] },
  { slug: 'editorial', title: 'From the editors', short: 'Editorial', description: 'How we explain games and choose details worth publishing.', image: 'puzzle', color: 'peach', paragraphs: [
    'Zupilo is a journal for readers who want to understand the decisions behind a round. Our articles focus on concrete situations, readable instructions and details you can use on your own device.',
    'A strategy explanation should name the rules it assumes. A technical guide should help you isolate a problem and point to relevant browser documentation. When a behavior depends on a particular game, we say what needs checking before applying the advice.',
    'Our editorial policy describes how we use examples, sources and AI assistance. Send a page link with a correction if a rule or browser setting needs attention. Clear reports help us update the right passage.'
  ] }
];
const searchTitles = {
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
const ARTICLES = [...ORIGINAL_ARTICLES, ...NEW_ARTICLES].map((article) => {
  const detail = ARTICLE_DETAILS[article.slug];
  if (!detail) throw new Error(`Missing article details for ${article.slug}`);
  const sections = [...article.sections, ...(detail.sections || [])];
  const evidence = EVIDENCE[article.slug];
  const evidenceText = evidence ? [evidence.heading, evidence.summary, evidence.html.replace(/<[^>]*>/g, ' ')].join(' ') : '';
  const words = [detail.answer, evidenceText, ...sections.flatMap(([title, paragraphs]) => [title, ...paragraphs]), ...detail.faq.flatMap(q => [q.question, q.answer])].join(' ').trim().split(/\s+/).length;
  const references = [...new Map([...detail.references, ...(evidence?.references || [])].map(ref => [ref.url, ref])).values()];
  return { ...article, ...detail, sections, references, evidence, words, minutes: Math.max(2, Math.ceil(words / 220)), topicData: topics.find(t => t.title === article.topic) };
});
const findArticle = (slug) => {
  const article = ARTICLES.find(a => a.slug === slug);
  if (!article) throw new Error(`Unknown article ${slug}`);
  return article;
};
const topicUrl = (topic) => `/topics/${topic.slug}.html`;
const artworks = {
  hero: { file: 'hero', width: 2160, height: 720, small: 1080, alt: 'A friendly kitten discovering a glowing puzzle in a lantern-lit garden' },
  puzzle: { file: 'puzzles', width: 1440, height: 960, small: 720, alt: 'A kitten beside a colorful puzzle board with one empty space' },
  controls: { file: 'controls', width: 1440, height: 960, small: 720, alt: 'A lavender controller and glowing touch screen in a twilight garden' },
  browser: { file: 'browser', width: 1440, height: 960, small: 720, alt: 'A glass browser window with a golden shield and a crystal save file' },
  sorting: { file: 'sorting', width: 1440, height: 960, small: 720, thumb: 360, alt: 'A kitten studying colored marbles and an empty glass sorting bottle' },
  saves: { file: 'saves', width: 1440, height: 960, small: 720, thumb: 360, alt: 'A saved jewel inside a violet browser window in a lantern-lit garden' },
  keyboard: { file: 'keyboard', width: 1440, height: 960, small: 720, thumb: 360, alt: 'A kitten beside lavender arrow keys surrounded by a glowing focus ring' }
};
function articleArt(article) {
  if (article.slug === 'sorting-puzzles') return artworks.sorting;
  if (article.slug === 'browser-game-save-data') return artworks.saves;
  if (article.slug === 'keyboard-controls-not-working') return artworks.keyboard;
  if (article.slug === 'a-parents-guide') return artworks.hero;
  if (article.topic === 'Controls & devices') return artworks.controls;
  return article.topic === 'Puzzle mechanics' ? artworks.puzzle : artworks.browser;
}
function picture(art, priority = false, sizes = '(max-width: 700px) 100vw, 33vw', eager = false) {
  const thumbnails = art.thumb ? `/assets/fantasy/${art.file}-thumb.webp ${art.thumb}w, ` : '';
  return `<img src="/assets/fantasy/${art.file}.webp" srcset="${thumbnails}/assets/fantasy/${art.file}-small.webp ${art.small}w, /assets/fantasy/${art.file}.webp ${art.width}w" sizes="${sizes}" width="${art.width}" height="${art.height}" alt="${e(art.alt)}" ${priority ? 'fetchpriority="high"' : eager ? 'loading="eager"' : 'loading="lazy"'} decoding="async">`;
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
const brand = '<a class="brand" href="/" aria-label="Zupilo home"><img src="/assets/brand/zupilo-logo-light.svg" width="248" height="74" alt=""></a>';
const author = { '@type': 'Organization', '@id': origin + '/#editorial', name: 'Zupilo Editorial', url: origin + '/about.html#editors' };
const organization = { '@type': 'Organization', '@id': origin + '/#organization', name: site.name, url: origin + '/', logo: { '@type': 'ImageObject', url: origin + '/assets/brand/zupilo-mark.svg' }, email: site.contact };
const website = { '@type': 'WebSite', '@id': origin + '/#website', name: site.name, url: origin + '/', inLanguage: 'en', publisher: { '@id': organization['@id'] }, description: 'Practical guides to puzzle thinking, browser controls and playing on the web.' };
const pages = [];

function nav(active) {
  const links = [['/', 'Home', 'home', 'home'], ['/games.html', 'Games', 'games', 'gamepad'], ['/guides.html', 'Guides', 'guides', 'book'], ['/topics.html', 'Topics', 'topics', 'grid'], ['/about.html', 'About', 'about', 'info']];
  return `<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><div class="wrap header-wrap">${brand}
<button class="menu-toggle" id="menu-toggle" type="button" aria-label="Menu" aria-controls="main-nav header-search" aria-expanded="false">${uiIcon('menu')}</button>
<nav id="main-nav" aria-label="Main navigation">${links.map(([url, label, id, icon]) => `<a href="${url}"${active === id ? ' aria-current="page"' : ''}>${uiIcon(icon)}<span>${label}</span></a>`).join('')}</nav>
<form class="header-search" id="header-search" action="/guides.html" role="search"><label for="site-query" class="visually-hidden">Search the journal</label><input id="site-query" name="q" type="search" placeholder="Search guides…"><button type="submit" aria-label="Search">${uiIcon('search')}</button></form>
</div></header>`;
}

function footer() {
  return `<footer class="site-footer"><div class="wrap"><div class="footer-main"><div>${brand}<p>Practical guides and<br> calm browser puzzles.</p></div>
<div><p class="footer-label">Explore</p><nav aria-label="Footer navigation"><a href="/games.html">Playable games</a><a href="/guides.html">All guides</a><a href="/topics.html">Browse topics</a><a href="/about.html">About Zupilo</a></nav></div>
<div><p class="footer-label">Information</p><nav aria-label="Editorial and legal"><a href="/editorial-policy.html">Editorial policy</a><a href="/contact.html">Contact & corrections</a><a href="/privacy-policy.html">Privacy</a><a href="/terms-of-service.html">Terms</a></nav></div>
<div class="footer-description"><p class="footer-label">The Zupilo journal</p><p>Original browser puzzle games, strategy guides and a closer look at how we play.</p></div></div>
<div class="footer-bottom"><span>© 2026 Zupilo</span><span>Independent browser games & guides</span><a href="/rss.xml">RSS feed</a></div></div></footer>`;
}
function analyticsTag() {
  return `<script>
window.dataLayer=window.dataLayer||[];
function gtag(){window.dataLayer.push(arguments);}
gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
gtag('js',new Date());
gtag('config',${json(site.analytics)},{allow_google_signals:false,allow_ad_personalization_signals:false});
</script><script async src="https://www.googletagmanager.com/gtag/js?id=${e(site.analytics)}"></script>`;
}
function breadcrumbs(items) {
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li>${items.map(([name, path]) => `<li>${path ? `<a href="${path}">${e(name)}</a>` : `<span aria-current="page">${e(name)}</span>`}</li>`).join('')}</ol></nav>`;
}
function publish({ path, title, description, main, active = '', index = true, measure = true, schema = [], crumbs = [], type = 'website', art, evidence = false, gamesCss = false, moduleScript = '' }) {
  const canonical = origin + path;
  const pageType = path === '/about.html' ? 'AboutPage' : path === '/contact.html' ? 'ContactPage' : path === '/guides.html' || path === '/games.html' || path.startsWith('/topics') ? 'CollectionPage' : 'WebPage';
  const webPage = { '@type': pageType, '@id': canonical + '#webpage', name: title, description, url: canonical, inLanguage: 'en', isPartOf: { '@id': website['@id'] }, ...(crumbs.length ? { breadcrumb: { '@id': canonical + '#breadcrumb' } } : {}) };
  const trail = { '@type': 'BreadcrumbList', '@id': canonical + '#breadcrumb', itemListElement: [['Home', '/'], ...crumbs].map(([name, route], i) => ({ '@type': 'ListItem', position: i + 1, name, item: origin + route })) };
  const graph = [organization, author, website, webPage, ...schema, ...(crumbs.length ? [trail] : [])];
  write(path === '/' ? 'index.html' : path.slice(1), `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${e(title)} | Zupilo</title><meta name="description" content="${e(description)}"><meta name="theme-color" content="#332054">
<meta name="robots" content="${index ? 'index, follow, max-image-preview:large' : 'noindex, follow'}">
${index ? `<link rel="canonical" href="${canonical}">` : ''}
<link rel="icon" href="/assets/brand/zupilo-mark.svg" type="image/svg+xml"><link rel="manifest" href="/site.webmanifest">

<link rel="preload" href="/assets/fonts/outfit-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/portal.css">${evidence ? '<link rel="stylesheet" href="/assets/css/evidence.css">' : ''}${gamesCss ? '<link rel="stylesheet" href="/assets/css/games.css">' : ''}<link rel="alternate" type="application/rss+xml" title="Zupilo journal" href="/rss.xml">
<meta property="og:site_name" content="Zupilo"><meta property="og:locale" content="en_US"><meta property="og:type" content="${type}"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(description)}"><meta property="og:url" content="${canonical}">
${art ? `<meta property="og:image" content="${origin}/assets/fantasy/${art.file}.webp"><meta property="og:image:alt" content="${e(art.alt)}">` : ''}
<meta name="twitter:card" content="${art ? 'summary_large_image' : 'summary'}"><meta name="twitter:title" content="${e(title)}"><meta name="twitter:description" content="${e(description)}">
${art ? `<meta name="twitter:image" content="${origin}/assets/fantasy/${art.file}.webp">` : ''}
${index ? `<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': graph })}</script>` : ''}
${index ? `<meta name="google-adsense-account" content="${e(site.publisher)}">` : ''}
${measure ? analyticsTag() : ''}
<script src="/assets/js/journal.js" defer></script>${moduleScript ? `<script type="module" src="${e(moduleScript)}"></script>` : ''}
</head><body class="${path === '/' ? 'home-page' : 'inner-page'}">${nav(active)}<main id="main" tabindex="-1">${main}</main>${footer()}</body></html>
`);
  if (index) pages.push(canonical);
}
const cardTitles = {
  'sorting-puzzles': 'Why keep an empty bottle?',
  'touch-controls-portrait-vs-landscape': 'Find your touch',
  'keyboard-controls-not-working': 'Where do your keys go?',
  'browser-game-save-data': 'Keep your progress',
  'a-parents-guide': 'A first round, together'
};
function card(article, featured = false) {
  const sizes = featured ? '(max-width: 680px) 280px, (max-width: 920px) 44vw, (min-width: 1600px) 350px, 23vw' : '(max-width: 680px) calc(100vw - 80px), (max-width: 920px) 44vw, (min-width: 1600px) 440px, 29vw';
  return `<article class="story${featured ? ' story-featured' : ''}" data-search="${e([article.title, article.description, article.topic, article.answer].join(' ').toLowerCase())}">
<a class="story-photo" href="${articleUrl(article)}" tabindex="-1" aria-hidden="true">${picture(articleArt(article), false, sizes)}<span class="story-open">${uiIcon('book')}</span></a>
<div class="story-body"><a class="category" href="${topicUrl(article.topicData)}">${e(article.topicData.short)}</a>
<h3><a href="${articleUrl(article)}">${e(featured ? cardTitles[article.slug] || article.title : article.title)}</a></h3>
<p>${e(article.description)}</p><div class="story-meta"><span>Zupilo Editorial</span><span>${article.minutes} min read</span></div></div></article>`;
}
function sectionHeader(title, label, link = '') {
  return `<div class="section-title"><div>${label ? `<p class="eyebrow">${label}</p>` : ''}<h2>${title}</h2></div>${link}</div>`;
}
function topicTiles() {
  return topics.map(t => `<a class="topic-tile ${t.color}" href="${topicUrl(t)}"><h3>${t.short}</h3><p>${t.description}</p><span class="topic-count">${ARTICLES.filter(a => a.topic === t.title).length} ${ARTICLES.filter(a => a.topic === t.title).length === 1 ? 'guide' : 'guides'}</span></a>`).join('');
}
const publisherRecord = `google.com, ${site.publisher.slice(3)}, DIRECT, f08c47fec0942fa0`;
if (read('ads.txt').trim() !== publisherRecord) throw new Error('Publisher and ads.txt must match');
for (const retired of ['hyper-feed/', 'g/', 'c/', 't/', 'assets/relay/', 'play.html', 'games.json', 'games/relay-garden.html']) {
  if (existsSync(new URL(retired, import.meta.url))) throw new Error(`Remove retired game content before building: ${retired}`);
}
for (const dir of ['guides/', 'topics/', 'games/', 'assets/games/']) mkdirSync(new URL(dir, import.meta.url), { recursive: true });
const liveGamePages = new Set(GAMES.map(g => `${g.slug}.html`));
for (const file of readdirSync(new URL('games/', import.meta.url)).filter(f => f.endsWith('.html'))) {
  if (!liveGamePages.has(file)) unlinkSync(new URL(`games/${file}`, import.meta.url));
}
const gameUrl = (game) => `/games/${game.slug}.html`;
const findGame = (slug) => {
  const game = GAMES.find(g => g.slug === slug);
  if (!game) throw new Error(`Unknown game ${slug}`);
  return game;
};
function gameMotifArt(game) {
  const common = 'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 110" fill="none" aria-hidden="true"';
  const arts = {
    flask: `<svg ${common}><rect width="160" height="110" rx="18" fill="url(#fbg)"/><defs><linearGradient id="fbg" x1="20" y1="0" x2="140" y2="110"><stop stop-color="#5b21b6"/><stop offset="1" stop-color="#312e81"/></linearGradient></defs><path d="M48 22h16l6 14v46a14 14 0 0 1-28 0V36l6-14Z" stroke="#f5e9ff" stroke-width="3" fill="#a78bfa55"/><path d="M52 58h20v24a10 10 0 0 1-20 0V58Z" fill="#f0abfc"/><path d="M96 22h16l6 14v46a14 14 0 0 1-28 0V36l6-14Z" stroke="#f5e9ff" stroke-width="3" fill="#c4b5fd44"/><path d="M100 46h20v36a10 10 0 0 1-20 0V46Z" fill="#67e8f9"/><circle cx="128" cy="28" r="5" fill="#fde68a"/></svg>`,
    sight: `<svg ${common}><rect width="160" height="110" rx="18" fill="#1e1b4b"/><g stroke="#c4b5fd" stroke-width="2"><circle cx="46" cy="38" r="10" fill="#6366f1"/><circle cx="86" cy="38" r="10" fill="#6366f1"/><circle cx="126" cy="38" r="10" fill="#f472b6"/><circle cx="46" cy="78" r="10" fill="#f472b6"/><circle cx="86" cy="78" r="10" fill="#6366f1"/><circle cx="126" cy="78" r="10" fill="#6366f1"/><path d="M46 38h40M86 38h40M46 38v40M86 38v40"/></g><text x="80" y="44" text-anchor="middle" fill="#fff" font-size="11" font-family="Outfit,sans-serif" font-weight="800">2</text></svg>`,
    binary: `<svg ${common}><rect width="160" height="110" rx="18" fill="#3b0764"/><g><rect x="28" y="24" width="44" height="28" rx="8" fill="#fbbf24"/><rect x="88" y="24" width="44" height="28" rx="8" fill="#c4b5fd"/><rect x="28" y="62" width="44" height="28" rx="8" fill="#c4b5fd"/><rect x="88" y="62" width="44" height="28" rx="8" fill="#fbbf24"/><circle cx="50" cy="38" r="6" fill="#7c2d12"/><path d="M102 32c6 0 10 8 8 12s-10 2-12-2 0-10 4-10Z" fill="#4c1d95"/></g></svg>`,
    nonogram: `<svg ${common}><rect width="160" height="110" rx="18" fill="#4c1d95"/><g fill="#f5d0fe">${[[40,34],[58,34],[76,34],[58,52],[40,70],[58,70],[76,70],[94,52]].map(([x,y]) => `<rect x="${x}" y="${y}" width="16" height="16" rx="3"/>`).join('')}</g><g fill="#ffffff33">${[[40,52],[76,52],[94,34],[94,70]].map(([x,y]) => `<rect x="${x}" y="${y}" width="16" height="16" rx="3"/>`).join('')}</g></svg>`,
    untangle: `<svg ${common}><rect width="160" height="110" rx="18" fill="#831843"/><path d="M36 78C58 30 102 30 124 78" stroke="#fb7185" stroke-width="3"/><path d="M40 40c30 50 60 50 90 0" stroke="#f9a8d4" stroke-width="3"/><circle cx="36" cy="78" r="8" fill="#fde68a"/><circle cx="124" cy="78" r="8" fill="#fde68a"/><circle cx="40" cy="40" r="8" fill="#f5d0fe"/><circle cx="130" cy="40" r="8" fill="#f5d0fe"/><circle cx="80" cy="56" r="8" fill="#fff"/></svg>`,
    crystal: `<svg ${common}><rect width="160" height="110" rx="18" fill="#581c87"/><g>${[[34,28,'#f472b6'],[70,28,'#67e8f9'],[106,28,'#fde68a'],[34,64,'#a78bfa'],[70,64,'#f472b6'],[106,64,'#67e8f9']].map(([x,y,c]) => `<rect x="${x}" y="${y}" width="28" height="28" rx="8" fill="${c}"/>`).join('')}</g></svg>`,
    flood: `<svg ${common}><rect width="160" height="110" rx="18" fill="#134e4a"/><g>${[[24,24],[52,24],[80,24],[108,24],[24,52],[52,52],[80,52],[108,52],[24,80],[52,80],[80,80],[108,80]].map(([x,y],i) => `<rect x="${x}" y="${y}" width="24" height="24" rx="5" fill="${i < 5 ? '#2dd4bf' : (i < 8 ? '#5eead4aa' : '#115e59')}"/>`).join('')}</g></svg>`,
    block: `<svg ${common}><rect width="160" height="110" rx="18" fill="#1e1b4b"/><g fill="#a78bfa"><rect x="58" y="18" width="18" height="18" rx="3"/><rect x="40" y="36" width="54" height="18" rx="3"/></g><g fill="#f0abfc99">${[0,1,2,3,4].map(i => `<rect x="${40+i*14}" y="70" width="12" height="12" rx="2"/>`).join('')}</g><rect x="112" y="36" width="18" height="46" rx="3" fill="#fde68a88"/></svg>`,
    slide: `<svg ${common}><rect width="160" height="110" rx="18" fill="#5b21b6"/><g font-family="Outfit,sans-serif" font-weight="800" font-size="14" text-anchor="middle">${[[30,28,1],[62,28,2],[94,28,3],[30,60,4],[62,60,''],[94,60,5],[30,92,6],[62,92,7],[94,92,8]].map(([x,y,n]) => `<rect x="${x}" y="${y-18}" width="28" height="28" rx="7" fill="${n===''?'#0000':'#ddd6fe'}" stroke="#c4b5fd" stroke-width="2"/>${n===''?'':`<text x="${x+14}" y="${y+2}" fill="#4c1d95">${n}</text>`}`).join('')}</g></svg>`,
    merge: `<svg ${common}><rect width="160" height="110" rx="18" fill="#7c2d12"/><g font-family="Outfit,sans-serif" font-weight="800" font-size="13" text-anchor="middle" fill="#431407"><rect x="28" y="24" width="44" height="28" rx="8" fill="#ffedd5"/><text x="50" y="43">2</text><rect x="88" y="24" width="44" height="28" rx="8" fill="#fed7aa"/><text x="110" y="43">4</text><rect x="28" y="62" width="44" height="28" rx="8" fill="#fdba74"/><text x="50" y="81">8</text><rect x="88" y="62" width="44" height="28" rx="8" fill="#fbbf24"/><text x="110" y="81">16</text></g></svg>`
  };
  return arts[game.motif] || arts.flask;
}

function gameCard(game, eager = false) {
  return `<article class="puzzle-tile game-card motif-${e(game.motif)}" data-category="${e(game.category)}" data-search="${e([game.title, game.tagline, game.description, game.category, game.genre, ...(game.traits || [])].join(' ').toLowerCase())}" style="--tile-accent:${e(game.accent)}">
<a class="puzzle-tile-link" href="${gameUrl(game)}">
<span class="puzzle-tile-art" aria-hidden="true">${gameMotifArt(game)}</span>
<span class="puzzle-tile-body">
<span class="puzzle-tile-kicker"><span>${e(game.category)}</span><span>${e(game.genre)}</span></span>
<strong class="puzzle-tile-title">${e(game.title)}</strong>
<span class="puzzle-tile-tagline">${e(game.tagline)}</span>
<span class="puzzle-tile-desc">${e(game.description)}</span>
<span class="puzzle-tile-traits">${(game.traits || []).map(t => `<span>${e(t)}</span>`).join('')}</span>
<span class="puzzle-tile-cta">Play in browser</span>
</span>
</a></article>`;
}

const sortingDiagram = `<figure class="sorting-diagram" aria-label="Worked sorting example with four bottles">
<div class="diagram-heading"><span>THE OPENING POSITION</span><span>2 pieces per bottle</span></div>
<div class="bottles">
<div class="bottle-group"><div class="bottle"><span class="piece piece-blue">Blue</span><span class="piece piece-red">Red</span></div><strong>A</strong></div>
<div class="bottle-group"><div class="bottle"><span class="piece piece-red">Red</span><span class="piece piece-blue">Blue</span></div><strong>B</strong></div>
<div class="bottle-group"><div class="bottle bottle-empty"><span>Empty</span></div><strong>C</strong></div>
<div class="bottle-group"><div class="bottle bottle-empty"><span>Empty</span></div><strong>D</strong></div>
</div><figcaption>Move one top piece onto a matching color or into an empty bottle. Keep a spare space for what comes next.</figcaption></figure>`;
const sortingTable = '<div class="example-table" role="region" aria-label="Sorting example before and after" tabindex="0"><table><caption>Three moves, with bottle D still free</caption><thead><tr><th scope="col">Bottle</th><th scope="col">Before, top to bottom</th><th scope="col">After the three moves</th></tr></thead><tbody><tr><th scope="row">A</th><td>Blue, red</td><td>Red, red</td></tr><tr><th scope="row">B</th><td>Red, blue</td><td>Empty</td></tr><tr><th scope="row">C</th><td>Empty</td><td>Blue, blue</td></tr><tr><th scope="row">D</th><td>Empty</td><td>Empty</td></tr></tbody></table></div>';

const subjects = [
  { label: 'All guides', href: '/guides.html', icon: 'book', id: 'all' },
  { label: 'Puzzles', href: '/topics/puzzle-mechanics.html', icon: 'puzzle' },
  { label: 'Controls', href: '/topics/controls-and-devices.html', icon: 'controller' },
  { label: 'Browser basics', href: '/topics/playing-on-the-web.html', icon: 'globe' },
  { label: 'For families', href: '/guides/a-parents-guide.html', icon: 'heart' },
  { label: 'Our journal', href: '/topics/editorial.html', icon: 'quill' }
];
const quickReads = [
  ['keyboard-controls-not-working', 'Keyboard focus', 'controller'],
  ['browser-game-lag', 'A smoother session', 'globe'],
  ['plan-a-puzzle-route', 'Plan your path', 'puzzle'],
  ['timed-vs-move-limited-puzzles', 'Make moves count', 'book'],
  ['accessible-browser-game-settings', 'Play comfortably', 'heart'],
  ['are-free-browser-games-safe', 'Before you begin', 'quill']
];
publish({ path: '/', title: 'Browser game guides, puzzle strategy & better play', description: 'Discover the joy in browser games. Explore thoughtful guides to puzzles, comfortable controls, browser saves and your next clever move.', active: 'home', art: artworks.hero, gamesCss: true, main: `
<section class="hero" data-hero aria-label="Zupilo discoveries" aria-roledescription="carousel">
<div class="hero-scenes">
  <div class="hero-scene hero-scene-garden is-active" data-hero-slide role="group" aria-label="Lantern garden">${picture(artworks.hero, true, '(max-width: 680px) 1680px, 100vw')}</div>
  <div class="hero-scene hero-scene-puzzle" data-hero-slide role="group" aria-label="Puzzle discoveries" hidden>${picture(artworks.puzzle, false, '100vw')}</div>
  <div class="hero-scene hero-scene-controls" data-hero-slide role="group" aria-label="Comfortable controls" hidden>${picture(artworks.controls, false, '100vw')}</div>
</div>
<div class="hero-content wrap"><div class="hero-copy"><p class="hero-eyebrow">Browser game guides & ideas</p><h1>Find your next<br> <em>little wonder.</em></h1><p class="hero-description">Thoughtful guides for playful minds.<br> Discover the joy behind every clever move.</p><div class="hero-actions"><a class="button button-gold" href="/guides.html">${uiIcon('book')}<span>Explore the guides</span></a><a class="hero-secondary" href="/topics.html">Find your topic</a></div></div></div>
<div class="hero-controls" data-hero-controls hidden><button type="button" data-hero-step="-1" aria-label="Previous scene">${uiIcon('left')}</button><div class="hero-dots">${['Lantern garden','Puzzle discoveries','Comfortable controls'].map((label,i) => `<button type="button" data-hero-index="${i}" aria-pressed="${i===0}" aria-label="Show ${label}"></button>`).join('')}</div><button type="button" data-hero-step="1" aria-label="Next scene">${uiIcon('right')}</button><button class="hero-pause" type="button" data-hero-pause aria-pressed="false">Pause rotation</button></div>
<span class="visually-hidden" data-hero-status role="status" aria-live="polite"></span>
</section>
<div class="main-panel">
<nav class="subject-nav" aria-label="Explore guide subjects">${subjects.map((subject,i) => `<a class="subject-link${i===0 ? ' is-selected' : ''}" href="${subject.href}"><span class="subject-icon icon-${subject.icon}" aria-hidden="true"></span><span>${subject.label}</span></a>`).join('')}</nav>
<section class="section-block editor-picks" aria-labelledby="reading-heading">${sectionHeader('<span id="reading-heading">Editor’s picks</span>', '', '<a class="text-link" href="/guides.html">View all guides</a>')}<div class="stories stories-featured">${['sorting-puzzles','keyboard-controls-not-working','browser-game-save-data','a-parents-guide'].map(findArticle).map(a => card(a, true)).join('')}</div></section>
<section class="section-block game-picks" aria-labelledby="games-heading">${sectionHeader('<span id="games-heading">Cozy casual H5 games</span>', '10 healing self-hosted games', '<a class="text-link" href="/games.html">Play all 10 games</a>')}<div class="puzzle-catalog puzzle-catalog-home">${['cozy-blocks','bus-parade','sand-boxes','pastel-cats','carnival-cannon','calm-beads'].map(findGame).map(g => gameCard(g, true)).join('')}</div></section>
<section class="section-block quick-section" aria-labelledby="quick-heading">${sectionHeader('<span id="quick-heading">Quick reads</span>', '', '<a class="text-link" href="/guides.html">More to explore</a>')}<div class="quick-reads">${quickReads.map(([slug,label,icon]) => `<a class="quick-read" href="${articleUrl(findArticle(slug))}"><span class="quick-icon subject-icon icon-${icon}" aria-hidden="true"></span><strong>${label}</strong><span>${findArticle(slug).minutes} min read</span></a>`).join('')}</div></section>
<section class="section-block topic-section" aria-labelledby="topics-heading">${sectionHeader('<span id="topics-heading">Follow your curiosity</span>', '', '<a class="text-link" href="/topics.html">Browse topics</a>')}<div class="topic-grid">${topicTiles()}</div></section>
<section class="editor-note"><div><p class="eyebrow">Made for curious players</p><h2>A little more understanding.<br> A little more joy.</h2></div><div><p>Clear examples, helpful answers and a closer look at the little details that make play feel good.</p><a class="text-link" href="/editorial-policy.html">Meet the Zupilo journal</a></div></section>
</div>` });

const itemList = (articles) => ({ '@type': 'ItemList', itemListElement: articles.map((a, i) => ({ '@type': 'ListItem', position: i + 1, name: a.title, url: origin + articleUrl(a) })) });
publish({ path: '/guides.html', title: 'Browser game guides & puzzle strategy', description: 'Find guides to sorting puzzles, match-three choices, browser saves, keyboard controls and accessible settings. Search all Zupilo articles.', active: 'guides', crumbs: [['Guides', '/guides.html']], schema: [itemList(ARTICLES)], main: `
<div class="wrap library">${breadcrumbs([['Guides']])}<header class="page-intro"><p class="eyebrow">The Zupilo journal</p><h1>Find your next good read.</h1><p class="lead">Practical explanations for the moves on the board and the browser around it.</p></header>
<form class="guide-search" id="find" action="/guides.html" role="search"><label for="guide-query">Find a guide</label><div><input id="guide-query" type="search" name="q" placeholder="Try “keyboard”, “saves” or “puzzles”…" autocomplete="off"><button class="button" type="submit">Search</button></div><p id="search-status" role="status">${ARTICLES.length} guides to explore</p></form>
<nav class="topic-pills" aria-label="Guide topics"><a href="/guides.html" aria-current="page">All guides</a>${topics.map(t => `<a href="${topicUrl(t)}">${t.short}</a>`).join('')}</nav>
<div class="stories" id="guide-results">${ARTICLES.map(a => card(a)).join('')}</div><div id="search-empty" class="search-empty" hidden><h2>No guides found</h2><p>Try a broader word, such as “controls” or “browser”.</p><button class="button" id="clear-search" type="button">Show all guides</button></div></div>` });

publish({ path: '/topics.html', title: 'Explore puzzle thinking, controls & browser essentials', description: 'Browse Zupilo’s guide collections for puzzle mechanics, controls and devices, playing on the web, and editorial practice.', active: 'topics', crumbs: [['Topics', '/topics.html']], main: `
<div class="wrap library">${breadcrumbs([['Topics']])}<header class="page-intro"><p class="eyebrow">Browse by interest</p><h1>A question worth exploring.</h1><p class="lead">Follow a question. Find a collection of explanations that work together.</p></header><div class="topic-grid topic-index">${topicTiles()}</div></div>` });
for (const topic of topics) {
  const collection = ARTICLES.filter(a => a.topic === topic.title);
  publish({ path: topicUrl(topic), title: topic.short + ' guides', description: topic.description + ' Read practical Zupilo explanations and worked examples.', active: 'topics', crumbs: [['Topics', '/topics.html'], [topic.short, topicUrl(topic)]], schema: [itemList(collection)], main: `
<div class="wrap library">${breadcrumbs([['Topics', '/topics.html'], [topic.short]])}<header class="page-intro"><p class="eyebrow">A Zupilo collection</p><h1>${e(topic.short)}</h1><p class="lead">${topic.description}</p></header><div class="collection-intro"><p>${topic.paragraphs[0]}</p><details><summary>About this collection</summary>${topic.paragraphs.slice(1).map(p => `<p>${p}</p>`).join('')}</details></div><div class="stories">${collection.map(a => card(a)).join('')}</div></div>` });
}

for (const article of ARTICLES) {
  const path = articleUrl(article);
  const sectionId = (i) => 'section-' + i;
  const related = article.related.map(findArticle);
  const art = articleArt(article);
  const schema = { '@type': 'Article', '@id': origin + path + '#article', headline: article.title, description: article.description, abstract: article.answer, inLanguage: 'en', articleSection: article.topic, author: { '@id': author['@id'] }, publisher: { '@id': organization['@id'] }, mainEntityOfPage: { '@id': origin + path + '#webpage' }, image: origin + '/assets/fantasy/' + art.file + '.webp', dateModified: updated, wordCount: article.words, citation: article.references.map(r => r.url) };
  publish({ path, title: searchTitles[article.slug], description: article.description, active: 'guides', type: 'article', art, evidence: !!article.evidence, schema: [schema], crumbs: [['Guides', '/guides.html'], [article.topicData.short, topicUrl(article.topicData)], [article.title, path]], main: `
<div class="reading-progress" aria-hidden="true"><span id="reading-progress"></span></div>
<article class="wrap article-shell">${breadcrumbs([['Guides', '/guides.html'], [article.topicData.short, topicUrl(article.topicData)], [article.title]])}
<header class="article-header"><a class="category" href="${topicUrl(article.topicData)}">${article.topicData.short}</a><h1>${e(article.title)}</h1><p class="lead">${e(article.description)}</p><div class="article-byline"><a href="/about.html#editors">By Zupilo Editorial</a><span>Updated <time datetime="${updated}">${displayDate}</time></span><span>${article.minutes} min read</span><button class="copy-link" type="button">Copy link</button><span class="copy-status" role="status"></span></div></header>

<section class="quick-answer article-summary" id="quick-answer" aria-label="The short answer"><p class="eyebrow">The short answer</p><p>${e(article.answer)}</p></section>
<figure class="article-cover">${picture(art, true, '(max-width: 700px) 100vw, 75vw')}<figcaption>Illustration · Zupilo</figcaption></figure>
<div class="article-layout"><aside class="article-toc" aria-label="On this page"><p>In this guide</p><nav><a href="#quick-answer">The short answer</a>${article.evidence ? `<a href="#worked-example">${e(article.evidence.heading)}</a>` : ''}${article.sections.map(([title], i) => `<a href="#${sectionId(i)}">${e(title)}</a>`).join('')}<a href="#questions">Common questions</a><a href="#sources">${article.references.length ? 'Sources & further reading' : 'About the examples'}</a></nav></aside>
<div class="prose">${article.evidence ? `<section class="evidence-section evidence-block" id="worked-example" aria-labelledby="worked-example-heading"><p class="eyebrow">An original Zupilo explainer</p><h2 id="worked-example-heading">${e(article.evidence.heading)}</h2><p>${e(article.evidence.summary)}</p>${article.evidence.html}</section>` : ''}
<section class="takeaways"><h2>Keep these in mind</h2><ul>${article.takeaways.map(t => `<li>${e(t)}</li>`).join('')}</ul></section>
${article.sections.map(([title, paragraphs], i) => `<section class="article-section" id="${sectionId(i)}"><h2>${e(title)}</h2>${paragraphs.map(p => `<p>${e(p)}</p>`).join('')}${article.slug === 'sorting-puzzles' && i === 0 ? sortingDiagram : ''}${article.slug === 'sorting-puzzles' && i === 1 ? sortingTable : ''}</section>`).join('')}
<section id="questions" class="faq"><h2>Common questions</h2>${article.faq.map(q => `<details><summary>${e(q.question)}</summary><p>${e(q.answer)}</p></details>`).join('')}</section>
<section id="sources" class="sources"><h2>${article.references.length ? 'Sources & further reading' : 'About the examples'}</h2><p>${article.references.length ? 'The technical explanations in this guide draw on the official browser and accessibility documentation below.' : 'This guide uses constructed examples with their own starting conditions and rules. Follow those assumptions when checking each step, then compare them with the rules of your game.'}</p><ul>${article.references.map(r => `<li><a href="${e(r.url)}" rel="noopener noreferrer">${e(r.title)}</a></li>`).join('')}</ul></section>
<div class="correction-note"><p>Spotted a rule or setting that needs checking? <a href="/contact.html">Send a correction</a> with this page’s address.</p><a href="/editorial-policy.html">Read our editorial policy</a></div></div></div>
</article><section class="wrap section-block related">${sectionHeader('Keep exploring', 'Related reading')}<div class="stories stories-two">${related.map(a => card(a)).join('')}</div></section>` });
}

const gameList = { '@type': 'ItemList', itemListElement: GAMES.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.title, url: origin + gameUrl(g) })) };
const gameCategories = [...new Set(GAMES.map(g => g.category))];
publish({ path: '/games.html', title: 'Free cozy casual H5 games in your browser', description: 'Play ten healing self-hosted H5 games with soft rewards, optional thank-you doubles, clear rules and calm juice—no download required.', active: 'games', gamesCss: true, crumbs: [['Games', '/games.html']], schema: [gameList], main: `
<div class="wrap library games-library">${breadcrumbs([['Games']])}
<header class="page-intro games-intro">
  <p class="eyebrow">Zupilo playable puzzles</p>
  <h1>Calm boards with real rules—hosted here, explained here.</h1>
  <p class="lead">Ten self-hosted HTML5 puzzles. No downloads, no third-party iframes, no trademarked clones. Each board ships with static rules, accessibility notes, a worked moment, and links into our strategy guides.</p>
</header>
<section class="games-promise" aria-label="What makes these games different">
  <article><h2>Self-hosted</h2><p>Every engine lives under www.zupilo.net. Play stays on this origin with local saves—nothing wrapped in an outside frame.</p></article>
  <article><h2>Paired with guides</h2><p>Sorting, move budgets, keyboard focus and browser saves already have journal articles. Each game points back to the matching explanation.</p></article>
  <article><h2>Built to read</h2><p>Below every board you get how-to copy, controls, strategy, a worked moment and FAQ in plain HTML—readable even if scripts are off.</p></article>
</section>
<div class="topic-pills game-filter-pills" role="group" aria-label="Filter games by category"><button type="button" class="filter-pill is-active" data-game-filter="all" aria-pressed="true">All games (${GAMES.length})</button>${gameCategories.map(cat => `<button type="button" class="filter-pill" data-game-filter="${e(cat)}" aria-pressed="false">${e(cat)} (${GAMES.filter(g => g.category === cat).length})</button>`).join('')}</div>
<div class="puzzle-catalog" id="game-catalog">${GAMES.map(g => gameCard(g, true)).join('')}</div>
<section class="games-editorial-note" aria-labelledby="games-how-heading">
  <div>
    <p class="eyebrow">How we choose boards</p>
    <h2 id="games-how-heading">Family-friendly logic first.</h2>
  </div>
  <div>
    <p>We prefer deduction, sorting and short spatial puzzles over violence, gambling skins or fake download buttons. Titles avoid protected trademarks. Visual themes follow the lantern-garden journal so the playable catalog still feels like Zupilo—not a pasted demo folder.</p>
    <p>Want the thinking behind a move? Start in the <a href="/guides.html">guides</a>, then return here to practice on a live board.</p>
  </div>
</section>
</div>` });

for (const game of GAMES) {
  const path = gameUrl(game);
  const art = artworks[game.cover] || artworks.puzzle;
  const relatedGuideCards = game.relatedGuides.map(findArticle);
  const otherGames = GAMES.filter(g => g.slug !== game.slug).slice(0, 3);
  const gameSchema = {
    '@type': 'VideoGame',
    '@id': origin + path + '#game',
    name: game.title,
    description: game.description,
    url: origin + path,
    genre: game.genre,
    gamePlatform: 'Web browser',
    applicationCategory: 'Game',
    operatingSystem: 'Any modern browser',
    inLanguage: 'en',
    image: origin + '/assets/fantasy/' + art.file + '.webp',
    publisher: { '@id': organization['@id'] },
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', availability: 'https://schema.org/InStock' }
  };
  publish({
    path,
    title: `Play ${game.title} online — rules & strategy`,
    description: game.description,
    active: 'games',
    art,
    gamesCss: true,
    moduleScript: `/assets/games/${game.slug}.mjs`,
    crumbs: [['Games', '/games.html'], [game.title, path]],
    schema: [gameSchema],
    main: `
<article class="wrap game-shell motif-${e(game.motif)}" style="--game-accent:${e(game.accent)}">
  ${breadcrumbs([['Games', '/games.html'], [game.title]])}
  <header class="game-header">
    <div class="game-header-top">
      <span class="game-kicker">${e(game.category)} · ${e(game.genre)}</span>
      <span class="game-host-badge">Self-hosted on Zupilo</span>
    </div>
    <h1>${e(game.title)}</h1>
    <p class="game-tagline">${e(game.tagline)}</p>
    <p class="lead">${e(game.description)}</p>
    <ul class="game-trait-row">${(game.traits || []).map(t => `<li>${e(t)}</li>`).join('')}</ul>
    <p class="game-controls-line"><strong>Controls:</strong> ${e(game.controlsSummary)}</p>
    <p class="game-jump"><a href="#game-stage">Jump to the board</a> · <a href="#how-to-play">How to play</a> · <a href="#worked-moment">Worked moment</a></p>
  </header>

  <section class="game-stage-wrap is-phone-stage" id="game-stage" aria-label="${e(game.title)} playable board">
    <div class="game-stage-layout">
      <aside class="game-stage-ads" aria-label="Sponsored">
        <p class="game-ad-label">Sponsored</p>
        <div class="game-ad-slot game-ad-slot-sky" id="game-ad-left-sky" data-ad-slot="game-stage-left-sky"></div>
        <div class="game-ad-slot game-ad-slot-box" id="game-ad-left-box" data-ad-slot="game-stage-left-box"></div>
      </aside>
      <div class="game-stage-phone">
        <div class="game-stage-label"><span>Phone play</span><span>Portrait · Touch-first · Local save</span></div>
        <div id="game-root" class="game-root" data-game="${e(game.slug)}">
          <div class="game-loading">
            <p>Loading ${e(game.title)}…</p>
            <noscript><p>JavaScript is required to play the interactive board. You can still read all rules, controls and strategy advice below.</p></noscript>
          </div>
        </div>
      </div>
    </div>
  </section>

  <div class="game-editorial-grid">
    <div class="prose game-prose">
      <section class="quick-answer game-rules-card">
        <p class="eyebrow">Quick rules</p>
        <ul>${game.rules.map(r => `<li>${e(r)}</li>`).join('')}</ul>
      </section>

      <section class="article-section" id="why-this-puzzle">
        <h2>Why this puzzle is on Zupilo</h2>
        ${(game.whyIncluded || []).map(p => `<p>${e(p)}</p>`).join('')}
      </section>

      <section class="article-section" id="how-to-play">
        <h2>How to play ${e(game.title)}</h2>
        ${game.howToPlay.map(p => `<p>${e(p)}</p>`).join('')}
      </section>

      <section class="article-section game-worked" id="worked-moment">
        <p class="eyebrow">A worked moment</p>
        <h2>${e(game.workedMoment.heading)}</h2>
        <ol class="worked-steps">${game.workedMoment.steps.map(s => `<li>${e(s)}</li>`).join('')}</ol>
      </section>

      <section class="article-section" id="controls-accessibility">
        <h2>Controls &amp; accessibility</h2>
        ${game.accessibilityAndControls.map(p => `<p>${e(p)}</p>`).join('')}
      </section>

      <section class="article-section" id="strategy">
        <h2>Strategy tips</h2>
        <ul>${game.strategyTips.map(t => `<li>${e(t)}</li>`).join('')}</ul>
      </section>

      <section class="article-section" id="save-data">
        <h2>Save data &amp; privacy</h2>
        <p>${e(game.saveNote)}</p>
        <p>Clearing this site’s storage in your browser removes unlocks and mid-game snapshots. Progress does not sync across devices or profiles.</p>
      </section>

      <section id="questions" class="faq">
        <h2>Common questions</h2>
        ${game.faq.map(q => `<details><summary>${e(q.question)}</summary><p>${e(q.answer)}</p></details>`).join('')}
      </section>
    </div>

    <aside class="game-sidebar" aria-label="Matching guides and details">
      <div class="game-side-card game-side-motif" aria-hidden="true">${gameMotifArt(game)}</div>
      <div class="game-side-card">
        <p class="eyebrow">At a glance</p>
        <dl class="game-facts">
          <div><dt>Category</dt><dd>${e(game.category)}</dd></div>
          <div><dt>Genre</dt><dd>${e(game.genre)}</dd></div>
          <div><dt>Input</dt><dd>${e(game.controlsSummary)}</dd></div>
          <div><dt>Hosting</dt><dd>First-party on Zupilo</dd></div>
          <div><dt>Saves</dt><dd>Local browser storage</dd></div>
        </dl>
      </div>
      <div class="game-side-card">
        <p class="eyebrow">Matching strategy guides</p>
        <ul class="game-guide-links">
          ${relatedGuideCards.map(g => `<li><a href="${articleUrl(g)}"><strong>${e(g.title)}</strong><span>${e(g.description)}</span></a></li>`).join('')}
        </ul>
      </div>
    </aside>
  </div>
</article>
<section class="wrap section-block related game-related">
  ${sectionHeader('More cozy games', 'Keep playing', '<a class="text-link" href="/games.html">All 10 games</a>')}
  <div class="puzzle-catalog puzzle-catalog-compact">${otherGames.map(gameCard).join('')}</div>
</section>`
  });
}

const info = [
  ['/about.html', 'About Zupilo', 'A browser game journal for curious players.', 'about',
    `<section><h2>Small questions worth exploring</h2><p>Zupilo is an English-language journal about browser games, the decisions inside a puzzle and the technology around a round. We write for curious players who want an explanation they can use.</p><p>Our guides look at everyday details. How much is an empty sorting slot worth? Why do arrow keys move the page? What happens to a save when you switch browsers? Each article starts with a question and follows it through a concrete example.</p></section><section id="editors"><h2>Zupilo Editorial</h2><p>Articles are credited to Zupilo Editorial, the site’s publishing identity. We use worked examples for puzzle explanations and official browser documentation for technical guidance. We distinguish the rules in an example from behavior that depends on a particular game.</p><p>AI tools assist with drafting and illustration. The journal’s <a href="/editorial-policy.html">editorial policy</a> explains our checks and approach to corrections.</p></section><section><h2>See the reasoning</h2><p>Follow an original <a href="/guides/sorting-puzzles.html#worked-example">four-move sorting example</a>, compare <a href="/guides/browser-game-save-data.html#worked-example">isolated browser-storage observations</a>, or trace <a href="/guides/keyboard-controls-not-working.html#worked-example">where a keyboard event went</a>. Each explanation gives its starting conditions, steps and limits. The browser checks include the tested engine versions and a method note.</p></section><section><h2>Start with a question</h2><p>The <a href="/topics/puzzle-mechanics.html">puzzle-thinking collection</a> explains constraints and choices. <a href="/topics/controls-and-devices.html">Controls and devices</a> covers input and settings. <a href="/topics/playing-on-the-web.html">Browser essentials</a> explains saves, performance and site permissions.</p><p>For a correction or question about an article, use our <a href="/contact.html">contact page</a>.</p></section><section><h2>A little visual wonder</h2><p>Our garden, mascot and editorial illustrations are created with AI assistance to accompany the guides. Worked examples explain their own rules in the article text.</p></section>`],
  ['/editorial-policy.html', 'Editorial policy', 'How Zupilo uses worked examples, browser sources and corrections.', '',
    '<section><h2>Explain something a reader can use</h2><p>Every guide should answer a specific question. We state the assumptions behind a puzzle example, explain the effect of a move and give the reader a way to check whether the reasoning applies to their board. Browser guides follow a small sequence of observable checks.</p></section><section><h2>Sources and examples</h2><p>Technical passages link to relevant browser help or web-platform documentation. The source list sits beside each article. Original worked examples are illustrations of rules, with enough detail to follow the reasoning. A play-test claim should identify the release, device and conditions observed.</p><p>Controls, menus and storage behavior can vary by browser and game. When advice depends on a setting, the guide should tell readers what to look for and what might change.</p></section><section><h2>AI assistance and attribution</h2><p>We use AI assistance for drafting and illustration. We check example steps, source relevance, internal consistency and the connection between the article and its title before publication. Articles use the Zupilo Editorial byline. Worked examples state their own rules.</p></section><section><h2>Dates and corrections</h2><p>The update date reflects a substantive edit to the guide. We do not refresh it automatically each time a page is built. To report an issue, send the article URL, the passage in question and a short description of what happened. We use that information to check the source or example and amend the relevant guidance.</p><p>Our <a href="/contact.html">contact page</a> lists the editorial email address.</p></section>'],
  ['/contact.html', 'Contact & corrections', 'Tell us about an article, a broken link or a browser setting that needs checking.', '',
    `<section><h2>Write to Zupilo</h2><p>Email <a href="mailto:${e(site.contact)}">${e(site.contact)}</a> for editorial questions, corrections and problems with the website.</p></section><section><h2>Help us find the issue</h2><p>Include the page address and the sentence or step you are asking about. For a browser problem, mention the device and browser you used, what you expected to happen and what happened instead.</p><p>For a rule example, point to the move or assumption that needs checking. A clear description helps us reproduce the situation and correct the relevant passage.</p></section><section><h2>What happens next</h2><p>We check the report against the article and its sources. A substantive change receives an updated date on the page. Our <a href="/editorial-policy.html">editorial policy</a> describes how we handle sources and corrections.</p></section>`],
  ['/privacy-policy.html', 'Privacy policy', 'How the Zupilo journal handles site measurement, advertising cookies and contact messages.', '',
    '<section><h2>Site measurement</h2><p>Zupilo has no account or payment system. We use Google Analytics on public pages. Analytics storage, advertising storage and advertising personalization default to denied until consent is granted where required. <a href="https://policies.google.com/technologies/partner-sites">Read how Google processes data from partner sites.</a></p></section><section><h2>Local game saves and search</h2><p>Our self-hosted puzzle games store level unlocks, best scores and active board snapshots in your browser’s <code>localStorage</code> so progress stays on your device. Guide search filters titles and descriptions locally in your browser.</p></section><section><h2>Advertising and contact</h2><p>Zupilo uses Google AdSense and an authorized <code>ads.txt</code> publisher record to support free browser puzzles and strategy guides. Google and its partners may use cookies or storage to serve and measure ads in line with regional consent rules. Manage ad personalization in <a href="https://myadcenter.google.com/">Google My Ad Center</a> or learn more in <a href="https://policies.google.com/technologies/ads">Google’s advertising policies</a>. If you email us, we receive only the information you send. Use the <a href="/contact.html">contact page</a> for privacy questions.</p></section>'],
  ['/terms-of-service.html', 'Terms of use', 'Terms for reading and using the Zupilo journal.', '',
    '<section><h2>Reading and linking</h2><p>Zupilo makes its guides available for personal reading. The writing and art remain the property of their respective owners. You may link to journal pages. Reuse beyond applicable exceptions requires permission.</p></section><section><h2>Examples and browser behavior</h2><p>Articles describe specific worked examples and general browser behavior. Game rules, device settings and browser interfaces can vary. Read the assumptions in an example and check relevant settings on your own device.</p></section><section><h2>Corrections</h2><p><a href="/contact.html">Contact Zupilo</a> if you believe a passage needs correction or a link is broken. The <a href="/editorial-policy.html">editorial policy</a> explains the approach to sources and updates.</p></section>']
];
for (const [path, title, description, active, body] of info) publish({ path, title, description, active, measure: active === 'about', crumbs: [[title, path]], main: `<article class="wrap info">${breadcrumbs([[title]])}<header class="page-intro"><p class="eyebrow">The Zupilo journal</p><h1>${e(title)}</h1><p class="lead">${e(description)}</p></header><div class="prose">${body}</div></article>` });
publish({ path: '/404.html', title: 'Page not found', description: 'Find practical browser game guides in the Zupilo journal.', index: false, measure: false, main: '<section class="wrap missing"><p class="eyebrow">404 · Page not found</p><h1>Let’s find a new way in.</h1><p class="lead">This address is out of date. Explore the journal for puzzle thinking, controls and browser know-how.</p><a class="button" href="/guides.html">Explore the guides</a></section>' });

write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(url => `  <url><loc>${url}</loc><lastmod>${updated}</lastmod></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /tests/\nDisallow: /build.mjs\nDisallow: /content.articles.mjs\nDisallow: /content.expansion.mjs\nDisallow: /content.evidence.mjs\nDisallow: /content.games.mjs\nDisallow: /site.json\n\nSitemap: ${origin}/sitemap.xml\n`);
write('llms.txt', `# Zupilo
> Independent English browser-game journal with self-hosted HTML5 puzzles, strategy guides and practical browser advice.

Site: ${origin}/
Contact: ${site.contact}
Publisher ads.txt: google.com, pub-2912341234436825, DIRECT, f08c47fec0942fa0

## Playable games
${GAMES.map(g => `- [${g.title}](${origin}${gameUrl(g)}): ${g.description}`).join('\n')}

## Guide collections
- [All guides](${origin}/guides.html)
- [Puzzle mechanics](${origin}/topics/puzzle-mechanics.html)
- [Controls & devices](${origin}/topics/controls-and-devices.html)
- [Playing on the web](${origin}/topics/playing-on-the-web.html)

## Key pages
- [Games lobby](${origin}/games.html)
- [About](${origin}/about.html)
- [Editorial policy](${origin}/editorial-policy.html)
- [Privacy](${origin}/privacy-policy.html)
- [Contact](${origin}/contact.html)
- [Sitemap](${origin}/sitemap.xml)
`);
write('rss.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Zupilo journal</title><link>${origin}/</link><description>Browser puzzles, strategy and web know-how.</description><language>en</language>${ARTICLES.map(a => `<item><title>${e(a.title)}</title><link>${origin}${articleUrl(a)}</link><guid>${origin}${articleUrl(a)}</guid><description>${e(a.answer)}</description></item>`).join('')}</channel></rss>\n`);
write('site.webmanifest', JSON.stringify({ name: 'Zupilo', short_name: 'Zupilo', start_url: '/', display: 'standalone', theme_color: '#332054', background_color: '#fff0eb', icons: [{ src: '/assets/brand/zupilo-mark.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }, { src: '/assets/brand/zupilo-icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' }, { src: '/assets/brand/zupilo-icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }] }, null, 2) + '\n');
console.log(`Built ${pages.length} indexable pages (${GAMES.length} games, ${ARTICLES.length} guides) and a custom 404.`);
