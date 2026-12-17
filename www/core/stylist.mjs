// Nova Encore. Layers use source-pixel registration points, not the bounds
// of each silhouette. That keeps a high bun from moving the eyes or the shoes.
import {clamp,star} from './arcade.mjs';

export const labels=[
  ['Ripple','Twins','Sleek','Halo','Comet'],
  ['Aurora','Velvet','Tempo','Petal','Orbit'],
  ['Tiara','Bow','Phones','Stars','Shades']
];
export const dyes=[
  ['#220e21','#73213e','#d35878','#ffbdd0'],
  ['#170e31','#572f83','#b087ed','#edd9ff'],
  ['#090919','#1e1d30','#494867','#adb7db'],
  ['#290e22','#843d30','#e87944','#ffd291'],
  ['#49273b','#af6756','#ffca98','#fff0d5'],
  ['#071530','#0b5367','#24bcb8','#b5fff4']
];
// [atlas, left, top, width, height, chin x, chin y, floor y]
const costumes=[
  [0,159,89,398,798,348,114,884],
  [0,690,89,450,798,882,114,884],
  [0,1200,89,504,798,1409,114,884],
  [1,0,131,660,1111,325,162,1225],
  [1,703,131,513,1111,965,162,1225]
];
// The final field is eye-to-chin distance, independent of hairstyle.
const styles=[
  [2,36,0,470,513,282,334,132],
  [2,527,6,488,472,776,342,132],
  [2,1104,21,355,372,1286,357,134],
  [2,90,513,370,460,280,902,139],
  [2,584,483,438,541,771,891,140]
];
const extras=[
  [3,10,99,500,302],[3,532,99,473,385],[3,1034,12,479,463],
  [3,70,529,370,478],[3,514,650,508,208]
];

// Decode just for this game, ahead of the first painted frame. The simulation
// can run independently of the browser to verify every chart and score.
async function sheet(name){
  const image=new Image();
  image.src=new URL('../assets/nova-'+name+'.webp',import.meta.url).href;
  await image.decode();
  return image;
}
const atlases=typeof Image==='undefined'?[]:
  await Promise.all(['couture','gala','hair','jewels'].map(sheet));
export const artReady=atlases.length===4;
const cache=new Map();
const unit=t=>clamp(t,0,1);
function ramp(stops){
  const rgb=stops.map(s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)));
  return Array.from({length:256},(_,i)=>{
    const k=i*(rgb.length-1)/255,j=Math.min(rgb.length-2,Math.floor(k));
    return rgb[j].map((a,v)=>a+(rgb[j+1][v]-a)*(k-j));
  });
}
const hairRamps=dyes.map(d=>ramp(['#060515',...d,'#fffaff']));
function clothRamp(color){
  const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
  const swatch=amount=>'#'+rgb.map(x=>Math.round(x*amount).toString(16).padStart(2,'0')).join('');
  return ramp(['#110c22',swatch(.47),color,'#fffaff']);
}
// A colour lookup by diffuse brightness preserves the highlights and seams.
// The lavender and fuchsia channels identify hair and fabric respectively.
// Skin, boot leather, pearls and hair highlights keep their own lighting.
function material(p,group,index,tone,w,x0,y0){
  const hair=group===0,cloth=group===1;
  const gradient=hair?hairRamps[tone]:cloth?clothRamp(tone):null;
  const cutoff=hair?8:!cloth?86:index<3?10:63;
  for(let i=0;i<p.length;i+=4){
    const alpha=p[i+3];
    if(alpha<=cutoff){p[i+3]=0;continue;}
    p[i+3]=(alpha-cutoff)*255/((cloth&&index<3?170:246)-cutoff);
    if(!gradient)continue;
    const r=p[i],g=p[i+1],b=p[i+2];
    let amount,key;
    if(hair){
      amount=unit((b-g+1)/13)*unit((b-r+30)/24);
      key=(r*3+g*4+b*3)/10;
    }else{
      if(tone==='#f35890')continue;
      // Preserve the tights, hands and arms under coloured rim lights.
      const px=i/4,x=x0+px%w,y=y0+Math.floor(px/w);
      if(index===0&&((y>464&&y<637&&x>310&&x<425)||(y>250&&x>clamp(.58*y+259,419,498))||(y>241&&y<343&&x<294)))continue;
      if(index===1&&((y>422&&y<760&&x<865)||(x>1034&&y<230)))continue;
      if(index===3&&((x<225&&y>327&&y<566)||(x>428&&y>318&&y<425)||y>985&&x>255&&x<342))continue;
      if(index===4&&(y>Math.max(588,615-(x-888)*.49)&&y<891&&x<1075||x>1098&&y<287||x>945&&x<1056&&y>383&&y<408&&b-g<19))continue;
      amount=unit((b-g-2)/13)*unit((r-g-6)/21);
      key=(r*2+g+b)/4;
    }
    if(amount===0)continue;
    const color=gradient[Math.round(key)];
    p[i]=r+(color[0]-r)*amount;
    p[i+1]=g+(color[1]-g)*amount;
    p[i+2]=b+(color[2]-b)*amount;
  }
}
function sprite(group,index,tone){
  const id=group+'-'+index+'-'+tone;
  if(cache.has(id)){
    const current=cache.get(id);cache.delete(id);cache.set(id,current);
    return current;
  }
  const [sheet,x,y,w,h,cx,cy,foot]=[styles,costumes,extras][group][index];
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  if(group===1){
    // A short neck socket under the jaw allows the head to turn independently.
    const d=(foot-cy)/770,u=cx-x,v=cy-y;
    ctx.beginPath();ctx.moveTo(0,v+9*d);ctx.lineTo(u-19*d,v+9*d);
    ctx.lineTo(u-19*d,0);ctx.lineTo(u+21*d,0);
    ctx.lineTo(u+21*d,v+9*d);ctx.lineTo(w,v+9*d);
    ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.clip();
  }
  ctx.drawImage(atlases[sheet],x,y,w,h,0,0,w,h);
  const pixels=ctx.getImageData(0,0,w,h);
  material(pixels.data,group,index,tone,w,x,y);ctx.putImageData(pixels,0,0);
  // One active look plus the thumbnails, bounded even after hundreds of swaps.
  if(cache.size>=15)cache.delete(cache.keys().next().value);
  cache.set(id,canvas);return canvas;
}

function costume(c,dress,color){
  const [,x,y,w,h,cx,cy,foot]=costumes[dress],k=815/(foot-cy);
  c.drawImage(sprite(1,dress,color),(x-cx)*k,178+(y-cy)*k,w*k,h*k);
}
function portrait(c,hair,dye){
  const [,x,y,w,h,cx,cy,eyes]=styles[hair],k=55/eyes;
  c.drawImage(sprite(0,hair,dye??hair),(x-cx)*k,(y-cy)*k,w*k,h*k);
}
// Eye centres in local face space, from the inside of the lashes. The upper
// lid travels further than the lower lid and reopens more slowly.
const eyes=[
  [[-18.7,-54.5],[15.2,-56.2]], [[-18.4,-54.5],[15.8,-55.7]],
  [[-17.8,-54.4],[16.0,-55.9]], [[-18.6,-54.1],[15.9,-55.3]],
  [[-17.4,-54.2],[16.9,-56.4]]
];
function lids(c,hair,time){
  const cycle=(time+1.47)%9.17;
  const d=cycle<4.8?cycle-3.91:cycle-7.74;
  if(d<-.071||d>.12)return;
  const v=1-Math.pow(Math.abs(d)/(d<0?.071:.12),1.6);
  for(const [i,[x,y]] of eyes[hair].entries()){
    c.save();c.translate(x,y);c.scale(i===0?-1:1,1);c.rotate(-.075);
    const edge=c.createRadialGradient(0,0,2.1,0,0,13.5);
    edge.addColorStop(0,'#e3b1ac');edge.addColorStop(.41,'#d6a39d');edge.addColorStop(.65,'#ad7070cd');edge.addColorStop(1,'#83484400');
    const bottom=-7.3+v*12.8;
    c.beginPath();c.moveTo(-12,3);
    c.bezierCurveTo(-13,-10,10,-13,14,-2);
    c.quadraticCurveTo(3,bottom*2+1,-12,3);
    c.fillStyle=edge;c.globalAlpha=unit(v*3.1);c.fill();
    c.beginPath();c.moveTo(-9.5,2);
    c.bezierCurveTo(-3,bottom,5,bottom,12,-2.5);
    c.bezierCurveTo(7,bottom+1.2,0,bottom+1.7,-9.5,2);
    c.fillStyle='#341322';c.fill();
    c.lineWidth=.32;c.strokeStyle='#3e151ec2';
    for(let n=0;n<5;n++){
      const a=5+n*1.06,y=bottom-(bottom+2.5)*(a/13)**3;
      c.beginPath();c.moveTo(a,y);c.quadraticCurveTo(a+1,y+.5,a+2.5,y-.6);c.stroke();
    }
    c.restore();
  }
}
function jewel(c,index,hair,time){
  const top=[-113,-111,-103,-118,-117][hair];
  // Frames rest on the bridge of the nose. The headband follows the hair
  // volume with its pads placed at the ears, clear of the eyes.
  const [x,y,w,h,angle]=[
    [0,top-2,85,51,0],[43,top+4,60,49,.37],
    [0,-77,133,115,0],[-39,-78,31,40,-.32],[0,-53,78,31,-.035]
  ][index];
  c.save();c.translate(x,y);c.rotate(angle);
  const accessory=sprite(2,index);
  if(index===2){
    c.drawImage(accessory,0,0,479,198,-w*.5,-h*.5,w,57);
    c.drawImage(accessory,0,196,182,267,-w*.5,-1,35,59);
    c.drawImage(accessory,297,196,182,267,w*.5-35,-1,35,59);
  }else c.drawImage(accessory,-w*.5,-h*.5,w,h);
  const shine=Math.pow(.5+.5*Math.cos(time*3+index),9);
  if(shine>.06)star(c,-w*.24,-h*.16,shine*7,'#fffce7',time*.6);
  c.restore();
}
// Coordinates are in a 1,000-unit fashion plate. The centre of gravity stays
// over the planted foot. The whole head assembly pivots at the neck.
export function model(c,x,y,h,look,time,performing=false){
  if(!artReady)return;
  const {dress,extra,hair,dye,color}=look;
  const beat=Math.sin(time*Math.PI*2),idle=Math.sin(time*1.85);
  const nod=performing?Math.cos(time*Math.PI*4):idle;
  const tilt=performing?.061*beat:.016*idle;
  c.save();c.translate(x,y);c.scale(h/1000,h/1000);
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  costume(c,dress,color);
  c.save();c.translate(0,188);c.rotate(tilt-.017);c.translate(0,-10+nod*(performing?2.2:.86));
  portrait(c,hair,dye);
  if(extra!==4)lids(c,hair,time);
  jewel(c,extra,hair,time);
  c.restore();
  const details=[
    [[-38,327],[72,454],[-91,552]],
    [[-58,269],[78,403],[-13,342]],
    [[-37,270],[12,382],[67,347]],
    [[26,267],[-63,470],[78,585]],
    [[-81,256],[75,416],[-43,493]]
  ][dress];
  details.forEach(([u,v],i)=>{
    const bright=Math.pow(.5+.5*Math.sin(time*(performing?6.28:2.5)+i*2),9);
    if(bright>.06)star(c,u,v,bright*(performing?16:10),'#fffcea',time*.47);
  });
  c.restore();
}
export function swatch(c,x,y,size,group,index,color='#f35890',dye,hair=0){
  if(!artReady)return;
  c.save();c.translate(x,y);c.scale(size/100,size/100);
  c.beginPath();c.roundRect(-50,-50,100,100,11);c.clip();
  c.imageSmoothingQuality='high';
  if(group===0){
    c.scale(.51,.51);c.translate(0,index===3?77:56);
    portrait(c,index,dye);
  }else if(group===1){
    // The bust and waist are larger and much easier to read at icon size.
    c.scale(.153,.153);c.translate([0,0,-12,0,-20][index],-337);
    costume(c,index,color);
    c.translate(0,178);portrait(c,hair,dye);
  }else{
    const art=sprite(2,index),k=97/Math.max(art.width,art.height);
    c.scale(k,k);c.drawImage(art,-art.width/2,-art.height/2);
  }
  c.restore();
}
