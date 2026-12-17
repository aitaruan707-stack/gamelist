import {campaign,rng,viewport,box,grad,glow,label,oval,star,path,effects,landscape,scenery,clamp} from '../core/arcade.mjs';

export const items={en:['Hint','Undo','Pocket']};
const colors=[null,['#ff8a6b','#fa3658','#bb144a'],['#fff993','#ffc32b','#ee7b0d'],['#89fff9','#21cadd','#097db0'],['#ffb6ff','#b169fa','#752adb'],['#caff75','#76d425','#23825b'],['#ffffff','#ecf8ff','#9cbedc']];
const pictures=[
  '00111011100/01222122210/12222222221/12662222221/12622222221/12222222221/01222222210/00122222100/00012221000/00001210000/00000100000',
  '00000300000/00003330000/00033333000/33336663333/03366666330/00361616300/00366666300/00366366300/03333033330/03300000330/03000000030',
  '00000555000/00005500500/00555555500/05525552550/11111111111/16111112111/11612111121/01111121110/00121111100/00011211000/00001110000',
  '00222222200/02266666220/22666666622/22611611622/22611611622/22666666622/02261116220/00222222200/00054445000/00044444000/00004440000',
  '00440004400/04224042240/42662426624/42222422224/04222122240/00441114400/04222122240/42222422224/42662426624/04224042240/00440004400',
  '00011111000/00111221100/01112222110/11111111111/11221112211/12222122221/11111111111/00066666000/00061616000/00066666000/00006660000',
  '00000300000/00003330000/00033233000/00332223300/03322222330/33222222233/03322222330/00332223300/00033233000/00003330000/00000300000',
  '00000000000/00011111000/00122222100/01255555210/12533333521/15344444351/53440004435/34400000443/66660006666/66666066666/06660006660',
  '00000500000/00005550000/00225552200/02222222220/22262222222/22262222222/02214441220/00222222200/00022222000/00033433000/00003430000',
  '00003330000/00036663000/00362226300/00324442300/00324442300/00362226300/03366666330/33333333333/33011111033/30012221003/00002020000'
];
export const stages=campaign((level,chapter)=>{
  let rows=pictures[(level-1)%10].split('/').map(row=>Array.from(row,Number));
  // Framed chapters add layers which must be stripped to reveal the inner image.
  for(let z=0;z<chapter;z++){
    const n=rows.length+2;
    rows=Array.from({length:n},(_,y)=>Array.from({length:n},(_,x)=>{
      if(x*y&&x<n-1&&y<n-1)return rows[y-1][x-1];
      return 1+(Math.floor((x+y)/4)+z+level)%5;
    }));
  }
  return {n:rows.length,tiles:rows.flat(),seed:59*level+121,columns:level<=10?3:4,slots:level<16?4:3,chunk:level<10?9:11+chapter};
});
// Scan the four sides in travel order. Only the first occupied cell on a ray is exposed.
function ray({tiles,n},k){
  const side=Math.floor(k/n),i=k%n;
  let j=[(n-1-i)*n,i,i*n+n-1,n*n-1-i][side];
  const step=[1,n,-1,-n][side];
  for(let p=0;p<n;p++,j+=step)if(tiles[j])return j;
  return -1;
}
function sweep(s,gem,k){
  const j=ray(s,k);
  if(s.tiles[j]!==gem.color)return -1;
  s.tiles[j]=0;gem.count--;return j;
}
function lap(s,gem,hits){
  for(let k=0;k<4*s.n&&gem.count;k++){
    const j=sweep(s,gem,k);
    if(j>=0)hits?.push([j,gem.color,k]);
  }
}
function exposed(s){
  return Array.from(new Set(Array.from({length:s.n*4},(_,i)=>ray(s,i)))).filter(j=>j>=0);
}
export function deal(config){
  const {seed,columns,slots,chunk,n,tiles}=config,random=rng(seed);
  const s={tiles:tiles.slice(),n},piles=Array.from({length:columns},()=>[]);
  while(s.tiles.some(Boolean)){
    const edge=exposed(s);
    const color=s.tiles[edge[Math.floor(random()*edge.length)]];
    const count=chunk-Math.floor(random()*4),charge={color,count};
    lap(s,charge);
    const shortest=Math.min(...piles.map(a=>a.length));
    const choices=piles.filter(a=>a.length<=shortest+(n>11?2:0));
    choices[Math.floor(random()*choices.length)].push({color,count:count-charge.count});
  }
  if(seed===stages[0].seed){
    const source=piles.find(pile=>pile.some(gem=>gem.color===6));
    if(source)piles[1].unshift(source.splice(source.findIndex(gem=>gem.color===6),1)[0]);
  }
  return {n,tiles:tiles.slice(),tray:[],slots,piles};
}
function take(s,col){
  if(col>=s.piles.length)return s.tray.splice(col-s.piles.length,1)[0];
  return s.piles[col]?.shift();
}
export function move(s,col,hits){
  const next={...s,tiles:s.tiles.slice(),tray:s.tray.slice(),piles:s.piles.map(p=>p.slice())};
  const picked=take(next,col);if(!picked)return null;
  const gem={...picked};lap(next,gem,hits);
  if(gem.count){
    if(col>=s.piles.length&&gem.count===picked.count)return null;
    next.tray.push(gem);
  }
  if(next.tray.length>next.slots)return null;
  if(next.tray.length===next.slots&&!next.tray.some(g=>exposed(next).some(j=>next.tiles[j]===g.color)))return null;
  return next;
}
export function solve(s,budget=2400){
  const seen=new Set();
  function visit(node){
    if(!node.tiles.some(Boolean))return [];
    if(--budget<0)return null;
    const key=[node.tiles.join(''),node.piles.map(p=>p.length),...node.tray.map(c=>c.color+':'+c.count)].join('|');
    if(seen.has(key))return null;
    seen.add(key);
    const choices=Array.from({length:node.piles.length+node.tray.length},(_,i)=>({i,next:move(node,i)})).filter(x=>x.next);
    choices.sort((a,b)=>a.next.tray.length-b.next.tray.length||(node.piles[b.i]?.length??99)-(node.piles[a.i]?.length??99));
    for(const {i,next} of choices){
      const route=visit(next);
      if(route)return [i,...route];
    }
    return null;
  }
  return visit(s);
}
function jewel(c,x,y,size,id,value){
  const [a,b,d]=colors[id],r=size*.22;
  c.save();c.translate(x-size/2,y-size/2);
  box(c,0,2,size,size,r,d);
  box(c,0,0,size,size-1,r,grad(c,0,size,a,b,d));
  box(c,size*.09,size*.11,size*.82,size*.72,r*.72,grad(c,0,size,b,a,b));
  box(c,size*.12,size*.12,size*.46,size*.11,2,'#ffffffaa');
  if(value)label(c,value,size/2,size*.54,size*.54,'white','#13234e');
  c.restore();
}
function sea(c,w,h){
  const random=rng(390);
  c.fillStyle=grad(c,0,h,'#63ebed','#009cce','#0b599c');c.fillRect(0,0,w,h);
  for(let i=0;i<16;i++)path(c,[w*.31,-h*.3,w*(i*.22-1),h,w*(i*.22-.89),h],'#c8ffff14');
  for(let i=0;i<120;i++){
    const x=w*random(),y=h*random(),r=3+random()*15;
    oval(c,x,y,r,r,'#fff1','#ffffff54',1);oval(c,x-r*.39,y-r*.54,r*.19,r*.12,'#ffffff90');
  }
  for(const side of [0,1]){
    c.save();c.translate(w*side,h);c.scale(side?-1:1,1);
    for(let i=0;i<26;i++){
      const x=random()*w*.26;
      oval(c,x,10,12+random()*18,(w*.29-x)*random()+33,grad(c,-130,150,'#2ddac9','#144087'),null,1,random()-.5);
    }
    c.restore();
  }
}
export function createGame({level,hud,gauges,toast,sound,win,lose}){
  let s=deal(stages[level-1]),runners=[],flights=[],time=0,hint=-1,assists=0,end=0,wide,boardX,boardY,panelX,panelY;
  const arrivals=new Map();
  let press=null,chain=0,bestChain=0,lastHit=-2,bonus=0;
  let forecast=[],hintAt=0,rewind=null,extraAt=-10,ready=[],finished=false;
  const history=[],v=viewport(),fx=effects(),back=landscape('prism',scenery(sea)),total=s.tiles.filter(Boolean).length;
  const remaining=()=>s.tiles.filter(Boolean).length;
  const boardSize=270,spacing=()=>300/s.piles.length,period=2.25;
  const column=i=>panelX+(i-(s.piles.length-1)/2)*spacing();
  const slot=i=>panelX+(i-(s.slots-1)/2)*49;
  const source=i=>i<s.piles.length?[column(i),panelY+137]:[slot(i-s.piles.length),panelY+29];
  const xy=i=>[boardX+((i%s.n+.5)/s.n-.5)*boardSize,boardY+((Math.floor(i/s.n)+.5)/s.n-.5)*boardSize];
  const crossing=k=>(Math.floor(k/s.n)+.5+((k%s.n+.5)/s.n-.5)*boardSize/312)/4;
  function track(progress){
    const t=Math.max(0,Math.min(3.99999,progress*4)),i=Math.floor(t),a=156,u=(t-i-.5)*a*2;
    return [boardX+[-a,u,a,-u][i],boardY+[-u,-a,u,a][i]];
  }
  function sync(){
    // Keep replay affordances in sync with the *visible* perimeter, even during a lap.
    const edge=s.tray.length?exposed(s):[];
    ready=s.tray.map(g=>edge.some(j=>s.tiles[j]===g.color));
    hud((total-remaining())+'/'+total,(s.slots-s.tray.length)+' free');
    gauges(1-remaining()/total,1-s.tray.length/s.slots);
  }
  function indexAt(x,y){
    if(y>panelY+99&&y<panelY+215&&Math.abs(x-panelX)<150){
      const i=Math.floor((x-panelX+150)/spacing());
      if(Math.abs(x-column(i))<=39)return i;
    }
    if(y>panelY&&y<panelY+60){
      const i=Math.round((x-panelX)/49+(s.slots-1)/2);
      if(i>=0&&i<s.tray.length)return i+s.piles.length;
    }
    return -1;
  }
  function launch(list,gem,i){
    const t=Math.min(0,...list.map(g=>g.t-.20))-.14;
    const runner={...gem,t,depart:t,k:0,source:i};
    list.push(runner);return runner;
  }
  // Both preview and play use the same crossing order. Gliders can expose
  // tiles for each other while travelling around different sides.
  function orbit(board,list,dt,hit,land){
    for(let i=0;i<list.length;i++){
      const g=list[i];g.t+=dt;
      while(g.count&&g.k<4*board.n&&g.t/period>=crossing(g.k)){
        const j=sweep(board,g,g.k++);
        if(j>=0)hit(g,j);
      }
      if(g.count&&g.t<period)continue;
      list.splice(i--,1);
      let pocket;
      if(g.count){
        if(board.tray.length===board.slots)return false;
        pocket={color:g.color,count:g.count};
        board.tray.push(pocket);
      }
      land?.(g,pocket);
    }
    return true;
  }
  function planQueued(){
    if(!press||press.cancel||end||time-press.start<.22)return;
    if(runners.length>=5){press.hits=null;return;}
    const i=press.i;
    if(!runners.length){
      if(press.hits&&!press.live)return;
      press.live=false;press.hits=[];press.safe=!!move(s,i,press.hits);return;
    }
    const board={...s,tiles:s.tiles.slice(),tray:s.tray.slice(),piles:s.piles.map(p=>p.slice())};
    const list=runners.map(g=>({...g}));
    const newest=launch(list,take(board,i),i),hits=[];
    const collect=(g,j)=>{if(g===newest)hits.push([j,g.color,g.k-1]);};
    let safe=true;
    while(list.length&&safe)safe=orbit(board,list,1/60,collect);
    const edge=exposed(board);
    press.live=true;press.hits=hits;
    press.safe=safe&&(board.tray.length<board.slots||board.tray.some(g=>edge.some(j=>board.tiles[j]===g.color)));
  }
  function choose(i){
    press=null;
    if(end||finished||i<0)return;
    if(runners.length>=5){toast('All five gliders are out');return;}
    if(!(s.piles[i]?.length||s.tray[i-s.piles.length]))return;
    const snapshot=structuredClone({s,runners,hint,forecast,bestChain,bonus,launch:i});
    const gem=take(s,i);history.push(snapshot);hint=-1;forecast=[];rewind=null;
    arrivals.delete(gem);launch(runners,gem,i);
    sound('launch');sync();
  }
  function use(i){
    if(end||finished||![0,1,2].includes(i))return false;
    press=null;
    if(i===0){
      if(hint!==-1){hintAt=time;toast('Follow the gold outline');return false;}
      if(runners.length){toast('Wait for the gliders to return');return false;}
      const route=solve(s);
      if(!route?.length){toast('Try Undo or add a pocket');return false;}
      hint=route[0];hintAt=time;forecast=[];
      move(s,hint,forecast);
      sound('scan');
    }else if(i===1){
      if(!history.length){toast('Make a move first');return false;}
      let n=history.length-1;
      const unchanged=prev=>!runners.length&&!prev.runners.length&&prev.launch>=s.piles.length&&
        prev.s.tray.length===s.tray.length&&prev.s.tray.every((g,j)=>g.color===s.tray[j].color&&g.count===s.tray[j].count);
      // A blocked replay of the sole waiting gem may leave no visible change at all.
      while(n>=0&&unchanged(history[n]))n--;
      if(n<0){toast('That lap changed nothing');return false;}
      const prev=history[n],restored=[];
      history.length=n;
      prev.s.tiles.forEach((id,k)=>{if(id&&!s.tiles[k])restored.push(k);});
      const slots=s.slots;
      ({s,runners,hint,forecast,bestChain,bonus}=prev);lastHit=-2;chain=0;s.slots=slots;hintAt=time;fx.clear();flights=[];arrivals.clear();
      rewind={start:time,launch:prev.launch,restored};
      sound('rewind');
    }else{
      if(s.slots>=6){toast('The tray is at its widest');return false;}
      s.slots++;extraAt=time;
      fx.emit(slot(s.slots-1),panelY+28,'#ffea7e',14,'+1');
      sound('power');
    }
    assists++;sync();return true;
  }
  function tick(dt){
    if(finished)return;
    time+=dt;fx.tick(dt);
    if(time-lastHit>.48)chain=0;
    for(const [gem,start] of arrivals)if(time-start>.24)arrivals.delete(gem);
    if(rewind&&time-rewind.start>=.78)rewind=null;
    for(const f of flights){
      f.t+=dt;
      if(f.t>=.095&&!f.hit){
        f.hit=true;fx.emit(...xy(f.j),colors[f.id][0],6);sound('chip',f.pitch);
      }
    }
    flights=flights.filter(f=>f.t<.21);
    if(end){
      if((end-=dt)<=0){
        finished=true;
        if(!remaining())win(Math.max(0,total*20+bonus-history.length-assists*60),Math.max(1,3-assists));
        else lose('The tray filled up. Send a waiting gem back around the mosaic.');
      }
      return;
    }
    if(!runners.length){planQueued();return;}
    let changed=false;
    const safe=orbit(s,runners,dt,(g,j)=>{
      chain++;bestChain=Math.max(bestChain,chain);lastHit=time;
      if(chain%5===0){
        bonus+=25;
        fx.emit(boardX,boardY+16,'#fff0a4',10,chain+' chain  +25');
      }
      flights.push({j,id:g.color,pitch:[0,2,4,7,9,12][Math.min(5,Math.floor((chain-1)/2))],progress:crossing(g.k-1),t:0});changed=true;
    },(g,pocket)=>{
      changed=true;
      if(pocket){arrivals.set(pocket,time);sound('tile');}
      else{fx.emit(...track(g.t/period),'#fffba4',12);sound('chain',g.color);}
    });
    if(!safe)end=.48;
    planQueued();
    if(changed){
      sync();
      if(!remaining())end=.54;
      else if(!runners.length&&s.tray.length===s.slots&&!ready.some(Boolean))end=.52;
    }
  }
  sync();
  return {
    resize(w,h){
      press=null;wide=w/h>1.34;
      v.fit(w,h,wide?770:386,wide?402:614);
      boardX=wide?201:193;boardY=wide?201:192;panelX=wide?580:193;panelY=wide?98:386;
    },
    boostState:()=>[hint>=0||0,!!rewind||0,time-extraAt<1.5||0],
    screenPoint:(x,y)=>v.screen(x,y),
    pointer(type,x,y){
      if(type==='cancel'||end||finished){press=null;return;}
      const i=indexAt(...v.input(x,y));
      if(type==='down'){
        const gem=s.piles[i]?.[0]||s.tray[i-s.piles.length];
        press=gem?{i,start:time,gem}:null;
      }else if(press){
        press.cancel=press.i!==i;
        if(type==='up'){
          const source=press.gem;press=null;
          if(source===(s.piles[i]?.[0]||s.tray[i-s.piles.length]))choose(i);
        }
      }
    },
    key(k,on){if(on&&/^[0-9]$/.test(k))choose((+k||10)-1);},use,update:tick,
    state:()=>({...structuredClone(s),chain,bestChain,bonus,livePlan:!!press?.live&&!press.cancel,returning:arrivals.size,plan:press?.hits&&!press.cancel?press.hits.map(([j])=>j):null,targets:[...s.piles,...s.tray].map((_,i)=>source(i)),runners,hint,ready,preview:forecast.map(([j])=>j),assists,remaining:remaining(),report:[total+' tiles · Best chain ×'+bestChain,'Use no boosters for three stars.']}),
    draw(c){
      back(c,v.w,v.h);v.apply(c);
      box(c,boardX-182,boardY-176,364,364,35,'#104c82');
      box(c,boardX-182,boardY-182,364,364,35,grad(c,boardY-170,340,'#f1ffff','#6ef4fc','#1b8fea'),'#e5ffff',3);
      box(c,boardX-175,boardY-175,350,350,30,grad(c,boardY-160,320,'#204a83','#09689d'),'#1066b0',3);
      box(c,boardX-139,boardY-139,278,278,10,'#0b3055','#56bce9',2);
      for(let i=0;i<24;i++){
        const t=(i/24+time*.045)%1,[x,y]=track(t);
        c.save();c.translate(x,y);c.rotate(Math.floor(t*4)*Math.PI/2);
        path(c,[-4,2,0,-2,4,2],null,'#95f6ff65',2.4);c.restore();
      }
      const size=boardSize/s.n;
      s.tiles.forEach((id,i)=>{
        const [x,y]=xy(i);
        if(id)jewel(c,x,y,size-1.7,id);
        else oval(c,x,y,1.8,1.8,'#72b6cc4a');
      });
      const plan=press?.cancel?null:press?.hits;
      if(plan){
        for(const [j] of plan){
          const [x,y]=xy(j),r=size*.45;
          box(c,x-r,y-r,r*2,r*2,r*.38,'#b0fff439','#75fff3',2.5);
          star(c,x,y,4+Math.sin(time*7)*2,'#fff');
        }
      }else if(hint>=0&&forecast.length){
        // Show one ray at a time. Rendering all the beams at once hides the mosaic.
        const f=((time-hintAt)*2.35)%forecast.length;
        forecast.forEach(([j,id,k],i)=>{
          const [u,b]=xy(j),hot=i===Math.floor(f),r=size*.47;
          box(c,u-r,b-r,r*2,r*2,r*.42,hot?'#fff5':'#fff1','#fff9a5',hot?3:1.5);
          if(!hot)return;
          const [sx,sy]=track(crossing(k)),t=f-i;
          c.save();c.setLineDash([4,4]);c.lineDashOffset=-time*30;
          path(c,[sx,sy,u,b],null,'#fff8bd',1.8);c.restore();
          star(c,sx+(u-sx)*t,sy+(b-sy)*t,8);
          jewel(c,sx,sy,17,id);
        });
      }
      if(rewind){
        const t=(time-rewind.start)/.78;
        c.save();c.globalAlpha=1-t;
        for(const j of rewind.restored){
          const [u,b]=xy(j);
          oval(c,u,b,size*.5,size*.5,'#b4fffa6f','#d2fcff',2);
        }
        const [u,b]=source(rewind.launch);
        for(let i=0;i<14;i++){
          const q=clamp(t*1.26-i*.018,0,1),[sx,sy]=track(1-q),k=q**4;
          star(c,sx+(u-sx)*k,sy+(b-sy)*k,10-i*.57,'#cffffe');
        }
        c.restore();
      }
      const x=panelX,y=panelY;
      box(c,x-168,y,336,59,22,'#103668e8','#7cf7ff',2);
      for(let i=0;i<s.slots;i++){
        const cx=slot(i),hot=(plan?press.i:hint)===s.piles.length+i;
        const fresh=i===s.slots-1&&time-extraAt<1.5;
        box(c,cx-20,y+10,40,40,12,fresh?'#246b81':'#082950',hot||fresh?'#ffe960':ready[i]?'#8affde':'#3f80af',hot?5:2);
        if(s.tray[i]){
          c.save();if(arrivals.has(s.tray[i]))c.globalAlpha=.35;
          jewel(c,cx,y+29,38,s.tray[i].color,s.tray[i].count);c.restore();
        }
        else label(c,'+',cx,y+31,21,'#82acdc');
        if(ready[i]&&hint===-1){
          const b=y+14+Math.sin(time*6)*2;
          oval(c,cx+14,b,9,9,'#068e80','#adffdd',1.5);
          path(c,[cx+10,b+2,cx+14,b-3,cx+18,b+2],null,'#fff',2);
        }
        if(fresh||hot)star(c,cx+19,y+10,7+3*Math.cos(time*7),'#fffdd9');
      }
      const hintText=(hint>=s.piles.length?'Replay':'Launch')+' highlighted gem · '+(forecast.length?forecast.length+(forecast.length===1?' hit':' hits'):'Open column');
      const caption=plan?(plan.length+(plan.length===1?' hit · ':' hits · ')+(press.safe?(press.gem.count-plan.length)+' left':'Blocked')+' · Slide off to cancel'):
        time-extraAt<1.1?'Extra pocket ready':rewind?'Launch undone':hint>=0?hintText:
        runners.length?runners.length+' / 5 in orbit'+(chain>=2?'  ·  Chain ×'+chain:''):ready.some(Boolean)?'Replay a marked gem':history.length?'Match the outside colors':'Tap to launch · Hold to preview';
      label(c,caption,x,y+83,plan?16:19,plan?'#adfff0':hint>=0?'#fff49e':'white','#11386a');
      s.piles.forEach((p,i)=>{
        const cx=column(i);
        box(c,cx-35,y+104,70,109,20,'#123364b5','#72dbf9',1.5);
        if(p[1])jewel(c,cx,y+189,36,p[1].color,p[1].count);
        if(!p.length)return;
        const cy=y+137+Math.sin(time*3+i)*2;
        if((plan?press.i:hint)===i)box(c,cx-37,cy-37,74,76,22,'#ffcf26','#fffad6',4);
        jewel(c,cx,cy,58,p[0].color,p[0].count);
        if((plan?press.i:hint)===i)star(c,cx+24,cy-24,14);
      });
      for(const [gem,start] of arrivals){
        const t=clamp((time-start)/.24,0,1),u=1-(1-t)**2;
        const [a,b]=track(1),dx=slot(s.tray.indexOf(gem))-a,dy=y+29-b;
        jewel(c,a+dx*u,b+dy*u-42*Math.sin(Math.PI*u),33+5*u,gem.color,gem.count);
      }
      for(const g of runners){
        const [u,b]=track(g.t/period),[ox,oy]=source(g.source);
        const queue=Math.max(0,-g.t)*108;
        const settle=clamp((g.t-g.depart)/.14,0,1);
        const px=ox+(u+queue-ox)*settle,py=oy+(b-oy)*settle-33*Math.sin(Math.PI*settle);
        oval(c,px,py,24,24,glow(c,px,py,24,'#ffffffa0',colors[g.color][0]+'00'));
        jewel(c,px,py,33,g.color,g.count);
      }
      for(const f of flights){
        const [u,b]=xy(f.j),q=Math.min(1,f.t/.095),[sx,sy]=track(f.progress);
        const k=Math.max(0,1-(f.t-.095)/.115);
        jewel(c,u,b,(size-1.7)*Math.min(1,k),f.id);
        const px=sx+(u-sx)*q,py=sy+(b-sy)*q;
        if(!f.hit)path(c,[sx,sy,px,py],null,colors[f.id][0],3);
        star(c,px,py,f.hit?11*k:7,'#fffdd6');
      }
      fx.draw(c);
    }
  };
}
