import {campaign,clamp,dist,rng,viewport,box,grad,glow,label,oval,path,star,pill,effects,landscape} from '../core/arcade.mjs';

export const items={en:['Call','Bloom','Roar']};
const species=[
  {name:'Bear',role:'Guard',cost:3,hp:126,hit:14,period:.91,pace:56,reach:48,fur:['#eaa45c','#b96c36','#683722']},
  {name:'Fox',role:'Pounce',cost:3,hp:72,hit:16,period:.59,pace:102,reach:53,fur:['#ffca5b','#f37a31','#9b381f']},
  {name:'Deer',role:'Heal',cost:4,hp:61,hit:9,period:.92,pace:64,reach:132,fur:['#fce199','#dfaa61','#995132']}
];
const blockTime=.64,blockCooldown=3.2;
const cols=[74,168,262,356],rows=[326,395,464];
const point=(slot,rival=false)=>({x:cols[slot%4],y:rival?560-rows[Math.floor(slot/4)]:rows[Math.floor(slot/4)]});
const between=(a,b)=>dist(a.x,a.y,b.x,b.y);
export const stages=campaign((level,ch)=>{
  const random=rng(12459+level*103);
  const order=[1,2,4,7,9,0,3,10,6,5];
  const rivals=order.slice(0,3+Math.floor(level/9)).map((slot,i)=>({
    slot,kind:i===0?0:i===1?1:i===3?2:Math.floor(random()*3),rank:1
  }));
  for(let n=0;n<Math.floor(level/10);n++)rivals[(n+level)%rivals.length].rank=2;
  return {level,berries:6+ch,rivals,allyPower:1+(level-1)*.013,rivalPower:.79+level*.005};
});

function berry(c,x,y,r){
  oval(c,x,y,r,r,glow(c,x-r*.33,y-r*.45,r*1.6,'#ffded3','#ff4860','#9b1949'),'#64253c',1.2);
  oval(c,x+r*.5,y-r,r*.68,r*.31,'#90f477','#457843',1,-.6);
  oval(c,x-r*.34,y-r*.39,r*.18,r*.22,'#fff9eb');
}
function animal(c,kind,x,y,k,time,lean=0,walk=0,rival=false,hit=0,flinch=0,look=0){
  const bear=kind===0,fox=kind===1,deer=kind===2,f=species[kind].fur;
  const ink='#522b22',neck=rival?'#d63751':'#0f9779';
  const breath=Math.sin(time*3.6);
  c.save();c.translate(x,y);c.scale(k,k);c.rotate(lean*.08);
  const step=Math.sin(time*17)*walk;
  const facing=lean<0?-1:1;
  c.save();c.scale(facing,1);c.translate(-10,5);
  c.rotate(breath*.1+walk*.22+hit*.34);
  // The scarf and tail lag the shoulder as it turns into a swipe.
  path(c,[3,0,-12,3,-25,0,-20,6,-27,10,-12,11,2,7],neck,ink,1.1);
  path(c,[-12,4,-21,2,-16,6,-22,8,-13,8],'#ffc644');c.restore();
  if(fox){
    c.save();c.scale(facing,1);c.translate(-10,12);c.rotate(-.18+breath*.22+step*.19);
    c.beginPath();c.moveTo(0,6);c.bezierCurveTo(-25,20,-34,3,-29,-16);
    c.bezierCurveTo(-26,-6,-6,-10,0,6);c.fillStyle=grad(c,-10,26,f[0],f[1],f[2]);c.fill();
    path(c,[-29,-16,-23,-9,-17,-8,-22,-4,-26,-4,-29,1],'#fff4d7');c.restore();
  }
  for(const side of [-1,1]){
    oval(c,side*10,24+step*side*5,8,6,grad(c,17,14,f[1],f[2],ink),ink,1.2);
    oval(c,side*18,11-step*side*4,6,bear?11:9,f[2],ink,1.2,side*.26);
  }
  c.translate(0,-Math.abs(step)*4);
  oval(c,0,10,19,17,grad(c,-2,29,f[1],f[2]),ink,1.2);
  oval(c,0,15,12,10,'#ffdfad');
  path(c,[-14,4,0,8,13,3,20,7,3,21,-13,11],neck,ink,1.1);
  oval(c,2,13,3.2,3.2,'#ffe06a','#bd741b',1.1);
  c.translate(lean*5,breath*1.5+look*3-flinch*3);
  c.save();c.scale(1-.05*Math.abs(lean),1-.055*flinch);
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    if(bear){
      oval(c,19,-21,10,10,f[1],ink,1.8);
      oval(c,19,-21,6,6,'#8c4332');oval(c,17,-19,4,4,'#fbb388');
    }else if(fox){
      path(c,[7,-20,23,-35,26,-8],grad(c,-35,27,ink,f[1]),ink,2);
      path(c,[13,-21,21,-30,22,-14],'#ffc6a6');
    }else{
      c.lineJoin='round';c.lineCap='round';
      path(c,[10,-20,13,-32,21,-38],null,'#633223',5);
      path(c,[14,-32,12,-39],null,'#633223',4);
      path(c,[11,-20,14,-32,20,-37],null,'#d18342',2);
      oval(c,22,-16,11,6,f[0],ink,1.7,-.55);
      oval(c,23,-16,7,3,'#ef9674',null,0,-.55);
    }
    c.restore();
  }
  const w=bear?28:24;
  oval(c,0,-8,w,21,grad(c,-30,44,...f),ink,1.6);
  if(fox){
    path(c,[-27,-7,-10,-1,0,4,10,-1,27,-7,21,4,0,14,-21,4],'#fff6d7');
    path(c,[-5,-24,0,-27,5,-24,0,-10],'#ffdc84');
  }else if(deer){
    for(let i=-1;i<=1;i++)oval(c,i*6,-21+Math.abs(i)*2,2,2.8,'#ffeab8');
  }
  c.beginPath();c.ellipse(-3,-10,w-3,17,0,3.52,4.94);
  c.lineWidth=2;c.strokeStyle='#ffe8ad8c';c.stroke();
  if(bear){
    path(c,[-9,-26,-10,-31,-3,-28,-1,-34,6,-28,9,-26],'#efac5f',ink,1.2);
    path(c,[-8,-27,0,-30,7,-26,2,-23],'#ffd98f');
  }
  c.translate(lean*3,look*2);
  oval(c,0,3,bear?14:11,9,'#ffedc9');
  for(const side of [-1,1]){
    const eye=side*12+lean*1.6;
    if(flinch>.55)path(c,[eye+4*side,-10,eye-3*side,-7,eye+4*side,-5],null,ink,2);
    else if(Math.cos(time*1.94)>.991)oval(c,eye,-7,4,.8,ink);
    else{
      oval(c,eye,-7,4.3,5.6,'#281427');
      oval(c,eye,-4.3,2.6,1.3,'#b36634');
      oval(c,eye-1.1,-9,1.65,1.97,'white');
      oval(c,eye+1.5,-6,.8,.8,'#fffae0');
    }
    oval(c,18*side,-1,3.7,1.8,'#ff8e7d91');
    if(rival)path(c,[side*6,-12,side*16,-16],null,ink,2.4);
    path(c,[0,3,side*2.8,6,side*5.2,4.7],null,ink,1.2);
  }
  oval(c,0,0,bear?5:4,3.4,'#432428');oval(c,-1,-1,1.4,.8,'#ffffffa8');
  c.restore();
  if(rival){
    path(c,[-22,-20,0,-23,22,-20,20,-15,0,-18,-20,-15],'#d5374d','#8b2137',1);
    star(c,0,-20,5,'#ffe48a');
  }
  if(hit>0&&!deer){
    c.save();c.translate(facing*(15+hit*10)-lean*4,9+look*hit*12-hit*7);
    c.rotate(hit*facing*.4);c.scale(.7+hit*.42,.7+hit*.42);
    oval(c,0,0,9,9,grad(c,-8,16,f[0],f[1],f[2]),ink,1.45);
    oval(c,0,2,4,3,'#9f5137');
    for(const j of [-1,0,1])oval(c,j*4,-4+Math.abs(j),1.55,1.9,'#994831');
    c.restore();
  }
  c.restore();
}

export function createGame({level,hud,gauges,sound,toast,win,lose}){
  const stage=stages[level-1],v=viewport(),fx=effects();
  const back=landscape('wild',(c,w,h)=>{c.fillStyle=grad(c,0,h,'#5d924c','#bee280','#759f44');c.fillRect(0,0,w,h);});
  let wide=false,time=0,elapsed=0,roar=0,speed=1,phase='prep',berries=stage.berries;
  let serial=0,selected=-1,favorite=1,drag=null,merges=0,initial=0,resultDelay=0,heal=0,focus=null;
  const pack=[],sparks=[];
  let cooldown=0,blocks=0,clang=0;
  const guarding=()=>cooldown>blockCooldown-blockTime;
  const guardAt=()=>wide?[630,244]:[163,560];
  function guard(){
    if(phase!=='battle'||cooldown>0)return;
    cooldown=blockCooldown;sound('lock');
  }
  function threat(){
    // Estimate the next enemy contact, including the wind-up and travel time.
    if(phase!=='battle'||cooldown>0)return false;
    if(sparks.some(p=>!p.healing&&p.a.rival&&p.b.hp>0))return true;
    for(const a of pack){
      if(!a.rival||a.hp<=0)continue;
      if(a.strike?.hp>0)return true;
      if(a.cool>.31)continue;
      const b=pack.find(u=>u.id===a.target&&u.hp>0),s=species[a.kind];
      if(b&&between(a,b)<s.reach+s.pace*(a.kind===2?.14:.31))return true;
    }
    return false;
  }
  const board=({x,y})=>wide?[544-y,x+15]:[x,y];
  let spread=1;
  const screen=({x,y})=>board({x:215+(x-215)*spread,y:280+(y-280)*spread});
  // Give crowded melee pairs more space while keeping movement, reach and hit tests consistent.
  function framePack(dt){
    let scale=1.48;
    for(const a of pack)if(a.hp||a.gone){
      scale=Math.min(scale,171/Math.abs(a.x-215),188/Math.abs(a.y-280));
    }
    const cap=Math.max(1,scale);
    spread=Math.min(cap,spread+(cap-spread)*(1-Math.exp(-dt*4)));
  }
  const card=i=>wide?[630,93+100*i]:[61+103*i,560];
  const start=()=>wide?[630,409]:[366,560];
  const slots=()=>Array.from({length:12},(_,i)=>board(point(i)));
  function pick(x,y){
    return slots().findIndex(([u,t])=>Math.abs(x-u)<(wide?34:46)&&Math.abs(y-t)<(wide?46:34));
  }
  const side=enemy=>pack.filter(a=>a.rival===enemy&&a.hp>0);
  const unit=slot=>pack.find(a=>!a.rival&&a.slot===slot);
  function make(slot,kind,rank,rival){
    const stats=species[kind],power=(rival?stage.rivalPower:stage.allyPower)*2.12**(rank-1);
    const max=Math.round(stats.hp*power);
    return {id:++serial,slot,kind,rank,rival,...point(slot,rival),hp:max,max,damage:stats.hit*power,
      cool:.1+serial%5*.065,restore:1.2,flinch:0,hop:0,gone:0,pace:0,born:time,dx:0,dy:0};
  }
  for(const {slot,kind,rank} of stage.rivals)pack.push(make(slot,kind,rank,true));
  for(const [slot,kind] of [[1,0],[2,0],[4,1],[7,1],[9,2]])pack.push(make(slot,kind,1,false));
  const prep=()=>phase==='prep';
  const history=[],undoButton=()=>[wide?473:393,28];
  function remember(){
    if(history.length===16)history.shift();
    history.push({berries,merges,favorite,serial,pack:pack.map(a=>({...a}))});
  }
  function undo(){
    if(!prep()||drag||!history.length)return;
    const prev=history.pop();
    ({berries,merges,favorite,serial}=prev);
    pack.splice(0,pack.length,...prev.pack);
    selected=-1;fx.clear();sound('rewind');sync();
  }
  const count=(n,word)=>n+' '+word+(n===1?'':'s');
  function sync(){
    const friends=side(false).length,rivals=side(true).length;
    hud(count(friends,'pal'),prep()?berries+' fruit':count(rivals,'rival'));
    gauges(friends/(initial||12),prep()?berries/stage.berries:rivals/stage.rivals.length);
  }
  sync();
  const compatible=(i,a)=>!a||(a.kind===i&&a.rank===1);
  function promote(a){
    Object.assign(a,make(a.slot,a.kind,a.rank+1,false));
    const [x,y]=screen(a);
    fx.emit(x,y-24,'#ffdb53',10);fx.emit(x,y-35,'#ffeb75',0,'★ '+a.rank);sound('upgrade');merges++;
  }
  function recruit(i,free=false,dest){
    if(!prep())return false;
    const priority=i===0?[0,3,1,2]:i===1?[4,7,5,6]:[10,8,11,9];
    const slot=dest??[...priority,...Array.from({length:12},(_,n)=>n)].find(n=>!unit(n));
    if(slot===undefined){toast('Merge a matching pair to make room');return false;}
    if(slot<0)return false;
    const resident=unit(slot);
    if(!compatible(i,resident)){toast('Choose an empty tile or a matching new friend');return false;}
    if(!free&&berries<species[i].cost){toast('Not enough fruit. Try a merge');return false;}
    // A paid helper belongs to the current lineup. Never turn it back into stock.
    if(free)history.length=0;
    else {remember();berries-=species[i].cost;}
    favorite=i;selected=slot;
    if(resident){promote(resident);selected=-1;sync();return true;}
    const a=make(slot,i,1,false);pack.push(a);
    fx.emit(...screen(a),'#ffdf58',16);sound('build');sync();return true;
  }
  function match(a,b){return a&&b&&a!==b&&a.kind===b.kind&&a.rank===b.rank&&a.rank<3;}
  function move(from,to){
    const a=unit(from),b=unit(to);
    if(!a||to<0||to===from)return;
    remember();
    if(match(a,b)){
      pack.splice(pack.indexOf(a),1);
      promote(b);
    }else{
      if(b)Object.assign(b,point(from),{slot:from});
      Object.assign(a,point(to),{slot:to});sound('tile');
    }
    selected=-1;sync();
  }
  function begin(){
    if(phase==='battle'){speed=speed===1?2:1;sound('tap');return;}
    if(!prep())return;
    history.length=0;initial=side(false).length;phase='battle';selected=-1;drag=null;sound('launch');sync();
  }
  function use(i){
    if(i===0){
      if(!prep()){toast('Call a friend before the battle');return false;}
      return recruit(favorite,true);
    }
    if(phase!=='battle'){toast('Start the battle first');return false;}
    if(i===1){
      const hurt=side(false).filter(a=>a.hp<a.max);
      if(!hurt.length){toast('All friends are healthy');return false;}
      for(const a of hurt){
        const plus=Math.min(a.max-a.hp,Math.ceil(a.max*.4));a.hp+=plus;
        fx.emit(...screen(a),'#bcff99',9,'+'+plus);
      }
      heal=.6;sound('power');return true;
    }
    if(i!==2)return false;
    if(roar){toast('Roar is already active');return false;}
    roar=6;sound('dash');return true;
  }
  function harm(a,b,amount){
    if(b.hp<=0)return;
    const blocked=!b.rival&&guarding();
    const loss=Math.min(b.hp,Math.round(amount*(blocked?.2:1)));
    const d=between(a,b)||1;
    b.recoil={x:(b.x-a.x)/d,y:(b.y-a.y)/d};
    b.lost=Math.max(b.lost??0,b.hp);
    b.hp-=loss;b.flinch=.17;
    const [x,y]=screen(b);
    if(blocked){
      blocks++;b.parried=.29;
      fx.emit(x,y-18,'#abfaff',6);
      if(!clang){const [u,t]=guardAt();fx.emit(u,t-(wide?92:54),'#abfaff',0,'Block!');}
      if(!clang)sound('shieldBlock');
      clang=.11;
    }else{
      fx.emit(x,y-12,b.rival?'#ffdf68':'#ff9b8e',4,loss>=28?'−'+loss:'');
      sound('paw',a.kind+1);
    }
    if(b.hp===0){b.gone=.46;fx.emit(x,y,'#fff3a5',11);sync();}
  }
  function target(a,enemies){
    if(!a.rival&&focus?.hp>0)return focus;
    let best,score=Infinity;
    for(const b of enemies)if(b.hp>0){
      const d=between(a,b),bias=a.kind===1?(b.kind===2?46:0)+22*(1-b.hp/b.max):0;
      const cost=d-bias-(a.target===b.id?16:0);
      if(cost<score){score=cost;best=b;}
    }
    return best;
  }
  function fight(dt){
    cooldown=Math.max(0,cooldown-dt);clang=Math.max(0,clang-dt);
    elapsed+=dt;roar=roar<=dt+1e-8?0:roar-dt;heal=Math.max(0,heal-dt);
    const allies=side(false),rivals=side(true);
    for(const a of pack){
      if(a.hp<=0){a.gone=Math.max(0,a.gone-dt);continue;}
      const stats=species[a.kind],enemy=target(a,a.rival?allies:rivals);
      if(!a.flinch&&a.lost)a.lost=Math.max(a.hp,a.lost-a.max*1.8*dt);
      if(a.parried)a.parried=Math.max(0,a.parried-dt);
      a.flinch=Math.max(0,a.flinch-dt);a.hop=Math.max(0,a.hop-dt);
      a.cool-=dt*(!a.rival&&roar?1.8:1);a.restore-=dt;
      if(!enemy)continue;
      a.target=enemy.id;
      const d=between(a,enemy)||.001;
      const dx=(enemy.x-a.x)/d,dy=(enemy.y-a.y)/d;
      if(a.kind===2&&a.restore<=0&&elapsed<30){
        const ally=(a.rival?rivals:allies).filter(b=>b.hp>0&&b.hp<b.max&&between(a,b)<194)
          .sort((b,c)=>b.hp/b.max-c.hp/c.max)[0];
        if(ally){
          a.restore=2.45;
          sparks.push({a,b:ally,from:{x:a.x,y:a.y},t:.32,healing:true});
        }
      }
      // A committed paw strike holds its target for the forward step.
      // The contact, recoil and sound occur at the apex of that step.
      if(a.strike){
        a.pace=0;
        if(a.hop<=.115){
          const victim=a.strike;
          if(victim.hp>0&&between(a,victim)<stats.reach+16)harm(a,victim,a.damage);
          a.strike=null;
        }
        continue;
      }
      a.pace=d>stats.reach?1:0;
      if(a.pace){
        if(!a.hop){a.dx=dx;a.dy=dy;}
        const step=Math.min(d-stats.reach+.5,stats.pace*dt);
        a.x+=dx*step;a.y+=dy*step;
      }else if(a.cool<=0){
        a.hop=.23;a.dx=dx;a.dy=dy;a.cool=stats.period;
        if(a.kind===2)sparks.push({a,b:enemy,from:{x:a.x,y:a.y},t:.28,healing:false});
        else a.strike=enemy;
      }
    }
    // Equal separation keeps pairs in contact while making room for flanking foxes.
    for(const [i,a] of pack.entries())if(a.hp>0){
      for(let j=i+1;j<pack.length;j++){
        const b=pack[j];if(b.hp<=0)continue;
        const d=between(a,b),gap=a.rival===b.rival?52:42;
        if(d>=gap)continue;
        const k=(gap-d)*.31/(d||1);
        const dx=(a.x-b.x||(!d?1:0))*k,dy=(a.y-b.y)*k;
        a.x+=dx;b.x-=dx;a.y+=dy;b.y-=dy;
      }
      a.x=clamp(a.x,43,387);a.y=clamp(a.y,88,468);
    }
    for(let j=sparks.length-1;j>=0;j--){
      const p=sparks[j];
      if((p.t-=dt)<=0){
        if(!p.healing)harm(p.a,p.b,p.a.damage);
        else if(p.b.hp>0&&p.b.hp<p.b.max){
          const n=Math.min(p.b.max-p.b.hp,Math.round(p.a.max*.31));
          p.b.hp+=n;fx.emit(...screen(p.b),'#adff8a',6,'+'+n);sound('spark');
        }
        sparks.splice(j,1);
      }
    }
    if(!side(false).length||!side(true).length){
      phase='settling';resultDelay=.62;cooldown=0;
      sparks.length=0;
      for(const a of pack){a.hop=0;a.parried=0;a.pace=0;a.dx=0;a.dy=0;a.strike=null;}
    }
  }
  function pointer(type,a,b){
    const [x,y]=v.input(a,b);
    if(type==='cancel'){drag=null;return;}
    if(type==='down'){
      if(prep()&&history.length&&dist(x,y,...undoButton())<27){undo();return;}
      const [u,t]=start();
      if(Math.abs(x-u)<(wide?85:50)&&Math.abs(y-t)<42){begin();return;}
      if(phase==='battle'){
        const [gx,gy]=guardAt();
        if(Math.abs(x-gx)<(wide?81:129)&&Math.abs(y-gy)<36){guard();return;}
        const b=side(true).sort((a,b)=>dist(x,y,...screen(a))-dist(x,y,...screen(b)))[0];
        focus=b&&b!==focus&&dist(x,y,...screen(b))<=44?b:null;
        sound('tile');return;
      }
      if(!prep())return;
      for(let i=0;i<3;i++){
        const [cx,cy]=card(i);
        if(Math.abs(x-cx)<(wide?84:49)&&Math.abs(y-cy)<45){
          drag={kind:i,x,y,fromX:x,fromY:y,moved:false};return;
        }
      }
      const slot=pick(x,y);
      if(slot<0){selected=-1;return;}
      drag={slot,x,y,fromX:x,fromY:y,moved:false};
    }else if(drag&&prep()){
      drag.x=x;drag.y=y;drag.moved ||=dist(x,y,drag.fromX,drag.fromY)>8;
      if(type==='up'){
        const dest=pick(x,y);
        if(drag.kind!==undefined)recruit(drag.kind,false,drag.moved?dest:undefined);
        else if(drag.moved)move(drag.slot,dest);
        else if(selected>=0&&selected!==dest&&dest>=0)move(selected,dest);
        else{
          const a=unit(dest);
          selected=!a||selected===dest?-1:dest;
          if(a){favorite=a.kind;sound('tap');}
        }
        drag=null;
      }
    }
  }
  function drawUnit(c,a,x,y){
    const progress=clamp((time-a.born)/.35,0,1);
    const k=(1+.1*(a.rank-1))*(a.hp?1+Math.sin(progress*Math.PI)*.18:a.gone/.46);
    if(k<=0)return;
    const reach=Math.sin(Math.PI*a.hop/.23)*11*spread;
    const dx=wide?-a.dy:a.dx,dy=wide?a.dx:a.dy;
    c.save();c.translate(x,y);
    if(progress<1&&a.rank>1&&a.born>0){
      c.save();c.globalAlpha=1-progress;
      for(let j=0;j<8;j++){
        const angle=j*Math.PI/4+progress*.5,r=25+progress*39;
        star(c,Math.cos(angle)*r,Math.sin(angle)*r,10,'#fff7b3');
      }
      c.restore();
    }
    oval(c,0,26,31*k,11*k,glow(c,0,26,30*k,'#341a15a6','#311c1800'));
    oval(c,0,20,29*k,9*k,a.rival?'#df354b52':'#1fbb865e',a.rival?'#ff677d':'#64ffe1',2);
    if(a===focus&&a.hp>0){
      oval(c,0,20,36,13,null,'#ffdc52',3);
      const cy=-52+Math.sin(time*8)*3;
      path(c,[-9,cy-7,9,cy-7,0,cy+4],'#ffe67c','#84331a',2);
    }
    if(!a.rival&&(roar||heal))oval(c,0,0,40,40,glow(c,0,0,40,heal?'#76ffbaad':'#ffcb49ab','#fff00000'));
    const pulse=Math.sin(a.flinch/.17*Math.PI);
    const r=a.recoil||{x:0,y:0},rx=wide?-r.y:r.x,ry=wide?r.x:r.y;
    animal(c,a.kind,dx*reach+pulse*rx*7,dy*reach+pulse*(ry*7-3),k*(1-pulse*.09),time+a.id*.47,dx||(.5-.33*a.kind),a.pace,a.rival,Math.sin(Math.PI*a.hop/.23),pulse,dy);
    if(a.hop>0&&a.kind!==2&&a.hp>0){
      const q=1-a.hop/.23;
      c.save();c.rotate(Math.atan2(dy,dx));c.globalAlpha=Math.sin(Math.PI*q);
      c.translate(20+q*20,0);
      for(const j of [-1,0,1]){
        const y=j*9;
        path(c,[-7,y-1,10-j*j*3,y,14-j*j*3,y+3],null,a.rival?'#ff9672':'#ffe975',4);
        path(c,[-7,y-2,10-j*j*3,y-1,14-j*j*3,y+2],null,'#fffce0',1.5);
      }
      c.restore();
    }
    if(a.hp&&!a.rival&&guarding()){
      const r=37*k;
      oval(c,0,-3,r,r,glow(c,-7,-10,r,'#d5ffff00','#93ecff1e','#46e6ff73'),'#84fcff',2);
      c.beginPath();c.arc(0,-3,r-4,3.75,4.61);c.strokeStyle='#fff';c.lineWidth=2.4;c.stroke();
    }
    if(a.parried>0){
      const q=a.parried/.29;
      c.save();c.globalAlpha=q;
      oval(c,0,-4,60-q*28,60-q*28,null,'#b7fcff',4*q);c.restore();
    }
    if(a.rank>1)for(let i=0;i<a.rank;i++)star(c,(i-(a.rank-1)/2)*10,23,7,'#fff995');
    if(!prep()&&a.hp>0){
      box(c,-22,-39,44,7,3,'#332424');
      if(a.lost>a.hp)box(c,-21,-38,42*a.lost/a.max,5,2,'#fff1bb');
      box(c,-21,-38,42*a.hp/a.max,5,2,a.rival?'#ff5a64':'#79ff8d');
    }
    c.restore();
  }
  return {
    resize(w,h){wide=w/h>1.25;v.fit(w,h,wide?730:430,wide?460:630);drag=null;fx.clear();},
    screenPoint:(x,y)=>v.screen(x,y),pointer,use,
    boostState:()=>[0,0,roar?[roar,6]:0],
    key(k,on){if(!on)return;if(k===' ')begin();if(k.toLowerCase()==='z')undo();if(k.toLowerCase()==='g')guard();if(/^[123]$/.test(k))recruit(+k-1);},
    update(dt){
      time+=dt;fx.tick(dt);
      if(phase==='battle')for(let i=0;i<speed&&phase==='battle';i++)fight(dt);
      if(phase==='battle')framePack(dt);
      if(phase==='settling'){
        for(const a of pack){a.gone=Math.max(0,a.gone-dt);a.flinch=Math.max(0,a.flinch-dt);}
        if((resultDelay-=dt)<=0){
          phase='over';const n=side(false).length;
          if(n)win(100*stage.rivals.length+45*n+merges*90+Math.max(0,600-Math.floor(elapsed*10)),n>=initial*.7?3:n>=initial*.4?2:1);
          else lose('The rivals held the clearing. Merge a pair and keep the deer behind a bear.');
        }
      }
    },
    state:()=>({level,phase,elapsed,berries,merges,selected,roar,speed,wide,focus:focus?.hp?focus.id:null,
      guard:guardAt(),cooldown,guarding:guarding(),incoming:threat(),blocks,
      pack:pack.map(({id,slot,kind,rank,rival,x,y,hp,max,strike,hop,flinch})=>({id,slot,kind,rank,rival,x,y,hp,max,striking:strike?.id??null,hop,flinch})),
      flights:sparks.map(p=>({healing:p.healing,to:p.b.id,left:p.t})),
      targets:side(true).map(a=>({id:a.id,point:screen(a)})),
      undo:history.length?undoButton():null,slots:slots(),cards:[0,1,2].map(card),start:start(),report:[side(false).length+' of '+(initial||side(false).length)+' friends standing','Keep 70% of your team for three stars.']}),
    draw(c){
      back(c,v.w,v.h);v.apply(c);
      const w=v.W,h=v.H;
      for(let j=0;j<16;j++){
        const t=(j*.673+time*.044)%1,x=(j*119.7+Math.sin(t*8)*17)%w;
        oval(c,x,t*h,2.6,5, j%2?'#fff9b876':'#e4ed7088',null,1,time+j);
      }
      const draft=drag?.kind,hover=drag?.moved?pick(drag.x,drag.y):-1;
      if(prep())for(const [i,[x,y]] of slots().entries()){
        const a=unit(i),active=draft===undefined&&(selected===i||drag?.slot===i);
        const can=draft!==undefined?berries>=species[draft].cost&&compatible(draft,a):match(unit(drag?.slot??selected),a);
        const bw=wide?63:83,bh=wide?83:63;
        box(c,x-bw/2,y-bh/2+4,bw,bh,14,'#2a4a3581');
        box(c,x-bw/2,y-bh/2,bw,bh,14,active?'#ffe78977':can?'#d4ff8c82':'#cfef986b',active?'#ffcf36':can?'#f1ffa7':'#feffd9b8',active||can?3:1.4);
        if(!a)label(c,'+',x,y,23,'#f0ffbea7');
        if(hover===i)box(c,x-bw/2-1,y-bh/2-1,bw+2,bh+2,14,null,can||draft===undefined?'#fff458':'#ff7771',4);
      }
      if(prep()){
        if(wide)path(c,[264,53,264,438],null,'#fff6b883',2);
        else path(c,[37,280,393,280],null,'#fff6b883',2);
      }
      for(const a of pack.slice().sort((a,b)=>screen(a)[1]-screen(b)[1]))if(!drag?.moved||a.rival||a.slot!==drag.slot)drawUnit(c,a,...screen(a));
      for(const p of sparks){
        const [x,y]=screen(p.from),[u,t]=screen(p.b),q=1-p.t/(p.healing?.32:.28);
        const a=x+(u-x)*q,b=y+(t-y)*q-130*q*(1-q);
        for(let i=1;i<=4;i++){
          const v=Math.max(0,q-i*.044);
          oval(c,x+(u-x)*v,y+(t-y)*v-130*v*(1-v),5-i,5-i,p.healing?'#a1ffada1':'#ffeb9dbb');
        }
        oval(c,a,b,12,12,glow(c,a,b,12,p.healing?'#87ffbd':'#ffea7f','#ffc83200'));star(c,a,b,8);
      }
      if(drag?.moved&&unit(drag.slot))drawUnit(c,unit(drag.slot),drag.x,drag.y-18);
      let title=selected>=0?'Tap a tile to move or merge':'Drag cards to place or merge';
      if(draft!==undefined){
        if(berries<species[draft].cost)title='Not enough fruit';
        else if(hover>=0&&unit(hover))title=compatible(draft,unit(hover))?'Merge to ★2':'Pick a matching friend';
        else title='Place your '+species[draft].name;
      }
      if(!prep())title=roar?'Roar · '+Math.ceil(roar)+'s':count(side(false).length,'friend')+'   vs   '+count(side(true).length,'rival');
      const center=wide?268:w/2;
      box(c,center-139,9,278,36,18,'#233626e6','#ffedb2',1.8);
      label(c,title,center,27,19,'#fff6d7');
      if(history.length&&prep()){
        const [u,v]=undoButton();
        oval(c,u,v+3,21,21,'#223929bf');
        oval(c,u,v,21,21,grad(c,v-21,42,'#79efff','#2576c2'),'#fff9da',2);
        c.beginPath();c.arc(u,v,9,-2.5,1.78);c.strokeStyle='#fff';c.lineWidth=3.5;c.stroke();
        path(c,[u-13,v-12,u-13,v,u-2,v-4],'white');
      }
      if(prep())for(const [i,s] of species.entries()){
        const [x,y]=card(i),bw=wide?163:96,bh=wide?86:91,afford=berries>=s.cost;
        box(c,x-bw/2,y-bh/2+4,bw,bh,15,'#542b22');
        box(c,x-bw/2,y-bh/2,bw,bh,15,grad(c,y-bh/2,bh,'#fff9d2',afford?'#f9d978':'#c5bc9e'),'#fff8da',2);
        const ax=wide?x-41:x;
        animal(c,i,ax,wide?y:y-18,wide?.87:.54,time+i);
        label(c,s.role,wide?x+37:x,wide?y-13:y+9,17,'#5a3422');
        const cx=wide?x+37:x;
        berry(c,cx-10,wide?y+12:y+29,8);label(c,s.cost,cx+9,wide?y+12:y+29,18,'#653719');
      }
      const [x,y]=start();
      pill(c,x,y,wide?155:97,61,prep()?'Play':speed+'×',23,'#ffef7d','#ff9125');
      if(draft!==undefined&&drag.moved){
        const ax=clamp(drag.x,28,w-28),ay=clamp(drag.y-44,42,h-32);
        oval(c,ax,ay,38,38,glow(c,ax,ay,38,'#fff1a6','#ffde6d00'));
        animal(c,draft,ax,ay,.94,time);
        path(c,[ax-7,ay+25,ax+7,ay+25,ax,ay+34],'#fff882','#914623',2);
      }
      if(!prep()){
        const [tx,ty]=guardAt(),bw=wide?153:248,active=guarding(),ready=!cooldown,hot=threat();
        const ink=ready||active?'#07395e':'#d2f4f5';
        const tipY=wide?ty-59:611;
        box(c,tx-bw/2,tipY-15,bw,30,14,'#163125c9');
        label(c,focus?.hp?'Focus on '+species[focus.kind].name:'Tap a rival to focus',tx,tipY,wide?15:17,'#fff4b7');
        if(hot)box(c,tx-bw/2-5,ty-35,bw+10,70,34,null,'#fff797',3+Math.sin(time*18));
        pill(c,tx,ty,bw,59,'',20,...(hot?['#fffa8e','#ffa52a']:active||ready?['#aafcf6','#25c3f3']:['#386b7b','#1b465b']));
        c.save();c.translate(tx-(wide?53:78),ty);c.lineJoin='round';
        path(c,[0,-16,14,-11,12,5,0,17,-12,5,-14,-11],'#23499c','#fffcd7',2.4);
        path(c,[0,-12,10,-8,9,3,0,12],'#45c7ff');star(c,0,-1,7,'#ffe36a');c.restore();
        const text=active?'Blocking':hot?'Block now':ready?'Guard':cooldown.toFixed(1)+'s';
        label(c,text,tx+(wide?17:13),ty,wide?20:24,ink);
        if(!ready){
          const a=bw-46;
          box(c,tx-a/2,ty+17,a,4,2,'#091d46a6');
          box(c,tx-a/2,ty+17,Math.max(2,a*(1-cooldown/blockCooldown)),4,2,'#adfffb');
        }
      }
      fx.draw(c);
    }
  };
}
