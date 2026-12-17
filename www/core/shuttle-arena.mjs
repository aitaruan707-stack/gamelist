import {box,clamp,glow,grad,oval,path,rng,scenery} from './arcade.mjs';

import {court as rules,tapeHeight} from './shuttle-court.mjs';

// The still artwork is independent of the players. Keep the projected court
// and the net on a single layer, rebuilt when the view or projection changes.
const layers=new WeakMap();
const lampSites=[53,104,334,457,598,760,892,1018,1246,1297];
function fixtures(w){
  // Match the cover crop used by the hall backdrop in racquet.match.
  const k=Math.max(w/1350,650/760),top=(650-760*k)*.16;
  return lampSites.map((u,i)=>({
    x:w*.5+(u-675)*k,y:top+(i===0||i===9?68:i===1||i===8?102:117)*k
  })).filter(p=>p.x>=-45&&p.x<w+45);
}

function feather(c,x,y,s,color){
  c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.53);
  for(const [left,right] of [[-9,-3.6],[-2.7,2.7],[3.6,9]]){
    path(c,[left,-7,right,-7,right*.42,4,left*.42,4],color);
  }
  box(c,-3.6,5,7.2,3.7,1.6,color);c.restore();
}
function stands(c,w,lights,random){
  box(c,0,0,w,362,0,grad(c,0,362,'#071c4722','#19104354','#16133b68','#101038d1'));
  for(const p of lights){
    const x=p.x,a=x+(w/2-x)*.095;
    for(const r of [56,80,113]){
      path(c,[x-8,p.y,x+8,p.y,a+r,337,a-r,337],grad(c,p.y,337-p.y,'#ffce930b','#f4bfff04','#d8efff00'));
    }
    oval(c,x,p.y,28,28,glow(c,x,p.y,28,'#fff5c93b','#ffc37a12','#ffc97400'));
  }
  // Recessed spectator tiers. Breaks between seating blocks line up as aisles.
  const crowd=['#342960','#3a2d67','#252659','#402c63','#283262','#583669'];
  for(let j=0;j<4;j++){
    const y=278+j*18,r=4.6+j*.55,step=16+j*1.65;
    for(let i=-Math.ceil(w/step*.5);i<=Math.ceil(w/step*.5);i++){
      const x=w*.5+i*step+(j%2)*5+(random()-.5)*3;
      if(Math.abs(i)%13===0||random()<.16)continue;
      const yy=y+random()*6,tint=crowd[Math.floor(random()*crowd.length)];
      const h=x+random()*3-1.5;
      box(c,x-r*1.46,yy-r,2.92*r,r*3.05,3,tint);
      oval(c,h,yy-7,r*.8,r*.96,'#483061');
      oval(c,h,yy-9.2,r*.89,r*.78,'#24214c');
      path(c,[h-r*.64,yy-9-r*.47,h-r*.18,yy-9-r*.84,h+r*.29,yy-9-r*.69],null,'#b3a0e42e',.86);
      if(random()<.18){
        const side=random()<.5?1:-1;
        path(c,[x+side*4,yy-2,x+side*9,yy-7,x+side*10,yy-13],null,tint,3);
        if(random()<.25)path(c,[x+side*10,yy-13,x+side*10,yy-18],null,i%3?'#80fdfc70':'#e5aaff73',1.65);
      }
    }
    box(c,0,y+2,w,14,0,grad(c,y+2,14,'#7056a418','#120d36c4'));
  }
  box(c,0,259,w,80,0,grad(c,259,80,'#21134262','#18123f58','#120f396c'));
  box(c,0,330,w,31,0,'#130f35');
  box(c,0,330,w,1.4,0,'#ad9bec77');
  // Low ribbon boards carry the same shuttle emblem as the apron.
  const spacing=clamp(w/4.4,95,137);
  for(let i=-Math.ceil(w/spacing/2);i<=Math.ceil(w/spacing/2);i++){
    const x=w*.5+i*spacing,pink=i%2!==0;
    box(c,x-spacing*.5+1,334,spacing-2,25,2,grad(c,334,25,'#503695','#34237a','#271862'));
    for(const side of [-1,1]){
      for(let k=0;k<3;k++){
        const a=x+side*(spacing*.5-5-6*k);
        path(c,[a,336,a-side*9,346,a,357,a+side*3,357,a-side*5,346,a+side*3,336],pink?'#e580fe1a':'#73ebff20');
      }
      path(c,[x+side*9,346,x+side*22,345,x+side*26,347,x+side*10,347],pink?'#ffbde048':'#8acaff63');
    }
    feather(c,x,346,.83,pink?'#ffbce77a':'#98e6fd94');
  }
  box(c,0,359,w,5,0,'#111537');
  box(c,0,360,w,1,0,'#9078d478');
}

function flooring(c,w,at,lights,random){
  const pt=(x,z)=>{const p=at(x,0,z);return [p.x,p.y];};
  const court=[...pt(-1,-1),...pt(1,-1),...pt(1,1),...pt(-1,1)];
  box(c,0,363,w,287,0,grad(c,363,287,'#32357e','#304d94','#2b448c','#1b3267','#101f46','#101639'));
  box(c,0,363,w,19,0,grad(c,363,19,'#070c3ea6','#3e37ac00'));
  // Venue mats have a narrow raised lip above the blue safety surround.
  const end=at(1,0,1.15).x,lane=clamp((w-end-2)/(end-at(0,0,1.15).x),.032,.11);
  const edge=[...pt(-1-lane,-1.12),...pt(1+lane,-1.12),...pt(1+lane,1.15),...pt(-1-lane,1.15)];
  c.save();c.translate(0,3);
  path(c,edge,'#101d47a3','#121e4364',3);c.restore();
  path(c,edge,grad(c,374,168,'#0c9881','#0d8878','#076c66'),'#67d5b795',1.6);
  path(c,court,grad(c,383,148,'#10a181','#13af8a','#11a988','#0a8a77'));
  c.save();
  path(c,court,null);c.clip();
  // The strips of bonded flooring share a very shallow sheen.
  for(let i=-4;i<4;i++){
    const x=i/4;
    path(c,[...pt(x,-1),...pt(x,1),...pt(x+.25,1),...pt(x+.25,-1)],i%2?'#06535109':'#befed808');
    path(c,[...pt(x,-1),...pt(x,1)],null,'#0647431f',.7);
  }
  c.restore();
  // Matte reflections of the lamps, gently broken by the grain of the mat.
  for(const p of lights){
    const x=p.x*.83+w*.085;
    c.save();c.translate(x,385);c.scale(.63,1.66);
    oval(c,0,0,94,94,glow(c,0,0,94,'#fff4c621','#fffccb10','#fcfadc00'));
    c.restore();
  }
  for(let i=0;i<w*3;i++){
    const x=random()*w,y=364+random()*195;
    box(c,x,y,.6+random()*8,.45,0,i%2?'#d9fcff12':'#05182413');
  }
  // Singles side lines, doubles long service lines and the short service
  // boxes are measured as ratios of a 13.4 × 6.1 m badminton court.
  const line=(x,z,u,v,width=1.65)=>{
    const points=[...pt(x,z),...pt(u,v)];
    path(c,points,null,'#00655453',width+.85);
    path(c,points,null,'#eefff1ec',width);
  };
  for(const side of [-1,1]){
    line(side*rules.long,-1,side*rules.long,1);
    line(side*rules.short,-1,side*rules.short,1);
    line(-1,side*rules.single,1,side*rules.single);
    line(side*rules.short,0,side,0);
  }
  path(c,[...court,court[0],court[1]],null,'#eefff1',2.3);
  for(const side of [-1,1]){
    // A subtle court mark in the runoff, kept clear of the action buttons.
    const x=w/2+side*Math.min(290,w*.235);
    c.save();c.translate(x,554);c.scale(1,.59);c.transform(1,0,.3,1,0,0);
    feather(c,0,0,.88,'#b8d7f66a');
    for(const d of [-1,1])path(c,[d*10,1,d*31,1,d*11,3],'#b8d7f65a');
    c.restore();
  }
}

function upright(c,at,z){
  const base=at(0,0,z),top=at(0,82,z),s=(base.y-top.y)/82;
  c.save();c.translate(base.x,base.y);c.scale(s,s);
  oval(c,3,2,16,4.2,'#07344767');
  // Wheel, ballast, then a slim anodised standard with tensioning collars.
  for(const dx of [-8,8])oval(c,dx,3,2.3,2.3,'#111935','#607492',.6);
  box(c,-11,-4.8,22,8.6,2.3,grad(c,-4.8,9,'#8385cb','#444894','#243260'),'#12254c',1);
  path(c,[-11,-4,-6,-7,6,-7,11,-4],'#a9c4ef');
  box(c,-9,0,18,1,0,'#34eaed');
  const steel=c.createLinearGradient(-3,0,3,0);
  for(const [p,color] of [[0,'#343775'],[.24,'#7998df'],[.38,'#d4e9ff'],[.59,'#5584c4'],[1,'#343878']])steel.addColorStop(p,color);
  box(c,-3,-86,6,82,1.5,steel,'#0f2350',1.1);
  for(const y of [-82,-42,-12]){
    box(c,-3.6,y,7.2,4.2,1,grad(c,y,4,'#96bce7','#314374','#232959'),'#132448',.7);
    box(c,-2.7,y+.3,5.4,1,.4,'#bddcf4');
  }
  box(c,-3.3,-86,6.6,3.2,1,grad(c,-86,3,'#fffacf','#fabc4e','#dc7433'));
  box(c,-3,-21,6,6,0,'#293577');
  box(c,-3,-20,6,1.8,0,'#93ffe8');
  c.restore();
}

function badmintonNet(c,at){
  // The top tape and mesh share a slight catenary between the standards.
  const point=(z,h)=>{
    const p=at(0,h-82+tapeHeight(z),z);
    return [p.x,p.y];
  };
  const cord=h=>{
    const p=[];
    for(let i=-8;i<=8;i++)p.push(...point(i/8,h));
    return p;
  };
  const base=(z,dx,dy)=>{const p=at(0,0,z);return [p.x+dx,p.y+dy];};
  path(c,[...base(-1,4,0),...base(1,6,0),...base(1,20,4),...base(-1,15,4)],'#09294e21');
  for(let i=0;i<5;i++)path(c,[...base(-1,5+i*2,0),...base(1,6+i*3,4)],null,'#07274d0c',1);
  upright(c,at,-1);
  path(c,[...cord(82),...point(1,42),...point(0,42),...point(-1,42)],'#0e1f41aa','#101938bb',1.5);
  const threads=Math.round(clamp(Math.abs(point(1,42)[0]-point(-1,42)[0])/2.45,15,34));
  for(let i=1;i<threads;i++){
    const z=-1+2*i/threads;
    path(c,[...point(z,42),...point(z,81)],null,'#a2d6de73',.68);
  }
  for(let i=1;i<13;i++)path(c,cord(42+i*3),null,'#8bb7cb7c',.62);
  path(c,cord(42),null,'#1b2e4e',1.8);
  path(c,cord(42.5),null,'#9ab8d9',.75);
  path(c,cord(80.9),null,'#10173f',5.15);
  path(c,cord(81.2),null,'#c9e7ff',3.45);
  path(c,cord(81.9),null,'#fffef1',2.2);
  upright(c,at,1);
}

function paint(c,w,at,lights){
  const random=rng(1287);
  c.lineCap='round';c.lineJoin='round';
  stands(c,w,lights,random);
  flooring(c,w,at,lights,random);
  badmintonNet(c,at);
}
export function arena(c,w,at,t=0){
  let entry=layers.get(at);
  if(!entry||entry.w!==w){
    const lights=fixtures(w);
    entry={w,lights,draw:scenery(ctx=>paint(ctx,w,at,lights))};
    layers.set(at,entry);
  }
  c.save();
  if(typeof document==='undefined'||!c.getTransform)paint(c,w,at,entry.lights);
  else entry.draw(c,w,650);
  for(const p of entry.lights){
    // Dust only within the beams. Limited to a few dim motes per fixture.
    for(let i=0;i<5;i++){
      const phase=p.x*.37+i*4.58,life=(t*.063+phase%1+1)%1;
      const y=p.y+24+life*122,x=p.x+Math.sin(phase)*32*life+Math.sin(t*.69+phase)*7;
      c.globalAlpha=.36*Math.sin(Math.PI*life);
      oval(c,x,y,.6,.6,'#ffe4ba');
    }
  }
  c.globalAlpha=1;
  // A restrained moving LED glint stays on the ribbon board.
  for(const side of [-1,1]){
    const x=w/2+side*((t*.064%1)*(w*.5+160)-80);
    const g=c.createLinearGradient(x-72,0,x+72,0);
    g.addColorStop(0,'#80eeff00');g.addColorStop(.5,'#9affffbc');g.addColorStop(1,'#80eeff00');
    box(c,x-72,333,144,1.25,0,g);
  }
  c.restore();
}
