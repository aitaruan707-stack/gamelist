import {campaign,rng,viewport,box,grad,glow,label,oval,path,pill,effects,clamp,tau,dist} from '../core/arcade.mjs';
import {drawBoat,rig,blend,smooth,surface,windTime} from '../core/fishing-rig.mjs';
import {paintFish,mouthOffset} from '../core/reef-fish.mjs';
import {createBay} from '../core/bay-scenery.mjs';

export const items={en:['Lure','Net','Rush']};
export const stages=campaign((level,ch)=>({
  target:110+9*(level-1)+45*ch,
  budget:4+Math.floor((level-1)/4),
  speed:36+level*.72,
  rare:.12+ch*.013,
  seed:853*level
}));
const {sin,cos,abs,sign,hypot,PI}=Math;
const limit01=x=>clamp(x,0,1);
const angleDiff=(from,to)=>Math.atan2(sin(to-from),cos(to-from));
const metres=y=>(Math.max(0,y-surface)*.03).toFixed(1)+' m';
const landTime=.52;
function waterBurst(c,p){
  const u=p.age/.66,dir=p.dir||1;
  c.save();c.translate(p.x,surface+1);c.scale(dir*p.size,p.size);
  c.globalAlpha=(1-u)**1.3;
  for(let j=0;j<2;j++){
    const k=1-(1-u)**2;
    oval(c,0,1,10+k*(38+19*j),2+k*(5+j*3),null,'#ecffff',1.7-j*.6);
  }
  const h=Math.max(0,1-u*2.2)*sin(Math.min(1,u*7)*PI/2);
  if(h>0)for(const side of [-1,1]){
    c.save();c.scale(side,1);
    c.beginPath();c.moveTo(1,2);
    c.quadraticCurveTo(9,-22*h,22,-(side>0?31:21)*h);
    c.quadraticCurveTo(17,-6*h,32,0);c.lineTo(5,2);
    c.fillStyle=grad(c,-28*h,31*h,'#fff','#b6ffff','#36d3fc88');c.fill();c.restore();
  }
  for(let i=0;i<17;i++){
    const x=(i%2?1:-1)*(4+u*(27+(i*37)%48)),y=-u*(90+(i*31)%125)+u*u*259;
    if(y>3)continue;
    oval(c,x,y,1.35,2.7,i%3?'#e6ffff':'#8afcff',null,1,sign(x)*(.6-u*1.7));
  }
  c.restore();
}
// Eye and barb pivot around the eyelet. The mouth target below uses this
// same transform, including sideways drag through the water.
function barb(x,y,a){
  return {x:x+8*cos(a)-12*sin(a),y:y+8*sin(a)+12*cos(a)};
}
function tackle(c,x,y,a){
  c.save();c.translate(x,y);c.rotate(a);
  c.beginPath();c.moveTo(0,0);c.lineTo(0,12);
  c.bezierCurveTo(0,22,12,21,10,10);c.lineTo(7,13);
  c.strokeStyle='#183049';c.lineWidth=4.35;c.stroke();
  c.strokeStyle='#ffdc85';c.lineWidth=2.35;c.stroke();
  oval(c,0,-1,3.1,3.1,'#193045','#efefff',1);
  oval(c,0,4,4.25,6.55,grad(c,-2,13,'#ffbb76','#fa3c1e','#c5142a'),'#5e202c',1.1);
  oval(c,-.9,1.5,1.55,2,'#fff9d4');
  c.restore();
}
export function createGame({level,hud,gauges,sound,toast,win}){
  const config=stages[level-1],v=viewport(),fx=effects(),random=rng(config.seed),bay=createBay();
  const fish=[],basket=[],wake=[],haul=[],splashes=[],ranks=[0,0,0],names=['Line','Hook','Bait'],held=new Set();
  let earned=0,cash=0,casts=0,phase='dock',stage='ready',time=0,clock=0,done=false,lure=0,net=false,rush=false;
  let hx=0,hy=surface,vx=0,vy=0,aim=0,sale=0,receipt=0,caught=0,rare=0;
  let face=1,yaw=1,hauling=false,winch=0,tension=0,tug=0,spool=PI*.7,trailAt=0;
  let reward=null,netAt=-1,swing=0,torque=0,slack=0,bow=0,castData=null,landing=null,early=false;
  const winding=()=>hauling||held.has(' ')||held.has('s');
  // Feather the spool to keep the bait in front of a shoal. A separate
  // reel finger can lift the hook while the steering finger stays down.
  let steering=null,reelFinger=null,braked=false,brake=0,hoverDepth=0;
  const feathering=()=>stage==='sink'&&(braked||held.has('w'));
  const catchTotal=()=>basket.reduce((sum,f)=>sum+f.price,0)*(rush?2:1);
  const mid=()=>v.W/2,span=()=>Math.min(v.W/2-17,660),rod=()=>mid()+face*91;
  const clampAim=x=>clamp(x,mid()-span(),mid()+span());
  const limit=()=>3+ranks[1]+(net?3:0),depth=()=>surface+200+ranks[0]*69;
  const upgrade=i=>[mid()+(i-1)*Math.min(126,v.W*.313),605];
  const reel=()=>[v.W-56,30];
  const price=i=>[17,23,21][i]+ranks[i]*24;
  const value=f=>Math.round((7+f.row*4)*(f.rare?2.4:1)*(1+.24*ranks[2]));
  const sync=()=>{hud('$'+earned+'/'+config.target,basket.length+'/'+limit()+' fish');gauges(Math.min(1,earned/config.target),basket.length/limit());};
  sync();
  const pose=()=>rig({m:mid(),time,stage,clock,face,yaw,spool,tension,tug,winch,hx,hy});
  const setStage=s=>{stage=s;clock=0;};
  const wet=()=>stage==='sink'||stage==='hauling';
  const splash=(x,size)=>splashes.push({x,size,age:0,dir:face});
  function spawn(row,j,n){
    const dir=random()>.5?1:-1,speed=config.speed+random()*32;
    const y0=196+row*89+random()*37;
    const x=j==null?mid()-dir*(span()+33):mid()+span()*((j+.5)/n*2-1);
    const phase=random()*tau;
    return {row,x,y:y0,y0,vx:dir*speed,speed,dir,side:dir,phase,beat:phase,
      angle:dir===1?0:PI,effort:.59,bite:0,hunting:false,rare:(j===Math.floor(n/2)&&row===2)||random()<config.rare};
  }
  function buy(i){
    if(ranks[i]>=3){toast('Fully upgraded');return;}
    if(cash<price(i)){toast('Sell $'+(price(i)-cash)+' more fish');return;}
    cash-=price(i);ranks[i]++;sound('upgrade');
    fx.emit(...upgrade(i),'#ffeb83',18,['+2.1 m','+1 fish','+24% value'][i]);sync();
  }
  function cast(x){
    if(phase!=='dock'||done)return;
    brake=0;hoverDepth=0;braked=false;
    aim=clampAim(x);
    const side=sign(aim-mid())||face;
    const reach=Math.max(90,abs(aim-mid()));
    castData={start:{x:hx,y:hy},turning:face!==side,side,x:mid()+side*reach,flight:.285+Math.min(.33,(reach-90)*.0014)};
    reward=null;phase='drop';setStage('windup');casts++;receipt=0;winch=0;early=false;
  }
  function retrieve(){
    if(stage==='cast'||stage==='windup'){early=true;return;}
    if(stage!=='sink')return;
    braked=false;
    phase='rise';setStage('hauling');
  }
  function sell(){
    sale=catchTotal();
    for(const [i,f] of basket.entries())haul.push({...f,age:0,slot:i,face});
    if(sale){
      earned+=sale;cash+=sale;rush=false;net=false;
      sound('fishLand',Math.min(1,.32+basket.length*.14));sound('coin');
      fx.emit(mid()+face*43,surface-31,'#ffe963',12);
    }else toast('No catch! Drag toward a shoal');
    phase='dock';setStage('ready');receipt=1.36;hauling=false;
    brake=hoverDepth=0;steering=reelFinger=null;braked=false;
    winch=tension=tug=slack=bow=0;wake.length=0;landing=null;castData=null;
    basket.length=0;sync();
    if(earned>=config.target){
      done=true;win(earned*6+rare*35+Math.max(0,config.budget-casts)*90,casts<=config.budget?3:casts<=config.budget+3?2:1);
    }
  }
  function use(i){
    if(done||![0,1,2].includes(i))return false;
    if([lure,net,rush][i]){toast(items.en[i]+' is already active');return false;}
    if(i===0){
      if(stage==='land'||basket.length>=limit()){toast('Cast again to use a lure');return false;}
      lure=10;sound('twinkle');
    }else if(i===1){
      if(stage==='land'){toast('Cast again to use the net');return false;}
      net=true;netAt=time;
      if(stage==='hauling'&&hy<depth()-5&&!winding()){phase='drop';setStage('sink');}
      sound('power');sync();
    }else{rush=true;sound('upgrade');}
    return true;
  }

  function animateCast(){
    const p=castData;
    if(stage==='windup'){
      const wind=smooth((clock-.052)/.134),snap=smooth((clock-.161)/.119);
      if(p.turning){
        const turning=2*smooth(clock/.145)-1;
        face=turning>=0?p.side:-p.side;
        yaw=abs(turning);
      }
      // Give the hook its own trajectory. During the back swing it travels
      // above the skipper, following through a little later than the wrist.
      hx=blend(p.start.x,mid()+p.side*(6+52*snap),wind);
      hy=blend(p.start.y,10,smooth(clock/.146))+22*snap;
      if(clock<windTime)return;
      p.from={x:hx,y:hy};
      setStage('cast');sound('castWhip',limit01(abs(p.x-mid())/340));
    }
    const u=limit01(clock/p.flight);
    const lift=42+Math.min(13,(p.flight-.285)*40);
    hx=blend(p.from.x,p.x,u);
    hy=blend(p.from.y,surface,u)-4*lift*u*(1-u);
    slack=sin(u*PI)*11+5*u;
    if(u>=1){
      const impact=limit01((surface-p.from.y+4*lift)/p.flight/850);
      vy=194+impact*43;vx=face*clamp(abs(p.x-p.from.x)*.17,12,78);
      setStage('sink');splash(hx,.8+impact*.31);sound('splash',impact);
      if(early)retrieve();
    }
  }
  function moveHook(dt){
    const up=stage==='hauling';
    const fast=up&&winding();
    winch+=clamp((fast?1:0)-winch,-dt*5,dt*5);
    const fishLoad=basket.reduce((sum,f)=>sum+(f.rare?1.7:1+f.row*.15),0);
    const struggle=basket.reduce((sum,f)=>sum+sin(f.beat*.65)*Math.exp(-f.age*1.3),0);
    const stop=feathering();
    if(stop&&!hoverDepth)hoverDepth=clamp(hy+Math.max(0,vy)*.065,surface+32,depth()-2);
    if(!stop)hoverDepth=0;
    brake+=((stop?1:0)-brake)*(1-Math.exp(-dt*16));
    const load=clamp((up?.23:.04)+fishLoad*.103+winch*.19+abs(vx)/2100+tug*.41+brake*.29,0,1);
    tension+=(load-tension)*(1-Math.exp(-15*dt));
    const period=.56-.29*winch;
    if(up){
      const before=spool;
      spool+=tau*dt/period;
      if(Math.floor(spool/tau)!==Math.floor(before/tau))sound('reel',(.6-period)/.35);
    }
    const speed=(179+winch*149)/(1+fishLoad*.037)*(1+.071*sin(spool)-.20*tug);
    const sinkSpeed=stop?clamp((hoverDepth-hy)*9+sin(time*6)*8+tug*32,-50,136):143+8*sin(time*4.4)-3*fishLoad;
    vy+=((up?-speed:sinkSpeed)-vy)*(1-Math.exp(-dt*(up?19:stop?22:9)));
    const reelIn=up?smooth(1-(hy-surface-61)/Math.max(91,abs(hx-rod())*.47)):0;
    const pull=blend(aim,rod(),reelIn);
    const targetSpeed=clamp((pull-hx)*10.5,-390,390)+struggle*41+sin(time*3.3)*6;
    vx+=(targetSpeed-vx)*(1-Math.exp(-14*dt));
    hx=clampAim(hx+vx*dt);
    // Recover the horizontal line before lifting the catch. No snap from
    // the edge of a wide board to a fixed point over the gunwale.
    const reach=abs(hx-rod());
    if(up&&hy<surface+65&&reach>18){
      const step=Math.min(reach,dt*(220+4.8*reach)*(.93+winch*.54)*smooth(1-(hy-surface)/68));
      hx+=step*sign(rod()-hx);
    }
    const nextY=hy+vy*dt;
    const shallow=up?Math.min(hy,surface+clamp((reach-9)*.36,0,44)):surface;
    hy=clamp(nextY,shallow,depth());
    if(!up&&!stop&&hy>=depth())retrieve();
    if(up&&hy<=surface+.001&&abs(hx-rod())<13){
      landing={x:hx,y:hy,load:tension};
      if(basket.length){splash(hx,1.03+basket.length*.11);sound('fishBreach',limit01(.42+fishLoad*.16));}
      else splash(hx,.46);
      setStage('land');return;
    }
    const drag=(1-tension)*clamp((hx-mid())*.052-vx*.11+sin(time*4)*4,-38,38);
    bow+=(drag-bow)*(1-Math.exp(-12*dt));
    slack+=(2-slack)*(1-Math.exp(-7*dt));
    if(time-trailAt>.054){wake.push({x:hx,y:hy,age:0});trailAt=time;}
  }
  function liftAboard(){
    const u=limit01(clock/landTime);
    const hoist=smooth(u/.4),settle=smooth((u-.4)/.6);
    tension=landing.load*(1-smooth(u));
    bow*=.82;slack=10*settle;
    hx=blend(landing.x,mid()+face*65,hoist)+face*11*settle;
    hy=surface-81*hoist+57*settle;
    if(u>=1)sell();
  }
  function catchFish(j,f,mouth){
    const price=value(f);
    basket.push({...f,price,age:0,offset:{x:mouth.x-hx,y:mouth.y-hy},startAngle:f.angle});
    caught++;if(f.rare)rare++;
    tug=Math.min(1,tug+.72+(f.rare?.28:0));vx+=sign(f.x-hx)*(f.rare?76:42);
    const repeat=reward&&reward.age<.56;
    reward={amount:price*(rush?2:1)+(repeat?reward.amount:0),gold:f.rare||repeat&&reward.gold,
      age:0,x:clamp(hx+(hx>mid()?-1:1)*85,39,v.W-39),y:Math.max(surface+56,hy-22)};
    fx.emit(mouth.x,mouth.y,f.rare?'#ffdb34':'#deffff',4);
    sound('catch',Math.min(1,.4+.11*f.row+(f.rare?.35:0)));
    fish[j]=spawn(f.row);sync();
    if(basket.length>=limit())retrieve();
  }

  function swim(dt){
    const hook=barb(hx,hy,swing),canBite=wet()&&hy>surface+13;
    const radius=lure?196:52+5*ranks[2];
    for(let j=0;j<fish.length;j++){
      const f=fish[j],left=f.x-mid(),x=hook.x-f.x,y=hook.y-f.y,d=hypot(x,y);
      const live=canBite&&basket.length<limit();
      const hunt=live&&d<radius*(f.hunting?1.3:1);
      f.hunting=hunt;
      let targetAngle,speed=f.speed;
      if(hunt){
        // Turn and swim under the fish's own power. Aim a short distance
        // ahead of the falling lure, but put the lips on the actual barb.
        const lead=clamp((d-mouthOffset(f)-7)/490,0,.093);
        targetAngle=Math.atan2(y+vy*lead,x+vx*lead);
        speed=Math.min(lure?259:172,Math.max(28,5.7*(d-mouthOffset(f))+49));
      }else{
        if(abs(left)>span()+21&&sign(left)===f.dir)f.dir*=-1;
        let lane=f.y0+12*sin(time*1.6+f.phase)+7*f.dir;
        for(const g of fish){
          if(g===f||g.row!==f.row)continue;
          // Look ahead before two shoals meet. Pass on different levels
          // instead of occupying the same point and turning in place.
          const dx=abs(f.x-g.x+(f.vx-g.vx)*.23),dy=abs(f.y-g.y);
          if(dx>=65||dy>=37)continue;
          const avoid=sign(f.y-g.y||f.phase-g.phase);
          lane+=avoid*(37-dy)*(1-dx/65)*1.62;
        }
        targetAngle=Math.atan2(clamp((lane-f.y)*3,-96,96),f.dir*speed);
        speed*=1+.11*sin(f.phase+time*2);
      }
      const turn=angleDiff(f.angle,targetAngle),rate=hunt?(lure?17:14):6.1;
      f.angle+=clamp(turn,-rate*dt,rate*dt);
      if(abs(cos(f.angle))>.26)f.side=sign(cos(f.angle));
      const pace=speed*clamp(1-abs(turn)*.41,.15,1);
      f.vx=pace*cos(f.angle);f.x+=f.vx*dt;
      f.y=clamp(f.y+pace*sin(f.angle)*dt,surface+35,526);
      f.effort+=((hunt?1.23:.48+f.speed/365)-f.effort)*limit01(11*dt);
      f.beat+=dt*(5+pace*.055+(hunt?4:0));
      f.bite+=((hunt?limit01((70-d)/32):0)-f.bite)*limit01(18*dt);
      if(!live)continue;
      const lip=mouthOffset(f);
      const mouth={x:f.x+cos(f.angle)*lip,y:f.y+sin(f.angle)*lip};
      const bite=dist(mouth.x,mouth.y,hook.x,hook.y)<10+1.3*ranks[2]&&abs(turn)<1.16;
      const inNet=net&&dist(f.x,f.y,hx,hy+11)<31;
      if(bite||inNet)catchFish(j,f,mouth);
    }
    // Keep enough silhouette between cruising fish to follow one with
    // a finger. Hunting fish can still converge on the same bait.
    for(let i=1;i<fish.length;i++){
      const a=fish[i];
      if(a.hunting)continue;
      for(let j=i-1;j>=0;j--){
        const b=fish[j];
        if(b.hunting||abs(a.x-b.x)>49||abs(a.y-b.y)>31)continue;
        const dx=(a.x-b.x)/49,dy=(a.y-b.y)/31;
        const d=hypot(dx,dy);
        if(d>=1)continue;
        const split=Math.min(60*dt,14*(1-d));
        const shift=split*sign(dy||a.phase-b.phase);
        a.y=clamp(a.y+shift,surface+39,523);b.y=clamp(b.y-shift,surface+39,523);
      }
    }
  }

  // The mouth is the pivot of each hooked fish. The free end lags behind
  // the turn of the line. On the last lift the fish swing into the creel.
  function caughtPose(f,i,r){
    const age=f.age,hook=barb(hx,hy,swing);
    const k=smooth(age/.17),pair=Math.floor(i/2),side=i%2?1:-1;
    const fight=sin(f.beat*.82)*(.13+.54*Math.exp(-age*1.7));
    const drag=clamp(vx*.0018,-.55,.55);
    const stretch=net?smooth((time-netAt)/.17):0;
    const size=blend(1,blend(.88,.59,stretch),k);
    const u=stage==='land'?limit01((clock-.147-i*.011)/(.36-i*.011)):0;
    const rest=-PI/2-side*(.52+pair*.14);
    const swingAngle=drag+fight+(stage==='sink'?side*-.32:0);
    const base=f.startAngle+angleDiff(f.startAngle,rest);
    const inBag=base+angleDiff(base,side>0?-PI:0)+.21*fight;
    const carried=blend(base+swingAngle,inBag,stretch);
    const heldAngle=blend(f.startAngle,carried,k);
    const theta=blend(heldAngle,base+angleDiff(base,face===1?-PI:0),smooth(u));
    const s=size*(1-.41*smooth(u));
    const drop=18+pair*14+2*sin(f.beat*.37);
    const ox=hook.x+side*(i===0&&basket.length===1?0:8+pair*3);
    const oy=hook.y-pair*13;
    const bagX=hx+side*(14-pair)-sin(swing*.39)*drop+mouthOffset(f,size)*cos(inBag);
    const bagY=hy+drop+mouthOffset(f,size)*sin(inBag);
    const ax=blend(hx+f.offset.x,blend(ox,bagX,stretch),k);
    const ay=blend(hy+f.offset.y,blend(oy,bagY,stretch),k);
    const mouth={x:blend(ax,r.bin.x+face*(i%3-1)*5,smooth(u)),y:blend(ay,r.bin.y-6,u*u)-sin(u*PI)*(net?39:27)};
    return {...f,mouth,angle:theta,side:cos(theta)>.12?1:cos(theta)<-.12?-1:f.side,
      x:mouth.x-mouthOffset(f,s)*cos(theta),y:mouth.y-mouthOffset(f,s)*sin(theta),
      scale:s,bite:.58+.29*sin(f.beat),effort:1.26-.48*smooth(u),loose:u>.1};
  }
  function update(dt){
    time+=dt;clock+=dt;fx.tick(dt);if(reward&&(reward.age+=dt)>.8)reward=null;receipt=Math.max(0,receipt-dt);
    if(done)return;
    for(const [list,life] of [[haul,.36],[wake,.52],[splashes,.66]]){
      for(let i=list.length-1;i>=0;i--)if((list[i].age+=dt)>=life)list.splice(i,1);
    }
    for(const f of basket){f.age+=dt;f.beat+=dt*(18+10*Math.exp(-2*f.age));}
    if(phase!=='dock'){
      if(wet())lure=Math.max(0,lure-dt);
      if(held.has('a')||held.has('d'))aim=clampAim(aim+324*dt*(+held.has('d')-held.has('a')));
    }
    tug*=Math.exp(-8.7*dt);
    if(stage==='windup'||stage==='cast')animateCast();
    else if(wet())moveHook(dt);
    else if(stage==='land')liftAboard();
    if(stage==='ready'){
      const r=pose();
      hx=r.tip.x+face*(3+sin(time*2.4)*3);hy=surface-22+2*sin(time*2.29);
      vx=vy=0;
    }
    const target=wet()?clamp(vx*.0019,-.86,.86):stage==='cast'?face*.77:face*.14*sin(time*3.2);
    torque+=((target-swing)*139-15*torque)*dt;
    swing=clamp(swing+torque*dt,-1.1,1.1);
    if(!done)swim(dt);
  }
  function line(c,r){
    const {tip:p}=r,dx=hx-p.x,dy=hy-p.y;
    const drop=stage==='windup'?sin(PI*clock/windTime)*9:slack;
    const tensionWave=sin(time*36)*tug*3;
    c.beginPath();c.moveTo(p.x,p.y);
    c.bezierCurveTo(p.x+dx*.35+bow+tensionWave,p.y+dy*.25+drop,
      hx-dx*.32+bow*1.3-tensionWave,hy-dy*.27+drop,hx,hy);
    c.strokeStyle='#0b355786';c.lineWidth=3.1;c.stroke();
    c.strokeStyle='#f0ffff';c.lineWidth=1.47;c.stroke();
    if(!wet())return;
    if(lure){
      const a=(time*1.34)%1;
      oval(c,hx,hy,47,47,glow(c,hx,hy,46,'#ffc423a4','#fff66c00'));
      c.save();c.globalAlpha=1-a;
      oval(c,hx,hy,25+84*a,25+84*a,null,'#fff490',1.6);c.restore();
    }
    if(tug>.1){
      c.save();c.globalAlpha=tug;
      const p=barb(hx,hy,swing);oval(c,p.x,p.y,8+(1-tug)*37,6+(1-tug)*29,null,'#ceffff',2.3);c.restore();
    }
  }
  function drawNet(c){
    const open=stage==='land'?1-smooth((clock-.19)/.27):smooth((time-netAt)/.15)*smooth((hy-surface+7)/30+Number(stage==='hauling'));
    if(open<=0)return;
    c.save();c.translate(hx,hy);c.rotate(swing*.39);
    c.scale(.12+.88*open,open);c.globalAlpha=open;
    const d=45+Math.min(26,Math.max(0,basket.length-2)*4);
    c.save();
    c.beginPath();c.moveTo(-31,5);c.bezierCurveTo(-32,d+5,-15,d,0,d+3);
    c.bezierCurveTo(22,d,32,d+3,31,5);c.closePath();
    c.fillStyle='#39cee32b';c.fill();c.strokeStyle='#bafffccc';c.lineWidth=1.5;c.stroke();c.clip();
    for(let i=-5;i<=5;i++){
      for(const dir of [-1,1])path(c,[i*13,5,i*13+dir*d*.67,d+5],null,'#f0ffff85',1.1);
    }
    c.restore();
    oval(c,0,5,31,6,null,'#163650',4);
    oval(c,0,5,31,6,null,'#9ffff8',2);
    c.restore();
  }
  function draw(c){
    v.apply(c);
    c.lineCap='round';c.lineJoin='round';
    const w=v.W,m=mid(),r=pose();
    bay(c,w,time);
    c.save();c.setLineDash([4,9]);path(c,[0,depth(),w,depth()],null,'#bbf6ff91',1.35);c.restore();
    for(let y=surface+33;y<=535;y+=33)box(c,3,y,((y-surface)/33)%3===0?13:6,1.5,1,'#dbffff9c');
    for(const f of fish)paintFish(c,f,time);
    for(const p of wake){
      const k=p.age/.52;
      oval(c,p.x+7*sin(8*p.age),p.y-k*20,1.6+k*2,1.6+k*2,null,'#cff8ff83',1);
      if(winch>.12)oval(c,p.x-8,p.y+1,1.5,1.5,'#efffffaa');
    }
    box(c,2,depth()-20,54,20,9,'#062d5bb8');label(c,metres(depth()),29,depth()-10,13,'#dcffff');
    // On short casts keep airborne tackle visible in front of the two
    // corner controls. Their hit targets stay fixed throughout the cast.
    const airborne=stage==='windup'||stage==='cast';
    c.save();
    if(airborne)c.globalAlpha=1-.84*smooth((115-hx)/26)*smooth((70-hy)/16);
    box(c,8,6,88,46,14,'#072b47d5','#e0ffff',1.55);
    label(c,'$'+cash,52,21,20,'#ffdf77');label(c,'Cast '+casts+'/'+config.budget,52,39,13);
    c.globalAlpha=airborne?1-.84*smooth((116-w+hx)/26)*smooth((70-hy)/16):1;
    const labelText=phase==='dock'?'Cast':stage==='land'?'Landing':phase==='drop'?'Reel':winding()?'Fast reel':'Hold fast';
    if(phase==='dock')pill(c,...reel(),94,41,labelText,21);
    else pill(c,...reel(),94,41,labelText,18,'#bdfffe','#29b8f3','#043367');
    c.restore();
    // A line steered under the hull passes behind the boat.
    if(wet())line(c,r);
    drawBoat(c,r);
    for(const p of splashes)waterBurst(c,p);
    for(const f of haul){
      const u=f.age/.36;
      c.save();c.globalAlpha=1-u**1.5;
      paintFish(c,{...f,angle:f.face===1?PI:0,side:-f.face,x:m+f.face*(44+f.slot%3*4),y:r.y-40-8*sin(u*PI*2)*(1-u)+u*6,effort:1,beat:f.beat+u*6},time,.38);c.restore();
    }
    if(!wet())line(c,r);
    const hook=barb(hx,hy,swing);
    for(const [i,f] of basket.entries()){
      const b=caughtPose(f,i,r);
      if(!net&&!b.loose)path(c,[hook.x,hook.y,b.mouth.x,b.mouth.y],null,'#f1fffece',1.4);
      paintFish(c,b,time,b.scale);
      if(stage==='land'&&clock<.33){
        const k=clock/.33;
        for(let j=0;j<3;j++)oval(c,b.x+sin(j*23+f.phase)*15,b.y+k*k*(37+17*j),1.45,2.8,'#e0ffffd7');
      }
    }
    if(net&&(wet()||stage==='land'))drawNet(c);
    tackle(c,hx,hy,swing);

    const badgeX=clamp(hx+(hx>=m?-1:1)*93,53,w-53);
    const badgeY=Math.min(518,hy+14);
    if(wet()&&hy>surface+14){
      const u=badgeX,b=badgeY,total=catchTotal();
      const caption=metres(hy)+(total?' · $'+total:'');
      const width=total?101:61;
      box(c,u-width/2,b-11,width,22,11,'#082449dc',rush?'#ffd770':'#d3ffff',1.25);
      label(c,caption,u,b,14,total?'#ffef8f':'#d2fffc');
      if(brake>.07){
        c.save();c.globalAlpha=brake;
        for(const dir of [-1,1]){
          const x=hx+dir*23;
          path(c,[x+dir*7,hy-2,x,hy+3,x+dir*7,hy+8],null,'#ffe380',2.5);
        }
        c.restore();
      }
    }
    if(!casts||receipt>0){
      const text=rush?'Next sale ×2':!casts?'Tap to cast · Drag to steer':sale?'Sold for $'+sale:'Try another spot';
      box(c,m-111,136,222,29,15,'#052745db','#fff1b0',1.2);label(c,text,m,151,16,'#fff7bf');
    }
    box(c,0,544,w,106,0,grad(c,544,106,'#061f4ab0','#061337fa'));
    const status={windup:'Casting',cast:'Casting',sink:feathering()?'Depth held':'Hold depth ↓',hauling:'Reeling',land:'Landing'};
    label(c,phase==='dock'?'Boat upgrades  ·  $'+cash+' available':
      status[stage]+'   ·   '+basket.length+'/'+limit()+' fish   ·   $'+catchTotal()+(rush?'  ×2 included':''),m,558,16,'#fff7bd');
    for(let i=0;i<3;i++){
      const [x,y]=upgrade(i),k=Math.min(115,w*.29),ready=cash>=price(i)&&ranks[i]<3;
      box(c,x-k/2,y-31,k,66,15,grad(c,y-31,66,...(ready?['#49edaa','#12816d']:['#336496','#153359'])),ready?'#cdffb4':'#5b9fc9',1.8);
      label(c,names[i],x,y-14,18,'#fff');
      for(let j=0;j<3;j++)box(c,x-26+j*18,y-3,15,4,2,j<ranks[i]?'#ffdc55':'#092541');
      label(c,ranks[i]===3?'MAX':'↑ $'+price(i),x,y+17,16,ready?'#fff18a':'#cdedff');
    }
    if(reward&&wet()){
      // The depth tag can overtake a floating price when the reel speeds up.
      const y=reward.y-reward.age*47;
      const gap=Math.max(abs(reward.x-badgeX)-73,abs(y-badgeY)-22,0);
      c.save();c.globalAlpha=limit01((.8-reward.age)/.25)*smooth(gap/14)*smooth((y-surface-12)/13);
      label(c,'+$'+reward.amount,reward.x,y,19,reward.gold?'#ffe364':'#dcffff','#103155');
      c.restore();
    }
    fx.draw(c);
  }

  return {
    resize(w,h){
      const prev=mid(),oldSpan=span();
      v.fit(w,h,Math.max(342,w/h*650),650);
      if(!fish.length){
        const count=clamp(Math.round(span()/36),7,12);
        for(let i=0;i<4;i++)for(let j=0;j<count;j++)fish.push(spawn(i,j,count));
        aim=rod();const r=pose();hx=r.tip.x+face*3;hy=surface-22;
      }else{
        const rebase=x=>mid()+(x-prev)*Math.min(1,span()/oldSpan);
        hx=rebase(hx);aim=rebase(aim);
        if(landing)landing.x=rebase(landing.x);
        if(castData){
          castData.x=mid()+castData.side*Math.max(90,abs(rebase(castData.x)-mid()));
          castData.start.x=rebase(castData.start.x);
          if(castData.from)castData.from.x=rebase(castData.from.x);
        }
        fish.forEach(f=>f.x=mid()+(f.x-prev)*span()/oldSpan);
        wake.length=splashes.length=0;
      }
      fx.clear();
    },
    screenPoint:(x,y)=>v.screen(x,y),multiTouch:true,use,update,draw,
    boostState:()=>[lure?[lure,10]:0,net||0,rush||0],
    pointer(type,x,y,id=0){
      if(done||type==='cancel'||type==='up'){
        if(id===steering){steering=null;braked=false;}
        if(id===reelFinger){reelFinger=null;hauling=false;}
        return;
      }
      [x,y]=v.input(x,y);
      if(y>540){
        if(type==='down')for(let i=0;i<3;i++)if(abs(x-upgrade(i)[0])<Math.min(59,v.W*.153)&&y>570)buy(i);
        return;
      }
      if(type==='down'&&y<60&&abs(x-reel()[0])<54){
        if(phase==='dock')cast(rod());
        else if(reelFinger===null){reelFinger=id;retrieve();hauling=true;}
      }else if(y>60&&(steering===null||steering===id)&&id!==reelFinger){
        if(type==='down'){
          steering=id;
          if(phase==='dock'){cast(x);return;}
          braked=stage==='sink'&&y>surface;
        }
        if(phase!=='dock')aim=clampAim(x);
      }
    },
    key(k,on){
      const a=({ArrowLeft:'a',ArrowRight:'d',ArrowDown:'s',ArrowUp:'w'})[k]||k;
      if(!on){held.delete(a);return;}
      if(done||held.has(a))return;
      if(['a','d',' ','s','w'].includes(a))held.add(a);
      if(a===' '&&phase==='dock')cast(rod());
      else if(a==='s'||a==='l')retrieve();
      else if(['1','2','3'].includes(a))buy(Number(a)-1);
    },
    state(){
      const r=pose();
      return {phase,stage,clock,surface,earned,cash,casts,caught,rare,goal:config.target,budget:config.budget,
        hx,hy,vx,vy,aim,depth:depth(),capacity:limit(),cargo:basket.length,lure,rush,net,catchValue:catchTotal(),winch,
        holdingDepth:feathering(),hoverDepth,
        bend:tension,tension,tug,spool,face,haul:haul.length,tip:r.tip,hand:r.hand,knob:r.knob,bin:r.bin,
        hook:barb(hx,hy,swing),splash:splashes.length,landingX:castData?.x,
        attached:basket.map((f,i)=>caughtPose(f,i,r)),
        reel:reel(),upgrades:ranks.map((rank,i)=>({rank,cost:price(i),target:upgrade(i)})),
        fish:fish.map(f=>({...f,value:value(f)})),
        report:['$'+earned+' sold · '+casts+(casts===1?' cast':' casts'),'Earn $'+config.target+' in '+config.budget+' casts or fewer for three stars.']};
    }
  };
}
