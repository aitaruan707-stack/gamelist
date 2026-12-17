import {clamp,box,path,oval,grad} from './arcade.mjs';
const {cos,sin}=Math;
export const surface=128;
export const blend=(a,b,t)=>a+(b-a)*t;
export function smooth(t){t=clamp(t,0,1);return t*t*(3-2*t);}
export const windTime=.28;
const joint=(p,a,r)=>({x:p.x+cos(a)*r,y:p.y+sin(a)*r});


// Everything is expressed in deck space first. Pose, guides, fishing line,
// hanging tackle and the fish share the same endpoint even as the boat rolls.
export function rig({m,time,stage,clock,face,yaw=1,spool,tension,tug,winch,hx,hy}){
  const winding=stage==='windup',air=stage==='cast',land=stage==='land';
  const wet=stage==='sink'||stage==='hauling',reel=stage==='hauling';
  const pull=winding?smooth(clock/.18):0,throwing=winding?smooth((clock-.16)/.12):0;
  const back=pull-throwing,release=air?1-smooth(clock/.23):throwing;
  const castFollow=air?Math.sin(Math.PI*smooth(clock/.31)):0;
  const pump=reel?(.61+.39*winch)*sin(spool*.52):0;
  const heave=land?Math.sin(Math.PI*smooth(clock/.49)):0;
  const brace=clamp(tension*.74+tug*.83+heave*.64,0,1.35);
  const bob=1.95*sin(2.25*time)+.76*sin(4.76*time)+1.7*tug;
  const roll=face*(.018*sin(2.66*time)+.015*release+.024*tug-.021*heave);
  const y=surface+bob;
  const world=p=>({x:m+face*p.x*cos(roll)-p.y*sin(roll),y:y+face*p.x*sin(roll)+p.y*cos(roll)});
  const lean=yaw*(.09+.33*castFollow-.38*back-.32*brace+.105*pump+.052*sin(time*2.4));
  const hip={x:(-4-3*brace)*yaw,y:-26+2.7*brace-2*heave};
  const shoulder=joint(hip,lean-Math.PI/2,26);
  const grip={x:shoulder.x+(20+4*castFollow-4*back)*yaw,
    y:shoulder.y+4-10*back-8*release+3*castFollow-6*heave+4*pump+3*tug};
  let angle=-.59-.067*sin(time*2.4);
  if(winding)angle=blend(blend(-.59,-1.86,pull),-.92,throwing);
  if(air)angle=blend(-.92,-.37,smooth(clock/.15))+.17*castFollow;
  if(wet)angle=-.34-.44*tension-.17*pump-.08*winch+.18*tug;
  if(land)angle=blend(-.34-.44*tension,-.59,smooth(clock/.48))-.72*heave;
  const project=(o,a,d)=>({x:o.x+yaw*cos(a)*d,y:o.y+sin(a)*d});
  const butt=project(grip,angle,-14);
  const axle=project(project(grip,angle,-7),angle+Math.PI/2,10.8);
  const crank=project(axle,spool,7.4);
  // Integrate a tapered flexible rod from the rigid grip to the last guide.
  // The pull is measured relative to the pole instead of fixed screen up.
  const toHook=Math.atan2(hy-y-grip.y,(hx-m)*face-grip.x);
  const load=wet?clamp(toHook-angle,0,2.42)*(.13+.41*tension+.19*tug):0;
  const whip=winding?.38*Math.sin(Math.PI*pull)-.52*Math.sin(Math.PI*throwing):
    air?-.43*Math.sin(clock*29)*Math.exp(-9*clock):0;
  const curl=wet?load:land?.38+.62*heave:.24+whip;
  const shaft=[grip];
  for(let i=1;i<=14;i++){
    const u=(i-.5)/14;
    shaft.push(project(shaft.at(-1),angle+curl*u*u*(1.2+.27*u),4.32));
  }
  const tip=world(shaft.at(-1));
  const bin=world({x:43,y:-26});
  return {m,y,roll,face,yaw,brace,lean,hip,shoulder,grip,axle,crank,butt,shaft,tip,bin,
    hand:world(grip),knob:world(crank),head:world(joint(shoulder,lean-Math.PI/2,20)),time,angle,heave};
}
function stroke(c,points,ink,width){
  c.beginPath();c.moveTo(points[0].x,points[0].y);
  for(const p of points.slice(1))c.lineTo(p.x,p.y);
  c.strokeStyle=ink;c.lineWidth=width;c.stroke();
}
function elbow(a,b,dir){
  const x=b.x-a.x,y=b.y-a.y,d=Math.max(.1,Math.hypot(x,y));
  const h=Math.sqrt(Math.max(0,15**2-d*d/4));
  return {x:a.x+x*.5-dir*y*h/d,y:a.y+y*.5+dir*x*h/d};
}
function arm(c,a,b,near){
  const joint=elbow(a,b,1);
  stroke(c,[a,joint,b],'#43293b',near?11:10);
  stroke(c,[a,joint,b],near?'#f38e20':'#c95a17',near?8:7);
  stroke(c,[{x:a.x,y:a.y-1},{x:joint.x,y:joint.y-2},{x:b.x,y:b.y-2}],'#ffda5a',2.35);
  oval(c,b.x,b.y,4.7,4.35,'#f8ac61','#68322a',1.35);
  oval(c,b.x-.4,b.y-1.5,3.2,1.75,'#ffda8f');
}
function captain(c,r){
  const {hip,shoulder:s,lean,grip,crank,axle,shaft,butt,brace,time}=r;
  const ink='#30263a';
  for(const side of [-1,1]){
    const foot={x:side*14-4,y:-10},knee=elbow(hip,foot,-1);
    stroke(c,[hip,knee,foot],ink,12);stroke(c,[hip,knee,foot],'#146088',8.5);
    box(c,foot.x-5,-14,15,8,3,'#372638');
  }
  arm(c,{x:s.x+4,y:s.y+1},grip,false);
  // The pole sweeps behind the cap during a change of casting side.
  for(let i=1;i<shaft.length;i++){
    const pts=[shaft[i-1],shaft[i]],d=4.4-2.6*i/14;
    stroke(c,pts,'#1e2941',d);
    stroke(c,pts,i%5===1?'#ff6920':'#ffda72',d*.49);
  }
  const guides=[3,6,9,12,14].map(i=>({x:shaft[i].x,y:shaft[i].y+(14-i)*.19}));
  stroke(c,[axle,...guides],'#f7ffff',.85);
  for(const p of guides)oval(c,p.x,p.y,1.27,1.27,'#fbfae0','#222143',.9);
  c.save();c.translate(hip.x,hip.y);c.rotate(lean);
  box(c,-13,-31,27,35,9,grad(c,-31,34,'#fff484','#ffae20','#d85a16'),ink,1.9);
  path(c,[-9,-29,-3,-29,-2,-15,10,-15,13,0,-12,0,-11,-9,-8,-14],'#154b73',ink,1.5);
  oval(c,-5,-15,2,2,'#ffde74');path(c,[9,-11,1,-8,4,-4],null,'#2179a2',2);
  box(c,-13,-32,27,8,4,'#d13e25','#702637',1.5);
  // The head looks down at the line, counter-rotating when he leans back.
  c.translate(r.yaw,-44);c.rotate(-lean*.52+.12*brace+.042*sin(2*time));
  oval(c,-1,0,15.9,15.5,grad(c,-14,31,'#ffe4a0','#f69a55'),ink,1.75);
  oval(c,-13,1,5.4,5.1,'#ffbb77','#743133',1.25);
  path(c,[-14,-10,-9,-11,-8,4,-1,9,9,8,15,3,14,13,8,18,2,21,-6,18,-12,12],grad(c,-8,28,'#b95826','#873332','#572437'),ink,1.15);
  c.save();c.translate((r.yaw-1)*12,0);
  oval(c,13.5,3.5,5.8,4.1,'#ff965e','#763330',1);
  oval(c,13.3,2,2.7,1.3,'#ffe19b');
  oval(c,2,6.3,7.2,2.8,'#cd6725',null,1,-.26);
  oval(c,11.5,7.8,5,2.3,'#bf5425',null,1,.28);
  path(c,[5,11,8,12,11,10],null,'#ffe5ae',1.4);
  c.restore();
  if(r.yaw<.86){
    const x=6+8*r.yaw;
    oval(c,x,-1,4.1,4.5,'#fffbe6');
    oval(c,x+.4,0,2.6,3.5,'#1c2542');oval(c,x+.75,-1.8,1.2,1.2,'#fff');
  }
  c.save();c.translate((r.yaw-1)*12,0);
  if(time%3.79<.094)path(c,[3,0,9,0],null,ink,1.75);
  else{
    oval(c,6,-1,4.05,4.5,'#fffbe6');
    oval(c,7.2,-.3,2.9,3.6,'#1c2542');
    oval(c,8,-1.8,1.15,1.15,'#fff');
  }
  path(c,[2,-7,9,-5+brace*2],null,'#753023',2.3);
  c.restore();
  oval(c,-2,-11,16.3,10,grad(c,-22,21,'#ff8053','#ec3524','#982331'),ink,1.7);
  box(c,-17,-12,35,6,3,'#b72827','#712432',1);
  box(c,7-(1-r.yaw)*15,-10,17,4,2,'#fa4e28','#822936',1.4);
  oval(c,5,-15,4.4,4.4,'#fff4b8','#af331d',1);
  path(c,[2,-15,6,-13,8,-16],null,'#f88c1a',1.45);
  oval(c,-9,-17.5,4,1.1,'#ffb35b',null,1,-.4);
  c.restore();
  stroke(c,[butt,grip],'#331c29',7);
  stroke(c,[butt,grip],'#d38a42',4.5);
  oval(c,grip.x,grip.y,4.6,4,'#ffbf6d','#7c3a34',1.25);
  oval(c,axle.x,axle.y,8.2,8.2,grad(c,axle.y-8,16,'#bce9fb','#3d5872','#17263e'),ink,1.7);
  oval(c,axle.x,axle.y,5.3,5.3,'#203953','#ffbe4a',1.6);
  stroke(c,[axle,crank],'#e3f9ff',2.5);
  arm(c,{x:s.x-6,y:s.y+3},crank,true);
}
export function drawBoat(c,r){
  const {m,y,roll,face,time}=r;
  c.save();c.lineCap='round';c.lineJoin='round';
  c.translate(m,y);c.rotate(roll);
  oval(c,0,4,74,6,'#08354b68');
  path(c,[-75,-36,-44,-27,44,-27,75,-36,58,-7,-53,-7],grad(c,-33,25,'#53253c','#b65d32'),'#583137',2);
  box(c,-50,-30,100,10,2,'#8b4527');
  c.save();c.scale(face,1);captain(c,r);c.restore();
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    box(c,29,-35,28,16,3,'#a35123','#612535',1.5);
    for(let j=0;j<5;j++)box(c,31+j*5,-34,2,13,1,'#e39941');
    box(c,27,-37,32,4,2,'#f1af58','#7f392e',1.2);
    c.restore();
  }
  path(c,[-76,-34,-42,-25,42,-25,76,-34,62,-7,48,3,-47,3,-63,-7],
    grad(c,-31,34,'#ff8a4b','#ea412a','#a42134','#3c213d'),'#56243a',2.15);
  path(c,[-76,-34,-42,-25,42,-25,76,-34],null,'#ffdc86',3.6);
  path(c,[-70,-24,-46,-18,46,-18,70,-24,66,-17,44,-12,-44,-12,-66,-17],'#fffce9');
  path(c,[-61,-8,61,-8,49,2,-48,2],grad(c,-8,11,'#132e4e','#106477'));
  for(const x of [-43,43]){
    oval(c,x,-14,9.3,9.3,'#27304c','#482239',1.3);
    oval(c,x,-14,4.1,4.1,'#9f3023','#4a6181',2.5);
  }
  oval(c,0,-16,10,10,'#f95430','#78333b',1.55);
  oval(c,0,-16,7.5,7.5,null,'#fff6d6',3);
  oval(c,0,-16,4,4,'#572839');
  for(let i=-2;i<=2;i++)oval(c,i*31,1+1.9*sin(time*3+i),15+3*sin(time+i*4),1.6,'#f4ffffbf');
  c.restore();
}
