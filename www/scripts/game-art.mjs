export const coverText={
  jelly:'A glowing diagonal cut divides pink fruit jelly on a white plate.',
  mahjong:'Two matching lotus tiles light up on a layered mahjong board.',
  defense:'A corgi wizard in a violet hat raises a star-tipped staff.',
  prism:'Red, yellow and white tiles form a mosaic heart.',
  velvet:'A black eight ball, cue and striped balls on teal felt.',
  puffin:'Three puffins in goggles and red scarves fly through a gold hoop above the sea.',
  glowcap:'Fireflies circle a glowing mushroom spirit among tree stumps.',
  sunbay:'A queue of cars approaches two toll booths by the beach.',
  wild:'Two foxes, a deer and a bear face rival bears in a woodland clearing.',
  hoard:'A magnetic sweeper collects colored gems and coins.',
  ping:'A red paddle meets a bouncing white ball on a seaside table.',
  padel:'A yellow tennis ball beside a racket over a red clay court.',
  slice:'A bright swipe splits a pink candy cat.',
  stunt:'An orange car starts a barrel roll on a bridge at sunset.',
  tide:'Four purple ghost ships surround a boat with red-striped sails.',
  stamp:'A wooden stamp and a fox print beside the sample postcard.',
  fishing:'A blue fish on a hook beneath a fishing boat.',
  shuttle:'A badminton player reaches for the shuttle on a green court.',
  idol:'A pop singer in lilac performs beside three rhythm lanes.',
  moto:'A rider lifts the front wheel of a dirt bike over a desert jump.'
};
// Play frames are 16:9. The four illustrated covers retain their native dimensions.
export const artSizes={defense:[768,1024],velvet:[1050,700],puffin:[1050,700],padel:[1200,800]};

// Each poster pairs with one actual play frame. The four wide slots keep
// their order in the same list as the compact games and the library.
const captions={
  jelly:'Slice the jelly into equal pieces.',
  mahjong:'Find pairs along the open edges.',
  defense:'Build towers to guard the crystal.',
  prism:'Clear matching colors from the edges.',
  velvet:'Call a pocket and sink the eight.',
  puffin:'Pick a gate to grow your flock.',
  glowcap:'Dodge shadows and collect fireflies.',
  sunbay:'Open toll lanes to keep traffic moving.',
  wild:'Merge animals before the battle.',
  hoard:'Sweep up gems and sort them by color.',
  ping:'Brush the ball to add spin.',
  padel:'Win a tie-break on clay.',
  slice:'Tap to crack the candy shell.',
  stunt:'Launch off a ramp and time a flip.',
  tide:'Sail back to port with your treasure.',
  stamp:'Layer stamps to match the print.',
  fishing:'Guide the hook and reel in your catch.',
  shuttle:'Set up a jump smash.',
  idol:'Style the show and hit the beat.',
  moto:'Lean back and land on both wheels.'
};
const wide=new Set(['jelly','puffin','padel','moto']);
const illustrated=new Set(['defense','velvet','puffin','padel']);
export const previewIcon='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12Q6 5 12 5T22 12Q18 19 12 19T2 12Z"/><circle cx="12" cy="12" r="3.2"/></svg>';
const arrow='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
export function coverPath(id){
  return 'assets/'+(illustrated.has(id)?'':'plays/')+id+'.webp';
}
export function visual(id,index){
  const art=illustrated.has(id);
  const image='/'+coverPath(id);
  const [width,height]=artSizes[id]||[960,540];
  const medium=id==='puffin'||id==='padel'?`/assets/thumbs/${id}-720.webp 720w, `:'';
  const sizes=wide.has(id)?'(max-width: 700px) 70vw, (max-width: 1100px) 45vw, 390px':'(max-width: 700px) 45vw, (max-width: 1100px) 25vw, 275px';
  return `<img class="${art?'poster-art':'play-frame'}" width="${width}" height="${height}" src="${image}" srcset="/assets/thumbs/${id}.webp 480w, ${medium}${image} ${width}w" sizes="${sizes}" alt="" decoding="async" ${index>=3?'loading="lazy" fetchpriority="low"':''}>`;
}
export function seePlay(id,name,genre){
  return '<button type="button" class="see-play" aria-label="Preview '+name+'" title="Preview '+name+'" aria-haspopup="dialog" data-scene="'+id+'" data-title="'+name+'" data-genre="'+genre+'" data-tip="'+captions[id]+'" hidden>'+previewIcon+'</button>';
}
export function gameTile(game,index,e){
  const {id,slug,en,genre}=game;
  const name=e(en.name),banner=wide.has(id);
  return `<div class="game-print print-${id}${banner?' wide-print':''}">
    <a class="spotlight spotlight-${id}" href="/${slug}.html" aria-label="Play ${name}">
      <span class="cover-window">${visual(id,index)}</span>
      <span class="spotlight-text">
        <strong>${name}</strong>
        <small>${captions[id]}</small>${banner?'<span class="start-game">Play '+arrow+'</span>':''}
      </span>
    </a>
    ${seePlay(id,name,e(genre))}
  </div>`;
}
export function gallery(){
  return `<dialog class="scene-gallery" aria-labelledby="scene-name" aria-describedby="scene-tip">
    <div class="scene-top"><div aria-live="polite" aria-atomic="true">
      <span class="scene-category"></span><h2 id="scene-name"></h2>
    </div><button autofocus aria-label="Close gameplay preview" type="button" data-exit><svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div>
    <div class="scene-view"><img alt="" width="960" height="540"><p role="status" hidden>Preview unavailable</p></div>
    <p id="scene-tip"></p>
    <div class="scene-bottom">
      <div class="scene-browse"><button type="button" aria-label="Previous game" data-change="-1">${arrow}</button><span></span><button type="button" aria-label="Next game" data-change="1">${arrow}</button></div>
      <a class="scene-start">Play now ${arrow}</a>
    </div>
  </dialog>`;
}
