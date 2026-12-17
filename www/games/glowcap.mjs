import {campaign,clamp,dist,rng,viewport,box,grad,glow,label,oval,path,star,pill,effects,landscape} from '../core/arcade.mjs';
export const items={en:['Bloom','Frost','Pulse']};
const W=390,H=510,N=13,M=17,cell=30;
const index=(x,y)=>Math.floor(x/cell)+Math.floor(y/cell)*N;
const point=i=>({x:(i%N+.5)*cell,y:(Math.floor(i/N)+.5)*cell});
const range=(a,b)=>dist(a.x,a.y,b.x,b.y);
const adj=i=>[i>=N?i-N:-1,i<N*(M-1)?i+N:-1,i%N?i-1:-1,i%N<N-1?i+1:-1].filter(n=>n!==-1);
export const stages=campaign((level,ch)=>{
  const random=rng(level*104729),stumps=new Set();
  for(let attempt=0;attempt<800&&stumps.size<7+ch*2;attempt++){
    const i=2+Math.floor(random()*9)+(2+Math.floor(random()*13))*N;
    if(range(point(i),point(110))>71&&[...stumps].every(j=>range(point(j),point(i))>=80))stumps.add(i);
  }
  return {stumps:[...stumps],duration:24+Math.floor(level*.68),interval:1.52-.017*level,drain:3.6+.046*level,speed:39+.73*level};
});
// Reverse shortest paths let every wisp use the same field, rebuilt only when the player changes cell.
export function flow(start,blocks){
  const costs=new Int16Array(N*M).fill(-1),queue=[start];
  costs[start]=0;
  for(let i=0;i<queue.length;i++){
    const cur=queue[i];
    for(const n of adj(cur))if(costs[n]<0&&!blocks.has(n)){
      costs[n]=costs[cur]+1;queue.push(n);
    }
  }
  return costs;
}
function spirit(c,x,y,t,active,lean,stride,speed,joy,hurt,dashing){
  c.save();c.translate(x,y);
  const hop=Math.sin(joy*Math.PI),flinch=Math.sin(hurt*Math.PI);
  oval(c,0,15,19-4*hop,6,'#0a062299');
  if(active){
    const col=hurt?'#ff8586':'#84f6ff';
    oval(c,0,0,25,25,col+'44',col,1.7);
  }
  c.translate(flinch*Math.sin(hurt*19)*3,Math.sin(t*5)*2-speed*2*Math.abs(Math.sin(stride))-hop*7);
  c.rotate(lean*(dashing?.38:.16));
  c.scale(1+.15*flinch-.08*hop,1-.21*flinch+.1*hop);
  for(const a of [-1,1]){
    oval(c,8*a+speed*3*a*Math.cos(stride),12-a*speed*4*Math.sin(stride),5,4,'#ffbf6c');
    oval(c,14*a,6-hop*9+a*speed*3*Math.cos(stride),4,6,grad(c,-4,14,'#ffe094','#fffbd3','#ffc464'),null,1,-a*(.6+1.3*hop));
  }
  oval(c,0,1,14,14,grad(c,-12,26,'#ffac3a','#fff9cb','#ffe08d'));
  c.save();c.translate(lean*2.8,0);c.lineCap='round';
  for(const a of [-1,1]){
    const u=a*6;
    if(hurt||dashing)path(c,[u+2*a,1,u-2*a,3,u+2*a,5],null,'#382151',1.8);
    else if(joy){
      c.beginPath();c.arc(u,4,2.4,Math.PI,Math.PI*2);c.lineWidth=1.8;c.strokeStyle='#382151';c.stroke();
    }else if(t%3.17<.123)path(c,[u-2,4,u+2,4],null,'#382151',1.8);
    else{
      oval(c,u,3,2.2,3.6,'#382151');
      oval(c,u-.5,1.7,.84,.9,'#fff');
    }
    oval(c,a*9,7,2.6,1.3,'#ff8a6e');
  }
  if(hurt||joy)oval(c,0,8,2,2.2,'#92354a');
  else path(c,[-1.6,7,0,8.1,1.6,7],null,'#a84840',1.1);
  c.restore();
  c.translate(0,Math.sin(stride*2)*speed*1.3);
  c.rotate(-lean*.08);
  oval(c,0,-5,20,4.3,'#b93826','#ffd684',1);
  for(let j=-4;j<=4;j++)path(c,[j*4,-2.4-j*j*.13,j*3,-5.6],null,'#ffe594',1);
  c.beginPath();c.moveTo(-21,-6);c.bezierCurveTo(-18,-34,18,-34,21,-6);
  c.bezierCurveTo(22,0,-22,0,-21,-6);
  c.fillStyle=grad(c,-26,24,'#fff494','#ffb329','#f04f1d');c.fill();
  c.strokeStyle='#fff990';c.lineWidth=1.5;c.stroke();
  for(const [u,v,r] of [[-9,-14,4],[4,-20,3],[12,-10,2],[1,-9,2]]){
    oval(c,u,v+.8,r,r*.8,'#be5d2499');oval(c,u,v,r,r*.8,'#fff3aa');
  }
  const sway=2*Math.sin(t*4)-lean*4;
  path(c,[5,-23,6+sway,-28,9+sway,-31],null,'#398973',2);
  oval(c,11+sway,-30,6,3,grad(c,-33,6,'#efff7a','#3ce3a4','#279d83'),null,1,-.52);
  oval(c,3+sway,-30,4,2.4,'#96eca4',null,1,.6);
  star(c,-14,-18,4+hop*3);c.restore();
}
function stump(c,x,y){
  oval(c,x,y+9,21,10,'#0e0c2599');
  for(let i=-2;i<=2;i++)oval(c,x+i*6,y,5,15,'#492d57','#1c193d',1,-i*.16);
  oval(c,x,y-8,17,11,'#986581','#62b8a8',2);
  oval(c,x,y-8,12,7,null,'#583053',2);oval(c,x,y-8,6,3,'#6a4157');
  c.beginPath();c.ellipse(x,y-8,15,9,0,3.42,5.67);
  c.lineWidth=1.3;c.strokeStyle='#e9c685';c.stroke();
  path(c,[x+4,y-8,x+10,y-8,x+8,y-7,x+15,y-5],null,'#492947',1.5);
  for(let i=0;i<5;i++){
    const u=x-15+i*3.3,b=y+8+Math.sin(x+i)*2;
    oval(c,u,b,2.6,6,grad(c,b-7,13,'#c6f86c','#29bbc0','#125474'),null,1,i-.9);
  }
  for(const i of [0,1]){
    const u=x+11+i*5,b=y+6-i*4;
    box(c,u-1,b,2.4,7,1,'#b3e6e7');
    oval(c,u,b,4,3,grad(c,b-3,6,'#ffd9e6','#ff6698','#8a2d87'));
    oval(c,u-1.3,b-.7,1,.8,'#fff');
  }
}
function wisp(c,x,y,t,hp,frozen,boss){
  c.save();c.translate(x,y+(frozen?0:Math.sin(t*5+x*.07)*3));
  if(boss)c.scale(1.65,1.65);
  const hue=frozen?'#78e4ff':boss?'#ff5577':hp>1?'#f894ff':'#9675ff';
  oval(c,0,0,27,27,glow(c,0,0,27,hue+'88',hue+'00'));
  c.beginPath();c.moveTo(-13,13);c.bezierCurveTo(-20,-25,19,-19,13,10);
  const ripple=frozen?0:Math.sin(8*t+x*.09)*3;
  c.quadraticCurveTo(10,14+ripple,7,7+ripple);c.quadraticCurveTo(2,18-ripple,-5,8-ripple);c.closePath();
  c.fillStyle=grad(c,-12,24,hue,'#49327a','#231b50');c.fill();c.strokeStyle=hue;c.lineWidth=1.5;c.stroke();
  oval(c,-5,-8,4,1.6,'#ffffff60',null,1,-.4);
  for(const a of [-1,1])oval(c,a*5,0,2.2,3.2,'#fffca5',null,1,a*.4);
  if(frozen){
    path(c,[-18,-9,-6,-18,13,-15,19,-3,14,16,-9,18,-19,6],'#8ff4ff3b','#c1ffff',1.5);
    path(c,[-17,-8,-6,-17,3,-16,-12,-5],'#daffffa6');
    path(c,[-8,17,-1,11,7,12,14,16],'#b5f7ffb8');
    star(c,13,-11,5,'#e5ffff',.3);
  }
  if(boss)label(c,hp,0,-18,12,'#ffec99','#392047');c.restore();
}
export function createGame({level,hud,gauges,toast,sound,win,lose}){
  const stage=stages[level-1],{duration}=stage,blocks=new Set(stage.stumps),logs=stage.stumps.map(point);
  const random=rng(777*level),v=viewport(),fx=effects(),keys=new Set(),back=landscape('glowcap',(c,w,h)=>{c.fillStyle='#102443';c.fillRect(0,0,w,h);});
  let wide=false,player=point(110),light=100,age=0,elapsed=0,go=false,skill=0,choice=false,done=false;
  let hold=null,move={x:0,y:-1},dash=0,cooldown=0,safe=0,frost=0,spawn=1.5,shoot=0,field,at=-1,boss=false,hits=0,fire=0;
  const enemies=[],flies=[],bolts=[],echoes=[],gifts=[0,0,0];
  const route=[];
  let tappedFly=null,tapTime=0,tapAt=null,pilot=null,lean=0,stride=0,pace=0,joy=0,hurt=0;
  const dashFingers=new Set();
  let wave=0,ring=null,chain=0,comboTime=0,bonus=0,bloom=null,pulse=null;
  const pulseRange=185;
  const earned=()=>hits*2+fire*3;
  const rank=()=>gifts[0]+gifts[1]+gifts[2];
  const nextGift=()=>rank()?40:16;
  const screen=({x,y})=>wide?[y+55,x+28]:[x+20,y+30];
  const world=(x,y)=>wide?{x:y-28,y:x-55}:{x:x-20,y:y-30};
  const radius=()=>68+light*.84+gifts[1]*55;
  function floatDelta(value,color){
    const [x,y]=screen(player);
    fx.emit(x+(x>v.W-86?-47:47),Math.max(81,y-11),color,0,value);
  }
  function sync(){hud(Math.ceil(duration-elapsed)+'s',Math.ceil(light)+' light');gauges(elapsed/duration,light/100);}
  function fresh(){
    for(let t=0;t<80;t++){
      const i=Math.floor(random()*N*M),p=point(i);
      if(!blocks.has(i)&&range(p,player)>68&&flies.every(f=>range(f,p)>57)){flies.push(p);return;}
    }
  }
  function spawnOne(large=false){
    const side=Math.floor(random()*4);
    const pos=side<2?{x:side?W-12:12,y:12+random()*(H-24)}:{x:12+random()*(W-24),y:side===2?12:H-12};
    if(range(player,pos)<105){pos.x=W-pos.x;pos.y=H-pos.y;}
    enemies.push({...pos,hp:large?8:level>12&&random()<.27?2:1,boss:large});
  }
  for(let i=0;i<5;i++)fresh();
  for(let i=0;i<4;i++)spawnOne();
  sync();
  function launch(){
    if(cooldown>0||choice)return;
    route.length=0;
    go=true;dash=.18;safe=.43;cooldown=3.3;sound('dash');
  }
  function upgrade(i){
    gifts[i-1]++;skill=i;choice=false;hold=tapAt=pilot=null;keys.clear();sound('upgrade');
    light=Math.min(100,light+14);sync();
  }
  function banish(e){
    hits++;light=Math.min(100,light+2);
    chain=comboTime?Math.min(chain+1,8):1;comboTime=2;bonus+=5*(chain-1);
    fx.emit(...screen(e),'#e9a6ff',10,chain>1?'×'+chain:'');enemies.splice(enemies.indexOf(e),1);
  }
  function use(i){
    if(done||![0,1,2].includes(i))return false;
    if(choice){toast('Choose a gift first');return false;}
    if(i===0){
      const prev=Math.ceil(light);
      if(prev>=100){toast('Your light is full');return false;}
      light=Math.min(100,light+40);
      bloom={at:age,gain:Math.ceil(light)-prev};
      sound('power');fx.emit(...screen(player),'#fff99e',21);
    }
    if(i===1){
      if(!go){toast('Move to start the night');return false;}
      if(frost>0){toast('Frost is already active');return false;}
      frost=6;sound('frost');fx.emit(...screen(player),'#9cf8ff',18);
    }
    if(i===2){
      const targets=enemies.filter(e=>range(player,e)<pulseRange);
      pulse={...player,at:age,count:targets.length};
      if(!targets.length){toast('No wisps nearby');return false;}
      sound('dash');sound('twinkle');
      for(const e of targets)banish(e);
    }
    sync();return true;
  }
  function drawMagic(c,x,y,w,h){
    if(frost){
      const frame=[wide?54:19,wide?27:29,wide?H+2:W+2,wide?W+2:H+2];
      const opacity=frost<1?.45+.32*Math.cos(14*age):.95;
      c.save();c.globalAlpha=opacity;
      box(c,...frame,28,'#2aa9e41f','#97f7ff',2);
      for(let j=0;j<42;j++){
        const dx=frame[0]+12+(j*73+Math.sin(age+j)*9)%(frame[2]-24);
        const dy=frame[1]+10+(j*45+age*(26+j%5*9))%(frame[3]-22);
        star(c,dx,dy,2.5+j%3,'#c5faffb3',age+j);
      }
      c.restore();
    }
    if(pulse){
      const t=clamp((age-pulse.at)/.68,0,1),[px,py]=screen(pulse);
      const radius=pulseRange*(1-(1-t)**3);
      c.save();c.globalAlpha=1-t;
      if(pulse.count){
        oval(c,px,py,radius,radius,null,'#f58eff55',17);
        oval(c,px,py,radius,radius,null,'#fff1fd',2.6);
        for(let j=0;j<18;j++){
          const a=j*Math.PI/9+t*.32;
          star(c,px+Math.cos(a)*radius,py+Math.sin(a)*radius,4+j%4,'#ffdaff',a);
        }
      }else{
        c.setLineDash([5,7]);
        oval(c,px,py,pulseRange,pulseRange,null,'#ebe5ff',1.5);
      }
      c.restore();
    }
    if(bloom){
      const t=clamp((age-bloom.at)/.96,0,1),r=24+48*t;
      c.save();c.globalAlpha=1-t*t;
      oval(c,x,y,r,r,glow(c,x,y,r,'#b9ffbc','#86ffc454','#81efbd00'));
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6+t*1.4;
        const u=x+Math.cos(a)*r,b=y+Math.sin(a)*r;
        oval(c,u,b,5,11,j%2?'#ffe48a':'#8fffbe','#fffdd5',1,a);
        star(c,u,b,5,'#fcfff2');
      }
      c.restore();
    }
    if(bloom||pulse?.count){
      const text=[bloom?'Bloom +'+bloom.gain:'',pulse?.count?'Pulse ×'+pulse.count:''].filter(Boolean).join('   ');
      label(c,text,w*.32,h-59,16,bloom?'#adffbc':'#ffaef1','#140d2e');
    }
  }
  // Line-of-sight shortcuts must leave room for the mushroom, including at bends.
  function clearPath(a,b){
    const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy||1;
    return logs.every(p=>{
      const t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/len,0,1);
      return dist(p.x,p.y,a.x+dx*t,a.y+dy*t)>=26-1e-6;
    });
  }
  // Taps beside a stump stop beside it, never inside its collision disc.
  // If the chosen cell centre is hidden, try the neighbouring visible cells.
  function walkTo(dest){
    const q={x:clamp(dest.x,12,W-12),y:clamp(dest.y,12,H-12)};
    for(const p of logs)if(range(q,p)<26.2){
      const a=range(q,p)<.1?Math.atan2(player.y-p.y,player.x-p.x):Math.atan2(q.y-p.y,q.x-p.x);
      q.x=p.x+26.2*Math.cos(a);q.y=p.y+26.2*Math.sin(a);
    }
    if(clearPath(player,q)){route.push(q);return;}
    const at=index(q.x,q.y);
    const anchor=[at,...adj(at)].filter(i=>!blocks.has(i)).map(point)
      .filter(p=>clearPath(p,q)).sort((a,b)=>range(q,a)-range(q,b))[0];
    if(!anchor)return;
    seek(anchor);
    if(route.length){
      while(route.length>1&&clearPath(route.at(-2),q))route.pop();
      route.push(q);
    }
  }
  function seek(fly){
    route.length=0;
    if(clearPath(player,fly)){route.push(fly);return;}
    const cost=flow(index(fly.x,fly.y),blocks);
    let i=index(player.x,player.y);
    if(!clearPath(player,point(i))){
      i=adj(i).filter(j=>cost[j]>=0&&clearPath(player,point(j)))
        .sort((a,b)=>cost[a]-cost[b])[0];
      if(i===undefined)return;
    }
    const stops=[point(i)];
    while(cost[i]>0){
      i=adj(i).find(j=>cost[j]===cost[i]-1);
      stops.push(point(i));
    }
    stops[stops.length-1]=fly;
    let from=player;
    for(let j=0;j<stops.length;){
      let k=stops.length-1;
      while(k>j&&!clearPath(from,stops[k]))k--;
      from=stops[k];route.push(from);j=k+1;
    }
  }
  function walk(dt){
    const axis=(a,b)=>Number(keys.has(a)||keys.has(b));
    const x=axis('d','ArrowRight')-axis('a','ArrowLeft'),y=axis('s','ArrowDown')-axis('w','ArrowUp');
    if(route.length&&!x&&!y&&!hold&&dash<=0){
      const p=route[0],d=range(player,p);
      if(d<=dt*152){player={...p};route.shift();}
      else{
        move={x:(p.x-player.x)/d,y:(p.y-player.y)/d};
        player={x:player.x+move.x*dt*152,y:player.y+move.y*dt*152};
      }
      return;
    }
    const next=x||y?{x:wide?y:x,y:wide?x:y}:hold?{x:hold.x-player.x,y:hold.y-player.y}:null;
    if(next&&Math.hypot(next.x,next.y)>0){
      const d=Math.hypot(next.x,next.y);
      move={x:next.x/d,y:next.y/d};
    }
    if(!next&&dash<=0)return;
    const step=dash>0?410*dt:Math.min(152*dt,hold&&!x&&!y?range(hold,player):Infinity);
    for(const a of ['x','y']){
      const proposed={...player,[a]:clamp(player[a]+move[a]*step,12,(a==='x'?W:H)-12)};
      if(logs.every(l=>range(proposed,l)>=26))player=proposed;
    }
    if(dash>0){
      echoes.push({...player,t:0});fx.emit(...screen(player),'#92ffff',2);
    }
  }
  function update(dt){
    age+=dt;fx.tick(dt);
    if(pulse&&age-pulse.at>.68)pulse=null;
    if(bloom&&age-bloom.at>.96)bloom=null;
    if(!go||choice||done)return;
    elapsed=Math.min(duration,elapsed+dt);
    if(rank()<(level>10?2:1)&&(earned()>=nextGift()||elapsed>=duration*(rank()?.78:.46))){
      choice=true;hold=tappedFly=tapAt=pilot=null;keys.clear();sound('twinkle');return;
    }
    for(const e of echoes)e.t+=dt;
    while(echoes[0]?.t>.31)echoes.shift();
    if(ring&&(ring.t+=dt)>.46)ring=null;
    comboTime=Math.max(0,comboTime-dt);
    for(const b of bolts)b.t-=dt;
    while(bolts[0]?.t<=0)bolts.shift();
    joy=Math.max(0,joy-dt);hurt=Math.max(0,hurt-dt);
    dash=Math.max(0,dash-dt);cooldown=Math.max(0,cooldown-dt);safe=Math.max(0,safe-dt);
    const old=player;
    walk(dt);
    const stepSize=range(player,old);
    stride+=stepSize*.155;
    pace+=(Math.min(1,stepSize/(152*dt||1))-pace)*(1-Math.exp(-dt*17));
    const dir=wide?player.y-old.y:player.x-old.x;
    lean+=(dir/(stepSize||1)-lean)*(1-Math.exp(-dt*14));
    light-=dt*stage.drain;
    for(const f of [...flies])if(range(player,f)<28){
      if(f===route.at(-1))route.length=0;
      const before=Math.ceil(light);
      light=Math.min(100,light+18);fire++;flies.splice(flies.indexOf(f),1);fresh();
      joy=.36;
      sound('coin');fx.emit(...screen(f),'#ffec7a',13);
      if(before<100)floatDelta('+'+(Math.ceil(light)-before),'#ffec7a');
    }
    if((spawn-=dt)<=0){
      spawn=stage.interval*(1-.23*elapsed/duration);
      if(enemies.length<35)spawnOne();
    }
    if(!boss&&level%10===0&&elapsed>=duration*.68){spawnOne(true);boss=true;}
    const tile=index(player.x,player.y);
    if(at!==tile){field=flow(tile,blocks);at=tile;}
    let closest=null,reach=radius();
    for(const e of enemies){
      const i=index(e.x,e.y),n=adj(i).find(j=>field[j]>=0&&field[j]<field[i]);
      const dest=i===tile||n===undefined?player:point(n);
      const d=range(e,dest),k=frost||d===0?0:Math.min(1,stage.speed*(e.boss?.86:1)*dt/d);
      e.x+=(dest.x-e.x)*k;e.y+=(dest.y-e.y)*k;
      const gap=range(e,player);
      if(gap<reach){closest=e;reach=gap;}
      if(!safe&&!frost&&gap<(e.boss?32:21)){
        const loss=e.boss?21:13;
        light-=loss;safe=.86;hurt=.32;joy=0;sound('hit');fx.emit(...screen(player),'#ff667b',10);
        floatDelta('−'+loss,'#ff8190');
      }
    }
    if((shoot-=dt)<=0&&closest){
      shoot=[.41,.23,.15][gifts[0]];
      bolts.push({a:player,b:{...closest},t:.145});sound('spark');
      if(--closest.hp<=0)banish(closest);
    }
    if(gifts[2]&&(wave-=dt)<=0){
      wave=gifts[2]===1?2.65:1.48;
      ring={...player,t:0,r:radius()};sound('flap');
    }
    if(ring){
      for(const e of [...enemies]){
        if(e.lastWave===ring||range(e,ring)>ring.r*ring.t/.46)continue;
        e.lastWave=ring;
        if(--e.hp<=0)banish(e);
      }
    }
    if(frost&&(frost-=dt)<1e-8)frost=0;
    light=clamp(light,0,100);sync();
    if(!light){done=true;lose('The grove went dark. Gather golden fireflies to refill your light.');}
    else if(elapsed===duration){done=true;win(hits*45+fire*120+bonus+Math.floor(light*8),light>=70?3:light>=36?2:1);}
  }
  return {
    resize(w,h){wide=w>h;v.fit(w,h,wide?620:430,wide?510:625);fx.clear();},
    screenPoint:(x,y)=>v.screen(x,y),update,use,
    boostState:()=>[0,frost?[frost,6]:0,0],
    multiTouch:true,
    pointer(type,x,y,id=0){
      if(type==='up'||type==='cancel'){
        if(dashFingers.delete(id)||pilot!==id)return;
        if(type==='cancel')route.length=0;
        else if(age-tapTime<.29&&!dash&&hold){
          if(tappedFly&&flies.includes(tappedFly)&&range(hold,tappedFly)<32)seek(tappedFly);
          else if(!tappedFly&&tapAt&&range(tapAt,hold)<12&&hold.x>=0&&hold.x<W&&hold.y>=0&&hold.y<H)walkTo(hold);
        }
        hold=tappedFly=tapAt=pilot=null;return;
      }
      if(dashFingers.has(id))return;
      [x,y]=v.input(x,y);
      if(choice){
        const i=Math.round((x-v.W/2)/125);
        if(type==='down'&&Math.abs(y-v.H/2-22)<68&&Math.abs(i)<=1&&Math.abs(x-v.W/2-i*125)<59)upgrade(i+2);
        return;
      }
      if(type==='down'&&y>v.H-68&&x>v.W-147){
        if(pilot!==id)dashFingers.add(id);
        launch();return;
      }
      if(pilot!==null&&id!==pilot)return;
      pilot=id;go=true;hold=world(x,y);route.length=0;
      if(type==='down'){tapTime=age;tapAt=hold;tappedFly=flies.find(p=>range(hold,p)<27);}
      else{
        if(tapAt&&range(hold,tapAt)>=12)tapAt=null;
        if(tappedFly&&range(hold,tappedFly)>32)tappedFly=null;
      }
    },
    key(k,on){
      if(!on){keys.delete(k);return;}
      if(choice){if(/^[123]$/.test(k))upgrade(+k);return;}
      if(k===' '||k.toLowerCase()==='shift')launch();
      if(['a','s','d','w','ArrowLeft','ArrowDown','ArrowRight','ArrowUp'].includes(k)){keys.add(k);route.length=0;tappedFly=tapAt=null;go=true;}
    },
    state:()=>({elapsed,duration,started:go,light,player,stumps:logs,flies,enemies,range:radius(),hits,fire,choice,skill,gifts,xp:earned(),bonus,cooldown,safe,frost,
      bloom,pulse,pulseRange,dash,moving:!!hold,route:route.map(screen),joy,hurt,
      flyTargets:flies.map(screen),dashTarget:[v.W-79,v.H-32],wide,
      report:[hits+' wisps · '+fire+' fireflies','Finish with 70 light for three stars.']}),
    draw(c){
      back(c,v.w,v.h);v.apply(c);
      const w=v.W,h=v.H,[x,y]=screen(player),r=radius();
      box(c,wide?54:19,wide?27:29,wide?H+2:W+2,wide?W+2:H+2,28,'#12103545','#80fcf641',1.5);
      for(let i=0;i<69;i++){
        const k=Math.cos(age*2+i*.9);
        star(c,10+(i*92.234)%w+Math.sin(age+i)*8,10+(i*33.66)%h+k*10,1.9+k,'#91faff88');
      }
      if(go){
        const night=c.createRadialGradient(x,y,r*.8,x,y,r*1.65);
        night.addColorStop(0,'#110c3600');
        night.addColorStop(1,light<36?'#0c082aa8':'#11093571');
        box(c,wide?54:19,wide?27:29,wide?H+2:W+2,wide?W+2:H+2,28,night);
      }
      oval(c,x,y,r,r,glow(c,x,y,r,'#ffd36985','#f3ad4c4d','#f9c55c05'),light<36?'#ff916eaf':'#ffe8a84f',1.3);
      if(ring){
        const t=ring.t/.46,[a,b]=screen(ring);
        c.save();c.globalAlpha=1-t*t;
        oval(c,a,b,t*ring.r,t*ring.r,null,'#56ffdf61',16);
        oval(c,a,b,t*ring.r,t*ring.r,null,'#cffff3',3);
        c.restore();
      }
      drawMagic(c,x,y,w,h);
      if(route.length){
        const line=[x,y,...route.flatMap(screen)];
        c.save();c.lineCap='round';c.setLineDash([1,10]);c.lineDashOffset=-age*55;
        path(c,line,null,'#ffb93c5e',8);path(c,line,null,'#fff9b6',3.5);
        c.restore();
        if(!flies.includes(route.at(-1))){
          const [a,b]=screen(route.at(-1));
          oval(c,a,b,11+2*Math.cos(age*6),8,null,'#fffcb5',1.9);
          star(c,a,b,6,'#fff28c',age);
        }
      }
      for(const p of logs)stump(c,...screen(p));
      for(const [i,f] of flies.entries()){
        const [u,b]=screen(f),t=b+Math.sin(age*4+i)*4;
        if(f===route.at(-1)||f===tappedFly||light<36){
          const radius=17+3*Math.sin(age*5);
          oval(c,u,t,radius,radius,null,'#ffda6bd4',1.4);
          for(let j=0;j<3;j++){
            const a=age*2+j*2*Math.PI/3;
            star(c,u+Math.cos(a)*radius,t+Math.sin(a)*radius,4,'#fff8ba',a);
          }
        }
        oval(c,u,t,32,32,glow(c,u,t,32,'#ffef67','#ffb42155','#ffbd2100'));
        for(const a of [-1,1]){
          oval(c,u+a*7,t-4,5,3,'#eafff6','#fff',.9,a*Math.cos(age*25+i));
          path(c,[u+a,t-5,u+4*a,t-10],null,'#fff7b5',1.2);
        }
        oval(c,u,t-4,3.3,3,'#995134');
        oval(c,u,t+1,5,5.6,grad(c,t-4,11,'#fffcd0','#ffde32','#ee8a2f'),'#fffdb8',1);
        star(c,u-1,t,4+Math.sin(age*7+i)*2);
      }
      for(const e of enemies){
        if(go&&!frost&&!e.boss)c.globalAlpha=clamp(1-(range(e,player)-r)/80,.44,1);
        wisp(c,...screen(e),age,e.hp,frost,e.boss);c.globalAlpha=1;
      }
      for(const b of bolts){
        const p=[...screen(b.a),...screen(b.b)];
        const q=b.t/.145;
        path(c,p,null,'#ffb45370',12*q);path(c,p,null,'#fff9ce',3*q);star(c,...screen(b.b),16*q);
        oval(c,p[2],p[3],25*(1-q),25*(1-q),null,'#ffd48c',2*q);
      }
      for(const e of echoes){
        const [a,b]=screen(e),k=1-e.t/.31;
        c.save();c.globalAlpha=k*.27;
        oval(c,a,b,23*k,23*k,'#9dfffd','#f9ffff',2);c.restore();
      }
      spirit(c,x,y,age,safe,lean,stride,pace,joy/.36,hurt/.32,dash);fx.draw(c);
      if(go&&rank()<(level>10?2:1)){
        const q=Math.min(1,Math.max(earned()/nextGift(),elapsed/duration/(rank()?.78:.46)));
        box(c,w/2-90,9,180,7,4,'#26144e','#6c69ac');
        box(c,w/2-90,9,180*q,7,4,'#9afdf1');
        star(c,w/2-90+180*q,12,6);
      }
      if(!go)label(c,'Tap to walk · Drag to steer',w/2,wide?143:200,23,'#ffe9a2','#1d1246');
      label(c,frost?'Frost  '+Math.ceil(frost)+'s':skill===1?'Swift sparks':skill===2?'Long reach':skill===3?'Moon ring':'Catch fireflies',w*.3,h-33,18,'#ffeeb5','#1c1642');
      if(frost){
        box(c,w*.3-56,h-18,112,5,2.5,'#164470');
        box(c,w*.3-56,h-18,112*frost/6,5,2.5,frost<1?'#ffd47a':'#92faff');
      }
      pill(c,w-84,h-35,120,43,cooldown?cooldown.toFixed(1)+'s':'Dash  »',20,cooldown?'#c0bcdf':'#b1fffb',cooldown?'#9089c3':'#42c6ea','#172768');
      if(choice){
        const cy=h/2;
        box(c,-500,-100,w+1000,h+200,0,'#0b0929b8');
        label(c,'Moonrise',w/2,cy-95,32,'#ffec94');
        label(c,'Choose a gift',w/2,cy-61,18);
        for(const i of [0,1,2]){
          const cx=w/2+(i-1)*125,col=['#ffc868','#d795ff','#83fff2'][i];
          box(c,cx-58,cy-44,116,132,17,grad(c,cy-44,132,'#473e82','#21154d'),col,2);
          oval(c,cx,cy-5,31,31,glow(c,cx,cy-5,31,col+'80',col+'00'));
          if(i===0)for(const a of [-1,0,1])star(c,cx+a*15,cy-5+Math.abs(a)*6,a?8:17,col);
          else if(i===1){
            for(const a of [-1,1])path(c,[cx+a*10,cy-14,cx+a*20,cy-5,cx+a*10,cy+4],null,col,3);
            star(c,cx,cy-5,10);
          }else for(const a of [7,14,21])oval(c,cx,cy-5,a,a,null,col,2);
          label(c,['Sparks','Reach','Moon ring'][i],cx,cy+32,18);
          label(c,['Faster casts','+55 range','Ripple attack'][i],cx,cy+51,14,col);
          label(c,'Lv '+(gifts[i]+1),cx,cy+71,13,'#fff4bc');
        }
      }
    }
  };
}
