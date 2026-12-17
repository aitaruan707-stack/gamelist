import { visual, seePlay } from './game-art.mjs';
// Render the complete, playable list before enabling search, previews or saved progress.
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const groups = {
  Puzzle: ['jelly', 'mahjong', 'prism', 'stamp'],
  Sports: ['velvet', 'ping', 'padel', 'shuttle'],
  Action: ['puffin', 'glowcap', 'tide'],
  Racing: ['moto', 'stunt'],
  Strategy: ['defense', 'wild', 'sunbay'],
  Casual: ['hoard', 'slice', 'idol', 'fishing']
};
const features = [
  ['puffin', 'Fly through the rings and bring your flock home.'],
  ['velvet', 'Call your pocket, line up the shot and sink the eight.'],
  ['moto', 'Lean into the jumps and land on both wheels.']
];
const keywords = {
  jelly:'slice cut',mahjong:'tile solitaire match',defense:'corgi dog castle',prism:'color mosaic',
  velvet:'8 ball eight ball billiards',puffin:'birds flight runner',glowcap:'mushroom survival',
  sunbay:'toll cars idle tycoon',wild:'animal merge battle',hoard:'collect sort gems',
  ping:'ping pong table tennis',padel:'padel paddle clay tennis',slice:'candy tapping',stunt:'cars stunt race',
  tide:'boat ship pirate sailing',stamp:'peel stamp art',fishing:'fish boat',shuttle:'badminton',
  idol:'dress up fashion music k pop',moto:'motocross motorcycle bike race'
};
const categories=['All','Continue',...Object.keys(groups)];
// A small, consistent set of line marks for the genre selector.
const categoryPaths = {
  All:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  Continue:'M3 11a9 9 0 1 1 2.7 7.4M3 5v6h6m3-4v5l3 2',
  Puzzle:'M9 3v2H4v5a3 3 0 1 1 0 6v5h6a3 3 0 1 1 6 0h5v-6h-1a3 3 0 1 1 0-6h1V5h-6V3a3 3 0 0 0-6 0Z',
  Sports:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 3c2 7-1 10-6 11m18-4c-5 1-8 4-6 11',
  Action:'M14 2 4 14h7l-1 8 10-12h-7z',
  Racing:'M5 22V4c6-5 9 4 16-1v11c-7 5-10-4-16 1m0-6c6-5 9 4 16-1M10 3v10m6-8v10',
  Strategy:'M4 3h3v3h3V3h4v3h3V3h3v6l-3 2 1 7 2 1v2H4v-2l2-1 1-7-3-2zM7 11h10M6 18h12',
  Casual:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM8 14q4 6 8 0M9 9v1m6-1v1'
};
export { groups, keywords, categoryPaths };
const play = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3.1Q3 .1 5.8 1.6L17 8.4Q19.7 10 17 11.6L5.8 18.4Q3 19.9 3 16.9Z" fill="currentColor"/></svg>';
const film = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="3"/><path fill="currentColor" stroke-width="1.5" d="M10 9v6l5-3z"/></svg>';
const star = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M10.9 2.5Q12 .6 13.1 2.5L16 8l6 .8q2 .2.5 1.8l-4.4 4.3 1 6q.2 2-1.6 1.1L12 19.1 6.5 22q-1.8.9-1.6-1.1l1-6-4.4-4.3Q0 9 2 8.8L8 8Z"/></svg>';

function showcase(games) {
  const picks=features.map(([id,tagline])=>({...games.find(game=>game.id===id),tagline}));
  return `<section class="picks" aria-label="Featured games">
    <div aria-live="polite" aria-atomic="true">
      ${picks.map(({id,en,slug,tagline},i)=>`<div class="pick pick-${id}" data-pick="${id}"${i?' hidden':''}>
        <img class="pick-cover" src="/assets/${id}.webp" ${id==='puffin'?'srcset="/assets/thumbs/puffin.webp 480w, /assets/thumbs/puffin-720.webp 720w, /assets/puffin.webp 1050w" sizes="(max-width: 760px) 68vw, 840px"':''} alt="" ${i?'loading="lazy"':'fetchpriority="high"'}>
        <div class="pick-copy">
          <div class="pick-kicker">${star} Featured game</div>
          <h2>${en.name.split(' ').map(t=>`<span>${escape(t)}</span>`).join(' ')}</h2>
          <p>${escape(tagline)}</p>
          <div class="pick-actions">
            <a class="launch" href="/${slug}.html">${play}<span>Play now</span></a>
            <button type="button" data-clip="${id}" aria-haspopup="dialog" hidden>${film}Gameplay</button>
          </div>
        </div>
      </div>`).join('\n      ')}
    </div>
    <div class="pick-switch" role="group" aria-label="Choose a featured game" hidden>
      ${picks.map(({id,en,genre},i)=>`<button type="button" data-choice="${id}" aria-label="Show ${escape(en.name)}" aria-pressed="${!i}">
        <img src="/assets/plays/${id}.webp" width="128" height="72" alt="">
        <span><strong>${escape(en.name)}</strong><small>${escape(genre)}</small></span>
      </button>`).join('')}
    </div>
  </section>`;
}

function card({id,slug,en,genre},stages,index) {
  const name = escape(en.name);
  const group=Object.keys(groups).find(key=>groups[key].includes(id));
  if(!group)throw Error('Missing library category for '+id);
  return `<li data-game="${id}" data-group="${group}" data-terms="${escape(keywords[id]||'')}">
      <a class="library-game library-${id}" href="/${escape(slug)}.html" aria-label="Play ${name}">
        <div class="library-cover">
          ${visual(id,index)}
        </div>
        <div class="library-caption">
          <h2>${name}</h2>
          <p><span>${escape(genre)}</span><span data-level>${stages} levels</span></p>
        </div>
      </a>
      ${seePlay(id,name,escape(genre))}
      <a class="library-details" href="/${escape(slug)}.html#details" aria-label="${name} details" title="${name} details">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v6m0-11v2"/></svg>
      </a>
    </li>`;
}

export function library(games,stages) {
  return `<main id="main" class="game-library wrap" data-stages="${stages}" tabindex="-1">
    ${showcase(games)}
    <div class="library-bar">
      <div class="library-heading">
        <h1 id="library-title">All games</h1>
        <p><span id="match-count" role="status">${games.length} games</span><span id="level-count"> · ${stages} levels each</span></p>
      </div>
      <div class="compact-filter" hidden>
        <select aria-label="Filter games" aria-controls="game-list">
          ${categories.filter(g=>g!=='Continue').map(g=>`<option value="${g}">${g==='All'?'All genres':g}</option>`).join('')}
        </select>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" aria-hidden="true"><path d="M3.5 6 8 10.5 12.5 6"/></svg>
      </div>
      <div class="library-filters" role="group" aria-label="Filter games" hidden>
        ${categories.map(g=>`<button type="button" aria-pressed="${g==='All'}" data-filter="${g}"${g==='Continue'?' hidden':''}>
          <svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"><path d="${categoryPaths[g]}"/></svg>${g}
        </button>`).join('')}
      </div>
    </div>
    <ul class="library-list" id="game-list" aria-labelledby="library-title">
      ${games.map((game,i)=>card(game,stages,i)).join('\n      ')}
    </ul>
    <div class="no-matches" hidden><h2>No games found</h2>
      <p>Try a different name or genre.</p><button type="button">Show all games</button>
    </div>
    <dialog class="clip" aria-labelledby="clip-name">
      <div class="clip-heading">
        <h2 id="clip-name"></h2>
        <button type="button" aria-label="Close preview" autofocus>
          <svg viewBox="0 0 24 24" aria-hidden="true" width="21" height="21" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 5l14 14M5 19L19 5"/></svg>
        </button>
      </div>
      <video controls muted playsinline preload="none" aria-label="Gameplay preview"></video>
      <p role="status" hidden>Preview unavailable. You can still play the game.</p>
      <a class="launch">${play}<span>Play now</span></a>
    </dialog>
  </main>`;
}
