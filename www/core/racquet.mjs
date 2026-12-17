import {viewport,clamp,campaign,rng,landscape,effects,grad,box,label,path,oval,glow} from './arcade.mjs';

export const stepToward=(x,target,speed)=>x+clamp(target-x,-speed,speed);
export const roster=(id,goal)=>campaign((level,tier)=>{
  const d=(level-1)/49;
  const clubs=['Milo','Rin','Otto','June','Kai','Eva','Rio','Luz','Arlo','Nova'];
  return {level,tier,goal,d,opponent:clubs[(level-1)%10],style:(level-1)%3,seed:level*497+id.charCodeAt(1)*238,lag:.32-.19*d};
});

// Side +1 always belongs to the player. Only the speed of the incoming ball
// changes under Focus, so controls stay responsive during slow motion.
export function match(api,id,stage,names,setup){
  const v=viewport(),fx=effects(),keys=new Set(),boost=[0,0,0],{opponent}=stage;
  let goal=stage.goal;
  const back=landscape(id,(c,w,h)=>{
    c.fillStyle=grad(c,0,h,...(id==='shuttle'?['#271b60','#714cc6','#103846']:['#27beff','#b5f2ff','#0886cb']));
    c.fillRect(0,0,w,h);
    for(let i=0;i<w;i+=78)box(c,i,105+25*Math.cos(i),70,160,7,'#ffffff38');
  });
  let score=[0,0],ending=0,last='',best=0,buttons=[],wins=0;
  const s={stage,fx,keys,boost,sound:api.sound,random:rng(stage.seed),phase:'serve',side:1,
    age:0,clock:0,rally:0,w:900,m:450,point,hint:'',score,server:1,
    axis:(a,b)=>Number(keys.has(b))-Number(keys.has(a)),
    hit(side,voice,x,y,powered=false){
      s.rally++;best=Math.max(best,s.rally);s.side=-side;s.phase='play';s.age=0;
      if(side===1){if(s.rally>1)boost[1]=0;if(powered)boost[2]=0;}
      api.sound(voice);
      if(s.court==='padel')fx.emit(x,y,powered?'#ffcd45':'#f5fcff',powered?19:7);
    }
  };
  const choices=Object.keys(api.courts||{});
  s.court=choices.includes(api.court)?api.court:choices[0];
  if(s.court==='full')goal=21;
  let game=setup(s),layout=[900,650];
  const choosing=()=>api.courts&&s.phase==='serve'&&!score[0]&&!score[1]&&!game.retry?.();
  function changeCourt(court){
    if(court===s.court)return;
    s.court=court;goal=court==='full'?21:stage.goal;
    api.onCourt?.(court);
    keys.clear();touching=null;
    game=setup(s);resize(...layout);reset();api.sound('tap');
  }
  function hud(){
    api.hud('You  '+score[0],opponent+'  '+score[1]);
    api.gauges?.(Math.min(score[0]/goal,1),Math.min(score[1]/goal,1));
  }
  function reset(){
    s.phase='serve';s.rally=0;s.age=0;s.side=s.server;game.ready();
  }
  function point(side,why){
    if(s.phase!=='play')return;
    score[side===1?0:1]++;
    if(side===1)wins++;
    const total=score[0]+score[1],deuce=total>=goal*2-2;
    s.server=id==='shuttle'?side:id==='padel'?(Math.floor((total+1)/2)%2?-1:1):
      (deuce?(total%2?-1:1):(Math.floor(total/2)%2?-1:1));
    if(s.side===1)boost[1]=0;
    last=why;s.phase='point';s.age=0;boost[0]=0;
    if((Math.max(...score)>=goal&&Math.abs(score[0]-score[1])>=2)||
      (s.court==='full'&&Math.max(...score)===30))ending=side;
    api.sound(side===1?'point':'oops');hud();
    if(side===1)fx.emit(s.m,268,'#ffe65a',26);
  }
  function resize(w,h){
    layout=[w,h];v.fit(w,h,650*w/h,650);s.w=v.W;s.m=v.W/2;
    game.resize?.();
    const count=game.actions.length,space=Math.min(158,(s.w-20)/(count||1));
    buttons=game.actions.map((text,i)=>({x:s.m+(i-(count-1)/2)*space,y:599,w:space-9,h:68,text}));
  }
  resize(900,650);hud();reset();
  function tick(dt){
    if(s.phase==='done')return;
    s.clock+=dt;s.age+=dt;fx.tick(dt);
    if(s.phase==='point'){
      if(s.age<1.15)return;
      if(!ending){reset();return;}
      s.phase='done';
      if(ending===1)api.win(100*wins+best*8+stage.level*15+Math.max(0,goal-score[1])*35,score[1]<=Math.floor(goal/3)?3:score[1]<=Math.floor(goal*.7)?2:1);
      else api.lose(opponent+' wins '+score[1]+'–'+score[0]+'. '+game.tip);
      return;
    }
    if(s.phase==='serve'&&s.server===-1&&s.age>=1.05)game.serve(-1);
    game.step(dt,s.side===1&&boost[1]?dt*.54:dt);
  }
  function action(i){
    if(s.phase==='serve'&&s.server===1)game.serve(1,i);
    else if(s.phase==='play'&&s.side===1)game.action(i);
  }
  function key(k,down){
    k=k.toLowerCase();
    if(!down){keys.delete(k);return;}
    if(keys.has(k))return;
    keys.add(k);
    if(k===' '||k==='enter')action(game.auto?.()??0);
    else if(game.shortcuts.includes(k))action(game.shortcuts.indexOf(k));
  }
  // A direction drag owns only its own pointer. A second finger can drive,
  // lob or jump without releasing the movement touch underneath it.
  let touching=null;
  function pointer(type,x,y,id=0){
    [x,y]=v.input(x,y);
    if(type==='cancel'){
      if(id===touching){touching=null;game.input('cancel',0,0);}
      return;
    }
    if(type==='down'){
      if(choosing()&&y<61&&Math.abs(x-s.m)<Math.min(138,s.m-4)){
        changeCourt(choices[Number(x>=s.m)]);return;
      }
      const i=buttons.findIndex(b=>Math.abs(b.x-x)<b.w/2+4&&Math.abs(b.y-y)<46);
      if(i>=0){action(i);return;}
      if(touching!==null)return;
      touching=id;
    }
    if(touching!==id)return;
    game.input(type,x,y,action);
    if(type==='up')touching=null;
  }
  function use(i){
    if(![0,1,2].includes(i)||s.phase==='done'||s.phase==='point')return false;
    if(boost[i]){api.toast?.(names[i]+' is active');return false;}
    boost[i]=true;api.sound('power');
    const p=game.anchor();fx.emit(p.x,p.y,'#ffeda0',18,names[i]);return true;
  }
  function draw(c){
    v.apply(c);c.lineCap='round';c.lineJoin='round';
    if(s.court==='tennis')back(c,s.w,238,.106);
    else back(c,s.w,650,.16);
    game.draw(c);
    fx.draw(c);
    if(choosing()){
      const w=Math.min(138,s.m-4);
      box(c,s.m-w,9,w*2,46,23,'#09213df5','#ecffffbb',1.5);
      for(const [i,key] of choices.entries()){
        const x=s.m+(i-.5)*w,selected=key===s.court;
        if(selected)box(c,x-w/2+4,13,w-8,38,19,grad(c,13,38,'#fffaa4','#ffc343'));
        label(c,api.courts[key],x,33,Math.min(21,w*.22),selected?'#532806':'#e3f2ff');
      }
    }
    const msg=choosing()?'':s.phase==='serve'?(game.retry?.()|| (s.server===1?game.serveHint:opponent+' serves')):s.hint;
    if(msg&&s.phase!=='point'){
      const size=Math.min(22,(s.w-38)/(msg.length*.53));
      c.font=size+'px Lilita, sans-serif';
      const width=c.measureText(msg).width+36;
      box(c,s.m-width/2,14,width,44,22,'#0e2148e8','#b5edffb0',1.6);
      label(c,msg,s.m,36,size);
    }
    buttons.forEach((b,i)=>{
      const held=game.selected?.()===i;
      const cols=game.colors[i],y=b.y+(held?4:0);
      box(c,b.x-b.w/2,y-b.h/2+5,b.w,b.h,23,'#0c173ba6');
      box(c,b.x-b.w/2,y-b.h/2,b.w,b.h,23,grad(c,y-33,66,cols[0],cols[1]),held?'#fff454':'#eaffff',held?5:2);
      box(c,b.x-b.w*.39,y-28,b.w*.78,5,3,'#ffffff57');
      const text=s.phase==='serve'&&s.server===1&&game.serveLabels?game.serveLabels[i]:b.text;
      label(c,text,b.x,y+2,Math.min(26,b.w*.25,b.w*1.53/text.length),'white','#14285273');
    });
    if(s.phase==='point'){
      const k=Math.min(1,s.age*8),width=Math.min(314,s.w-18);
      c.save();c.globalAlpha=k;c.translate(s.m,262+(1-k)*24);
      box(c,-width/2,-53,width,106,28,'#101e44ec','#dffbff',2);
      label(c,score.join('   –   '),0,-16,42,'#ffef95');label(c,last,0,24,21);
      c.restore();
    }
  }
  return {resize,key,pointer,draw,use,multiTouch:id!=='ping',boostState:()=>boost.slice(),screenPoint:(x,y)=>v.screen(x,y),
    update(dt){while(dt>1e-9){const sub=Math.min(dt,1/120);tick(sub);dt-=sub;}},
    state:()=>({mode:id,court:s.court,level:stage.level,phase:s.phase,score:score.slice(),goal,server:s.server,turn:s.side,
      opponent,rally:s.rally,best,last,boost:boost.slice(),buttons,...game.info(),
      report:['You '+score[0]+'–'+score[1]+' '+opponent+' · Best rally '+best,'Win and allow at most '+Math.floor(goal/3)+' points.']})};
}

export function perspective(s,farY,nearY,maxHalf){
  const half=()=>Math.min(maxHalf,s.w*.421);
  const offset=scale=>(s.camera||0)*half()*(scale-.53);
  function place(x,z,h=0){
    const scale=.69/(1-.31*z);
    return {x:s.m+offset(scale)+x*half()*scale,y:farY+scale*(z+1)*(nearY-farY)/2-h*scale,scale};
  }
  function invert(x,y){
    const q=(y-farY)*2/(nearY-farY),z=(q-.69)/(.69+.31*q);
    const center=place(0,z);
    return {x:(x-center.x)/half()/center.scale,z};
  }
  function line(c,x,z,u,t,color,thick=2,h=0){
    const a=place(x,z,h),b=place(u,t,h);path(c,[a.x,a.y,b.x,b.y],null,color,thick);
  }
  function surface(c,w,z,t,color,h=0){
    const a=place(-w,z,h),b=place(w,t,h);
    path(c,[a.x,a.y,place(w,z).x,a.y,b.x,b.y,place(-w,t).x,b.y],color);
  }
  function net(c,height){
    const {x,y,scale}=place(-1.03,0),width=place(1.03,0).x-x,h=height*scale;
    box(c,x,y-h,width,h,1,'#0b265480');
    for(let i=0;i<width;i+=7)path(c,[x+i,y-h,x+i,y],null,'#bbf4ff77',1);
    for(let i=0;i<h;i+=6)box(c,x,y-i,width,1,0,'#b4e4ff70');
    for(const u of [x,x+width])box(c,u-5,y-h-5,10,h+10,3,'#122c50','#9dcbe5',1);
    box(c,x-3,y-h-2,width+6,4,2,'#fffef0');
  }
  return {place,invert,half,line,surface,net};
}

export function marker(c,p,r,color='#fff198'){
  oval(c,p.x,p.y,r,r*.36,'#fff59d30',color,2);
  oval(c,p.x,p.y,r*.36,r*.14,color);
}
export function sphere(c,p,r,yellow=false,lit=false){
  if(lit)oval(c,p.x,p.y,r*2,r*2,glow(c,p.x,p.y,r*2,'#fff689','#ff963800'));
  oval(c,p.x,p.y,r,r,glow(c,p.x-r*.34,p.y-r*.38,r*1.4,'#fff',yellow?'#eaff39':'#fffcf3',yellow?'#acbc00':'#b6c2e2'),'#10235393',1.4);
  if(yellow){
    c.beginPath();c.arc(p.x+r,p.y,r*.85,Math.PI*.62,Math.PI*1.38);c.strokeStyle='#ffffdd';c.lineWidth=1.5;c.stroke();
  }
}
export function streak(c,points,color){
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i];
    c.globalAlpha=.72*i/points.length;
    path(c,[a.x,a.y,b.x,b.y],null,color,1+8*i/points.length);
  }
  c.globalAlpha=1;
}

// Anatomy is in the player's local court coordinates. Both players are
// right-handed. The far side is mirrored once, at the root of the rig.
const courtInk='#202141';
const courtKits=[
  {bright:'#ff7990',main:'#ed2755',deep:'#8b1647',accent:'#ffdc63',
    warm:'#ffce95',skin:'#ed905c',shade:'#a64843',hair:'#43253a'},
  {bright:'#59bcff',main:'#135adc',deep:'#14286e',accent:'#d6ff41',
    warm:'#ffca83',skin:'#d97942',shade:'#8a3f38',hair:'#251e35'}
];
function contour(c,fill,outline,width,first,...segments){
  c.beginPath();c.moveTo(...first);
  for(const s of segments){
    if(s.length===2)c.lineTo(...s);
    else if(s.length===4)c.quadraticCurveTo(...s);
    else c.bezierCurveTo(...s);
  }
  if(fill){c.closePath();c.fillStyle=fill;c.fill();}
  if(outline){c.strokeStyle=outline;c.lineWidth=width;c.stroke();}
}
function across(c,r,...colors){
  const fill=c.createLinearGradient(-r,0,r,0);
  colors.forEach((ink,i)=>fill.addColorStop(i/(colors.length-1),ink));
  return fill;
}
function bone(c,a,b){
  const x=b.x-a.x,y=b.y-a.y;
  c.save();c.translate(a.x,a.y);c.rotate(Math.atan2(-x,y));
  return Math.hypot(x,y);
}
const between=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});

// The bulk of each muscle sits away from the joint. Keep the sock, wrist
// tape or sleeve in the lower limb frame rather than pinning it to the torso.
function segment(c,a,b,r,end,kit,part){
  const l=bone(c,a,b),calf=part==='shin',forearm=part==='forearm';
  const bulge=calf?1.38:forearm?1.17:1;
  contour(c,across(c,r,kit.shade,kit.skin,kit.warm,kit.skin),courtInk,.83,
    [-r,0],[0,-1.7*r,r,0],[r*bulge,l*.42,end,l],[0,l+end*1.5,-end,l],
    [-r*bulge*1.2,l*.43,-r,0]);
  if(calf||forearm){
    const t=l*(calf?.59:.6),edge=calf?l+1:l*.82;
    const w=calf?3.87:3.38;
    contour(c,across(c,w,'#8293ca','#f0f5ff','#fff','#ccdbf3'),courtInk,.62,
      [-w,t],[0,t+1.7,w,t],[w-.6,edge],[0,edge+1.3,.6-w,edge]);
    if(calf)path(c,[1-w,t+2,w-1,t+2],null,kit.main,1.4);
    else path(c,[-w+1,t+1,-w+1,edge-1],null,kit.accent,1.5);
  }
  c.restore();
}
function courtFoot(c,ankle,dir,tip,kit){
  c.save();c.translate(ankle.x,ankle.y);c.scale(dir,1);c.rotate(tip);
  contour(c,grad(c,-3,9,'#fff','#f8fbff','#9db8dc','#465999'),courtInk,1,
    [-4,-2],[-1,0,2,-2],[4,-2,6,1,10,1],[13,1,13,4,11,5],[4,7,-4,5],[-5,2,-4,-2]);
  path(c,[-4,4,4,5,11,4],null,'#fff',1.35);
  path(c,[-3,0,1,2,6,1,2,3,-3,2],kit.main);
  path(c,[4,-.5,7,0,9,2,6,1],kit.accent);
  c.restore();
}
function courtLeg(c,hip,ankle,knee,dir,tip,kit,away){
  segment(c,hip,knee,5.9,3.6,kit,'thigh');
  segment(c,knee,ankle,3.55,2.27,kit,'shin');
  oval(c,knee.x,knee.y,3.45,3.56,kit.skin);
  contour(c,null,kit.shade,.68,[knee.x-2.5,knee.y+.6],[knee.x-.5,knee.y-.52,knee.x+1,knee.y+.48]);
  contour(c,null,kit.warm,.9,[knee.x+1,knee.y-2.2],[knee.x+3,knee.y-1,knee.x+2.2,knee.y+1]);
  const hem=away?.58:.36,l=bone(c,hip,between(hip,knee,hem));
  contour(c,across(c,7,'#141d4e','#2c386c','#4d6094','#1c2d61'),courtInk,.9,
    [-6,-2],[5,-3],[7,l],[1,l+2,-7,l-1]);
  if(away){
    path(c,[dir*4,0,dir*6,l-1,dir*2,l],kit.accent);
    path(c,[-5,l-3,1,l-2,5,l-2],null,'#8196bc',.85);
  }
  c.restore();courtFoot(c,ankle,dir,tip,kit);
}
function courtArm(c,a,b,hand,kit,away){
  segment(c,a,b,4.55,3.3,kit,'upper');
  segment(c,b,hand,3.46,2.15,kit,'forearm');
  oval(c,b.x,b.y,3.18,3.15,kit.skin);
  contour(c,null,kit.warm,.95,[b.x-1,b.y-2],[b.x+1,b.y-2.8,b.x+2,b.y]);
  if(away){
    const l=bone(c,a,b)*.61;
    contour(c,across(c,5,kit.deep,kit.main,kit.bright),courtInk,.9,
      [-5.8,0],[-4,-7,5,-6,5,0],[5.7,l],[0,l+2,-5.7,l]);
    path(c,[-5,l-2,0,l-1,5,l-2],null,kit.accent,1.45);
    c.restore();
  }
}
function courtHand(c,hand,angle,kit,open=false){
  c.save();c.translate(hand.x,hand.y);c.rotate(angle);
  if(open){
    contour(c,kit.skin,courtInk,.83,[-3,-1],[1,-2,3,-3],[5,-4,5,-2],[3,-1],[8,-1],
      [9,0,7,1],[4,2.4,2,2.6],[-2,2]);
    contour(c,null,kit.warm,1.05,[1,-.5],[4,-.5,7,0]);
    path(c,[4,1,6,.65],null,kit.shade,.55);
  }else{
    oval(c,0,-.15,4.6,3.8,grad(c,-4,8,kit.warm,kit.skin,kit.shade),courtInk,.92);
    for(let i=-2;i<=2;i+=2)path(c,[i,-2.3,i+1,.5],null,kit.shade,.65);
    oval(c,1.8,1.4,2.95,1.6,kit.warm,kit.shade,.52,-.46);
  }
  c.restore();
}
function courtRacket(c,arm,reach,kit,strings,hot){
  const rx=arm.rx??(strings?16:18),ry=arm.ry??(strings?12.5:16);
  // Translate to the requested face centre first. Turning the face on its
  // long axis must not move the contact point or foreshorten the handle.
  c.save();c.translate(arm.x,arm.y);c.rotate(arm.roll);
  const butt=-reach-7,shaft=-reach+12;
  box(c,butt,-2.5,20,5,1,'#13223f',courtInk,1);
  for(let i=butt+2;i<shaft-1;i+=3)path(c,[i,-2,i+1.4,2],null,'#94afd5',.9);
  box(c,butt-1,-3,2.7,6,1,kit.accent);
  c.scale(1,Math.cos(arm.tilt||0));
  for(const d of [-1,1]){
    const throat=[shaft-2,0,shaft+3,d*1,-rx*.8,d*ry*.58];
    path(c,throat,null,courtInk,4);path(c,throat,null,strings?'#edffff':kit.bright,1.85);
  }
  if(hot)oval(c,0,0,31,31,glow(c,0,0,31,'#ffc73ed4','#ffa40000'));
  if(strings){
    oval(c,0,0,rx,ry,'#e9f9ff18');
    c.beginPath();
    for(let j=-4;j<=4;j++){
      const u=j/5,v=Math.sqrt(1-u*u);
      c.moveTo(u*rx,-ry*v);c.lineTo(u*rx,ry*v);
      c.moveTo(-rx*v,u*ry);c.lineTo(rx*v,u*ry);
    }
    c.lineWidth=.67;c.strokeStyle='#f7ffffce';c.stroke();
    oval(c,0,0,rx,ry,null,courtInk,4.2);
    oval(c,0,0,rx,ry,null,hot?'#ffe567':'#f7fdff',2.64);
    for(const a of [0,Math.PI]){
      c.beginPath();c.ellipse(0,0,rx,ry,0,a-.69,a+.69);
      c.strokeStyle=hot?'#ffb544':kit.main;c.lineWidth=2.55;c.stroke();
    }
    oval(c,0,0,rx-1.5,ry-1.5,null,'#273658',.9);
  }else{
    oval(c,0,2.6,rx,ry,kit.deep,courtInk,2.5);
    oval(c,0,0,rx,ry,grad(c,-ry,ry*2,kit.bright,kit.main,kit.deep),courtInk,2.2);
    oval(c,0,0,rx-1.6,ry-1.6,null,hot?'#ffe85c':'#f8faff',1.4);
    path(c,[3,-12,-4,0,3,12,-10,0],'#ffffff55');
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(i*i+j*j<7){
      oval(c,i*4.86,j*4.37+.8,1.44,1.32,'#ffffff93');
      oval(c,i*4.86,j*4.37,1.44,1.32,'#171636e8');
    }
  }
  c.restore();
}
function courtKit(c,hip,center,tilt,twist,run,kit,away){
  if(!away){
    c.save();c.translate(hip.x,hip.y);c.rotate(tilt*.28);
    const flare=run*3.1;
    contour(c,across(c,18,kit.deep,kit.main,'#ff738b',kit.main,kit.deep),courtInk,1,
      [-9,-6],[-14,-1,-14,3,-18+flare,9],[-10,13,9,14,18+flare,9],[13,2,12,-1,9,-6]);
    for(let i=-2;i<=2;i++){
      const u=i*6.1+flare;
      path(c,[i*3,-3,u-2,9,u+.5,10],i<0?'#76104e88':'#b926549c');
      path(c,[u-2,9,u-1,4],null,'#ffafd288',1);
    }
    contour(c,null,'#fff3da',1.4,[-16+flare,8],[-5,11,6,11,16+flare,8]);
    c.restore();
  }
  c.save();c.translate(center.x,center.y);
  // Shear the jersey from the shoulder line to the pelvis. Dart and seam
  // placement follow the same transform, even at full extension.
  const h=hip.y-center.y;
  c.transform(1,tilt,(hip.x-center.x)/28,h/28,0,0);
  c.scale(1-.16*Math.abs(twist),1);
  const panels=across(c,15,kit.deep,kit.main,kit.bright,kit.main,kit.deep);
  contour(c,panels,courtInk,1.05,[-5,-3],[-12,-2,-15,1,-14,5],
    [-11,10,-8,15,-11,24],[-6,27,5,27,11,24],[9,15,11,12,14,6],
    [16,1,12,-2,5,-3]);
  if(away){
    path(c,[-11,3,8,12,12,6,4,8],kit.accent);
    path(c,[-11,6,7,14,2,15],kit.bright);
    path(c,[-6,-2,0,4,6,-2],null,'#e7f7ff',1.7);
    path(c,[6,3,10,2,8,5],'#fff');
  }else{
    for(const d of [-1,1]){
      contour(c,kit.skin,null,0,[d*7,-2],[d*15,0,d*15,2,d*13,6],[d*10,7,d*7,3]);
      contour(c,kit.deep,null,0,[d*12,7],[d*7,9,d*4,7],[d*7,12,d*10,21],[d*10,12]);
      contour(c,null,'#ff829a',1.2,[d*7,-1],[d*9,6,d*13,8]);
    }
    contour(c,'#f9f6ed',null,0,[-9,-2],[-8,6,-4,9,0,11],[4,9,8,6,9,-2],[5,-3],[-5,-3]);
    contour(c,kit.skin,kit.shade,.7,[-7,-3],[-6,9,6,9,7,-3]);
    path(c,[-10,21,0,23,10,21,10,24,1,25,-10,24],'#fff8f9');
    path(c,[-3,11,0,13,3,11,0,15],kit.accent);
  }
  path(c,[-9,14,-2,18,-9,16],kit.deep);
  path(c,[9,16,1,20,9,18],kit.deep);
  path(c,[-5,21,4,20,7,19],null,'#fff6',.8);
  c.restore();
}

function courtHead(c,center,look,tilt,sway,kit,away){
  c.save();c.translate(center.x+look*2,center.y-12);
  c.rotate(tilt*.3);
  contour(c,grad(c,4,10,kit.shade,kit.skin),courtInk,.92,[-3.8,4],[-4,11],[0,16,4,11],[3,4]);
  if(away){
    contour(c,across(c,9,kit.shade,kit.skin,kit.warm,kit.skin),courtInk,1,
      [-8,-2],[-7,5,-4,9,1,10],[5,9,8,5,8,-2],[8,-11,-8,-12,-8,-2]);
    for(const d of [-1,1]){
      oval(c,d*7.8,1,1.5,2.6,kit.skin,courtInk,.65);
      path(c,[d*2+look,-.65,d*5+look,-1.6],null,'#381d2c',1.2);
      oval(c,d*3.6+look,1,1,1.38,'#351f30');
    }
    path(c,[look,2,look+1,4,look-.4,4],null,kit.shade,.76);
    path(c,[-1.6+look,6,1.8+look,6],null,'#792b32',.87);
    contour(c,kit.hair,courtInk,1,[-8,1],[-10,-4,-8,-10,-5,-10],[-6,-13],[-1,-11],[6,-14],
      [4,-11],[11,-11,9,-4,8,1],[6,-4],[0,-2,-6,-5]);
    path(c,[-6,-7,2,-10,-1,-8,6,-9],null,'#875064',1);
    contour(c,grad(c,-7,4,'#fff681',kit.accent),courtInk,.6,
      [-8,-6],[0,-7,8,-6],[8,-3],[0,-4,-8,-3]);
  }else{
    // Seen from behind, the visor and cheek turn toward the incoming ball.
    if(look<0)c.scale(-1,1);
    const profile=Math.abs(look);
    oval(c,1.6+profile,0,6.9,8.4,kit.skin,courtInk,.84);
    if(profile>.63)path(c,[8,0,10,2,8,3],kit.warm,kit.shade,.53);
    contour(c,across(c,9,kit.hair,'#843950',kit.hair),courtInk,1,
      [-8,-1],[-10,-13,6,-14,8,-4],[7,4,4,7,0,9],[-7,7,-9,2,-8,-1]);
    oval(c,5.5,2,1.6,2.6,kit.warm,kit.shade,.75);
    path(c,[7,-3,11+profile*4,-2,9+profile,-5,4,-6],kit.main,courtInk,.83);
    contour(c,grad(c,-8,6,'#ffb485',kit.main),courtInk,.85,
      [-8,-6],[1,-7,8,-6],[9,-3],[1,-2,-8,-2]);
    path(c,[-7,-5,1,-5,7,-5],null,'#fff1df',.9);
    c.translate(-5,0);c.rotate(.17+sway);
    contour(c,grad(c,-4,24,'#9c4a58',kit.hair,'#271732'),courtInk,.84,
      [2,0],[-7,-4,-11,0,-11,6],[-11,13,-7,14,-11,19],[-2,15,-5,6,2,3]);
    contour(c,null,'#aa5864',1.1,[-3,1],[-9,3,-7,9,-9,12]);
    oval(c,-1,1,1.7,3.2,kit.accent,courtInk,.65,.44);
  }
  c.restore();
}

// Find a projected elbow between the shoulder and fixed wrist. The bend
// fades at full reach and stays on the outside during low pickups.
function courtElbow(a,b,pole){
  const x=b.x-a.x,y=b.y-a.y,d=Math.max(.01,Math.hypot(x,y));
  const bend=pole*Math.min(14.5,Math.sqrt(Math.max(0,17.5**2-d*d/4)));
  return {x:a.x+x*.49-y/d*bend,y:a.y+y*.49+x/d*bend};
}
export function player(c,p,pose,size,{badminton=false,away=false,side=1,boost=0,power=0,arm,tennis=false}={}){
  const {jump=0}=pose;
  const kit=courtKits[Number(away)];
  const run=arm.run||0,lift=arm.lift||0,bob=4*Math.abs(run);
  const stride=arm.stride??pose.stride??0,time=arm.time??0,toss=arm.toss||0;
  const low=clamp(-lift/16,0,1),up=clamp((-arm.y-85)/32,0,1);
  const look=clamp(arm.x/43,-1,1);
  const lean=arm.lean??look*Number(!!pose.moving);
  const strings=tennis||arm.tennis||badminton;
  const reach=arm.length||(strings?39:34);
  const ux=Math.cos(arm.roll),uy=Math.sin(arm.roll);
  const wrist={x:arm.x-reach*ux,y:arm.y-reach*uy};
  const cross=clamp((-arm.x-3)/31,0,1);
  const reachSide=clamp((Math.abs(wrist.x)-16)/23,0,1);
  const hip={x:lean*3+reachSide*look*3+look*2,y:-45+low*2};
  const center={x:hip.x+lean*3+look*(low*6+reachSide*4)-cross*2,
    y:-71+low*7+Math.sin(time*3)*.7-up*2};
  const tilt=clamp((wrist.y-center.y)*.006,-.17,.22)-up*.09+toss*.19;
  const shoulder={x:center.x+clamp(arm.shoulder??11,-3,13),y:center.y+tilt*10+2};
  const second={x:center.x-11+5*cross,y:center.y-tilt*11+2};
  const twoHands=!!arm.backhand&&!arm.free&&!toss;
  const counter=clamp((Math.abs(arm.x)-43)/25,0,1);
  const rest={x:second.x-6-counter*21-run*4+toss*3,y:second.y+6-run*6-toss*40+up*10-low*7};
  const other=arm.free||between(rest,{x:wrist.x+ux*7.1,y:wrist.y+uy*7.1},arm.grip??Number(twoHands));
  c.save();c.translate(p.x,p.y);c.scale(side*size,size);
  c.lineCap='round';c.lineJoin='round';
  oval(c,4,0,31,6.2,'#0c265560',boost?'#57fff2':null,1.5);
  if(boost)oval(c,0,0,39,9,null,'#a9ffffac',1.8);
  c.translate(0,-jump-bob-lift);
  const strideLift=(pose.moving?Math.sin(stride):0)*(1-low);
  for(const d of [-1,1]){
    const raised=Math.max(0,d*strideLift)*12+(lift>4||jump?d<0?11:3:0);
    const span=18+run*10+low*7+reachSide*3;
    const ankle={x:d*span-lean*3-strideLift*5,y:-5+bob+Math.min(lift,0)-raised-1.25*(1-d*look)};
    const socket={x:hip.x+d*6,y:hip.y};
    const knee=between(socket,ankle,.48);
    knee.x+=d*(4.8+low*6)+lean*5;
    knee.y-=raised*.36;
    if(raised<2&&lift<=0&&!jump)oval(c,ankle.x+2*d,ankle.y+5,10,1.8,'#0d214c7a');
    courtLeg(c,socket,ankle,knee,d,raised*.032,kit,away);
  }
  const support=()=>{
    const elbow=courtElbow(second,other,-1);
    courtArm(c,second,elbow,other,kit,away);
    if(!twoHands||arm.grip<.96){
      const open=!!arm.free||toss>.04||up>.45||counter>.5||low>.27;
      courtHand(c,other,Math.atan2(other.y-elbow.y,other.x-elbow.x),kit,open);
    }
  };
  const striking=()=>{
    courtArm(c,shoulder,courtElbow(shoulder,wrist,arm.backhand?-1:1),wrist,kit,away);
    courtRacket(c,arm,reach,kit,strings,power||arm.power);
    courtHand(c,wrist,arm.roll,kit);
    if(twoHands&&!(arm.grip<.96)) courtHand(c,other,arm.roll,kit);
  };
  if(!away||!twoHands)support();
  if(!away&&twoHands)striking();
  courtKit(c,hip,center,tilt,cross,run,kit,away);
  courtHead(c,center,look,tilt,run*.32+lean*.16+Math.sin(time*4)*.07,kit,away);
  if(away&&twoHands)support();
  if(away||!twoHands)striking();
  c.restore();
}
