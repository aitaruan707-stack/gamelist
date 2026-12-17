import {match,roster,perspective,marker,player,sphere,streak,stepToward} from '../core/racquet.mjs';
import {clamp,path,grad,box,label,oval} from '../core/arcade.mjs';

import {tennisCourt} from '../core/tennis.mjs';

export const items={en:['Sprint','Focus','Power']};
export const stages=roster('padel',7);
export const help={en:'Choose Tennis or Padel before the first serve. Serve across the net into the diagonal box. Let the serve bounce. Drag on your half to run, tap the far court to aim, or use J, K and L to hit. In Padel, play the rebound off the glass before the second bounce. Reach seven by two.'};

export function createGame(api){
  const courts={tennis:'Tennis',padel:'Padel'};
  return match({...api,courts},'padel',stages[api.level-1],items.en,s=>s.court==='padel'?glassCourt(s):tennisCourt(s));
}

export const createPadelGame=api=>createGame({...api,court:'padel'});

function glassCourt(s){
    const view=perspective(s,137,535,448),{place,invert,half,net,surface,line}=view;
    const {style,d,lag}=s.stage,g=495,trail=[];
    let me,ai,b,target,origin,pending,shot,aim,landing,glass,velocity,serveRight,placed,landingRing,saves;
    // Predict the first glass impact and the playable segment after it.
    // Airborne shots have no wall assist until a legal bounce on the floor.
    function glassPath(){
      if(s.side!==1||s.phase!=='play'||!b.count||glass)return null;
      const wall=(x,v)=>Math.abs(v)>.00001?(Math.sign(v)-x)/v:Infinity;
      const tx=wall(b.x,b.vx),tz=wall(b.z,b.vz),t=Math.min(tx,tz);
      const ground=(b.vy+Math.sqrt(Math.max(0,b.vy*b.vy+2*g*b.h)))/g;
      if(t<0||t>=ground)return null;
      const x=b.x+t*b.vx,z=b.z+t*b.vz,h=b.h+t*(b.vy-g*t*.5);
      const vx=tx<=tz?-b.vx*.72:b.vx,vz=tz<=tx?-b.vz*.72:b.vz;
      const duration=Math.min(.39,ground-t,wall(x,vx),wall(z,vz));
      const path=[];
      for(let i=0;i<=6;i++){
        const u=i/6*duration;
        path.push({x:x+u*vx,z:z+u*vz,h:Math.max(0,h+u*(b.vy-g*t-.5*g*u))});
      }
      return {x,z,h,side:tx<tz,in:t,path};
    }
    const at=o=>place(o.x,o.z,o.h||0);
    const size=()=>clamp(half()/245,Math.min(.91,s.w*.00227),1.19);
    const athlete=(x,z)=>({x,z,moving:false,stride:0,swing:0,shot:0,face:x>0?-1:1,stroke:null});
    const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
    // A fixed right hand in both camera views. Project the strike from court
    // coordinates each frame, so a resize cannot separate the ball and racket.
    function stance(p,side){
      const base=at(p),k=base.scale*size()*1.2,stroke=p.swing?p.stroke:null;
      const contact=stroke?at(stroke.ball):at(b),origin=stroke?at(stroke.feet):base;
      const handed=side,relative=(contact.x-origin.x)*handed/k,height=(contact.y-origin.y)/k;
      const returning=s.phase==='play'&&s.side===side;
      const front=stroke?stroke.front:p.face===handed;
      const dir=front?1:-1;
      const elapsed=stroke?1-p.swing/.31:0;
      const recover=stroke?1-smooth(elapsed):0;
      const follow=stroke?Math.sin(Math.PI*smooth(elapsed))*(1-elapsed*.4):0;
      const prep=returning?smooth((.59-Math.abs(b.z-p.z))/.39)*smooth((.65-Math.abs(b.x-p.x))/.24):0;
      const serving=s.phase==='serve'&&s.server===side;
      const weight=stroke?recover:prep;
      // Make room for a close ball and step into a wide ball. A low pickup
      // bends the knees. Reserve the upward extension for a high volley.
      const low=clamp((height+38)*.58,0,15);
      const high=clamp(-height-112,0,43);
      const goalX=clamp(relative*dir,42,66)*dir;
      const step=clamp(relative-goalX,-64,64)*weight;
      const lift=(high-low)*weight;
      const run=p.moving?Math.cos(p.stride)*(1-weight):0;
      const rx=serving?dir*66:51+(goalX-51)*weight;
      const readyY=serving?-66:-76+run*3;
      const raised=height+high-low,goalY=clamp(raised,-117,-19);
      // Near the glass a low ball can project below the soles. Finish the
      // forward step instead of extending the player's forearm through the floor.
      const footwork=clamp(raised-goalY,-60,36)*weight;
      const ry=readyY+(goalY-readyY)*weight;
      const kind=stroke?.kind;
      const sweep=kind==='smash'?36:kind==='lob'?-50:-36;
      // Hold a gap to an incoming ball until the stroke is committed.
      // Keep the blade above a low pickup and outside a high volley.
      const load=stroke||serving?0:prep;
      const highBall=smooth((-ry-53)/49);
      let x=rx-dir*follow*29+dir*(9+12*Math.sin(highBall*Math.PI))*load;
      let y=ry+sweep*follow+(highBall*46-26)*load;
      // At impact the racket leads the wrist. Between strokes return it to
      // a diagonal guard; a lob opens the face and a smash closes it.
      const shoulder=11-(!front?14*weight:0);
      if(load){
        const length=Math.hypot(x-shoulder,y+57);
        if(length>73){
          x=shoulder+(x-shoulder)*73/length;
          y=-57+(y+57)*73/length;
        }
      }
      const dx=x-shoulder,dy=y+57,r=Math.hypot(dx,dy);
      const bend=clamp((72-r)*.023,0,.42+.2*weight);
      const roll=Math.atan2(dy,dx)-clamp(dx/30,-1,1)*bend;
      const face=kind==='lob'?.99:kind==='smash'?.4:.28;
      const tilt=.76+(face-.76)*weight+follow*.29;
      const body={x:base.x+step*k*handed,y:base.y+footwork*k};
      const bob=lift+4*Math.abs(run);
      const arm={shoulder,x,y,roll,tilt,run,lift,backhand:x<0,power:!!stroke?.power};
      return {body,k,arm,bat:{x:body.x+x*k*handed,y:body.y+(y-bob)*k,angle:handed===1?roll:Math.PI-roll,
        tilt,size:k,backhand:arm.backhand,gripSide:handed}};
    }
    function ready(){
      serveRight=(s.score[0]+s.score[1])%2===0?1:-1;
      me=athlete(.45*serveRight,s.server===1?.84:.66);
      ai=athlete(-.45*serveRight,s.server===-1?-.84:-.66);
      const p=s.server===1?me:ai;
      b={x:p.x+p.face*.14,z:p.z,h:48,count:0,vx:0,vz:0,vy:0,hot:false};
      trail.length=0;pending=0;shot=0;target=aim=origin=landing=glass=landingRing=null;velocity=0;s.hint='';
      placed=false;saves=0;
    }
    function strike(side,kind,serve=false){
      const human=side===1,p=human?me:ai,other=human?ai:me;
      const power=human&&!!s.boost[2],lob=kind===1&&!serve;
      if(serve){
        b.x=p.x+p.face*.16;b.z=p.z;b.h=47;
      }
      const volley=!serve&&!b.count,smash=volley&&b.h>103&&!lob;
      const open=other.x>0?-.76:.76;
      const deliberate=human&&!!aim;
      let x=human?(aim?.x??open):open*(.55+(.22+d*.22)*s.random())+(s.random()-.5)*.12;
      if(serve)x=-side*serveRight*(deliberate?clamp(Math.abs(x),.15,.88):.29+s.random()*.31);
      const z=-side*(serve?.51:lob?.82:deliberate?aim.depth:smash?.46:.64+s.random()*.16);
      const pace=deliberate&&!serve?1-.23*aim.flick:1;
      const distance=Math.abs(z-b.z);
      // A lofted ball has a longer flight. Keep a safe arc when hitting from
      // below the tape or from close range, without allowing a wall-first hit.
      const pct=Math.abs(b.z)/distance;
      const clear=Math.sqrt(2*Math.max(0,59-b.h*(1-pct))/(g*pct*(1-pct)));
      const t=Math.max(clear, (.64+.38*distance)*(lob?1.42:smash?.63:1)*(power?.66:1)*(human?pace:1.04-.14*d));
      const rescue=human&&!!glass;
      if(rescue)saves++;
      Object.assign(b,{count:0,owner:side,hot:power||smash,serve,vx:(x-b.x)/t,vz:(z-b.z)/t,vy:g*t*.5-b.h/t});
      landing={x,z};placed=deliberate;glass=null;pending=0;aim=null;
      if(serve||Math.abs(b.x-p.x)>.045)p.face=b.x<p.x?-1:1;
      p.swing=.31;p.shot=lob||smash?1:0;
      p.stroke={feet:{x:p.x,z:p.z},ball:{x:b.x,z:b.z,h:b.h},front:p.face===side,
        kind:serve?'serve':smash?'smash':lob?'lob':'drive',power};
      const q=at(b);s.hit(side,b.hot?'smash':'padelHit',q.x,q.y,power);
      s.hint=serve?'':rescue?'Glass save!':smash?'Smash!':lob?'Lob':volley?'Volley':'';
      if(human&&!origin)target=null;
    }
    function action(i){
      pending=.58;shot=i;
      if(i===1)aim=null;
    }
    const tape=place(0,0).y;
    function targetFor(x,y,flick=0){
      const p=invert(x,clamp(y,140,tape));
      return {x:clamp(p.x,-.93,.93),depth:clamp(-p.z,.21,.90),flick};
    }
    function input(type,x,y,act){
      if(type==='cancel'){origin=null;target=null;if(!pending)aim=null;return;}
      if(type==='down'){origin={x,y,t:s.clock};return;}
      if(!origin)return;
      if(Math.hypot(x-origin.x,y-origin.y)>9)origin.drag=true;
      const lineDrive=y<tape&&(origin.y<tape||origin.y-y>58&&s.clock-origin.t<.56);
      if(lineDrive&&s.side===1){
        const pace=clamp((origin.y-y)/Math.max(.12,s.clock-origin.t)/1090,0,1);
        aim=targetFor(x,y,pace);target=null;
        if(type==='up')act(0);
      }else if(origin.drag){
        const pt=invert(x,Math.max(y,tape));target={x:clamp(pt.x,-.93,.93),z:clamp(pt.z,.14,.94)};
        if(!pending)aim=null;
      }else if(type==='up'){
        if(s.side===1)aim={x:clamp((x-s.m)/half(),-.93,.93),depth:.72,flick:0};
        act(0);
      }
      if(type==='up')origin=null;
    }
    function move(p,x,z,velocity,dt){
      const dx=x-p.x,dz=z-p.z;
      const ratio=Math.min(1,dt*velocity/Math.max(.0001,Math.hypot(dx,dz*1.6)));
      p.moving=Math.abs(dx)+Math.abs(dz)>.018;p.stride+=dt*velocity*11;
      p.x=clamp(p.x+dx*ratio,-.94,.94);
      p.z+=dz*ratio;
      if(!p.swing&&Math.abs(b.x-p.x)>.045)p.face=b.x>=p.x?1:-1;
    }
    function reachable(p,side){
      const reach=side===1?.39:.17+d*.06;
      const height=side===1?151:112+25*d;
      return b.z*side>.06&&(!b.serve||b.count>0)&&Math.abs(b.x-p.x)<=reach&&Math.abs(b.z-p.z)<(side===1?.215:.142)&&b.h>4&&b.h<height;
    }
    function tickAI(dt){
      const pace=(.51+d*.46+(style===1?.065:0))/(1+Math.max(0,s.rally-3)*.073);
      if(s.side===1){
        move(ai,ai.x*.82,style===1?-.34:-.61,pace*.62,dt);
      }else if(s.age>=lag+(b.hot?.17:0)){
        const x=b.count?b.x:landing.x;
        move(ai,x,clamp(landing.z-(b.serve?.13:.02),-.91,-.24),pace,dt);
        if(reachable(ai,-1)&&b.vy<0){
          strike(-1,(me.z<.42||s.random()<(style===2?.43:.19))?1:0);
        }
      }
    }
    function step(dt,bt){
      for(const p of [me,ai])p.swing=Math.max(0,p.swing-dt);
      if(s.phase==='serve'){
        b.h=12+Math.abs(Math.sin(s.clock*4))*45;
        return;
      }
      if(s.age>.6&&(!glass||s.clock-glass.time>.35))s.hint='';
      if(pending>0&&(pending=Math.max(0,pending-bt))===0)aim=null;
      const dx=s.axis('arrowleft','arrowright')+s.axis('a','d'),dz=s.axis('arrowup','arrowdown')+s.axis('w','s');
      if(dx||dz)target={x:clamp(me.x+dx*.1,-.93,.93),z:clamp(me.z+dz*.1,.14,.94)};
      const assist=s.side===1&&!target;
      const mark=assist?{x:b.count?b.x:landing.x,z:glass?clamp(b.z,.24,.92):clamp(landing.z+.09,.3,.9)}:target||{x:0,z:.64};
      velocity=(dx||dz||target?1.69:assist?1.06-.33*d:.63)*(s.boost[0]?1.65:1);
      move(me,mark.x,mark.z,velocity,dt);
      if(dx||dz)target=null;
      const lastZ=b.z;
      b.x+=b.vx*bt;b.z+=b.vz*bt;b.h+=bt*(b.vy-.5*g*bt);b.vy-=g*bt;
      trail.push({x:b.x,z:b.z,h:b.h});if(trail.length>14)trail.shift();
      if(b.z*lastZ<=0&&b.h<53)return s.point(s.side,'Into the net');
      if(b.h<=0){
        if(b.count)return s.point(b.owner,'Second bounce');
        if(b.z*s.side<=0||Math.abs(b.x)>1||Math.abs(b.z)>1)return s.point(s.side,'Out');
        b.count=1;b.h=0;b.vy*=-.69;b.vz*=.84;b.vx*=.84;
        landingRing={x:b.x,z:b.z,t:s.clock};
        const p=at(b);s.fx.emit(p.x,p.y,'#edff90',5);s.sound('padelBounce');
      }
      if(Math.abs(b.z)>1||Math.abs(b.x)>1){
        if(!b.count)return s.point(s.side,'Glass before floor');
        const side=Math.abs(b.x)>1,axis=side?'x':'z',v=b['v'+axis];
        const late=(b[axis]-Math.sign(b[axis]))/v;
        // Place the ripple on the wall, even on a fast oblique shot.
        glass={x:b.x-b.vx*late,z:b.z-b.vz*late,h:b.h-b.vy*late-g*.5*late*late,
          side,time:s.clock};
        for(const axis of ['x','z']){
          if(Math.abs(b[axis])<=1)continue;
          b[axis]=Math.sign(b[axis])*(1-.72*(Math.abs(b[axis])-1));b['v'+axis]*=-.72;
        }
        s.sound('glass');
        s.hint='Off the glass';
      }
      if(s.side===1){
        if(reachable(me,1)){
          if(pending){strike(1,shot);return;}
          s.hint=b.h>103&&!b.count?'Smash now':'Hit now';
        }else if(s.boost[1])s.hint='Focus';
      }
      tickAI(dt);
    }
    function court(c){
      const w=s.w;
      box(c,0,117,w,540,0,grad(c,117,523,'#04839d00','#1288afac','#0369a3ef'));
      surface(c,1,-1,1,grad(c,137,398,'#189ace','#1178be','#1855aa'));
      for(let i=0;i<10;i++)surface(c,1,-1+i*.2,-.9+i*.2,'#d5ffff0c');
      // Transparent diagonal reflections on the plexiglass, kept off the ball.
      for(const dir of [-1,1]){
        for(const z of [-.68,.18,.72]){
          const p=place(dir,z),q=place(dir,z+.14),u=place(dir,z+.19,124),r=place(dir,z+.05,124);
          path(c,[p.x,p.y,q.x,q.y,u.x,u.y,r.x,r.y],'#effffb4f');
        }
      }
      for(const side of [-1,1]){
        const a=place(side,-1),b=place(side,1),p=place(side,-1,124),q=place(side,1,124);
        path(c,[a.x,a.y,b.x,b.y,q.x,q.y,p.x,p.y],'#3dd6ff34','#cdffffc7',2);
        line(c,side,-1,side,1,'#eafdfd',3);
        for(let j=-5;j<=5;j++){
          const u=place(side,j/5),v=place(side,j/5,124);
          path(c,[u.x,u.y,v.x,v.y],null,'#253664',4);
          path(c,[u.x+2,u.y,v.x+2,v.y],null,'#d7fcff',1.5);
        }
        line(c,side,-1,side,1,'#193650',4,124);
      }
      const a=place(-1,-1),p=place(-1,-1,124);
      box(c,a.x,p.y,w-2*a.x,a.y-p.y,1,'#54e5ff47','#c7f5ff',2);
      for(let i=1;i<=4;i++){
        const x=a.x+(w-2*a.x)*i/5;
        box(c,x,p.y,3,a.y-p.y,1,'#224967');
      }
      for(const z of [-1,-.65,.65,1])line(c,-1,z,1,z,'#efffff',z*z===1?3:2);
      line(c,0,-.7,0,.7,'#efffff',2);
      if(s.phase==='serve'){
        const x=serveRight*s.server*-1;
        const p=place(x,-s.server*.65),q=place(0,-s.server*.65),r=place(0,0),u=place(x,0);
        path(c,[p.x,p.y,q.x,q.y,r.x,r.y,u.x,u.y],'#73ffe630','#aafffdb3',1.8);
      }
      label(c,'R I V I E R A',s.m,514,20,'#b5f6ff30');
    }
    function draw(c){
      court(c);
      if(landing&&!b.count)marker(c,at(landing),19,placed?'#ffbddb':'#efff6e');
      if(target)marker(c,at(target),22,'#9df5ff');
      if(aim&&s.side===1){
        const u=place(aim.x,-aim.depth);
        marker(c,u,19+5*aim.flick,'#ffcfed');
        path(c,[u.x-6,u.y-16,u.x,u.y-9,u.x+6,u.y-16],null,'#fff4fa',3);
      }
      if(s.phase==='play'&&s.side===1&&reachable(me,1)){
        const {body,k}=stance(me,1);
        oval(c,body.x,body.y,44*k,13*k,'#26ffae34','#9affcf',2);
      }
      const rebound=glassPath();
      if(rebound){
        const wall=at(rebound),radius=wall.scale*(9+clamp(rebound.in/.43,0,1)*12);
        c.save();c.globalAlpha=.88;
        oval(c,wall.x,wall.y,rebound.side?radius*.45:radius,radius,'#7aeaff44','#deffff',2);
        c.setLineDash([3,5]);c.lineDashOffset=-s.clock*20;
        const points=rebound.path.flatMap(v=>{const p=at(v);return [p.x,p.y];});
        path(c,points,null,'#c3ffff',2.6);
        c.restore();
      }
      if(landingRing&&s.clock-landingRing.t<.3){
        const k=(s.clock-landingRing.t)/.3,q=at(landingRing);
        c.save();c.globalAlpha=1-k;
        oval(c,q.x,q.y,(14+k*24)*q.scale,(6+k*8)*q.scale,null,'#ecff9c',3);c.restore();
      }
      if(glass&&s.clock-glass.time<.32){
        const k=(s.clock-glass.time)/.32,q=at(glass);
        c.save();c.globalAlpha=1-k;
        c.translate(q.x,q.y);if(glass.side)c.scale(.4,1);
        for(const r of [22,44])oval(c,0,0,4+k*r,4+k*r,'#ccffff29','#eaffff',3);
        for(let j=0;j<6;j++){
          c.rotate(Math.PI/3);path(c,[0,9+k*13,0,19+k*33],null,'#faffff',2);
        }
        c.restore();
      }
      const floor=place(b.x,b.z),r=clamp(floor.scale*13,8,14);
      oval(c,floor.x,floor.y,r*1.2,r*.45,'#041b4b80');
      const ball=()=>{
        const p=at(b);
        streak(c,trail.map(at),b.hot?'#ff9037':'#edff54');
        sphere(c,p,r,true,b.hot||s.boost[1]);
      };
      function drawPlayer(who,other){
        const side=other?-1:1,{body,k,arm}=stance(who,side);
        player(c,body,who,k,{away:other,side,arm,boost:!other&&s.boost[0],power:!other&&s.boost[2]});
      }
      drawPlayer(ai,true);if(b.z<0)ball();
      net(c,53);
      drawPlayer(me,false);if(b.z>=0)ball();
      const p=place(-1,1,124);
      for(const x of [-1,-.6,-.2,.2,.6,1]){
        const a=place(x,1);
        path(c,[a.x,p.y,a.x,a.y],null,'#ccffff37',2);
      }
      line(c,-1,1,1,1,'#bffcff61',2,124);
    }
    return {ready,draw,step,input,action,serve:side=>strike(side,0,true),anchor:()=>place(me.x,me.z,90),
      actions:['Drive','Lob'],shortcuts:['j','k'],colors:[['#ff729c','#cf1771'],['#29ddfe','#1763db']],
      selected:()=>pending?shot:-1,serveHint:'Tap to serve · Drag to move',tip:'Hit after the bounce or off the glass.',
      info:()=>({player:{...me,bat:stance(me,1).bat},cpu:{...ai,bat:stance(ai,-1).bat},ball:{...b,screen:at(b)},landing,intercept:landing?at(landing):null,
        canHit:s.phase==='play'&&s.side===1&&reachable(me,1),pending,glass:!!glass,
        glassImpact:glass,rebound:glassPath(),saves,placed,target,aim})};
}
