import {readProgress} from '/core/store.mjs';

const find = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const total = Number(find('.game-library').dataset.stages);
const search = find('#game-search'), input = find('#game-query');
const picks = find('.picks'),filters = find('.library-filters');
const buttons = all('[data-filter]'), resume = find('[data-filter="Continue"]');
const heading = find('#library-title'), empty = find('.no-matches');
const status = find('#match-count'), compact = find('.compact-filter select');
const levelCount = find('#level-count'), reset = empty.querySelector('button');
const normalize = text => text.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const titles = all('[data-game]').map(item => ({
  item, id:item.dataset.game, group:item.dataset.group,
  level:item.querySelector('[data-level]'),
  terms:normalize([item.querySelector('h2').textContent,item.querySelector('p span').textContent,
    item.dataset.terms,item.dataset.group].join(' '))
}));
let category = 'All', progress = {};

function filter() {
  const raw = input.value.trim();
  const words = normalize(raw).split(' ');
  let count = 0, elsewhere = 0;
  for (const {item,id,group,terms} of titles) {
    const match = category==='All'||group===category||(category==='Continue'&&progress[id]);
    const matchesQuery = !raw || (words[0] && words.every(word => terms.includes(word)));
    item.hidden = !match || !matchesQuery;
    if(!match && matchesQuery)elsewhere++;
    if(!item.hidden)count++;
  }
  for (const button of buttons) button.setAttribute('aria-pressed', button.dataset.filter===category);
  compact.value=category;
  picks.hidden = !!raw || category!=='All';
  heading.textContent = raw?'Search results':category==='All'?'All games':category==='Continue'?'Continue playing':category+' games';
  status.textContent = count+(count===1?' game':' games');
  levelCount.hidden = !count;
  levelCount.textContent = ' · '+total+' levels'+(count===1?'':' each');
  empty.hidden = count!==0;
  if(!count){
    reset.dataset.keepQuery = String(elsewhere>0 && !!raw);
    reset.textContent = elsewhere && raw ? 'Search all genres' : 'Show all games';
    empty.querySelector('p').textContent = elsewhere && raw ?
      (elsewhere===1?'One game matches':'Other games match')+' outside this filter.' :
      'Try a different name or genre.';
  }
}
function update() {
  filter();
  const url = new URL(location.href);
  if(input.value.trim())url.searchParams.set('q',input.value.trim());
  else url.searchParams.delete('q');
  if(category==='All')url.searchParams.delete('genre');
  else url.searchParams.set('genre',category.toLowerCase());
  if(url.href!==location.href)history.replaceState(history.state,'',url);
}

function refresh() {
  const url = new URL(location.href);
  input.value = url.searchParams.get('q') || '';
  const genre = url.searchParams.get('genre');
  category = buttons.find(b=>b.dataset.filter.toLowerCase()===genre)?.dataset.filter || 'All';
  filter();
  readProgress(total).then(snapshot=>{
    progress = snapshot;
    resume.hidden = !Object.keys(progress).length;
    const option=compact.querySelector('option[value=Continue]');
    if(resume.hidden)option?.remove();
    else if(!option)compact.add(new Option('Continue','Continue'),1);
    if(resume.hidden && category==='Continue')category='All';
    for(const {item,id,level} of titles) {
      const save = progress[id];
      level.classList.toggle('has-save',!!save);
      level.textContent = !save?total+' levels':save.cleared===total?'Complete':'Level '+save.unlocked;
      const link = item.querySelector('.library-game');
      if(save){
        item.style.setProperty('--progress',save.cleared/total*100+'%');
        link.setAttribute('aria-description',save.cleared+' of '+total+' levels complete');
      } else {
        item.style.removeProperty('--progress');
        link.removeAttribute('aria-description');
      }
    }
    for(const panel of all('[data-pick]')){
      const save = progress[panel.dataset.pick];
      panel.querySelector('.launch span').textContent = !save?'Play now':save.cleared===total?'Play again':'Continue';
    }
    update();
  });
}
function showResults(){
  update();
  if(scrollY>0)window.scrollTo({top:0,behavior:'instant'});
}
input.addEventListener('input', showResults);
compact.addEventListener('change',()=>{
  category=compact.value;
  showResults();
});
search.addEventListener('submit', event => {
  event.preventDefault();
  showResults();
  if(input.value.trim())input.blur();
  else input.focus();
});
document.addEventListener('keydown', event=>{
  if(event.key==='/' && !event.metaKey && !event.altKey && !event.ctrlKey && !document.querySelector('dialog[open]') && event.target!==input){
    event.preventDefault();
    input.focus();
    input.select();
  }
});
for(const button of buttons)button.addEventListener('click',()=>{
  category=button.dataset.filter;
  showResults();
});
reset.addEventListener('click', ()=>{
  if(reset.dataset.keepQuery!=='true')input.value='';
  category='All';
  filters.scrollLeft=0;
  update();
  input.focus({preventScroll:true});
});

// No autoplay carousel. Keep the selected game on screen as long as the player wants.
const panels=all('[data-pick]'),choices=all('[data-choice]');
function select(index){
  panels.forEach((panel,i)=>{
    panel.hidden = index!==i;
    panel.classList.toggle('changed',index===i);
    choices[i].setAttribute('aria-pressed',index===i);
  });
}
choices.forEach((button,i)=>{
  button.addEventListener('click',()=>select(i));
  button.addEventListener('keydown',e=>{
    if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    const next=(i+choices.length+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1))%choices.length;
    select(next);choices[next].focus();
  });
});
let swipe;
picks.addEventListener('touchstart',e=>{
  swipe=e.touches.length===1&&!e.target.closest('button,a') ? e.touches[0] : null;
},{passive:true});
picks.addEventListener('touchend',e=>{
  if(!swipe)return;
  const {clientX,clientY}=e.changedTouches[0];
  const dx=clientX-swipe.clientX,dy=clientY-swipe.clientY;
  swipe=null;
  if(Math.abs(dx)>Math.max(40,Math.abs(dy)*1.6))
    select((panels.findIndex(p=>!p.hidden)+choices.length-Math.sign(dx))%choices.length);
},{passive:true});

const clip=find('.clip'),video=clip.querySelector('video'),launch=clip.querySelector('a');
function stopVideo(){
  video.pause();video.removeAttribute('src');video.load();
}
video.addEventListener('error',()=>{
  if(!clip.open||!video.hasAttribute('src'))return;
  video.hidden=true;clip.querySelector('p').hidden=false;
});
clip.addEventListener('close',stopVideo);
clip.querySelector('button').addEventListener('click',()=>clip.close());
clip.addEventListener('click',event=>{
  if(event.target!==clip)return;
  const r=clip.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)clip.close();
});
if(clip.showModal)for(const button of all('[data-clip]')){
  button.hidden=false;
  button.addEventListener('click',()=>{
    const pick=button.closest('[data-pick]');
    const link=pick.querySelector('a');
    find('#clip-name').textContent=pick.querySelector('h2').textContent+' · Gameplay';
    launch.href=link.href;
    launch.querySelector('span').textContent=link.textContent;
    clip.querySelector('p').hidden=true;video.hidden=false;
    video.src='/assets/previews/'+button.dataset.clip+'.mp4';
    clip.showModal();
    video.play().catch(()=>{}); // Native controls are available when autoplay is disabled.
  });
}
window.addEventListener('pagehide',()=>{if(clip.open)clip.close();});
window.addEventListener('pageshow',event=>{if(event.persisted)refresh();});
search.hidden=filters.hidden=compact.parentElement.hidden=find('.pick-switch').hidden=false;
refresh();
