// A logical playfield with an independent transform for pointer input and drawing.
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const dist=(x,y,u,v)=>Math.hypot(u-x,v-y);
export const tau=Math.PI*2;
export const campaign=f=>Array.from({length:50},(_,i)=>f(i+1,Math.floor(i/10)));
export function rng(seed){
  let state=seed>>>0;
  return ()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
}
export function viewport(){
  return {
    fit(w,h,W,H){
      const s=Math.min(w/W,h/H);
      Object.assign(this,{w,h,W,H,s,x:(w-W*s)/2,y:(h-H*s)/2});
    },
    apply(c){c.translate(this.x,this.y);c.scale(this.s,this.s);},
    input(x,y){return [(x-this.x)/this.s,(y-this.y)/this.s];},
    screen(x,y){return [x*this.s+this.x,y*this.s+this.y];}
  };
}
export function grad(c,y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g;
}
export function glow(c,x,y,r,...colors){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g;
}
function fill(c,f,s,w){
  if(f){c.fillStyle=f;c.fill();}
  if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke();}
}
export function box(c,x,y,w,h,r,color,stroke,lw=1){
  c.beginPath();c.roundRect(x,y,w,h,r);fill(c,color,stroke,lw);
}
export function oval(c,x,y,rx,ry,f,s,w=1,a=0){
  c.beginPath();c.ellipse(x,y,rx,ry,a,0,tau);fill(c,f,s,w);
}
export function path(c,p,f,s,w=1){
  c.beginPath();c.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  if(f)c.closePath();fill(c,f,s,w);
}
export function label(c,text,x,y,size,color='#fff',stroke='',family='Lilita'){
  c.fillStyle=color;c.font=size+'px '+family+', sans-serif';c.textAlign='center';c.textBaseline='middle';
  if(stroke){c.lineWidth=size*.19;c.strokeStyle=stroke;c.lineJoin='round';c.strokeText(text,x,y);}
  c.fillText(text,x,y);
}
export function star(c,x,y,r,col='#fffce5',a=0){
  c.save();c.translate(x,y);c.rotate(a);
  c.beginPath();c.moveTo(0,-r);
  for(let i=0;i<4;i++){c.quadraticCurveTo(r*.1,-r*.1,r,0);c.rotate(Math.PI/2);}
  c.fillStyle=col;c.fill();c.restore();
}
export function pill(c,x,y,w,h,text,size=18,top='#ffe961',bottom='#ff9412',ink='#703011'){
  const r=h*.45;
  box(c,x-w/2,y-h/2+4,w,h,r,'#13244899');
  box(c,x-w/2,y-h/2,w,h,r,grad(c,y-h/2,h,top,bottom),'#fff5ca',2);
  box(c,x-w*.41,y-h*.41,w*.82,h*.14,6,'#ffffff5c');
  label(c,text,x,y+1,size,ink);
}
// Particle coordinates are logical. The bound limits work during chain reactions.
export function effects(){
  let live=[];
  function emit(x,y,color,n=12,text=''){
    if(text)live.push({x,y,text,color,t:0,d:.85,vx:0,vy:-65});
    for(let i=0;i<n;i++){
      const a=tau*Math.random(),v=50+Math.random()*150;
      live.push({x,y,color,t:0,d:.28+Math.random()*.4,vx:v*Math.sin(a),vy:v*Math.cos(a)-16});
    }
    if(live.length>250)live=live.slice(-250);
  }
  function tick(dt){
    for(const p of live){p.t+=dt;p.x+=dt*p.vx;p.y+=dt*p.vy;if(!p.text)p.vy+=dt*250;}
    live=live.filter(p=>p.t<p.d);
  }
  function draw(c){
    c.save();
    for(const p of live){
      const a=1-p.t/p.d;c.globalAlpha=Math.min(1,a*3);
      if(p.text)label(c,p.text,p.x,p.y,23,p.color,'#142348');
      else star(c,p.x,p.y,8*a,p.color,p.t*7);
    }
    c.restore();
  }
  return {emit,tick,draw,clear(){live=[];}};
}
// Rebuild static scenery only when the viewport changes.
export function scenery(paint){
  let layer,scale;
  return (c,w,h)=>{
    const {a,b}=c.getTransform();
    const d=Math.min(Math.hypot(a,b),1.75);
    if(!layer||layer.width!==Math.ceil(w*d)||layer.height!==Math.ceil(h*d)||scale!==d){
      layer=document.createElement('canvas');scale=d;
      layer.width=Math.ceil(w*d);layer.height=Math.ceil(h*d);
      const ctx=layer.getContext('2d');ctx.scale(d,d);paint(ctx,w,h);
    }
    c.drawImage(layer,0,0,w,h);
  };
}

// One local background per title. Draw cover-cropped at native canvas resolution.
export function landscape(id,fallback){
  const image=typeof Image==='undefined'?null:new Image();
  if(image){image.decoding='async';image.src=new URL('../assets/'+id+'-scene.webp',import.meta.url).href;}
  return (c,w,h,fy=.5)=>{
    if(!image?.naturalWidth){fallback(c,w,h);return;}
    const k=Math.max(w/image.naturalWidth,h/image.naturalHeight);
    const cw=w/k,ch=h/k;
    c.drawImage(image,(image.naturalWidth-cw)/2,(image.naturalHeight-ch)*fy,cw,ch,0,0,w,h);
  };
}
