import {tour} from './core/tour.mjs';
import {measure} from './core/placements.mjs';
import {icon,sprite} from './core/icons.mjs';
import {loadouts,chestNames,installPreviews,boosterSymbols,boosterIcon,treasure,updateDock,pressBooster,boosterAccent} from './core/boosters.mjs';
import {edge} from './core/trim.mjs';
import {config,openStore,ids,award,day,nextDayIndex} from './core/store.mjs';
import {sound,settings,unlock,boosterSound} from './core/audio.mjs';
import {chapterName,summary,lossSummary,actions,sparkle} from './core/round.mjs';

const $=s=>document.querySelector(s);
const root=$('#app'),curtain=$('#curtain'),panel=$('#modal');
const gameId=document.documentElement.dataset.game;
const language='en';
const gameName=$('h1').textContent;
const details=$('#details');
const portal=!!document.body.dataset.catalog;
const homeLink=portal?`<a class="round game-home" href="./" title="Home" aria-label="Home">${icon('home')}</a>`:'';
// The visible FAQ remains in the document. Only the quick-help copy moves into the dialog.
const guide=$('#guide').cloneNode(true);
$('#guide').id='answers';
curtain.append(guide);
guide.hidden=true;
// Keep the indexable article intact in the HTML. In play, show the controls first.
for(const heading of guide.querySelectorAll('h3')){
  const answer=heading.nextElementSibling;
  const topic=document.createElement('details');
  topic.setAttribute('name','tips');
  const question=document.createElement('summary');
  question.textContent=heading.textContent;
  heading.replaceWith(topic);
  topic.append(question,answer);
}
const items=loadouts[gameId],itemIds=items.map(([id])=>id);
let observer,levelPage=0;
const sport=new URLSearchParams(location.search).get('sport');
let court=gameId==='shuttle'?(sport==='full'?'full':'quick'):(sport==='padel'?'padel':'tennis');
let rules,store,p,session,dialog='',loading=false,busy=false,timer;
const tr=(en,zh)=>p.lang==='zh'?zh:en;
const levelText=n=>tr('Level '+n,'第 '+n+' 关');
const itemNames=()=>session.module.items[p.lang];
const giftLabel=()=>rules.video.provider==='demo'?'Demo gift':'Video gift';
const pageLabels={prev:'Previous chapter',more:'Next chapter'};
const button=(act,content,style='cta',disabled=false)=>`<button class="${style}" data-act="${act}" ${pageLabels[act]?'aria-label="'+pageLabels[act]+'"':''} ${disabled?'disabled':''}>${content}</button>`;
const round=(act,symbol,label)=>`<button class="round ${act}" title="${label}" aria-label="${label}" data-act="${act}">${icon(symbol)}</button>`;
root.insertAdjacentHTML('beforebegin',sprite()+boosterSymbols(gameId));
let reading=false;
const hasHaptics=typeof navigator.vibrate==='function';
const pulses={cut:13,pair:9,chain:10,ink:14,peel:7,sink:[9,36,14],gate:9,doubleFlock:15,
  pingHit:8,padelHit:12,tennisHit:12,tennisServe:16,shuttleHit:9,smash:18,paw:12,shatter:18,splash:9,catch:14,
  clash:8,shieldBlock:16,land:12,seaHit:9,boost:11,coin:7,win:[16,50,25]};
let lastPulse=-Infinity;
function pulse(pattern){
  if(!hasHaptics||!p?.haptics||document.hidden||reading||!pattern||navigator.userActivation?.hasBeenActive===false)return;
  const now=performance.now();
  if(now-lastPulse<95&&!Array.isArray(pattern))return;
  lastPulse=now;
  try{navigator.vibrate(pattern);}catch{}
}
function gameSound(name,value){
  sound(name,value);
  pulse(pulses[name]);
}
const audio=()=>settings(p.sound,p.music&&dialog!=='video',reading||document.hidden||dialog==='video'&&rules.video.provider!=='demo',!!session?.playingTrack);
function toast(text){
  const el=$('#toast');el.textContent=text;el.classList.add('visible');
  clearTimeout(timer);timer=setTimeout(()=>el.classList.remove('visible'),2200);
}
async function save(fn,show=true){
  const data=await store.commit(fn);
  p=data.p;
  if(show)sync();
  return data.result;
}
function header(level){
  const split=gameId==='mahjong'?gameName.lastIndexOf(' '):gameName.indexOf(' ');
  const title='<span>'+gameName.slice(0,split)+'</span> <span>'+gameName.slice(split+1)+'</span>';
  const expand=document.fullscreenEnabled?round('fullscreen','fullscreen',tr('Full screen','全屏模式')):'';
  return `<header class="top">
    <div class="balances">
      <button class="wallet" data-act="shop" title="${tr('Booster shop','道具商店')}">${icon('coin')}<span id="balance">${p.coins}</span><b>${icon('plus')}</b></button>
      <button id="daily" data-act="daily" aria-label="${tr('Daily rewards','每日签到')}">${icon('calendar')}</button>
      <h1 class="brand">${title}</h1>
    </div>
    <div class="stats">
      <div class="meter main-stat">${icon(gameId==='slice'?'jelly':gameId)}<div><span id="stat1"></span><i aria-hidden="true"></i></div></div>
      ${button('levels',icon('star')+levelText(level)+icon('grid'),'level')}
      <div class="meter alt-stat">${icon(tour[gameId]?.second||{jelly:'slice',mahjong:'clock',defense:'crystal',prism:'pocket',velvet:'aim',puffin:'shield',glowcap:'heal',sunbay:'coin'}[gameId])}<div><span id="stat2"></span><i aria-hidden="true"></i></div></div>
    </div>
    <div class="actions">${homeLink}${expand}${round('help','help',tr('How to play','玩法说明'))}${round('pause','pause',tr('Pause','暂停'))}</div>
  </header>`;
}
function sync(){
  if(!$('#balance'))return;
  const balance=$('#balance');
  balance.classList.toggle('compact',p.coins>=1000);
  balance.textContent=p.coins.toLocaleString('en',p.coins>=10000?{notation:'compact',maximumFractionDigits:1}:{});
  document.querySelectorAll('[data-stock]').forEach(el=>{
    const remaining=p.stock[el.dataset.stock];
    const dock=el.closest('.boost');
    dock.setAttribute('aria-label',itemNames()[el.dataset.stock]+'. '+dock.dataset.tip+' '+remaining+' left.');
    el.textContent=remaining||'+';
    el.classList.toggle('refill',!remaining);
    el.classList.toggle('large',remaining>=100);
  });
  const claimed=p.receipts.length>=rules.video.limit;
  const gift=$('.watch-gift');
  gift.classList.toggle('empty',claimed);
  gift.lastChild.textContent=claimed?'Claimed':giftLabel();
  $('#daily').classList.toggle('dot',p.claimed<p.day||(!p.bonus&&p.wins>=rules.dailyGoal));
}
function show(id,title,body,close=true){
  $('#toast').classList.remove('visible');
  if(!dialog)release();
  dialog=id;root.inert=true;details.inert=true;curtain.hidden=false;
  if(panel.contains(guide)){guide.hidden=true;curtain.append(guide);}
  panel.className=id;
  const illustrated=['pause','levels'].includes(id);
  const result=id==='win'||id==='lose';
  const subhead=id==='levels'?chapterName(gameId,levelPage,tr):levelText(session.level);
  let banner=`<h2 id="modal-title">${title}</h2>`;
  if(result)banner='';
  else if(id==='offers')banner=`<div class="vault"><div class="chest-art">${treasure}<i></i><i></i><i></i>${icon('coin')}${icon('coin')}${icon('coin')}</div>${banner}</div>`;
  else if(illustrated)banner=`<div class="scene"><div>${subhead}</div>${banner}</div>`;
  else if(id!=='video'){
    const accent={daily:'calendar',shop:'shop',settings:'settings',help:gameId}[id];
    const trim='<svg class="frond" aria-hidden="true" viewBox="0 0 300 110"><use href="#world-art"/></svg>';
    banner=`<div class="cap">${trim}${trim}<div>${accent?icon(accent):''}${banner}</div></div>`;
  }
  const exit=id==='pause'?homeLink:'';
  panel.innerHTML=(close?round('close','close',tr('Close','关闭')):exit)+banner+body;
  if(id==='help'){
    guide.scrollTop=0;
    const topics=guide.querySelectorAll('details');
    topics.forEach((el,i)=>el.open=i===0);
    guide.hidden=false;panel.lastElementChild.before(guide);
  }
  panel.tabIndex=-1;panel.focus({preventScroll:true});
  panel.scrollTop=0;
  panel.scrollLeft=0;
}
function closeModal(){
  if(panel.contains(guide)){guide.hidden=true;curtain.append(guide);}
  dialog='';root.inert=false;details.inert=false;curtain.hidden=true;panel.replaceChildren();
  $('#board')?.focus({preventScroll:true});
}
function preferences(){
  const row=(text,action,on)=>`<div class="row">${text}${button(action,on?tr('On','开启'):tr('Off','关闭'),'switch '+(on?'on':''))}</div>`;
  show('settings',tr('Settings','设置'),
    row(tr('Sound effects','音效'),'sound',p.sound)+row(tr('Music','音乐'),'music',p.music)+
    (hasHaptics?row('Haptics','haptics',p.haptics):'')+
    (document.fullscreenEnabled?button('fullscreen',document.fullscreenElement?tr('Exit full screen','退出全屏'):tr('Full screen','全屏模式'),'secondary'):''));
}
function daily(){
  const claimed=p.claimed===p.day,at=claimed?p.streak-1:nextDayIndex(p);
  show('daily',tr('Daily rewards','每日签到'),`<div class="week">${rules.dailyCoins.map((n,i)=>`<div class="${i===at?'today':''} ${i<at||claimed&&i===at?'taken':''}">${tr('Day '+(i+1),'第'+(i+1)+'天')}${icon('coin')}<strong>${n}</strong></div>`).join('')}</div>`+
    button('claim',claimed?tr('Back tomorrow','明天再来'):tr('Collect','领取签到奖励'),'cta',claimed)+
    `<div class="quest"><p>${tr('Clear '+rules.dailyGoal+' levels today','今日通关 '+rules.dailyGoal+' 次')} · ${Math.min(rules.dailyGoal,p.wins)}/${rules.dailyGoal}</p>${button('quest',p.bonus?tr('Claimed','已领取'):icon('coin')+'+'+rules.dailyPrize,'pill',p.wins<rules.dailyGoal||p.bonus)}</div>`);
}
function shop(){
  const gift=p.receipts.length<rules.video.limit?button('offers',icon('video')+(rules.video.provider==='demo'?'Demo bonus ':'Video bonus ')+icon('coin')+'+'+rules.video.coins,'secondary'):'';
  show('shop','Booster shop',`<div class="coins">${icon('coin')}${p.coins}</div>`+
    items.map(([item,help],i)=>`<div class="row stock">${boosterIcon(item)}<span>${itemNames()[i]} <em>×${p.stock[i]}</em><small>${help}</small></span>${button('buy-'+i,icon('coin')+rules.prices[i],'pill')}</div>`).join('')+gift);
}
function boosters(){
  return `<div class="boosters">${items.map(([item,help],i)=>`<button class="boost" id="boost-${i}" data-act="use-${i}" data-item="${item}" data-tip="${help}" aria-label="${itemNames()[i]}. ${help}"><span>${boosterIcon(item)}<b data-stock="${i}">${p.stock[i]}</b><i class="duration"></i></span>${itemNames()[i]}</button>`).join('')}</div>`;
}
let placement='chest';
const track=event=>measure(gameId,session.level,rules.video.provider,placement,event);
function offers(){
  placement=dialog==='win'?'victory':dialog==='lose'?'retry':dialog==='shop'?'shop':'chest';
  track('offer');
  if(session.showResult&&!session.bonusOpened){session.bonusOpened=true;track('opened');}
  const v=rules.video,left=Math.max(0,v.limit-p.receipts.length);
  const names=['Coins',...itemNames()],amounts=[v.coins,...v.stock];
  if(left)sound('unlockChest');
  show('offers',left?chestNames[gameId]:'Chests claimed',`
    <div class="loot">${['coin',...itemIds].map((k,i)=>`<div>${boosterIcon(k)}<b>+${amounts[i]}</b><span>${names[i]}</span></div>`).join('')}</div>
    <p>${left?(v.provider==='demo'?'Finish the demo for all four rewards.':'Finish one ad for all four rewards.'):'Come back tomorrow for more.'}</p>
    ${left?button('watch',icon('video')+(v.provider==='demo'?'Watch 5s demo':'Watch ad'),'cta watch'):button('close','Back','cta')}
    ${left?'<small>Optional · '+left+' of '+v.limit+' left today</small>':''}`);
}
function levels(page=Math.floor((session.level-1)/10)){
  const g=p.games[gameId],count=Math.ceil(rules.stages/10);
  levelPage=Math.max(0,Math.min(count-1,page));
  const first=levelPage*10;
  const medals=Object.values(g.stars).reduce((sum,n)=>sum+n,0);
  const cleared=Array.from({length:10},(_,i)=>!!g.stars[first+i+1]).filter(Boolean).length;
  const chapters=Array.from({length:count},(_,i)=>{
    const values=Array.from({length:10},(_,k)=>g.stars[i*10+k+1]||0);
    const stars=values.reduce((a,b)=>a+b,0);
    const label=chapterName(gameId,i,tr)+' · '+stars+'/30 stars';
    return '<button class="chapter-stop" data-act="chapter-'+i+'" title="'+label+'" aria-label="'+label+'" aria-current="'+(i===levelPage)+'" style="--earned:'+stars/30*100+'%"><span>'+(i+1)+'</span></button>';
  }).join('');
  const stages=Array.from({length:Math.min(10,rules.stages-first)},(_,i)=>{
    const n=first+i+1,locked=n>g.unlocked;
    const best=g.scores[n]||0,stars=g.stars[n]||0;
    const title=levelText(n)+(locked?' · Locked':stars?' · '+stars+'/3 stars · Best '+best.toLocaleString('en'):' · Play');
    return '<button class="stage '+(n===session.level?'current':'')+(stars===3?' perfect':'')+'" data-act="stage-'+n+'" title="'+title+'" aria-label="'+title+'" '+(locked?'disabled':'')+'>'+n+'<small>'+(locked?icon('lock'):icon('star').repeat(stars))+'</small></button>';
  }).join('');
  show('levels',tr('Select a level','选择关卡'),`
    <div class="tally">${icon('star')}${medals}/${rules.stages*3}<span>${tr('Chapter','本章')} ${cleared}/10</span><progress value="${cleared}" max="10"></progress></div>
    <div class="levels">${stages}</div>
    <div class="pages">${button('prev',icon('back'),'pill',!levelPage)}
      <div class="chapter-track">${chapters}</div>
      ${button('more',icon('back'),'pill',levelPage===count-1)}</div>`);
}
function pause(){
  const library=portal?`<a class="plain library-link" href="${document.body.dataset.catalog}">${icon('back')} Games</a>`:'';
  show('pause',tr('Paused','暂停中'),
    button('close',icon('play')+tr('Resume','继续游戏'))+button('restart',icon('restart')+tr('Restart','重新开始'),'secondary')+
    button('levels',icon('grid')+tr('Levels','选择关卡'),'secondary')+
    `<div class="pause-menu">${library}${button('daily',icon('calendar')+tr('Daily','签到'),'plain')}${button('settings',icon('settings')+tr('Settings','设置'),'plain')}</div>`,false);
}
function help(){
  show('help',tr('How to play','玩法说明'),button('close',tr('Got it','知道了')));
}
const pointers=new Set(),keys=new Set();
function release(){
  if(!session)return;
  for(const id of pointers)session.game.pointer('cancel',0,0,id);
  pointers.clear();
  for(const k of keys)session.game.key(k,false);
  keys.clear();
}
function gauges(goal,resource){
  for(const [idx,value] of [goal,resource].entries()){
    const track=session.tracks[idx];
    const fill=Math.round(Math.min(1,Math.max(0,value))*100)+'%';
    if(track.style.getPropertyValue('--fill')!==fill)track.style.setProperty('--fill',fill);
  }
}
function hud(a,b){
  for(const [idx,label] of [a,b].entries()){
    const el=$('#stat'+(idx+1));
    if(el.textContent===label)continue;
    if(el.textContent && (idx===0||gameId!=='mahjong') && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      el.animate?.([{transform:'scale(1.14)',color:'#ffea7c'},{transform:'scale(1)'}],{duration:270});
    el.textContent=label;
  }
  if(gameId==='mahjong')$('.alt-stat').classList.toggle('danger',/^00:0\d$/.test(b));
  if(gameId==='defense')$('.alt-stat').classList.toggle('danger',Number(b.match(/\d+/)?.[0])<30);
}
async function start(id,level=p.games[id].unlocked){
  $('#toast').classList.remove('visible');
  if(loading||!ids.includes(id)||level>p.games[id].unlocked)return;
  loading=true;
  try{
    const module=session?.module??await import('./games/'+id+'.mjs');
    release();closeModal();
    session={module,id,level,finished:false};acc=0;audio();
    root.innerHTML=header(level)+`<canvas id="board" aria-label="${gameName}" tabindex="0"></canvas>
      <footer class="tools">${edge(gameId)}${boosters()}<button class="boost watch-gift" data-act="offers"><span>${treasure}<i>${icon('play')}</i></span>${giftLabel()}</button>
      <a href="#details" class="details-jump">Game details &amp; comments ${icon('down')}</a></footer>`;
    const canvas=$('#board');
    session.boosters=Array.from(root.querySelectorAll('.boosters .boost'));
    session.ctx=canvas.getContext('2d');
    session.tracks=root.querySelectorAll('.meter i');
    session.game=module.createGame({level,court,onCourt:value=>{court=value;},zh:p.lang==='zh',hud,gauges,sound:gameSound,toast,
      playingTrack(active){session.playingTrack=active;audio();},
      hasMusic:()=>p.music,toggleMusic:()=>act('music').catch(report),
      win:(score,stars)=>finish({score,stars}),lose:reason=>finish({reason})});
    for(const type of ['down','move','up','cancel'])canvas.addEventListener('pointer'+type,e=>{
      // Touch scrolling can leave a few pixels of the HUD offscreen.
      if(reading&&type==='down'&&scrollY<session.h && !dialog){
        window.scrollTo(0,0);
        updateReading();
        return;
      }
      const {pointerId:id}=e;
      if(!live()||!session.game.multiTouch&&!e.isPrimary)return;
      if(type==='down'){
        if(e.button!==0||(!session.game.multiTouch&&pointers.size))return;
        pointers.add(id);canvas.setPointerCapture(id);
      }
      if(!pointers.has(id))return;
      e.preventDefault();
      const box=canvas.getBoundingClientRect();
      if(type==='up'||type==='cancel')pointers.delete(id);
      // The browser may batch pen/touch samples into one move. Preserve the
      // bends of drawn gestures without feeding duplicate taps to the game.
      if(type==='move'&&preciseMoves.has(session.id)&&e.getCoalescedEvents){
        const samples=e.getCoalescedEvents();
        for(let i=0;i<samples.length;i++){
          const pt=samples[i];
          if(i===samples.length-1&&pt.clientX===e.clientX&&pt.clientY===e.clientY)break;
          session.game.pointer('move',pt.clientX-box.left,pt.clientY-box.top,id);
        }
      }
      session.game.pointer(type,e.clientX-box.left,e.clientY-box.top,id);
      session.inputDirty=true;
    });
    canvas.addEventListener('lostpointercapture',e=>{
      if(pointers.delete(e.pointerId))session.game.pointer('cancel',0,0,e.pointerId);
    });
    sync();
    observer?.disconnect();
    observer=new ResizeObserver(fitBoard);
    observer.observe(canvas);
    fitBoard();
  }finally{loading=false;}
}
async function finish({score,stars,reason}){
  if(session.finished)return;
  session.finished=true;
  const {id,level}=session;
  const won=!!stars,slot=won?'victory':'retry';
  let result,levelsOnly=false;
  if(stars){
    const previous=p.games[id].scores[level]||0;
    let amount=0;
    try {amount=await save(data=>award(data,rules,{kind:'clear',id,level,score,stars}));}
    catch(error){console.error(error);}
    const last=level===rules.stages;
    gameSound('win',stars);
    result=summary({id,level,last,progress:p.games[id].stars,state:session.game.state(),score,previous,best:p.games[id].scores[level]||score,amount,stars,tr});
    levelsOnly=last||!amount;
  }else{
    sound('lose');
    result=lossSummary({id,level,state:session.game.state(),reason});
  }
  session.showResult=()=>{
    const video=!session.bonusCollected&&p.receipts.length<rules.video.limit?rules.video:null;
    show(won?'win':'lose','',result+actions({won,levelsOnly,video,itemIds}),false);
    if(video&&!session.bonusSeen){
      session.bonusSeen=true;
      measure(id,level,video.provider,slot,'eligible');
    }
  };
  session.showResult();
  if(won)sparkle(panel,stars);
}
// A partial scroll puts the game on hold, including time-limited boards.
// This is separate from the Pause dialog so reading never needs a click to resume.
function updateReading(){
  const below=window.scrollY>2;
  if(below===reading)return;
  reading=below;
  if(reading)release();
  if(p)audio();
}
addEventListener('scroll',updateReading,{passive:true});
addEventListener('pageshow',updateReading);
addEventListener('hashchange',updateReading);
details.addEventListener('click',event=>{
  if(!event.target.closest('.back-to-game')||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  history.replaceState(history.state,'',location.pathname+location.search);
  window.scrollTo(0,0);
  updateReading();
  $('#board')?.focus({preventScroll:true});
});
updateReading();
const comments=$('#comments');
async function loadConversation(){
  try{
    const {mountComments}=await import('./core/comments.mjs');
    await mountComments(comments,details.dataset.gameSlug);
    // The form expands after loading. Align a direct link again once it has a height.
    const box=comments.getBoundingClientRect();
    if(location.hash==='#comments' && box.top>100 && box.top<innerHeight)comments.scrollIntoView();
  }catch{
    comments.querySelector('[data-conversation]').textContent='Comments could not load. Reload the page to try again.';
  }
}
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    if(!entries.some(entry=>entry.isIntersecting))return;
    observer.disconnect();
    loadConversation();
  },{rootMargin:'360px'});
  observer.observe(comments);
}else loadConversation();

function live(){return session&&!session.finished&&!dialog&&!document.hidden&&!reading;}
installPreviews(root,live);
const preciseMoves=new Set(['jelly','hoard','stamp','sunbay','slice','mahjong']);
function fitBoard(){
  const {ctx,game}=session,canvas=ctx.canvas;
  const {width:w,height:h}=canvas.getBoundingClientRect();
  if(!w||!h)return;
  const dpr=Math.min(2,devicePixelRatio||1,Math.sqrt(4500000/(w*h)));
  const width=Math.round(w*dpr),height=Math.round(h*dpr);
  if(session.w===w&&session.h===h&&canvas.width===width&&canvas.height===height)return;
  release();
  session.w=w;session.h=h;
  canvas.width=width;canvas.height=height;
  ctx.setTransform(width/w,0,0,height/h,0,0);
  game.resize(w,h);
  draw();
}
function draw(){
  const {game,ctx,w,h}=session;
  if(!w||!h)return;
  session.inputDirty=false;
  ctx.save();ctx.clearRect(0,0,w,h);game.draw(ctx);ctx.restore();
}
let last=performance.now(),acc=0;
function advance(ms){
  // An anchor navigation can move the viewport a frame before its scroll event.
  updateReading();
  if(!live())return;
  acc+=ms/1000;
  // Sample the nearest fixed step. 16.6/16.7ms alternating frames must not stutter.
  if(acc<1/120){if(session.inputDirty)draw();return;}
  while(acc>=1/120&&live()){session.game.update(1/60);acc-=1/60;}
  if(!live())acc=0;
  if((session.dockTime=(session.dockTime||0)-ms)<=0){
    updateDock(session.boosters,session.game.boostState?.());
    session.dockTime=90;
  }
  draw();
}
function tick(now){advance(Math.max(0,Math.min(80,now-last)));last=now;requestAnimationFrame(tick);}
window.advanceTime=ms=>advance(Math.min(300000,Math.max(0,ms)));
window.render_game_to_text=()=>JSON.stringify({mode:dialog||session?.id||'loading',lang:p?.lang,coins:p?.coins,inventory:p?.stock,
  dailyWins:p?.wins,rewards:p?.receipts.length,games:p?.games,level:session?.level,
  hud:session?[$('#stat1').textContent,$('#stat2').textContent]:undefined,
  field:session?{width:session.w,height:session.h,origin:'top-left, +x right +y down; convert game coordinates using gameScreenPoint'}:undefined,game:session?.game?.state()});
window.gameScreenPoint=(x,y)=>session.game.screenPoint(x,y);
function dismiss(){
  if(dialog==='video')return cancelVideo?.();
  if(dialog==='reward'||busy||['win','lose'].includes(dialog))return;
  if(dialog==='offers'){
    track('dismiss');
    if(session?.showResult)return session.showResult();
    if(placement==='shop')return shop();
  }
  if(session?.finished)return act('restart').catch(report);
  closeModal();
}
function fullscreen(){
  const op=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
  op?.then(()=>{if(dialog==='settings')preferences();}).catch(()=>toast(tr('Full screen is unavailable.','当前不支持全屏')));
}
async function act(action){
  const [kind,value]=action.split('-'),i=Number(value);
  if(kind==='close')return dismiss();
  if(busy||loading||session?.finished&&!dialog)return;
  busy=true;
  try{
    if(day()>p.day)await save();
    if(!['sound','offers','use'].includes(kind))sound('tap');
    switch(kind){
      case 'chapter':return levels(i);
      case 'more':return levels(levelPage+1);
      case 'prev':return levels(levelPage-1);
      case 'stage':return await start(session.id,i);
      case 'restart':return await start(session.id,session.level);
      case 'next':return await start(session.id,session.level+1);
      case 'pause':return pause();
      case 'help':return help();
      case 'levels':return levels();
      case 'settings':return preferences();
      case 'fullscreen':return fullscreen();
      case 'sound':case 'music':case 'haptics':
        await save(data=>data[kind]=!data[kind]);audio();sound('tap');
        if(kind==='haptics')pulse(16);
        if(dialog==='settings')preferences();return;
      case 'daily':return daily();
      case 'quest':case 'claim':{
        const n=await save(data=>award(data,rules,{kind:kind==='quest'?'goal':'daily'}));
        daily();if(n){sound('power');toast(tr('Collected ','领取成功 +')+n+tr(' coins',' 金币'));}
        return;
      }
      case 'shop':return shop();
      case 'buy':{
        const ok=await save(data=>award(data,rules,{kind:'buy',index:i}));
        if(!ok){sound('oops');toast(tr('Earn coins by clearing levels','通过关卡可获取更多金币'));return;}
        shop();sound('coin');toast(itemNames()[i]+' +1');return;
      }
      case 'use':{
        if(!live())return;
        const {game,boosters}=session;
        $('#toast').classList.remove('visible');
        const reuse=game.canReuse?.(i);
        if(!p.stock[i]&&!reuse&&!game.boostState?.()[i])return shop();
        const used=await save(data=>{
          if(!live()||game!==session.game)return false;
          if(game.canReuse?.(i)){
            const before=game.boostState()[i];
            game.use(i);
            return !before&&!!game.boostState()[i];
          }
          if(!data.stock[i]||!game.use(i))return false;
          data.stock[i]--;return true;
        });
        if(!live()||session.game!==game)return;
        updateDock(boosters,game.boostState?.());
        if(!used&&!p.stock[i]&&!reuse&&!game.boostState?.()[i])return shop();
        if(!used)sound('oops');
        pressBooster(boosters[i],used);
        if(used){boosterSound(boosterAccent(itemIds[i]),i);pulse(12);$('#board').focus({preventScroll:true});}
        return;
      }
      case 'offers':return offers();
      case 'watch':
        if(dialog!=='offers')return;
        track('request');
        try{await watch();}finally{
          if(session.showResult){
            const message=$('#toast.visible')?.textContent;
            session.showResult();
            if(message)toast(message);
          }else if(placement==='shop'&&!dialog)shop();
        }
        return;
    }
  }finally{busy=false;}
}
document.addEventListener('pointerdown',e=>{if(!details.contains(e.target))unlock();},{capture:true,passive:true});
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');
  if(el&&!el.disabled){
    if(reading&&root.contains(el)){
      window.scrollTo(0,0);
      updateReading();
    }
    act(el.dataset.act).catch(report);
  }
  else if(e.target===curtain&&dialog!=='video')dismiss();
});
addEventListener('keydown',e=>{
  if(!dialog&&(reading||details.contains(e.target)))return;
  unlock();
  if(e.key==='Escape'){if(dialog)dismiss();else if(live())pause();return;}
  if(dialog){
    if(e.key==='Tab'){
      const tabs=[...panel.querySelectorAll('button:not(:disabled),a[href],summary')];
      const end=e.shiftKey?tabs[0]:tabs.at(-1);
      if(!tabs.length||document.activeElement===end||document.activeElement===panel){
        e.preventDefault();(e.shiftKey?tabs.at(-1):tabs[0])?.focus();
      }
    }
    return;
  }
  if(e.key==='f'&&!e.repeat&&!e.ctrlKey&&!e.metaKey)return fullscreen();
  if(!live()||e.ctrlKey||e.metaKey||e.altKey)return;
  if(['Enter',' '].includes(e.key)&&document.activeElement.matches('button:focus-visible,a[href]:focus-visible'))return;
  if(['ArrowUp','ArrowDown','ArrowRight','ArrowLeft',' '].includes(e.key))e.preventDefault();
  if(e.repeat&&session.id!=='slice')return;
  keys.add(e.key);session.game.key(e.key,true);session.inputDirty=true;
});
addEventListener('keyup',e=>{keys.delete(e.key);if(live())session.game.key(e.key,false);});
addEventListener('blur',release);
document.addEventListener('visibilitychange',()=>{
  if(!p)return;
  if(document.hidden&&!reading&&session&&!session.finished&&!dialog)pause();
  if(!document.hidden&&!busy)save().catch(report);
  audio();
});
function report(error){
  console.error(error);
  toast(tr('Something went wrong. Please retry.','操作未完成，请重试。'));
}
let cancelVideo;
async function watch(){
  const {runVideo,celebrate}=await import('./core/rewards.mjs');
  if(p.receipts.length>=rules.video.limit)return;
  show('video',rules.video.provider==='demo'?'Demo reward':'Video reward','<div id="player"></div>');
  audio();
  const receipt=crypto.randomUUID?.()||Date.now()+'-'+Math.random();
  const controller=new AbortController();
  cancelVideo=()=>controller.abort();
  let result;
  try {result=await runVideo($('#player'),rules.video,controller.signal,tr,()=>track('shown'));}
  finally{cancelVideo=null;closeModal();audio();}
  track(result);
  if(result!=='complete')return toast(result==='cancel'?tr('Video closed early. No rewards earned.','已关闭视频，未发奖'):tr('No video available','暂无可用视频'));
  dialog='reward';release();root.inert=true;details.inert=true;
  try {
    const amount=await save(data=>award(data,rules,{kind:'video',receipt}),false);
    if(!amount)return toast(tr('Daily limit reached','已达到今日限额'));
    if(session.showResult)session.bonusCollected=true;
    track('credited');
    await celebrate({icon:boosterIcon,itemIds,tr,sync,video:rules.video,stock:p.stock,coins:p.coins});
  }
  finally{closeModal();sync();}
}
async function boot(){
  rules=await config();store=await openStore(rules,language,gameId);await save();
  audio();await start(gameId);requestAnimationFrame(tick);
  if(store.mode==='memory')toast(tr('Storage unavailable. Progress lasts this session only.','存储不可用，本次进度仅在当前页面有效。'));
}
boot().catch(err=>{
  console.error(err);root.innerHTML='<div class="loading"><button class="cta">Retry</button></div>';
  root.querySelector('button').onclick=()=>location.reload();
});
