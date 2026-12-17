import {match,roster,marker,stepToward} from '../core/racquet.mjs';
import {clamp,grad,path,box,oval,glow,label} from '../core/arcade.mjs';

import {pose,joint,ease,mix,duration} from '../core/shuttle-rig.mjs';
import {athlete} from '../core/shuttle-art.mjs';
import {court,serviceLane,inCourt,tapeHeight} from '../core/shuttle-court.mjs';
import {arena} from '../core/shuttle-arena.mjs';

export const items={en:['Reach','Focus','Blaze']};
export const stages=roster('shuttle',7);
export const help={en:'You play on the left. Serve diagonally from the right at even scores and the left at odd scores. Tap for a high serve, K for short or L for a fast, deep flick. Drag to run, or use A and D. Clear (J) sends deep, Drop (K) plays short, Smash (L) attacks high returns. Space picks a shot. Hold W or S to choose a sideline. Tap the opposite court to place a shot. Aim inside the narrow singles lines. Let an out ball drop. A short drop from too low can hit the net. Win by two. Choose a quick game to seven or a full game to 21 with a cap at 30.'};

// Constant horizontal drag gives quick acceleration off the strings and a
// steep final drop. Fit the vertical impulse to clear the tape at net crossing.
export function flight(x,h,target,duration,arc,clearance=101,maxLift=Infinity){
  const k=1.88,fall=1-Math.exp(-k*duration),cross=-x/(target-x);
  const u=-Math.log(1-cross*fall)/(duration*k);
  const lift=Math.min(maxLift,Math.max(arc,(clearance-h*(1-cross))/(cross-u)));
  return t=>{
    const a=Math.min(t,duration),r=(1-Math.exp(-k*a))/fall,v=k*Math.exp(-k*a)/fall;
    return {x:x+(target-x)*r,h:h*(1-r)+lift*(r-a/duration),vx:(target-x)*v,vy:(lift-h)*v-lift/duration};
  };
}

function birdie(c,x,y,angle,r,fire){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);
  if(fire)oval(c,0,0,24,24,glow(c,0,0,24,'#fff968','#ff531400'));
  for(let i=-2;i<=2;i++){
    const end=i*4.45;
    c.beginPath();c.moveTo(-2,0);c.lineTo(-19,end-3);
    c.quadraticCurveTo(-29,end,-19,end+3);c.closePath();
    c.fillStyle=grad(c,-10,21,'#e8ffff','#fff','#a5cefc');c.fill();
    c.strokeStyle='#385384';c.lineWidth=.74;c.stroke();
    path(c,[-4,0,-21,end],null,'#91c7e4',.65);
  }
  path(c,[-16,-8,-16,8],null,'#5a92bb',1.3);
  oval(c,0,0,6.8,6.2,grad(c,-6,13,'#fff','#fff5d7','#f7ae56'),'#402641',1.1);
  box(c,-5,-5.5,3.6,11,1,fire?'#ff492d':'#e43570');
  oval(c,2,-2.6,2.3,1,'#fff');
  c.restore();
}

export function createGame(api){
  return match({...api,courts:{quick:'7 points',full:'21 points'}},'shuttle',stages[api.level-1],items.en,s=>{
    const {d,style,lag}=s.stage;
    // Move the rear sideline up on a phone, keeping the near edge under
    // the player's thumb. Hit testing uses this same projection.
    const portrait=()=>ease((785-s.w)/300);
    const depth=()=>74+27*portrait();
    const floor=()=>531-depth();
    const size=()=>Math.min(s.w*.00242,.97+(s.w-390)*.00075,1.24);
    const skew=()=>Math.min(31,s.w*.021);
    const half=()=>Math.min(570,s.w*.398);
    const wide=z=>half()*(1+.11*z);
    const scaled=h=>h*mix(size(),1,ease((h-180)/136));
    const at=(x,h=0,z=0)=>({x:s.m+x*wide(z)+z*skew(),y:floor()+depth()*z-scaled(h)*(1+.109*z)});
    const projected=p=>at(p.x,p.h,p.z);
    const rise=()=>59*portrait();
    const arenaAt=(x,h,z)=>{const p=at(x,h,z);p.y+=rise();return p;};
    // Normalised court length and height use different units. Project the
    // velocity before computing feather orientation, including a cross-court shot.
    function heading(p){
      const dt=.001,a=projected(p),q=at(p.x+dt*p.vx,p.h+dt*p.vy,p.z+dt*p.vz);
      return Math.atan2(q.y-a.y,q.x-a.x);
    }
    let serving=0,angle=0,turnRate=0,shortServe=false,flickServe=false,lane=1,service=false,netFault=false;
    const inside=()=>inCourt(landing,endZ,-s.side,service?lane:0);
    function holdBall(){
      const p=s.server===1?me:ai;
      const u=ease(serving/.19);
      // Court coordinates cannot depend on device width. The release drops
      // from the fingers under gravity. Feet stay planted through contact.
      b.x=p.x+s.server*.191;
      b.h=55+.65*Math.sin(s.clock*3)*(1-u)-8.8*u*u;
      b.vx=b.vy=b.vz=0;
      b.z=p.z;
      angle=Math.PI*.5-s.server*(.55-.1*u);
    }
    const trail=[];
    let me,ai,b,arc,landing,length,selected,time,left,moveTo,shot,fire,autoStep,aim,endZ,aimZ,manualZ;
    let placement=null,placing=false;
    function ready(){
      lane=serviceLane(s.server,s.score);
      const home=s.server*lane*.41;
      service=shortServe=flickServe=netFault=false;
      me={x:-.63,z:home,jump:0,swing:0,stride:0,moving:false,vx:0,vz:0,lateral:0};
      ai={...me,x:.63,z:-home};
      b={x:s.server===1?-.45:.46,z:s.server*lane,h:64,vx:s.server,vy:0};
      serving=0;turnRate=0;holdBall();endZ=0;manualZ=aimZ=placement=null;placing=false;
      trail.length=0;arc=null;time=left=0;selected=-1;fire=false;
      landing=null;moveTo=null;aim=null;s.hint='';autoStep=true;shot=0;
    }
    function launch(side,type,serve=false){
      const human=side===1,p=human?me:ai;
      service=serve;
      if(serve){
        type=shortServe?1:0;serving=0;
      }
      shot=type;fire=human&&shot===2&&!!s.boost[2];
      const base=serve&&shortServe?.377:type===0?.89:type===1?.18:.53;
      landing=side*clamp(base+(s.random()-.5)*.09+(human?0:(s.random()-.5)*.13),.135,.966);
      if(serve&&shortServe)landing=side*clamp(Math.abs(landing),court.short+.017,.435);
      if(placement&&human&&!serve)landing=placement.x;
      length=(serve&&flickServe?1.24:type===0?1.7:serve?.94:type===1?1.15:.83)*(1-.15*d)*(fire?.64:1);
      const sideline=s.axis('arrowup','arrowdown')+s.axis('w','s');
      const sideAim=aimZ??(sideline?Math.sign(sideline)*.79:otherHalf(ai));
      endZ=serve?-b.z:human?sideAim:otherHalf(me);
      // A smash cannot curve up to rescue an impossible angle. A tight
      // net shot below the tape needs enough room for a lifting stroke.
      const fromX=b.x,fromZ=b.z;
      const attemptedNet=!!placement&&human&&type===1&&b.h<68;
      const ceiling=type===2?b.h/(1-(1-Math.exp(-1.88*length))/(1.88*length))*.94:
        attemptedNet?318:Infinity;
      const lift=serve&&flickServe?445:type===0?877:serve?146:type===1?Math.min(245,110+Math.abs(b.x)*130):0;
      const drift=flight(b.x,b.h,landing,length,lift,serve&&shortServe?86:type===0?101:88,ceiling);
      arc=t=>{
        const p=drift(t);
        p.z=fromZ+(endZ-fromZ)*(p.x-fromX)/(landing-fromX);
        p.vz=(endZ-fromZ)*p.vx/(landing-fromX);
        return p;
      };
      const first=arc(0);aim=arc(length*(type===0?.83:type===1?.72:.68)).x;
      b=first;time=0;selected=-1;left=0;if(human){moveTo=manualZ=aimZ=placement=null;autoStep=true;}
      p.swing=duration;p.shot=type;p.serve=serve;
      p.landCue=type===2&&b.h>144;
      trail.length=0;
      angle=heading(b);turnRate=0;
      p.contact={...b};p.power=fire;
      const q=projected(b);
      s.hit(side,serve?'shuttleServe':type===2?'smash':type===1?'shuttleDrop':'shuttleHit',q.x,q.y,fire);
      s.hint=serve?(shortServe?'Short serve':flickServe?'Flick serve':'High serve'):type===2?(fire?'Blaze!':'Jump smash'):type===1?'Drop':'Clear';
    }
    function otherHalf(p){
      return (p.z>0?-1:1)*(.32+.24*d+.16*Math.sin(1.73*s.rally));
    }
    function action(i){
      if(serving)return;
      selected=i;left=.68;placement=aimZ=null;
    }
    function placeShot(x,y){
      // Invert the same perspective used by the lines. Do not turn a near
      // sideline tap into an unintended cross-court shot on narrow phones.
      const z=clamp((y-floor())/depth(),-1,1);
      const lengthAim=clamp((x-s.m-skew()*z)/wide(z),.10,1.06);
      const high=b.vy<0&&b.h>=131;
      selected=lengthAim<.36?1:lengthAim<.71&&high?2:0;
      aimZ=z;placement={x:lengthAim,z};left=.68;
    }
    function input(type,x,y,act){
      if(type==='down'&&s.phase==='serve'&&s.server===1){act(0);return;}
      if(serving)return;
      if(type==='down')placing=s.phase==='play'&&!serving&&s.side===1&&x>s.m;
      if(placing){
        if(type==='cancel'){placement=aimZ=null;left=0;selected=-1;}
        if(type==='up'||type==='cancel'){placing=false;return;}
        if(s.side===1&&s.phase==='play')placeShot(x,y);
        return;
      }
      if(type==='down'||type==='move'){
        if(x>s.m)return;
        manualZ=y>floor()-depth()-33?clamp((y-floor())/depth(),-court.single,court.single):null;
        const z=manualZ??me.z;
        moveTo=clamp((x-s.m-z*skew())/wide(z),-.95,-.12);autoStep=false;
      }else if(type==='cancel'){moveTo=manualZ=aimZ=null;autoStep=true;}
    }
    function run(p,target,pace,dt){
      const receiving=s.side===(p===me?1:-1);
      const goalZ=p===me&&manualZ!==null?manualZ:receiving?(s.age<(p===me?.075:lag)?p.z:endZ):0;
      const crossSpeed=p===me?2.45:1.64+.45*d;
      // Accelerate over a split step, brake before changing direction.
      // Do not sprint along two axes at full pace simultaneously.
      const rate=(to,v,a,max)=>stepToward(v,Math.sign(to)*Math.min(max,Math.sqrt(2*a*Math.abs(to))),a*dt);
      p.vx=rate(target-p.x,p.vx,12,pace);
      p.vz=rate(goalZ-p.z,p.vz,22,crossSpeed);
      const effort=Math.max(1,Math.hypot(p.vx/1.5,p.vz/crossSpeed));
      const ux=p.vx/effort,uz=p.vz/effort;
      const speed=Math.hypot(ux,uz*3.05/6.7);
      p.lateral=speed?Math.abs(uz)*3.05/6.7/speed:0;
      p.moving=speed>.075;
      const old=p.stride;
      if(p.moving)p.stride+=dt*(7+speed*7);
      if(p.moving&&p.swing<.18&&Math.floor(p.stride/Math.PI)!==Math.floor(old/Math.PI))
        s.sound('shoeStep',Math.min(1,speed*.62));
      if(p.landCue&&p.swing<=duration*.35){p.landCue=false;s.sound('shoeLand',.91);}
      const next=(v,goal,u)=>Math.sign(goal-v)===Math.sign(u)&&Math.abs(goal-v)<Math.abs(u)*dt?goal:v+u*dt;
      p.x=clamp(next(p.x,target,ux),p===me?-.975:.07,p===me?-.07:.975);
      p.z=clamp(next(p.z,goalZ,uz),-court.single,court.single);
      if(p.x===target)p.vx=0;
      if(p.z===goalZ)p.vz=0;
      p.swing=Math.max(0,p.swing-dt);
    }
    function reachable(side,kind){
      const p=side===1?me:ai;
      const delta=(b.x-p.x)*side;
      const ext=side===1?(s.boost[0]?.35:.224):.105+.04*d;
      // Elliptical reach in the actual court plane. A player already at
      // maximum forward extension cannot also reach the far sideline.
      const across=side===1&&s.boost[0]?.68:.435;
      return b.x*side<-.102&&delta>-.065&&Math.hypot(Math.max(0,delta)/ext,(b.z-p.z)/across)<1&&b.h>=(kind===2?131:22)&&b.h<=(kind===2?180:149)&&
        (kind!==2||b.vy<0);
    }
    function auto(){
      if(s.phase==='serve')return 0;
      if(b.h>=131&&b.vy<0)return 2;
      return ai.x>.61?1:0;
    }
    function step(dt,bt){
      if(s.phase==='serve'){holdBall();return;}
      if(serving){
        serving+=dt;holdBall();
        if(serving>=.19)launch(s.server,0,true);
        return;
      }
      const previous=b;
      time+=bt;b=arc(time);
      // Sample at the exact crossing. Checking the last frame before or
      // after the tape makes mishits frame-rate dependent.
      if(previous.x*b.x<=0&&previous.x!==0){
        const frac=-previous.x/(b.x-previous.x);
        const cross=arc(time-bt+bt*frac);
        if(cross.h<=tapeHeight(cross.z)){
          netFault=true;b={...cross,x:0,vx:0,vy:0,vz:0};
          s.sound('corkDown');s.point(s.side,'Into the net');return;
        }
      }
      const a=heading(b),change=Math.atan2(Math.sin(a-angle),Math.cos(a-angle));
      turnRate+=(change*2600-turnRate*82)*bt;
      // Follow a tight apex on a narrow court without turning tail first.
      angle+=change-clamp(change-bt*turnRate,-.34,.34);
      trail.push(b);if(trail.length>10)trail.shift();
      if(time>=length){
        b.h=0;s.sound('corkDown');
        if(!inside())s.point(s.side,service?'Service fault':'Out');
        else s.point(-s.side,shot===2?'Smash winner':'Shuttle down');
        return;
      }
      if(s.age>.56)s.hint='';
      const dx=s.axis('arrowleft','arrowright')+s.axis('a','d');
      if(dx){autoStep=false;moveTo=clamp(me.x+dx*.06,-.96,-.09);}
      const assist=autoStep&&s.side===1;
      run(me,moveTo??(assist?clamp(aim-.11,-.96,-.11):-.59),moveTo!==null?1.49:assist?.63-.195*d:.39,dt);
      if(dx)moveTo=me.x;
      const cpu=s.side===-1&&s.age>=lag;
      // From a return stance the first short step to the service line
      // should be possible even for the introductory opponent.
      const rush=service&&shortServe?.24*(1-d):0;
      run(ai,cpu?clamp(aim+.082,.11,.94):.64,cpu?(.255+d*.31+rush+(style===1?.033:0))/(1+Math.max(0,s.rally-2)*.16):.26,dt);
      if(s.side===1){
        left=Math.max(0,left-bt);
        if(!left){selected=-1;aimZ=placement=null;}
        if(selected>=0&&reachable(1,selected)){
          launch(1,selected);return;
        }
        if(reachable(1,2))s.hint='Smash now!';
        else if(reachable(1,0))s.hint='Hit now';
        else if(s.boost[1])s.hint='Focus';
      }else if(cpu&&b.vy<0&&inside()){
        if(b.h>134&&reachable(-1,2)&&s.random()<.008+.036*d+(style===2?.012:0))launch(-1,2);
        else if(reachable(-1,0)&&b.h<104){
          const tricky=me.x<-.55?1:0;
          const choice=s.random()<.36+d*.55?tricky:style===1?1:0;
          launch(-1,s.stage.level===1&&s.rally===1?0:choice);
        }
      }
    }
    function stance(p,side){
      if(s.phase==='point')p={...p,moving:false,swing:Math.max(0,p.swing-s.age)};
      const a=pose({p,side,at,scale:size(),width:s.w,now:s.clock,shuttle:b,
        receive:s.side!==side||serving?0:s.phase==='play'?1:s.phase==='point'?1-ease(s.age/.24):0,
        serving:(s.phase==='serve'||!!serving)&&s.server===side,
        serveTime:serving,choice:side===1&&selected>=0?selected:-1,
        extended:side>0&&s.boost[0]});
      // At the deep corners the singles sideline can be only a shoulder
      // width from the frame. Tuck the forearm across the chest instead
      // of pulling the whole athlete off screen. Keep the hoop on the cork.
      const {bat,grip,shoulder,k}=a;
      const margin=(side>0?bat.shoulder.x:s.w-bat.shoulder.x)/k;
      if(margin<32){
        const limit=Math.sqrt(Math.max(0,43**2-(grip.y-shoulder.y)**2));
        const dx=Math.min(32-margin,grip.x-shoulder.x+limit);
        a.origin.x+=side*k*dx;a.base.x+=side*k*dx;a.space+=dx;
        a.head.x-=dx;grip.x-=dx;
        a.elbow=joint(shoulder,grip,21.5);
        bat.elbow={x:a.origin.x+side*k*a.elbow.x,y:a.origin.y+k*a.elbow.y};
        bat.shoulder.x+=side*k*dx;
      }
      return a;
    }
    function draw(c){
      const w=s.w,r=size();
      c.save();c.translate(0,-rise());arena(c,w,arenaAt,s.clock);c.restore();
      if(rise())box(c,0,649-rise(),w,rise()+2,0,grad(c,649-rise(),rise()+2,'#101639','#121534'));
      const playerPose=stance(me,1),cpuPose=stance(ai,-1);
      // Singles boxes use the back boundary, not the inside doubles
      // service line. Show the correct receiver even on a change of server.
      if(s.phase==='serve'||serving){
        const corners=(side,z)=>[court.short,1,1,court.short].flatMap((u,i)=>{
          const p=at(u*side,0,i<2?0:z*court.single);return [p.x,p.y];
        });
        const dest=corners(s.server,-lane);
        path(c,corners(-s.server,lane),'#ccffb42e');
        path(c,[...dest,dest[0],dest[1]],'#ffff803e','#fff8a6',2);
        const a=at(b.x,0,b.z),q=at(s.server*.855,0,-lane*.43);
        c.save();c.lineCap='round';
        c.setLineDash([3,9]);c.lineDashOffset=-s.clock*32;
        path(c,[a.x,a.y,q.x,q.y],null,'#fff9bdc2',2);
        c.restore();
        marker(c,q,11,'#fff39c');
      }
      if(landing!==null&&s.phase==='play'){
        // As the cork descends, the outer ellipse closes on the projected
        // footprint. A short drop therefore reads differently to a long lift.
        const pos=at(landing,0,endZ),incoming=s.side===1;
        const remaining=clamp((length-time)/.82,0,1);
        marker(c,pos,14,!inside()?'#ff715b':incoming?'#fff67b':'#effff5');
        if(incoming){
          oval(c,pos.x,pos.y,16+19*remaining,6+8*remaining,null,'#fffba6bd',2);
        }
      }
      if(s.side===1&&!serving&&s.phase==='play'){
        const q=playerPose.base,hit=reachable(1,0),kill=reachable(1,2);
        const tint=kill?'#ffcb55':hit?'#75ff95':'#96e6ff';
        oval(c,q.x,q.y,44*r,13*r,tint+'37',tint,hit||kill?3:1.3);
        if(placement){
          const target=at(placement.x,0,placement.z);
          marker(c,target,17,inCourt(placement.x,placement.z,1)?'#baffee':'#ff7c51');
          c.save();c.translate(target.x,target.y);c.scale(1,.52);
          c.beginPath();c.arc(0,0,23,-Math.PI/2,Math.PI*(left/.34-.5));
          c.lineWidth=3;c.strokeStyle='#93ffed';c.stroke();c.restore();
        }
      }
      for(const player of [playerPose,cpuPose].sort((a,b)=>a.base.y-b.base.y)){
        athlete(c,player,{boost:player.side>0&&s.boost[0],power:player.side>0&&s.boost[2]});
      }
      const p=projected(b),floorPoint=at(b.x,0,b.z);
      const height=clamp(b.h/220,0,1);
      oval(c,p.x,floorPoint.y,13-6*height,4.3-1.9*height,height>.75?'#0d274051':'#0d27408a');
      // Tie the final drop to the live shadow. Fade the cue immediately
      // after impact and keep the centre clear for the racket and cork.
      if(s.phase==='play'&&!serving&&s.side===1&&b.vy<0&&b.h<222){
        const span=floorPoint.y-p.y;
        c.save();
        c.globalAlpha=ease((222-b.h)/58)*ease((span-25)/42);
        if(span>25){
          c.setLineDash([2,7]);c.lineDashOffset=-6*s.clock;
          path(c,[p.x,p.y+18,p.x,floorPoint.y-7],null,'#fffdbead',1.7);
          oval(c,p.x,floorPoint.y,11,3.7,null,'#fff9b8',1.5);
        }
        c.restore();
      }
      if(s.phase==='play'&&!serving){
        const color=fire?'#ffa11e':shot===2?'#ffdf63':'#b0f9ff';
        c.save();
        for(let i=1;i<trail.length;i++){
          const a=projected(trail[i-1]),z=projected(trail[i]),q=i/trail.length;
          c.globalAlpha=q*q*(shot===2?.84:.48);
          path(c,[a.x,a.y,z.x,z.y],null,color,1+q*(fire?12:6));
        }
        c.restore();
      }
      if(s.phase==='play'&&!serving&&s.age<.18){
        const o=projected((s.side===1?ai:me).contact);
        const t=s.age/.18,force=shot===2?1.26:shot===1?.68:.93;
        c.save();c.translate(o.x,o.y);c.scale(force*r,force*r);
        c.globalAlpha=(1-t)**2;
        for(let j=0;j<8;j++){
          c.rotate(Math.PI/4);
          const inner=11+24*t;
          path(c,[inner,0,inner+9,-1.6,inner+(j%2?15:24),0,inner+9,1.6],
            shot===2?'#ffe86d':'#dbffff');
        }
        c.restore();
      }
      birdie(c,p.x,p.y,angle,clamp(r*.92,.76,1.03),fire);
      if(s.phase==='serve'&&s.server===1){
        label(c,'YOU',playerPose.base.x,playerPose.base.y-28-r*119,17,'#aafff7','#191848');
      }
    }
    return {ready,input,action,draw,step,auto,anchor:()=>at(me.x,125),
      serveLabels:['High','Short','Flick'],actions:['Clear','Drop','Smash'],shortcuts:['j','k','l'],selected:()=>selected,
      colors:[['#1ee8ab','#008576'],['#36beff','#3354cc'],['#ffac41','#ee4525']],
      serve(side,i){
        flickServe=side===1&&i===2;
        shortServe=side===1?i===1:s.stage.level>2&&s.random()<.18+.19*d;
        s.phase='play';s.side=-side;s.age=0;serving=.001;
      },
      resize(){if(s.phase==='serve'&&b)holdBall();},serveHint:'Serve to the diagonal box',tip:'Meet the shuttle before it drops.',
      info:()=>({player:{...me,bat:stance(me,1).bat},cpu:{...ai,bat:stance(ai,-1).bat},ball:{...b,angle,screen:projected(b)},landing,endZ,intercept:aim===null?null:at(aim-.1,0,endZ),
        canHit:s.phase==='play'&&!serving&&s.side===1&&reachable(1,0),canSmash:s.phase==='play'&&!serving&&s.side===1&&reachable(1,2),
        placement:placement&&{...placement,screen:at(placement.x,0,placement.z)},pending:left,selected,shot,fire,service,shortServe,flickServe,serviceLane:lane,
        netFault,inBounds:landing==null?null:inside(),assisted:autoStep})};
  });
}
