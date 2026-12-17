import {campaign,clamp,rng,viewport,box,grad,label,oval,glow,path,star,effects,landscape} from '../core/arcade.mjs';
export const items={en:['Rush','Bonus','Pass']};
export const stages=campaign((level,ch)=>({
  goal:120+(level-1)*27+ch*50,gold:29+Math.floor(level*.77),interval:1.25-.009*level,
  rare:10+ch,start:level>10?20:0
}));
const paints=['#fa533c','#03c8df','#eff5fd','#ac86ff','#ff9d1d','#77d981','#f85089'];
function car(c,x,y,{color,gold,van,speed=0,braking,sport},t){
  c.save();c.translate(x,y);
  if(van)c.scale(1.05,1.1);
  const brakes=braking||speed<70;
  box(c,-18,-27,48,75,14,'#15243455');
  box(c,-21,-30,44,75,14,'#17223788');
  for(const side of [-1,1]){
    box(c,side*20-3,17,7,18,3,'#152236');
    if(brakes)oval(c,12*side,35,16,13,glow(c,12*side,35,14,'#ff5338b0','#ff220000'));
  }
  c.translate(-1.5,-5);
  box(c,-21,-29,42,70,12,'#1b2b45');
  box(c,-19,26,38,13,4,color);
  box(c,-20,30,40,9,4,'#0c1f4366');
  for(const i of [-1,1]){
    box(c,i*20-3,-23,6,15,2,'#162033');
    box(c,i*20-3,14,6,15,2,'#162033');
    box(c,i*23-3,-9,6,5,2,color);
  }
  const base=gold?'#ffd632':color;
  box(c,-21,-34,42,68,12,grad(c,-34,68,'#fffbde',base,base,'#263954'),'#1b2b4590',2);
  box(c,-19,-31,38,60,10,base);
  box(c,-17,-21,34,45,9,grad(c,-24,48,'#112636','#4c9ac2','#13243e'),'#214662',2);
  path(c,[-15,-15,-1,-20,5,-20,-13,-7],'#c5ffff92');
  box(c,-14,-7,28,van?32:22,6,grad(c,-6,22,'#fff7db',base,base),'#112f5666');
  if(van)for(let j=0;j<3;j++)box(c,-9,5+j*5,18,2,1,'#29314933');
  for(const a of [-1,1]){
    box(c,12*a-4,-31,8,5,2,'#fffee3');
    box(c,12*a-5,26,10,4,2,brakes?'#ff5941':'#b82c34','#a51a3e');
    if(brakes)box(c,12*a-3,27,6,1.8,1,'#fff3a5');
    box(c,a*18-1,-9,2,28,1,'#ffffff7d');
  }
  box(c,-6,28,12,4,1,'#fcf6d0');
  if(sport){
    for(const i of [-1,1]){
      box(c,i*4-2,-31,4,10,1,'#fff5df');
      box(c,i*4-2,-7,4,21,1,'#fffcf1');
    }
    box(c,-19,22,38,4,1,'#192c43');
  }
  const shine=((t*.54+y/440)%1+1)%1;
  box(c,-11,-6+shine*16,22,2,1,'#ffffff61');
  if(brakes)box(c,-6,19,12,2,1,'#ff5e35');
  if(gold){star(c,17,-19,9+4*Math.cos(t*7));star(c,-20,19,6);label(c,'×3',0,5,14,'#fff8bc','#8e4713');}
  c.restore();
}
// The arm's footprint shortens as it swings up. Its shadow follows the raised tip.
function boom(c,x,y,open,shadow){
  const a=open*1.44,z=68*Math.sin(a);
  const dx=68*Math.cos(a)+(shadow?.49:-.14)*z,dy=(shadow?.46:-.76)*z;
  const length=Math.hypot(dx,dy);
  c.save();c.translate(x+(shadow?4:0),y+(shadow?10:0));c.rotate(Math.atan2(dy,dx));
  if(shadow)box(c,-3,-4,length+6,9,3,'#14233653');
  else{
    box(c,-3,-4,length+5,10,3,'#94312c');
    box(c,-3,-5,length+5,8,2,'#fff9dc');
    const u=length/6;
    for(let i=0;i<6;i++)path(c,[i*u,3,i*u+u*.41,-5,(i+1)*u,-5,i*u+u*.59,3],'#ff4333');
    box(c,0,-5,length,1.6,1,'#ffffff91');
    oval(c,0,0,5,5,'#26384c','#c7dfef',1.6);
    oval(c,0,0,2,2,'#bdddef');
  }
  c.restore();
}
function booth(c,x,y,l,auto,t){
  const open=l.open*l.open*(3-2*l.open),lit=l.open>.65;
  c.save();c.translate(x,y);
  box(c,-53,-41,40,81,8,'#1b284559');
  box(c,-62,-50,35,93,10,'#6c7889');
  box(c,-63,-53,35,93,10,'#ece9da','#fdf7d2',1.5);
  box(c,-60,-34,31,52,5,grad(c,-34,50,'#eece9a','#aa6c37'));
  box(c,-60,-27,31,34,4,grad(c,-27,34,'#133551','#42abc9','#1b4364'),'#0b354e',2);
  path(c,[-57,-6,-37,-26,-30,-26,-55,0],'#ffffff72');
  box(c,-45,-25,3,32,1,'#fff5de');
  if(auto){
    box(c,-64,-49,40,35,5,'#123050','#18475f',3);
    box(c,-65,-52,40,32,5,grad(c,-52,32,'#b9f3ff','#148ad4'),'#efeffa',2);
    for(let i=0;i<4;i++)box(c,-60+i*8,-47,6,21,1,i<auto?'#0b5085':'#54778b');
    for(let j=0;j<3;j++)box(c,-60,-43+j*7,30,1,0,'#d7ffffaa');
    box(c,-56,-11,24,12,3,'#15344d');
    box(c,-55,-10,22*clamp(1-l.delay*auto/2.12,0,1),10,2,'#65ffbf');
  }else{
    box(c,-65,-50,41,37,4,'#973e25');
    box(c,-66,-54,42,36,4,grad(c,-54,36,'#fffdb4','#ffb833','#ef5e22'),'#b24820',1.6);
    for(let j=0;j<5;j++)box(c,-64+j*8,-52,3,32,1,'#fff6b060');
    box(c,-67,-39,44,5,2,'#ffe482','#ba6525');
  }
  box(c,-57,11,24,17,5,'#153044','#657b8c',1.5);
  for(const i of [0,1]){
    const x=-50+i*10,color=i?'#88ff85':'#ff5538',on=i===+lit;
    oval(c,x,19,4,4,on?color:'#2b4551');
    if(on)oval(c,x,19,10,10,glow(c,x,19,10,color+'af',color+'00'));
  }
  if(l.pending)star(c,-45,34,6+Math.sin(9*t)*2,'#fff578');
  boom(c,-31,4,open,false);
  c.restore();
}
function verge(c,x,y){
  c.save();c.translate(x,y);
  box(c,-7,-33,21,78,6,'#1637454a');
  box(c,-11,-39,22,78,6,'#c8bfb4','#fff3d4',2);
  box(c,-8,-36,16,72,5,'#704d34');
  for(let j=-2;j<=2;j++){
    const v=j*13;
    oval(c,0,v,11,10,glow(c,-4,v-4,15,'#d6ed47','#6fb339','#186c47'));
    for(let k=0;k<3;k++)oval(c,Math.sin(j+k*4)*6,v+Math.cos(k)*6,2.6,2.6,k?'#fffad9':'#ff7f76');
  }
  c.restore();
}
export function createGame({level,hud,gauges,sound,toast,win}){
  const config=stages[level-1],v=viewport(),fx=effects(),random=rng(level*938),lanes=[],leaving=[],receipts=[];
  const back=landscape('sunbay',(c,w,h)=>{c.fillStyle='#9fd95d';c.fillRect(0,0,w,h);});
  let started=false,elapsed=0,earned=0,cash=config.start,price=0,auto=0,served=0,spawn=.4,time=0,rush=0,bonus=0,serial=0,done=false;
  const upgrades=[0,0,0],sales=[];
  let width=1,pass=null,changes=0,lastShift=-1;
  const gestures=new Map();
  // Reserve both lane footprints until the tail of a changing vehicle has cleared.
  const mergingFrom=i=>lanes.some(l=>l.queue.some(a=>a.merge?.from===i))||leaving.some(a=>a.merge?.from===i);
  function rebalance(){
    if(lanes.length<2||width<lanes.length||time-lastShift<.66)return;
    for(const [i,lane] of lanes.entries()){
      const vehicle=lane.queue.at(-1);
      if(lane.queue.length<2||vehicle.merge||vehicle.y<366||mergingFrom(i))continue;
      for(const j of [i+1,i-1]){
        const to=lanes[j];if(!to||mergingFrom(j)||lane.queue.length-to.queue.length<2)continue;
        const ahead=to.queue.at(-1)??leaving.findLast(a=>a.lane===j);
        if(ahead&&ahead.y+99>vehicle.y)continue;
        lane.queue.pop();to.queue.push(vehicle);
        vehicle.merge={from:i,to:j,age:0};changes++;lastShift=time;
        return;
      }
    }
  }
  const income=()=>sales.reduce((sum,s)=>sum+s.amount,0)/Math.max(1,Math.min(5,elapsed));
  const rates=()=>[15+price*20,25+auto*32,48+(lanes.length-1)*63];
  const caps=[6,4,3],tiers=()=>[price,auto,lanes.length];
  const fare=()=>5+3*price;
  const gate=194,stop=246;
  const bank=()=>Math.min(.46,(v.W-width*95-48)/725);
  function project(x,y){
    const a=bank(),m=v.W/2,cs=Math.cos(a),sn=Math.sin(a);
    return [m+cs*(x-m)-sn*(y-stop),stop+sn*(x-m)+cs*(y-stop)];
  }
  const laneX=i=>v.W/2+(i-(width-1)/2)*95+6;
  const button=i=>v.W/2+(i-1)*134;
  function sync(){
    hud('$'+earned+'/'+config.goal,'$'+cash);
    gauges(earned/config.goal,cash/Math.max(...rates()));
  }
  function add(lane,y=591){
    const gold=++serial%config.rare===0;
    lane.queue.push({id:serial,y,gold,color:paints[Math.floor(random()*paints.length)],van:serial%5===0&&!gold,sport:serial%3===0&&serial%5!==0&&!gold});
  }
  function build(){
    lanes.push({queue:[],open:0,delay:.7,pending:false});
  }
  build();
  for(let i=0;i<4;i++)add(lanes[0],stop+i*85);
  sync();
  function pay(i,all=false){
    const lane=lanes[i];
    if(!lane||!lane.queue.length||(!all&&(lane.queue[0].merge||lane.queue[0].y>stop+6)))return false;
    const vehicle=lane.queue.shift(),amount=fare()*(vehicle.gold?3:1)*(bonus>0?2:1);
    // A pass credits the queue once, but each driver still reacts to the
    // car ahead. Give stopped drivers time to release the brake in sequence.
    const ahead=leaving.findLast(a=>a.lane===i);
    const wait=all&&ahead?Math.max(.09,ahead.wait+.115):.09;
    Object.assign(vehicle,{lane:i,speed:0,wait,pass:all});leaving.push(vehicle);
    if(!lane.open)sound('gate');
    lane.pending=false;lane.delay=2.12/(auto||1);
    earned+=amount;cash+=amount;served++;
    if(!all)fx.emit(...project(laneX(i)+43,gate+21),bonus?'#ffde60':'#fff759',13,'+$'+amount);
    sales.push({amount,at:elapsed});
    receipts.push({lane:i,t:all?-.12*lane.queue.length:0,double:bonus>0});
    sound(vehicle.gold?'upgrade':'coin');sound('engine');sync();
    return true;
  }
  // One early tap reserves one crossing, even while the next driver is still approaching.
  function request(i){
    const l=lanes[i];
    if(done||!l||l.pending||pay(i))return;
    l.pending=true;sound('queue');
  }
  function buy(i){
    const cost=rates()[i];if(done||tiers()[i]>=caps[i])return;
    if(cash<cost){toast('Collect $'+(cost-cash)+' more in tolls');return;}
    cash-=cost;
    if(i===0)price++;
    if(i===1){
      auto++;
      for(const lane of lanes)lane.delay=Math.min(lane.delay,2.12/auto);
    }
    if(i===2)build();
    upgrades[i]=.48;
    sound('upgrade');fx.emit(button(i),527,'#fffa9a',16);
    for(const [j] of lanes.entries())fx.emit(...project(laneX(j),gate),'#ffe84a',17);
    sync();
  }
  function use(i){
    if(done||earned>=config.goal||![0,1,2].includes(i))return false;
    if(i===0){
      if(rush){toast('Rush is already active');return false;}
      rush=10;spawn*=.5;sound('dash');
    }
    if(i===1){
      if(bonus){toast('Bonus is already active');return false;}
      bonus=10;sound('power');
      lanes.forEach((_,j)=>fx.emit(...project(laneX(j)-45,gate-73),'#ffdd73',14));
    }
    if(i===2){
      if(!lanes.some(l=>l.queue.length)){toast('Wait for traffic');return false;}
      const prev=earned,n=served;
      lanes.forEach((lane,j)=>{
        while(lane.queue.length)pay(j,true);
        fx.emit(...project(laneX(j),gate),'#7effb5',12);
      });
      pass={amount:earned-prev,cars:served-n,at:time};sound('twinkle');
    }
    started=true;return true;
  }
  function update(dt){
    time+=dt;fx.tick(dt);
    width=Math.min(lanes.length,width+dt*2.7);
    for(const i of [0,1,2])upgrades[i]=Math.max(0,upgrades[i]-dt);
    if(!started||done)return;
    elapsed+=dt;
    if(pass&&time-pass.at>1.42)pass=null;
    rebalance();
    if((spawn-=dt)<=0){
      // Choose the shortest queue with enough room to enter. Preserve a car length while braking.
      const candidates=lanes.filter((l,i)=>{
        if(mergingFrom(i)||l.queue.at(-1)?.merge)return false;
        const last=l.queue.at(-1)??leaving.findLast(a=>a.lane===i);
        return !last||last.y<=506;
      });
      const next=candidates.sort((a,b)=>a.queue.length-b.queue.length||a.delay-b.delay)[0];
      if(next){add(next);spawn=config.interval*(.85+random()*.3)/(1+.58*(lanes.length-1))/(rush?2:1);}
    }
    while(sales.length&&elapsed-sales[0].at>5)sales.shift();
    for(const r of receipts)r.t+=dt;
    while(receipts[0]?.t>.86)receipts.shift();
    lanes.forEach((l,i)=>{
      const crossing=leaving.some(a=>a.lane===i&&a.y>=gate-43);
      const lastOpen=l.open;
      l.open=clamp(l.open+dt*(crossing?6.7:-5),0,1);
      if(lastOpen>0&&!l.open)sound('gateClose');
      l.delay-=dt;
      l.queue.forEach((vehicle,j)=>{
        if(vehicle.merge&&(vehicle.merge.age+=dt)>=.58)delete vehicle.merge;
        const prev=j?l.queue[j-1]:leaving.findLast(a=>a.lane===i);
        const limit=prev?Math.max(stop,prev.y+85):stop;
        const gap=Math.max(0,vehicle.y-limit);
        const cruise=vehicle.merge?108:rush?475:321;
        const safeSpeed=Math.sqrt(2*1140*gap);
        const prevSpeed=vehicle.speed??0;
        vehicle.speed=Math.min(prevSpeed+dt*980,cruise,safeSpeed);
        vehicle.braking=prevSpeed>vehicle.speed;
        vehicle.y=Math.max(limit,vehicle.y-vehicle.speed*dt);
      });
      if(l.pending||auto&&l.delay<=0)pay(i);
    });
    for(let i=leaving.length-1;i>=0;i--){
      const a=leaving[i];
      if(a.merge&&(a.merge.age+=dt)>=.58)delete a.merge;
      if((a.wait-=dt)>0)continue;
      const ahead=leaving.findLast((b,j)=>j<i&&b.lane===a.lane);
      a.speed=Math.min(552,a.speed+dt*1220);
      a.y=Math.max(ahead?ahead.y+85:-Infinity,a.y-dt*a.speed);
      if(a.y< -130)leaving.splice(i,1);
    }
    if(bonus&&(bonus-=dt)<1e-8)bonus=0;
    if(rush&&(rush-=dt)<1e-8)rush=0;
    if(earned>=config.goal){
      done=true;
      win(earned*4+Math.max(0,Math.ceil((config.gold-elapsed)*20)),elapsed<=config.gold?3:elapsed<=config.gold*1.6?2:1);
    }
  }
  function driver(c,x,vehicle){
    const y=vehicle.y;
    if(!vehicle.merge){car(c,x,y,vehicle,time);return;}
    const {age,from,to}=vehicle.merge,t=clamp(age/.58,0,1),s=to-from;
    const k=t*t*(3-2*t);
    c.save();c.translate(x-s*95*(1-k),y);
    c.rotate(s*Math.sin(Math.PI*t)*.36);
    car(c,0,0,vehicle,time);
    if((age*6)%1<.59){
      oval(c,s*19,21,12,12,glow(c,s*19,21,12,'#fffb8c','#ff840000'));
      oval(c,s*19,21,3,4,'#ffffab');
    }
    c.restore();
  }
  return {
    use,update,resize(w,h){v.fit(w,h,Math.max(420,w/h*635),635);fx.clear();},
    boostState:()=>[rush?[rush,10]:0,bonus?[bonus,10]:0,0],
    screenPoint:(x,y)=>v.screen(x,y),
    multiTouch:true,
    pointer(type,x,y,id=0){
      if(type==='up'||type==='cancel'){gestures.delete(id);return;}
      if(done)return;
      if(type==='down')gestures.delete(id);
      if(type==='move'&&!gestures.has(id))return;
      [x,y]=v.input(x,y);
      if(y>518&&y<=629&&type==='down'){
        const i=Math.round((x-v.W/2)/134)+1;
        if(i>=0&&i<3&&Math.abs(x-button(i))<64)buy(i);return;
      }
      if(y<0||y>518)return;
      const cs=Math.cos(bank()),sn=Math.sin(bank());
      const localX=cs*(x-v.W/2)+sn*(y-stop);
      const localY=stop-sn*(x-v.W/2)+cs*(y-stop);
      // Price signs sit 45 units left of the stopping line. They and the
      // booths must select their own barrier, including while lanes expand.
      let i=lanes.findIndex((l,j)=>{
        const [u,b]=project(laneX(j)-45,gate-73);
        return width-j>.55&&Math.abs(x-u)<=30&&Math.abs(y-b)<=19;
      });
      if(i<0){
        if(localY<gate-60||localY>600)return;
        i=lanes.findIndex((l,j)=>{
          const q=localX+v.W/2-laneX(j);
          return width-j>.55&&q>=(localY<gate+38?-68:-47.5)&&q<(localY<gate+38?27:47.5);
        });
      }
      if(i<0)return;
      started=true;
      const swept=gestures.get(id)??new Set();
      gestures.set(id,swept);
      // Sweep across the plaza to release one car at each distinct booth.
      const last=[...swept].at(-1);
      if(last!==undefined&&Math.abs(last-i)>1&&!swept.has(1)){request(1);swept.add(1);}
      if(!swept.has(i)){request(i);swept.add(i);}
    },
    key(k,on){
      if(!on)return;
      if(k===' '){started=true;lanes.forEach((l,i)=>request(i));}
      if(['1','2','3'].includes(k))buy(+k-1);
    },
    state:()=>({started,served,changes,elapsed,earned,cash,goal:config.goal,gold:config.gold,fare:fare(),tiers:tiers(),prices:rates(),rush,bonus,pass,
      income:income(),departing:leaving,lanes:lanes.map(({queue,delay,open,pending},i)=>({pending,x:project(laneX(i),stop)[0],target:project(laneX(i),stop),booth:project(laneX(i)-45,gate),priceTarget:project(laneX(i)-45,gate-73),delay,open,queue})),buttons:[0,1,2].map(i=>[button(i),575]),
      report:[served+(served===1?' car · ':' cars · ')+Math.ceil(elapsed)+'s','Earn $'+config.goal+' within '+config.gold+'s for three stars.']}),
    draw(c){
      back(c,v.w,v.h);v.apply(c);
      const m=v.W/2,w=width*95+44;
      c.save();c.translate(m,stop);c.rotate(bank());c.translate(-m,-stop);
      box(c,m-w/2-15,-250,w+30,1120,0,'#233a4144');
      box(c,m-w/2-9,-250,w+18,1120,0,'#f2ddb5','#8b7560',3);
      const asphalt=c.createLinearGradient(m-w/2,0,m+w/2,0);
      for(const [t,color] of [[0,'#455264'],[.24,'#697787'],[.69,'#576374'],[1,'#454f61']])asphalt.addColorStop(t,color);
      box(c,m-w/2,-250,w,1120,0,asphalt);
      for(const side of [-1,1]){
        const x=m+side*(w/2-7);
        box(c,x-2,-250,4,1120,0,'#f7dd75');
        for(let j=-7;j<28;j++)box(c,x+side*11-3,j*32,6,15,1,'#f37e51');
        for(const y of [67,382])verge(c,x+side*32,y);
        for(const y of [261,279,297]){
          oval(c,x+side*10+3,y+6,5,8,'#292f495c');
          box(c,x+side*10-3,y-4,6,12,2,'#f49227','#9e5223',1);
          box(c,x+side*10-3,y-1,6,4,1,'#fffdec');
        }
      }
      lanes.forEach((l,i)=>{
        const x=laneX(i);
        c.save();c.globalAlpha=clamp(width-i,0,1);
        box(c,x-31,gate+13,64,4,1,'#fffcda');
        for(const d of [-13,12])box(c,x+d-5,-300,10,1250,0,'#35465f4f');
        if(i>0)for(let j=-8;j<28;j++)box(c,x-50,j*37,4,21,1,'#eceee3');
        if(rush){
          for(const side of [-1,1]){
            const rx=x+side*31;
            box(c,rx-2,-130,4,820,1,'#4bddff4d');
            for(let k=0;k<10;k++){
              const y=k*84-((time*197)%84)-92;
              box(c,rx-1.6,y,3.2,32,1.6,grad(c,y,32,'#c9ffff','#52e9ff00'));
            }
          }
          for(let j=0;j<3;j++){
            const y=126+j*22-time*52%22;
            path(c,[x-13,y+6,x,y-4,x+13,y+6],null,'#a4fbff',4);
          }
        }else for(const y of [104,360])path(c,[x-15,y+6,x,y-7,x+15,y+6],null,'#ffffff82',6);
        boom(c,x-31,gate+4,l.open*l.open*(3-2*l.open),true);
        // Embedded road studs turn green as each gate rises.
        for(let j=0;j<5;j++)for(const side of [-1,1]){
          const y=226+j*17,u=x+side*31;
          const green=l.open>.46||l.pending;
          oval(c,u,y,2.1,3.5,green?'#69ffad':'#ffe59f');
          if(green)oval(c,u,y,8,10,glow(c,u,y,8,'#95ffbb94','#67ffad00'));
        }
        c.restore();
      });
      // Merging cars cross the lane paint and cast shadows onto both lanes.
      for(const [i,l] of lanes.entries())for(const a of l.queue)driver(c,laneX(i),a);
      for(const vehicle of leaving){
        const x=laneX(vehicle.lane),y=vehicle.y;
        if(vehicle.pass){
          box(c,x-25,y,50,75,15,grad(c,y,75,'#44ffcda7','#44ffcd00'));
          box(c,x-26,y-44,52,90,14,null,'#88ffbe',2);
        }
        if(vehicle.speed>290){
          for(const side of [-1,1]){
            const u=x+side*15;
            box(c,u-2,y+38,4,46,2,grad(c,y+37,46,'#ebffff77','#ebffff00'));
          }
        }
        driver(c,x,vehicle);
        if(vehicle.pass){
          oval(c,x+18,y-25,10,10,'#027860','#b7ffda',2);
          path(c,[x+13,y-25,x+17,y-21,x+24,y-30],null,'#edfff4',3);
        }
      }
      lanes.forEach((l,i)=>{
        const x=laneX(i);
        c.save();c.globalAlpha=clamp(width-i,0,1);
        booth(c,x,gate,l,auto,time);
        if(auto){
          const y=gate-24;
          const pulse=.5+.5*Math.sin(time*11);
          box(c,x-28,y,56,4,2,'#35f4ffe0');
          if(l.queue.length&&l.queue[0].y<stop+80){
            path(c,[x-28,y,x+28,y,x+21,stop-18,x-21,stop-18],grad(c,y,stop-y,'#2ddaff12','#2df5ff6e'));
            box(c,x-22,stop-37+pulse*20,44,2,1,'#9afaff');
          }
        }
        c.restore();
        if(!auto&&l.queue[0]?.y<=stop+6){
          const y=gate+113+Math.sin(time*5)*4;
          path(c,[x-13,y,x,y-11,x+13,y],null,'#fff371',6);
        }
      });
      c.restore();
      lanes.forEach((l,i)=>{
        const [x,y]=project(laneX(i)-45,gate-73);
        c.save();c.globalAlpha=clamp(width-i,0,1);
        const priceTag=fare()*(bonus?2:1)*(l.queue[0]?.gold?3:1);
        box(c,x-28,y-5,56,22,5,'#24314380');
        box(c,x-28,y-13,56,26,6,l.pending?'#00765f':bonus?'#8a4812':'#03434a',bonus?'#ffce41':'#fff7d4',2);
        label(c,l.pending?'Next':'$'+priceTag,x,y,17,'#fff390');
        if(bonus)star(c,x+24,y-10,7+2*Math.sin(time*8),'#fffaca',time);
        if(l.pending){
          const [u,b]=project(laneX(i),stop);
          oval(c,u,b,30,30,null,'#9cffb99c',2);
          star(c,u,b-28,6,'#fffec0');
        }
        c.restore();
      });
      // The plaza ledger stays out of the path of approaching drivers.
      if(lanes.length>1&&!rush&&!bonus&&!pass&&changes<3){
        const u=v.W-90;
        box(c,u-78,15,154,32,16,'#12374ce0','#fffad3',1.4);
        label(c,'‹  Swipe gates  ›',u,31,17,'#fff6b0');
      }
      const ledger=Math.max(m-330,84);
      const left=config.gold-elapsed;
      box(c,ledger-74,13,148,68,15,'#0c374f66');
      box(c,ledger-74,9,148,68,15,'#083b54ed','#c4fff3',2);
      label(c,left>0?'★  '+Math.ceil(left)+'s for gold':'Shift  '+Math.floor(elapsed)+'s',ledger,27,17,'#ffe484');
      box(c,ledger-60,40,120,4,2,'#739497');
      box(c,ledger-60,40,120*clamp(left/config.gold,0,1),4,2,'#ffcc48');
      label(c,'$'+income().toFixed(1)+' / sec',ledger,59,18,'#b0ffe9');
      if(!started){
        const x=m+119+4*Math.cos(time*5);
        path(c,[x-77,246,x-58,232,x-58,260],'#fff3b6');
        box(c,x-62,216,124,60,16,'#063b52ee','#fff3b6',2);
        label(c,'Tap the car',x,236,19);
        label(c,'to collect',x,257,17,'#fff5b3');
      }
      ['Fare','Auto','Lane'].forEach((title,i)=>{
        const x=button(i),tier=tiers()[i],cost=rates()[i],max=tier===caps[i],on=!max&&cash>=cost;
        c.save();c.translate(0,-8*Math.sin(Math.PI*upgrades[i]/.48));
        box(c,x-63,533,126,94,16,'#05294088');
        box(c,x-63,527,126,94,16,grad(c,527,94,on?'#fcffda':'#fafffb',on?'#ccf392':'#bce7fa'),on?'#ffeb72':'#fff',2.5);
        label(c,i===1&&auto?'Speed':title,x,545,21,'#143c55');
        const rate=bonus?2:1;
        label(c,[max?'$'+fare()*rate+' / car':'$'+fare()*rate+' → $'+(fare()+3)*rate,auto?(2.12/auto).toFixed(1)+'s'+(max?'':' → '+(2.12/(auto+1)).toFixed(1)+'s'):'Auto gate',lanes.length+' / 3'][i],x,565,16,'#215474');
        box(c,x-55,580,110,34,11,on?'#a36212':'#123f63');
        box(c,x-55,578,110,33,11,on?grad(c,578,33,'#ffe867','#ffad29'):'#27587d');
        if(!max&&!on)box(c,x-49,605,98*cash/cost,3,1,'#67e6ce');
        label(c,max?'Max':'↑  $'+cost,x,594,19,on?'#713809':'#fff');
        if(on)star(c,x+52,536,6+3*Math.sin(time*4),'#fffadd');
        c.restore();
      });
      for(const r of receipts)for(let i=0;i<3;i++){
        const q=(r.t-.074*i)/.67;if(q<=0||q>=1)continue;
        const [px,py]=project(laneX(r.lane),gate+22);
        const x=px+(ledger-px)*q+Math.sin(q*Math.PI)*(59+8*i),y=py+(59-py)*q-78*Math.sin(q*Math.PI);
        const width=2+Math.abs(Math.cos(9*q))*7;
        if(r.double)oval(c,x+7,y+4,width,10,'#ff921b','#fff6ab',2);
        oval(c,x,y,width,10,'#ffb01b','#fff6ab',2);star(c,x-2,y-4,5);
      }
      fx.draw(c);
      // Keep the receipt and both timers readable when all three boosters overlap.
      const cx=v.W-ledger;
      let cy=24;
      for(const [seconds,title,hue] of [[rush,'Rush','#97f9ff'],[bonus,'Bonus ×2','#ffe776']]){
        if(!seconds)continue;
        box(c,cx-74,cy-14,148,32,11,'#072d4cf2',hue,1.5);
        label(c,title,cx-22,cy,16,hue);
        label(c,Math.ceil(seconds)+'s',cx+50,cy,16);
        box(c,cx-62,cy+10,124*seconds/10,3,1.5,hue);
        cy+=38;
      }
      if(pass){
        c.save();c.globalAlpha=Math.min(1,(1.42-time+pass.at)*3);
        box(c,cx-74,cy-13,148,30,12,'#004f48f2','#96ffbd',1.5);
        label(c,'Pass ×'+pass.cars+'   +$'+pass.amount,cx,cy+2,16,'#b1ffcd');
        c.restore();
      }
    }
  };
}
