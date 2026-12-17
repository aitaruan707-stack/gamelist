import {clamp} from './arcade.mjs';

const {cos,sin,PI,hypot,abs}=Math;
export const duration=.39;
export const mix=(a,b,t)=>a+(b-a)*t;
export function ease(x){const v=clamp(x,0,1);return v*v*(3-2*v);}
const rad=d=>d*PI/180;
const shaft=47;
const vec=(x,y)=>({x,y});
const mixPt=(p,q,k)=>vec(mix(p.x,q.x,k),mix(p.y,q.y,k));

// Intersect two circles to locate a joint. A bent knee and the striking
// elbow use opposite poles. Points are in the athlete's own coordinates.
export function joint(a,b,len,pole=1){
  const x=b.x-a.x,y=b.y-a.y,d=Math.max(.1,hypot(x,y));
  const r=pole*Math.sqrt(Math.max(0,len*len-d*d*.25));
  return vec((a.x+b.x)*.5-r*y/d,(a.y+b.y)*.5+r*x/d);
}

function contact(high,toward,kind,serving,extended,room){
  // A low lift opens under the cork. At shoulder height it is a drive.
  // At the top of the reach the racket leads a smash and trails a clear.
  const top=ease((high-95)/46);
  const low=ease((80-high)/55);
  const overhead=kind===2?-73:kind===1?-86:kind===0?-94:-83;
  const handHeight=49+16*ease((high-15)/57)+6*ease((high-85)/40);
  const flat=Math.asin(clamp((handHeight-high)/shaft,-.96,.82));
  const angle=serving?rad(18):mix(flat,rad(overhead),top);
  const squat=(serving?10:18)*low;
  const sx=serving?9:9+low*8-4*top,sy=-65+squat;
  const lift=Math.max(0,high+sy+shaft*sin(angle)-30);
  const dy=-high+lift-shaft*sin(angle)-sy;
  const maxX=Math.sqrt(Math.max(0,43*43-dy*dy));
  // A player backed up against the baseline tucks the elbow closer.
  const reach=clamp(room-42-sx-shaft*cos(angle),6,43);
  const dx=serving?1:clamp(toward-sx-shaft*cos(angle),Math.min(maxX,reach,24),Math.min(maxX,reach));
  const grip=vec(sx+dx,sy+dy);
  // Extra reach is a longer lunge. The carbon shaft never grows.
  return {sx,sy,grip,angle,lift,squat,step:toward-grip.x-shaft*cos(angle),
    lunge:Math.max(low,extended?ease((toward-66)/48):0),
    lean:low*.36-top*.13,twist:kind===2?.39:kind===1?.67:.54};
}

// Project the string bed and the grip with the same axes used to paint
// them. A turned face becomes narrower, while its centre stays on the cork.
export function pose({p,side,at,scale,width,now,receive,serving,serveTime,shuttle,choice,extended}){
  const stroke=p.swing>0,serve=stroke?p.serve:serving;
  const kind=stroke?p.shot:choice;
  const q=stroke?p.contact:shuttle;
  const cell=at(p.x,0,p.z),goal=at(q.x,q.h,q.z);
  const run=p.moving?sin(p.stride)*mix(1,.51,p.lateral||0):0;
  const approach=receive&&!serving&&!stroke?
    ease((.67-abs(q.x-p.x))/.38)*ease((.98-abs(q.z-p.z))/.41)*ease((328-q.h)/96)*
    ease((160-q.vy)/206)*receive:0;
  const wind=serve?1:approach;
  const contactWeight=stroke?1:serve?ease((serveTime-.063)/.125):
    approach*ease((233-q.h)/51)*ease((.47-abs(q.x-p.x))/.24);
  const t=stroke?clamp(1-p.swing/duration,0,1):0;
  const hold=1-ease((t-.32)/.68);
  const press=contactWeight*hold;
  const pre=wind*(1-contactWeight);
  const rest=1-press-pre;
  const z=mix(p.z,q.z,press),foot=at(p.x,0,z),k=scale*(1+.109*z);
  const idle=sin(now*3.7+side);
  // Use contact height in the shuttle's depth plane, even after the
  // player starts stepping back. Never switch swing type in mid-stroke.
  const height=(at(q.x,0,q.z).y-goal.y)/(scale*(1+.109*q.z));
  const high=stroke||serve?height:clamp(height,42,172);
  const toward=(goal.x-foot.x)*side/k;
  const over=!serve&&(kind===2||q.h>105);
  const room=(side>0?goal.x:width-goal.x)/k;
  const point=contact(high,toward,kind,serve,extended,room);
  const overhead=ease((high-89)/44);
  const drawBack=stroke||serve?0:press;
  const follow=stroke?ease(t/.35)*hold:0;
  const running=run*rest;
  const sx=10*rest+pre*(serve?9:4)+press*point.sx+follow*6;
  const sy=(-65+idle*1.4)*rest+pre*(serve?-62:-66)+press*point.sy+follow*6;
  const shoulder=vec(sx,sy);
  const lean=.15*rest+pre*(serve?.2:-.15)+press*point.lean+follow*(over?.39:.15);
  const hip=vec(sx-6-lean*27,sy+27);
  const lift=point.lift*press*(1-ease((t-.06)/.65))+3*abs(running);
  // Project a planted stance during service, changing only elbow and
  // wrist angles until release. The arc itself uses fixed court metres.
  const baseX=foot.x+side*k*point.step*(serve?hold:press);
  const base=vec(baseX,foot.y),origin=vec(baseX,foot.y-k*lift);
  const ready=vec(35+running*2,-63+idle*2);
  const load=serve?vec(Math.min(26,toward-point.step-40),-47):vec(26,mix(-46,-88,overhead));
  const grip=mixPt(mixPt(ready,load,pre/Math.max(1e-6,1-press)),point.grip,press);
  const angle0=rad(-62+2*idle+running*5);
  // Only the impact pose meets the cork. A low pickup is drawn down by
  // the hip, while the overhead backswing stays behind the incoming shot.
  let angle=angle0*rest+rad(serve?43:mix(24,-123,overhead))*pre+press*point.angle;
  angle+=rad(mix(29,-22,overhead))*drawBack;
  grip.x-=drawBack*3;
  grip.y+=drawBack*(8+10*sin(Math.PI*overhead));
  const force=kind===2?1:kind===1?.55:.83;
  const finish=over?vec(42,-52):vec(40,-84);
  grip.x=mix(grip.x,finish.x,follow*force);
  grip.y=mix(grip.y,finish.y,follow*force);
  angle+=rad(over?92:-78)*follow*force;
  const dx=grip.x-sx,dy=grip.y-sy,len=hypot(dx,dy);
  if(len>43.001){
    grip.x=sx+dx*43/len;grip.y=sy+dy*43/len;
  }
  const elbow=joint(shoulder,grip,21.5);
  const head=vec(grip.x+shaft*cos(angle),grip.y+shaft*sin(angle));
  const world=u=>vec(origin.x+side*u.x*k,origin.y+u.y*k);
  const twist=.87*rest+.74*pre+point.twist*press+follow*.21;
  const yaw=.17*side+q.z*.11+.18*follow;
  const bat={...world(head),grip:world(grip),elbow:world(elbow),shoulder:world(shoulder),
    length:shaft*k,angle:side>0?angle:PI-angle,roll:angle,face:twist,tilt:yaw,
    lift:lift*k,follow,stage:stroke?(t<.04?'hit':t<.42?'follow':'recover'):serve?'serve':approach>.2?'prepare':'ready'};
  const look=clamp(Math.atan2(goal.y-cell.y+85*k,Math.max(65,abs(goal.x-cell.x)))*.34,-.43,.24);
  const free=serve&&!stroke?mixPt(vec(toward-point.step-11,-high-12),vec(-26,-56),ease(serveTime/.15)):
    vec(-29-9*press+10*running,-53-33*pre+15*follow-7*running);
  // Keep the rear foot and balancing hand tucked in at the edge of the court.
  const space=(side>0?baseX:width-baseX)/k;
  free.x=Math.max(free.x,8-space);
  return {origin,base,k,side,angle,head,grip,elbow,shoulder,hip,lift,twist,yaw,lean,look,free,space,
    wind:pre,lunge:press*point.lunge,follow,run:running,now,bat,
    swing:stroke?t:-1,over,power:stroke&&p.power,force,serve};
}
