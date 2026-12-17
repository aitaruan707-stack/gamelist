import {campaign,viewport,landscape,grad,glow,box,oval,path,label,clamp,rng,star} from '../core/arcade.mjs';
export const items={en:['Hint','Lift','Print']};
export const help={en:'Match the postcard by tapping seals or dragging them onto paper. Drag away to cancel. Slide across the sample to compare it against your ink. Lay tape to protect ink, then swipe the strip to peel. Reset a print for free.'};
// Primitives are expressed on a 100-unit paper square. Both rendering and the
// order solver use the same stencil definitions, including their cutouts.
const C=(x,y,r)=>[x,y,r],R=(a,b,c,d)=>[a,b,c,b,c,d,a,d];
// Circles are clockwise on Canvas. Give every polygon the same winding so
// intersections on one die print as a union, just like the order solver.
function T(...p){
  let area=0;
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)area+=p[j]*p[i+1]-p[i]*p[j+1];
  if(area>=0)return p;
  const points=[];
  for(let i=p.length-2;i>=0;i-=2)points.push(p[i],p[i+1]);
  return points;
}
const scenes=[
  ['First light',[C(61,37,29)],[T(3,86,45,24,95,86)],[T(5,86,26,54,58,86)],[T(38,34,45,24,55,36,49,32,44,38)],[R(6,82,94,88)]],
  ['Little fox',
    [T(9,9,26,17,37,25,63,25,74,17,91,9,87,47,95,59,86,60,92,68,72,78,50,89,28,78,8,68,14,60,5,59,13,47)],
    [T(8,58,22,55,31,55,39,57,45,60,50,65,55,60,61,57,69,55,78,55,92,58,84,59,89,68,72,78,50,89,28,78,11,68,16,59),
      T(15,18,31,28,18,39),T(85,18,69,28,82,39)],
    [C(32,49,5.2),C(68,49,5.2),T(43,64,45,62,55,62,57,64,55,68,51,71,51,74,55,76,60,73,59,76,55,78,50,76,45,78,41,76,40,73,45,76,49,74,49,71,45,68)],
    [T(18,23,26,28,20,34),T(82,23,74,28,80,34),T(46,25,50,19,54,25,50,36)],
    [C(25,61,4),C(75,61,4)]],
  ['Homeward',[C(36,36,27)],[T(8,64,92,64,76,85,24,85)],[T(20,60,49,13,49,60),T(53,20,82,60,53,60)],[R(51,29,57,66),R(6,81,94,90)],[C(29,72,4),C(47,72,4),C(65,72,4)]],
  ['Dahlia',[C(50,31,21),C(69,50,21),C(50,69,21),C(31,50,21)],[C(50,50,24)],[C(50,50,13)],[C(45,45,6),C(57,53,4),C(45,58,3)],[T(13,14,41,21,27,32),T(87,86,60,79,72,66)]],
  ['Lanterns',[C(35,44,23),C(70,57,19)],[R(24,19,46,26),R(24,63,46,70),R(58,36,82,42),R(58,72,82,79)],[R(32,67,38,84),R(67,73,73,92)],[C(26,39,7),C(62,55,6)],[R(12,46,57,51),R(51,61,89,66)]],
  ['Goldfin',[T(8,24,40,47,8,76),C(58,51,33)],[T(27,21,69,20,45,50),T(27,81,69,80,45,55)],[C(73,44,8)],[C(75,42,4),C(83,18,6),C(65,9,3)],[C(38,44,10),C(53,60,6)]],
  ['Blue night',[C(45,48,36)],[C(58,39,24)],[T(5,77,31,62,64,72,95,52,95,87,5,87)],[C(46,34,4),C(61,26,6),C(73,45,3)],[R(18,75,80,80)]],
  ['Forest cap',[R(35,39,64,87)],[C(50,40,35),R(10,33,90,53)],[C(32,34,9),C(51,19,7),C(68,38,11)],[C(43,67,3),C(57,67,3)],[R(12,84,87,91),C(21,83,7),C(75,83,9)]],
  ['Sky festival',[C(49,38,32),T(19,47,79,47,59,78,40,78)],[R(36,75,62,90)],[C(49,38,18)],[C(49,38,9),C(18,63,7),C(85,25,6)],[T(8,76,29,89,8,89),R(37,79,63,83)]],
  ['Ridge line',[C(65,35,25)],[T(4,84,28,23,64,84)],[T(31,84,67,32,94,84)],[T(16,54,28,22,46,54,28,45),T(54,52,67,32,78,52,64,47)],[R(7,82,93,89),C(21,81,8)]],
  ['Old mill',[C(61,39,26)],[T(29,86,42,39,58,39,71,86)],[T(25,45,50,22,75,45),R(45,67,55,86)],[T(14,15,39,16,50,44,20,32),T(86,73,61,72,50,44,80,56),T(80,8,78,33,50,44,62,14),T(20,80,22,55,50,44,38,74)],[C(50,44,11),R(10,83,90,90)]],
  ['Snowy owl',[C(50,51,36)],[C(35,43,21),C(65,43,21)],[C(35,43,13),C(65,43,13)],[C(32,38,4),C(62,38,4),T(43,54,57,54,50,66)],[R(16,80,84,86),C(39,82,6),C(61,82,6)]],
  ['Sundae',[T(23,46,77,46,51,92)],[C(32,39,19),C(68,39,19)],[C(50,28,22)],[C(39,27,5),C(48,19,4),C(75,36,5)],[R(35,57,66,62),R(41,67,60,72)]],
  ['At sea',[C(39,39,28)],[T(31,86,40,22,60,22,69,86)],[R(31,24,69,31),T(27,19,50,5,73,19),R(42,68,58,86)],[R(38,38,62,46),R(35,54,65,62)],[C(19,85,12),C(40,83,13),C(64,84,12),C(81,86,10)]],
  ['Paper wings',[T(49,47,9,15,15,60,48,67),T(51,47,91,15,85,60,52,67)],[C(32,65,18),C(68,65,18)],[R(46,34,54,76),C(50,30,7)],[C(29,45,9),C(71,45,9),C(31,69,7),C(69,69,7)],[C(27,42,4),C(69,42,4),C(50,31,3)]],
  ['Oasis',[C(49,46,38)],[T(14,83,51,64,86,83,86,90,14,90)],[R(44,24,53,76)],[T(8,38,31,16,50,28,28,30),T(50,28,68,12,91,39,69,29),T(51,24,38,22,21,60),T(50,26,65,23,74,54)],[C(44,32,6),C(55,32,6),C(49,39,5)]],
  ['Signal',[R(16,21,84,84)],[C(40,52,21),R(66,36,76,67)],[C(40,52,15),C(71,42,7),C(71,61,7)],[C(40,52,7),R(24,16,61,24)],[R(20,76,80,80),R(35,50,45,53)]],
  ['Skyward',[C(32,32,22),C(78,48,12)],[T(18,79,31,50,69,50,82,79,50,67)],[T(31,66,35,26,50,6,65,26,69,66)],[C(50,37,11),T(39,66,50,92,61,66)],[C(50,37,6),T(44,66,50,81,56,66)]],
  ['Poppy',[R(47,42,53,91),T(50,87,18,62,42,67),T(50,83,67,61,85,61)],[C(31,33,21),C(69,33,21)],[C(50,32,26),C(50,47,18)],[C(50,37,14)],[C(44,34,4),C(55,33,4),C(50,43,4)]],
  ['Solstice',[C(50,50,39)],[T(5,51,50,6,95,51,50,94)],[C(50,50,32)],[C(60,40,20)],[C(55,36,4),C(67,46,5),C(39,69,6)]]
];
const palettes=[['#f8ac36','#e54b45','#235274','#078987','#153556'],['#eb6842','#ffce65','#162f53','#a63354','#fb9391'],['#ffba52','#156e94','#f0534a','#253562','#ffc457'],['#ec5686','#f89447','#ffdb58','#8b405b','#278878'],['#e75b38','#21465a','#ffa523','#ffc849','#a02e49']];
export const stages=campaign((level,ch)=>{
  const [title,...raw]=scenes[(level-1)%scenes.length],rand=rng(level*9767);
  const n=level===1?2:level<=10?3:level<=24?4:5;
  const parts=raw.slice(0,n);
  // Keep the palm trunk visible on both sides of a vertical mask.
  if(level===36)parts[2]=[T(44,28,53,28,48,51,41,76,31,76,40,51)];
  const order=parts.map((_,i)=>i);
  for(let i=n-1;i>0;i--){const j=Math.floor(rand()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
  if(order.every((v,i)=>v===i))order.reverse();
  const strip=level>20?(level%2?[T(0,39,100,63,100,72,0,48)]:[R(43,0,54,100)]):null;
  const recipe=parts.map((_,i)=>order.indexOf(i));
  if(strip){
    // Choose visible intersections, avoiding slivers at the edge of a mask.
    const spans={30:[0,1],33:[0,2],35:[1,3],39:[1,2],41:[0,2],50:[0,2]};
    const [from,to]=spans[level]??[level<=30?0:1+level%2,level<=35?n:n-1];
    recipe.splice(from,0,n);
    recipe.splice(to+1,0,n);
  }
  const palette=title==='Little fox'?['#ee5726','#ffce76','#392039','#a83232','#fe8870']:palettes[(ch+level-1)%5];
  return {level,title,layers:order.map(i=>parts[i]),colors:order.map(i=>palette[i]),n,strip,recipe,flip:ch%2===1};
});
function inside(x,y,points){
  if(points.length===3)return (x-points[0])**2+(y-points[1])**2<=points[2]**2;
  let hit=false;
  for(let i=0,j=points.length-2;i<points.length;j=i,i+=2){
    const a=points[i+1],b=points[j+1];
    if((a>y)!==(b>y)&&x<(points[j]-points[i])*(y-a)/(b-a)+points[i])hit=!hit;
  }
  return hit;
}
// Group pixels by the set of stamps crossing them. Precompute one real
// sample per group so the last impression never needs a canvas scan.
const cache=new WeakMap();
function plates(s){
  if(cache.has(s))return cache.get(s);
  const zones=new Map(),layers=s.strip?[...s.layers,s.strip]:s.layers;
  for(let y=0;y<100;y++)for(let x=0;x<100;x++){
    let bits=0;
    for(let j=0;j<layers.length;j++)if(layers[j].some(p=>inside(x+.5,y+.5,p)))bits|=1<<j;
    if(!bits)continue;
    if(!zones.has(bits))zones.set(bits,[]);
    zones.get(bits).push(100*y+x);
  }
  const proof=[...zones].sort((a,b)=>b[1].length-a[1].length).map(([zone,pixels])=>{
    const at=pixels[Math.floor(pixels.length/2)];
    return {zone,target:impression(zone,s.recipe,s.n),xy:[at%100+.5,Math.floor(at/100)+.5]};
  });
  cache.set(s,proof);
  return proof;
}
function impression(zone,order,n){
  let color=-1,masked=false;
  for(const k of order)if(zone&(1<<k)){
    if(k===n)masked=!masked;
    else if(!masked)color=k;
  }
  return color;
}
function mismatch(proof,order,n){
  return proof.find(p=>impression(p.zone,order,n)!==p.target)?.xy;
}
export function solve(s,prefix=[]){
  const proof=plates(s);
  const used=new Set(prefix),tape=prefix.filter(v=>v===s.n).length;
  const order=prefix.slice();
  function dfs(masked){
    if(order.length===s.recipe.length)return !mismatch(proof,order,s.n);
    for(let k=0;k<s.n+Number(!!s.strip);k++){
      const mask=k===s.n;
      if(mask?masked===2:used.has(k))continue;
      if(!mask)used.add(k);
      order.push(k);
      if(dfs(masked+Number(mask)))return true;
      order.pop();if(!mask)used.delete(k);
    }
    return false;
  }
  return dfs(tape)?order.slice(prefix.length):null;
}
const unit=a=>clamp(a,0,1);
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>1-(1-unit(t))**3;

function trace(c,shapes){
  c.beginPath();
  for(const p of shapes){
    if(p.length===3){c.moveTo(p[0]+p[2],p[1]);c.arc(p[0],p[1],p[2],0,2*Math.PI);}
    else{
      c.moveTo(p[0],p[1]);
      for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    }
    c.closePath();
  }
}
function stencil(c,layer,ink){
  trace(c,layer);c.fillStyle=ink;c.fill();
  if(ink==='#392039'){
    for(const [x,y,r] of layer.slice(0,2))oval(c,x-r*.3,y-r*.34,r*.29,r*.29,'#fffbde');
  }
}
// One transparent grain plate per round. Its fibres stay in the paper's
// coordinate system, even as wet ink spreads and the press rebounds.
function grain(){
  const el=document.createElement('canvas');
  el.width=el.height=512;
  const c=el.getContext('2d'),rand=rng(84);
  for(let i=0;i<14600;i++){
    c.fillStyle=i%3?'#fffbd13a':'#542b1816';
    c.fillRect(rand()*512,rand()*512,.48+rand()*1.64,.5+rand()*1.26);
  }
  for(let i=0;i<425;i++){
    const x=rand()*512,y=rand()*512;
    path(c,[x,y,x+rand()*6,y+rand()*4-2],null,i%2?'#a3753a26':'#fffce984',.95);
  }
  return el;
}

function tapeArt(c,s,removed=0,reverse=false,laid=1){
  const slant=s.level%2,angle=slant?Math.atan(.24):Math.PI/2;
  const length=slant?Math.hypot(100,24):100,width=slant?9*Math.cos(angle):11;
  c.save();c.beginPath();c.rect(0,0,100,100);c.clip();
  c.translate(slant?50:48.5,slant?55.5:50);c.rotate(angle+(reverse?Math.PI:0));
  c.translate(-length/2,0);
  const edge=length*removed,end=length*laid;
  box(c,edge,-width/2+.6,end-edge,width,0,'#71340045');
  box(c,edge,-width/2,end-edge,width,0,grad(c,-width/2,width,'#ffec89ef','#ffbb27ed','#ffda56ed'));
  for(let x=4;x<end-2;x+=8)if(x>edge+1)star(c,x,0,2.05,'#fff6c6');
  if(removed>0||laid<1){
    const fold=removed>0?edge:end;
    c.translate(fold,0);
    if(!removed)c.scale(-1,1);
    // The loose backing doubles back over the attached strip. Its shadow
    // lengthens as the player pulls and contracts on a cancelled peel.
    const flap=removed?Math.min(23,edge*.66):0;
    if(flap>1){
      c.save();c.rotate(-.22*unit(flap/10));
      box(c,1,-width*.36+2,flap,width,1,'#67350155');
      box(c,0,-width*.5,flap,width,1,grad(c,-width/2,width,'#ffe890','#fffdeb','#ffea98'),'#bb7115',.28);
      for(let j=6;j<flap-1;j+=6)star(c,j,0,1.7,'#e9b248');
      c.restore();
    }
    const r=width*(.54+removed*.14);
    box(c,-r*.75,-r+.85,r*2.7,r*2,.8,'#5c330e45');
    box(c,-r,-r,r*2.25,r*2,.7,grad(c,-r,r*2,'#d78813','#fffbc9','#ffba2b'),'#bb6d1f',.4);
    oval(c,-r*.5,0,r*.54,r,'#ffe988','#c47b1a',.42);
    oval(c,-r*.5,0,r*.31,r*.57,'#995629','#fff7da',.54);
  }
  c.restore();
}

function paper(c,s,order,x,y,w,texture,opts={}){
  c.save();c.translate(x,y);c.scale(w/100,w/100);
  box(c,-50,-48,102,102,2,'#233d3940');
  box(c,-51,-49,102,102,1.65,'#d5b289');
  box(c,-51,-51,102,102,1.6,grad(c,-51,102,'#fffef5','#fff5de'),'#fffdf4',.7);
  box(c,-48,-48,96,96,1,'#fffaf0','#dfc198',.35);
  c.scale(s.flip?-1:1,1);c.translate(-50,-50);
  let masked=false;
  for(const [j,k] of order.entries()){
    if(k===s.n){masked=!masked;continue;}
    c.save();
    if(masked){
      trace(c,s.strip);c.rect(0,0,100,100);c.clip('evenodd');
    }
    const last=j===order.length-1;
    if(last&&opts.preview)c.globalAlpha*=.42+.45*opts.pressure;
    if(last&&opts.ink!=null){
      const q=unit(opts.ink/.105);
      // The first firm contact already leaves ink. The edge wets out last.
      c.globalAlpha*=.65+q*.35;
      c.beginPath();c.arc(opts.px,opts.py,22+ease(q)*98,0,2*Math.PI);c.clip();
    }
    const layer=s.layers[k];
    stencil(c,layer,s.colors[k]);
    if(last&&opts.ink!=null&&opts.ink<.32){
      trace(c,layer);c.clip();
      const d=unit(opts.ink/.32);
      c.translate(0,120*d-10);c.rotate(-.2);
      box(c,-16,-14,148,28,0,grad(c,-14,28,'#ffffff00','#fffed565','#ffffff00'));
    }
    c.restore();
  }
  c.drawImage(texture,0,0,100,100);
  if(masked)tapeArt(c,s,opts.removed,opts.reverse,opts.laid);
  c.restore();
}

function pad(c,x,y,w,hot,t){
  const h=w/2;
  c.save();c.translate(x,y);
  box(c,-h-12,-h-7,w+24,w+28,15,'#08445338');
  box(c,-h-12,-h-11,w+24,w+27,14,'#17414a');
  box(c,-h-12,-h-14,w+24,w+27,14,grad(c,-h,w,'#3d9291','#226369'),'#155562',1.4);
  c.setLineDash([2,3]);
  box(c,-h-9,-h-11,w+18,w+21,11,null,'#a8ded5',1);
  c.setLineDash([]);
  for(const u of [-1,1])for(const v of [-1,1]){
    c.save();c.scale(u,v);c.translate(-h-8,-h-9);
    path(c,[0,19,0,4,4,0,19,0],hot?'#fff87f':'#ffcb62','#9d6426',1);
    oval(c,5,5,2,2,'#8a4f21');oval(c,5,4.4,1.4,1.3,'#fff7bc');c.restore();
  }
  if(hot){
    c.shadowColor='#b7ffcf';c.shadowBlur=13;
    box(c,-h-6,-h-6,w+12,w+14,6,null,'#adffcd',3);
    c.shadowBlur=0;
    for(const u of [-1,1])for(const v of [-1,1])star(c,h*u,h*v,6+1.7*Math.sin(t*9+u+v));
  }
  c.restore();
}

function wood(c,x,y,w,h,r){
  box(c,x,y,w,h,r,grad(c,y,h,'#ffe5a3','#e9a455','#c07836'),'#884120',1.25);
  c.save();c.clip();
  for(let i=0;i<9;i++){
    const u=x+w*(i+.3)/9;
    c.beginPath();c.moveTo(u,y);
    c.bezierCurveTo(u+8,y+h*.4,u-6,y+h*.55,u+2,y+h);
    c.strokeStyle=i%2?'#fff2bc66':'#9e4b253b';c.lineWidth=1.4;c.stroke();
  }
  c.restore();
  box(c,x+2,y+1.4,w-4,h-3,r*.8,null,'#ffeda391',1.4);
}
function token(c,s,i,x,y,scale,used,lit,tapeOn){
  c.save();c.translate(x,y);c.scale(scale,scale);
  if(lit){c.shadowBlur=16;c.shadowColor='#fff79b';box(c,-37,-38,74,78,12,'#ffda43','#fff4b5',2);c.shadowBlur=0;}
  // The recessed face doubles as the rack label when a die is in the air.
  box(c,-33,-27,66,66,10,'#5d2d1d');
  box(c,-33,-30,66,66,9,'#884222');
  box(c,-32,-30,64,64,9,s.colors[i]||'#f8a829');
  wood(c,-33,-36,66,66,9);
  box(c,-27,-30,54,54,6,'#fff9df','#ac602e',1.35);
  if(i===s.n){
    box(c,-21,-21,42,16,3,'#ffbb23','#db8016');
    for(let j=-1;j<=1;j++)star(c,11*j,-13,4);
    label(c,tapeOn?'Peel':'Tape',0,10,17,'#71381b');
  }else{
    c.save();c.translate(0,-3);c.scale(s.flip?-.54:.54,.54);c.translate(-50,-50);
    stencil(c,s.layers[i],s.colors[i]);c.restore();
  }
  if(used){
    box(c,-33,-36,66,72,9,'#432d233d');
    oval(c,21,18,14,14,'#0e8366','#fffdca',2);
    path(c,[14,18,19,23,28,13],null,'#fff',3.5);
  }
  c.restore();
}
// A rubber foot, lacquered maple block, brass ferrule and turned handle.
// Height separates the contact shadow from the block. Compression shortens
// only its vertical stack so the artwork does not drift on contact.
function seal(c,s,i,x,y,size,lift,tilt,pressure,alpha=1){
  c.save();c.translate(x,y);c.globalAlpha*=alpha;c.rotate(tilt);c.scale(size,size);
  const z=lift/size;
  oval(c,4+z*.12,9,42+z*.08,32+z*.08,'rgba(44,21,14,'+(.13+.16*pressure)+')');
  c.translate(0,-z);
  const ink=s.colors[i]||'#ffc637';
  box(c,-34,-19,68,50,8,'#441f21');
  box(c,-33,-18,66,47,7,ink);
  c.translate(0,pressure*3);
  box(c,-36,-30,72,54,8,grad(c,-30,55,'#ad542b','#70361e','#ac5d29'),'#692e19',1.4);
  wood(c,-36,-36,72,51,8);
  oval(c,0,-8,24,17,'#6d311b');
  oval(c,0,-11,24,16,'#efb64f','#fff1aa',1.3);
  oval(c,0,-12,19,13,'#7d441e');
  c.translate(0,pressure*7);
  box(c,-13,-41,26,34,8,grad(c,-41,34,'#6b2817','#944722','#f8b658','#592413'));
  oval(c,0,-37,27,21,grad(c,-58,42,'#d58633','#ffcb7e','#974323','#622112'),'#72371e',1.5);
  oval(c,0,-42,25,17,grad(c,-59,34,'#ffe8a0','#eeac59','#c16c26'),'#632d1d',1.3);
  oval(c,0,-42,17,12,ink,'#fff0bd',2);
  oval(c,-6,-47,8,3.4,'#ffffff8f',null,1,-.22);
  c.restore();
}
function contact(layer){
  let x0=100,y0=100,x1=0,y1=0;
  for(const p of layer){
    const [x,y,r]=p;
    const points=p.length===3?[x-r,y-r,x+r,y+r]:p;
    for(let i=0;i<points.length;i+=2){
      x0=Math.min(x0,points[i]);x1=Math.max(x1,points[i]);
      y0=Math.min(y0,points[i+1]);y1=Math.max(y1,points[i+1]);
    }
  }
  return {x:(x0+x1)/2,y:(y0+y1)/2,size:clamp(Math.max(x1-x0,y1-y0)/63,.83,1.46)};
}
export function createGame({level,hud,gauges,toast,sound,win}){
  const s=stages[level-1],view=viewport(),hits=s.layers.map(contact),proof=plates(s);
  const bg=landscape('stamp',(c,w,h)=>box(c,0,0,w,h,0,'#9cddcd'));
  const quiet=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  let history=[],t=0,bad=0,assists=0,marked=-1,done=false,wait=0,pass=false;
  let wide,tools,sample,canvas,reset,texture;
  let compare=null,drag=null,stroke=null,returning=null,error=null,resetAt=-2,invalid=-1,invalidAt=-2;
  const overSheet=(x,y)=>Math.max(Math.abs(x-canvas[0]),Math.abs(y-canvas[1]))<=canvas[2]*.52;
  const tape=()=>history.filter(k=>k===s.n).length;
  const enabled=i=>i===s.n?tape()<2:!history.includes(i);
  const sync=()=>{hud(history.length+'/'+s.recipe.length,'Print '+(bad+1));gauges(history.length/s.recipe.length,1/(1+bad));};
  function arrange(w,h){
    compare=drag=returning=null;
    wide=w/h>=1.17;const W=wide?810:425,H=wide?478:636;
    view.fit(w,h,W,H);
    sample=wide?[180,193,226]:[110,99,137];canvas=wide?[551,185,274]:[212.5,337,270];
    reset=wide?[753,42]:[350,119];
    const count=s.n+Number(!!s.strip),step=Math.min(96,(W-29)/count);
    tools=Array.from({length:count},(_,i)=>[W/2+(i-(count-1)/2)*step,H-55,Math.min(74,step-10)]);
    if(stroke&&!stroke.hit)impact(stroke);
    stroke=null;
  }
  function anchor(i){
    const [cx,cy,w]=canvas,p=hits[i]||{x:50,y:50,size:1};
    return {x:cx+(p.x-50)*w*.01*(s.flip?-1:1),y:cy+(p.y-50)*w*.01,size:p.size};
  }
  function pickup(d){
    const a=anchor(d.i),m=ease(d.snap),held=ease((t-d.at)/.095);
    const pressure=ease(d.pressure);
    const x=mix(d.x,a.x+(d.x-a.x)*.22*(1-pressure),m),y=mix(d.y,a.y+(d.y-a.y)*.23*(1-pressure),m);
    return {x,y,lift:(11+held*9+Number(d.moved)*12)*(1-m*.26)*(1-pressure*.96),
      size:mix(.79+.15*held,a.size*(.88+pressure*.12),m),tilt:(clamp(d.speed*.00013,-.24,.24)-.055*(1-m))*(1-pressure)};
  }
  function impact(f){
    if(f.hit)return;
    f.hit=true;sound(f.i===s.n?'peel':'ink',f.i);
  }
  function reject(i){
    invalid=i;invalidAt=t;sound('oops');return false;
  }
  function press(i,d){
    if(done||wait||!tools[i])return false;
    if(!enabled(i))return reject(i);
    // Never lock the rack while a previous stamp is returning.
    if(stroke&&!stroke.hit)impact(stroke);
    const [x,y]=tools[i],r=d?.peel??0;
    const from=d&&d.peel==null?pickup(d):{x,y,lift:14,size:.83,tilt:-.09};
    if(!d)sound('stampLift',i);
    drag=returning=error=null;
    const isTape=i===s.n,remove=isTape&&tape()===1;
    const impactAt=quiet?0:isTape?.016:d?.moved?.05-.04*ease(d.pressure):.10;
    stroke={i,at:t,impactAt,hit:false,released:false,from,remove,pressure:d?.pressure||0,reverse:!!d?.reverse,peel:r,
      force:clamp(.85+(d?.velocity||0)/2200+(d?.pressure||0)*.45,.85,1.35)};
    history.push(i);marked=-1;sync();
    if(!impactAt)impact(stroke);
    if(history.length===s.recipe.length){
      const xy=mismatch(proof,history,s.n);
      pass=!xy;wait=.66;
      if(!pass){bad++;error={xy,order:history.slice(),at:t};}
    }
    return true;
  }
  function restore(failed=false){
    if(done||wait)return;
    compare=drag=stroke=returning=null;history=[];marked=-1;
    if(!failed){error=null;resetAt=t;sound('stampReset');}
    sync();
  }
  function use(i){
    if(done||wait||drag||compare!=null)return false;
    if(i===1){
      if(!history.length){toast('Lay down a stamp first');return false;}
      history.pop();marked=-1;stroke=null;sound('rewind');sync();
    }else if(i===0||i===2){
      const next=solve(s,history)?.[0];
      if(next==null){toast('Lift a layer or reset the print');return false;}
      if(i===0){
        if(marked===next){toast('Follow the glowing seal');return false;}
        marked=next;error=null;sound('twinkle');
      }else if(!press(next))return false;
    }else return false;
    assists++;return true;
  }
  function pointer(type,u,v){
    if(type==='cancel'||wait||done){drag=compare=null;return;}
    const [x,y]=view.input(u,v);
    const dx=x-sample[0],dy=y-sample[1],a=.054;
    const across=(dx*Math.cos(a)-dy*Math.sin(a))/sample[2]+.5;
    const depth=(dx*Math.sin(a)+dy*Math.cos(a))/sample[2];
    if(compare!=null){
      compare=type==='up'?null:unit(across);return;
    }
    if(type==='down'){
      if(across>=-.02&&across<=1.02&&Math.abs(depth)<=.52){
        compare=unit(across);sound('stampSnap',0);return;
      }
      if(tape()===1&&overSheet(x,y)){
        const a=50+(s.flip?-1:1)*(x-canvas[0])*100/canvas[2],b=50+(y-canvas[1])*100/canvas[2];
        if(Math.abs(s.level%2?b-43.5-.24*a:a-48.5)<9){
          drag={i:s.n,x0:x,y0:y,peel:0,notch:0,center:Math.abs((s.level%2?a:b)-50)<15,reverse:(s.level%2?a:b)>50};
          sound('tapePull');return;
        }
      }
      if(Math.abs(x-reset[0])<=43&&Math.abs(y-reset[1])<27)return restore();
      const i=tools.findIndex(([a,b,d])=>Math.abs(a-x)<=d*.55&&Math.abs(y-b)<=d*.61);
      if(i<0)return;
      if(!enabled(i))return reject(i);
      error=returning=null;
      drag={i,x0:x,y0:y,x,y,at:t,last:t,moved:false,over:false,snap:0,pressure:0,speed:0,velocity:0};
      sound('stampLift',i);return;
    }
    if(!drag)return;
    const d=drag,dist=Math.hypot(x-d.x0,y-d.y0);
    if(d.peel!=null){
      // Project the pull onto the actual strip, even for a mirrored print.
      // A little lateral give lets a fingertip follow an imperfect line.
      const dx=(x-d.x0)*(s.flip?-1:1),dy=y-d.y0;
      const projected=s.level%2?(dx+.24*dy)/Math.hypot(1,.24):dy;
      // A grip in the middle can lift straight off the card in any direction.
      if(d.center&&dist>8)d.reverse=projected<0;
      d.peel=unit((d.center?dist:(d.reverse?-1:1)*projected*.84+dist*.16)/(canvas[2]*.69));
      const notch=Math.floor(d.peel*14);
      if(notch!==d.notch){d.notch=notch;sound('tapePull',notch%6);}
    }else{
      // Pointer-up often repeats the last move. Retain the final flick,
      // including a straight upward throw, until the tool has settled.
      if(x!==d.x||y!==d.y){
        const dt=Math.max(t-d.last,1/90);
        d.speed=clamp((x-d.x)/dt,-1700,1700);
        d.velocity=Math.min(Math.hypot(x-d.x,y-d.y)/dt,1700);
        d.last=t;d.x=x;d.y=y;d.moved||=dist>9;
      }
      const on=overSheet(x,y);
      if(on&&!d.over)sound('stampSnap',d.i);
      d.over=on;
    }
    if(type!=='up')return;
    drag=null;
    if(d.peel!=null?d.peel>=.42:(!d.moved||d.over))press(d.i,d);
    else{
      returning={i:d.i,at:t,peel:d.peel,reverse:d.reverse,from:d.peel==null?pickup(d):null};
      sound('stampReturn',d.i);
    }
  }
  function update(dt){
    t+=dt;
    if(drag&&drag.peel==null){
      const decay=Math.exp(-12*dt);
      drag.speed*=decay;drag.velocity*=decay;
      const planted=drag.over&&drag.i!==s.n&&drag.snap===1&&drag.velocity<110;
      drag.pressure=unit(drag.pressure+dt*(planted?4.4:-13));
      drag.snap=unit(drag.snap+dt*(drag.over?11:-19));
    }
    if(returning&&t-returning.at>.18)returning=null;
    if(error&&compare!=null)error.at+=dt;
    if(error&&t-error.at>2.3)error=null;
    if(stroke){
      const f=stroke,age=t-f.at-f.impactAt;
      if(age>=-1e-8)impact(f);
      if(age>=.096&&!f.released){
        f.released=true;
        if(f.i!==s.n)sound('stampRelease',f.i);
      }
      if(age>=.33)stroke=null;
    }
    if(wait){
      const old=wait;wait=Math.max(0,wait-dt);
      if(old>.31&&wait<=.31)sound(pass?'stampChime':'oops');
      if(!wait){
        if(pass){done=true;win(Math.max(50,s.recipe.length*120+level*15-assists*25-bad*45),Math.max(1,3-bad-assists));}
        else restore(true);
      }
    }
  }
  sync();arrange(390,620);
  function shelf(c,caption){
    const {W,H}=view,cy=H-55,w=tools.at(-1)[0]-tools[0][0]+tools[0][2]+28;
    const left=(W-w)/2;
    box(c,left,cy-37,w,91,16,'#0e3b4245');
    box(c,left,cy-42,w,91,16,'#60371f');
    wood(c,left,cy-46,w,90,16);
    box(c,left+5,cy-42,w-10,82,13,'#623922');
    box(c,left+7,cy-39,w-14,78,12,grad(c,cy-39,78,'#233d38','#467069'),'#f4c789',1);
    for(const [i,[x,y,d]] of tools.entries()){
      const used=!enabled(i),hot=marked===i,held=drag?.i===i&&drag.peel==null;
      const invalidAge=t-invalidAt;
      const shake=!quiet&&i===invalid&&invalidAge<.26?Math.sin(invalidAge*66)*(1-invalidAge/.26)*5:0;
      const lift=hot&&!quiet?3+Math.sin(t*6)*2:0;
      const slide=stroke?.i===i?unit((t-stroke.at-stroke.impactAt-.10)/.18):1;
      const size=d/70;
      box(c,x-d*.49,y-d*.48,d*.98,d*.98,9,'#0c302db0','#6f9180',1);
      if(held){
        c.save();c.globalAlpha=.34;token(c,s,i,x,y,size*.83,false,false,tape()===1);c.restore();
        continue;
      }
      if(stroke?.i===i&&!quiet&&i!==s.n&&slide<=0)continue;
      if(returning?.i===i&&returning.peel==null&&!quiet)continue;
      if(!quiet&&slide<1)c.globalAlpha=slide;
      token(c,s,i,x+shake,y-lift+(used?2:0),size*(used?.88:1),used,hot,tape()===1);
      c.globalAlpha=1;
      if(hot)star(c,x+d*.4,y-d*.44-lift,10+2*Math.sin(t*6),'#fff59b');
    }
    // Keep the instruction clear of a raised handle on the way off the rack.
    const carrying=drag&&drag.peel==null&&!drag.over;
    const cxText=carrying?canvas[0]:W/2;
    const cyText=carrying?canvas[1]-canvas[2]*.5-9:H-122;
    c.font='17px Lilita, sans-serif';
    const bw=Math.max(155,c.measureText(caption).width+46);
    box(c,cxText-bw/2,cyText-14,bw,30,15,'#0b384455');
    box(c,cxText-bw/2,cyText-16,bw,30,15,(wait&&!pass)||error?'#9c4141':'#125257','#fff2bd',1.35);
    label(c,caption,cxText,cyText-1,17,'#fffceb');
    for(const side of [-1,1])star(c,cxText+side*(bw/2-12),cyText-1,4,'#ffdb7a');
  }
  function drawTravel(c){
    if(quiet)return;
    if(stroke&&stroke.i!==s.n){
      const f=stroke,age=t-f.at-f.impactAt,p=anchor(f.i);
      if(age<0){
        const u=unit(1+age/f.impactAt),q=1-(1-u)**2;
        seal(c,s,f.i,mix(f.from.x,p.x,q),mix(f.from.y,p.y,q),mix(f.from.size,p.size,q),
          f.from.lift*(1-u)+Math.sin(Math.PI*u)*32*(1-f.pressure),f.from.tilt*(1-u),f.pressure*.65);
      }else{
        const pull=unit((age-.085)/.195),q=ease(pull);
        const squeeze=unit(1-age/.087);
        if(pull<1)seal(c,s,f.i,p.x+q*14,p.y,p.size*(1+.055*squeeze-.15*q),
          70*q,Math.sin(pull*2.4)*.16,squeeze,unit(1.3-pull*1.4));
        // Flecks launch from the die perimeter, then arc back toward the page.
        const ink=s.colors[f.i],u=unit(age/.32);
        c.save();c.globalAlpha=1-u*u;
        for(let j=0;j<15;j++){
          const a=j*2.39996,r=p.size*(31+(21+j%6*5)*ease(u)*f.force);
          const x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r*.71-14*Math.sin(u*Math.PI);
          if(j%4)oval(c,x,y,2.5*(1-u),3.6*(1-u),ink,null,1,a);
          else star(c,x,y,7*(1-u),'#fff7b6',a);
        }
        c.restore();
      }
    }
    if(returning?.from){
      const {i,from,at}=returning,[x,y]=tools[i],u=ease((t-at)/.18);
      seal(c,s,i,mix(from.x,x,u),mix(from.y,y,u),mix(from.size,.79,u),from.lift*(1-u),from.tilt*(1-u),0,1-u*.6);
    }
  }
  function draw(c){
    texture??=grain();
    bg(c,view.w,view.h,.52);view.apply(c);c.lineJoin='round';c.lineCap='round';
    const [sx,sy,sw]=sample,[cx,cy,cw]=canvas,[rx,ry]=reset;
    const active=drag?.over&&drag.peel==null;
    const f=stroke,age=f?t-f.at-f.impactAt:1;
    c.save();c.translate(sx,sy);c.rotate(-.054);
    paper(c,s,s.recipe,0,0,sw,texture);
    // Washi tab with a hand-torn edge, striped resist and a brass pin.
    const tab=sw*.47;
    c.save();c.translate(-tab/2,-sw*.51);c.rotate(.025);
    box(c,0,-9,tab,19,1,'#f6b450e8');c.clip();
    for(let i=-15;i<tab;i+=10)path(c,[i,14,i+13,-12],null,'#ffedab85',4);
    c.restore();
    c.restore();
    const ax=wide?sx:285;
    label(c,s.title,ax,wide?33:39,wide?31:26,'#143d47','#fffde6');
    label(c,compare!=null?'Slide to compare':history.length||error?'Swipe to compare':'Match this print',ax,wide?335:70,wide?19:17,'#175666','#edfff4');
    const step=wide?20:15;
    for(let i=0;i<s.recipe.length;i++){
      const x=wide?sx+(i-(s.recipe.length-1)*.5)*step:207+i*step;
      const y=wide?362:119,k=history[i];
      oval(c,x,y,wide?6:5,wide?6:5,k!=null?s.colors[k]||'#ffba29':'#eefbf7','#216760',1);
      if(k!=null)oval(c,x-1.6,y-1.6,1.7,1.3,'#ffffffaa');
    }
    box(c,rx-39,ry-19,78,41,20,'#17434d');box(c,rx-39,ry-23,78,40,20,grad(c,ry-23,40,'#fffdee','#ffe9b7'),'#fff',2);
    label(c,'Reset',rx,ry-2,18,'#2a535c');

    const opts={preview:active,pressure:drag?.pressure||0};
    let order=history;
    if(f&&!f.hit){
      if(f.pressure){opts.preview=true;opts.pressure=f.pressure;}
      else order=history.slice(0,-1);
    }
    if(f?.hit&&f.i!==s.n){opts.ink=age+f.pressure*.075;opts.px=hits[f.i].x;opts.py=hits[f.i].y;}
    if(f?.hit&&f.i===s.n&&!quiet){
      if(f.remove){
        order=history.slice(0,-1);
        opts.removed=mix(f.peel,1,ease(age/.31));opts.reverse=f.reverse;
      }else opts.laid=ease(age/.27);
    }
    if(active){order=[...history,drag.i];delete opts.ink;delete opts.laid;delete opts.removed;}
    if(drag?.peel!=null){opts.removed=drag.peel;opts.reverse=drag.reverse;delete opts.laid;}
    else if(returning?.peel!=null){
      opts.removed=returning.peel*(1-ease((t-returning.at)/.18));opts.reverse=returning.reverse;
    }
    if(error&&!wait)order=error.order;
    c.save();
    const pulse=quiet?0:active?drag.pressure*.65:age>=0&&age<.24&&f?.i!==s.n?Math.cos(age*43)*Math.exp(-age*18)*f.force:0;
    const resetProgress=quiet?1:ease((t-resetAt)/.22);
    c.translate(cx,cy+pulse*3+(1-resetProgress)*16);
    c.scale(1+.005*pulse,1-.016*pulse);
    pad(c,0,0,cw,active,t);
    if(!quiet&&wait&&pass&&wait<.31) c.translate(0,-Math.sin(wait/.31*Math.PI)*3);
    paper(c,s,order,0,0,cw,texture,opts);
    if(!order.length&&!active&&compare==null){
      // Blind emboss on the blank card. Keep the actual ink the strongest color.
      c.save();c.strokeStyle='#ebd6b5';c.lineWidth=2;c.setLineDash([3,6]);
      c.beginPath();c.arc(0,-14,44,0,Math.PI*2);c.stroke();c.restore();
      box(c,-24,-17,48,14,4,'#e8c99a');
      box(c,-24,0,48,4,2,'#cfaa79');
      box(c,-7,-36,14,24,6,'#d9b888');
      oval(c,0,-34,13,10,'#debd8a');
      label(c,drag?'Drag here to preview':'Tap or drag a stamp',0,54,19,'#a27549');
    }
    if(compare!=null){
      // Use the exact same recipe, mask orientation and paper coordinates as
      // the target. This remains a visual check, never an automatic solution.
      const edge=(compare-.5)*cw;
      c.save();c.beginPath();c.rect(-cw*.505,-cw*.505,edge+cw*.505,cw*1.01);c.clip();
      paper(c,s,s.recipe,0,0,cw,texture);
      c.restore();
      path(c,[edge,-cw*.5,edge,cw*.5],null,'#10474bad',5);
      path(c,[edge,-cw*.5,edge,cw*.5],null,'#fffbe2',2);
      const cy=cw*.47;
      oval(c,edge,cy,15,12,'#086568','#fffceb',2);
      for(const sign of [-1,1])path(c,[edge+sign*4,cy-4,edge+sign*9,cy,edge+sign*4,cy+4],null,'#ffefac',2);
    }
    if(error&&t-error.at>.32&&error.xy){
      const [a,b]=error.xy,x=(s.flip?50-a:a-50)*cw/100,y=(b-50)*cw/100;
      const r=quiet?21:20+Math.sin(t*9)*2;
      oval(c,x,y,r,r,'#ffffff20','#fff9ee',6);
      oval(c,x,y,r,r,null,'#e53940',3);
    }
    c.restore();
    let caption='Which color goes on top?';
    if(s.strip&&tape()!==2){
      if(!tape())caption='Use tape to protect the paper';
      else if(history.at(-1)===s.n)caption='Print over the tape';
      else caption=history.length===s.n+1?'Swipe the strip or tap Peel':'Print again or peel';
    }
    else if(history.length)caption='Layer '+(history.length+1)+' of '+s.recipe.length;
    if(error)caption=wait?'Check the layer order':'Try a different order';
    if(wait&&pass)caption=wait>.32?'Finishing…':'A perfect match!';
    if(drag){
      if(drag.peel!=null)caption=drag.peel>=.42?'Release to peel':'Pull the tape';
      else if(!active)caption=drag.moved?'Release to cancel':'Release for a quick print';
      else caption=drag.i!==s.n?'Release to print':tape()?'Release to peel':'Release to lay tape';
    }
    if(compare!=null)caption='← Sample    /    Your ink →';
    shelf(c,caption);
    drawTravel(c);
    if(drag&&drag.peel==null){
      const p=pickup(drag);
      if(drag.i===s.n){
        if(!drag.over)token(c,s,drag.i,p.x,p.y-27,.94,false,true,tape()===1);
      }else{
        if(active)oval(c,p.x,p.y,44,44,glow(c,p.x,p.y,44,'#ffffff80','#ffffff00'));
        seal(c,s,drag.i,p.x,p.y,p.size,p.lift,p.tilt,drag.pressure*.65,active?.81+.19*drag.pressure:1);
      }
    }
  }
  return {resize:arrange,screenPoint:(x,y)=>view.screen(x,y),draw,use,pointer,update,boostState:()=>[marked>=0,0,0],
    key(k,on){
      if(!on)return;
      if(k==='r'||k==='Backspace')restore();
      else if(compare==null&&!drag&&/^[1-6]$/.test(k))press(+k-1);
    },
    state:()=>({level,canvas,sample,compare,pressure:drag?.pressure||0,preview:drag?.over?drag.i:null,peel:drag?.peel??0,history:history.slice(),tape:tape(),
      motion:drag?(drag.peel!=null?'peeling':drag.over?'aligned':'lifted'):returning?'returning':
        stroke?(!stroke.hit?'placing':t-stroke.at-stroke.impactAt<.095?'contact':'lifting'):'idle',
      issue:error?.xy??null,tools,reset,marked,attempts:bad,assists,done,
      report:[s.title+' · '+s.n+' colors',assists||bad?'Match in one try without boosters':'A flawless first print']})
  };
}
