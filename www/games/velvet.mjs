import {campaign,clamp,dist,rng,viewport,grad,glow,path,box,oval,label,pill,scenery} from '../core/arcade.mjs';
import {W,H,R,D,head,pockets,cushions,left,goalFor,allowed,rack,plan,cut,trace,simulate,strike,resolveShot,spotEight,placeCue,fits,velocity,bankCuts} from '../core/billiards.mjs';

export const items={en:['Line Up','Rewind','Guide']};
export const stages=campaign(level=>({error:.056-level*.00098,seed:level*47}));
const PI=Math.PI;
const color=['#fffeef','#ffbe06','#1068eb','#e72332','#9e43d1','#ff7019','#04946d','#a71d41','#0b101c'];
const names=['Solids','Stripes','Black 8'];
const choices={
  shortBreak:['Illegal break','Accept table','Break yourself','Let rival break'],
  breakEight:['Eight on break','Spot the 8','Break again'],
  scratchEight:['Eight and scratch','Spot 8 · in hand','Break yourself']
};
function club(c,w,h){
  c.fillStyle=glow(c,w*.5,h*.56,Math.max(w,h)*.7,'#235750','#0b3032','#040f18');c.fillRect(0,0,w,h);
  for(let i=-h;i<w+h;i+=46){
    path(c,[i,0,i+h,h],null,'#bcd8c00a');
    path(c,[i,0,i-h,h],null,'#bcd8c00a');
  }
  for(const a of [0,1]){
    c.save();c.translate(a*w,0);c.scale(a?-1:1,1);
    for(let i=0;i<4;i++)path(c,[12+i*5,0,12+i*5,h*.3,38+i*5,h*.5,12+i*5,h],null,'#fed78a38',1.5);
    c.restore();
  }
}
function table(c){
  const random=rng(705);
  c.translate(50,50);
  box(c,-42,-35,W+84,H+82,52,'#010b14ac');
  box(c,-40,-40,W+80,H+80,49,grad(c,-40,440,'#ffecac','#c27830','#ffe4a5','#81481d'),'#140e16',4);
  box(c,-37,-37,W+74,H+74,48,grad(c,-42,444,'#965135','#391515','#71321e','#401319'),'#ffd989',1.7);
  c.save();c.clip();
  for(let i=0;i<340;i++){
    const x=random()*800-40,y=random()*440-40;
    const f=i%2?'#fddb8b25':'#14061a5a';
    if(x<0||x>W)path(c,[x,y-120,x+random()*3,y,x,y+120],null,f,.3+random());
    else path(c,[x-140,y,x,y+random()*3,x+150,y],null,f,random());
  }
  c.restore();
  box(c,-17,-17,W+34,H+34,22,'#042625','#311818',3);
  box(c,-4,-4,W+8,H+8,14,glow(c,336,146,462,'#239b85','#09816f','#01453e'));
  // Bake the cloth grain, rubber bevels and polished rails once.
  for(let i=0;i<50000;i++){
    c.fillStyle=i%2?'#ddfcff18':'#0013211c';c.fillRect(random()*W,random()*H,.76,.65);
  }
  for(const [a,b,d,e] of cushions){
    const p=[...a,...b,...d,...e];
    c.save();c.translate(0,2);path(c,p,'#00202077','#00202066',3);c.restore();
    path(c,p,'#08564a','#043b34',2);
    path(c,[...b,...d],null,'#39bfa1',2);
    path(c,[...a,...e],null,'#05302d',3);
    path(c,[...a,...b],null,'#609e87',1.2);
  }
  for(let i=1;i<8;i++)if(i!==4)for(const y of [-26,H+26]){
    path(c,[90*i-4,y,90*i,y-3,90*i+4,y,90*i,y+3],'#ffe8bf');
  }
  for(let i=1;i<4;i++)for(const x of [-26,W+26])oval(c,x,i*90,2.8,2.8,'#ffe6b3');
  path(c,[head,0,head,H],null,'#d2fedf55',.85);
  for(const u of [head,540])oval(c,u,180,2.7,2.7,'#cafdeb77');
  oval(c,360,180,45,45,null,'#9de4c721',2);
  oval(c,360,180,49,49,null,'#9de4c720',1);
  label(c,'V',360,183,52,'#b6eece25','','Titan');
  for(const [x,y] of pockets){
    const side=x===360,px=x+(side?0:x?4:-4),py=y+(y>180?4:-4);
    oval(c,px,py,side?26:29,side?24:29,grad(c,py-27,54,'#ffd591','#50362b','#cc9355'));
    oval(c,px,py,side?24:27,side?22:27,grad(c,py-26,53,'#14131e','#37201e','#07080d'));
    oval(c,px,py,side?21:22,side?19:22,glow(c,px,py-7,30,'#000206','#05070d','#6c4733'),'#100907',1.8);
  }
}
function sphere(c,b,vertical,shadow=true){
  const {id,x,y}=b,base=color[id>8?id-8:id];
  c.save();c.translate(x,y);if(vertical)c.rotate(PI/2);
  if(shadow){
    oval(c,1.5,3.7,R+3,R+1,glow(c,1,4,R+3,'#010916dd','#0013228c','#03131700'));
    oval(c,0,2,R,R,'#04172773');
  }
  oval(c,0,0,R,R,id>8?'#fff9ed':base);
  const speed=Math.hypot(b.vx,b.vy);
  const rolling=Math.min(1,speed/55);
  const dx=(vertical?b.vy:b.vx)/(speed||1),dy=(vertical?-b.vx:b.vy)/(speed||1);
  // Project a pair of antipodal numbers onto the near hemisphere. Near rest
  // settle back to a readable face, leaving the lamp reflections stationary.
  const turn=rolling*Math.sin(b.roll)*Math.sign(Math.cos(b.roll)),lean=(id%3-1)*.29;
  c.save();c.clip();
  if(id>8){
    c.save();c.rotate(lean+rolling*Math.sin(b.roll)*dx*.27);
    const tilt=(dy*Math.cos(lean)-dx*Math.sin(lean))*turn;
    const shift=tilt*R*.86,band=6.7*Math.sqrt(1-tilt*tilt*.88);
    c.beginPath();c.moveTo(-R-1,-band);
    c.quadraticCurveTo(0,shift*1.88-band,R+1,-band);
    c.lineTo(R+1,band);c.quadraticCurveTo(0,shift*1.88+band,-R-1,band);
    c.fillStyle=base;c.fill();c.restore();
  }
  if(id){
    c.translate(dx*turn*R,dy*turn*R);
    const flatten=1-Math.sqrt(Math.max(0,1-turn*turn));
    c.transform(1-dx*dx*flatten,-dx*dy*flatten,-dx*dy*flatten,1-dy*dy*flatten,0,0);
    oval(c,0,0,6.3,6.3,'#fff9ee');
    label(c,id,0,.45,id<10?10.7:9.4,'#0a192d');
  }else if(rolling){
    oval(c,dx*turn*R,dy*turn*R,.95,.95,'#d97361');
  }
  c.restore();
  oval(c,0,0,R,R,glow(c,-2,-3,14.5,'#ffffff12','#ffffff00','#04153129','#041127cf'));
  oval(c,-3.7,-6.9,3.4,1.15,'#ffffffdb',null,1,-.51);oval(c,3.6,-7.2,1.7,.82,'#fffb');
  oval(c,0,0,R-.2,R-.2,null,'#13243d55',.5);
  c.restore();
}
function cueStick(c,q,angle,pull){
  c.save();c.translate(q.x,q.y);c.rotate(angle);c.translate(-R-4-pull,0);
  path(c,[-425,9,-6,4],null,'#04122455',6);
  path(c,[-430,-6,-4,-2.4,-4,2.4,-430,6],grad(c,-6,12,'#945224','#ffe8b2','#cb935f'),'#572715',.75);
  box(c,-18,-2.7,16,5.4,1,'#eee8d9');box(c,-3,-2.7,3,5.4,1,'#5cb2ce');
  box(c,-435,-6,210,12,2,grad(c,-6,12,'#2c140e','#a64520','#321616'),'#130f12',1);
  path(c,[-239,-5,-174,0,-239,5],'#382119','#f3d098',.8);
  path(c,[-250,-3,-239,0,-250,3,-261,0],'#a3f3e8');
  for(let i=0;i<23;i++)path(c,[-425+i*5,5,-422+i*5,-5],null,'#f9cfa04d',1);
  for(const i of [0,6,39,46,52])box(c,-227-i,-5,2,10,1,'#ffeb8a');
  c.restore();
}
// Same solver and timesteps as play. Never move the live balls, emit sounds or advance the bot.
function forecast(balls,params,drawPaths=false){
  const copy=balls.map(b=>({...b})),q=copy.find(b=>!b.id);
  const shot=strike(q,params),white=[q.x,q.y],object=[];
  let hit,step=0;
  const sample=(path,b)=>{
    if(!path.length||dist(path.at(-2),path.at(-1),b.x,b.y)>.2)path.push(b.x,b.y);
  };
  while(step++<360*9){
    const moving=simulate(copy,shot,1/360);
    if(drawPaths){
      if(!hit&&shot.first){
        hit=copy.find(b=>b.id===shot.first);
        sample(white,q);
        const start=balls.find(b=>b.id===shot.first);
        sample(object,start);
      }
      if(!moving||step%6===0){
        sample(white,q);
        if(hit)sample(object,hit);
      }
    }
    if(!moving)break;
  }
  const result=resolveShot(shot,0);
  const made=!params.safety&&!result.foul&&shot.holes[params.called]===params.pocket&&
    result.winner!==1&&shot.first===params.called;
  return {white,object,first:shot.first,sunk:shot.sunk,holes:shot.holes,made,
    danger:result.foul||result.winner===1,reason:result.reason};
}

// Check the player's nominated cut first, then try a small number of open alternatives.
function findPot(balls,goal,kitchen,called,pocket){
  const q=balls.find(b=>!b.id),options=[];
  for(const ball of balls){
    if(!allowed(goal,ball.id)||(kitchen&&ball.x<head))continue;
    for(const i of pockets.keys()){
      const option=cut(q,ball,i);
      if(!option||trace(balls,q,option.angle).hit!==ball)continue;
      option.rank=option.cost-(called===ball.id?1000:0)-(called===ball.id&&pocket===i?1000:0);
      options.push(option);
    }
  }
  options.sort((a,b)=>a.rank-b.rank);
  for(const a of options.slice(0,6)){
    const params={angle:a.angle,power:a.power,goal,kitchen,called:a.id,pocket:a.pocket};
    if(forecast(balls,params).made)return params;
  }
}

function plot(c,points,ink,pocket,clock,cue){
  if(points.length<4)return;
  c.save();c.lineJoin='round';c.lineCap='round';
  path(c,points,null,'#032e34aa',4);
  if(cue){c.setLineDash([6,5]);c.lineDashOffset=-clock*20;}
  path(c,points,null,ink,1.9);
  c.setLineDash([]);
  const x=points.at(-2),y=points.at(-1),pulse=Math.sin(clock*5);
  if(pocket!==undefined){
    const [u,v]=pockets[pocket];
    oval(c,u,v,22+2*pulse,22+2*pulse,null,ink,2.2);
  }else{
    oval(c,x,y,R,R,ink+'36',ink,1.4);
    oval(c,x,y,2.1,2.1,ink);
  }
  c.restore();
}
export function createGame({level,hud,gauges,toast,sound,win,lose}){
  const stage=stages[level-1],random=rng(stage.seed),v=viewport(),back=scenery(club),felt=scenery(table);
  let balls=rack(stage),turn=0,duo=false,shots=0,fouls=[0,0],groups=[null,null],shot=null,timer=0,previous=null;
  let angle=0,power=.92,vertical,drag='',done=false,winner,aimed=false,guide=false;
  let hand='kitchen',choice=null,called=null,pocket=null,safety=false,spin=[0,0],wind=0,clock=0,down=null,lastResult='';
  let falling=[],history=[],opening=true,resting=false,stroke=0,released=false;
  let follow=null;
  let route=null,routeKey='',lock=null,rewind=null,banks=[],bank=null;
  const aimWidth=()=>vertical?166:286;
  const nudge=.00175;
  const player=i=>duo?'P'+(i+1):i?'Bot':'You';
  const cpu=()=>!duo&&turn===1;
  const cue=()=>balls.find(b=>!b.id);
  const goal=()=>{
    if(groups[turn]===null&&(!left(balls,0)||!left(balls,1)))return 2;
    return goalFor(balls,groups[turn]);
  };
  let controls=1;
  const tableY=()=>vertical?766+48*controls:92;
  const local=(x,y)=>vertical?[50+y,tableY()-x]:[x+50,y+92];
  const controlX=x=>v.W/2+(x-v.W/2)*controls;
  const tableXY=(x,y)=>vertical?[tableY()-y,x-50]:[x-50,y-92];
  const slider=()=>vertical?171:414;
  const spinX=()=>vertical?259:533;
  const shootX=()=>v.W-(vertical?86:148);
  function sync(){
    hud('Solid '+left(balls,0),'Stripe '+left(balls,1));
    gauges(1-left(balls,0)/7,1-left(balls,1)/7);
  }
  function aim(){
    spin=[0,0];guide=aimed=safety=false;called=pocket=null;drag='';down=null;
    lock=null;route=null;rewind=null;banks=[];bank=null;
    if(opening){
      angle=Math.atan2(H/2-cue().y,540-cue().x);power=.92;
    }else{
      const best=plan(balls,goal(),hand==='kitchen');
      if(!best)return;
      angle=best.angle+(cpu()?(random()-.5)*stage.error*2:.037);
      power=best.power;
      if(cpu()){called=best.id;pocket=best.pocket;}
    }
  }
  // A straight, obvious shot is pre-called. Tap a ball and then a pocket to declare a cut.
  function prediction(){
    const line=trace(balls,cue(),angle);
    if(opening||safety)return {line,id:null,hole:null};
    const id=called??(allowed(goal(),line.hit?.id)?line.hit.id:null);
    if(drag==='select')return {line,id,hole:down.snap<0?null:down.snap};
    let hole=pocket;
    if(id&&hole===null&&id!==8&&id===line.hit?.id){
      const b=line.hit,dx=b.x-line.x,dy=b.y-line.y;
      let best=-Infinity;
      pockets.forEach(([x,y],i)=>{
        const cos=(dx*(x-b.x)+dy*(y-b.y))/dist(x,y,b.x,b.y);
        if(cos>best){hole=i;best=cos;}
      });
    }
    return {line,id,hole};
  }
  function guideRoute(){
    if(!guide||cpu()||shot||done||choice||opening)return null;
    const q=cue(),{id,hole}=prediction();
    const key=[q.x,q.y,angle,power,...spin,id,hole,safety].join('/');
    if(!route||routeKey!==key){
      routeKey=key;
      route=forecast(balls,{goal:goal(),kitchen:hand==='kitchen',angle,power,spin,
        called:id,pocket:hole,safety},true);
    }
    return route;
  }
  function aligned(){
    return lock&&lock.angle===angle&&lock.power===power&&lock.called===called&&lock.pocket===pocket&&
      !safety&&!spin[0]&&!spin[1]&&cue().x===lock.x&&cue().y===lock.y;
  }
  function shoot(fromPull=false){
    if(shot||wind||done||timer>0||choice)return;
    const {id,hole}=prediction();
    if(!opening&&!safety&&(!id||hole===null)){
      toast(id?'Tap the pocket for the 8':'Tap your ball, then a pocket. Or call Safety.');
      return;
    }
    if(!turn&&!duo){
      previous=structuredClone({balls,shots,fouls,groups,angle,power,opening,hand,history,spin,called,pocket,safety,guide,aimed,lock,banks,bank});
      previous.tracks=balls.map(b=>({id:b.id,points:[b.x,b.y]}));
    }
    rewind=null;
    released=fromPull;
    stroke=fromPull?48*power+3:power*13;
    wind=fromPull?.083:.17;drag='';down=null;
  }
  function contact(){
    const {id,hole}=prediction();
    follow={x:cue().x,y:cue().y,angle,power,t:0};
    shot=strike(cue(),{angle,power,goal:goal(),opening,kitchen:hand==='kitchen',called:id,pocket:hole,safety,spin});
    hand=null;shots++;guide=false;resting=false;sound('cue',power);
  }
  function choose(i){
    if(!choice||!choices[choice.decision][i+1])return;
    if(i===0){
      if(choice.decision!=='shortBreak')spotEight(balls);
      hand=choice.scratch||choice.decision==='scratchEight'?'kitchen':null;
      if(hand)placeCue(balls,true);
    }else{
      if(i===2)turn=1-turn;
      opening=true;groups=[null,null];balls=rack(stage);history=[];hand='kitchen';
    }
    choice=null;timer=cpu()?1:0;aim();sync();
  }
  function settle(){
    const result=resolveShot(shot,turn);
    shot=null;resting=false;opening=false;lastResult=result.reason||'';
    if(result.foul)fouls[turn]++;
    if(result.winner!=null){
      done=true;winner=result.winner;
      if(duo||!winner)win(Math.max(100,4700-shots*20-fouls[winner]*100),Math.max(1,3-fouls[winner]));
      else lose(result.reason==='Called eight'?'The bot sank the called eight.':result.reason+' on the 8. You lost the rack.');
      return;
    }
    if(result.claim!=null){
      groups[turn]=result.claim;groups[1-turn]=1-result.claim;
    }
    turn=result.turn;
    if(result.decision){
      choice=result;lastResult=choices[choice.decision][0];
      if(cpu())choose(choice.decision==='shortBreak'?1:0);
      return;
    }
    hand=result.hand;
    if(result.foul){
      placeCue(balls,hand==='kitchen');
      toast(result.reason+' · '+player(turn)+' in hand');sound('oops');
    }
    timer=cpu()?1.4:0;aim();sync();
  }
  function use(i){
    if(![0,1,2].includes(i))return false;
    if(duo){toast('Assists are off in two-player games');return false;}
    if(shot||choice||wind||done||drag){toast('Wait for the next shot');return false;}
    if(i===1){
      if(!previous){toast('Take a shot first');return false;}
      ({balls,shots,fouls,groups,angle,power,opening,hand,history,spin,called,pocket,safety,guide,aimed,lock,banks,bank}=previous);
      rewind={at:clock,tracks:previous.tracks.filter(t=>t.points.length>2).slice(0,4)};
      turn=0;timer=0;follow=null;previous=null;route=null;lastResult='';sync();
      sound('rewind');
    }else if(cpu()||opening){toast('Use this on your turn after the break');return false;}
    else if(i===0){
      if(aligned()){toast('Already lined up');return false;}
      const best=findPot(balls,goal(),hand==='kitchen',called,pocket);
      if(!best){toast('No clear pot. Try a safety.');return false;}
      const already=angle===best.angle&&power===best.power&&called===best.called&&pocket===best.pocket&&!safety&&!spin[0]&&!spin[1];
      if(already){toast('Already lined up');return false;}
      const paid=aimed;
      ({angle,power,called,pocket}=best);aimed=true;safety=false;spin=[0,0];banks=[];bank=null;
      lock={...best,x:cue().x,y:cue().y};rewind=null;
      sound('lock');
      if(paid){toast('Realigned · no extra charge');return false;}
    }else{
      if(guide){toast('Guide lasts until you shoot');return false;}
      guide=true;guideRoute();sound('scan');
    }
    return true;
  }
  function toggle(){
    if(!shots)duo=!duo;
    else if(!opening){safety=!safety;called=pocket=null;banks=[];bank=null;}
    sound('tap');
  }
  function nominate(i){
    const id=prediction().id;
    if(!id){toast('Tap a legal ball first');return;}
    const b=balls.find(b=>b.id===id),a=cut(cue(),b,i);
    pocket=i;called=id;safety=false;bank=null;
    banks=bankCuts(balls,b,i).filter(option=>forecast(balls,{
      angle:option.angle,power:option.power,goal:goal(),kitchen:hand==='kitchen',called,pocket
    }).made);
    if(a){
      angle=a.angle;
      const hit=trace(balls,cue(),angle).hit;
      if(hit?.id!==id&&!banks.length)toast('Path blocked · adjust your aim');
    }else if(!banks.length)toast('Try a different angle or a bank shot');
    sound('tile');
  }
  function takeBank(i){
    const option=banks[i];
    if(!option)return;
    bank=option;angle=option.angle;power=option.power;spin=[0,0];
    sound('lock');
  }
  function adjust(x,y){
    const [u,t]=tableXY(x,y);
    if(drag==='power')power=clamp((x-30)/slider(),.06,1);
    if(drag==='spin'){
      const dx=x-spinX(),dy=v.H-40-y,k=Math.max(22,Math.hypot(dx,dy));
      spin=[dx/k,dy/k];
    }
    if(drag==='place'){
      const kitchen=hand==='kitchen';
      const a=clamp(u,R,kitchen?head-.1:W-R),b=clamp(t,R,H-R);
      if(fits(balls,a,b,kitchen)){cue().x=a;cue().y=b;bank=null;banks=[];}
      if(opening)angle=Math.atan2(H/2-cue().y,540-cue().x);
    }
    if(drag==='aim'&&dist(u,t,cue().x,cue().y)>8)angle=Math.atan2(t-cue().y,u-cue().x);
  }
  function cancelDrag(){
    if(drag==='select')({called,pocket,angle,bank,banks}=down.before);
    if(drag==='pull')power=down.saved;
    if(drag==='fine')angle=down.angle;
    drag='';down=null;
  }
  // Dragging the object ball to a pocket is a call, not a request to
  // shoot the white straight down that line. Keep the original aim on cancel.
  function callDrag(u,t,type){
    if(!down.moved&&dist(u,t,down.u,down.t)>6)down.moved=true;
    if(down.moved){
      const index=pockets.findIndex(([x,y])=>dist(x,y,u,t)<32);
      const object=balls.find(b=>b.id===called);
      const option=index<0?null:cut(cue(),object,index);
      down.to=index<0?[clamp(u,0,W),clamp(t,0,H)]:pockets[index];
      down.snap=index;
      angle=option?.angle??down.start;
      down.clear=!!option&&trace(balls,cue(),angle).hit===object;
      if(down.clear){
        const line=trace(balls,object,Math.atan2(down.to[1]-object.y,down.to[0]-object.x));
        if(line.hit)down.clear=false;
      }
    }
    if(type!=='up')return;
    if(down.moved&&down.snap<0){cancelDrag();return;}
    const i=down.snap;drag='';down=null;
    if(i>=0)nominate(i);
  }
  function pointer(type,x,y){
    if(type==='cancel'){cancelDrag();return;}
    if(shot||wind||cpu()||done)return;
    [x,y]=v.input(x,y);
    if(drag==='fine'){
      const shift=(x-down.x)/controls;
      // An entire finger-width changes the cut by only a small fraction of a degree.
      angle=down.angle+shift*.00042;
      if(type==='up'){
        if(Math.abs(shift)<4)angle=down.angle+down.step*nudge;
        drag='';down=null;
      }
      return;
    }
    if(choice){
      if(type==='down'&&Math.abs(x-v.W/2)<130)choose(Math.round((y-v.H/2+20)/53));
      return;
    }
    // A short phone keeps full-size controls by using the space beside the table.
    const [u,t]=tableXY(x,y);
    if(drag==='select')return callDrag(u,t,type);
    if(drag==='pull'){
      const dx=down.u-u,dy=down.t-t;
      const pull=dx*Math.cos(angle)+dy*Math.sin(angle);
      const sideways=dx*Math.sin(angle)-dy*Math.cos(angle);
      down.abort=pull<8||Math.abs(sideways)>78;
      power=clamp(pull/126,.06,1);
      if(type==='up'){
        if(down.abort)cancelDrag();
        else{drag='';down=null;shoot(true);}
      }
      return;
    }
    if(drag==='power'||drag==='spin'||(type==='down'&&(y<48*controls||y>v.H-79*controls))){
      x=v.W/2+(x-v.W/2)/controls;
      y=y<48*controls?y/controls:v.H+(y-v.H)/controls;
    }
    if(type==='down'){
      if(y<48){
        const dx=x-v.W/2;
        if(Math.abs(dx)<aimWidth()/2){
          drag='fine';down={angle,x:controlX(x),step:Math.abs(dx)>aimWidth()/2-34?Math.sign(dx):0};
        }else if(Math.abs(x-v.W*.83)<(vertical?64:86))toggle();
        return;
      }
      if(y>v.H-79){
        if(x>spinX()+40){shoot();return;}
        drag=x>spinX()-36?'spin':'power';
      }else{
        const rail=banks.findIndex(o=>dist(u,t,...o.mark)<19);
        if(rail>=0){takeBank(rail);return;}
        const i=pockets.findIndex(([a,b])=>dist(u,t,a,b)<22);
        // A hanging ball and a pocket can share the same touch area. Prefer the nearer center.
        const hit=balls.filter(b=>allowed(goal(),b.id)&&dist(u,t,b.x,b.y)<18).sort((a,b)=>dist(u,t,a.x,a.y)-dist(u,t,b.x,b.y))[0];
        const gap=hit?dist(u,t,hit.x,hit.y):Infinity;
        if(!opening&&i>=0&&!safety&&dist(u,t,...pockets[i])<gap){nominate(i);return;}
        if(hand&&dist(u,t,cue().x,cue().y)<Math.min(gap,26))drag='place';
        else{
          if(!opening&&!safety&&hit){
            const before={called,pocket,angle,bank,banks};
            called=hit.id;pocket=null;bank=null;banks=[];
            angle=Math.atan2(hit.y-cue().y,hit.x-cue().x);sound('tile');
            down={u,t,start:angle,before,snap:-1};drag='select';return;
          }
          const dx=cue().x-u,dy=cue().y-t;
          const behind=dx*Math.cos(angle)+dy*Math.sin(angle);
          if(behind>=-6&&behind<=404&&Math.abs(dx*Math.sin(angle)-dy*Math.cos(angle))<19){
            drag='pull';down={u,t,saved:power,abort:true};return;
          }
          drag='aim';
        }
      }
    }
    adjust(x,y);if(type==='up'){drag='';down=null;}
  }
  function key(k,on){
    if(!on||cpu()||shot||wind||done||drag)return;
    if(choice){choose(+k-1);return;}
    if(k===' ')shoot();
    else if(k==='b'&&banks.length)takeBank((banks.indexOf(bank)+1)%banks.length);
    else if((k==='2'&&!shots)||k==='s')toggle();
    else if(!opening&&/^[1-6]$/.test(k))nominate(+k-1);
    if(k==='ArrowRight'||k==='ArrowLeft')angle+=(k==='ArrowRight'?1:-1)*nudge;
    if(k==='ArrowUp'||k==='ArrowDown')power=clamp(power+(k==='ArrowUp'?.035:-.035),.06,1);
  }
  function update(dt){
    if(done)return;
    clock+=dt;
    if(rewind&&clock-rewind.at>.72)rewind=null;
    if(follow&&(follow.t+=dt)>.215)follow=null;
    for(const f of falling)f.t+=dt;
    falling=falling.filter(f=>f.t<.39);
    if(timer>0&&(timer-=dt)<=0)shoot();
    if(wind>0&&(wind=Math.max(0,wind-dt))===0)contact();
    if(!shot)return;
    for(let i=0;!resting&&i<6;i++){
      resting=!simulate(balls,shot,dt/6,(event,b,i,strength)=>{
        if(event==='pot'){
          falling.push({...b,t:0,pocket:i});history.push({id:b.id,pocket:i});
          sound('sink');sync();
        }else sound(event,Math.min(1,Math.sqrt(strength/1100)));
      });
    }
    if(!duo&&!turn&&previous&&Math.round(shot.time*60)%3===0){
      for(const b of balls){
        const points=previous.tracks.find(t=>t.id===b.id)?.points;
        if(points&&dist(points.at(-2),points.at(-1),b.x,b.y)>1)points.push(b.x,b.y);
      }
    }
    if(resting&&!falling.length)settle();
  }
  aim();sync();
  return {
    resize(w,h){
      cancelDrag();
      vertical=w<h*.96;
      controls=vertical?clamp(w/h*950/460,1,1.8):1;
      v.fit(w,h,vertical?460:820,vertical?820+130*controls:578);
    },
    // The first Line Up buys alignment for this shot, including a restored shot.
    canReuse:i=>i===0&&aimed&&!duo&&!shot&&!done,
    boostState:()=>[(!shot&&!done&&!choice&&aligned())||0,!!rewind||0,guide||0],
    screenPoint:(x,y)=>v.screen(x,y),use,pointer,key,update,
    state:()=>({balls,turn,duo,shot,shots,fouls,angle,power,pulling:drag==='pull',guide,timer,groups,opening,hand,spin,choice,safety,falling,history,
      aligned:!!(!shot&&!done&&!choice&&aligned()),preview:guideRoute(),rewinding:!!rewind,
      called:!shot&&!done&&!choice?prediction().id:shot?.called,pocket:!shot&&!done&&!choice?prediction().hole:shot?.pocket,lastResult,
      table:'720 × 360. Ball targets and pockets below are in canvas logical units.',vertical,
      targets:balls.map(b=>[b.id,...local(b.x,b.y)]),pockets:pockets.map(p=>local(...p)),
      banks:banks.map(b=>({rail:b.rail,mark:local(...b.mark),contact:local(b.at.x,b.at.y)})),
      bank:bank&&bank.angle===angle?bank.rail:null,
      callDrag:drag==='select'?{snap:down.snap,clear:!!down.clear}:null,
      fineAim:[-1,0,1].map(d=>[controlX(v.W/2+d*(aimWidth()/2-16)),24*controls]),
      shoot:[controlX(shootX()),v.H-40*controls],switchMode:[controlX(v.W*.83),24*controls],report:[player(winner)+' won · '+lastResult,'Win without a foul for three stars.']}),
    draw
  };
  function draw(c){
    back(c,v.w,v.h);v.apply(c);
    const w=v.W,h=v.H;
    c.save();
    if(vertical){c.translate(50,tableY());c.rotate(-PI/2);}else c.translate(50,92);
    c.save();c.translate(-50,-50);felt(c,820,460);c.restore();
    let prompt='';
    const preview=guideRoute(),locked=!shot&&!done&&!choice&&aligned();
    if(rewind){
      const t=(clock-rewind.at)/.72;
      c.save();c.globalAlpha=.74*(1-t*t);
      for(const {points,id} of rewind.tracks){
        const i=2*Math.round((1-t)**2*(points.length/2-1));
        const ink=id?'#ffdf81':'#97ffff';
        if(i+2<points.length)path(c,points.slice(i,i+24),null,ink,2.4);
        oval(c,points[i],points[i+1],R,R,ink+'5c',ink,1.5);
      }
      c.restore();
    }
    if(!shot&&!done&&!choice){
      c.save();
      c.beginPath();c.rect(-42,-43,W+84,H+86);c.clip();
      const q=cue(),{line:{x,y,hit},id,hole}=prediction();
      const col=hit&&!opening&&!allowed(goal(),hit.id)?'#ff947b':locked?'#ffed87':'#fffdeb';
      if(hand&&!cpu()){
        if(hand==='kitchen')box(c,0,0,head,H,0,'#cefffd0b');
        oval(c,q.x,q.y,R+6+Math.sin(clock*4)*2,R+6+Math.sin(clock*4)*2,null,'#93faff',1.3);
      }
      if(!opening&&!safety&&id){
        const b=balls.find(b=>b.id===id);
        if(drag==='select'&&down.to){
          const ink=down.snap<0?'#fafbf69e':down.clear?'#77ffe0':'#ffbd71';
          c.save();c.setLineDash([5,6]);c.lineDashOffset=-clock*18;
          path(c,[b.x,b.y,...down.to],null,ink,2.3);
          c.restore();
          const r=down.snap<0?9:27;
          oval(c,...down.to,r,r,null,ink,2.4);
        }
        for(const option of banks){
          const [u,v]=option.mark,chosen=option===bank&&angle===option.angle;
          const light=chosen?'#ffe28a':'#96fff3';
          oval(c,u,v,13+Math.sin(clock*5)*1.5,13+Math.sin(clock*5)*1.5,'#04292de8',light,1.6);
          c.save();c.translate(u,v);
          if(option.rail%2)c.rotate(-PI/2);
          path(c,[-8,4,0,-4,8,4,7,-2],null,light,2.1);
          c.restore();
          if(chosen&&!preview){
            c.save();c.setLineDash([5,5]);c.lineDashOffset=-15*clock;
            const p=option.at;
            path(c,[b.x,b.y,p.x,p.y,...pockets[hole]],null,'#ffe990ce',1.8);
            oval(c,p.x,p.y,R,R,'#ffec8826',light,1.5);c.restore();
          }
        }
        if(locked){
          const [u,v]=pockets[hole];
          const k=(clock*1.25)%1;
          c.save();c.lineCap='round';
          if(!preview)path(c,[b.x,b.y,u,v],null,'#ffed8ec4',2);
          oval(c,b.x+(u-b.x)*k,b.y+(v-b.y)*k,3,3,'#fffde5');
          for(let i=0;i<4;i++){
            c.beginPath();const a=clock+i*PI/2;
            c.arc(b.x,b.y,R+6,a,a+.79);c.strokeStyle='#ffe997';c.lineWidth=2;c.stroke();
          }
          c.restore();
        }
        oval(c,b.x,b.y,R+3,R+3,null,'#ffde7a',1.4);
        for(const [i,[px,py]] of pockets.entries()){
          const active=hole===i;
          if(active||hole===null){
            oval(c,px,py,21,21,active?'#ffc9441a':null,active?'#ffdf71':'#a9fff9',active?2.6:1.4);
            if(!cpu()){
              c.save();c.translate(px,py);if(vertical)c.rotate(PI/2);label(c,i+1,0,1,14,active?'#ffe57d':'#b6fff9');c.restore();
            }
          }
        }
      }
      const delta=drag==='fine'?(angle-down.angle)*180/PI:0;
      const warning=preview?.danger?(preview.sunk.includes(0)?'Scratch':preview.reason==='No rail after contact'?'No rail':
        preview.reason==='Cue ball pocketed'?'Scratch':preview.reason==='Wrong ball first'?'Wrong ball':
        preview.reason==='Behind the head string'?'Head string':preview.reason):null;
      prompt=drag==='fine'?(delta>=0?'+':'')+delta.toFixed(2)+'°'
        :drag==='select'?down.snap<0?'Drag to pocket':down.clear?'Call pocket '+(down.snap+1):'Check bank'
        :drag==='pull'?down.abort?'Pull back':'Release '+Math.round(100*power)+'%'
        :rewind?'Rewound':warning?warning
        :cpu()?'Lining up…':opening?'Pull cue back':hand?'Place white'
        :hit&&!allowed(goal(),hit.id)?'Wrong ball'
        :safety?'Safety called':!id?'Tap a ball':hole===null?'Pick a pocket'
        :bank?.angle===angle?'Bank  ›  '+(hole+1):banks.length&&clock%4<1.4?'Tap rail to bank':'#'+id+'  ›  Pocket '+(hole+1);
      if(preview){
        plot(c,preview.white,preview.sunk.includes(0)?'#ff947b':'#92fff9',preview.holes[0],clock,true);
        plot(c,preview.object,preview.danger?'#ff9a79':'#ffeb8a',preview.holes[preview.first],clock,false);
      }else{
        c.save();c.beginPath();c.rect(-4,-4,W+8,H+8);c.clip();
        c.setLineDash([5,5]);path(c,[q.x,q.y,x,y],null,col,1.5);
        c.setLineDash([]);
        if(hit&&!locked){
          const dx=(hit.x-x)/D,dy=(hit.y-y)/D;
          const stop=trace(balls,hit,Math.atan2(dy,dx));
          const l=Math.min(77,dist(hit.x,hit.y,stop.x,stop.y));
          path(c,[hit.x,hit.y,hit.x+dx*l,hit.y+dy*l],null,col,1.7);
          if(l>D)oval(c,hit.x+dx*l,hit.y+dy*l,2.5,2.5,col);
          const tangent=Math.sin(angle)*dx-Math.cos(angle)*dy;
          const forward=spin[1]*.42*(Math.cos(angle)*dx+Math.sin(angle)*dy);
          const travel=dist(x,y,q.x,q.y)/velocity(power,opening);
          const follow=forward*Math.exp(-1.3*travel);
          path(c,[x,y,x+(dx*follow-dy*tangent)*73,y+(dy*follow+dx*tangent)*73],null,'#83ffff',1.7);
        }
        c.restore();
      }
      if(!preview||preview.first===hit?.id)oval(c,x,y,R,R,'#fff2',col,1.3);
      const fraction=wind/(released?.083:.17);
      const pull=wind?(stroke+4)*fraction-4+(released?0:(14+23*power)*Math.sin(fraction*PI)):drag==='pull'?3+power*48:power*13;
      cueStick(c,q,angle,pull);
      if(!cpu()&&opening&&!wind&&drag!=='place'){
        c.save();c.translate(q.x,q.y);c.rotate(angle);
        c.translate(-60-pull-Math.sin(clock*5)*6,0);
        for(const x of [0,-10])path(c,[x+5,-7,x,0,x+5,7],null,'#fff8cf',2.6);
        c.restore();
      }
      c.restore();
    }
    if(follow){
      const t=follow.t/.215;
      c.save();
      c.beginPath();c.rect(-42,-43,W+84,H+86);c.clip();
      c.globalAlpha=1-t*t;
      cueStick(c,follow,follow.angle,-4-(4+follow.power*19)*Math.sin(t*PI)+18*t*t);
      c.restore();
    }
    for(const b of balls){
      const speed=Math.hypot(b.vx,b.vy);
      if(speed>470){
        c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(b.vy,b.vx));
        const len=Math.min(speed*.022,54),g=c.createLinearGradient(-len,0,0,0);
        g.addColorStop(0,'#ffffff00');g.addColorStop(1,color[b.id>8?b.id-8:b.id]+'79');
        oval(c,-len/2,0,len/2,R*.84,g);c.restore();
      }
      sphere(c,b,vertical);
    }
    for(const f of falling){
      const [px,py]=pockets[f.pocket],t=f.t/.39;
      c.save();c.globalAlpha=Math.sin(t*PI)*.8;
      oval(c,px,py,21+t*4,21+t*4,null,f.id?'#f5d078':'#ff7256',2.6);
      c.restore();
      c.save();c.translate(f.x+(px-f.x)*t+Math.sign(px-360)*5*t,f.y+(py-f.y)*t+Math.sign(py-180)*6*t);
      c.scale(1-t*t*.93,1-t*t*.93);c.globalAlpha=1-t*t;
      sphere(c,{...f,x:0,y:0,roll:f.roll+4*t},vertical,false);c.restore();
    }
    c.restore();
    // Keep both suits visible and mark the active group without covering the cloth.
    const gutter=(v.w/v.s-w)/2;
    if(gutter>45){
      const scale=clamp(gutter/57,.85,vertical?1.3:1.6);
      for(const g of [0,1]){
        const owner=groups.indexOf(g),active=owner===turn;
        const x=g?w+gutter*.5:-gutter*.5;
        c.save();c.translate(x,h/2-8);c.scale(scale,scale);
        box(c,-20,-143,40,286,20,grad(c,-143,286,'#183e42','#071927','#112834'),active?'#ffdb87':'#447377',active?2:1);
        label(c,owner<0?(g?'9–15':'1–7'):player(owner),0,-123,13,active?'#ffe08e':'#bae9e0');
        for(let i=0;i<7;i++){
          const id=g*8+1+i,py=i*31-97;
          oval(c,0,py,12.7,12.7,'#041019','#32515a',1);
          if(balls.some(b=>b.id===id)){
            c.save();c.translate(0,py);c.scale(1.08,1.08);
            sphere(c,{x:0,y:0,id,vx:0,vy:0,roll:0},false,false);c.restore();
          }else{
            path(c,[-5,py,-1,py+4,6,py-4],null,'#6dc8ad',2.1);
          }
        }
        if(!left(balls,g))sphere(c,{id:8,x:0,y:120,vx:0,vy:0,roll:0},false,false);
        else label(c,left(balls,g)+' left',0,120,12,active?'#ffe08e':'#bae9e0');
        c.restore();
      }
    }
    const who=player(turn)+' · '+(opening?'Break':names[goal()]??'Open');
    c.save();c.translate(w/2,0);c.scale(controls,controls);c.translate(-w/2,0);
    box(c,6,2,w-12,42,16,'#061f2bee');
    label(c,who,w*.16,24,vertical?17:21,'#ffdf92');
    if(!shot&&!cpu()&&!choice&&!wind){
      const a=aimWidth()/2;
      box(c,w/2-a,6,a*2,34,13,drag==='fine'?'#19675e':'#123840','#467878',1);
      for(const d of [-1,1]){
        const x=w/2+d*(a-16);
        path(c,[x-d*3,17,x+d*3,23,x-d*3,29],null,'#87f5d8',2.5);
      }
    }
    const pots=shot?.sunk;
    const status=shot?pots.includes(0)?'Scratch':pots.length?'Sunk   '+pots.map(n=>'#'+n).join('  '):'Rolling…':choice?'Choose':prompt;
    label(c,status,w*.5,24,vertical?15:18,status==='Wrong ball'||status==='Scratch'||preview?.danger?'#ff9a80':'#fbfffe');
    const title=!shots?duo?'2 players ⇄':'vs Bot ⇄':safety?'Cancel':opening?'Break':'Safety';
    if(!shot&&!cpu()&&!choice)pill(c,w*.83,23,vertical?122:166,32,title,16,'#ffe89d','#e5a44b');
    if(shot||cpu())label(c,'Shot '+(shot?shots:shots+1),w*.83,24,vertical?16:18,'#9fd9d0');
    c.restore();
    c.save();c.translate(w/2,h);c.scale(controls,controls);c.translate(-w/2,-h);
    const bar=slider();
    box(c,17,h-52,bar+26,29,14,'#08232d','#518b82',2);
    for(let i=0;i<28;i++)box(c,30+i*bar/28,h-46,bar/28-2,17,2,i<28*power?i<13?'#3dddba':i<22?'#ffcf4a':'#ff7243':'#396664');
    box(c,26+power*bar,h-55,8,35,3,'#fffdeb','#79462b',1);
    const indicator=locked?'Locked':preview?'Guide':'Power';
    label(c,indicator+'   '+Math.round(100*power)+'%',30+bar/2,h-68,15,locked?'#ffdf70':preview?'#8bffef':'#fff4ca');
    const sx=spinX(),sy=h-40;
    oval(c,sx,sy,28,28,glow(c,sx-8,sy-10,39,'#fff','#fdfcf2','#82a4b5'),'#fbd694',1.6);
    for(const a of [0,1])path(c,[sx-23*a,sy-23*(1-a),sx+23*a,sy+23*(1-a)],null,'#49677e55',1);
    oval(c,sx+spin[0]*21,sy-spin[1]*21,5.5,5.5,'#ef383c','#a0231c',1);
    if(drag==='spin'){
      c.save();c.translate(sx,sy-108);
      oval(c,0,3,54,54,'#10243267');
      oval(c,0,0,51,51,glow(c,-16,-22,72,'#fff','#fdfcf2','#82a4b5'),'#ffd886',2.2);
      oval(c,0,0,36,36,null,'#59748966',1.2);
      for(const k of [-1,1]){
        path(c,[0,0,44*k,0],null,'#36587077',1.4);path(c,[0,0,0,44*k],null,'#36587077',1.4);
      }
      const u=spin[0]*39,v=-spin[1]*39;
      path(c,[0,0,u,v],null,'#ba3145',3);
      oval(c,u,v,7,7,'#f63943','#932534',1.5);
      c.restore();
    }
    if(!vertical)label(c,'Spin',sx-54,sy,15,'#ffe9b5');
    const wait=shot||cpu()||wind;
    pill(c,shootX(),h-40,vertical?142:196,49,shot?'Rolling':cpu()?'Bot':opening?'Break':'Shoot',23,wait?'#cedee0':'#ffec89',wait?'#7b9fa5':'#ffad36');
    c.restore();
    if(choice){
      const [title,...actions]=choices[choice.decision];
      box(c,w/2-164,h/2-120,328,254,27,'#072932f7','#e6c376',3);
      label(c,title,w/2,h/2-79,24,'#ffecbd');
      actions.forEach((name,i)=>pill(c,w/2,h/2-20+53*i,254,40,name,18));
    }
  }
}
