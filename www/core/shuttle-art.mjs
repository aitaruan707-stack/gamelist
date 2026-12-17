import {grad,glow,box,path,oval,tau,clamp} from './arcade.mjs';
import {joint,mix} from './shuttle-rig.mjs';

const {sin,cos,abs}=Math;
const ink='#142040',skin='#ffb37e',peach='#ffdeae';
const mint=['#98fff1','#13dbbb','#087996','#143776','#ff6359'];
const violet=['#ffe27b','#9960ff','#5540cb','#262766','#ffd347'];
function pipe(c,a,b,w,col){
  path(c,[a.x,a.y,b.x,b.y],null,col,w);
}
function segment(c,a,b,w,col){
  pipe(c,a,b,w+2.9,ink);pipe(c,a,b,w,col);
}
const pos=(x,y)=>({x,y});
const part=(a,b,k)=>pos(mix(a.x,b.x,k),mix(a.y,b.y,k));
function facePath(c){
  c.beginPath();c.moveTo(-16.5,0);
  c.bezierCurveTo(-16.5,-6,-8,-12.5,2,-12.5);
  c.bezierCurveTo(12,-12.5,17,-8,17,0);
  c.bezierCurveTo(17,8,12,12.5,2,12.5);
  c.bezierCurveTo(-8,12.5,-16.5,6,-16.5,0);c.closePath();
}
function hoop(c,r,colors,boost){
  const tint=r.power||boost?'#fff66a':colors[0];
  if(r.power||boost)oval(c,0,0,28,26,glow(c,0,0,28,r.power?'#ff9b36d6':'#74fcff94','#a5ffff00'));
  c.save();
  // The longitudinal axis follows the shaft. Roll the two transverse
  // axes about it together, including the string bed and the frame edge.
  c.transform(1,0,r.yaw,r.twist,0,0);
  facePath(c);c.fillStyle='#15294b42';c.fill();
  c.save();c.clip();
  for(let j=-3;j<=3;j++)path(c,[-18,j*3.1,19,j*3.1],null,'#efffffda',.76);
  for(let i=-4;i<=4;i++)path(c,[i*3.34,-14,i*3.34,14],null,'#ebfaffbd',.8);
  c.restore();
  facePath(c);c.strokeStyle='#09162e';c.lineWidth=4.6;c.stroke();
  facePath(c);c.strokeStyle=grad(c,-13,26,'#ffffff',tint,'#a6cdff','#496292',tint);c.lineWidth=2.55;c.stroke();
  for(const sign of [-1,1]){
    c.beginPath();c.moveTo(-12,7*sign);c.quadraticCurveTo(-8,11*sign,-4,11.8*sign);
    c.strokeStyle=r.power?'#ff8620':colors[2];c.lineWidth=2.4;c.stroke();
    path(c,[10,11*sign,13.4,8.8*sign],null,colors[4],2.2);
  }
  c.restore();
}
function racket(c,r,colors,boost){
  c.save();c.translate(r.grip.x,r.grip.y);c.rotate(r.angle);
  const bend=sin(r.follow*Math.PI)*2.5*(r.over?-1:1);
  // The tapered shaft flexes between the throat and handle, never away from either.
  c.beginPath();c.moveTo(6,0);c.quadraticCurveTo(20,bend,32,0);
  c.lineWidth=3.25;c.strokeStyle=ink;c.stroke();
  c.lineWidth=1.28;c.strokeStyle='#d1edff';c.stroke();
  path(c,[13,bend*.32,16,bend*.44],null,colors[1],1.6);
  box(c,-10.7,-2.65,21,5.3,1.6,'#213658','#08152e',1.45);
  for(let j=-9;j<10;j+=3.1)path(c,[j,-2,j+1.7,2],null,'#83a8be',.9);
  box(c,-11.5,-3,2.8,6,1,colors[0],ink,1);
  path(c,[8,-3,12,-1,12,1,8,3],colors[4],ink,1);
  c.translate(47,0);hoop(c,r,colors,boost);c.restore();
  c.save();c.translate(r.grip.x,r.grip.y);c.rotate(r.angle*.73);
  box(c,-6,-6,12,12,5,skin,ink,1.45);
  for(let i=-1;i<=1;i++)path(c,[i*2.6-1,1,i*2.6,4],null,'#b96541',.74);
  oval(c,2,-3,5,2.9,peach,'#ad6045',.75,.37);
  c.restore();
}

function shoes(c,x,y,angle,colors){
  c.save();c.translate(x,y);c.rotate(angle);
  path(c,[-8,-9,-3,-7,3,-10,7,-5,14,-4,16,0,14,3,-7,3,-9,0],
    grad(c,-10,14,'#ccfbff','#fff','#9fbedf'),ink,1.65);
  path(c,[-8,0,2,1,14,0,14,3,-7,3],colors[1],ink,1);
  path(c,[-5,-5,0,-3,7,-5],null,colors[2],1.55);
  path(c,[3,-8,1,-5,6,-6],null,'#fff',1);
  c.restore();
}
function leg(c,r,sign,colors){
  const stride=r.run*sign,fore=sign>0;
  const hip=pos(r.hip.x+sign*6,r.hip.y);
  const land=r.lunge*(fore?11:13);
  const lifted=Math.max(0,stride)*12+Math.min(1,r.lift/14)*(fore?3:14);
  const ankle=pos(sign*(16+land)+r.run*sign*15+(fore?4:-4)*r.follow,-6-lifted);
  if(!fore)ankle.x=Math.max(ankle.x,11-r.space);
  const knee=joint(hip,ankle,22,-1);
  segment(c,knee,ankle,9,skin);
  pipe(c,part(knee,ankle,.48),ankle,9,'#f0faff');
  pipe(c,part(knee,ankle,.52),part(knee,ankle,.62),9.4,colors[2]);
  segment(c,hip,knee,11,skin);
  segment(c,hip,part(hip,knee,.69),15,fore?'#193664':'#162748');
  pipe(c,part(hip,knee,.49),part(hip,knee,.57),14.7,colors[1]);
  shoes(c,ankle.x,ankle.y+2,lifted*.033,colors);
}
function arm(c,a,e,b,colors,back){
  const end=part(a,e,.64);
  segment(c,a,e,9,skin);
  segment(c,a,end,12,back?colors[2]:colors[1]);
  pipe(c,part(a,e,.46),part(a,e,.56),11.8,colors[0]);
  segment(c,e,b,8.6,skin);
  oval(c,e.x,e.y,4.1,4.1,skin);
  pipe(c,part(e,b,.2),part(e,b,.75),2.9,peach);
  pipe(c,part(e,b,.51),part(e,b,.74),10,colors[2]);
  pipe(c,part(e,b,.6),part(e,b,.67),10,colors[0]);
  if(back)oval(c,b.x,b.y,5.6,5.1,skin,ink,1.5);
}
function jersey(c,r,colors){
  c.save();c.translate(r.hip.x,r.hip.y);c.rotate(r.lean);
  box(c,-13,-8,26,11,4,'#16274c',ink,1.5);
  path(c,[-14,-32,-5,-35,6,-34,15,-29,12,-16,14,-3,1,0,-14,-2,-13,-14,-17,-27],
    grad(c,-32,33,colors[1],colors[2],colors[3]),ink,1.8);
  path(c,[-14,-26,-12,-19,6,-8,13,-9,12,-14,3,-14],colors[1]);
  path(c,[-9,-30,5,-21,13,-27],null,colors[0],2.8);
  path(c,[-10,-12,-10,-5,-5,-4],null,'#a9faff50',2);
  path(c,[-6,-34,4,-25,11,-32],skin,ink,1.1);
  c.restore();
}
function head(c,r,colors){
  const home=r.side===1,t=r.now;
  c.save();c.translate(r.hip.x+sin(r.lean)*38+2,r.hip.y-cos(r.lean)*48);
  c.rotate(r.look+r.lean*.33);
  if(home){
    c.save();c.translate(-16,-8);c.rotate(.25*r.run-.32*r.follow+.09*sin(t*7));
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-13,-13,-22,3,-19,12);
    c.quadraticCurveTo(-18,17,-26,18);c.bezierCurveTo(-10,22,-9,11,-5,7);
    c.closePath();c.fillStyle=grad(c,-8,23,'#673056','#351e48','#251d39');c.fill();c.strokeStyle=ink;c.lineWidth=1.7;c.stroke();
    path(c,[-7,-2,-13,1,-16,8],null,'#9a456d',2);
    oval(c,-2,1,4.8,5.6,colors[4],ink,1.4);c.restore();
  }
  oval(c,0,-2,17.5,19,grad(c,-20,25,'#674366','#381f40'),ink,2.1);
  c.beginPath();c.moveTo(-11,-12);c.quadraticCurveTo(17,-17,17,-5);
  c.lineTo(17,1);c.lineTo(20,5);c.lineTo(17,7);
  c.quadraticCurveTo(15,18,5,17);c.quadraticCurveTo(-9,16,-11,7);c.closePath();
  c.fillStyle=grad(c,-12,30,'#e38b59','#ffc285','#ffd49a');c.fill();c.strokeStyle=ink;c.lineWidth=1.6;c.stroke();
  path(c,[-15,-8,3,-15,11,-10,2,-4,-2,-8,-9,4,-11,0,-12,8,-16,4],'#462346');
  oval(c,-10,5,4.7,5.5,skin,ink,1.1);oval(c,-10,5,1.7,1.9,'#c96a4d');
  oval(c,5,8,4.6,2,'#f576616f');
  if((t+(home?0:2.4))%4.1<.075&&r.swing<0)path(c,[6,2,13,2],null,ink,1.8);
  else{
    oval(c,10,1,4.2,5.5,'#fff7ec');
    oval(c,11,1+5*r.look,3.3,4.6,'#2b1931');
    oval(c,12,-.9+5*r.look,1.15,1.5,'white');
    path(c,[5,-6,13,-4+r.follow],null,'#613043',2);
  }
  path(c,[9,11,13,10.3],null,'#ab4c37',1.3);
  if(home){
    c.beginPath();c.moveTo(-18,-10);c.bezierCurveTo(-17,-28,10,-29,17,-12);c.closePath();
    c.fillStyle=grad(c,-23,15,colors[0],colors[1],colors[2]);c.fill();c.strokeStyle=ink;c.lineWidth=1.7;c.stroke();
    path(c,[1,-22,7,-18,10,-12],null,'#fff9d879',1.3);
    box(c,-18,-13,38,5.6,2.6,colors[1],ink,1.3);
    box(c,8,-11,19,4,2,colors[0],ink,1.25);
  }else{
    path(c,[-17,-11,-21,-20,-11,-17,-12,-27,0,-22,6,-28,16,-21,20,-12,14,-5,5,-11,-8,-3],
      grad(c,-27,19,'#71498d','#432654','#222147'),ink,1.8);
    path(c,[-8,-20,-3,-16,3,-21],null,'#98629f',2.3);
    box(c,-18,-13,37,6,2,grad(c,-13,7,'#ffffbb','#ffbd33'),ink,1.45);
    path(c,[-17,-11,-28,-14,-23,-7,-29,-3,-16,-6],colors[0],ink,1.3);
  }
  c.restore();
}

export function athlete(c,r,{boost,power}){
  const colors=r.side===1?mint:violet;
  c.save();c.translate(r.base.x,r.base.y);c.scale(r.k,r.k);
  const shade=clamp(1-r.lift/75,.45,1);
  oval(c,0,0,39,9,glow(c,0,0,40,'#0718358c','#05163c00'));
  c.save();c.globalAlpha=shade;oval(c,0,0,26,4,'#0f294189');c.restore();
  if(boost)oval(c,0,0,39,9,null,'#9bffff',1.7);
  c.restore();
  c.save();c.translate(r.origin.x,r.origin.y);c.scale(r.side*r.k,r.k);
  c.lineCap='round';c.lineJoin='round';
  leg(c,r,-1,colors);leg(c,r,1,colors);
  const start=pos(r.shoulder.x-(r.serve?7:15),r.shoulder.y);
  const rear=joint(start,r.free,23,r.serve?1:-1);
  arm(c,start,rear,r.free,colors,true);
  jersey(c,r,colors);head(c,r,colors);
  arm(c,r.shoulder,r.elbow,r.grip,colors,false);
  racket(c,r,colors,power);
  c.restore();
}
