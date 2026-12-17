import {match,roster,marker,sphere,streak,stepToward} from '../core/racquet.mjs';
import {opponent,grip,forearm,servingHand} from '../core/ping-player.mjs';
import {court,table} from '../core/ping-table.mjs';
import {clamp,grad,box,path,oval} from '../core/arcade.mjs';

export const items={en:['Wide','Focus','Spin']};
export const stages=roster('ping',11);
export const help={en:'Drag to serve and follow the ball. The red paddle hits automatically after one bounce. Swipe across to curve or push forward for speed. Pull back during the toss for a short serve. A serve that clips the net and lands in is replayed. Use the arrows and Space on a keyboard. First to 11, win by two.'};

// Project the laminated edge, rubber and grip through the same tilted plane.
// The opponent's grip hangs below the face too. Only handedness is reversed.
function paddle(c,{x,y,angle,yaw,pitch,size},side,power){
  const red=side===1;
  c.save();c.translate(x,y);c.scale(size,size);
  const u=Math.sin(yaw),v=Math.sin(pitch);
  const tx=.84*u,ty=.89*v;
  function plane(depth){
    c.save();c.translate(tx*depth,ty*depth);
    c.transform(Math.cos(yaw),0,-u*v,Math.cos(pitch),0,0);
    c.rotate(angle);
  }
  for(let i=3;i>=0;i--){
    plane(i*4);
    oval(c,0,0,50,54,i===0?(red?grad(c,-50,106,'#ff7570','#f12942','#a01538'):grad(c,-54,109,'#5278a6','#13243d','#071429')):i%2?'#87522f':'#ffde9f',
      i===0?(power?'#ffef72':'#feebc1'):'#502039',i===0?2:1);
    if(i)c.restore();
  }
  for(let i=-4;i<=4;i++)for(let j=-5;j<=4;j++)if(i*i+j*j<23)oval(c,9*i,9*j,1.2,1.2,'#ffffff24');
  path(c,[-24,38,24,38,12,60,15,127,-15,127,-12,60],grad(c,38,89,'#f5c791','#bd6c3a','#692925'),'#52243b',2);
  box(c,-9,46,18,77,5,grad(c,46,77,'#303c52','#101529'),'#edc17e',1.7);
  box(c,-4,46,8,77,3,'#ac7158');box(c,-14,115,28,10,4,'#182445','#e2ac70',2);
  path(c,[-13,-8,-1,5,15,-10,1,13],'#ffffffd1');path(c,[-17,1,1,20,18,0,1,26],'#fff9d4c9');
  c.beginPath();c.arc(0,0,44,3.76,4.76);c.strokeStyle='#ffffff76';c.lineWidth=3;c.stroke();
  grip(c,side);
  c.restore();c.restore();
}

export function createGame(api){
  return match(api,'ping',stages[api.level-1],items.en,s=>{
    const {place,invert,half,net,draw:surface,radius}=court(s),{d,style,lag}=s.stage;
    const trail=[],rest=.152;
    // Deliberately slower game clock than tournament play. Calibrate the
    // bounce from the table drop test, with topspin and slice after impact.
    const g=5.65,elasticity=Math.sqrt(23/30);
    const tossTime=.192,firstTime=.14,secondTime=.745;
    const serveHeight=.5*g*firstTime*(secondTime/elasticity-firstTime);
    let b,me,ai,hitX,bounce,drive,drag,cut,vx,vz,history,wide,ring,toss,intent;
    const duration=.29;
    const ease=t=>t*t*(3-2*t);
    const batSize=side=>Math.max(.53,half()*.078/.7625/50)*place(0,side*.94,rest).scale*(side===1&&s.boost[0]?1.44:1);
    function pose(side){
      const who=side===1?me:ai,home=at(who),size=batSize(side);
      const phase=1-who.swing/duration,contact=who.contact;
      const follow=who.swing?Math.sin(Math.PI*phase)*(1-phase*.48):0;
      const recovery=who.swing?1-ease(clamp(phase*1.2,0,1)):0;
      const inbound=!toss&&!b.tape&&s.phase==='play'&&s.side===side;
      const reach=side===1?(s.boost[0]?.47:.29):.115+.095*d;
      // Prepare for the point in space where the ball WILL meet the
      // bat. Following its current height would glue it to the strings
      // before the bounce, especially on a shallow return.
      const strike=inbound?crossing(who.z,side):null;
      const wait=inbound?(strike.z-b.z)/b.vz:1;
      const approach=inbound?ease(clamp(1-wait/.19,0,1))*
        ease(clamp((reach+.16-Math.abs(who.x-strike.x))/.16,0,1)):0;
      const prep=toss?.side===side?ease(clamp((toss.t/tossTime-.28)/.72,0,1)):0;
      const amount=who.swing?recovery:Math.max(prep,approach);
      const target=who.swing?at(contact):strike?at(strike):prep?place(b.x,b.z,serveHeight+table.radius):at(b);
      let dx=target.x-home.x,dy=target.y-home.y;
      const margin=Math.min(1,size*10/Math.max(.001,Math.hypot(dx,dy)));
      dx*=1-margin;dy*=1-margin;
      const grip=who.grip;
      const lateral=side===1?clamp(vx/7,-1,1):0;
      const aim=who.swing?contact.heading:0;
      const angle=grip+follow*(aim*.46-grip*.51)-.15*lateral;
      const yaw=clamp(-grip*.43-.28*lateral+aim*.42*recovery+follow*grip*.41,-.88,.88);
      const pitch=clamp(.54+(side===1?.055*vz:0)-.29*amount+.37*follow,.13,1.02);
      return {x:home.x+dx*amount+size*follow*(aim*25-grip*31),
        y:home.y+dy*amount-size*follow*34,angle,yaw,pitch,size};
    }
    const at=who=>place(who.x,who.z,who.h+table.radius);
    let exit=null;
    const reach=()=>s.boost[0]?.47:.29;
    // Project the ball after the legal bounce, including the lateral kick
    // and the change in speed from slice/topspin. Match the player's actual
    // paddle depth, not a fixed location on the end line.
    function crossing(zBat,side){
      const p=b.count>(b.serve?1:0)?b:exit;
      const z=side*Math.max(zBat*side-(side===1?.134:.054),Math.abs(exit.z)+.065,p.z*side);
      const t=(z-p.z)/p.vz;
      return {x:p.x+t*(p.vx+.5*b.ax*t),z,h:Math.max(0,p.h+t*(p.vy-.5*g*t))};
    }
    function windowAtBat(){
      if(!exit||s.side!==1||s.phase!=='play'||toss||b.tape)return null;
      const {x,z}=crossing(intent.z,1);
      const aligned=z<=intent.z+.135&&Math.abs(intent.x-x)<reach();
      return {x,z,aligned,reach:reach(),screen:place(x,z)};
    }
    function ready(){
      me={x:0,z:.98,h:rest,swing:0,grip:-.57};ai={x:0,z:-1,h:rest,swing:0,grip:.57};
      intent={x:0,z:.98};toss=null;
      b={x:-.30*s.server,z:s.server*1.055,h:.125,vx:0,vz:0,vy:0,ax:0,count:0,rotation:0};
      bounce=null;hitX=null;exit=null;cut=vx=vz=0;drive=false;wide=false;drag=false;history=[];
      trail.length=0;s.hint='';s.camera=0;ring=null;
    }
    function serve(side){
      // A vertical toss behind the end line. Keep the ball independent
      // of the bat after release, even if the finger changes direction.
      toss={side,t:0,spin:!!s.boost[2]};s.phase='play';s.side=-1;s.age=0;
    }
    function strike(side,serve=false,serveSpin=false){
      const human=side===1,who=human?me:ai,spin=human&&(serve?serveSpin:s.boost[2]);
      const dx=serve?.07*side:b.x-who.x,brush=human?clamp(-vz*.21,-1,1):(.28+d*.53)*(style===1?-1:1);
      const force=Math.max(0,brush);
      const short=serve&&human?clamp((vz-2.4)/2.6,0,1):0;

      const target=human?(spin?(ai.x>=0?-.88:.88)*(1-.45*short):clamp(dx*1.58+vx*.15-who.x*.53,-1.09,1.09)):
        clamp((me.x>.06?-1:me.x<-.06?1:s.random()>.5?1:-1)*(.28+d*.32+s.random()*.25)+(s.random()-.5)*.12,-.88,.88);
      cut=spin?(target<0?-2.6:2.6)*(1-.55*short):human?clamp(vx*.45,-1.5,1.5):(s.random()-.5)*(style===2?1.5:.7);
      // Topspin drives through the table after landing. A pulled-back bat
      // kills forward speed and sends a lower, shorter return.
      const depth=.53+s.random()*.125;
      // Only a pronounced pull-back during the toss plays a short serve.
      // Set the requested length, then let the flight decide net clearance.
      const z=-side*(depth+short*(.10-depth)+(serve?0:Math.min(0,brush)*.17));
      const netFraction=b.z/(b.z-z);
      const minFlight=Math.sqrt(Math.max(0,2*(table.net+.026-b.h*(1-netFraction))/(g*netFraction*(1-netFraction))));
      const t=serve?firstTime+secondTime:Math.max(minFlight,.706-brush*.104-.091*d);
      const first=serve?firstTime:t;
      Object.assign(b,{vx:(target-b.x)/t-.5*cut*t,vz:(z-b.z)/t,vy:.5*g*first-b.h/first,
        ax:cut,count:0,serve,owner:side,hot:!!spin,brush:serve?0:brush,rotation:0});
      drive=force>.63;who.swing=duration;
      who.contact={x:b.x,z:b.z,h:b.h,heading:Math.atan2(b.vx,Math.abs(b.vz))};
      const after=(1-Math.abs(z))/(Math.abs(b.vz)*(1+b.brush*.23));
      hitX=target+(b.vx+cut*(t+.13))*after+.5*cut*after**2;
      exit={x:target,z,h:0,vy:serve?g*secondTime*.5:-(b.vy-g*t)*(elasticity+.067*b.brush),vz:b.vz*(1+b.brush*.23),vx:b.vx+cut*(t+.13)};
      bounce={x:target,z};wide=spin;trail.length=0;
      // Keep the paid serve spin armed until the service is decided.
      // A let does not consume a point or an extra charge.
      const p=at(b);s.hit(side,'pingHit',p.x,p.y,spin&&!serve);
      s.hint=s.rally>=3?'Rally  × '+s.rally:'';
    }
    function input(type,x,y,act){
      if(type==='cancel'||type==='up'){drag=false;return;}
      const {x:nx,z}=invert(x,y,rest+table.radius);
      if(type==='down'){
        drag=true;intent={x:nx,z};vx=vz=0;history=[];
        if(s.phase==='serve'&&s.server===1)act(0);
      }else if(drag){
        // After holding the bat still, the next flick starts a fresh stroke.
        history=history.filter(v=>s.clock-v.t<.1);
        const prev=history[0]||{x:intent.x,z:intent.z,t:s.clock-.035},dt=Math.max(.035,s.clock-prev.t);
        vx=clamp((nx-prev.x)/dt,-7.3,7.3);vz=clamp((z-prev.z)/dt,-6,6);
        intent={x:nx,z};
      }
      history.push({x:nx,z,t:s.clock});
      history=history.filter(v=>s.clock-v.t<.1);
    }
    function onRubber(p){
      const q=at(b);
      const y=(q.y-p.y)/Math.cos(p.pitch);
      const x=(q.x-p.x+y*Math.sin(p.yaw)*Math.sin(p.pitch))/Math.cos(p.yaw);
      const u=x*Math.cos(p.angle)+y*Math.sin(p.angle);
      const v=y*Math.cos(p.angle)-x*Math.sin(p.angle);
      return (u/50)**2+(v/54)**2<=p.size**2;
    }
    function step(dt,bt){
      if(s.phase==='let'){
        if(s.age>=.72){
          s.phase='serve';s.age=s.rally=0;s.side=s.server;
          ready();
        }
        return;
      }
      const kx=s.axis('arrowleft','arrowright')+s.axis('a','d'),kz=s.axis('arrowup','arrowdown')+s.axis('w','s');
      vx*=Math.exp(-dt*10);vz*=Math.exp(-dt*9);
      if(kx){vx=kx*2.7;intent.x=clamp(intent.x+vx*dt,-1.09,1.09);}
      if(kz){vz=kz*2.3;intent.z=clamp(intent.z+vz*dt,.72,1.12);}
      if(!toss||toss.side!==1){
        me.x=stepToward(me.x,intent.x,dt*8.1);
        me.z=stepToward(me.z,intent.z,dt*4);
      }
      s.camera+=(-.32*me.x-s.camera)*(1-Math.exp(-dt*6.5));
      for(const p of [me,ai]){
        p.swing=Math.max(0,p.swing-dt);
        // A right-handed wrist moves smoothly between backhand and forehand.
        const offset=p===me?.17:-.17;
        const angle=1.16*Math.tanh((p.x-offset)*3.15);
        p.grip+=(angle-p.grip)*(1-Math.exp(-dt*(p.swing?7:17)));
      }
      if(s.phase==='serve'){
        b.x=clamp((s.server===1?me:ai).x-.3*s.server,-.88,.88);return;
      }
      if(toss){
        const u=clamp((toss.t+=dt)/tossTime,0,1);
        b.h=.125+(serveHeight-.125)*u+.67*u*(1-u);
        if(u>=1){const {side,spin}=toss;toss=null;strike(side,true,spin);}
        return;
      }
      if(s.side===-1&&s.age>lag&&!b.tape){
        ai.x=stepToward(ai.x,clamp(hitX,-1,1),dt*(.74+d*.88+style*.04)/(1+Math.max(0,s.rally-4)*.055));
      }else if(s.side===1)ai.x=stepToward(ai.x,0,dt*.43);
      // Resolve the actual crossing, then advance any fraction of the
      // step left after the bounce. No sinking into the cloth or snapping
      // to a pre-recorded landing position on slow frames.
      function travel(t){
        b.x+=t*(b.vx+.5*b.ax*t);b.vx+=b.ax*t;b.z+=b.vz*t;
        b.h+=t*(b.vy-.5*g*t);b.vy-=g*t;
        b.rotation+=t*(b.owner*(6+b.brush*11)+b.ax*3);
      }
      const cross=-b.z/b.vz;
      // h measures the lower surface of the ball. A shallow clip can
      // deflect over the tape. The let depends on the subsequent bounce.
      if(!b.tape&&cross>=0&&cross<=bt&&b.h+cross*(b.vy-.5*g*cross)<=table.net){
        travel(cross);bt-=cross;
        const penetration=(table.net-b.h)/table.radius;
        if(!b.serve||b.count!==1||penetration>=1||Math.abs(b.x)>1.2){
          if(b.serve&&b.hot)s.boost[2]=0;
          return s.point(s.side,'Into the net');
        }
        b.tape={x:b.x,time:s.clock};
        b.vz*=1-.68*penetration;
        b.vy=Math.abs(b.vy)*penetration*.62;
        b.vx*=1-.19*penetration;
        const fall=(b.vy+Math.sqrt(b.vy*b.vy+2*g*b.h))/g;
        bounce={x:b.x+fall*(b.vx+.5*b.ax*fall),z:b.z+fall*b.vz};
        s.sound('tap');
      }
      const ground=(b.vy+Math.sqrt(Math.max(0,b.vy*b.vy+2*g*b.h)))/g;
      if(ground<=bt){
        travel(ground);b.h=0;
        const own=b.serve&&b.count===0;
        if(b.count>(b.serve?1:0))return s.point(b.owner,Math.abs(b.z)>1||Math.abs(b.x)>1?'Clean winner':'Double bounce');
        if(Math.abs(b.x)>1||Math.abs(b.z)>1||(own?b.z*s.side>=0:b.z*s.side<=0)){
          if(b.serve&&b.hot)s.boost[2]=0;
          return s.point(s.side,b.tape?'Net cord · Out':'Off the table');
        }
        b.count++;b.vy=-b.vy*(elasticity+.067*b.brush);
        if(!own){b.vz*=1+b.brush*.23;b.vx+=b.ax*.13;}
        ring={x:b.x,z:b.z,t:s.clock,brush:b.brush};
        s.sound('pingBounce');
        if(b.tape){
          s.phase='let';s.age=0;s.hint='Let · Serve again';
          b.vy=b.vx=b.vz=0;trail.length=0;
          return;
        }
        if(b.serve&&!own&&b.hot)s.boost[2]=0;
        travel(bt-ground);
      }else travel(bt);
      trail.push({x:b.x,z:b.z,h:b.h});if(trail.length>8)trail.shift();
      const valid=b.count>(b.serve?1:0);
      if(valid){
        const p=s.side===1?me:ai,r=s.side===1?reach():.115+.095*d;
        if(b.z*s.side>=Math.abs(bounce.z)+.064&&Math.abs(b.z-p.z)<(s.side===1?.135:.055)&&Math.abs(b.x-p.x)<r&&onRubber(pose(s.side))){
          strike(s.side);return;
        }
      }
      me.h=stepToward(me.h,s.side===1&&valid?b.h:rest,dt*1.7);
      ai.h=stepToward(ai.h,s.side===-1&&valid?b.h:rest,dt*1.7);
      if(Math.abs(b.z)>1.28)s.point(b.owner,'Clean winner');
      s.hint=b.tape?'Net cord':s.side===1&&s.boost[1]?'Focus':s.rally>=3?'Rally  × '+s.rally:'';
    }
    function draw(c){
      const nearBat=pose(1),farBat=pose(-1),m=place(0,1).x;
      const palm=s.phase==='serve'||toss?place(b.x,b.z,.145):null;
      const release=toss?ease(Math.min(1,toss.t/(tossTime*.8))):0;
      if(palm)palm.y+=radius(palm);
      const rival=opponent(c,place(ai.x*.78,-1),farBat.size,s.clock,clamp(b.x-ai.x,-1,1),
        s.stage.level,s.server===-1?palm:null,release);
      surface(c);
      if(ring&&s.clock-ring.t<.27){
        const t=(s.clock-ring.t)/.27,p=place(ring.x,ring.z);
        c.save();c.globalAlpha=1-t;
        oval(c,p.x,p.y,(13+33*t)*p.scale,(5+15*t)*p.scale,null,ring.brush<-.28?'#5afaff':'#fff1bf',3);
        c.restore();
      }
      const foot=place(b.x,b.z),r=radius(foot);
      if(Math.abs(b.x)<=1&&Math.abs(b.z)<=1)oval(c,foot.x,foot.y+2,r*1.25,r*.48,'#06234873');
      const drawBall=()=>{
        const p=at(b);
        streak(c,trail.map(at),b.hot?'#ffda45':s.boost[1]||b.brush<-.3?'#63ffff':drive?'#ffd19a':'#e7ffff');
        sphere(c,p,r,false,b.hot||drive);
        if(s.phase==='play'){
          c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(b.ax,3));
          const face=Math.cos(b.rotation);
          if(face>0)oval(c,0,r*.64*Math.sin(b.rotation),r*.28,r*.18*face,'#ef865b');
          c.restore();
        }
      };
      if(bounce&&b.count<=(b.serve?1:0))marker(c,place(bounce.x,bounce.z),18);
      forearm(c,farBat,rival);paddle(c,farBat,-1,false);
      if(b.z<0)drawBall();net(c);
      // A short legal bounce can be hidden behind the mesh in landscape.
      // Outline the landing on the near visual layer, leaving the ball behind it.
      if(s.phase==='let'){
        const p=place(b.x,b.z),r=13+10*ease(Math.min(1,s.age/.32));
        oval(c,p.x,p.y,r,r*.43,'#a7ffd32e','#a7ffce',2.4);
      }
      if(b.tape&&s.clock-b.tape.time<.25){
        const p=place(b.tape.x,0,table.net),t=(s.clock-b.tape.time)*4;
        c.save();c.globalAlpha=1-t;
        oval(c,p.x,p.y,10+28*t,6+10*t,null,'#ffe59a',2.6);
        c.restore();
      }
      if(s.side===1&&s.phase==='play'&&!b.tape){
        const predicted=windowAtBat(),{aligned,z}=predicted;
        const p=place(clamp(predicted.x,-1.08,1.08),z),dx=predicted.x-me.x;
        const tint=aligned?'#7affce':'#ffdf8e';
        // Brackets track the reach of the current blade. A short hand
        // position can play the ball well before it reaches the end line.
        const a=place(me.x-reach(),z),u=place(me.x+reach(),z);
        path(c,[a.x,a.y+7,a.x,a.y,u.x,u.y,u.x,u.y+7],null,tint+'a8',2);
        marker(c,p,16+3*Math.sin(12*s.clock),tint);
        if(!aligned){
          const side=Math.sign(dx);
          for(let j=0;j<2;j++){
            const x=p.x-side*(33+j*11+4*Math.sin(s.clock*13));
            path(c,[x-side*6,p.y-7,x,p.y,x-side*6,p.y+7],null,'#fff0b7',2.8);
          }
        }
      }
      forearm(c,nearBat);paddle(c,nearBat,1,wide||s.boost[2]);
      if(s.server===1&&palm)servingHand(c,palm,1,nearBat.size,release);
      if(s.phase==='play'&&!toss&&s.age<.14){
        const t=s.age/.14,q=at((s.side===1?ai:me).contact);
        c.save();c.translate(q.x,q.y);c.globalAlpha=(1-t)**2;
        const inner=radius(q)+6+18*t;
        for(let j=0;j<7;j++){
          c.rotate(Math.PI*2/7);
          path(c,[inner,0,inner+(j%2?12:7),0],null,b.hot?'#ffe350':'#e8ffff',2.5);
        }
        c.restore();
      }
      if(b.z>=0)drawBall();
      if(s.phase==='serve'&&s.server===1){
        const y=615;
        path(c,[m-88,y,m+88,y],null,'#ffffffbd',3);
        for(const side of [-1,1])path(c,[m+side*75,y-9,m+side*89,y,m+side*75,y+9],null,'#ffffffeb',3);
        oval(c,m+Math.sin(s.clock*2.5)*60,y,9,9,'#fff');
      }
    }
    return {ready,input,step,draw,anchor:()=>at(me),serve,action(){},actions:[],shortcuts:[],
      serveHint:'Drag to serve & return',tip:'Follow the marker after the bounce.',
      info:()=>{
        const gate=windowAtBat();
        const point=gate?place(gate.x,intent.z,rest+table.radius):null;
        return {ball:{...b,screen:at(b)},player:{...me,bat:pose(1)},cpu:{...ai,bat:pose(-1)},camera:s.camera,landing:bounce,gate,
          toss:!!toss,intercept:point??(hitX===null?null:place(hitX,1,rest))};
      }};
  });
}
