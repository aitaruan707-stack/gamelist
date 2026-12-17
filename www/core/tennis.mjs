import {clamp,grad,box,path,oval,label,rng} from './arcade.mjs';
import {player,sphere,streak} from './racquet.mjs';

// Metres from the centre strap. The near player faces negative Z.
// The alleys are painted, but only the inside sidelines count in singles.
const W=4.115,D=11.885,alley=5.485,service=6.40,stick=W+.914;
const radius=.0335,g=9.81,air=.26;
const mix=(a,b,q)=>a+(b-a)*q;
const smooth=q=>{q=clamp(q,0,1);return q*q*(3-2*q)};
const drag=t=>-Math.expm1(-air*t)/air;
const netHeight=x=>.914+.156*(x/stick)**2;
const crossed=(a,b)=>a*b<=0&&a!==b;
export function inCourt({x,z},side,boxSide=0){
  if(z*side>=0||Math.abs(x)>W+radius)return false;
  if(!boxSide)return Math.abs(z)<=D+radius;
  return Math.abs(z)<=service+radius&&x*side*boxSide<=radius;
}
function flight(ball,t){
  const {x,z,h,vx,vz,vy,gravity}=ball,q=drag(t),r=Math.exp(-air*t);
  // Integrate the lateral force with the same drag as forward travel.
  const drift=(ball.curve||0)/air;
  return {x:x+vx*q+drift*(t-q),z:z+vz*q,h:h+vy*t-gravity*t*t/2,
    vx:vx*r+drift*(1-r),vz:vz*r,vy:vy-gravity*t};
}
const timeToFloor=b=>(b.vy+Math.sqrt(b.vy*b.vy+2*b.gravity*Math.max(0,b.h-radius)))/b.gravity;
const groundResponse=b=>({
  vx:b.vx*(b.slice?.55:.77)+(b.curve||0)*.24,vz:b.vz*(b.slice?.56:.78),curve:0,
  vy:-b.vy*(b.slice?.56:b.kick?.79:.718),gravity:g,h:radius
});

export function tennisCourt(s){
  const {d,lag,style}=s.stage;
  let contactTime=0,me,ai,b,sideBox,faults,notice,toss,landing,receive,shot,queued,aim,dragTo,down,
    bounce,flash,clock,trail=[],dirt=[],cloth=null;
  const half=()=>Math.min(69,s.w/11.75);
  const height=()=>Math.max(37,half());
  const screen=({x,z,h=0})=>{
    const scale=1/(1+.041*(D-z));
    return {x:s.m+x*half()*scale,y:154+scale*(z+D)*314/(2*D)-h*height()*scale,scale};
  };
  const unproject=(x,y)=>{
    const a=(y-154)*2*D/314,z=(a*(1+.041*D)-D)/(1+.041*a);
    return {x:(x-s.m)*(1+.041*(D-z))/half(),z};
  };
  const human=side=>side===1?me:ai;
  const newPlayer=(side,server)=>({side,x:side*sideBox*(server?1.02:2.37),z:side*(D+(server?.37:.78)),
    moving:false,stride:0,load:0,vx:0,vz:0,stroke:null,brake:0});
  const hand=()=>({x:human(s.server).x-s.server*.45,z:s.server*(D+.23),h:1.16});
  const targetBox=()=>({x:-s.server*sideBox*2.24,z:-s.server*5.33});
  function prepare(){
    contactTime=0;s.side=s.server;s.age=0;s.rally=0;s.phase='serve';s.hint='';
    me=newPlayer(1,s.server===1);ai=newPlayer(-1,s.server===-1);
    b={...hand(),vx:0,vz:0,vy:0,count:0,server:s.server};
    aim=dragTo=down=landing=receive=toss=flash=null;queued=shot=0;trail.length=0;
  }
  function ready(){
    sideBox=(s.score[0]+s.score[1])%2?-1:1;
    notice='';faults=clock=0;bounce=null;dirt=[];prepare();
  }
  function fault(letBall=false){
    if(!letBall&&++faults===2){s.point(-s.server,'Double fault');return;}
    notice=letBall?(faults?'Let · Second serve':'Let · First serve'):'Fault · Second serve';
    s.sound(letBall?'tennisBounce':'oops');prepare();
  }
  function serve(side,choice=0){
    if(s.phase!=='serve')return;
    s.phase='play';s.age=0;s.hint=notice='';shot=choice;
    const spot=targetBox();
    if(side<0){
      spot.x*=.71+s.random()*.51;
      spot.z+=s.random()*.55-.3;
    }
    toss={time:0,side,start:hand(),goal:aim||spot,choice};
    aim=null;
  }
  const liftTime=.18,releaseTime=.64,serveTime=liftTime+releaseTime;
  function lift(dt){
    const {side,start,goal,choice}=toss;
    const t=toss.time=Math.min(serveTime,toss.time+dt);
    const p=human(side),u=smooth(t/liftTime),v=Math.max(0,t-liftTime);
    b.x=mix(start.x,p.x-side*.21,u)+side*.56*v/releaseTime;
    b.z=start.z-side*(u*.15+v*.41);
    b.h=mix(1.16,1.84,u)+v*(4.46-g*v*.5);
    b.vy=v>0?4.46-g*v:0;
    if(t>=serveTime){
      toss=null;
      strike(side,choice,goal,true);
    }
  }
  function plan(side,type){
    if(side===1&&aim)return aim;
    const foe=human(-side),wide=(foe.stroke?.feet.x??foe.x)>0?-1:1;
    if(side===1)return {x:wide*(type===1?2.93:type===2?3.16:3.67),z:type===2?-6.78:type===1?-10.68:-9.85};
    const direction=s.random()<.68+d*.21?wide:-wide;
    // A running pickup sends the ball wider and deeper when the rival
    // cannot set their feet. The same boundary checks apply to both sides.
    const stretch=Math.hypot(ai.x-b.x,ai.z-b.z);
    const pressure=clamp((Math.abs(b.x)-2.72)*.55+Math.abs(ai.vx)*.095+(stretch-.97)*.64,0,1.5);
    const spread=pressure*(1.06-.42*d);
    return {x:direction*(1.47+s.random()*1.27+.58*d+spread*(s.random()*2.46-.83)),
      z:type===2?6+1.6*s.random():8.4+2.27*s.random()+spread*(s.random()*3.8-1.23)};
  }
  function strike(side,type,spot,serving=false){
    const p=human(side),power=side===1&&!!s.boost[2]&&!serving;
    const lob=!serving&&type===1,slice=!serving&&type===2;
    const kick=serving&&(type===1||type===0&&!!faults);
    const curve=serving&&type===2?-side*4.65:kick?side*2.28:slice?-side*1.38:0;
    const smash=!serving&&type===0&&b.h>=1.94;
    const dx=spot.x-b.x,dz=spot.z-b.z,range=Math.hypot(dx,dz);
    const gravity=g+(lob?.14:slice?-.52:kick?1.85:serving?.55:1.53);
    const speed=side===1?21:16.8+2.1*d;
    const duration=serving?(kick?.91:type===2?.83:.735):
      lob?1.91:slice?1.31:Math.max(smash?.66:.872,range/(speed*(power?1.24:smash?1.13:1)));
    const vy=(radius-b.h)/duration+gravity*duration/2;
    const blade={x:b.x,z:b.z,h:b.h};
    p.stroke={at:clock,ball:blade,feet:{x:p.x,z:p.z},front:(b.x-p.x)*side>=0,serving,smash,slice};
    contactTime=.017;flash={...blade,at:clock};trail.length=0;
    const travel=drag(duration);
    b={...blade,vx:(dx-curve*(duration-travel)/air)/travel,vz:dz/travel,vy,gravity,curve,
      owner:side,count:0,serve:serving,tape:false,hot:power,lob,slice,kick,smash};
    landing={...spot};
    const end=flight(b,duration),rebound={...end,...groundResponse({...end,slice,kick,curve})};
    // Read the likely strike zone from the flight, then run there. This is
    // only a footwork target. Contact is always tested against the live ball.
    const after=clamp((D+.23-Math.abs(spot.z))/Math.max(1,Math.abs(rebound.vz)),.19,timeToFloor(rebound)*.58);
    receive=flight(rebound,after);
    if(!serving&&Math.abs(p.z)>0&&Math.abs(human(-side).z)<6.2){
      const f=(-side*3.6-b.z)/b.vz;
      if(f>0&&f<drag(duration)){
        const volley=flight(b,-Math.log(1-air*f)/air);
        if(volley.h<2.5)receive=volley;
      }
    }
    receive.front=(receive.x-human(-side).x)*-side>=0;
    receive.x=clamp(receive.x+(receive.front?.87:-.87)*side,-5.18,5.18);
    receive.z=clamp(receive.z-side*.32,-14.12,14.12);
    queued=0;aim=null;shot=0;
    const pos=screen(b);
    s.hit(side,serving?'tennisServe':'tennisHit',pos.x,pos.y,power);
    s.hint=serving?'':smash?'Smash':lob?'Lob':slice?'Slice':Math.abs(p.z)<5?'Volley':'';
  }
  function canPlay(p){
    if(s.phase!=='play'||toss||s.side!==p.side||b.serve&&!b.count||b.z*p.side<=0)return false;
    const ahead=(p.z-b.z)*p.side,reach=Math.hypot(b.x-p.x,ahead*.92);
    return ahead>-.38&&ahead<1.02&&b.h>.16&&b.h<2.78&&reach<1.44-.38*Math.abs(b.h-1.17);
  }
  function action(i){
    if(toss||s.phase!=='play'||s.side!==1)return;
    shot=i;queued=.48;
    if(canPlay(me))strike(1,i,plan(1,i));
  }
  function run(p,dt){
    const side=p.side,user=side===1,hunting=side===s.side;
    const dx=s.axis('arrowleft','arrowright')||s.axis('a','d');
    const dz=s.axis('arrowup','arrowdown')||s.axis('w','s');
    const manual=user&&(dx||dz||dragTo);
    let tx=p.x,tz=p.z;
    if(manual){
      tx=dragTo?.x??p.x+dx*2;tz=dragTo?.z??p.z+dz*2;
    }else if(hunting){
      if(user||s.age>=lag){tx=receive.x;tz=receive.z;}
    }else if(!p.stroke||clock-p.stroke.at>.3){
      tx=(landing?.x||0)*.17;tz=side*(D+.25);
      if(Math.abs(p.z)<6)tz=side*3.56;
    }
    tx=clamp(tx,-5.7,5.7);tz=side*clamp(tz*side,.7,14.42);
    const range=Math.hypot(tx-p.x,tz-p.z);
    const running=user?(s.boost[0]?9.6:7.24):4.72+1.48*d;
    // Long sideline-to-sideline sprints shorten the next recovery step.
    // Short exchanges at the centre cost very little and allow recovery.
    const vmax=running*(hunting||manual?1:.475)*Math.max(.57,1-p.load*.051);
    const accel=user?27:18+6*d;
    const v=Math.min(vmax,Math.sqrt(range*1.75*accel),range/dt);
    const ax=range?(tx-p.x)*v/range:0,az=range?(tz-p.z)*v/range:0;
    const amount=Math.min(1,dt*accel/(Math.hypot(ax-p.vx,az-p.vz)||1));
    p.vx=mix(p.vx,ax,amount);p.vz=mix(p.vz,az,amount);
    p.x=clamp(p.x+p.vx*dt,-5.7,5.7);p.z=side*clamp((p.z+p.vz*dt)*side,.66,14.45);
    const pace=Math.hypot(p.vx,p.vz);
    const exertion=pace*Math.max(0,Math.abs(p.x)-.98)*.78;
    p.load=clamp(p.load+(exertion-.61)*dt,0,12);
    p.moving=pace>.28;p.stride+=pace*dt*3.85;
    if(pace>4)p.brake=1;
    if(pace<2.6&&p.brake){
      p.brake=0;
      for(let i=0;i<5;i++)dirt.push({x:p.x+.24*Math.cos(i*13),z:p.z+.09*i,at:clock});
    }
  }
  function updateBall(dt){
    const old=b,ground=timeToFloor(b),t=Math.min(dt,ground);
    b={...old,...flight(old,t)};
    if(crossed(old.z,b.z)&&old.z!==0){
      const fraction=old.z/(old.z-b.z),h=mix(old.h,b.h,fraction),
        x=mix(old.x,b.x,fraction),top=netHeight(x);
      if(Math.abs(x)<stick+radius&&h<=top+radius){
        s.sound('tennisBounce');
        if(h>=top-.014){
          b.tape=true;
          const speed=.47+.23*clamp((h-top+.014)/.047,0,1);
          b.vx*=speed;b.vz*=speed;b.vy*=.17;
          const touch=flight(b,timeToFloor(b));
          landing={x:touch.x,z:touch.z};
          receive.x=touch.x;receive.z=clamp(touch.z+touch.vz*.22,-14,14);
        }else{
          b.z=0;b.h=h;
          if(b.serve)fault();else s.point(-b.owner,'Into the net');
          return;
        }
      }
    }
    if(b.count&&(Math.abs(b.z)>18.3||Math.abs(b.x)>8.2)){
      s.point(b.owner,'Clean winner');return;
    }
    if(t<ground)return;
    b.h=radius;
    bounce={x:b.x,z:b.z,at:clock};
    s.sound('tennisBounce');
    if(b.count){s.point(b.owner,'Second bounce');return;}
    if(!inCourt(b,b.owner,b.serve?sideBox:0)){
      if(b.serve)fault();else s.point(-b.owner,Math.abs(b.x)>W?'Wide':'Long');
      return;
    }
    if(b.serve&&b.tape){fault(true);return;}
    b.count++;Object.assign(b,groundResponse(b));landing=null;
    for(let i=0;i<7;i++)dirt.push({x:b.x+.14*Math.cos(i*4),z:b.z+.16*Math.sin(i*7),at:clock});
    if(dt-t>.000001)updateBall(dt-t);
  }
  function step(dt,bt){
    if(s.phase!=='play')return;
    if(contactTime>0){contactTime-=dt;return;}
    clock+=dt;
    if(toss){lift(dt);return;}
    queued=Math.max(0,queued-dt);
    run(me,dt);run(ai,dt);
    trail.push({x:b.x,z:b.z,h:b.h});if(trail.length>6)trail.shift();
    updateBall(bt);
    if(s.phase!=='play')return;
    if(s.age>.44)s.hint='';
    if(s.side<0&&canPlay(ai)&&s.age>lag&&(!landing||inCourt(landing,1,b.serve?sideBox:0))){
      const type=Math.abs(me.z)<6&&s.random()<.7?1:!b.serve&&s.random()<.12?(style===2?1:2):0;
      strike(-1,type,plan(-1,type));
    }else if(s.side===1&&!canPlay(me)){
      const toStrike=(me.z-b.z)/Math.max(.1,b.vz);
      if(toStrike>0&&toStrike<.41&&b.z>0){
        s.hint=queued?['Drive','Lob','Slice'][shot]+' ready':'Choose a shot';
      }
    }else if(canPlay(me)){
      if(queued)strike(1,shot,plan(1,shot));
      else s.hint=b.h>1.94?'Smash now':'Hit now';
    }
  }
  function input(type,x,y,act){
    if(type==='cancel'){dragTo=down=aim=null;return;}
    if(s.phase==='point'||s.phase==='done'||toss)return;
    const court=unproject(x,Math.max(117,y));
    if(type==='down')down={x,y,near:court.z>=0};
    if(!down)return;
    if(type==='up'){
      const tap=Math.hypot(down.x-x,down.y-y)<10;
      dragTo=down=null;
      if(court.z<0&&(s.phase==='serve'||s.side===1)){
        aim={x:clamp(court.x,-5.1,5.1),z:clamp(court.z,-13.55,-1)};
        act(0);
      }else if(tap&&s.side===1)act(0);
      return;
    }
    if(down.near&&s.phase==='play')dragTo={x:court.x,z:Math.max(.75,court.z)};
  }

  function stance(p){
    const side=p.side,body=screen(p),k=body.scale*height()/54;
    const stroke=p.stroke,elapsed=stroke?clock-stroke.at:2,swung=elapsed<.36;
    const serving=(toss||s.phase==='serve')&&s.server===side;
    const next=s.side===side&&s.phase==='play'&&!toss;
    const effort=next?smooth((4-Math.hypot(p.x-b.x,p.z-b.z))/3.12):0;
    const run=p.moving?Math.cos(p.stride)*clamp(Math.hypot(p.vx,p.vz)/4,0,1):0;
    const arm={time:s.clock,run,lean:side*p.vx*.1,x:40,y:-86,roll:-1.06,tilt:.56,lift:0};
    const local=(ball,feet=p)=>{
      const a=screen(ball),o=screen(feet),unit=o.scale*height()/54;
      return {x:(a.x-o.x)*side/unit,y:(a.y-o.y)/unit};
    };
    if(serving){
      const t=toss?.time||0,u=smooth(t/.39),hit=smooth((t-.48)/.34);
      const pos=local(b);
      arm.toss=u*(1-hit);arm.lift=hit*22-7*Math.sin(u*Math.PI);
      arm.free=t<=liftTime?{x:pos.x,y:pos.y+arm.lift+3}:
        {x:-14-13*hit,y:-107+51*hit};
      arm.x=mix(62+9*u,pos.x,hit);arm.y=mix(-48-u*56,pos.y+arm.lift,hit);
      arm.roll=mix(.47-u*1.13,-1.52,hit);arm.tilt=.29;
    }else if(swung||effort>0){
      const goal=swung?local(stroke.ball,stroke.feet):local(b);
      // Commit to a side once the approach starts. The ball can cross
      // the torso during preparation without the racket flipping sides.
      const dir=(swung?stroke.front:receive.front)?1:-1;
      const high=swung?(stroke.serving||stroke.smash):b.h>1.94;
      const recover=swung?smooth((elapsed-.052)/.308):0,w=swung?1-recover:effort;
      const across=swung?Math.sin(recover*Math.PI):0;
      const start=swung?0:Math.sin(effort*Math.PI);
      const lift=swung&&stroke.serving?22:clamp(-goal.y-135,-16,29);
      arm.lift=w*(goal.y<-135?lift:clamp(-goal.y-49,-16,0));
      arm.backhand=dir<0&&w>.48;
      arm.grip=dir<0?smooth((w-.47)/.46):0;
      arm.x=mix(arm.x,swung?goal.x:clamp(goal.x,-77,77),w)-dir*across*(high?45:dir>0?32:39)+dir*start*18;
      arm.y=mix(arm.y,swung?goal.y:clamp(goal.y,-177,-10),w)+arm.lift+w*Math.abs(run)*4+(high?34:swung&&stroke.slice?14:-24)*across;
      const reachY=goal.y+arm.lift;
      const sweep=clamp((reachY+75)*.016,-1.22,.62);
      const roll=high&&dir>0?-1.52:dir>0?sweep-.21:-Math.PI-sweep+.2;
      arm.roll=mix(-1.06,roll,w)-dir*across*.62;
      arm.shoulder=11-clamp((-arm.x+16)/33,0,1)*13;
      arm.tilt=mix(.56,swung&&stroke.serving?.29:.13,w);
    }
    return {body,k,arm,bat:{x:body.x+arm.x*k*side,y:body.y+(arm.y-4*Math.abs(run)-arm.lift)*k,
      angle:side===1?arm.roll:Math.PI-arm.roll,tilt:arm.tilt,size:k,gripSide:side,backhand:!!arm.backhand}};
  }
  const point=(x,z,h=0)=>{const a=screen({x,z,h});return [a.x,a.y]};
  const rect=(c,x,z,u,v,ink)=>path(c,[...point(x,z),...point(u,z),...point(u,v),...point(x,v)],ink);
  // Keep the scuffs and rake marks fixed in world space. Only redraw this
  // layer when the playing surface or canvas resolution changes.
  function stands(c,side,outside,random){
    // A stepped stand outside the run-off. Keep spectators behind the
    // windscreen, graded down so the small moving ball reads in front.
    const fabric=['#fffbdd','#64bfb9','#e99973','#397f98','#eeeecc','#e7ac58'];
    const skin=['#f0aa73','#c28557','#945438','#f3be86'];
    const pick=list=>list[Math.floor(list.length*random())];
    c.save();
    const far=point(outside,-18.5),near=point(outside,17);
    const edge=side<0?-1:s.w+1;
    path(c,[...far,...near,edge,near[1],edge,far[1]],'#164443');
    c.clip();
    for(let row=9;row>=0;row--){
      const x=outside+side*(.46+row*.78),h=.17+row*.27;
      const a=point(x,-18.5,h),b=point(x,17,h);
      path(c,[...a,...b],null,row%2?'#153d42':'#205760',19);
      for(let i=0;i<42;i++){
        const z=i*.83-17.4+row%2*.34;
        const p=screen({x,z,h}),r=p.scale*height()/65;
        if(p.x<-24||p.x>s.w+24||p.y<far[1]-3)continue;
        c.save();c.translate(p.x,p.y);c.scale(-side*r,r);
        const seat=pick(fabric),face=pick(skin);
        path(c,[-14,-14,-5,1,10,4,14,-3,0,-10],'#133037');
        if(i%10>1&&random()<.76){
          oval(c,-4,-11,10,11,seat);oval(c,-5,-24,8,9,'#372c2c');
          oval(c,-1,-23,6.9,7.6,face);oval(c,-6,-25,5,7,'#45312c');
          if(random()<.52){
            const cap=pick(fabric);
            oval(c,-4,-29,8.8,4.5,cap);oval(c,3,-27,8,1.8,cap);
          }
          path(c,[0,-15,6,-7,12,-9],null,face,3.8);
        }
        path(c,[-12,-12,-11,-3,2,1],null,'#327779',4);c.restore();
      }
    }
    c.fillStyle='#07333745';c.fillRect(0,0,s.w,650);c.restore();
  }
  function surface(c){
    const w=s.w,horizon=screen({x:0,z:-18.5}).y;
    box(c,-1,horizon,w+2,650-horizon,0,grad(c,horizon,650-horizon,'#d1794c','#c1663f','#af4e30','#793021'));
    rect(c,-alley,-D,alley,D,grad(c,150,320,'#f79657','#e97742','#d25c33'));
    const random=rng(8382);
    for(let i=0;i<96;i++){
      const z=-18+i*.36;
      rect(c,-38,z,38,z+.18,random()>.6?'#ffce8807':'#88361406');
    }
    for(let i=0;i<w*2.1;i++){
      const x=random()*w,y=horizon+random()*(650-horizon);
      c.fillStyle=i%2?'#80331d30':'#ffe6b541';
      c.fillRect(x,y,.7+random()*3,.5+random());
    }
    for(let i=0;i<125;i++){
      const x=(random()-.5)*10,z=(D+(random()-.5)*2.85)*(i%2?1:-1);
      path(c,[...point(x,z),...point(x+.42*random(),z-.22*random())],null,'#90311920',1+random()*1.6);
    }
    c.save();c.lineCap='butt';
    const rule=(x,z,u,v,thick=2.3,color='#fff7e6')=>path(c,[...point(x,z),...point(u,v)],null,color,thick);
    for(const q of [-1,1]){
      for(const x of [W,alley])rule(x*q,-D,x*q,D);
      rule(-alley,D*q,alley,D*q,q===1?4:2.5);
      rule(0,D*q,0,(D-.33)*q);
      rule(-W,service*q,W,service*q,q===1?2.8:1.8);
    }
    rule(0,-service,0,service,2);c.restore();
    // Wind screen beyond the run-off, never on the playable lines.
    box(c,0,horizon-26,w,27,0,grad(c,horizon-26,27,'#155455','#083838'));
    box(c,0,horizon-27,w,2,0,'#9dc6ab');
    box(c,0,horizon+1,w,3,0,'#7026174a');
    for(let x=s.m-148;x>-130;x-=340){
      for(const x1 of [x,w-x]){
        c.save();c.translate(x1,horizon-12);c.scale(1,.9);
        label(c,'R I V I E R A',0,0,12,'#f3e2bc');c.restore();
      }
    }
    for(const side of [-1,1]){
      // The edge of the seating terrace follows the same perspective as
      // the sideline, leaving over three metres beside the singles court.
      const outside=side*9.25;
      stands(c,side,outside,random);
      const back=point(outside,-18.5),front=point(outside,16.9);
      const roof=point(outside,-18.5,1.06),lip=point(outside,16.9,1.06);
      path(c,[...back,...front,...lip,...roof],grad(c,horizon,490,'#21645d','#0c3735'));
      for(let z=-17;z<17;z+=3){
        const [a,y]=point(outside,z);
        if(a<0||a>w)continue;
        path(c,[a,y,...point(outside,z,1.06)],null,'#003632',2);
        path(c,[a+side,y,...point(outside,z,1.03)],null,'#4e8782',1);
      }
      path(c,[...lip,...roof],null,'#bad6bb',2.2);
      path(c,[...front,...back],null,'#551f1359',5);
      const x=s.m+side*half()*3.39;
      if(x<22||x>w-22)continue;
      const y=horizon+19;
      oval(c,x+3,y+1,32,4,'#76331c60');
      box(c,x-22,y-12,5,13,1,'#395233');box(c,x+17,y-12,5,13,1,'#395233');
      box(c,x-26,y-22,52,10,2,'#fdcc82','#81451d',1);
      box(c,x-28,y-11,56,4,1,'#ffdc96','#81451d',1);
      box(c,x-26,y-7,52,3,1,'#9a4e26');
      box(c,x-25,y-18,50,1,0,'#a8622b');
      box(c,x+side*14-3,y-20,6,13,1,'#73cfcf','#194e58',.8);
      box(c,x+side*14-2,y-23,4,3,1,'#193f67');
      box(c,x-side*13-7,y-12,14,10,1,'#fffcde');
      box(c,x-side*13-7,y-6,14,1.5,0,'#77b4a8');
    }
  }
  function drawNet(c){
    const end=alley+.914,n=screen({x:0,z:0}),width=half()*n.scale;
    const units=Math.ceil(width*end/2.5);
    const top=x=>n.y-netHeight(Math.min(Math.abs(x),stick))*height()*n.scale;
    path(c,[...point(-end,0),...point(end,0),...point(end+.39,.65),...point(-end+.39,.65)],'#58241442');
    c.save();c.translate(s.m,0);
    const border=[];
    for(let i=-units;i<=units;i++){
      const x=end*i/units,u=x*width,y=top(x);
      border.push(u,y);
      path(c,[u,y,u,n.y],null,'#132833aa',.82);
    }
    path(c,[...border,width*end,n.y,-width*end,n.y],'#0b28324d');
    const rows=Math.ceil(height()*n.scale/4.1);
    for(let j=1;j<rows;j++){
      path(c,border.map((v,i)=>i%2?mix(v,n.y,j/rows):v),null,'#1a293498',.76);
    }
    for(const x of [-end,-stick,stick,end]){
      const u=x*width,y=top(x),r=Math.abs(x)===end?3.5:1.65;
      box(c,u-r,y-1,r*2,n.y-y+4,r,'#164034','#efcd8999',1);
      oval(c,u,y-1,r,1.4,'#ffe1a0');
    }
    path(c,border,null,'#fffdf6',3.6);path(c,[0,n.y,0,top(0)],null,'#fff4df',2.6);
    c.restore();
  }
  function draw(c){
    if(!cloth&&typeof document!=='undefined'){
      cloth=document.createElement('canvas');
      const k=Math.min(c.getTransform().a,2);
      cloth.width=Math.ceil(s.w*k);cloth.height=Math.ceil(650*k);
      const ctx=cloth.getContext('2d');ctx.scale(k,k);surface(ctx);
    }
    if(cloth)c.drawImage(cloth,0,0,s.w,650);else surface(c);
    const idle=s.phase==='serve';
    if(idle||toss){
      const dir=-s.server*sideBox;
      rect(c,0,0,dir*W,-s.server*service,'#ffde4a80');
      const a=screen(toss?.goal||targetBox());
      const r=(13+Math.sin(s.clock*5)*2)*a.scale;
      oval(c,a.x,a.y,r*1.32,r*.52,'#ffdc3955','#fffbc4',2);
      oval(c,a.x,a.y,r*.49,r*.2,'#fffecd');
    }
    if(landing&&s.side===1){
      const p=screen(landing),r=17*p.scale;
      oval(c,p.x,p.y,r,r*.38,'#fff48729','#fff6bd',1.9);
    }
    if(dragTo){
      const p=screen(dragTo);oval(c,p.x,p.y,18,7,'#b3fff424','#b7fffa',2.2);
    }
    if(bounce&&clock-bounce.at<.23){
      const r=(clock-bounce.at)*120+3,p=screen(bounce);
      c.save();c.globalAlpha=clamp(1-r/31,0,1);oval(c,p.x,p.y,r,r*.33,null,'#ffe3af',2);c.restore();
    }
    dirt=dirt.filter(v=>clock-v.at<.36);
    for(const mark of dirt){
      const age=clock-mark.at,p=screen({...mark,h:age*(1.75-4.6*age)});
      oval(c,p.x,p.y,(2.8-age*6)*p.scale,1.4*p.scale,'#ffd89d9e');
    }
    function person(p){
      const {body,k,arm}=stance(p),near=p.side===1;
      player(c,body,p,k,{away:!near,side:p.side,arm,tennis:true,boost:near&&s.boost[0],power:near&&s.boost[2]});
    }
    const base=screen({x:b.x,z:b.z}),spot=screen(b),r=clamp(7.8*spot.scale,5.5,8.4);
    oval(c,base.x+2*b.h,base.y,r*1.12,r*.4,'#471c1bad');
    function ball(){
      if(flash&&clock-flash.at<.108){
        const q=(clock-flash.at)/.108,p=screen(flash);
        c.save();c.globalAlpha=1-q;oval(c,p.x,p.y,6+q*16,6+q*16,null,'#fff6b0',2);c.restore();
      }
      streak(c,trail.map(screen),b.hot?'#ffac51':'#fff59d');
      sphere(c,spot,r,true,b.hot||s.boost[1]);
    }
    person(ai);if(b.z<0)ball();drawNet(c);person(me);if(b.z>=0)ball();
    if(idle&&!s.score[0]&&!s.score[1]&&!notice){
      const w=Math.min(256,s.w-10);
      box(c,s.m-w/2,512,w,35,18,'#532511be','#ffcf9261',1);
      label(c,'Serve into the gold box',s.m,530,Math.min(20,w*.082),'#fff9da');
    }
  }
  return {ready,step,input,action,serve,draw,resize(){cloth=null},
    actions:['Drive','Lob','Slice'],serveLabels:['Flat','Kick','Slice'],shortcuts:['j','k','l'],
    colors:[['#47e2bd','#069473'],['#61d4ff','#1965c0'],['#ffa861','#d73b39']],
    selected:()=>queued||toss?shot:-1,serveHint:'Serve diagonally',retry:()=>notice,
    tip:'Let the serve bounce, then drive into the open court.',
    anchor:()=>screen({...me,h:1.24}),
    info:()=>({player:{...me,bat:stance(me).bat},cpu:{...ai,bat:stance(ai).bat},ball:{...b,screen:screen(b)},
      landing,intercept:landing?screen(landing):null,canHit:canPlay(me),canSmash:false,pending:queued,
      serveBox:sideBox,serviceTarget:screen(targetBox()),faults,notice,toss:toss?.time??null,aim,target:dragTo,
      singles:{width:W*2,length:D*2,net:netHeight(0),service}})};
}
