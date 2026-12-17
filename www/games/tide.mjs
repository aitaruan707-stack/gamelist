import {campaign,rng,viewport,box,grad,glow,label,oval,star,path,pill,effects,landscape,clamp,tau,dist} from '../core/arcade.mjs';
export const items={en:['Mend','Ward','Gale']};

const size=990,home={x:495,y:620},range=158;
const gap=(a,b)=>dist(a.x,a.y,b.x,b.y);
const bearing=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const around=(p,a,d)=>({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d});
export const stages=campaign((level,ch)=>{
  const r=rng(14471*level),quota=3+Math.floor((level-1)/7);
  const islands=Array.from({length:9},(_,j)=>{
    const p=around({x:495,y:490},j*tau/9+.08*r(),275+r()*132);
    return {...p,radius:29+24*r()};
  });
  const fleet=Array.from({length:quota+2},(_,i)=>{
    const elite=level%10===0&&i===quota-1;
    const p=i<2?{x:495+(i?1:-1)*118,y:454-i*36}:around({x:495,y:463},(i-2)*tau/quota,.5*310+r()*63);
    return {...p,elite,health:2+Math.floor(ch/2)+(elite?4:0),bearing:r()*tau};
  });
  return {islands,fleet,quota,speed:23+level*.37,damage:6+Math.floor(.8*ch),seed:level*7859};
});

// A sparse visibility graph wraps each shoal. Most taps have an unobstructed
// straight leg, so the graph is only built on the first blocked trip.
function navigatorFor(reefs){
  const bounds=p=>({x:clamp(p.x,24,size-24),y:clamp(p.y,24,size-24)});
  function free(a,b){
    const x=b.x-a.x,y=b.y-a.y,length=Math.max(.001,x*x+y*y);
    for(const p of reefs){
      const u=clamp(((p.x-a.x)*x+(p.y-a.y)*y)/length,0,1);
      if((a.x+u*x-p.x)**2+(a.y+u*y-p.y)**2<(p.radius+17.9)**2)return false;
    }
    return true;
  }
  function nearestWater(a,b){
    let p=bounds(b);
    for(const reef of reefs)if(gap(reef,p)<reef.radius+24){
      const angle=gap(reef,p)<2?bearing(reef,a):bearing(reef,p);
      p=bounds(around(reef,angle,reef.radius+26));
    }
    return p;
  }
  let vertices=null,edges;
  function build(){
    vertices=[];
    for(const reef of reefs)for(let i=0;i<12;i++){
      const p=around(reef,i*tau/12,reef.radius+33);
      if(p.x>=24&&p.x<=size-24&&p.y>=24&&p.y<=size-24&&free(p,p))vertices.push(p);
    }
    edges=vertices.map(()=>[]);
    for(let i=0;i<vertices.length;i++)for(let j=0;j<i;j++){
      const a=vertices[i],b=vertices[j];
      if(free(a,b)){
        const d=gap(a,b);
        edges[i].push([j,d]);edges[j].push([i,d]);
      }
    }
  }
  function plot(a,tap){
    const goal=nearestWater(a,tap);
    if(free(a,goal))return [goal];
    if(!vertices)build();
    const distance=vertices.map(v=>free(a,v)?gap(a,v):Infinity);
    const estimate=vertices.map(v=>gap(goal,v)),visited=new Set(),parent=vertices.map(()=>-1);
    while(true){
      let best=Infinity,node=-1;
      for(let j=0;j<vertices.length;j++){
        const cost=distance[j]+estimate[j];
        if(!visited.has(j)&&cost<best){node=j;best=cost;}
      }
      if(node<0)return [];
      if(free(vertices[node],goal)){
        const route=[goal];
        while(node>=0){route.unshift(vertices[node]);node=parent[node];}
        return route;
      }
      visited.add(node);
      for(const [j,d] of edges[node])if(distance[node]+d<distance[j]){
        parent[j]=node;distance[j]=distance[node]+d;
      }
    }
  }
  return {plot,free};
}
function island(c,p){
  const {x,y,radius:r}=p;
  c.save();c.translate(x,y);c.scale(r/42,r/42);
  oval(c,0,0,63,53,'#61f8d968');
  oval(c,0,0,51,44,'#80f7e679','#ecffffa1',2);
  oval(c,1,0,44,39,'#b37c42');
  oval(c,0,-4,44,38,grad(c,-44,82,'#ffefaa','#f7bd68'));
  oval(c,0,-9,35,27,'#9bca45');
  for(const [u,v,k] of [[-19,3,.83],[16,1,.67],[3,-13,1]]){
    c.save();c.translate(u,v);c.scale(k,k);
    oval(c,8,0,20,10,'#14452457');
    path(c,[2,8,-4,-20],null,'#855622',5);
    c.translate(-4,-19);
    for(let i=0;i<7;i++){
      c.rotate(tau/7);
      path(c,[0,0,8,-6,15,-4,23,3,14,-.5,8,1],i%2?'#50ad54':'#30805b');
      path(c,[0,0,8,-5,19,0],null,'#d3ee76',1.6);
    }
    c.restore();
  }
  c.restore();
}
function harbor(c,t,open){
  c.save();c.translate(home.x,home.y);
  const accent=open?'#fff986':'#d4f7ff';
  oval(c,0,0,61,61,glow(c,0,0,60,open?'#fff5875e':'#1edbfa48','#2bfcff00'));
  c.save();c.setLineDash([8,7]);c.lineDashOffset=-t*12;
  oval(c,0,0,52,52,null,accent,2.1);c.restore();
  if(open){
    const r=53+(t%1)*38;
    c.save();c.globalAlpha=1-t%1;oval(c,0,0,r,r,null,'#fff5ac',3);c.restore();
  }
  for(const d of [-1,1]){
    box(c,d*49-12,-7,24,78,4,'#68402a','#704233');
    for(let j=0;j<9;j++)box(c,d*49-11,j*8-8,22,7,1,j%2?'#c67a45':'#eba067');
    for(const j of [-9,57])oval(c,d*49,j,6,6,'#985635','#fdd9a0',2);
  }
  box(c,-64,52,128,23,5,'#613a26');
  for(let j=0;j<16;j++)box(c,-63+j*8,52,7,18,1,j%2?'#d7854f':'#f2ab72');
  // Lighthouse on the southern pier, with a revolving lantern.
  c.translate(0,62);
  oval(c,0,0,24,10,'#513329');
  path(c,[-17,0,-11,-42,11,-42,17,0],grad(c,-42,44,'#ffedd0','#fffdfa','#efc099'),'#704a41',1.7);
  path(c,[-15,-11,-13,-22,13,-22,15,-11],'#ea4b41');
  box(c,-6,-10,12,14,4,'#143a58');
  box(c,-14,-48,28,13,3,'#fffbc0','#985642',2);
  path(c,[-18,-48,0,-65,18,-48],'#fb5c48','#96352e',2);
  c.save();c.translate(0,-40);c.rotate(t*1.8);
  path(c,[0,0,90,-17,90,17],glow(c,0,0,89,'#fff9a7df','#fff4a600'));c.restore();
  label(c,open?'RETURN':'PORT',0,26,17,accent,'#033a56');
  c.restore();
}
// Round iron silhouette with a warm reflected edge. Use the same artwork in
// flight and in the action button, distinct from gold collectible stars.
function roundShot(c,x,y,r,hot=false){
  c.save();c.translate(x,y);c.scale(r/10,r/10);
  oval(c,0,0,10.4,10.4,'#081226',hot?'#ffcf61':'#ffecb1',1.7);
  oval(c,0,0,9.1,9.1,glow(c,-4,-5,14,'#afbfcf','#485773','#171e35','#080c1b'));
  c.beginPath();c.arc(0,0,9.1,.22,1.97);
  c.strokeStyle=hot?'#ff9e26':'#8295b6';c.lineWidth=1.7;c.stroke();
  oval(c,-3.8,-5,3.5,1.7,'#fffef5de',null,1,-.54);
  c.restore();
}

function flyingShot(c,b){
  const f=b.age/b.life;
  const u=clamp(f-.26,0,1),tailX=b.from.x+(b.end.x-b.from.x)*u;
  const tailY=b.from.y+(b.end.y-b.from.y)*u-b.arc*4*u*(1-u);
  const length=Math.max(8,dist(tailX,tailY,b.x,b.y));
  c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(b.y-tailY,b.x-tailX));
  for(let j=1;j<6;j++){
    const a=j/5;
    oval(c,-a*length*1.4,Math.sin(j*2+b.age*27)*2,5+a*2,3+a*2,'#fffbea44');
  }
  const flame=c.createLinearGradient(-length*1.7,0,0,0);
  flame.addColorStop(0,'#ff4a1100');flame.addColorStop(.54,'#ff5414de');flame.addColorStop(1,'#ffda47');
  path(c,[-length*1.7,0,-6,-9,3,0,-6,9],flame);
  path(c,[-length*1.22,0,-6,-5,0,0,-6,5],'#fff3a9');
  c.restore();
  roundShot(c,b.x,b.y,b.volley?10.5:8.8,true);
}

function burst(c,e){
  const t=e.age/e.life,fire=e.kind==='fire',splash=e.kind==='water';
  const rad=fire?17:splash?24:e.sunk?38:27;
  c.save();c.translate(e.x,e.y);c.rotate(e.angle);
  if(!splash){
    // Smoke expands and drifts clear of the flash.
    for(let i=0;i<6;i++){
      const a=fire?Math.sin(i*4.2)*.83:i*tau/6;
      const d=rad*(.25+t*(.72+i%3*.22)),r=rad*(.18+t*.32);
      c.globalAlpha=Math.max(0,.77*(1-t));
      oval(c,Math.cos(a)*d,Math.sin(a)*d,r,r,grad(c,Math.sin(a)*d-r,2*r,'#fffff2','#c6c2bf','#576177'));
    }
    const k=clamp(1-t*2.5,0,1);
    if(k){
      c.globalAlpha=k;
      oval(c,0,0,rad*1.6,rad*1.6,glow(c,0,0,rad*1.6,'#fff9c6','#ff9328cc','#ff661400'));
      if(fire)path(c,[-6,-4,13,-11,10,-4,29,0,10,5,13,11,-6,4],'#ffab19');
      for(let j=0;j<6;j++){
        const a=j*tau/6,r=rad*(.22+.31*k);
        oval(c,r*.65*Math.cos(a),r*.65*Math.sin(a),r,r,'#ff9422');
      }
      oval(c,0,0,rad*.53,rad*.53,'#fffcd5');
    }
  }
  c.globalAlpha=1-t;
  for(let j=0;j<(fire?6:12);j++){
    const a=fire?Math.sin(j*7.4)*.85:j*2.4;
    const d=rad*(.35+Math.sin(t*2.1)*(1+j%4*.25));
    const x=Math.cos(a)*d,y=Math.sin(a)*d;
    path(c,[x,y,x+Math.cos(a)*7*(1-t),y+Math.sin(a)*7*(1-t)],null,
      splash?'#e2feff':j%2?'#ffb22f':'#fff3aa',splash?3.5:2.1);
  }
  c.restore();
}

function sailboat(c,s,t,ghost=false){
  const k=ghost?s.elite?1.05:.72:1;
  const shade=ghost?'#482672':'#7b3523',gold=ghost?'#a795ff':'#ffc758';
  c.save();c.translate(s.x,s.y);c.scale(k,k);c.rotate(s.angle+Math.PI/2);
  if(!ghost){
    for(const side of [-1,1]){
      c.save();c.scale(side,1);c.translate(-5*Math.sin(Math.PI*s.kick[side]/.19),0);
      box(c,11,-6,20,12,4,grad(c,-6,12,'#bcd1dc','#374965','#151b32'),'#341f2c',1.7);
      box(c,24,-7,6,14,2,'#ffc858','#613327',1.2);
      oval(c,30,0,3,6,'#17213c','#ffedaf',1.1);
      c.restore();
    }
  }else{
    if(s.hit)c.rotate(.16*Math.sin(6.28*s.hit/.21));
    oval(c,0,0,41,50,glow(c,0,0,46,'#ac9affbb','#d680fe00'));
    c.globalAlpha=.93;
  }
  oval(c,5,7,21,37,'#00204360');
  for(const d of [-1,1]){
    c.beginPath();c.moveTo(0,-37);c.quadraticCurveTo(27*d,-17,15*d,25);
    c.lineTo(10*d,33);c.lineTo(0,33);c.closePath();
    c.fillStyle=d<0?gold:shade;c.fill();
  }
  c.beginPath();c.moveTo(0,-35);c.bezierCurveTo(-16,-26,-21,0,-11,29);
  c.lineTo(11,29);c.bezierCurveTo(21,0,16,-26,0,-35);
  c.fillStyle=ghost?'#44367c':'#bd653d';c.fill();c.strokeStyle=gold;c.lineWidth=2;c.stroke();
  box(c,-13,17,26,12,3,shade,gold,1.5);
  for(let j=-1;j<=1;j++)box(c,6*j-2,20,4,4,1,ghost?'#98fff9':'#ffe495');
  path(c,[0,-46,0,30],null,'#583242',3);
  for(const row of [-19,5]){
    const span=row<0?18:24;
    c.save();c.translate(0,row);c.rotate(.06*Math.sin(t*3+s.y*.013+row)-.14);
    path(c,[-span-2,1,span+2,1],null,shade,4);
    for(let j=0;j<5;j++){
      const a=(j/5-.5)*2*span,b=a+span*.4;
      const billow=x=>18+4*Math.cos(1.6*x/span)+1.2*Math.sin(t*5+x*.1);
      c.beginPath();c.moveTo(a,1);c.lineTo(b,1);c.quadraticCurveTo(b-2,7,b+2,billow(b));
      c.lineTo(a+2,billow(a));c.quadraticCurveTo(a-2,7,a,1);
      c.fillStyle=ghost?grad(c,0,22,'#6b48bd','#debbff','#8268e6'):j%2?grad(c,0,22,'#b93234','#ff6046','#d53425'):grad(c,0,22,'#d4cdb8','#fffde0','#ebcdaf');c.fill();
    }
    c.restore();
  }
  oval(c,0,0,4,4,shade,gold,1.5);
  if(!ghost)path(c,[0,-36,8,-42,20,-39+3*Math.sin(t*6),14,-33,0,-31],'#e63029','#ffb333');
  c.restore();
  if(ghost){
    box(c,s.x-16,s.y-39*k,32,4,2,'#281547');
    box(c,s.x-16,s.y-39*k,32*s.hp/s.health,4,2,s.hit?'#ff512e':s.elite?'#ff9f53':'#e3bcff');
  }
}
function wake(c,s){
  if(s.trail.length<3)return;
  for(const side of [-1,1]){
    for(let j=1;j<s.trail.length;j++){
      const p=s.trail[j],q=s.trail[j-1],a=1-p.age/1.36;
      const d=side*(8+15*p.age);
      const x=p.x+Math.sin(p.angle)*d,y=p.y-Math.cos(p.angle)*d;
      const u=q.x+Math.sin(q.angle)*d,v=q.y-Math.cos(q.angle)*d;
      c.globalAlpha=a*.69;
      path(c,[u,v,x,y],null,'#cdfffd',.8+a*3);
      if(!(j%3))oval(c,x+side*3,y,2*a,2*a,'#fff');
    }
  }
  c.globalAlpha=1;
}

export function createGame({level,hud,gauges,sound,toast,win,lose}){
  const stage=stages[level-1],v=viewport(),fx=effects(),held=new Set(),random=rng(stage.seed);
  const sea=landscape('tide',(c,w,h)=>{c.fillStyle=grad(c,0,h,'#128db0','#087ba5','#155183');c.fillRect(0,0,w,h);});
  const boat={x:home.x,y:home.y-21,angle:-Math.PI/2,trail:[],speed:0,kick:{1:0,[-1]:0}};
  const ghosts=stage.fleet.map(g=>({...g,angle:g.bearing,hit:0,hp:g.health,trail:[],speed:0}));
  const motes=[],balls=[],bursts=[],ripples=[];
  const freckles=Array.from({length:450},()=>[random()*size,random()*size,random()*9]);
  let time=0,elapsed=0,started=false,done=false,hp=100,collected=0,saved=0,ward=0,gale=0,stun=0;
  let destination=null,reload=0,cooldown=0,lastWake=0,half=false,heal=0;
  const sailing=navigatorFor(stage.islands),pickup=[],spirits=[];
  let chartOpen=false,helm=null;
  const controls=new Set();
  const chartButton=()=>[49,v.H-42];
  function chartBox(open=chartOpen){
    const length=open?Math.min(v.W-54,v.H-150,470):68;
    const [cx,cy]=open?[v.W/2,v.H/2]:chartButton();
    return {x:cx-length/2,y:cy-length/2,length};
  }
  function chartPoint(p,area=chartBox()){
    return [area.x+area.length*p.x/size,area.y+area.length*p.y/size];
  }
  function toggleChart(){
    chartOpen=!chartOpen;held.clear();sound('tap');
  }
  function navigate(x,y){
    const box=chartBox();
    toggleChart();
    const p={x:(x-box.x)*size/box.length,y:(y-box.y)*size/box.length};
    if(p.x<0||p.x>size||p.y<0||p.y>size)return;
    const snap=[home,...motes].filter(a=>gap(a,p)<size*17/box.length).sort((a,b)=>gap(a,p)-gap(b,p))[0];
    start();steerTo(snap||p);
  }
  let course=[],anchored=false,reroute=0,cam={x:0,y:0};
  function steerTo(goal){
    course=sailing.plot(boat,goal);
    destination=course.at(-1)||null;
    anchored=!destination||gap(boat,destination)<14;
    if(anchored){course=[];destination=null;}
    reroute=.48;
  }
  const axis=(x,w)=>w>=size?(size-w)/2:clamp(x-w/2,-45,size-w+45);
  const map=()=>({x:axis(boat.x,v.W),y:axis(boat.y,v.H)});
  const screen=p=>[p.x-cam.x,p.y-cam.y];
  const volleyTarget=()=>[v.W-73,v.H-42];
  const returning=()=>collected>=stage.quota;
  const sync=()=>{hud(returning()?'Return · '+collected+'★':collected+'/'+stage.quota+' stars',Math.ceil(hp)+' HP');gauges(Math.min(1,collected/stage.quota),hp/100);};
  sync();
  function event(p,col,n,txt=''){fx.emit(p.x,p.y,col,n,txt);}
  function launch(target,side,volley){
    const from=around(boat,boat.angle+side*Math.PI/2,30);
    // A shot has a fixed endpoint. Turning the ship or moving a ghost
    // during flight never steers an existing ball.
    let end=target?{x:target.x,y:target.y}:around(boat,boat.angle+side*Math.PI/2,range);
    let length=gap(from,end),blocked=false;
    for(const island of stage.islands){
      const dx=end.x-from.x,dy=end.y-from.y;
      const u=clamp(((island.x-from.x)*dx+(island.y-from.y)*dy)/Math.max(1,length*length),0,1);
      const closest={x:from.x+dx*u,y:from.y+dy*u};
      const offset=gap(island,closest);
      if(offset<island.radius){
        const stop=Math.max(0,u*length-Math.sqrt(island.radius**2-offset**2));
        end=around(from,bearing(from,end),stop);length=stop;blocked=true;target=null;
      }
    }
    const damage=(volley?2:1)*(gale?2:1);
    balls.push({...from,from,end,target,damage,blocked,volley,age:0,life:.16+length*.00165,
      arc:clamp(length*.145,7,21),waterY:from.y});
    if(!boat.kick[side]){
      bursts.push({...from,kind:'fire',life:.35,age:0,angle:bearing(from,end)});
    }
    boat.kick[side]=.19;
  }
  function impact(b){
    const overlaps=p=>gap(b.end,p)<=(p.elite?30:23);
    const p=!b.blocked&&(ghosts.includes(b.target)&&overlaps(b.target)?b.target:ghosts.find(overlaps));
    if(!p){
      bursts.push({...b.end,age:0,kind:'water',life:.36,angle:0});
      ripples.push({...b.end,age:0,max:26});sound('seaMiss');return;
    }
    const lost=Math.min(p.hp,b.damage);
    p.hp-=lost;p.hit=.21;
    bursts.push({x:p.x,y:p.y,kind:'hit',sunk:!p.hp,life:.48,age:0,angle:0});
    sound('seaHit',p.hp?1:2);
    event({x:p.x+(p.hp?16:-16),y:p.y-23},'#ffdd78',0,'−'+lost);
    if(p.hp)return;
    ghosts.splice(ghosts.indexOf(p),1);saved++;
    spirits.push({x:p.x,y:p.y,t:0});
    motes.push({x:p.x,y:p.y,age:0});
    ripples.push({x:p.x,y:p.y,age:0,max:42});
    sound('twinkle');
  }
  const flank=p=>Math.sin(bearing(boat,p)-boat.angle)<0?-1:1;
  function volley(){
    if(cooldown||done)return;
    started=true;cooldown=4.2;
    for(const side of [-1,1]){
      const targets=ghosts.filter(p=>gap(boat,p)<range&&flank(p)===side);
      if(!targets.length)launch(null,side,true);
      for(const p of targets)launch(p,side,true);
    }
    sound('seaFire',2);
  }
  function use(i){
    if(done||![0,1,2].includes(i))return false;
    if(i===0){
      if(hp>=100){toast('Your hull is at full strength');return false;}
      const amount=Math.min(40,100-hp);hp+=amount;heal=.8;
      event(boat,'#8bffe4',18,'+'+amount);sound('heal');sync();
    }else if(i===1){
      if(ward||!ghosts.length){toast(ward?'Ward is already active':'No spirits left');return false;}
      ward=8;sound('power');
    }else{
      if(gale||!ghosts.length){toast(gale?'Gale is active':'No spirits left');return false;}
      gale=9;sound('sail');
    }
    return true;
  }
  function start(){if(!started){started=true;sound('sail');}}
  function coast(p,theta,speed,turn,dt){
    const diff=wrap(theta-p.angle);
    p.angle=wrap(p.angle+clamp(diff,-turn*dt,turn*dt));
    p.speed+=clamp(speed*Math.max(0,Math.cos(diff))-p.speed,-330*dt,225*dt);
    p.x+=Math.cos(p.angle)*p.speed*dt;p.y+=Math.sin(p.angle)*p.speed*dt;
    for(const island of stage.islands){
      const d=gap(p,island),k=island.radius+18;
      if(d<k){
        const a=bearing(island,p);
        p.x=island.x+Math.cos(a)*k;p.y=island.y+Math.sin(a)*k;
      }
    }
    p.x=clamp(p.x,24,size-24);p.y=clamp(p.y,24,size-24);
    if(half&&p.speed>4)p.trail.push({...around(p,p.angle,-23),angle:p.angle,age:0});
    p.trail.forEach(a=>a.age+=dt);
    while(p.trail[0]?.age>=1.36)p.trail.shift();
  }
  function move(dt){
    const turn=+held.has('d')-held.has('a'),ahead=held.has('w'),brake=held.has('s');
    const pilot=turn||ahead||brake;
    if(pilot){destination=null;course=[];anchored=brake;}
    let a=boat.angle+turn*dt*3.4,pace=pilot?(brake?0:ahead?153:84):0;
    if(destination){
      while(course.length>1&&(gap(boat,course[0])<14||sailing.free(boat,course[1])&&gap(boat,course[0])<42))course.shift();
      if(!sailing.free(boat,course[0])&&(reroute-=dt)<=0)steerTo(destination);
      if(course.length){
        const mark=course[0],distance=gap(boat,mark);
        a=bearing(boat,mark);
        pace=Math.min(157,distance*3.7+(course.length>1?37:0));
        if(course.length===1&&distance<12){destination=null;course=[];pace=0;anchored=true;}
      }
    }
    coast(boat,a,pace,5.8,dt);
    cam=map();
    let nearest=null,best=range;
    const incoming=new Map();
    for(const b of balls)if(b.target)incoming.set(b.target,(incoming.get(b.target)||0)+b.damage);
    for(const p of ghosts){
      p.hit=Math.max(0,p.hit-dt);
      const d=gap(boat,p);
      let a=bearing(p,boat);
      // Swing around each reef before it can trap the fleet at its near edge.
      for(const island of stage.islands){
        const diff=wrap(bearing(p,island)-a);
        if(gap(island,p)<island.radius+54&&Math.cos(diff)>.18)a-=Math.sign(diff||1)*1.38;
      }
      let vx=Math.cos(a),vy=Math.sin(a);
      for(const e of ghosts)if(e!==p&&gap(e,p)<52){
        vx+=(p.x-e.x)/24;vy+=(p.y-e.y)/24;
      }
      if(d<38){vx-=Math.cos(a)*2;vy-=Math.sin(a)*2;}
      coast(p,Math.atan2(vy,vx),stage.speed*(p.elite?1.1:1),3.7,dt);
      if(!ward&&!stun&&d<48){
        hp=Math.max(0,hp-stage.damage);stun=1.35;sound('hit');sync();
        event(boat,'#ff9c94',10,'−'+stage.damage);
      }
      if(d<best&&(incoming.get(p)||0)<p.hp&&Math.abs(Math.sin(bearing(boat,p)-boat.angle))>Math.cos(1.10)){best=d;nearest=p;}
    }
    if(nearest&&!reload){
      reload=.56;
      launch(nearest,flank(nearest),false);
      sound('seaFire');
    }
  }
  function update(dt){
    if(chartOpen)return;
    time+=dt;fx.tick(dt);if(!started||done)return;
    elapsed+=dt;
    [ward,gale,reload,stun,cooldown,heal]=[ward,gale,reload,stun,cooldown,heal].map(t=>Math.max(0,t-dt));
    half=(lastWake+=dt)>=.065;if(half)lastWake=0;
    for(const d of [-1,1])boat.kick[d]=Math.max(0,boat.kick[d]-dt);
    for(let i=bursts.length-1;i>=0;i--)if((bursts[i].age+=dt)>=bursts[i].life)bursts.splice(i,1);
    move(dt);
    for(const r of ripples)r.age+=dt;
    while(ripples[0]?.age>=.54)ripples.shift();
    for(let i=balls.length-1;i>=0;i--){
      const b=balls[i],t=Math.min(1,(b.age+=dt)/b.life);
      b.x=b.from.x+(b.end.x-b.from.x)*t;
      b.waterY=b.from.y+(b.end.y-b.from.y)*t;
      b.y=b.waterY-b.arc*4*t*(1-t);
      if(t>=1){impact(b);balls.splice(i,1);}
    }
    for(const list of [spirits,pickup]){
      for(const p of list)p.t+=dt;
      while(list.length&&list[0].t>.68)list.shift();
    }
    for(let i=motes.length-1;i>=0;i--){
      const p=motes[i],d=gap(p,boat),a=bearing(p,boat);p.age+=dt;
      if(d<107){p.x+=Math.cos(a)*195*dt;p.y+=Math.sin(a)*195*dt;}
      if(d<28){
        motes.splice(i,1);collected++;sound('coin');event(boat,'#fff6a2',10,'+1');
        pickup.push({x:p.x,y:p.y,t:0});
        sync();if(collected===stage.quota)sound('upgrade');
      }
    }
    if(!hp){done=true;lose('The mist caught up with you. Keep moving and use Volley near the fleet.');}
    else if(returning()&&gap(boat,home)<53){
      done=true;win(collected*260+hp*12+Math.max(0,Math.floor(1600-10*elapsed)),hp>=70?3:hp>=38?2:1);
    }
  }
  function guide(){
    if(returning())return home;
    return [...(motes.length?motes:ghosts)].sort((a,b)=>gap(boat,a)-gap(boat,b))[0]||home;
  }
  function guideTarget(){
    const [u,b]=screen(guide());
    return [clamp(u,24,v.W-24),clamp(b,73,v.H-87)];
  }
  function chart(c){
    const open=chartOpen,area=chartBox(),{x,y,length:l}=area;
    const at=p=>chartPoint(p,area),cx=x+l*.5;
    if(open){
      box(c,0,0,v.W,v.H,0,'#00182bb8');
      box(c,x-10,y-45,l+20,l+91,19,grad(c,y-45,l+91,'#14395a','#08273e'),'#ffe8aa',2);
      label(c,'Sea chart',cx,y-23,23,'#fff4c4');
      label(c,'Tap a destination to sail',cx,y+l+22,15,'#d5faff');
      path(c,[x+l-25,y-30,x+l-11,y-16],null,'#ffeabb',3);
      path(c,[x+l-11,y-30,x+l-25,y-16],null,'#ffeabb',3);
    }
    const radius=open?10:14;
    box(c,x,y+2,l,l,radius,'#022242ad');
    box(c,x,y,l,l,radius,grad(c,y,l,'#045286','#0a828f','#003862'),'#ffeab0',open?1.4:2);
    c.save();c.beginPath();c.roundRect(x,y,l,l,radius);c.clip();
    const n=open?8:4;
    for(let i=1;i<n;i++){
      const r=l*i/n;
      path(c,[x+r,y,x+r,y+l],null,'#afffff2d',.85);path(c,[x,y+r,x+l,y+r],null,'#afffff2d',.85);
    }
    for(const island of stage.islands){
      const [u,w]=at(island),r=island.radius*l/size;
      oval(c,u,w,r+1,r+1,'#75e7c577');
      oval(c,u,w,r,r,'#ffda88');
      oval(c,u,w,r*.68,r*.72,'#349362');
    }
    if(course.length){
      c.save();c.setLineDash(open?[6,4]:[2,2]);
      path(c,[...at(boat),...course.flatMap(at)],null,'#fff1a3',open?2.6:1);
      c.restore();oval(c,...at(destination),open?5:2,open?5:2,null,'#fff8b8',2);
    }
    for(const p of motes)star(c,...at(p),open?12:5,'#ffe469');
    const [u,w]=at(home);
    oval(c,u,w,open?9:3.2,open?9:3.2,'#ff6b46','#fff',1);
    if(open)label(c,'PORT',u,w+19,13,'#fff8d3','#0c2b43');
    const [bx,by]=at(boat);
    c.translate(bx,by);c.rotate(boat.angle);const k=open?1.1:.55;
    c.scale(k,k);path(c,[12,0,-9,-8,-5,0,-9,8],'#fffbea','#10324e',2);
    c.restore();
    if(!open){
      oval(c,x+l-3,y+6,10,10,'#154571','#fff1bf',1);
      path(c,[x+l-7,y+6,x+l+1,y+6],null,'#fffbe4',2);
      path(c,[x+l-3,y+2,x+l-3,y+10],null,'#fffbe4',2);
    }
  }
  function draw(c){
    const w=v.W,h=v.H;
    c.save();c.translate(-Math.max(0,cam.x)*v.s*.14,-Math.max(0,cam.y)*v.s*.14);sea(c,v.w+size*v.s*.14,v.h+size*v.s*.14);c.restore();
    v.apply(c);c.save();c.translate(-cam.x,-cam.y);
    for(const [x,y,r] of freckles)if(x>=cam.x&&y>=cam.y&&x<=cam.x+w&&y<=cam.y+h){
      const t=Math.sin(r+time*2);oval(c,x+4*t,y,r+2,.7,'#bdfff953');if(t>.85)star(c,x,y,r*.59,'#edffeaaf');
    }
    // A school swims below the surface and disappears behind the sandbanks.
    for(let j=0;j<4;j++){
      const x=90+j*225+110*Math.sin(.28*time+j*5),y=180+(j*193+time*21)%650;
      if(x<cam.x-60||x>cam.x+w+60||y<cam.y-60||y>cam.y+h+60)continue;
      c.save();c.translate(x,y);c.rotate(Math.atan2(21,30.8*Math.cos(.28*time+j*5)));
      for(let k=0;k<6;k++){
        const dx=20-k*12,dy=(k%2?1:-1)*k*5+2*Math.sin(4*time+k);
        oval(c,dx,dy,8,3,'#052f5655');
        path(c,[dx-5,dy,dx-12,dy-4,dx-12,dy+4],'#052f5655');
      }
      c.restore();
    }
    box(c,0,0,size,size,38,null,'#d7f9ff96',3);
    for(const p of stage.islands)island(c,p);
    harbor(c,time,returning());
    for(const s of [...ghosts,boat])wake(c,s);
    for(const d of [-1,1]){
      const a=boat.angle+d*Math.PI/2;
      c.beginPath();c.moveTo(boat.x,boat.y);c.arc(boat.x,boat.y,range,a-1.10,a+1.10);c.closePath();
      c.fillStyle=gale?'#eeafff40':'#a1ffed22';c.fill();
      c.strokeStyle=gale?'#f7d0ffba':'#a1ffed61';c.lineWidth=1.4;c.stroke();
    }
    if(destination){
      const line=[boat.x,boat.y,...course.flatMap(p=>[p.x,p.y])];
      c.save();c.setLineDash([5,7]);c.lineDashOffset=-time*23;
      path(c,line,null,'#032d5480',5);
      path(c,line,null,'#fffee2f5',2.5);c.restore();
      for(const q of course.slice(0,-1)){
        oval(c,q.x,q.y,6,6,'#ed9d28','#fff6ab',2);
        oval(c,q.x,q.y,2,2,'#fff');
      }
      const r=12+3*Math.sin(time*6);
      oval(c,destination.x,destination.y,r,r,'#fff59742','#ffffbe',2);
      star(c,destination.x,destination.y,7,'#fffbcf');
    }
    if(anchored){
      const u=boat.x,b=boat.y+54;
      oval(c,u,b,13,13,'#0a4262da','#adffec',1.7);
      oval(c,u,b-6,2,2,null,'#fff9ce',1.6);
      path(c,[u,b-4,u,b+8],null,'#fff9ce',2);
      path(c,[u-7,b+1,u-5,b+5,u,b+8,u+5,b+5,u+7,b+1],null,'#fff9ce',2);
    }
    for(const p of spirits){
      c.save();c.globalAlpha=clamp(1-p.t/.68,0,1);
      for(let i=0;i<9;i++){
        const a=i*tau/9+2*p.t;
        const u=p.x+Math.cos(a)*(21+40*p.t),b=p.y+Math.sin(a)*(21+40*p.t)-54*p.t;
        star(c,u,b,5+4*Math.sin(7*p.t+i),'#ecc8ff',a);
      }
      c.restore();
    }
    for(const p of ghosts)sailboat(c,p,time,true);
    for(const p of motes){
      oval(c,p.x,p.y,34,34,glow(c,p.x,p.y,34,'#ffd378','#ffb83700'));
      star(c,p.x,p.y,19+Math.sin(time*7)*3,'#fff690',time);star(c,p.x,p.y,10);
    }
    for(const r of ripples){
      const k=r.age/.54;
      c.save();c.globalAlpha=1-k;
      oval(c,r.x,r.y,r.max*k,r.max*k,null,'#83fcfe8f',15);
      oval(c,r.x,r.y,r.max*k,r.max*k,null,'#fcfffa',3);c.restore();
    }
    if(ward||heal||stun){
      const ink=ward?'#82fffc':heal?'#a8ff91':'#ff897a';
      oval(c,boat.x,boat.y,46,46,glow(c,boat.x,boat.y,46,ink+'00',ink+'2a',ink+'88'),ink,2);
    }
    for(const b of balls)oval(c,b.x,b.waterY+5,9,4,'#071a388a');
    sailboat(c,boat,time);
    for(const e of bursts)burst(c,e);
    for(const b of balls)flyingShot(c,b);
    fx.draw(c);c.restore();
    const p=guide(),[u,b]=screen(p);
    if(u<25||u>w-25||b<58||b>h-77||returning()){
      const a=bearing(boat,p),[x,y]=guideTarget();
      c.save();c.translate(x,y);c.rotate(a);
      oval(c,0,0,17,17,'#072d51bb','#ffee95',1.5);
      path(c,[-8,-9,11,0,-8,9,-4,0],'#ffef91');c.restore();
    }
    for(const drop of pickup){
      const t=drop.t/.68,k=1-(1-t)**2;
      const [u,b]=screen(drop);
      const dx=u+(w/2-u)*k+75*Math.sin(Math.PI*k),dy=b+(36-b)*k;
      const r=28-15*k;
      oval(c,dx,dy,r,r,glow(c,dx,dy,r,'#ffcf35cb','#fff47100'));
      star(c,dx,dy,r*.72,'#fff3a1',t*4);
    }
    const title=returning()?'Return to port':started?'Gather '+stage.quota+' stars':'Tap the sea to sail';
    box(c,w/2-115,10,230,39,19,'#092557dd','#ffecae',2);
    label(c,title,w/2,30,21,'#fff0b6');
    if(!started){
      box(c,w/2-149,h-126,298,35,17,'#0c2b51dc');
      label(c,'Side cannons fire automatically',w/2,h-108,17);
    }
    const [x,y]=volleyTarget();
    pill(c,x,y,121,49,cooldown?cooldown.toFixed(1)+'s':'',22,cooldown?'#adcedb':'#ffe690',cooldown?'#677eab':'#ff971a','#10264e');
    if(!cooldown){
      for(const [dx,dy] of [[-40,6],[-26,6],[-33,-6]])roundShot(c,x+dx,y+dy,7.5);
      label(c,'Volley',x+15,y+1,21,'#5c250d');
    }
    if(ward||gale){
      box(c,90,h-61,125,37,17,'#102654d9');
      label(c,[ward?'Ward '+Math.ceil(ward):'',gale?'Gale '+Math.ceil(gale):''].join('   ').trim(),152,h-42,14,'#c5fffb');
    }
    chart(c);
  }
  return {
    resize(w,h){
      controls.clear();helm=null;
      const s=Math.min(w/362,h/500);
      v.fit(w,h,w/s,h/s);cam=map();
    },
    screenPoint:(x,y)=>v.screen(x,y),multiTouch:true,use,update,draw,
    boostState:()=>[heal>0||0,ward?[ward,8]:0,gale?[gale,9]:0],
    pointer(type,x,y,id=0){
      if(type==='up'||type==='cancel'||done){
        controls.delete(id);
        if(helm===id)helm=null;
        return;
      }
      [x,y]=v.input(x,y);
      if(type==='down'){
        controls.delete(id);
        if(chartOpen){controls.add(id);navigate(x,y);return;}
        const [mx,my]=chartButton();
        if(Math.abs(x-mx)<=38&&Math.abs(y-my)<=38){controls.add(id);toggleChart();return;}
        const [a,b]=volleyTarget();
        if(Math.abs(x-a)<68&&Math.abs(y-b)<33){controls.add(id);volley();return;}
        if(helm!==null&&helm!==id){controls.add(id);return;}
        helm=id;
      }
      if(chartOpen||controls.has(id)||id!==helm)return;
      start();
      const [u,gy]=guideTarget();
      const point={x:x+cam.x,y:y+cam.y};
      const [px,py]=screen(guide());
      const indicated=returning()||px<25||px>v.W-25||py<58||py>v.H-77;
      steerTo(indicated&&Math.hypot(x-u,y-gy)<22?guide():point);
    },
    key(k,on){
      const a=({ArrowUp:'w',ArrowDown:'s',ArrowRight:'d',ArrowLeft:'a'})[k]||k;
      if(!on){held.delete(a);return;}
      if(done)return;
      if(k.toLowerCase()==='m'){toggleChart();return;}
      if(chartOpen)return;
      if(a==='e'||a===' '){volley();return;}
      if('wasd'.includes(a)){held.add(a);start();}
    },
    state:()=>({started,elapsed,chartOpen,chartButton:chartButton(),chart:chartBox(true),portChart:chartPoint(home,chartBox(true)),player:{x:boat.x,y:boat.y,angle:boat.angle,speed:boat.speed},destination,course:course.map(p=>({...p})),anchored,home,portTarget:screen(home),volleyTarget:volleyTarget(),pulseTarget:volleyTarget(),
      balls:balls.map(({target,...b})=>({...b,screen:screen(b)})),reload,
      bursts:bursts.map(({x,y,kind,age})=>({x,y,kind,age})),
      enemies:ghosts.map(p=>({x:p.x,y:p.y,hp:p.hp,target:screen(p)})),motes,guideTarget:guideTarget(),
      hp,collected,quota:stage.quota,saved,ward,gale,cooldown,returning:returning(),trail:boat.trail.length,
      report:[collected+(collected===1?' star':' stars')+' · '+hp+' HP','Return to port with at least 70 HP for three stars.']})
  };
}
