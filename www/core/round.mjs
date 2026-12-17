// The banner and summary use actual run data. They never write to the save.
import {tour} from './tour.mjs';
import {icon} from './icons.mjs';
import {boosterIcon,treasure} from './boosters.mjs';

const chapters={
  ...Object.fromEntries(Object.entries({
    prism:['Coral Pier','Candy Cove','Gem Falls','Rainbow Reef','Prism Palace'],
    velvet:['The Lounge','Brass Rail','Silk Pocket','Midnight Club','Grand Final'],
    puffin:['Blue Lagoon','Coral Run','Breezy Bay','Storm Sound','Beacon Peak'],
    glowcap:['Fern Glade','Mossy Hollow','Moonlit Marsh','Wisp Woods','Elder Grove'],
    sunbay:['Sunrise Pier','Palm Coast','Citrus Beach','Harbor Hill','Golden Mile']
  }).map(([id,names])=>[id,names.map(n=>[n])])),
  jelly:[['Strawberry Picnic','草莓野餐'],['Peach Grove','蜜桃小径'],['Sugar Stars','星糖花园'],['Berry Duets','双莓物语'],['Starlit Banquet','星光盛宴']],
  mahjong:[['Bamboo Trail','竹林小径'],['Jade Courtyard','翠玉庭院'],['Cloud Gate','青云门'],['Maple Terrace','枫叶台'],['Moonlit Summit','月照金峰']],
  defense:[['Crystal Keep','水晶哨站'],['Moonstone Pass','月石关口'],['Shadow Vale','暗影山谷'],['Frost Watch','霜华高塔'],['Twin Crowns','双王城堡']]
};

export function chapterName(id,index,tr){
  return tr(...(tour[id]?.chapters||chapters[id])[index]);
}
export function performanceText(id,state,stars,tr){
  if(state.report)return state.report;
  if(id==='defense'){
    const {hp,defeats}=state;
    return [
      tr('HP '+hp+'/100 · '+defeats+' defeated','水晶耐久 '+hp+'/100 · 击退 '+defeats),
      stars<3 ? tr('Keep at least 90 HP for three stars.','保留至少 90 点耐久可获三星') :
        hp===100?tr('Flawless defense!','水晶毫发无损！'):tr('Three-star defense!','三星守护成功！')
    ];
  }
  if(id==='mahjong'){
    const {seconds,duration,bestCombo}=state;
    const limit=Math.floor(duration*.48)+1;
    return [
      tr(seconds+'s left · Best combo ×'+bestCombo,'剩余 '+seconds+' 秒 · 最高连击 ×'+bestCombo),
      stars<3?tr('Finish with '+limit+'s left for three stars.','争取剩余至少 '+limit+' 秒，挑战三星'):tr('Three stars for speed!','手速出众，拿下三星！')
    ];
  }
  const {level,cuts,goal,evenness,assist}=state;
  return [
    tr(cuts+(cuts===1?' cut':' cuts')+' · '+goal+' pieces',cuts+' 刀 · '+goal+' 块果冻')+
      (level<=6?tr(' · '+evenness+'% even',' · 均匀度 '+evenness+'%'):''),
    stars<3 ? tr('Earn three stars without hints, undos or extra cuts.','辅助 '+assist+' 次，独立完成且不超刀可获三星'):
      level<=6?tr('Three stars, no assists!','独立切分，拿下三星！'):tr('Every star has a home!','每组星星都分到果冻啦！')
  ];
}
const titles={
  puffin:['Home safe!','Flock scattered'],
  velvet:['Rack won!','Rack lost'],
  mahjong:['Board clear!','Time’s up!'],
  jelly:['Sweet victory!','Out of cuts'],
  defense:['Crystal safe!','Crystal down'],
  sunbay:['Shift complete!','Road closed'],
  prism:['Mosaic clear!','Tray full'],
  glowcap:['Daybreak!','Lights out']
};
function headline(id,won,level,last,state){
  const pair=tour[id]?.titles||titles[id];
  if(!won)return pair[1];
  if(id==='velvet'&&state.duo)return state.report[0].split(' · ')[0]+'!';
  if(last)return 'All 50 clear!';
  if(level%10===0)return 'Chapter clear!';
  return pair[0];
}

// Keep the game art intact inside a gold setting. Both halves of the laurel share one drawing.
function crest(title,stars){
  const frond=Array.from({length:6},(_,i)=>{
    const u=i/5,x=101-49*u+32*u*u,y=169-96*u;
    return '<g transform="translate('+x+' '+y+') rotate('+(-75+12*i)+')"><path d="M0 0Q-23 -8 -10 -46Q14 -13 0 0Z"/><path d="M0 -2L-9 -40Q-15 -13 0 -2" fill="#fffbc0" stroke="none" opacity=".72"/></g>';
  }).join('');
  const half='<path d="M122 184Q40 136 83 49" stroke="url(#award-gold)" stroke-width="5" fill="none"/>'+frond;
  const tail='<path d="M70 174L8 169 27 201 7 228 84 229 105 205Z" fill="#9c1640"/><path d="M74 178L16 174 32 201 16 222 84 223" fill="url(#award-band)" stroke="none"/><path d="M54 203L85 227 111 203Z" fill="#6b1538"/>';
  const pair=markup=>markup+'<g transform="translate(420 0) scale(-1 1)">'+markup+'</g>';
  const medals=stars?'<div class="stars" role="img" aria-label="'+stars+'/3">'+[1,2,3].map(n=>'<span class="'+(n>stars?'dim':'')+'">'+icon('star')+'</span>').join('')+'</div>':'';
  return `<div class="honors">
    <div class="aura" aria-hidden="true"></div>
    <svg class="laurel" aria-hidden="true" viewBox="0 0 420 300">
      <defs>
        <linearGradient id="award-gold" x2=".4" y2="1"><stop stop-color="#fffcc3"/><stop offset=".32" stop-color="#ffc123"/><stop offset=".52" stop-color="#fff78d"/><stop offset="1" stop-color="#e37a05"/></linearGradient>
        <linearGradient id="award-band" x2="0" y2="1"><stop stop-color="#ff9660"/><stop offset=".32" stop-color="#ff4846"/><stop offset=".69" stop-color="#e62041"/><stop offset="1" stop-color="#b60b42"/></linearGradient>
      </defs>
      <g fill="url(#award-gold)" stroke="#de8223" stroke-linejoin="round" stroke-width="1.4">${pair(half)}</g>
    </svg>
    <div class="cameo" aria-hidden="true"></div>
    <svg class="sash" aria-hidden="true" viewBox="0 0 420 300" stroke="url(#award-gold)" stroke-width="2.7" stroke-linejoin="round">
      ${pair(tail)}
      <path d="M49 151Q210 119 371 151L363 215Q210 189 57 215Z" fill="#7b1431" stroke="#6d1724" stroke-width="7"/>
      <path d="M49 149Q210 116 371 149L363 212Q210 184 57 212Z" fill="url(#award-band)" stroke-width="4"/>
      <path d="M55 154Q210 122 365 154M62 205Q210 178 358 205" stroke="#ffe4a2" stroke-width="1.5" fill="none" opacity=".87"/>
      <path d="M59 157Q210 125 361 157L360 171Q211 144 60 171Z" fill="#ffcf94" opacity=".13" stroke="none"/>
    </svg>
    <h2 id="modal-title" class="ribbon-title${title.length>12?' long':''}">${title}</h2>
    ${medals}
    <i class="glimmer"></i><i class="glimmer"></i><i class="glimmer"></i>
  </div>`;
}
function details(id,state,stars,tr){
  if(id==='puffin'){
    const n=state.flock,delta=state.goal-n;
    return [n+' '+(n===1?'bird':'birds')+' home',delta>0?delta+' more for three stars':delta<0?(-delta)+' above target':'Right on target'];
  }
  if(id==='velvet'&&state.report)return [state.shots+' shots · '+state.report[0].split(' · ').at(-1),stars===3?'Foul-free win':'Win without a foul for three stars'];
  if(id==='glowcap')return [state.report[0],Math.floor(state.light)+' light left'+(stars<3?' · Aim for 70':'')];
  if(id==='sunbay')return [state.report[0],stars===3?'Gold time achieved':'Finish in '+state.gold+'s for three stars'];
  if(id==='prism')return [state.report[0],stars===3?'No assists':'Clear without boosters for three stars'];
  return performanceText(id,state,stars,tr);
}

function chapterStrip(id,level,progress,tr){
  const index=Math.floor((level-1)/10);
  const marks=Array.from({length:10},(_,i)=>progress[index*10+i+1]||0);
  const count=marks.filter(Boolean).length;
  const name=chapterName(id,index,tr);
  const track=marks.map((n,i)=>'<i class="'+(n===3?'gold':n?'clear':'')+((level-1)%10===i?' here':'')+'"></i>').join('');
  return '<div class="chapter-ribbon"><span>'+name+'</span><div aria-hidden="true">'+track+'</div>'+count+'/10</div>';
}
export function summary({id,state,progress,score,best,previous=0,amount,stars,tr,level=state.level||1,last=false}){
  const title=headline(id,true,level,last,state);
  const [result,tip]=details(id,state,stars,tr);
  const record=score>previous&&previous>0&&amount;
  const heading=record?'New best!':tr('Score','得分');
  const stats=`<div class="tally-result">
      <div class="score-total">${heading}<b data-total="${score}">${score.toLocaleString('en')}</b></div>
      ${score<best?'<div>'+tr('Best','最高得分')+'<b>'+best.toLocaleString('en')+'</b></div>':''}
      <div class="prize-total">${amount?tr('Earned','奖励'):tr('Progress not saved','进度未保存')}<b>${amount?icon('coin')+'+'+amount:'—'}</b></div>
    </div>`;
  return crest(title,stars)+`<div class="recap"><div class="report">
    <strong><em>${tr('Level '+level,'第 '+level+' 关')}</em>${result}</strong><small>${tip}</small>
    </div>${stats}${amount&&progress?chapterStrip(id,level,progress,tr):''}</div>`;
}

export function lossSummary({id,state,level,reason}){
  const title=headline(id,false,level,false,state);
  const lost={
    puffin:[state.index+' / '+state.routeLength+' gates','Follow the green rings. A shield can save one miss.'],
    jelly:[state.pieces?.length+' / '+state.goal+' pieces','Slice several pieces with one swipe.'],
    mahjong:[state.pairs+' / '+state.target+' pairs','Clear the top layer to open more pairs.'],
    defense:['Wave '+state.wave+' / '+state.waves,'Upgrade a tower near the crystal before the next wave.'],
    glowcap:[Math.floor(state.elapsed)+'s survived','Catch gold fireflies to restore your light.'],
    prism:[state.remaining+' tiles left','Send waiting gems back around before the tray fills.'],
    velvet:[state.shots+' shots',reason]
  }[id]||[state.report?.[0]||'Try again',reason||state.report?.[1]];
  return crest(title,0)+`<div class="recap"><div class="report"><strong><em>Level ${level}</em>${lost[0]}</strong><small>${lost[1]}</small></div></div>`;
}

export function actions({won,levelsOnly,video,itemIds}){
  const side=(act,art,text)=>'<button class="result-side" data-act="'+act+'" aria-label="'+text+'" title="'+text+'">'+icon(art)+'</button>';
  const [act,title,glyph]=!won?['restart','Try again','restart']:levelsOnly?['levels','Levels','grid']:['next','Next level','play'];
  const gift=video?`<button class="result-offer" data-act="offers" aria-label="Preview ${video.provider==='demo'?'demo':'video'} bonus, ${video.coins} coins and ${video.stock.reduce((a,b)=>a+b,0)} boosters">
    <i class="shine-strip"></i>${treasure}
    <span class="offer-gold"><span>${icon('play')}${video.provider==='demo'?'Demo bonus':'Video bonus'}</span><b>${icon('coin')}+${video.coins}</b></span>
    <span class="boost-bundle">${itemIds.map((item,i)=>'<span>'+boosterIcon(item)+'<b>+'+video.stock[i]+'</b></span>').join('')}</span>
  </button>`:'';
  return `<div class="finish-actions">${gift}<div class="result-nav">
    ${won?side('restart','restart','Replay'):''}
    <button class="continue" data-act="${act}">${title}${icon(glyph)}</button>
    ${levelsOnly?'':side('levels','grid','Levels')}
  </div></div>`;
}
// A short, non-blocking arc of glints. Removing the panel cancels the animations.
export function sparkle(panel,stars){
  if(!panel.animate || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const host=panel.querySelector('.stars');
  const score=panel.querySelector('[data-total]');
  const start=performance.now(),total=Number(score.dataset.total);
  function reveal(now){
    if(!score.isConnected)return;
    const t=Math.max(0,Math.min(1,(now-start)/720));
    score.textContent=Math.round(total*(1-(1-t)**3)).toLocaleString('en');
    if(t<1)requestAnimationFrame(reveal);
  }
  requestAnimationFrame(reveal);
  const honors=panel.querySelector('.honors');
  const spread=Math.min(innerWidth*.45,446),height=Math.min(innerHeight*.44,352);
  const foil=['#ffdc38','#6ff7f5','#ff6680','#fff3ac','#97ea42'];
  for(let i=0;i<16+stars*9;i++){
    const bit=document.createElement('i');
    bit.className='award-bit';bit.setAttribute('aria-hidden','true');
    bit.style.background=foil[i%foil.length];
    honors.append(bit);
    const dx=(i%2?1:-1)*spread*(.48+.7*Math.random()),dy=height*(.22+Math.random()*.72);
    const a=bit.animate([
      {transform:'scale(0)',opacity:0},
      {transform:'translate('+dx*.72+'px,'+(-dy)+'px) rotate(177deg)',opacity:1,offset:.31},
      {transform:'translate('+dx+'px,'+dy*.18+'px) rotate(438deg) scaleX(.47)',opacity:.95,offset:.68},
      {transform:'translate('+dx*.88+'px,'+height+'px) rotate(668deg)',opacity:0}
    ],{duration:1400+500*Math.random(),delay:120+Math.random()*390,fill:'both'});
    a.onfinish=()=>bit.remove();
  }
  for(let i=0;i<stars*6;i++){
    const star=i%stars,angle=(i*2.4),r=30+Math.random()*28;
    const glint=document.createElement('i');
    glint.setAttribute('aria-hidden','true');
    host.children[star].append(glint);
    const dx=Math.cos(angle)*r,dy=Math.sin(angle)*r;
    const a=glint.animate([
      {opacity:0,transform:'scale(.2)'},
      {opacity:1,transform:'translate('+dx*.66+'px,'+dy*.66+'px) scale(1)',offset:.45},
      {opacity:0,transform:'translate('+dx+'px,'+(dy+5)+'px) scale(.15)'}
    ],{duration:560,delay:240+star*150+i*7,easing:'ease-out',fill:'both'});
    a.onfinish=()=>glint.remove();
  }
}
