import {coverPath} from './game-art.mjs';

// Game-specific copy lives next to the visual guide, with the same FAQ in HTML and JSON-LD.
const notes = {
  jelly: {
    advice: 'To make four pieces with two cuts, aim across both halves on your second swipe. Pause to lock the angle, then slide to adjust the split. Check the percentages on the plate before lifting your finger.',
    guide: 'jelly-orchard-slicing', link:'Four pieces in two cuts'
  },
  mahjong: {
    advice: 'When three identical tiles are free, drag between them to preview the open tiles and count the pairs left after each move. Removing the ends of two different rows can give you more choices than clearing both ends of one row.',
    guide: 'bamboo-mist-mahjong-pairs', link:'Match the lotuses first'
  },
  defense: {
    advice: 'Hold a tower spot to see which routes it covers. You can build with a second finger while moving. If a shadow slips past them, tap it and move your wizard close enough to turn the ring gold.',
    guide: 'corgi-crystal-guard-towers', link:'How to spend your first 50 shards'
  }
};

// Four games need a separate scene description because their covers are illustrations.
const features = {
  jelly: {
    tip:'Line up the second cut', related:['stamp','prism','slice']
  },
  mahjong: {
    tip:'Make room for another pair', related:['prism','stamp','jelly']
  },
  defense: {
    scene:'A corgi wizard stands between the approaching shadows and two star towers.',
    tip:'Check your tower range', related:['wild','glowcap','sunbay']
  },
  prism: {
    tip:'Look one row ahead', related:['mahjong','stamp','hoard']
  },
  velvet: {
    scene:'The cue ball approaches a full rack with the eight in the center.',
    tip:'Read the white ring', related:['ping','padel','shuttle']
  },
  puffin: {
    scene:'A flock flies toward two hoops that subtract or add three birds.',
    tip:'Plan your next turn', related:['stunt','moto','tide']
  },
  glowcap: {
    tip:'Watch for crossing wisps', related:['defense','hoard','tide']
  },
  sunbay: {
    tip:'Raise fares or add lanes?', related:['fishing','slice','hoard']
  },
  wild: {
    tip:'Protect your healers', related:['defense','glowcap','mahjong'],
    questions:['How do I recruit and merge animals?', 'How do I arrange my team and use Guard?']
  },
  hoard: {
    tip:'Sort your cargo', related:['sunbay','glowcap','prism'],
    questions:['How do I draw a collecting route?', 'How do I bank treasure and upgrade the cleaner?']
  },
  ping: {
    tip:'Change the depth of your return', related:['padel','shuttle','velvet'],
    questions:['How do I serve in table tennis?', 'How do I return a shot and add spin?']
  },
  padel: {
    scene:'A tennis player raises a racket near the baseline on a clay court.',
    tip:'When can I play a volley?', related:['ping','shuttle','velvet'],
    questions:['How do I choose tennis or padel and serve?', 'How do I place a drive, lob or slice?']
  },
  slice: {
    tip:'Save a charged swipe', related:['jelly','sunbay','fishing'],
    questions:['How do I charge a candy slice?', 'How do I split candy and upgrade the workshop?']
  },
  stunt: {
    tip:'Follow the blue arrows', related:['moto','puffin','sunbay'],
    questions:['How do I line up with a ramp?', 'How do I roll the car and trigger nitro?']
  },
  tide: {
    tip:'Find your way back to port', related:['fishing','puffin','glowcap'],
    questions:['How do I plot a sailing route?', 'How do I steer and deal with ghost ships?']
  },
  stamp: {
    tip:'Work backward from the top color', related:['prism','jelly','idol'],
    questions:['How do I preview the ink before stamping?', 'How do I mask the paper and peel off tape?']
  },
  fishing: {
    tip:'Leave space on the hook', related:['tide','sunbay','hoard'],
    questions:['How do I cast and get a bite?', 'How do I reel in a fish and upgrade my gear?']
  },
  shuttle: {
    tip:'Time your smash', related:['ping','padel','velvet'],
    questions:['Which side do I serve from in badminton?', 'How do I aim a clear, drop or smash?']
  },
  idol: {
    tip:'Build your audience before the show', related:['stamp','prism','slice'],
    questions:['How do I match the fan requests?', 'How do I play the rhythm section?']
  },
  moto: {
    tip:'Match the landing slope', related:['stunt','puffin','ping'],
    questions:['How do I get more height off a ramp?', 'How do I lean the bike and use nitro?']
  }
};
const paths = {
  play:'<path fill="currentColor" stroke="none" d="M5 4q0-3 3-1.3l13 8q2 1.3 0 2.6l-13 8Q5 23 5 20Z"/>',
  chat:'<path d="M7 18H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-6l-6 4ZM7 8h10M7 13h6"/>',
  tip:'<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9ZM10 21h4M12 17v-6m-2-2 2 2 2-2"/>',
  book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  flag:'<path d="M5 22V3c5-4 9 4 15 0v11c-6 4-10-4-15 0"/>',
  player:'<circle cx="12" cy="7" r="4"/><path d="M4 21a8 8 0 0 1 16 0Z"/>',
  game:'<path d="M8 5h8q4 0 5 6l1 6q0 5-5 1l-2-2H9l-2 2q-5 4-5-1l1-6q1-6 5-6ZM6 11h4m-2-2v4m7-1h.1m2-2h.1"/>'
};
const glyph = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${paths[name]}</svg>`;
const escape = s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');

// Both the in-game help and the page's structured answers use this same source.
function questions(g){
  const prompts=features[g.id].questions;
  return g.en.sections.map(([question,answer],i)=>{
    const title=prompts?.[i] || (/three stars\?$/i.test(question)?'How do I earn three stars in '+g.en.name+'?':question);
    return [title,answer];
  });
}

export function detailSchema(g,url,base,portal){
  const page={
    '@context':'https://schema.org','@type':'WebPage','@id':url+'#page',url,
    name:g.en.name, inLanguage:'en', description:g.en.summary, mainEntity:{'@id':url+'#game'},
    hasPart:{'@type':'FAQPage','@id':url+'#how-to-play',url:url+'#how-to-play',name:'How to play '+g.en.name,
      inLanguage:'en',about:{'@id':url+'#game'},isPartOf:{'@id':url+'#page'},
      mainEntity:questions(g).map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}
  };
  if(portal){
    page.isPartOf={'@id':base+'#website'};
    page.breadcrumb={'@type':'BreadcrumbList',itemListElement:[['Home',base],['Games',base+'games.html'],[g.en.name,url]].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))};
  }
  return page;
}

function relatedGames(feature,games){
  const picks=feature.related.map(id=>games.find(g=>g.id===id)).filter(Boolean);
  if(!picks.length)return '';
  return `<section id="more-games" class="detail-more" aria-labelledby="more-title">
    <h2 id="more-title">Play next</h2>
    ${picks.map(it=>`<a class="detail-other" href="${it.slug}.html">
      <img src="${coverPath(it.id)}" width="128" height="80" loading="lazy" decoding="async" alt="">
      <span><strong>${escape(it.en.name)}</strong><small>${escape(it.genre)}</small></span>${glyph('play')}
    </a>`).join('')}
    <a class="detail-read" href="games.html">All games ${glyph('arrow')}</a>
  </section>`;
}

export function details(g,games,stages,art={path:coverPath(g.id),width:960,height:540,alt:g.en.name},guide) {
  const {id,en,slug}=g, note=g.note||notes[id], feature=features[id], name=escape(en.name);
  const portal=games.length>1;
  // Standalone bundles ship only the cover. The portal always has a gameplay frame.
  const scene=portal && feature.scene?{path:'assets/plays/'+id+'.webp',width:960,height:540,alt:feature.scene}:art;
  return `<section id="details" tabindex="-1" aria-labelledby="detail-title" data-game-slug="${slug}">
    <nav aria-label="Game details" class="detail-nav">
      <div class="detail-width">
        ${portal?`<a href="./" class="detail-home" aria-label="Zupilo home">
          <picture>
            <source media="(max-width:540px)" srcset="assets/brand/zupilo-mark.svg" width="34" height="34">
            <img src="assets/brand/zupilo-logo-light.svg" width="124" height="37" loading="lazy" alt="">
          </picture>
        </a>`:''}
        <a href="#how-to-play">${glyph('book')}How to play</a>
        <a href="#strategy">${glyph('tip')}Strategy tip</a>
        <a href="#comments">${glyph('chat')}Comments</a>
        <a class="back-to-game" href="#app">${glyph('play')} Play<span> ${name}</span></a>
      </div>
    </nav>
    <div class="detail-width">
      <header class="detail-intro">
        <div class="detail-copy">
          ${portal?`<nav class="detail-path" aria-label="Breadcrumb"><a href="./">Home</a><span aria-hidden="true">/</span><a href="games.html">Games</a><span aria-hidden="true">/</span><span aria-current="page">${name}</span></nav>`:''}
          <h2 id="detail-title">${name}</h2>
          <p>${escape(en.summary)}</p>
          <ul class="detail-facts">
            <li>${glyph('game')}${escape(g.genre)}</li>
            <li>${glyph('flag')}${stages} levels</li>
            <li>${glyph('player')}${id==='velvet'?'1–2 players':'Single player'}</li>
          </ul>
        </div>
        <a class="detail-scene back-to-game" href="#app" aria-label="Play ${name}">
          <img src="${scene.path}" width="${scene.width}" height="${scene.height}" alt="${escape(scene.alt)}" loading="lazy" decoding="async">
        </a>
      </header>
      <div class="detail-grid">
        <section id="how-to-play" aria-labelledby="how-title">
          <h2 id="how-title">How to play</h2>
          <article id="guide" aria-label="How to play ${name}">
            ${questions(g).map(([q,a])=>'<h3>'+escape(q)+'</h3><p>'+escape(a)+'</p>').join('\n            ')}
            <p>Play for free. This browser saves your progress and boosters. Watching videos for rewards is optional.</p>
          </article>
        </section>
        <div class="detail-column">
          <aside id="strategy" class="detail-tip" aria-labelledby="strategy-title">
            <strong>${glyph('tip')}Strategy tip</strong>
            <h2 id="strategy-title">${escape(feature.tip)}</h2>
            <p>${escape(note.advice)}</p>
            ${portal?`<a class="detail-read" href="guides/${guide?.slug || note.guide}.html">${escape(guide?.link || note.link)} ${glyph('arrow')}</a>`:''}
          </aside>
          ${portal?relatedGames(feature,games):''}
        </div>
        <section id="comments" aria-labelledby="comments-title">
          <h2 id="comments-title">${glyph('chat')} Player comments</h2>
          <div data-conversation></div>
          <noscript>Enable JavaScript to read and post comments.</noscript>
        </section>
      </div>
      ${portal?`<footer class="detail-end"><a href="./" aria-label="Zupilo home">Zupilo</a><a href="games.html">Games</a><a href="guides.html">Guides</a><a href="privacy-policy.html">Privacy</a><a href="privacy-policy.html#privacy-choices">Cookie settings</a><a href="terms-of-service.html">Terms</a><a href="contact.html">Contact</a></footer>`:''}
    </div>
  </section>`;
}
