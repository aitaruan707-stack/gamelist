import {clamp,grad,glow,box,oval,path,rng,scenery,star} from './arcade.mjs';

const horizon=96,water=128,height=650;
const sunX=w=>w*.5+Math.max(104,w*.225);
function cloud(c,x,y,r,random){
  c.save();c.translate(x,y);c.scale(r,r);
  for(let i=0;i<6;i++){
    const k=Math.sin(Math.PI*i/6),size=4+random()*10+k*9;
    oval(c,i*14-34,-size*.48,size*1.23,size,grad(c,-size*1.47,size*2,'#fffef2','#fffaec','#a7e5ff'));
  }
  oval(c,4,1,53,5,grad(c,-3,10,'#fffaee','#d4f1ff'));
  oval(c,-19,7,43,1,'#fffff19a');
  c.restore();
}
function beacon(c,x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);
  path(c,[-7,0,-4,-28,4,-28,7,0],'#fff1cd','#477693',1);
  path(c,[-6,-8,-5,-16,5,-16,6,-8],'#ee5b42');
  path(c,[1,-28,4,-28,7,0,2,0],'#58486b54');
  box(c,-3,-23,2,4,1,'#184e70');
  box(c,-4,-35,8,7,1,'#ffefa5','#30556b',1.4);
  box(c,-7,-29,14,3,1,'#315d78');
  path(c,[-6,-35,0,-40,6,-35],'#f25c3b','#913e3a',.8);
  box(c,-.7,-42,1.4,4,.5,'#9c4735');
  oval(c,-1,-32,10,10,glow(c,-1,-32,10,'#ffffd9','#ffed9320','#fff9a700'));
  box(c,5,-7,11,7,1,'#ffe8c3');
  path(c,[3,-6,6,-11,15,-11,18,-6],'#c24537');
  box(c,9,-5,3,5,.5,'#424462');
  c.restore();
}
function palm(c,x,y,s,lean){
  c.save();c.translate(x,y);c.scale(s,s);c.rotate(lean);
  c.beginPath();c.moveTo(-2,0);c.quadraticCurveTo(-4,-15,0,-30);
  c.quadraticCurveTo(-1,-14,2,0);c.fillStyle='#754c36';c.fill();
  c.translate(0,-29);
  for(const a of [-1.98,-1.41,-.93,-.31,.66,1.24,1.8]){
    c.save();c.rotate(a);
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(3,-13,12,-15);
    c.quadraticCurveTo(9,-11,0,0);c.fillStyle=a<0?'#198668':'#126461';c.fill();
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(1,-12,12,-15);
    c.quadraticCurveTo(1,-14,0,0);c.fillStyle='#a3d456';c.fill();
    c.restore();
  }
  c.restore();
}
function island(c,w,right,rand){
  const len=Math.min(w*.5-93,w*.165+24),s=clamp(len/142,.74,1.07);
  c.save();
  if(right){c.translate(w,0);c.scale(-1,1);}
  const y=horizon+5;
  path(c,[0,y,0,y-17,len*.28,y-20,len*.53,y-13,len*.86,y-6,len,y],grad(c,y-20,21,'#70b790','#348378','#29546a'));
  if(!right)beacon(c,len*.4,y-15,len<270?.72:s);
  else {
    palm(c,len*.26,y-11,s,.4);
    palm(c,len*.21,y-13,.67*s,-.22);
    palm(c,len*.45,y-8,s*.7,.66);
  }
  for(let i=0;i<len;i+=7){
    const r=(.45+rand()*.55)*(14-i/len*11);
    const b=y-3-(1-i/len)*9;
    oval(c,i,b,r*1.23,r,grad(c,b-r,r*2,'#bee864','#45b26d','#176e65'));
    oval(c,i+3,b-r*.69,r*.59,r*.3,'#d4f68d7a');
  }
  path(c,[0,y-3,len*.51,y-5,len*.66,y-3,len*.9,y-4,len+10,y-1,len*.58,y+1,0,y+3],'#ffdc92');
  path(c,[0,y+1,len*.37,y,len*.73,y+1,len+11,y-1,len*.79,y+2,0,y+4],'#fffad8');
  for(let i=0;i<6;i++){
    const x=rand()*len,r=2+rand()*5;
    oval(c,x,y,r*1.4,r*.74,'#386c7d');
    oval(c,x+1,y-r*.43,r*.96,r*.32,'#80b6a3');
  }
  for(let i=0;i<len*.28;i++)oval(c,rand()*len,y+3+rand()*11,2+rand()*12,.8,'#0a776d42');
  c.restore();
}
function sky(c,w){
  const rand=rng(361),sx=sunX(w),sy=w<535?74:63;
  c.fillStyle=grad(c,0,horizon,'#1f98f5','#6ed9ff','#bdefff','#ffe7ad');c.fillRect(0,0,w,horizon+1);
  for(let i=0;i<w+140;i+=87+rand()*116)cloud(c,i,21+rand()*42,.31+rand()*.65,rand);
  c.fillStyle=glow(c,sx,sy,125,'#ffffce','#fff18b8c','#fff4b900');c.fillRect(sx-125,0,250,horizon);
  oval(c,sx,sy,17,17,'#fffcc1');
  oval(c,sx,sy,14,14,'#fffef0');
  for(let i=0;i<7;i++)oval(c,sx+rand()*58-29,sy+9+rand()*15,4+rand()*27,.75,'#ffffe484');
  for(let j=0;j<2;j++){
    const step=j?42:72;
    for(let x=-step;x<w+step;x+=step*(.65+rand()*.4)){
      const h=(j?3:5)+rand()*(j?14:28);
      const y=horizon-h*(Math.abs(x-sx)<63?.22:.68+.26*Math.sin(x*.027));
      path(c,[x-step,97,x-step*.53,y+8,x-step*.36,y+10,x-step*.12,y,
        x+step*.06,y-1,x+step*.48,y+10,x+step*.65,y+7,x+step,97],
        grad(c,y-1,h+2,...(j?['#53b3bf','#78d1ce']:['#8dc4d5','#bfe3dd'])));
      path(c,[x-step*.11,y,x,y-1,x+step*.4,y+12,x+step*.11,y+7,x-step*.26,y+13],'#fffacc3b');
    }
  }
  c.fillStyle=grad(c,horizon,32,'#51d9de','#139dc4','#087fb2','#16bad2');
  c.fillRect(0,horizon,w,33);
  c.fillStyle='#e9ffce';c.fillRect(0,horizon,w,.8);
  for(let i=0;i<w*.62;i++){
    const h=rand(),x=rand()*w,y=horizon+30*h;
    oval(c,x,y,2+rand()*13,.3+h*.5,Math.abs(x-sx)<18+25*h?'#ffeaaec4':i%3?'#d8ffff5d':'#005e994a');
  }
  island(c,w,false,rand);island(c,w,true,rand);
}
function reef(c,w,image){
  const h=height-water;
  if(image?.naturalWidth){
    // Preserve both coral ledges on narrow phones. The open middle of the
    // water takes most of the horizontal stretch on a wide screen.
    const a=Math.min(w*.20,138);
    const source=[0,207,1143,1350],dest=[0,a,w-a,w];
    for(let i=0;i<3;i++){
      c.drawImage(image,source[i],0,source[i+1]-source[i],760,dest[i],water,dest[i+1]-dest[i]+.6,h);
    }
  }else{
    c.fillStyle=grad(c,water,h,'#42e6ef','#068fd2','#133a91','#171760');c.fillRect(0,water,w,h);
  }
  c.fillStyle=grad(c,water,h,'#1678a500','#074d9c14','#122e8b18','#07195648');
  c.fillRect(0,water,w,h);
}
function currents(c,w,t){
  const sx=sunX(w);
  c.save();
  // Surface glitter sits behind the boat. The refracted light fades before
  // reaching the deep reef so it never whites out the collectible fish.
  c.fillStyle=grad(c,water,255,'#daffea16','#9cfdf009','#5aefff00');
  for(let x=-54;x<w+48;x+=59){
    const p=t*.67+x*.078,a=x+9*Math.sin(p)+14*Math.sin(x*.354),b=a+(a-w*.5)*.14+30*Math.sin(.37*p);
    const r=10+8*Math.sin(p*.74);
    path(c,[a,water,a+r,water,b+r*2,381,b-6,381],c.fillStyle);
  }
  for(let i=0;i<23;i++){
    const p=t*2+i*1.61;
    const y=99+(i*13.33)%27,x=sx+(10+y-96)*Math.sin(i*12.23+.21*Math.sin(p));
    oval(c,x,y,5+4*Math.cos(p),.73,'#fff9bfb5');
    if(i%8===0)star(c,x,y,2.25+1.95*Math.cos(p),'#fffdd6');
  }
  for(let j=0;j<3;j++){
    c.beginPath();
    for(let x=-6;x<w+12;x+=10){
      const y=water+j*2+1.43*Math.sin(x*.079+t*2.1+j*.45)+.78*Math.sin(x*.17-t*2.6);
      if(x<0)c.moveTo(x,y);else c.lineTo(x,y);
    }
    c.lineWidth=j===0?2.3:1.2;c.strokeStyle=['#edffffed','#affdf6a6','#fafddd5a'][j];c.stroke();
  }
  for(let i=0;i<w/18;i++){
    const p=i*3.14+t*.94,x=(i*73.3+Math.sin(p)*12)%w,y=water+8+(i*31)%41;
    oval(c,x,y,7+5*Math.sin(p),.84,'#efffff38',null,0,.06*Math.sin(i*14.8+t));
  }
  for(let i=0;i<Math.min(145,w*.108);i++){
    const bubble=i%5===0,speed=bubble?16+i%16:3+i%8;
    const y=height-(i*139.77+t*speed)%509;
    const x=w*((i*.618034+.02)%1)+5*Math.sin(i+y*.038+t*.74);
    const r=bubble?1.3+1.8*(i%7)/6:.48+.46*Math.sin(i+1.6*t);
    c.globalAlpha=clamp((y-143)/48,0,1)*.54;
    if(bubble){
      oval(c,x,y,r,r*1.06,'#aefff515','#c7ffff95',.7);
      oval(c,x-r*.33,y-r*.44,r*.32,r*.24,'#eeffffd0');
    }else oval(c,x,y,r,r,'#c7fffbca');
  }
  c.restore();
}
export function createBay(){
  const image=typeof Image==='undefined'?null:new Image();
  if(image){image.decoding='async';image.src=new URL('../assets/fishing-scene.webp',import.meta.url).href;}
  const paint=(c,w)=>{sky(c,w);reef(c,w,image);};
  let base,ready;
  return (c,w,t=0)=>{
    c.save();
    if(typeof document==='undefined'||!c.getTransform)paint(c,w);
    else{
      if(!base||ready!==image?.naturalWidth){ready=image?.naturalWidth;base=scenery(paint);}
      base(c,w,height);
    }
    currents(c,w,t);
    c.restore();
  };
}
