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
  return '<img class="'+(art?'poster-art':'play-frame')+'" width="960" height="'+(art?640:540)+'" src="'+image+'" alt="" decoding="async"'+(index>=6?' loading="lazy"':'')+'>';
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
