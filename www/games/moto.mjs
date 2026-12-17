import {campaign,rng,viewport,box,grad,glow,label,oval,star,path,pill,effects,landscape,clamp,tau} from '../core/arcade.mjs';

export const items={en:['Boost','Shield','Level']};
const axle=39,radius=21,gravity=760;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const wheelSides=[-1,1];
const names=['Sunset Run','Copper Road','High Mesa','Sky Ridge','Dust Bowl'];
// Generate whole hills, leaving an approach and a flat run-out on either side.
// Track heights and all contact queries use the same eight-unit sampling grid.
export const stages=campaign((level,ch)=>{
  const seed=level*73143+913,random=rng(seed),ground=[0],flags=[],signs=[],speed=332+level*.56;
  let x=0,y=0;
  function part(distance,rise,shape=1){
    const n=Math.round(distance/8);
    for(let j=1;j<=n;j++){
      const u=j/n,smooth=.5-.5*Math.cos(u*Math.PI);
      ground.push(y+rise*((1-shape)*u+shape*smooth));
    }
    x+=n*8;y+=rise;
  }
  part(184,0);
  for(let i=0;i<6+ch;i++){
    const high=i%3===1||i>0&&random()<.45;
    const height=high?137+ch*8+random()*17:72+random()*45+ch*4;
    if(i&&i%2===0)flags.push(x);
    part(70+random()*48,0);
    if(high)signs.push(x-37);
    part(high?181:195+random()*90,-height,high?.14:.81);
    part(high?179+random()*90:216+random()*136,height,high?.46:.88);
    if(i&&random()<.48){
      const dip=24+29*random();
      part(128,dip,.85);part(126,-dip,.9);
    }
    part(139+random()*98,0);
  }
  part(240,0);
  return {name:names[ch],seed,speed,flags,signs,ground,length:x,gold:Math.ceil(x/speed*(1.25-ch*.078)+1.1)};
});
function wheel(c,x,y,spin){
  c.save();c.translate(x,y);c.rotate(spin);
  oval(c,0,0,20,20,'#201c2c','#130f24',2);
  oval(c,0,0,14.5,14.5,'#43405b','#fda74b',2);
  for(let j=0;j<18;j++){
    c.rotate(tau/18);
    if(j%2)path(c,[0,0,0,-14],null,'#b0b4c8',1.3);
    box(c,-2.6,-22,5,4,.9,'#161425');
    path(c,[-2,-20.9,2,-20.9],null,'#71647b',1.1);
  }
  oval(c,0,0,7.5,7.5,'#b0b6c9','#252131',1.4);
  oval(c,0,0,4,4,'#493956','#e4edf5',1);
  c.restore();
}
function bike(c,x,y,a,spin,lean,compression,nitro,shield,t,rider,front=spin,load=0){
  c.save();c.translate(x,y);c.rotate(a);c.lineJoin='round';c.lineCap='round';
  const ink='#2a1728',orange='#ff5918',cream='#fff6cc',metal='#d1d9e1';
  const bar=(p,k,f,b=ink)=>{path(c,p,null,b,k+3);path(c,p,null,f,k);};
  if(shield)oval(c,0,-26,83,83,glow(c,0,-26,87,'#8efffa00','#86eaff16','#a5fffc5e'),'#c9feff',2);
  if(nitro){
    const f=-100-14*Math.sin(t*74);
    path(c,[-51,-33,f,-40,-78,-28,f-7,-27,-50,-22],'#3bddff');
    path(c,[-51,-31,f+12,-36,-63,-27,f+22,-24,-51,-24],'#fff6bc');
  }
  wheel(c,-axle,0,spin);wheel(c,axle,0,front);
  c.save();c.translate(0,compression);
  bar([-axle,-compression,3,-4,-12,-27,-axle,-compression],4,'#9397a4');
  // The rear coil closes as the suspension loads and opens as it rebounds.
  const coil=[];
  for(let i=0;i<=10;i++){
    const t=i/10;
    coil.push(-28+13*t+(i%2?2:-2),-compression-4+(compression-17)*t);
  }
  bar(coil,1.6,load>.45?'#91fff5':'#ffcc57');
  bar([axle,-compression,23,-43,18,-47],5,'#ffbb35');
  bar([axle,-compression,33,-15],4.2,'#e5edf0');
  bar([-20,-24,-7,-2,13,-3,23,-32],3,'#e34112');
  bar([-51,-27,-28,-22,-15,-9,5,-6],6,'#7a7b8d');
  bar([-52,-28,-36,-26],8,'#d3dce7');
  oval(c,-54,-28,3,5,ink);
  path(c,[-54,-36,-22,-30,9,-34,23,-40,27,-27,9,-11,-12,-15,-25,-26,-47,-29],orange,ink,2.4);
  path(c,[-45,-34,-19,-30,7,-34,-6,-26,-26,-28],'#343141',ink,1.8);
  path(c,[25,-26,49,-30,61,-23,38,-25,27,-22],orange,ink,1.8);
  path(c,[23,-42,31,-43,35,-29,27,-27],cream,ink,2);
  path(c,[5,-31,26,-35,17,-17,-5,-21],cream,'#992812',1.3);
  path(c,[7,-29,17,-31,11,-20,7,-20,12,-28,7,-27],ink);
  oval(c,3,-10,10,9,'#51495a',ink,2);oval(c,3,-10,5,5,'#b1b6c4',ink,1.6);
  for(let j=0;j<3;j++)path(c,[9+j,-12-j*3,16+j,-12-j*3],null,metal,1.4);
  bar([-46,-compression,-8,-4],1.6,'#b99266');
  if(rider){
    const hip=-13+lean*3,sy=-56+compression*.5+load*3,sx=1+lean*11;
    bar([hip,-34,5,-24,-7,-8],10,'#2d324a');
    bar([-7,-9,0,-8],6,cream);
    path(c,[hip-8,-30,hip-7,-43,sx-8,sy,sx+5,sy-4,sx+9,sy+4,hip+5,-29],grad(c,-58,29,'#ffb92b','#f94622','#c4292d'),ink,2.4);
    path(c,[hip-6,-40,sx-6,sy+2,sx-8,sy+8,hip-6,-35],cream);
    bar([sx+1,sy+4,8+lean*5,-39,21,-45],7,orange);
    bar([10+lean*4,-39,19,-44],5,'#30334a');
    oval(c,21,-45,5,4,ink);
    c.save();c.translate(sx+6,sy-10);c.rotate(.16-.12*lean);
    oval(c,0,0,15,14,grad(c,-15,27,'#ffe476','#ff5b0a','#b3221f'),ink,2.5);
    path(c,[-12,-2,4,-7,24,-8,18,-4,10,-2,-8,3],cream,ink,1.6);
    path(c,[3,-4,15,-5,14,6,6,7,1,4],grad(c,-6,13,'#46eaff','#234562','#1c1632'),ink,1.6);
    path(c,[1,7,17,4,17,11,7,14,-3,10],orange,ink,2);
    oval(c,-4,2,3,3,'#ffbf41',ink,1.4);
    path(c,[-10,-7,-3,-11,3,-11],null,'#fff6ba',2);
    c.restore();
  }
  c.restore();c.restore();
}
function marker(c,x,y,finish,passed,t){
  c.save();c.translate(x,y);
  box(c,-4,-108,8,108,2,'#412738');
  box(c,-2,-108,2,108,1,'#ffdc90');
  oval(c,0,-110,5,5,'#f7c554','#873631',2);
  if(finish){
    for(let i=0;i<6;i++)for(let j=0;j<4;j++)box(c,i*10,-104+j*10,10.1,10.1,0,(i+j)%2?'#242133':'#fffce3');
    label(c,'FINISH',31,-120,20,'#fff4bd','#5d1f25');
  }else{
    const b=3*Math.sin(t*6);
    path(c,[0,-106,54,-100+b,43,-88+b,54,-74+b,0,-79],passed?'#20c775':'#f65022','#6a2932',1.6);
    path(c,[11,-96,18,-90,29,-99],null,'#fff7c8',3);
  }
  c.restore();
}
export function createGame({level,hud,gauges,toast,sound,win}){
  const stage=stages[level-1],v=viewport(),fx=effects(),keys=new Set(),touches=new Map();
  const sky=landscape('moto',(c,w,h)=>{c.fillStyle=grad(c,0,h,'#139aca','#ffdf8b','#be492d');c.fillRect(0,0,w,h);});
  const random=rng(stage.seed),stones=Array.from({length:190},()=>[random()*7,random()*24,random()*82]);
  const grit=[],skids=[];
  let x=0,y=-radius,a=0,vx=0,vy=0,angular=0,spin=0,lean=0,compression=0;
  let time=0,elapsed=0,started=false,done=false,air=0,departure=0,rotation=0,flips=0,crashes=0;
  let checkpoint=0,flag=0,respawn=0,nitro=0,boost=0,shield=false,leveling=false;
  let camera=0,rev=0,shake=0,smoke=0,msg='',timer=0,lastMeters=-1,landings=0;
  let frontSpin=0,wheelRate=0,frontRate=0,preload=0,release=0,kicks=0,kickAge=0,skidding=false;
  let travel=0,travelRate=0,lookAhead=0;
  const ground=u=>{
    const p=clamp(u/8,0,stage.ground.length-1.001),j=Math.floor(p);
    return stage.ground[j]+(stage.ground[j+1]-stage.ground[j])*(p-j);
  };
  const slope=u=>Math.atan2(ground(u+axle)-ground(u-axle),2*axle);
  function airbornePose(angle,rate,pitch,tilt,dt){
    if(leveling)return [angle+wrap(pitch-angle)*Math.min(1,22*dt),0];
    if(tilt)rate+=clamp(tilt*8.9-rate,-32*dt,32*dt);
    else{
      rate*=Math.exp(-dt*7.5);
      if(Math.abs(rate)<1.6)rate+=clamp(wrap(pitch-angle),-.85,.85)*dt*15;
    }
    return [angle+rate*dt,rate];
  }
  const hardLanding=(error,spin)=>!leveling&&(Math.abs(error)>1.03||Math.abs(spin)>8.3&&Math.abs(error)>.60);
  function touchdown(){
    if(!air||respawn)return null;
    // Forecast the first tyre contact on the sampled trail if inputs stay
    // held. The replay uses the same 120 Hz impulse and rotation as roll().
    const dt=1/120,brake=held('brake'),throttle=held('gas');
    const tilt=Number(held('forward'))-Number(held('back'));
    let q=x,h=y,s=vx,fall=vy,phi=a,spin=angular;
    for(let j=1;j<=240;j++){
      const t=j*dt,boosting=boost>Math.ceil(j/2)/60;
      const cap=stage.speed*(boosting?1.46:1);
      s=clamp(s+(brake?-67:throttle||boosting?18:-11)*dt,0,Math.max(cap,s-177*dt));
      q+=s*dt;fall+=gravity*dt;h+=fall*dt;
      const angle=slope(q);
      [phi,spin]=airbornePose(phi,spin,angle,tilt,dt);
      if(h>=support(q,phi)){
        const error=wrap(phi-angle);
        return {x:q,y:ground(q),angle,t,error,rough:hardLanding(error,spin)};
      }
    }
    return null;
  }
  // Use the local normal of each tire to find the highest supported axle.
  function support(u,angle){
    const dx=axle*Math.cos(angle),dy=axle*Math.sin(angle);
    const axleY=q=>ground(q)-radius*Math.hypot(1,(ground(q+10)-ground(q-10))/20);
    return Math.min(axleY(u-dx)+dy,axleY(u+dx)-dy);
  }
  const controls=()=>{
    const d=Math.min(v.W*.22,110),b=v.H-53;
    return {back:[d*.6,b],forward:[d*1.71,b],brake:[v.W-d*1.71,b],gas:[v.W-d*.6,b],boost:[v.W-d*.73,b-88]};
  };
  const held=k=>keys.has(k)||[...touches.values()].includes(k);
  const flipsText=()=>flips+(flips===1?' flip':' flips');
  const fallsText=()=>crashes+(crashes===1?' fall':' falls');
  function sync(){
    const meters=Math.max(0,Math.floor(x/24));
    if(lastMeters===meters)return;
    hud(meters+' m',flipsText());gauges(clamp(x/stage.length,0,1),nitro);lastMeters=meters;
  }
  sync();
  function say(text){msg=text;timer=1.2;}
  function run(){if(!started){started=true;sound('rev',.1);}}
  function accelerate(){
    if(done||respawn||boost)return;
    if(nitro<.5){toast('Land a flip to fill your tank');return;}
    run();nitro=Math.max(0,nitro-.5);boost=2.45;sound('boost');say('Nitro!');lastMeters=-1;sync();
  }
  function use(i){
    if(done||respawn||![0,1,2].includes(i))return false;
    if(i===0){
      if(nitro>=1){toast('Tank is full');return false;}
      nitro=1;lastMeters=-1;sync();sound('power');say('Nitro ready');
    }else if(i===1){
      if(shield){toast('Shield is active');return false;}
      shield=true;sound('power');say('Landing shield');
    }else{
      if(air<.05||leveling){toast(leveling?'Already balancing':'Use Level in the air');return false;}
      leveling=true;sound('lock');say('Balancing');
    }
    return true;
  }
  function dust(n,hard=false){
    for(let i=0;i<n;i++)grit.push({x:x-axle+random()*14,y:ground(x-axle),vx:-42-random()*97,vy:-(hard?100:43)*random(),r:2+random()*8,t:0,life:.3+random()*.31});
    if(grit.length>110)grit.splice(0,grit.length-110);
  }
  function crash(){
    crashes++;respawn=.98;boost=0;shake=.34;
    sound('clash');dust(20,true);say('Back to the flag');
    fx.emit(x,y-42,'#ffe584',12);
  }
  function reset(){
    x=checkpoint;y=support(x,0);a=angular=air=rotation=spin=lean=0;
    vx=vy=compression=0;leveling=false;camera=ground(x);lastMeters=-1;sync();
    frontSpin=wheelRate=frontRate=preload=release=travel=travelRate=kickAge=0;
    skids.length=0;lookAhead=0;skidding=false;grit.length=0;fx.clear();
  }
  function roll(dt){
    const brake=held('brake'),gas=held('gas')||boost>0;
    const tilt=Number(held('forward'))-Number(held('back'));
    lean+=(tilt-lean)*dt*10;
    const road=slope(x),cap=stage.speed*(boost?1.46:1);
    const accel=brake?-457:gas?(boost?434:251):-102;
    vx=clamp(vx+(air?(brake?-67:gas?18:-11):accel+129*Math.sin(road))*dt,0,Math.max(cap,vx-177*dt));
    x+=vx*dt;
    vy+=gravity*dt;
    y+=vy*dt;
    const pitch=slope(x);
    // Freewheel up front, driven rear tire. Brake locking only marks dirt
    // while a loaded wheel is in contact with it.
    const rollRate=vx/(radius*Math.cos(pitch));
    skidding=!air&&brake&&vx>112;
    frontRate+=((air?(brake?0:frontRate*.996):rollRate)-frontRate)*Math.min(1,dt*(air?8:37));
    const powered=gas?cap/radius:wheelRate*.99;
    const rear=brake?0:air?powered:rollRate+(gas?Math.min(5,(cap-vx)*.024):0);
    wheelRate+=(rear-wheelRate)*Math.min(1,dt*(air?6:28));
    frontSpin+=dt*frontRate;spin+=dt*wheelRate;
    if(skidding){
      const px=x-axle*Math.cos(pitch);
      if(!skids.length||px-skids.at(-1).x>=4)skids.push({x:px,y:ground(px)+2});
      if(skids.length>116)skids.shift();
    }
    // Compress on the approach, then let the fork extend over the lip.
    // The passive throttle-only line keeps its original take-off.
    if(!air&&gas&&tilt>0&&road<-.15&&vx>145&&!brake){
      preload=Math.min(1,preload+dt*3.4);release=0;
    }else if(!air&&preload>0){
      if(!brake&&gas&&tilt<=0&&preload>=.35&&road<-.045)release=preload;
      preload=0;
    }
    release=Math.max(0,release-dt*2);
    const compressionTarget=air?0:preload*6+(skidding?3:0)+clamp((pitch-road)*120,0,3);
    travelRate+=((compressionTarget-travel)*350-travelRate*26)*dt;
    travel=clamp(travel+travelRate*dt,-1,8);
    if(!air){
      const target=pitch+lean*.29;
      a=target;
      const floor=support(x,a);
      // At a crest the road falls away faster than gravity can pull the tires down.
      if(vx>165&&vy< -55&&pitch-road>.013&&y<floor+1.7){
        // The fork unloads as the front tire clears the lip.
        air=dt;vy-=vx*.22;y=Math.min(y,floor-1);departure=a;rotation=0;angular=clamp((pitch-road)*12,-.55,.55);
        if(release>.13){
          vy-=release*82;vx+=release*38;
          kicks++;kickAge=.56;travelRate=-66;
          fx.emit(x-axle,y+12,'#abfff8',10);dust(9,true);sound('boost');
        }
        release=preload=0;
      }else{
        y=floor;vy+=(Math.tan(pitch)*vx-vy)*Math.min(1,dt*36);
        if(vx>20&&(smoke-=dt)<0){dust(boost?3:brake?4:1);smoke=.037;}
      }
    }else{
      air+=dt;
      [a,angular]=airbornePose(a,angular,pitch,tilt,dt);
      rotation=a-departure;
      const floor=support(x,a);
      if(y>=floor){
        const error=Math.abs(wrap(a-pitch)),impact=vy-Math.tan(pitch)*vx;
        const rough=hardLanding(error,angular);
        if(rough&&!shield){crash();return;}
        if(rough){shield=false;sound('shieldBlock');say('Shield save');}
        else if(air>.24){
          landings++;sound('land',Math.round(clamp(impact/210,1,4)));
          const count=Math.floor((Math.abs(rotation)+.76)/tau);
          if(count){
            flips+=count;nitro=Math.min(1,nitro+count*.5);sound('upgrade');lastMeters=-1;
            fx.emit(x,y-54,'#ffe458',17);say((rotation<0?'Backflip':'Front flip')+'  +50%');
          }else if(error<.25&&air>.5){say('Clean landing');vx=Math.min(cap,vx+16);}
          else if(error>.67)vx*=.84;
          dust(10,true);shake=clamp(impact/3400,0,.22);compression=clamp(impact/90,0,7);
          travelRate+=clamp(impact*.15,0,92);
        }
        a=pitch;y=support(x,a);vy=Math.tan(pitch)*vx;air=angular=rotation=0;leveling=false;
      }
    }
    if(!air&&flag<stage.flags.length&&x>=stage.flags[flag]){
      checkpoint=stage.flags[flag++];sound('gateClose');fx.emit(checkpoint,-86,'#fff4a0',10);say('Checkpoint');
    }
    if(x>=stage.length&&!air){
      x=stage.length;done=true;lastMeters=-1;sync();
      win(Math.max(150,Math.round(stage.length*.7+flips*450-180*crashes+Math.max(0,stage.gold-elapsed)*90)),!crashes&&elapsed<=stage.gold?3:crashes<=1?2:1);
    }
  }
  function update(dt){
    time+=dt;fx.tick(dt);
    kickAge=Math.max(0,kickAge-dt);
    if(done)return;
    timer=Math.max(0,timer-dt);
    for(let i=grit.length-1;i>=0;i--){
      const p=grit[i];p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
      if(p.t>p.life)grit.splice(i,1);
    }
    if(!started)return;
    elapsed+=dt;shake=Math.max(0,shake-dt);
    compression*=Math.exp(-dt*11);
    if(respawn){respawn=Math.max(0,respawn-dt);if(!respawn)reset();return;}
    boost=Math.max(0,boost-dt);
    if((rev-=dt)<=0&&(held('gas')||vx>16)){rev=.37;sound('rev',clamp(vx/stage.speed,0,1));}
    for(let left=dt;left>1e-8&&!done&&!respawn;left-=1/120)roll(Math.min(1/120,left));
    lookAhead+=(clamp((vx-140)/340,0,1)-lookAhead)*(1-Math.exp(-dt*5));
    const focus=ground(x+58+lookAhead*75)*.3+Math.min(0,y+radius)*.62;
    camera+=(focus-camera)*Math.min(1,dt*6.7);
    sync();
  }
  function scenery(c,left,right,h){
    const begin=Math.floor(left/8)-1,end=Math.ceil(right/8)+1;
    const profile=[];
    for(let i=begin;i<=end;i++)profile.push(i*8,ground(i*8));
    for(let j=Math.floor(left/163);j<=Math.ceil(right/163);j++){
      if((j+level)%3===0)continue;
      const u=j*163+22,b=ground(u)+6,k=.5+.39*Math.abs(Math.sin(j*74));
      c.save();c.translate(u,b);c.scale(k,k);
      for(let i=-1;i<=1;i+=2){
        path(c,[0,-25,17*i,-31,19*i,-48+7*i],null,'#473d31',15);
        path(c,[0,-26,17*i,-32,19*i,-48+7*i],null,'#548447',11);
      }
      box(c,-9,-73,18,76,8,'#3f763d','#46382c',2.4);
      box(c,-3,-71,6,73,3,'#6f9b47');
      box(c,3,-68,3,68,2,'#ffcb6d');
      for(let i=0;i<5;i++)path(c,[-13,-i*12,-7,-i*12-2],null,'#f9a957',1.8);
      c.restore();
    }
    for(const u of stage.signs)if(u>left-32&&u<right+32){
      c.save();c.translate(u,ground(u));
      box(c,-4,-55,8,58,2,'#56333a');c.translate(0,-59);c.rotate(-Math.PI/4);
      box(c,-17,-17,34,34,4,'#ffc440','#53202a',3);
      c.rotate(-Math.PI/12);
      path(c,[-11,0,11,0,1,-10,11,0,1,10],null,'#712f26',4);c.restore();
    }
    for(const u of stage.flags)if(u>left-80&&u<right)marker(c,u,ground(u),false,u<=checkpoint,time);
    if(stage.length<right+73)marker(c,stage.length,0,true,false,time);
    const cliff=grad(c,-94,h*.55,'#d76034','#9c392b','#642834','#391e35');
    path(c,[...profile,end*8,h+200,begin*8,h+200],cliff);
    c.save();
    for(let i=0;i<5;i++){
      const edge=[];
      for(let k=begin;k<=end;k++){
        const u=k*8,y=ground(u)+56+i*48+11*Math.sin(k*.067+i)+4*Math.cos(k*.32);
        edge.push(u,y);
      }
      path(c,edge,null,i%2?'#ed7d3d35':'#30122e49',i%2?21:12);
    }
    c.lineJoin='round';
    for(const [y,width,col] of [[19,28,'#6e2933'],[13,23,'#a34129'],[9,15,'#ed853c'],[4,7,'#ffc36f'],[2,2.6,'#fff4a4']]){
      c.save();c.translate(0,y);path(c,profile,null,col,width);c.restore();
    }
    for(let k=begin;k<=end;k++){
      const [r,t,b]=stones[(k%stones.length+stones.length)%stones.length];
      const u=k*8+t*.24,y=ground(u)+t+5;
      oval(c,u,y,r*.74+1,1.2,k%3?'#ffffff58':'#79212683',null,1,slope(u));
      if(k%3)continue;
      path(c,[u-9,y+b+29,u-2,y+b+21,u+r+3,y+b+23,u+r+8,y+b+34,u+2,y+b+38],k%2?'#4b1a3359':'#ffb35832');
      path(c,[u-9,y+b+29,u-2,y+b+21,u+r+3,y+b+23],null,'#ffd87c30',2);
    }
    // Painted ramp edges follow the exact tire profile. Gold chevrons
    // brighten in sequence as the rider loads the suspension.
    for(const u of stage.signs){
      if(u+230<left||u>right)continue;
      const start=u+40;
      for(let j=0;j<8;j++){
        const x0=start+j*21,y0=ground(x0),x1=x0+20,y1=ground(x1);
        const travel=Math.abs(x-x0)<166&&x<start+180;
        path(c,[x0,y0+4,x1,y1+4,x1,y1+24,x0,y0+24],j%2?'#482938':'#663939');
        const col=travel&&j<8*preload?'#65ffdf':'#ffca63';
        path(c,[x0+3,y0+7,x1-4,y1+14,x0+3,y0+21],null,col,3.4);
        path(c,[x0,y0+25,x1,y1+25],null,'#ffc281',2);
      }
    }
    for(const p of skids)if(p.x>left-12&&p.x<right)oval(c,p.x,p.y,6,1.6,'#301429a8',null,1,slope(p.x));
    c.restore();
  }
  function draw(c){
    v.apply(c);
    const w=v.W,h=v.H,zoom=1-lookAhead*.15,sx=Math.min(w*(.292-lookAhead*.058),387),sy=h*.607-camera;
    const bgH=h*.78,bgW=Math.max(w,bgH*3);
    // Move the skyline slowly relative to the near roadside. Mirror the far edge on extra-wide canvases.
    const offset=(x*.074+level*81)%(bgW*2);
    c.fillStyle='#923934';c.fillRect(0,0,w,h);
    for(let i=0;i<3;i++){
      const u=i*bgW-offset;if(u>w||u+bgW<0)continue;
      c.save();c.translate(u+(i%2?bgW:0),0);c.scale(i%2?-1:1,1);sky(c,bgW+1.2,bgH);c.restore();
    }
    const left=x-sx/zoom,right=x+(w-sx)/zoom;
    c.save();c.translate(sx,sy+18*shake*Math.sin(time*105));c.scale(zoom,zoom);c.translate(-x,0);
    scenery(c,left,right,h);
    const land=touchdown();
    if(land&&air>.1){
      c.save();c.translate(land.x,land.y);c.rotate(land.angle);
      c.globalAlpha=clamp(land.t*4,.08,.92);
      const tint=land.rough?'#ff5d51':Math.abs(land.error)<.58?'#74ffda':'#ffb048';
      for(const side of [-1,1]){
        const u=side*(axle+4+3*Math.cos(20*time));
        path(c,[u,-10,u,0,u-side*18,0],null,'#39162e',6);
        path(c,[u,-10,u,0,u-side*18,0],null,tint,3.3);
      }
      c.restore();
    }
    const gap=Math.max(0,ground(x)-radius-y);
    oval(c,x,ground(x)+4,Math.max(14,61-gap*.16),6,'#4b1b3159',null,1,slope(x));
    c.save();
    for(const p of grit){
      c.globalAlpha=(1-p.t/p.life)*.84;
      const r=p.r*(.65+2*p.t);
      oval(c,p.x,p.y,r,r*.78,p.r<4?'#b4442a':'#ffc675');
    }
    c.restore();
    if(respawn){
      const k=1-respawn,b=Math.sin(k*Math.PI);
      bike(c,x+k*68,y-73*b,a+k*4,spin+k*23,0,0,false,false,time,false);
      c.save();c.translate(x+k*119,y-137*b);c.rotate(k*11);
      path(c,[0,0,-12,22,4,42,10,57],null,'#282239',10);
      path(c,[-11,22,-5,4,18,14],null,'#f54e1b',10);
      oval(c,0,-8,14,14,'#ff8522','#381e2b',2);
      box(c,1,-13,15,8,4,'#205472','#fff8d0',2);c.restore();
    }else{
      if(kickAge){
        c.save();c.globalAlpha=kickAge/.56;
        for(let i=0;i<4;i++){
          const dx=x-53-i*11;
          path(c,[dx,y+7-i*12,dx-58,y+30-i*12],null,'#92ffff',3);
        }
        c.restore();
      }
      bike(c,x,y,a,spin,lean,clamp(compression+travel,-1,9),boost,shield||leveling,time,true,frontSpin,preload);
    }
    fx.draw(c);c.restore();
    const m=w/2;
    box(c,m-184,13,368,58,17,'#301b33db','#ffe6a6',1.6);
    label(c,Math.round(vx*3.6/24)+' km/h',m-115,34,20,'#ffffd3');
    label(c,elapsed.toFixed(1)+' / '+stage.gold+'s',m,34,20,elapsed>stage.gold?'#ffaba9':'#ffe07a');
    label(c,fallsText(),m+121,34,19);
    box(c,m-161,54,322,6,3,'#230f24');box(c,m-161,54,322*clamp(x/stage.length,0,1),6,3,'#ffbc39');
    for(const u of stage.flags)oval(c,m-161+322*u/stage.length,57,4,4,u<=checkpoint?'#88f7c0':'#fffce6');
    if(!started||timer>0){
      const line=!started?'Hold Gas · Lean in the air':msg;
      box(c,m-148,83,296,38,18,'#52203dda','#ffc264',1.5);
      label(c,line,m,103,21,'#ffeaae');
    }else if(air>.26){
      const off=land?.error??wrap(a-slope(x)),x0=m,y0=98;
      box(c,x0-48,y0-14,96,28,12,'#2a1338aa');
      path(c,[x0-37,y0,x0+37,y0],null,'#fffad27f',2);
      c.save();c.translate(x0,y0);c.rotate(off);
      path(c,[-21,0,21,0],null,land?.rough?'#ff5d51':Math.abs(off)<.58?'#70ffc6':'#ffb048',5);c.restore();
    }
    const buttons=controls(),bw=Math.min(110,w*.214);
    for(const [i,name] of Object.entries({back:'Back',forward:'Fwd',brake:'Brake',gas:'Gas',boost:boost?'Go!':'Nitro'})){
      const [u,b]=buttons[i],down=held(i)||i==='boost'&&boost;
      const gas=i==='gas',brake=i==='brake',power=i==='boost';
      const palette=gas?['#ffde51','#fa641a','#6b220c']:brake?['#ff9f91','#d22a36','#571d2b']:power&&nitro>=.5?['#a0ffff','#21cdee','#102746']:['#746987','#372744','#fff8ce'];
      if(i==='forward'&&!air&&vx>145&&slope(x)<-.15){
        box(c,u-bw*.45,b-49,bw*.9,8,4,'#28172e');
        box(c,u-bw*.45,b-49,bw*.9*preload,8,4,preload>.54?'#67ffe0':'#ffc349');
        if(preload>.54)palette.splice(0,3,'#a0ffff','#21cdee','#102746');
      }
      if(gas&&!started)oval(c,u,b,74,62,glow(c,u,b,70,'#ffcb4a7b','#ffe54b00'));
      pill(c,u,b+(down?5:0),bw,power?51:68,name,power?18:22,...palette);
      if(power){
        box(c,u-32,b+13,64,6,3,'#182647');
        box(c,u-32,b+13,64*nitro,6,3,'#59f5ff');
        box(c,u-1,b+13,2,6,1,'#ffe7a0');
      }
    }
  }
  function hitTest(u,b){
    for(const [k,[i,j]] of Object.entries(controls()))
      if(Math.abs(i-u)<Math.min(59,v.W*.116)&&Math.abs(j-b)<42)return k;
    return '';
  }
  return {
    multiTouch:true,
    resize(w,h){const s=Math.min(w/461,h/555);v.fit(w,h,w/s,h/s);},
    screenPoint:(u,b)=>v.screen(u,b),update,draw,use,
    boostState:()=>[nitro>=1||boost>0||0,shield||0,leveling||0],
    pointer(type,u,b,id=0){
      if(type==='up'||type==='cancel'||done){touches.delete(id);return;}
      if(type==='move'&&!touches.has(id))return;
      const action=hitTest(...v.input(u,b)),old=touches.get(id);
      touches.set(id,action);
      if(action==='gas')run();
      if(action==='boost'&&old!==action)accelerate();
    },
    key(k,on){
      const key=({ArrowUp:'gas',' ':'gas',w:'gas',ArrowDown:'brake',s:'brake',ArrowLeft:'back',a:'back',ArrowRight:'forward',d:'forward',b:'boost',Shift:'boost'})[k];
      if(!key||done)return;
      if(!on){keys.delete(key);return;}
      if(keys.has(key))return;
      keys.add(key);
      if(key==='gas')run();
      if(key==='boost')accelerate();
    },
    state:()=>({started,x,y,vx,vy,speed:vx,kmh:vx*3.6/24,angle:a,angular,airborne:air>0,air,rotation,flips,landings,crashes,checkpoint,flag,
      buttons:controls(),held:[...keys,...touches.values()],pitch:slope(x),road:ground(x),suspension:clamp(compression+travel,-1,9),
      tires:{front:frontRate,rear:wheelRate,skidding},preload,kicks,touchdown:touchdown(),
      respawn,nitro,boost,shield,leveling,length:stage.length,gold:stage.gold,elapsed,
      report:[elapsed.toFixed(1)+'s · '+flipsText()+' · '+fallsText(),'Finish in '+stage.gold+'s without a fall for three stars.']})
  };
}
