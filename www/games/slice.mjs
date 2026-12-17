import {campaign,clamp,dist,rng,viewport,box,grad,glow,label,oval,path,star,effects,landscape} from '../core/arcade.mjs';

export const items={en:['Frenzy','Split','Glaze']};
export const stages=campaign((level,ch)=>({
  orders:5+2*ch+Math.floor(level%10/4),strength:7+Math.floor(level*.65),
  gold:17+Math.floor(level*.56),seed:4123*level
}));
const treats=[
  ['Rose Kitty','#fff2eb','#ffabc2','#fe5984','#ba2565'],
  ['Honey Bear','#fffad9','#ffd97a','#f49b26','#a5441c'],
  ['Mint Bun','#edffff','#88f7df','#30c8b2','#14728c'],
  ['Berry Drop','#fffacc','#ff9b91','#f03654','#ac1b55'],
  ['Lilac Kitty','#fffaff','#dec3ff','#a376ee','#633fb2'],
  ['Sky Bear','#f2ffff','#a6edff','#60b5ff','#3450ae'],
  ['Peach Bun','#fffadf','#ffcba0','#ff8f75','#c23d58'],
  ['Grape Drop','#fffdfa','#dfb7ff','#a856e3','#6a2a98']
];
const maxCharge=6,limits=[8,5,5],cost=[10,17,14];
function candy(c,kind,t,cracks,flash,impact,scars){
  const [,light,top,base,shadow]=treats[kind];
  const type=kind%4,fruit=type===3,ink='#592946';
  c.save();c.lineJoin='round';c.lineCap='round';
  const sugar=glow(c,-39,-48,169,light,top,base,shadow);
  for(const i of [-1,1]){
    if(fruit)break;
    c.save();c.scale(i,1);
    if(type===0){
      c.beginPath();c.moveTo(36,-72);c.quadraticCurveTo(83,-130,95,-104);c.quadraticCurveTo(109,-66,94,-23);c.closePath();
      c.fillStyle=grad(c,-115,100,light,top,base,shadow);c.fill();c.strokeStyle=shadow;c.lineWidth=3;c.stroke();
      path(c,[58,-71,86,-98,91,-43],grad(c,-98,55,shadow,base));
      oval(c,76,-96,10,3,'#fffefa',null,0,-.77);
    }else{
      const bear=type===1;
      c.rotate(bear?0:.28);
      const x=bear?76:22,y=bear?-66:-84,r=bear?36:29,h=bear?36:56;
      oval(c,x,y,r,h,grad(c,y-h,h*2,light,top,base,shadow),shadow,3);
      oval(c,x,y+2,r*.64,h*.62,grad(c,y-h*.6,h*1.2,shadow,base,light));
      oval(c,x-11,y-h*.79,9,3,'#fffef6',null,1,-.6);
    }
    c.restore();
  }
  c.beginPath();
  if(fruit){
    c.moveTo(0,-89);c.bezierCurveTo(188,-103,80,92,8,103);
    c.bezierCurveTo(-60,117,-190,-104,0,-89);
  }else{
    c.moveTo(-108,10);c.bezierCurveTo(-108,-54,-62,-91,0,-91);
    c.bezierCurveTo(66,-91,108,-55,108,8);
    c.bezierCurveTo(108,69,63,94,0,94);c.bezierCurveTo(-64,94,-108,68,-108,10);
  }
  c.closePath();c.fillStyle=sugar;c.fill();c.lineWidth=3;c.strokeStyle=shadow;c.stroke();
  c.save();c.clip();
  oval(c,0,10,99,77,null,'#fffbe720',5);
  oval(c,0,21,96,64,grad(c,-45,133,'#ffffff00','#ffb5dd00','#fffdcb54'));
  oval(c,-3,-36,89,50,grad(c,-88,103,'#fffffed9','#fffef03c','#fff9f010'));
  oval(c,-51,-55,30,10,'#ffffffd2',null,1,-.49);
  oval(c,-79,-30,8,5,'#ffffffb9',null,1,-.72);
  oval(c,70,-38,11,5,'#ffffff87',null,1,.77);
  if(fruit){
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
      if(!(Math.abs(i)===2||Math.abs(j)===2))continue;
      const x=i*39+(j%2)*6,y=j*32;
      oval(c,x,y,3.8,6.5,shadow);oval(c,x-1,y+1,3,5.5,'#fff8b8');
    }
  }else if(type===0){
    for(const i of [-1,1])for(let j=0;j<2;j++){
      path(c,[i*72,19+j*9,i*102,13+j*19],null,shadow,3);
    }
    for(let i=-1;i<=1;i++)oval(c,i*17,-79,7,i===0?24:18,base+'9c',null,1,-.16*i);
  }else if(type===1){
    oval(c,0,28,43,32,grad(c,-5,67,'#fffdf6','#ffedc7'));
  }else{
    for(let i=0;i<17;i++){
      const a=i*1.57+i*.84,x=Math.sin(a)*80,y=-68+(i*17)%42;
      oval(c,x,y,6,2.5,['#fffde4','#55ebd6','#fa6393','#ffdd65'][i%4],null,1,a);
    }
  }
  const blink=Math.cos(t*2.4)>.991||flash>.1;
  for(const i of [-1,1]){
    const x=i*42;
    oval(c,x*1.4,22,14,9,'#f03f7285');oval(c,x*1.4-5,20,4,2,'#fff4eda4');
    if(blink)path(c,[x-9,4,x,-1,x+9,4],null,ink,5);
    else{
      oval(c,x,3,11.4,15.5,grad(c,-11,28,'#261a3c','#411b40','#99516b'),ink,1.9);
      oval(c,x-3,-3,4.9,5.5,'#fff');oval(c,x+4,9,2.6,2.6,'#ffd4d5');
    }
    c.beginPath();c.moveTo(0,21);c.quadraticCurveTo(i*9,35,i*18,25);
    c.strokeStyle=ink;c.lineWidth=3.5;c.stroke();
  }
  if(!fruit){
    oval(c,0,16,type===1?12:7,type===1?8:5,ink);oval(c,-2,14,3,1.5,'#ffffffa1');
  }
  if(flash)oval(c,0,0,143,143,'#fffafa64');
  const faults=[
    [-103,-38,-84,-30,-81,-16,-60,-4,-65,3],
    [85,63,67,48,56,49,45,34,25,32],
    [32,-94,22,-74,37,-62,13,-44,19,-36],
    [-40,92,-27,65,-34,56,-17,44,-20,37]
  ];
  for(const line of (scars?.length?scars:faults).slice(0,cracks)){
    path(c,line,null,shadow,4);
    c.translate(1.6,-1.1);path(c,line,null,'#fff6dd',1.6);c.translate(-1.6,1.1);
  }
  if(impact&&flash>0){
    const q=1-flash/.16;
    c.save();c.translate(impact.dx,impact.dy);c.rotate(impact.angle);
    c.globalAlpha=1-q*q;
    for(let i=0;i<6;i++){
      c.rotate(Math.PI/3);
      const len=(i%2?16:25)*(1+q*.94);
      path(c,[0,0,.38*len,4,.62*len,-2,len,3],null,shadow,2.4);
      path(c,[0,0,.38*len,3,.62*len,-3,len,2],null,'#fff2c6',1.35);
    }
    star(c,0,0,impact.crit?20:12,'#ffffea');c.restore();
  }
  c.restore();
  if(fruit){
    for(let j=-2;j<=2;j++)oval(c,j*17,-85+Math.abs(j)*6,12,27,grad(c,-112,57,'#eeff85','#53cb67','#139058'),'#368867',2,j*1.1);
    oval(c,0,-76,12,7,'#8fed65');
  }
  if(type===0){
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3+t*.2;
      oval(c,67+11*Math.cos(a),-72+11*Math.sin(a),10,7,grad(c,-92,32,'#fff','#fff6d2'),null,1,a);
    }
    oval(c,67,-72,9,9,grad(c,-81,18,'#fff59b','#ffa312'));
  }
  star(c,-77,-45,11+4*Math.sin(t*4),'white',-.27);star(c,79,44,8+2*Math.cos(t*5),'#fffef2');
  c.restore();
}
function pedestal(c,x,y,t){
  c.save();c.translate(x,y);
  oval(c,0,47,170,25,'#67456039');
  oval(c,0,36,127,23,grad(c,13,46,'#fff8d6','#ffbe8e','#d48159'),'#b57274',2);
  oval(c,0,33,117,19,'#fff3db');
  box(c,-75,-4,150,42,17,grad(c,-4,42,'#ad6572','#e79199','#ffccaa'));
  oval(c,0,6,151,35,grad(c,-29,70,'#fff6df','#ffd3c1','#dc6f80'),'#ac6376',2);
  oval(c,0,-3,152,36,grad(c,-39,72,'#fff5d3','#ffbbb0','#fff8ce'),'#efb47b',2);
  oval(c,0,-3,138,30,grad(c,-33,60,'#efcebc','#fffcea'),'#ffefa9',3);
  for(let i=0;i<13;i++){
    const a=i*Math.PI/13+t*.37%(.241);
    oval(c,143*Math.cos(a),-3+32*Math.sin(a),4,2,'#fffdf3');
  }
  c.restore();
}
export function createGame({level,hud,gauges,sound,toast,win}){
  const stage=stages[level-1],v=viewport(),fx=effects(),random=rng(stage.seed);
  const back=landscape('slice',(c,w,h)=>{c.fillStyle=grad(c,0,h,'#70e5da','#efeec9','#ffc8bd');c.fillRect(0,0,w,h);});
  let time=0,elapsed=0,wide=false,started=false,finished=false,broken=0,combo=0,best=0,next=0,idle=0;
  let charge=0,taps=0,cuts=0,cash=0,auto=0,frenzy=0,glaze=0,flash=0,swipe=null,trail=null,pieces=null;
  const tiers=[0,0,0],chips=[],numbers=[];
  const center=()=>wide?[258,227]:[215,248];
  const button=i=>wide?[630,123+i*117]:[77+138*i,558];
  const price=i=>cost[i]+tiers[i]*(i===0?8:10);
  const current=()=>((level-1)*3+broken)%treats.length;
  const max=()=>stage.strength+broken*2+(broken===stage.orders-1?5:0);
  const rates=()=>[1+tiers[0],tiers[1]*1.6,.06+tiers[2]*.085];
  let hp=max(),delayedHp=hp,press=null,impact=null,queued=null,scars=[];
  function transform(){
    const bounce=Math.sin(flash/.16*Math.PI)*.1;
    return {bounce,r:Math.sin(time*1.6)*.026+bounce*(impact?.dx??0)*.01,dy:Math.sin(time*2.9)*3+bounce*85};
  }
  function local(x,y){
    const [cx,cy]=center(),p=transform(),u=(x-cx)/(1+p.bounce),w=(y-cy-p.dy)/(1-p.bounce);
    return [u*Math.cos(p.r)+w*Math.sin(p.r),w*Math.cos(p.r)-u*Math.sin(p.r)];
  }
  function covers(x,y){
    const [u,b]=local(x,y),a=Math.abs(u),shape=current()%4;
    // Include the ears and leaf crown, with a small touch tolerance.
    if(shape===3)return b>=-110&&b<109&&a<Math.min(108,120-.58*Math.max(0,b),111-.34*Math.max(0,-b-65))&&
      (b<55||a<1.29*(111-b)+13);
    if((a/114)**2+(b/101)**2<1)return true;
    if(shape===0)return a<104&&a>35&&b<=-35&&b>-86-(a-40)*.59;
    if(shape===1)return Math.hypot(a-76,b+66)<41;
    return ((.961*a+.276*b-22)/34)**2+((.961*b-.276*a+84)/61)**2<1;
  }
  function fracture(dx,dy,count){
    // Persist a jagged path from the contact towards the closest rim.
    while(scars.length<count){
      const a=Math.atan2(dy,dx)+scars.length*2.4;
      const line=[dx,dy];
      for(let j=1;j<=5;j++){
        const r=j*17,tilt=a+Math.sin(j*3.7+scars.length)*.15;
        line.push(dx+r*Math.cos(tilt),dy+r*Math.sin(tilt));
      }
      scars.push(line);
    }
  }
  function sync(){hud(broken+'/'+stage.orders,'$'+cash);gauges(broken/stage.orders,charge/maxCharge);}
  sync();
  function shop(i){
    if(finished||broken===stage.orders)return;
    const bill=price(i);
    if(tiers[i]===limits[i]){toast('Fully upgraded');return;}
    if(cash<bill){toast('Earn $'+(bill-cash)+' more from candy');return;}
    cash-=bill;tiers[i]++;sound('upgrade');fx.emit(...button(i),'#ffdc74',16);sync();
  }
  function burst(x,y,n){
    for(let i=0;i<n;i++){
      const a=Math.random()*6.28,v=60+Math.random()*310;
      chips.push({x,y,vx:v*Math.cos(a),vy:-140+v*Math.sin(a),size:3+Math.random()*(n>7?18:7),
        color:treats[current()][2+i%3],t:0,angle:a});
    }
    if(chips.length>112)chips.splice(0,chips.length-112);
  }
  function hit(x,y,automatic=false,cut=null){
    if(next||finished||broken>=stage.orders)return false;
    started=true;
    const [cx,cy]=center(),[power,,chance]=rates();
    if(!automatic){
      combo=idle>.94?1:combo+1;best=Math.max(combo,best);idle=0;
      if(!cut){charge=Math.min(maxCharge,charge+1);taps++;}
    }
    const crit=!cut&&random()<chance;
    const damage=cut?hp:Math.min(hp,Math.round(power*(automatic?.74:1+Math.min(20,combo-1)*.04)*(crit?3:1)*(frenzy?2:1)));
    const [u,v]=local(x,y);
    hp-=damage;flash=.16;
    impact={dx:u,dy:v,angle:Math.atan2(v,u)+time*2,crit};
    fracture(u,v,Math.min(4,Math.floor(5*(1-hp/max()))));
    const pay=(glaze?2:1)*(1+(hp?0:5)+(cut?4:0));
    cash+=pay;
    if(hp){
      sound('crackle',Math.min(8,combo));burst(x,y,automatic?2:4);
      fx.emit(x,y,crit?'#ffea49':'#fff5dd',crit?10:4);
      const side=automatic?-1:taps%2?1:-1;
      const u=cx+side*(120+Math.min(32,Math.abs(x-cx)*.4));
      numbers.push({x:u,y:clamp(y-12,cy-70,cy+44),damage,side,crit,age:0});
      if(numbers.length>7)numbers.shift();
    }else{
      if(cut)cuts++;
      pieces={kind:current(),hardness:max(),angle:cut?.angle??(Math.random()*1.4-.7),offset:cut?.offset??0};
      sound('shatter');burst(cx,cy,29);
      fx.emit(cx,cy-45,'#ffe774',25,(cut?'Split!  ':'')+'+$'+pay);
      broken++;next=.49;swipe=null;
      if(broken===stage.orders||cut)press=null;
    }
    sync();return true;
  }
  function use(i){
    if(finished||broken===stage.orders)return false;
    if(i===1){
      if(next){toast('Wait for the next candy');return false;}
      const [x,y]=center();
      return hit(x,y,false,{angle:-.58,offset:0});
    }
    if(i!==0&&i!==2)return false;
    if(i===0&&frenzy||i===2&&glaze){toast('Already active');return false;}
    if(i===0)frenzy=8;else glaze=10;
    started=true;sound('power');fx.emit(...center(),i===0?'#fe978c':'#ffec99',26);return true;
  }
  function pointer(type,a,b){
    const [x,y]=v.input(a,b),[cx,cy]=center();
    if(type==='cancel'){swipe=press=queued=null;return;}
    if(type==='down'){
      swipe=press=null;
      for(let i=0;i<3;i++){
        const [u,t]=button(i);
        if(Math.abs(x-u)<(wide?101:66)&&Math.abs(y-t)<45){shop(i);return;}
      }
      if(finished||broken===stage.orders)return;
      const inside=covers(x,y);
      if(next){
        // Accept one anticipatory tap, never multiple hits on a missing piece.
        if(inside){
          queued={x,y};press={x,y,wait:.32};sound('tap');
        }
        return;
      }
      if(charge===maxCharge&&Math.abs(y-cy)<185&&Math.abs(x-cx)<228)swipe={x,y,inside};
      else if(inside){
        hit(x,y);
        if(broken<stage.orders)press={x,y,wait:.32};
      }
      return;
    }
    if(press){
      if(charge===maxCharge&&dist(x,y,press.x,press.y)>5)swipe={x:press.x,y:press.y,inside:false};
      if(swipe||type==='up'||!covers(x,y))press=null;
      else{press.x=x;press.y=y;}
    }
    if(!swipe)return;
    const dx=x-swipe.x,dy=y-swipe.y,len=Math.hypot(dx,dy);
    trail={x:swipe.x,y:swipe.y,u:x,v:y,life:.19};
    if(len>=84){
      const along=clamp(((cx-swipe.x)*dx+(cy-swipe.y)*dy)/(len*len),0,1);
      if(dist(cx,cy,swipe.x+dx*along,swipe.y+dy*along)<72){
        const offset=((swipe.y-cy)*dx-(swipe.x-cx)*dy)/len;
        charge=0;hit(cx,cy,false,{angle:Math.atan2(dy,dx),offset});return;
      }
    }
    if(type==='up'){
      if(swipe.inside)hit(swipe.x,swipe.y);
      swipe=null;
    }
  }
  function update(dt){
    time+=dt;fx.tick(dt);
    if(!started||finished)return;
    idle+=dt;
    if(broken<stage.orders)elapsed+=dt;
    if(idle>.94)combo=0;
    flash=Math.max(0,flash-dt);
    delayedHp=hp+(delayedHp-hp)*Math.exp(-dt*7);
    for(const n of numbers)n.age+=dt;
    while(numbers[0]?.age>=.46)numbers.shift();
    if(trail&&(trail.life-=dt)<=0)trail=null;
    frenzy=frenzy<=dt+1e-8?0:frenzy-dt;glaze=glaze<=dt+1e-8?0:glaze-dt;
    const floor=center()[1]+120;
    for(let i=chips.length-1;i>=0;i--){
      const p=chips[i];p.t+=dt;p.vy+=dt*1080;p.x+=dt*p.vx;p.y+=dt*p.vy;p.angle+=dt*8;
      if(p.y>floor&&p.vy>0){p.vy*=-.36;p.vx*=.84;p.y=floor;}
      if(p.t>.74)chips.splice(i,1);
    }
    if(next){
      next=Math.max(0,next-dt);
      if(!next){
        if(broken>=stage.orders){
          finished=true;win(broken*160+best*5+cuts*85+Math.max(0,Math.floor(stage.gold-elapsed))*40,
            elapsed<=stage.gold?3:elapsed<=stage.gold*1.6?2:1);
        }else{
          delayedHp=hp=max();scars=[];impact=null;
          const tapped=!!queued,contact=queued??press;queued=null;
          if(contact&&covers(contact.x,contact.y)&&(tapped||charge<maxCharge)){
            hit(contact.x,contact.y);
            if(press)press.wait=.18;
          }
        }
      }
    }else if(press&&charge<maxCharge&&(press.wait-=dt)<=0){
      press.wait+=.18;
      hit(press.x,press.y);
    }
    if(!next&&!finished&&tiers[1]&&!swipe&&!(press&&charge===maxCharge)){
      auto+=rates()[1]*dt;
      if(auto>=1){
        auto--;const [x,y]=center();
        hit(x+Math.sin(time*8)*71,y-40,true);
      }
    }
  }
  return {
    resize(w,h){wide=w/h>1.3;v.fit(w,h,wide?769:430,wide?493:616);fx.clear();numbers.length=chips.length=0;swipe=trail=press=queued=null;},
    screenPoint:(x,y)=>v.screen(x,y),pointer,update,use,
    key(k,on){
      if(!on)return;
      if(k===' '){swipe=press=null;if(next&&broken<stage.orders){const [x,y]=center();queued={x,y};}else hit(...center());}
      if(/^[123]$/.test(k))shop(+k-1);
    },
    boostState:()=>[frenzy?[frenzy,8]:0,0,glaze?[glaze,10]:0],
    state:()=>({level,elapsed,finished,started,wide,goal:stage.orders,gold:stage.gold,broken,combo,best,taps,cuts,holding:!!press,queued:!!queued,fractures:scars.length,
      charge,maxCharge,frenzy,glaze,hp,max:next||finished?pieces.hardness:max(),next,cash,tiers:[...tiers],prices:[0,1,2].map(price),rates:rates(),
      name:treats[next||finished?pieces.kind:current()][0],center:center(),buttons:[0,1,2].map(button),
      report:[broken+' sweets · '+best+' best combo','Finish in '+stage.gold+'s for three stars.']}),
    draw(c){
      back(c,v.w,v.h);v.apply(c);c.lineCap='round';c.lineJoin='round';
      const [x,y]=center(),ready=charge===maxCharge;
      const ring=ready?'#ffdf4c':frenzy?'#ff7395':'#feffe0';
      oval(c,x,y,216,220,glow(c,x,y,222,'#ffffefe5',ring+'67','#ffffff00'));
      for(let i=0;i<14;i++){
        const a=i*2.4+time*.27,r=135+Math.sin(i+time)*20+21*(i%2);
        star(c,x+Math.cos(a)*r,y+Math.sin(a)*r*.87,5+3*Math.sin(time*3+i),glaze?'#ffdc31':'#fffff6',a);
      }
      pedestal(c,x,y+99,time);
      oval(c,x,y+88,95,19,glow(c,x,y+88,99,'#8e3256a3','#b3466800'));
      if(next&&pieces){
        const q=1-next/.49;
        for(const i of [-1,1]){
          c.save();c.translate(x,y+q*(235*q-72));c.rotate(pieces.angle);
          c.translate(0,i*q*116);c.rotate(i*q*.52);
          c.globalAlpha=1-q*q;c.beginPath();
          c.rect(-190,pieces.offset,380,190*i);c.clip();c.rotate(-pieces.angle);
          candy(c,pieces.kind,time,4,.02,null,scars);c.restore();
        }
        c.save();c.translate(x,y);c.rotate(pieces.angle);c.globalAlpha=Math.max(0,1-3*q);
        path(c,[-139,pieces.offset,139,pieces.offset],null,'#fff3ac',11);
        path(c,[-160,pieces.offset,160,pieces.offset],null,'#fff',4);c.restore();
      }else if(!finished){
        const {bounce,dy,r}=transform();
        c.save();c.translate(x,y+dy);
        c.scale(1+bounce,1-bounce);c.rotate(r);
        candy(c,current(),time,Math.floor(5*(1-hp/max())),flash,impact,scars);c.restore();
        if(ready&&!swipe){
          const phase=(time*1.2)%1;
          c.save();c.translate(x,y);c.rotate(-.29);c.globalAlpha=.84*Math.sin(phase*Math.PI);
          const pos=phase*330-165;
          path(c,[pos-94,0,pos,-4,pos+19,0,pos,4],'#fff8cf');
          star(c,pos,0,16,'#ffed88',time*6);star(c,pos,0,9,'#fff');c.restore();
        }
      }
      for(const p of chips){
        c.save();c.translate(p.x,p.y);c.rotate(p.angle);c.globalAlpha=Math.min(1,(.74-p.t)*5);
        const r=p.size;
        path(c,[-r*.6,0,r*.2,-r,r*.8,r*.05,.2*r,.7*r],p.color,'#fff9e4',1.3);
        path(c,[-r*.6,0,r*.2,-r,r*.35,.15*r],'#fff6e596');c.restore();
      }
      if(trail){
        c.save();c.globalAlpha=trail.life/.19;
        const seg=[trail.x,trail.y,trail.u,trail.v];
        path(c,seg,null,'#ffb837b9',14);path(c,seg,null,'#fffefb',6);star(c,trail.u,trail.v,19);c.restore();
      }
      for(const n of numbers){
        const q=n.age/.46,u=n.x+22*q*n.side,b=n.y-64*q;
        c.save();c.globalAlpha=Math.min(1,(1-q)*3);
        const scale=1+.24*Math.sin(q*Math.PI);
        label(c,'−'+n.damage,u,b,(n.crit?27:21)*scale,n.crit?'#fff173':'#fffde7','#913158');
        if(n.crit)label(c,'Crit!',u,b-25,17,'#ffe963','#9f3441');
        c.restore();
      }
      const bar=wide?390:430;
      box(c,x-184,10,368,65,23,'#683754df','#fff5d1',2);
      label(c,treats[next||finished?pieces.kind:current()][0],x-87,32,20,'#fff8e9');
      label(c,combo>1?combo+'×':'★ '+(elapsed<stage.gold?Math.ceil(stage.gold-elapsed):Math.floor(elapsed))+'s',x+33,32,19,'#ffd96b');
      if(combo>1)box(c,x+6,43,54*Math.max(0,1-idle/.94),3,1.5,'#ffed93');
      label(c,hp+' / '+(next||finished?pieces.hardness:max()),x+123,32,17,'#fff5ef');
      box(c,x-164,49,328,14,7,'#412742');
      if(delayedHp>.01)box(c,x-163,50,326*delayedHp/(next||finished?pieces.hardness:max()),12,6,'#ffedda');
      if(hp)box(c,x-163,50,326*hp/max(),12,6,grad(c,50,12,'#fff5a1','#ffac36','#ff7b57'));
      const cy=bar+17;
      box(c,x-161,cy-26,322,65,22,ready?'#883662':'#623152e8',ready?'#ffe468':'#fff1cb',2);
      label(c,ready?'Swipe across to split!':started?'Charge  '+charge+' / '+maxCharge:'Tap or hold to crack the candy',x,cy-4,20,ready?'#ffec87':'#fff5e8');
      for(let i=0;i<maxCharge;i++)box(c,x-140+47*i,cy+13,43,11,5,i<charge?grad(c,cy+13,11,'#fff78b','#ffab49'):'#442443');
      for(let i=0;i<3;i++){
        const [u,t]=button(i),w=wide?194:130,maxed=tiers[i]>=limits[i],can=!maxed&&cash>=price(i);
        box(c,u-w/2,t-39,w,88,17,'#84335f86');
        box(c,u-w/2,t-44,w,87,17,grad(c,t-44,87,can?'#fffbd4':'#fff5fa',can?'#ffdb7b':'#ffbbcb'),can?'#ffe99d':'#fff7e3',2);
        label(c,['Power','Auto','Crit'][i],u,t-26,20,'#732d53');
        label(c,[rates()[0]+' / tap',rates()[1].toFixed(1)+' / sec',Math.round(rates()[2]*100)+'% ×3'][i],u,t-4,16,'#914568');
        box(c,u-w/2+8,t+9,w-16,28,12,can?'#00a58e':'#b14c79');
        label(c,maxed?'Max':'↑  $'+price(i),u,t+23,18);
      }
      fx.draw(c);
    }
  };
}
