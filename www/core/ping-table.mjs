import {clamp,grad,box,label,path,oval,glow} from './arcade.mjs';

// World units are metres above the surface and half-table widths/lengths.
// Changing the aspect ratio raises the lens, not the height of the net.
export const table={width:1.525,length:2.74,net:.1525,radius:.02};
export function court(s){
  const half=()=>Math.min(448,s.w*.424),near=536;
  const rear=()=>Math.max(196,near-half()*2.28);
  const k=()=>clamp(half()*.00074,.11,.31);
  const ppm=()=>half()*2/table.width;
  const sin=()=>(near-rear())*(1+k())/(table.length*ppm());
  const cos=()=>Math.sqrt(1-sin()**2);
  const y0=()=>near-sin()*ppm()*1.37;
  const depth=()=>k()*sin()/(1.37*cos());
  function place(x,z,h=0){
    const scale=(1-k())/(1-k()*z-depth()*h);
    const offset=s.camera*half()*(scale-(1-k())/(1+k()));
    return {x:s.m+x*half()*scale+offset,y:y0()+ppm()*scale*(z*1.37*sin()-h*cos()),scale};
  }
  function invert(x,y,h){
    const v=(y-y0())/(ppm()*(1-k()));
    const z=clamp((v*(1-depth()*h)+h*cos())/(v*k()+1.37*sin()),.72,1.12);
    const p=place(0,z,h);
    return {z,x:clamp((x-p.x)/(half()*p.scale),-1.1,1.1)};
  }
  function draw(c){
    const w=s.w,m=place(0,1).x,r=half(),far=rear();
    box(c,0,far-10,w,660-far,0,grad(c,far,650-far,'#14628f00','#174478a6','#13274edd'));
    for(const dir of [-1,1]){
      const x=m+dir*r*.82,d=r*.031;
      box(c,x-d,near,2*d,130,3,grad(c,near,130,'#0a1726','#375e71','#102239'),'#091733',2);
      box(c,x-.7*d,near,d*.4,130,0,'#69a4b288');
      for(const y of [near+61,near+81])oval(c,x,y,d*.28,d*.28,'#152638','#5d899a',1);
      path(c,[x,near+58,x-dir*72,near],null,'#0d1d35',d*.9);
      path(c,[x,near+54,x-dir*72,near-4],null,'#34546d',2);
    }
    const lip=Math.max(18,r*.069);
    box(c,m-r,near-1,2*r,lip,4,grad(c,near,lip,'#45699c','#11305a','#0b2447','#041532'),'#06192e',1.6);
    box(c,m-r,near,2*r,3,0,'#69e6f0');
    for(const dir of [-1,1]){
      label(c,'SPIN HARBOR',m+dir*r*.65,near+lip*.53,Math.min(13,lip*.47),'#bde9fb');
      for(const f of [.04,.95])oval(c,m+dir*r*f,near+lip*.47,2.1,2.1,'#061b30','#6186a5',.9);
    }
    const p=(x,z)=>{const a=place(x,z);return [a.x,a.y];};
    const quad=(l,h,u,v,fill)=>path(c,[...p(l,u),...p(h,u),...p(h,v),...p(l,v)],fill);
    quad(-1,1,-1,1,grad(c,far,near-far,'#2889cb','#1773bf','#0b549e','#1874bb'));
    quad(-1,1,0,.124,'#00163832');
    // Twenty millimetre sidelines, end lines and a three millimetre centre.
    for(const side of [-1,1]){
      quad(side,side*(1-.02/.7625),-1,1,'#f4fbff');
      quad(-1,1,side,side*(1-.02/1.37),'#f4fbff');
    }
    path(c,[...p(0,-1),...p(0,1)],null,'#daefffcb',Math.max(1,ppm()*.003));
  }
  function net(c){
    const l=place(-1.2,0,table.net),r=place(1.2,0,table.net);
    const a=place(-1.2,0),b=place(1.2,0),h=a.y-l.y;
    const n=Math.ceil((r.x-l.x)/clamp(h/10,4.2,6.8));
    const u=x=>l.x+(r.x-l.x)*x;
    path(c,[l.x,l.y,r.x,r.y,b.x,b.y,a.x,a.y],'#06182ea3');
    c.beginPath();
    for(let i=1;i<n;i++){
      c.moveTo(u(i/n),l.y);c.lineTo(a.x+(b.x-a.x)*i/n,a.y);
    }
    for(let i=1;i<h/5;i++){
      const f=i*5/h;
      c.moveTo(l.x+(a.x-l.x)*f,l.y+h*f);c.lineTo(r.x+(b.x-r.x)*f,l.y+h*f);
    }
    c.strokeStyle='#93bad495';c.lineWidth=.82;c.stroke();
    path(c,[a.x,a.y,b.x,b.y],null,'#061c34',2);
    for(const dir of [-1,1]){
      const hand=dir<0?l:r,foot=dir<0?a:b,mount=place(dir,0);
      path(c,[mount.x,mount.y+4,foot.x,foot.y+4,hand.x,hand.y-1],null,'#07152e',10);
      path(c,[foot.x-dir*2,foot.y,hand.x-dir*2,hand.y],null,'#5777a1',2);
      box(c,hand.x-6,hand.y-4,12,6,2,'#142440','#d2f1fc',1);
      box(c,mount.x-5,mount.y-3,10,13,2,'#0b2243','#61a3ce',1);
      oval(c,mount.x,mount.y+4,2,2,'#98c2d8');
    }
    box(c,l.x,l.y-1,r.x-l.x,Math.max(3,h*.085),1,'#fffef3','#cceafa',.8);
  }
  const radius=p=>Math.max(7.6,ppm()*table.radius)*p.scale;
  return {place,invert,half,draw,net,radius};
}
