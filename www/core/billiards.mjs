import {clamp,dist,rng} from './arcade.mjs';
// 78 × 39 inch cloth, 2.25 inch balls. Coordinates refer to cushion noses.
export const W=720,H=360,R=W*1.125/78,D=2*R,head=W/4,foot=W*.75;
export const pockets=[[0,0],[360,-6],[720,0],[0,360],[360,366],[720,360]];
export const group=id=>!id?-1:id===8?2:id>8?1:0;
export const ball=(id,x,y)=>({id,x,y,vx:0,vy:0,roll:0});
export const left=(balls,g)=>balls.filter(b=>group(b.id)===g).length;
export const goalFor=(balls,g)=>g===null?null:left(balls,g)?g:2;
export const allowed=(goal,id)=>id>0&&(goal===null?id!==8:group(id)===goal);
export const velocity=(power,opening)=>power*(opening?2985:1040);
export function rack({seed}){
  const random=rng(seed);
  const balls=[ball(0,head-24,H/2)];
  const ids=Array.from({length:15},(_,i)=>i+1).filter(n=>n!==8);
  for(let i=ids.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [ids[i],ids[j]]=[ids[j],ids[i]];
  }
  ids.splice(4,0,8);
  if(group(ids[10])===group(ids[14])){
    const swap=ids.findIndex(id=>id!==8&&group(id)!==group(ids[10]));
    [ids[swap],ids[14]]=[ids[14],ids[swap]];
  }
  for(let row=0;row<5;row++)for(let col=0;col<=row;col++){
    balls.push(ball(ids.shift(),foot+row*(D+.18)*Math.sqrt(.75),180+(col-row/2)*(D+.18)));
  }
  return balls;
}
// Six independent rubber cushions. The bevels lead into the throats instead of sealing them.
export const cushions=[];
for(const y of [0,H])for(const x of [0,W]){
  const dx=x? -1:1,dy=y? -1:1;
  cushions.push([[x+19*dx,y-14*dy],[x+31*dx,y],[x+336*dx,y],[x+341*dx,y-16*dy]]);
}
for(const x of [0,W]){
  const dx=x?-1:1;
  cushions.push([[x-14*dx,19],[x,31],[x,H-31],[x-14*dx,H-19]]);
}
const rails=cushions.flatMap(poly=>poly.slice(1).map(([u,v],i)=>{
  const [x,y]=poly[i],dx=u-x,dy=v-y;
  return {x,y,dx,dy,len:dx*dx+dy*dy};
}));
function pocketAt(x,y){
  const near=Math.min(x,W-x),end=Math.min(y,H-y);
  if(near+end<15&&near<23&&end<23)return (x>head?2:0)+(y>180?3:0);
  if(Math.abs(x-360)<18&&end<1.6)return y<180?1:4;
  return -1;
}
export function fits(balls,x,y,kitchen=false){
  return x>=R&&x<=(kitchen?head-.1:W-R)&&y>=R&&y<=H-R&&
    balls.every(b=>!b.id||dist(x,y,b.x,b.y)>D+.05);
}
export function placeCue(balls,kitchen){
  const q=balls.find(b=>!b.id)??ball(0,0,0);
  if(!balls.includes(q))balls.unshift(q);
  if(fits(balls,q.x,q.y,kitchen))return;
  for(let i=0;i<60;i++){
    const x=156-Math.floor(i/13)*26,y=180+Math.ceil(i%13/2)*(i%2?24:-24);
    if(fits(balls,x,y,kitchen)){Object.assign(q,ball(0,x,y));return;}
  }
}
export function spotEight(balls){
  // First free point along the long string toward the foot rail, then toward the head rail.
  for(const direction of [1,-1])for(let x=foot;x>=R&&x<=W-R;x+=direction*.1){
    if(balls.every(b=>dist(x,H/2,b.x,b.y)>=D)){
      balls.push(ball(8,x,H/2));return;
    }
  }
}
export function trace(balls,q,angle){
  const dx=Math.cos(angle),dy=Math.sin(angle);
  const wall=(p,u,max)=>Math.abs(u)<1e-9?Infinity:((u>0?max-R:R)-p)/u;
  let len=Math.min(wall(q.x,dx,W),wall(q.y,dy,H)),hit=null;
  for(const b of balls)if(b.id){
    const x=b.x-q.x,y=b.y-q.y,along=x*dx+y*dy,side=x*dy-y*dx;
    if(along<=0||Math.abs(side)>=D)continue;
    const t=along-Math.sqrt(D*D-side*side);
    if(t<len){len=Math.max(0,t);hit=b;}
  }
  return {x:q.x+len*dx,y:q.y+len*dy,hit};
}
function clearLine(balls,a,b,id){
  const x=b.x-a.x,y=b.y-a.y,len=x*x+y*y;
  return !balls.some(p=>{
    if(!p.id||p.id===id)return false;
    const t=clamp(((p.x-a.x)*x+(p.y-a.y)*y)/(len||1),0,1);
    return dist(a.x+t*x,a.y+t*y,p.x,p.y)<D;
  });
}
// The cue center must reach the ghost point one full diameter behind the object ball.
export function cut(q,b,i){
  return cutToward(q,b,i,...pockets[i],0);
}
function cutToward(q,b,i,x,y,after){
  const L=dist(b.x,b.y,x,y),dx=(x-b.x)/L,dy=(y-b.y)/L;
  const g={x:b.x-D*dx,y:b.y-D*dy},line=dist(g.x,g.y,q.x,q.y);
  if(line<.001)return null;
  const cos=((g.x-q.x)*dx+(g.y-q.y)*dy)/line;
  if(cos<.19||g.x<R||g.x>W-R||g.y<R||g.y>H-R)return null;
  const angle=Math.atan2(g.y-q.y,g.x-q.x);
  const power=clamp((Math.sqrt(278*(line+(L+after)/(cos*cos)))+92)/1040,.26,.96);
  return {g,cos,angle,power,cost:line*.52+L+after+520*(1-cos),id:b.id,pocket:i};
}
const restitution=.79;
// Unfold the post-impact leg at the ball-centre plane, allowing for the
// cushion's loss of normal speed. Exclude the bevels at the six mouths.
export function bankCuts(balls,b,i){
  const q=balls.find(p=>!p.id),[tx,ty]=pockets[i],choices=[];
  for(const rail of [0,1,2,3]){
    const horizontal=rail%2===0,extent=horizontal?H:W;
    const face=rail<2?R:extent-R;
    const a=(horizontal?b.y:b.x)-face,z=(horizontal?ty:tx)-face;
    if(a*z<=0||Math.abs(a)<2)continue;
    const part=a/(a+z/restitution);
    const u=horizontal?b.x+(tx-b.x)*part:b.y+(ty-b.y)*part;
    if(u<32||u>(horizontal?W:H)-32||horizontal&&Math.abs(u-W/2)<26)continue;
    const x=horizontal?u:face,y=horizontal?face:u;
    const at={x,y},leg=dist(x,y,tx,ty);
    const route=cutToward(q,b,i,x,y,leg/(restitution*restitution));
    if(!route||route.cos<.42||trace(balls,q,route.angle).hit!==b)continue;
    if(!clearLine(balls,b,at,b.id)||!clearLine(balls,at,{x:tx,y:ty},b.id))continue;
    const mark=horizontal?[x,rail===0?-25:H+25]:[rail===1?-25:W+25,y];
    choices.push({...route,rail,at,mark});
  }
  return choices.sort((a,b)=>a.cost-b.cost);
}
export function plan(balls,goal,kitchen=false){
  const q=balls.find(b=>!b.id);
  let best=null;
  for(const b of balls.filter(b=>allowed(goal,b.id))){
    const d=dist(b.x,b.y,q.x,q.y),visible=clearLine(balls,q,b,b.id);
    const cost=(visible?2200:4000)+d+(kitchen&&b.x<head?3500:0);
    if(!best||best.cost>cost)best={cost,angle:Math.atan2(b.y-q.y,b.x-q.x),power:.61,id:b.id,pocket:0};
    if(kitchen&&b.x<head)continue;
    for(let i=0;i<6;i++){
      const a=cut(q,b,i);
      if(!a||a.cos<.35||a.cost>best.cost)continue;
      const [x,y]=pockets[i];
      if(clearLine(balls,q,a.g,b.id)&&clearLine(balls,b,{x,y},b.id))best=a;
    }
  }
  return best;
}
function cushion(b,shot,notify){
  if(b.x>R&&b.y>R&&b.x<W-R&&b.y<H-R)return;
  for(const rail of rails){
    const {x,y,dx,dy,len}=rail;
    const t=clamp(((b.x-x)*dx+(b.y-y)*dy)/len,0,1);
    const u=b.x-x-dx*t,v=b.y-y-dy*t,d=Math.hypot(u,v);
    if(d>=R||!d)continue;
    const nx=u/d,ny=v/d,dot=b.vx*nx+b.vy*ny;
    b.x+=nx*(R-d);b.y+=ny*(R-d);
    if(dot>=0)continue;
    const spin=!b.id?shot.side*Math.min(105,Math.abs(dot)*.25):0;
    b.vx-=(1+restitution)*dot*nx-spin*ny;b.vy-=(1+restitution)*dot*ny+spin*nx;
    if(!b.id)shot.side*=.48;
    if(shot.first!==null){
      shot.rail=true;
      if(b.id&&!shot.rails.includes(b.id))shot.rails.push(b.id);
    }
    if(dot< -65)notify('rail',b,-1,-dot);
  }
}
export function strike(q,{angle,power,opening=false,goal=null,called=null,pocket=null,safety=false,spin=[0,0],kitchen=false}){
  const speed=velocity(power,opening);
  q.vx=speed*Math.cos(angle);q.vy=speed*Math.sin(angle);
  return {goal,opening,kitchen,called,pocket,safety,first:null,sunk:[],holes:{},rails:[],rail:false,
    crossed:false,badHead:false,side:spin[0],follow:spin[1],time:0};
}
// Integrate with 360 Hz substeps. The fastest possible break advances less than one ball radius.
export function simulate(balls,shot,dt,notify=()=>{}){
  shot.time+=dt;shot.side*=Math.exp(-dt*1.12);
  for(let i=balls.length-1;i>=0;i--){
    const b=balls[i];
    if(!b.vx&&!b.vy)continue;
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(!b.id&&b.x>=head)shot.crossed=true;
    const speed=Math.hypot(b.vx,b.vy);
    // Angular travel on the cloth depends on distance, including diagonal shots.
    b.roll=(b.roll+dt*speed/R)%(2*Math.PI);
    const k=speed<3?0:Math.max(0,1-(119+speed*.12)*dt/speed);
    b.vx*=k;b.vy*=k;
    const pocket=pocketAt(b.x,b.y);
    if(pocket>=0){
      shot.sunk.push(b.id);shot.holes[b.id]=pocket;
      notify('pot',b,pocket);balls.splice(i,1);continue;
    }
    cushion(b,shot,notify);
  }
  for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){
    const a=balls[i],b=balls[j],u=b.x-a.x,v=b.y-a.y;
    if(u*u+v*v>=D*D)continue;
    const d=Math.hypot(u,v)||.001,x=u/d,y=v/d,overlap=(D-d)/2;
    a.x-=x*overlap;a.y-=y*overlap;b.x+=x*overlap;b.y+=y*overlap;
    const impulse=((a.vx-b.vx)*x+(a.vy-b.vy)*y)*.983;
    if(impulse<=0)continue;
    if(!a.id&&shot.first===null){
      shot.first=b.id;
      shot.badHead=shot.kitchen&&!shot.crossed&&b.x<head;
      const follow=shot.follow*impulse*.42*Math.exp(-shot.time*1.3);
      a.vx+=follow*x;a.vy+=follow*y;
    }
    if(impulse>50)notify('clash',b,-1,impulse);
    a.vx-=impulse*x;a.vy-=impulse*y;b.vx+=impulse*x;b.vy+=impulse*y;
  }
  return balls.some(b=>b.vx||b.vy);
}
// A call is evaluated against the group at the START of the stroke, never after another ball drops.
export function resolveShot(shot,turn){
  const {first,sunk,goal,opening,rails,holes,called,pocket,safety}=shot;
  const eight=sunk.includes(8),scratch=sunk.includes(0),other=1-turn;
  if(opening){
    if(eight)return {turn:scratch?other:turn,foul:scratch,decision:scratch?'scratchEight':'breakEight'};
    if(!sunk.some(id=>id>0)&&rails.length<4)return {turn:other,foul:true,decision:'shortBreak',scratch};
    if(scratch)return {turn:other,foul:true,hand:'kitchen',reason:'Scratch on the break'};
    return {turn:sunk.length?turn:other,foul:false};
  }
  const reason=scratch?'Cue ball pocketed':!first?'No contact':shot.badHead?'Behind the head string':
    !allowed(goal,first)?'Wrong ball first':!sunk.length&&!shot.rail?'No rail after contact':'';
  const foul=!!reason;
  const made=!foul&&!safety&&allowed(goal,called)&&holes[called]===pocket;
  if(eight){
    const legal=goal===2&&called===8&&made;
    return {winner:legal?turn:other,foul,reason:legal?'Called eight':reason||(goal!==2?'Early eight':'Wrong pocket')};
  }
  return {turn:made?turn:other,foul,reason,hand:foul?'any':null,claim:made&&goal===null?group(called):null};
}
