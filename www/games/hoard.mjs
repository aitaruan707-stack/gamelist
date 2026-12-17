import {campaign,clamp,dist,rng,viewport,box,grad,glow,label,oval,path,star,effects,landscape} from '../core/arcade.mjs';

export const items={en:['Magnet','Portal','Fever']};
const stones=[
  {name:'Ruby',shine:'#fff2e8',top:'#ff8caf',base:'#ff3159',shade:'#9e0f51',value:3},
  {name:'Ice',shine:'#edffff',top:'#7fffff',base:'#1fb3fa',shade:'#3152bc',value:4},
  {name:'Gold',shine:'#ffffd3',top:'#fff66a',base:'#ffbc16',shade:'#ca6506',value:5}
];
const W=374,H=330;
const chest=i=>({x:46+i*141,y:383});
// Stop just inside the drop radius so the arriving gems and chest lid
// are visible below the collector.
const dock=i=>({x:chest(i).x,y:chest(i).y-54});
const gap=(a,b)=>dist(a.x,a.y,b.x,b.y);
const mix=(a,b,t)=>a+(b-a)*t;
export const stages=campaign((level,ch)=>({
  seed:level*3187,count:32+level*3+ch*12,piles:4+ch,gold:23+Math.ceil(level*.16),
  capacity:14+ch*2
}));
export function scatter(stage){
  const rand=rng(stage.seed);
  const piles=Array.from({length:stage.piles},(_,i)=>({
    x:48+(i%2)*183+rand()*90,y:48+Math.floor(i/2)*230/(Math.ceil(stage.piles/2)-1)+rand()*32
  }));
  return Array.from({length:stage.count},(_,i)=>{
    const pile=piles[i%piles.length],a=rand()*Math.PI*2,r=Math.sqrt(rand())*63;
    const x=clamp(pile.x+Math.cos(a)*r,10,W-10),y=clamp(pile.y+Math.sin(a)*r,10,H-10);
    return {id:i,x,y,kind:i%3,angle:rand()*.9-.45};
  }).sort((a,b)=>a.y-b.y);
}
function jewel(c,i,x,y,size=1,spin=0){
  const f=stones[i];
  c.save();c.translate(x,y);c.scale(size,size);c.rotate(spin);
  oval(c,1,5,11,8,'#070f368c');
  if(i===2){
    oval(c,0,3,11,10,'#ab580d','#6a320b',1.4);
    oval(c,0,0,11,10,grad(c,-10,20,f.shine,f.base,f.shade),'#ffdc62',1);
    oval(c,0,0,8,7,null,'#d77712',1.5);star(c,-1,0,6,'#fff7a7');
    oval(c,-5,-7,3,1,'#fffbd4',null,1,-.45);
  }else{
    const a=i?14:11;
    path(c,[-11,-4,-6,-10,6,-10,11,-4,8,4,0,a,-8,4],f.shade,'#152845',1.2);
    path(c,[-11,-4,-6,-10,6,-10,11,-4,0,-2],f.top);
    path(c,[-11,-4,-5,-4,0,a,-8,4],f.base);
    path(c,[-5,-4,5,-4,0,a],grad(c,-4,a+4,f.top,f.base));
    path(c,[5,-4,11,-4,8,4,0,a],f.shade);
    path(c,[-5,-4,-2,-9,2,-9,5,-4],f.shine);
    path(c,[-10,-4,-5,-4,0,a],null,'#ffffff93',1);
    star(c,-5,-6,3,'#fff');
  }
  c.restore();
}
function vault(c,x,y,i,inBag,t,open,fee){
  const f=stones[i],lift=18*open;
  c.save();c.translate(x,y);
  oval(c,1,22,47,13,'#00142d77');
  if(inBag||lift)oval(c,0,1,63,55,glow(c,0,0,60,f.base+'bc',f.base+'60',f.shade+'00'));
  box(c,-43,-22-lift,86,30,11,grad(c,-22-lift,30,f.top,f.base,f.shade),'#342142',2);
  box(c,-38,-17-lift,76,27,9,'#1a1e49','#ffe299',2);
  if(open)for(let j=0;j<4;j++)star(c,-25+j*17,-12-lift*(.6+.45*Math.sin(10*t+j)),5+3*Math.cos(t*12+j),f.shine);
  else{
    box(c,-36,-16,72,15,6,grad(c,-16,15,f.base,f.shade));
    path(c,[-31,-13,31,-13],null,'#ffffff7c',1.6);
  }
  box(c,-43,-5,86,34,6,grad(c,-7,37,f.base,f.shade,'#232347'),'#201735',2);
  box(c,-44,-6,88,6,2,grad(c,-7,7,'#fffcc6','#e59c3d'));
  for(const u of [-35,35]){
    box(c,u-3,-5,6,32,2,grad(c,-6,32,'#ffde6a','#b05c23'));
    oval(c,u,20,2,2,'#ffecba');
  }
  jewel(c,i,-16,12,.88);
  label(c,inBag?'×'+inBag:'+'+fee,11,13,16,'#fff7df','#221632');
  if(inBag){
    const y=-35+Math.cos(t*6)*3;
    path(c,[-10,y-6,0,y,10,y-6],null,f.shine,5);
  }
  c.restore();
}
function bot(c,x,y,scale,angle,t,active,full){
  c.save();c.translate(x,y);c.scale(scale,scale);
  const trim=full?'#ffac35':'#21f0f4';
  oval(c,1,15,28,14,'#030a2cab');
  oval(c,1,13,34,18,glow(c,1,13,31,trim+'75',trim+'00'));
  c.translate(0,Math.sin(t*4)*2);
  c.save();c.rotate(angle);
  box(c,14,-8,24,16,5,'#24385e','#7499b4',2);
  for(let j=0;j<3;j++)box(c,22+j*5,-8,2,16,1,'#96c2e4');
  box(c,33,-14,9,28,4,'#cf9137','#5d4228',1.6);
  box(c,38,-13,5,26,2,trim);
  if(active){
    for(let i=0;i<3;i++){
      const q=1-(t*2+i/3)%1,u=44+q*27;
      c.globalAlpha=(1-q)*.85;
      path(c,[u,-9-q*10,u-5,0,u,9+q*10],null,'#a3feff',3);
    }
  }
  c.restore();
  oval(c,0,0,27,25,grad(c,-25,50,'#ffe791','#df903e','#743523'),'#271b36',2);
  oval(c,0,-4,24,22,glow(c,-8,-10,34,'#fff9af','#ffbb4d','#ce5b20'),'#ffe593',2);
  box(c,-20,-15,40,26,13,grad(c,-15,26,'#03182c','#173758','#0b1f34'),'#b45b21',1.8);
  box(c,-15,-12,30,6,3,'#d1ffff1f');
  for(const side of [-1,1]){
    oval(c,side*8,-3,3.4,Math.sin(t*2.6)>.99?1:6,trim);
    oval(c,side*22,7,2.4,2.4,'#ffe8a7');
  }
  path(c,[-3,3,0,5,3,3],null,trim,1.4);
  for(let j=0;j<3;j++)box(c,-7+j*5,16,4,4,1,'#993f26');
  star(c,-15,-18,5,'#fffee3');
  c.restore();
}
export function createGame({level,hud,gauges,toast,sound,win}){
  const stage=stages[level-1],v=viewport(),fx=effects(),back=landscape('hoard',(c,w,h)=>{
    c.fillStyle=grad(c,0,h,'#28487b','#0c1534');c.fillRect(0,0,w,h);
  });
  const loose=scatter(stage),pulls=[],deliveries=[],bag=[0,0,0],sorted=[0,0,0],open=[0,0,0],tiers=[0,0,0];
  const player={x:W/2,y:H-20,angle:-Math.PI/2},helper={x:W/2,y:H-5,angle:0},held=new Set();
  let time=0,elapsed=0,started=false,done=false,magnet=0,fever=0,portal=0,cash=0,revenue=0;
  let target=null,wide=false,depositWait=0,helperPick=null,glint=0;
  const route=[],impact=[0,0,0],landed=[0,0,0];
  let drawing=false,lastSuction=-1,sorting=false,docked=false;
  const meter=()=>[screen({x:W/2,y:0})[0]+125,wide?22:31];
  function guideSort(){
    if(done||sorting||!carry()&&!pulls.length||held.size)return;
    // All vaults share the same baseline. Starting at the nearer extreme
    // and visiting the others in order is the shortest complete delivery.
    const vaults=[0,1,2].filter(i=>bag[i]||pulls.some(g=>g.kind===i)).map(dock);
    if(gap(vaults[0],player)>gap(vaults.at(-1),player))vaults.reverse();
    sorting=true;drawing=false;target=vaults.shift();route.length=0;
    route.push(...vaults);sound('tile');
  }
  const screen=p=>[p.x+(wide?65:28),p.y+(wide?53:68)];
  const button=i=>wide?[634,120+106*i]:[77+i*138,558];
  const capacity=()=>stage.capacity+tiers[1]*8;
  const carry=()=>bag[0]+bag[1]+bag[2];
  const stored=()=>sorted[0]+sorted[1]+sorted[2];
  const radius=()=>(61+tiers[0]*15)*(magnet?1.8:1);
  const prices=()=>[18+tiers[0]*21,24+tiers[1]*20,38+tiers[2]*38];
  const maxTiers=[5,5,3];
  function sync(){
    hud(stored()+'/'+stage.count,'$'+cash);
    gauges(stored()/stage.count,carry()/capacity());
  }
  sync();
  function start(){if(!done)started=true;}
  function use(i){
    if(done||stored()===stage.count)return false;
    if(i===0){
      if(magnet){toast('Magnet is active');return false;}
      if(!loose.length){toast('All gems picked up');return false;}
      magnet=8;sound('launch');
    }else if(i===1){
      if(!carry()){toast('Collect some treasure first');return false;}
      if(sorting){sorting=false;target=null;route.length=0;}
      portal=.7;sound('dash');
      for(let j=0;j<3;j++)deposit(j);
    }else if(i===2){
      if(fever){toast('Fever is active');return false;}
      fever=10;sound('power');
    }else return false;
    start();return true;
  }
  function buy(i){
    if(done||stored()===stage.count||i<0||i>2)return;
    if(tiers[i]>=maxTiers[i]){toast('Fully upgraded');return;}
    const cost=prices()[i];
    if(cash<cost){toast('Sort gems for $'+(cost-cash)+' more');return;}
    cash-=cost;tiers[i]++;sound('upgrade');sync();fx.emit(...button(i),'#fff095',13);
  }
  function credit(i,n,src){
    const pay=n*stones[i].value*(fever?2:1);
    sorted[i]+=n;revenue+=pay;cash+=pay;
    open[i]=.58;
    deliveries.push({kind:i,n,x:src.x,y:src.y,t:0,pay});
    sound('coin');sync();
  }
  function deposit(i){
    const n=bag[i];if(!n)return;
    bag[i]=0;credit(i,n,player);
  }
  function vacuum(dt){
    const r=radius();
    if(!sorting&&!docked&&carry()+pulls.length<capacity()){
      // A full tank should reserve its last slot for the nearest gem,
      // independent of the painter's back-to-front order.
      const available=[];
      for(const g of loose){
        const d=gap(g,player);
        if(d<=r)available.push({g,d});
      }
      available.sort((a,b)=>a.d-b.d||a.g.id-b.g.id);
      for(const {g,d} of available){
        pulls.push({...g,t:0,life:.16+d/500});
        loose.splice(loose.indexOf(g),1);
        if(time-lastSuction>.085){sound('vacuum');lastSuction=time;}
        if(carry()+pulls.length>=capacity())break;
      }
    }
    for(let j=pulls.length-1;j>=0;j--){
      const g=pulls[j];g.t+=dt;
      if(g.t>=g.life){
        bag[g.kind]++;pulls.splice(j,1);sync();glint=.19;landed[g.kind]=.21;
      }
    }
  }
  // Predict the order of entry into a circular pickup area along the
  // current leg. Reserve slots for any gems already in the suction stream.
  function sweep(){
    const slots=capacity()-carry()-pulls.length;
    if(slots<=0||!target||sorting||docked)return [];
    const dx=target.x-player.x,dy=target.y-player.y,L=Math.hypot(dx,dy)||1;
    const r=radius(),candidates=[];
    for(const g of loose){
      const u=g.x-player.x,v=g.y-player.y;
      const across=(u*dy-v*dx)/L;
      if(Math.abs(across)>r)continue;
      const along=(u*dx+v*dy)/L,half=Math.sqrt(r*r-across*across);
      if(along+half<0||along-half>L)continue;
      const stride=264/60;
      const d=along-half>0?Math.ceil((along-half)/stride)*stride:0;
      candidates.push({g,d,near:Math.hypot(across,along-Math.min(L,d))});
    }
    return candidates.sort((a,b)=>a.d-b.d||a.near-b.near||a.g.id-b.g.id).slice(0,slots).map(x=>x.g);
  }
  function autopilot(dt){
    if(!tiers[2]||!loose.length)return;
    if(!helperPick||!loose.includes(helperPick))helperPick=loose.reduce((a,b)=>gap(a,helper)<gap(b,helper)?a:b);
    const d=gap(helper,helperPick),k=Math.min(1,(94+tiers[2]*47)*dt/(d||1));
    helper.angle=Math.atan2(helperPick.y-helper.y,helperPick.x-helper.x);
    helper.x+=k*(helperPick.x-helper.x);helper.y+=k*(helperPick.y-helper.y);
    if(d<13){
      loose.splice(loose.indexOf(helperPick),1);credit(helperPick.kind,1,helper);
      helperPick=null;
    }
  }
  function move(dt){
    const axis=(a,b)=>Number(held.has(a)||held.has(b));
    const dx=axis('d','ArrowRight')-axis('a','ArrowLeft'),dy=axis('s','ArrowDown')-axis('w','ArrowUp');
    let budget=dt*264;
    while(budget>0){
      const intent=dx||dy?{x:player.x+dx*350,y:player.y+dy*350}:target;
      if(!intent)return;
      const d=gap(player,intent);
      if(d>.001){
        const step=Math.min(d,budget)/d,angle=Math.atan2(intent.y-player.y,intent.x-player.x);
        player.angle+=Math.atan2(Math.sin(angle-player.angle),Math.cos(angle-player.angle))*Math.min(1,dt*18);
        player.x=clamp(player.x+(intent.x-player.x)*step,8,W-8);
        player.y=clamp(player.y+(intent.y-player.y)*step,12,389);
      }
      if(dx||dy||d>budget)return;
      // A gem which is still in the suction stream must reach the bag
      // before the bot departs its matching chest.
      if(sorting&&pulls.some(g=>gap(dock(g.kind),intent)<1))return;
      budget-=d;target=route.shift()??null;
      if(!target&&sorting){sorting=false;docked=true;}
    }
  }
  function update(dt){
    time+=dt;fx.tick(dt);
    if(!started||done)return;
    glint=Math.max(0,glint-dt);portal=Math.max(0,portal-dt);
    for(let i=0;i<3;i++){
      open[i]=Math.max(0,open[i]-dt);landed[i]=Math.max(0,landed[i]-dt);
      impact[i]=Math.max(0,impact[i]-dt);
    }
    for(let i=deliveries.length-1;i>=0;i--){
      const d=deliveries[i];d.t+=dt;
      if(d.t>=.34&&d.t-dt<.34)impact[d.kind]=.22;
      if(d.t>=.44) {
        const [x,y]=screen(chest(d.kind));
        fx.emit(x,y-22,stones[d.kind].top,5,'+$'+d.pay);
        deliveries.splice(i,1);
      }
    }
    if(stored()===stage.count){
      if((depositWait+=dt)>.8){
        done=true;win(revenue*5+Math.round(100*Math.max(0,stage.gold-elapsed)),
          elapsed<=stage.gold?3:elapsed<=stage.gold*1.6?2:1);
      }
      return;
    }
    elapsed+=dt;move(dt);vacuum(dt);autopilot(dt);
    for(let i=0;i<3;i++)if(gap(player,chest(i))<58)deposit(i);
    magnet=magnet<=dt+1e-8?0:magnet-dt;
    fever=fever<=dt+1e-8?0:fever-dt;
  }
  function pointer(type,a,b){
    if(type==='cancel'){sorting=false;target=null;route.length=0;drawing=false;return;}
    if(type==='down')drawing=false;
    else if(!drawing)return;
    if(type==='up')drawing=false;
    const [x,y]=v.input(a,b);
    const [mx,my]=meter();
    if(type==='down'&&Math.abs(x-mx)<=66&&Math.abs(y-my)<=22){guideSort();return;}
    if(type==='down')for(let i=0;i<3;i++){
      const [cx,cy]=button(i);
      if(Math.abs(x-cx)<(wide?101:66)&&Math.abs(y-cy)<44){buy(i);return;}
    }
    const [ox,oy]=screen({x:0,y:0});
    if(wide&&x>ox+W+63||!wide&&y>oy+431)return;
    const dest={x:clamp(x-ox,8,W-8),y:clamp(y-oy,12,389)};
    if(type==='down'){start();sorting=docked=false;route.length=0;drawing=true;target=dest;return;}
    // Keep corners when a finger moves faster than the collector, coalescing tiny moves.
    if(!target)target=dest;
    else if(route.length&&(route.length>=64||gap(route.at(-2)??target,route.at(-1))<22))route[route.length-1]=dest;
    else if(gap(route.at(-1)??target,dest)>.5)route.push(dest);
  }
  return {
    resize(w,h){wide=w/h>1.3;v.fit(w,h,wide?769:430,wide?493:616);fx.clear();},
    screenPoint:(x,y)=>v.screen(x,y),use,update,pointer,
    key(k,on){
      if(!on){held.delete(k);return;}
      if(/^[123]$/.test(k))buy(+k-1);
      if(k===' '||k==='Enter')guideSort();
      if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d'].includes(k)){held.add(k);sorting=docked=false;target=null;route.length=0;drawing=false;start();}
    },
    boostState:()=>[magnet?[magnet,8]:0,0,fever?[fever,10]:0],
    state:()=>({level,elapsed,started,done,wide,goal:stage.count,gold:stage.gold,stored:stored(),capacity:capacity(),carry:carry(),
      bag:[...bag],sorted:[...sorted],remaining:loose.length,inFlight:pulls.length,magnet,fever,portal,cash,revenue,tiers:[...tiers],
      prices:prices(),range:radius(),sweep:sweep().map(g=>[g.kind,...screen(g)]),player:screen(player),sorting,sortButton:meter(),target:target&&screen(target),gems:loose.map(g=>[g.kind,...screen(g)]),
      route:route.map(screen),vaults:[0,1,2].map(i=>screen(chest(i))),buttons:[0,1,2].map(button),
      report:[stored()+' gems · $'+revenue+' earned','Sort them all in '+stage.gold+'s for three stars.']}),
    draw(c){
      back(c,v.w,v.h);v.apply(c);
      const [ox,oy]=screen({x:0,y:0}),m=ox+W/2;
      box(c,ox-18,oy-13,W+36,431,30,'#0612338c','#dab973',2);
      box(c,ox-12,oy-7,W+24,419,25,'#08153961','#4897c5',1.4);
      for(const x of [ox-14,ox+W+14])for(const y of [oy+13,oy+395])star(c,x,y,8+Math.cos(time*5),'#ffef92');
      for(let i=0;i<72;i++)star(c,ox+(i*95.3)%W,oy+(i*63.3)%H,1.35+Math.sin(i+time*2),'#8bbaf477');
      const [x,y]=screen(player),r=radius(),full=carry()>=capacity();
      if(started&&!full&&!sorting&&!docked&&loose.length){
        c.save();c.beginPath();c.roundRect(ox-11,oy-6,W+22,416,22);c.clip();
        oval(c,x,y,r,r,glow(c,x,y,r,'#31c3ff00','#27f4ff10',magnet?'#a8fffd88':'#1df8ff30'),magnet?'#a1fffa':'#3fedff85',1.6);
        for(let j=0;j<10;j++){
          const q=1-((time*1.4+j*.38)%1),a=j*2.4+q;
          path(c,[x+r*q*Math.cos(a),y+r*q*Math.sin(a),x+r*(q+.13)*Math.cos(a+.21),y+r*(q+.13)*Math.sin(a+.21)],null,'#a3fff4ae',1.7);
        }
        c.restore();
      }
      const marked=new Set(sweep());
      for(const g of loose){
        const [a,b]=screen(g),f=time*3.1+g.id*1.97;
        if(marked.has(g)){
          const tint=stones[g.kind];
          oval(c,a,b,15,15,tint.base+'55',tint.top,1.5);
        }
        jewel(c,g.kind,a,b,.96,g.angle);
        if(Math.sin(f)>.94||loose.length<5)star(c,a-5,b-7,5+3*Math.sin(f),'#fff6b5',f);
      }
      for(const g of pulls){
        const [a,b]=screen(g),t=g.t/g.life,dx=x-a,dy=y-b;
        const point=q=>[a+q*q*dx-dy*q*(1-q),b+q*q*dy+dx*q*(1-q)];
        const [u,w]=point(t),[sx,sy]=point(Math.max(0,t-.22));
        const tail=c.createLinearGradient(sx,sy,u,w);
        tail.addColorStop(0,stones[g.kind].base+'00');tail.addColorStop(1,stones[g.kind].top);
        c.save();c.lineCap='round';
        path(c,[sx,sy,...point(Math.max(0,t-.11)),u,w],null,tail,6*(1-t*.75));
        c.restore();
        jewel(c,g.kind,u,w,(1+.28*Math.sin(t*Math.PI))*(1-.76*t*t),g.angle+t*t*5);
      }
      for(let i=0;i<3;i++){
        const [u,w]=screen(chest(i)),age=.22-impact[i];
        const compression=impact[i]?Math.sin(age*30)*Math.exp(-age*12):0;
        c.save();c.translate(u,w+29);c.scale(1+.11*compression,1-.22*compression);
        vault(c,0,-29,i,bag[i],time,Math.min(1,open[i]*4),stones[i].value*(fever?2:1));
        c.restore();
      }
      if(tiers[2])bot(c,...screen(helper),.56,helper.angle,time+.4,true,false);
      if(target&&(route.length||gap(player,target)>28)){
        const line=[x,y,...screen(target),...route.flatMap(screen)],end=screen(route.at(-1)??target);
        c.save();c.lineCap='round';c.lineJoin='round';
        path(c,line,null,'#041e4380',5);c.setLineDash([3,11]);c.lineDashOffset=-time*52;
        path(c,line,null,'#b7fffa',3);c.restore();
        oval(c,...end,13,13,'#09294a80','#9efffa',2);
        star(c,...end,8+2*Math.sin(time*7),'#fcffb5',time);
      }
      if(portal)for(let i=0;i<3;i++){
        const q=(portal/.7+i*.33)%1;
        oval(c,x,y,64*q,64*q,null,'#ef8dff',2);
      }
      if(glint)oval(c,x,y,36,36,glow(c,x,y,36,'#ffffff','#b6ffff00'));
      const kick=glint?Math.sin((.19-glint)*32)*glint*.63:0;
      bot(c,x,y,.91+kick,player.angle,time,started&&!full&&!sorting&&!docked,full);
      if(carry()||pulls.length){
        c.save();c.lineWidth=4;
        const unit=2*Math.PI/capacity();
        let angle=-Math.PI/2;
        for(const [n,tint] of [[capacity(),'#061739a8'],...bag.map((n,i)=>[n,stones[i].top]),[pulls.length,'#ffffff7e']]){
          if(n){c.strokeStyle=tint;c.beginPath();c.arc(x,y,29,angle,angle+n*unit);c.stroke();}
          angle+=n*unit;
        }
        c.restore();
      }
      for(const d of deliveries){
        for(let i=0;i<Math.min(4,d.n);i++){
          const q=clamp((d.t-i*.029)/.34,0,1),[u,b]=screen(d),[a,f]=screen(chest(d.kind));
          const arc=Math.sin(q*Math.PI);
          jewel(c,d.kind,mix(u,a,q)+(22-i*15)*arc,mix(b,f-14,q)-(53+i*9)*arc,1.08-.86*q**4,q*5);
        }
      }
      const yy=wide?22:31;
      box(c,m-198,yy-20,396,40,19,'#0a183ae8','#bcddff',1.4);
      label(c,elapsed<stage.gold?'★ '+Math.ceil(stage.gold-elapsed)+'s':Math.floor(elapsed)+'s',m-153,yy,18,'#ffe783');
      for(let i=0;i<3;i++){
        const bump=Math.sin(landed[i]/.21*Math.PI);
        jewel(c,i,m-97+60*i,yy-2*bump,.76+.23*bump);label(c,bag[i],m-76+60*i,yy,17+3*bump,bump?stones[i].top:'#fff');
      }
      const canSort=carry()+pulls.length>0;
      const urge=canSort&&(full||!loose.length);
      if(canSort){
        const [cx]=meter();
        box(c,cx-64,yy-16,128,32,15,grad(c,yy-16,32,urge?'#fff0a1':'#0cb9b6',urge?'#ffb944':'#046f89'),urge?'#fff4bc':'#84ece2',1.4);
        label(c,sorting?'Sorting':((carry()+pulls.length)+'/'+capacity()+'  Sort ›'),cx,yy,17,urge?'#64350d':'#ffffff');
      }else label(c,'0/'+capacity(),m+125,yy,18,'#a6ffff');
      const tip=!started?'Draw a path to sweep up gems':null;
      if(tip){
        const ty=oy+H*.5;
        box(c,m-146,ty-18,292,36,17,'#0a253ce8','#ffe4a4',1.6);
        label(c,tip,m,ty,18,'#fff0aa');
      }
      for(let i=0;i<3;i++){
        const [a,b]=button(i),w=wide?198:131,max=tiers[i]===maxTiers[i],ready=!max&&cash>=prices()[i];
        box(c,a-w/2,b-39,w,86,14,'#041027ae');
        box(c,a-w/2,b-43,w,85,14,grad(c,b-43,85,ready?'#258f9e':'#284775',ready?'#105462':'#18295a'),ready?'#a4ffe1':'#89acd9',2);
        label(c,['Suction','Tank','Helper'][i],a,b-24,19,'#edfaff');
        label(c,[radius().toFixed(0)+' reach',capacity()+' slots',tiers[2]?'Lv '+tiers[2]:'Auto sort'][i],a,b-3,15,'#a5dbff');
        box(c,a-w/2+9,b+9,w-18,26,10,ready?'#ffdc60':'#304875');
        label(c,max?'Max':'↑  $'+prices()[i],a,b+22,17,ready?'#653500':'#e4ebff');
      }
      fx.draw(c);
    }
  };
}
