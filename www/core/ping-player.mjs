import {clamp,grad,box,oval,path} from './arcade.mjs';

const outline='#1d2535',skin='#f3a365';
function limb(c,ax,ay,x,y,w,color=skin){
  const pts=[ax,ay,x,y];
  path(c,pts,null,outline,w+3);
  path(c,pts,null,'#ac543b',w);
  path(c,[ax,ay-w*.1,x,y-w*.1],null,color,w*.79);
  path(c,[ax,ay-w*.24,x,y-w*.24],null,'#ffdb9977',w*.23);
}
function band(c,x,y,u,v,k){
  c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x));c.scale(k,k);
  box(c,-9,-22,36,44,7,grad(c,-22,44,'#3aaccf','#134a9e','#101f48'),outline,2);
  for(const a of [-2,6])box(c,a,-21,4,42,1,'#a5f2f6');
  c.restore();
}
// Back player is positioned from the racket shoulder. The rear arm and
// torso sit behind the table, the playing arm crosses over its edge.
export function opponent(c,base,size,clock,look,level,palm,release){
  const k=size*1.48,x=base.x+43*k,y=base.y-72*k+Math.sin(clock*3)*2*k;
  const accent=['#ff7947','#15bfbe','#ff5264'][(level-1)%3];
  c.save();c.translate(x,y);c.scale(k,k);
  limb(c,38,10,58,34,18);
  let readyHand;
  if(palm&&release<1){
    const u=(palm.x-x)/k,v=(palm.y-y)/k;
    const px=u+36*release,py=v+12*release;
    limb(c,58,34,px+15,py+9,14);
    readyHand={x:px,y:py};
  }else{
    limb(c,58,34,77,9,14);
    oval(c,78,6,10,11,skin,outline,2);
    for(let i=0;i<3;i++)oval(c,73+i*5,2+i,3.3,5,'#ffd099','#c86548',1);
  }
  path(c,[-23,-8,-47,1,-58,26,-39,36,-35,86,37,86,34,28,56,18,43,0,15,-10],grad(c,-7,88,'#288ad1','#164c9c','#0d2247'),outline,3);
  path(c,[-31,9,-8,27,40,8,30,27,-9,44,-32,26],accent);
  path(c,[-31,9,-8,27,40,8],null,'#ffefdb',3);
  path(c,[15,-7,40,0,53,18,39,24],null,'#67daf4',3);
  path(c,[-17,-12,-13,1,0,13,13,-1,15,-12],skin,outline,2);
  path(c,[-22,-9,-3,9,-10,16,-29,-3, -23,-9], '#101e42');
  path(c,[24,-9,2,9,10,16,29,-3], '#101e42');
  c.save();c.translate(look*4,-32);c.rotate(look*.08);
  for(const side of [-1,1])oval(c,side*27,4,7,9,skin,outline,2.2);
  c.beginPath();c.moveTo(-27,-16);c.bezierCurveTo(-31,13,-15,30,0,31);
  c.bezierCurveTo(17,29,28,15,27,-16);c.closePath();
  c.fillStyle=grad(c,-16,46,'#e88c64','#ffcc90','#f6ac73');c.fill();
  c.strokeStyle=outline;c.lineWidth=2;c.stroke();
  path(c,[-26,4,-35,-20,-26,-18,-33,-32,-10,-30,-4,-43,5,-35,24,-38,19,-31,34,-22,28,1,18,-13,-3,-10,-1,-18,-23,-9],
    grad(c,-42,42,'#375788','#1d2b47','#151d2b'),outline,2.3);
  path(c,[-19,-25,-5,-27,0,-34,0,-26,15,-31],null,'#537a9f',2.5);
  path(c,[-30,-17,-8,-15,28,-20,29,-9,3,-5,-29,-7],accent,outline,2);
  path(c,[-27,-13,-6,-11,25,-16],null,'#fff6cc',2);
  for(const side of [-1,1]){
    const a=side*11;
    oval(c,a,7,6.4,7.4,'#fff8ed');
    oval(c,a+look*3,8,3.9,6,outline);
    oval(c,a+look*3-1,6.5,1.5,1.5,'white');
    path(c,[side*19,-1,side*5,3],null,outline,3.6);
  }
  path(c,[-5,21,0,20,6,20],null,'#6e3030',2);
  path(c,[-1,10,-3,14,0,15],null,'#cd7951',1.6);
  c.restore();
  if(readyHand)servingHand(c,readyHand,-1,size/k,0);
  c.restore();
  return {x:x-39*k,y:y+21*k,k};
}

// Position the wrist in the same tilted, rolled plane as the wooden grip.
export function wrist(p){
  const u=-96*Math.sin(p.angle),v=96*Math.cos(p.angle);
  return {x:p.x+p.size*(Math.cos(p.yaw)*u-Math.sin(p.yaw)*Math.sin(p.pitch)*v),
    y:p.y+p.size*Math.cos(p.pitch)*v};
}
export function forearm(c,p,rival){
  const hand=wrist(p),k=p.size;
  if(rival){
    const elbow={x:(rival.x+hand.x)/2-28*k,y:Math.max(hand.y,rival.y)+19*k};
    limb(c,rival.x,rival.y,elbow.x,elbow.y,34*k);
    limb(c,elbow.x,elbow.y,hand.x,hand.y,30*k);
    band(c,hand.x-28*k,hand.y+10*k,elbow.x,elbow.y,k*.8);
    return;
  }
  // The forearm widens gradually from the wrist towards the elbow,
  // which is behind the player's end of the table and outside the frame.
  const theta=clamp(.58-.31*Math.sin(p.angle),.25,.84);
  const h=(712-hand.y)/Math.cos(theta);
  c.save();c.translate(hand.x,hand.y);c.rotate(-theta);c.scale(k,1);
  c.beginPath();c.moveTo(-16,0);
  c.bezierCurveTo(-19,h*.4,-44,h*.54,-37,h);c.lineTo(37,h);
  c.bezierCurveTo(46,h*.67,22,h*.36,18,0);c.closePath();
  const skinLight=c.createLinearGradient(-32,0,36,0);
  for(const [u,color] of [[0,'#b8553c'],[.25,'#e58851'],[.44,'#ffaf69'],[.72,'#ffcb86'],[.73,'#f6a261'],[1,'#ab483b']])skinLight.addColorStop(u,color);
  c.fillStyle=skinLight;c.fill();c.lineWidth=3;c.strokeStyle=outline;c.stroke();
  c.restore();
  band(c,hand.x+Math.sin(theta)*43*k,hand.y+Math.cos(theta)*43*k,hand.x+Math.sin(theta)*h,hand.y+Math.cos(theta)*h,k*1.25);
}
export function grip(c,side){
  c.save();c.scale(side,1);
  oval(c,5,92,25,30,grad(c,61,60,'#ffda9d','#ffa267','#bd5c45'),outline,2.7);
  for(let i=0;i<3;i++){
    const y=70+14*i;
    box(c,-19+i*1.7,y,31-i,15,7,grad(c,y,15,'#ffe2b4','#f7ab70','#d4734c'),'#8e4538',1.4);
  }
  limb(c,17,84,9,59,16);
  oval(c,10,61,5,7,'#ffd3ad');
  // The index finger rests along the rubber edge, not upright across it.
  path(c,[21,77,20,55,14,40,-12,39,-22,32],null,outline,15);
  path(c,[21,77,20,55,14,40,-12,39,-22,32],null,'#f9ad6c',11);
  path(c,[-11,36,13,38],null,'#ffdbab',3);
  c.restore();
}
export function servingHand(c,p,side,k,release){
  const x=p.x-side*release*64*k,y=p.y+release*245;
  c.save();c.translate(x,y);c.scale(side*k,k);
  if(side>0){
    limb(c,-34,21,-154,345,49);
    band(c,-53,66,-110,200,1.16);
  }
  oval(c,-12,14,35,14,skin,outline,2);
  for(let i=3;i>=0;i--){
    const u=-18+i*6,v=4+i*5;
    path(c,[u,v,u+31,v-1,u+44-i*2,v-5],null,'#813e36',12);
    path(c,[u,v,u+31,v-1,u+44-i*2,v-5],null,i===0?'#ffcf95':'#ef9b61',9);
  }
  limb(c,-32,15,-9,8,15);
  c.restore();
}
