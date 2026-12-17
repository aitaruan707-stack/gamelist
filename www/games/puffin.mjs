import {campaign,clamp,rng,viewport,box,grad,glow,label,oval,path,star,effects,landscape} from '../core/arcade.mjs';
export const items={en:['Call','Shield','Glide']};
export const stages=campaign((level,ch)=>{
  const random=rng(4819*level),interval=2.24-level*.021;
  let best=5;
  const route=Array.from({length:10+ch*3},(_,i)=>{
    const storm=i%4===2,twice=!storm&&i%6===4;
    const high=storm?0:twice?'×2':3+Math.floor(random()*4);
    const low=storm?-(4+ch):i===0?-2:i%3===1?1:-(2+Math.floor(random()*4)+ch);
    best=high==='×2'?2*best:best+high;
    return {lanes:random()>.5?[high,low]:[low,high],shift:level>10&&i%3===1?.085+ch*.012:0,phase:random()*6};
  });
  return {interval,route,goal:Math.ceil(best*(.65+.045*ch))};
});
function bird(c,x,y,k,t,roll,lead){
  c.save();c.translate(x,y);c.scale(k,k);c.rotate(roll);
  const beat=t*11;
  for(const sign of [-1,1]){
    c.save();c.scale(sign,1);
    const a=Math.sin(beat)*.62;
    c.save();c.translate(10,19);c.rotate(.2*Math.cos(beat+sign*1.55));
    path(c,[-4,1,3,0,9,10,7,9,6,13,2,11,0,14,-4,10],grad(c,0,14,'#bb3516','#ff8f0d','#ffd65c'),'#c65013',1.2);
    c.restore();
    c.translate(14,3);c.rotate(a-.25);
    c.beginPath();c.moveTo(0,1);c.quadraticCurveTo(13,-14,39,-8);
    c.quadraticCurveTo(31,3,19,6);c.lineTo(23,10);c.quadraticCurveTo(2,14,0,1);
    c.fillStyle=grad(c,-10,20,'#446190','#162749','#0b1e39');c.fill();
    path(c,[6,-1,19,-7,34,-7,25,-4,16,-4],'#9dd9ff87');
    path(c,[10,3,20,3,28,1,20,6,14,6],'#405a84');
    path(c,[5,-1,18,-5,34,-6],null,'#a7d5ff',1.3);c.restore();
  }
  oval(c,0,6,24,21,grad(c,-10,40,'#426999','#13283e','#091534'));
  oval(c,0,21,13,5,'#ecf9ff');
  if(lead){
    c.save();c.translate(-12,1);c.rotate(.25+roll*.97);
    const wave=Math.sin(beat*.85)*8;
    c.beginPath();c.moveTo(-4,0);c.bezierCurveTo(-20,16,wave-9,20,wave-11,41);
    c.lineTo(wave-4,36);c.lineTo(wave+4,42);c.bezierCurveTo(wave+8,20,-1,20,6,0);
    c.fillStyle=grad(c,0,42,'#a01234','#ff3347','#c91138','#ff7559');c.fill();
    c.strokeStyle='#99213e';c.lineWidth=1.4;c.stroke();
    path(c,[wave-9,30,wave+4,31],null,'#ffc457',2.8);c.restore();
    oval(c,0,0,26,10,grad(c,-6,17,'#ffac52','#ff2947','#b71c3e'));
  }
  c.translate(lead?roll*5:0,-Math.cos(beat)*1.3);
  oval(c,0,-15,25,23,grad(c,-38,45,'#99c4ee','#2f4d7b','#19264f','#0e1733'),'#162348',1.5);
  for(const sign of [-1,1]){
    oval(c,sign*20,-11,6,10,grad(c,-20,20,'#fffde2','#fffffa','#ffdcaf'),null,1,-sign*.35);
    if(lead){
      oval(c,sign*22,-21,7,10,grad(c,-31,20,'#a3fffb','#388acf','#12275a'),'#ffac27',3);
      oval(c,sign*24,-25,1.7,3.2,'#fff',null,1,-.6);
    }
  }
  if(lead){
    box(c,-23,-25,46,7,3,grad(c,-26,9,'#ffc054','#ec3930','#92162e'));
    box(c,-6,-27,12,11,2,'#9b3423','#ffce65',2);
  }
  oval(c,-7,-31,9,3,'#bae5ff87',null,1,-.2);c.restore();
}
// Followers share a sprite strip, generated from the same wing poses as the lead bird.
// Draw the leader separately so its scarf, goggles and bank stay crisp.
const poses=20,frameW=168,frameH=132;
let wings;
function follower(c,x,y,k,phase,roll){
  if(!wings){
    if(typeof document==='undefined')return bird(c,x,y,k,phase/11,roll,false);
    wings=document.createElement('canvas');
    wings.width=frameW*poses;wings.height=frameH;
    const ctx=wings.getContext('2d');
    for(let j=0;j<poses;j++)bird(ctx,(j+.5)*frameW,frameH/2,1.45,j*Math.PI*2/(11*poses),0,false);
  }
  const pose=Math.floor(phase*poses/(2*Math.PI))%poses;
  const w=frameW*k/1.45,h=frameH*k/1.45;
  if(Math.abs(roll)>.02){
    c.save();c.translate(x,y);c.rotate(roll);
    c.drawImage(wings,pose*frameW,0,frameW,frameH,-w/2,-h/2,w,h);
    c.restore();
  }else c.drawImage(wings,pose*frameW,0,frameW,frameH,x-w/2,y-h/2,w,h);
}

// A normal flight (including 56 Calls before both multipliers) fits bird for bird.
// Repeat purchases have no upper limit. In that case mark the scale explicitly.
export function formation(total,width){
  const weight=Math.max(1,Math.ceil((total-1)/1200));
  const followers=Math.max(0,Math.ceil((total-1)/weight));
  const rows=[],size=clamp(Math.min(232,width*.46)/218,.68,1.08);
  let n=0,pairs=1;
  while(n<followers){
    const length=Math.min(2*pairs,followers-n);
    rows.push({start:n,length,pairs});
    n+=length;
    pairs+=width>575&&pairs>=3?2:1;
  }
  const top=469+39*size;
  const pitch=Math.min(55*size,(width-12)/(2*(rows.at(-1)?.pairs||1)+.7),(639-top)/(.77*rows.length||1));
  return {total,weight,followers,rows,pitch,size,top};
}
function hoop(c,x,y,r,val,t){
  c.save();c.translate(x,y);
  if(val<=-4){
      const fill=grad(c,-r,1.8*r,'#a6abef','#6369a6','#393563');
      for(const [dx,dy,k] of [[0,-.25,.7],[-.54,.08,.49],[.55,.05,.52],[0,.22,.55]]){
        oval(c,r*dx,r*dy,r*k,r*k,fill);
      }
      path(c,[-.15*r,.23*r,-.33*r,.81*r,-.04*r,.78*r,-.13*r,1.13*r,.38*r,.5*r,.11*r,.51*r,.26*r,.23*r],'#ffe450');
      label(c,val,0,0,r*.75,'#fff','#581440');c.restore();return;
  }
  const color=val==='×2'?'#a14fff':val<0?'#f43a45':'#00dba9';
  oval(c,0,0,r,r,glow(c,0,0,r,'#ffffff0a',color+'88'),'#9c451b',r*.18);
  oval(c,0,-r*.03,r,r,null,grad(c,-r,2*r,'#ffffbf','#ffad0d','#fff891','#ff8b10'),r*.14);
  oval(c,0,-r*.03,r*.87,r*.87,null,color,r*.065);
  for(let j=0;j<7;j++){
    const a=j*6.28/7+t*.68;
    star(c,r*Math.cos(a),r*Math.sin(a),r*.115,'#fffed3',a);
  }
  label(c,val===0?'✓':val>0?'+'+val:val,0,0,r*.81,'#fff',val==='×2'?'#6b2ca8':val<0?'#ad2337':'#006769');
  c.restore();
}
export function createGame({level,hud,gauges,toast,win,lose,sound}){
  const {route,goal,interval}=stages[level-1],v=viewport(),fx=effects(),held=new Set();
  const back=landscape('puffin',(c,w,h)=>{c.fillStyle=grad(c,0,h,'#2dbeff','#99f9ff','#119be0');c.fillRect(0,0,w,h);});
  let x=0,target=0,count=5,elapsed=0,time=0,index=0,started=false,done=false,shield=false,slow=0,tilt=0,flash=0;
  const mid=()=>v.W/2,span=()=>Math.min(232,v.W*.46);
  const wake=Array(12).fill(0),banks=Array(12).fill(0);
  const rowLag=(row,total)=>Math.round(row*5/Math.max(total-1,3));
  let pass=null,streak=0,boost=0,flock=formation(count,320),before=null,event=null;
  let shieldAt=0,locked=-1,queued=-1,anchor=null,perfect=0,turnRate=0;
  // Use the perspective transform for picking as well as drawing. Touching
  // a moving ring commits to its lane until the player steers away.
  function projection(g,j,i){
    const remaining=j+1-elapsed/interval,z=1/(1+1.5*remaining);
    return {x:mid()+center(g,i)*span()*z-x*span()*.28*(1-z),y:152+317*z,
      r:Math.min(span()*.414,89)*z,remaining};
  }
  function steer(u,y,tap){
    if(index===route.length)return;
    if(!tap&&anchor&&Math.hypot(u-anchor.x,y-anchor.y)<12)return;
    anchor=null;
    const gate=route[index],rings=[0,1].map(i=>projection(gate,index,i));
    const hits=p=>Math.hypot(u-p.x,y-p.y)/p.r;
    const hit=rings.findIndex(p=>hits(p)<=1.14);
    // The second pair is already visible during the approach. A second
    // deliberate tap queues it rather than steering out of the first hoop.
    if(tap&&locked>=0&&route[index+1]){
      const next=[0,1].find(i=>{
        const p=projection(route[index+1],index+1,i);
        return p.remaining<1.76&&hits(p)<1.12&&(hit<0||hits(p)<hits(rings[hit]));
      });
      if(next!==undefined){
        queued=next;anchor={x:u,y};sound('flap');return;
      }
    }
    if(tap&&hit>=0)anchor={x:u,y};
    locked=hit;queued=-1;
    target=clamp(hit<0?(u-mid())/span():center(gate,hit),-limit(),limit());
  }
  const limit=()=>Math.min(.9,(mid()-56*flock.size-2)/span());
  const center=(g,i)=>(i?.52:-.52)+g.shift*Math.sin(elapsed*2.6+g.phase);
  const birdCount=()=>count+(count===1?' bird':' birds');
  function sync(){hud(index+'/'+route.length,birdCount());gauges(index/route.length,count/goal);}
  sync();
  function change(n,source='gate'){
    const prev=count;
    const blocked=shield&&n<0;
    if(blocked)shield=false;
    count=blocked?count:Math.max(0,n==='×2'?count*2:count+n);
    const diff=count-prev;
    const kind=blocked?'shield':n==='×2'?'double':!n?'safe':source;
    const formula=blocked?'Shield blocked '+n:!n?'Clear  ·  '+birdCount():
      prev+(n==='×2'?' × 2':n>0?' + '+n:' − '+Math.abs(diff))+' = '+count;
    event={from:prev,to:count,diff,kind,formula,at:time};
    before=flock;flock=formation(count,v.W||320);
    sound(blocked?'shieldBlock':n==='×2'?'doubleFlock':diff<0?'oops':diff?'chain':'flap',index%6+1);
    if(diff<0)flash=.32;
    fx.emit(mid()+x*span(),442,blocked?'#a5ffff':diff<0?'#ff817b':'#fffa96',diff===0?9:18);
    if(!count){done=true;lose('Your flock scattered. Steer the lead bird through a green hoop.');}
    sync();
  }
  function use(i){
    if(done||![0,1,2].includes(i))return false;
    if(i===0){change(4,'call');sound('twinkle');return true;}
    if(index===route.length){toast('All hoops cleared');return false;}
    if(i===1){
      if(shield){toast('Shield is already active');return false;}
      shield=true;shieldAt=time;sound('power');
    }else{
      if(slow>0){toast('Glide is already active');return false;}
      slow=7;sound('flap');
    }
    return true;
  }
  function drawFlock(c){
    const age=before?(time-event.at)/.48:1;
    const blend=1-(1-age)**3;
    const pitch=before?before.pitch+(flock.pitch-before.pitch)*blend:flock.pitch;
    const maxRows=Math.max(flock.rows.length,before?.rows.length||0);
    for(let r=maxRows-1;r>=0;r--){
      const row=flock.rows[r]||before.rows[r];
      const len=Math.max(flock.rows[r]?.length||0,before?.rows[r]?.length||0);
      const gap=Math.min(pitch,(v.W-12)/(row.pairs*2+.7),(639-flock.top)/(.77*(r+1)));
      const margin=(row.pairs+.35)*gap+4;
      const lag=rowLag(r,maxRows);
      const cx=clamp(mid()+wake[lag]*span(),margin,v.W-margin);
      const cy=flock.top+r*.77*gap;
      for(let j=len-1;j>=0;j--){
        const i=row.start+j,side=j%2?1:-1;
        const arrive=before&&i>=before.followers,leave=i>=flock.followers;
        const phase=11*time+i*2.34+r*.4;
        const turn=banks[lag];
        let u=cx+side*(row.pairs-.36-Math.floor(j/2))*gap;
        let y=cy+gap*(Math.sin(phase*.31)*.055+.055*(j%3)+.045*Math.cos(phase)+side*turn*.27);
        let k=gap/78,bank=turn;
        if(arrive||leave){
          // Removed birds leave feathers immediately, so their old seats never count as live birds.
          const t=clamp((age-.14*(i%5)/4)/.86,0,1);
          const drift=leave?t*t:(1-t)**2;
          const summon=arrive&&event.kind==='call';
          u=clamp(u+side*drift*gap*(summon?3:1.25),gap*.78,v.W-gap*.78);
          y=Math.min(645-gap*.55,y+drift*gap*.85);
          k*=1-.72*drift;bank+=side*(leave?1:-1)*drift*.86;
          if(leave){
            c.save();c.translate(u,y-drift*gap*1.45);c.rotate(side*(.55+t*2.7));
            c.globalAlpha=1-t;
            const r=gap*(.2-.11*t);
            oval(c,0,0,r*.37,r,'#fffdf6','#97e1ee',.8);
            path(c,[0,-r*.6,0,r*1.38],null,'#45a8cd',1);
            if(i%2===0)star(c,r*.86,-r,4*(1-t),'#ffeaa6');
            c.restore();continue;
          }
          c.globalAlpha=Math.min(1,.78+t);
          if(summon){
            c.save();c.globalAlpha=1-t;
            oval(c,u,y,gap*.72,gap*.72,glow(c,u,y,gap*.72,'#fff6ad','#ffd94900'));
            path(c,[u,y,u+side*gap*.55,y+gap*.22,u+side*gap*1.1,y+gap*.56],null,'#fffcd1',2.4);
            c.restore();
          }
          if(i%3===0&&t<.8)star(c,u,y-gap*.4,gap*.25*(1-t),'#fff5a6');
        }
        if(gap>22)oval(c,u+3,y+gap*.55,gap*.36,gap*.094,'#095f8144');
        follower(c,u,y,k,phase,bank);
        if(arrive)c.globalAlpha=1;
      }
    }
  }
  function drawCounter(c,m){
    const age=event?time-event.at:Infinity;
    const pulse=age<.35?Math.sin(age/.35*Math.PI):0;
    const accent=event?.diff<0?'#ff9477':event?.kind==='double'?'#ebb2ff':'#a5ffdc';
    const reached=count>=goal;
    const unit=flock.weight;
    const val=String(count);
    const half=Math.max(98,76+val.length*7);
    const left=m-half,right=m+half;
    box(c,left,18,half*2,48,24,'#003c68a8');
    box(c,left,14,half*2,48,24,grad(c,14,48,'#126594','#07396a'),'#acfbff',2);
    box(c,left+5,19,half*2-10,14,12,'#ffffff0d');
    follower(c,left+30,39,.44,time*11,0);
    label(c,val,m-18,39,30+pulse*4,pulse?accent:'#fff','#002445');
    path(c,[right-80,24,right-80,52],null,'#8eddeb70',1.5);
    label(c,'★ '+goal,right-42,39,19,reached?'#fff387':'#ffe4a0','#164467');
    if(age<1.03){
      const t=Math.min(1,(1.03-age)*5);
      c.save();c.globalAlpha=t;
      const y=87+4*pulse;
      const text=event.formula;
      const width=Math.min(294,Math.max(126,text.length*12+28));
      box(c,m-width/2,y-17,width,34,17,'#062a51ed',accent,1.6);
      label(c,text,m,y+1,Math.min(22,430/text.length),accent,'#06264b');c.restore();
    }
    if(shield||slow){
      const y=age<1.03?126:89;
      const cx=m-(shield&&slow?54:0);
      if(shield){
        box(c,cx-47,y-15,94,30,15,'#06345feb','#b4fdff',1.6);
        path(c,[cx-35,y-6,cx-28,y-9,cx-21,y-6,cx-22,y+3,cx-28,y+9,cx-34,y+3],'#32d1ff','#ccffff',1.5);
        label(c,'Shield',cx+11,y,16);
      }
      if(slow){
        const ox=m+(shield?50:0);
        box(c,ox-53,y-15,106,30,15,'#122562f2','#d1daff',1.6);
        box(c,ox-40,y+8,80*slow/7,3,1.5,slow<2?'#ffd37a':'#b6fbff');
        label(c,'Glide  '+Math.ceil(slow)+'s',ox,y-3,16);
      }
    }
    if(unit>1)label(c,'Groups of '+unit,m,age<1.03?155:128,16,'#edffff','#064777');
  }
  function protection(c,px,size){
    const burst=event?.kind==='shield'?(time-event.at)/.52:1;
    if(!shield&&burst>=1)return;
    const r=size*(51+Math.sin(time*4)*1.8);
    c.save();c.translate(px,469);
    if(shield){
      const swell=1+.19*Math.max(0,1-(time-shieldAt)*3);
      c.scale(swell,swell);
      oval(c,0,0,r,r,glow(c,0,0,r,'#90fcff00','#71f5ff0a','#87eaff90'),'#dffffe',2);
      for(let i=0;i<3;i++){
        const a=i*2.094+time*1.25;
        c.beginPath();c.arc(0,0,r-5,a,a+.8);c.lineWidth=3;c.strokeStyle='#a9fff9';c.stroke();
        star(c,r*Math.cos(a),r*Math.sin(a),5,'#fff');
      }
    }
    if(burst<1){
      c.globalAlpha=1-burst;
      for(let i=0;i<12;i++){
        c.rotate(Math.PI/6);
        const d=r*(1+burst*1.15);
        path(c,[d-8,0,d,-10,d+9,4,d-2,14],'#95f8ff','#ecffff',1.3);
      }
    }
    c.restore();
  }
  return {
    resize(w,h){
      v.fit(w,h,Math.max(320,w/h*650),650);fx.clear();
      flock=formation(count,v.W);before=null;
      x=clamp(x,-limit(),limit());target=clamp(target,-limit(),limit());
    },
    screenPoint:(a,b)=>v.screen(a,b),use,
    boostState:()=>[0,shield||0,slow?[slow,7]:0],
    pointer(type,u,y){
      if(type==='cancel'||type==='up'){anchor=null;return;}
      started=true;steer(...v.input(u,y),type==='down');
    },
    key(k,on){
      if(!['ArrowLeft','ArrowRight','a','d',' '].includes(k))return;
      if(on){held.add(k);started=true;}else held.delete(k);
    },
    update(dt){
      time+=dt;fx.tick(dt);
      if(before&&time-event.at>=.48)before=null;
      if(!started||done)return;
      if(pass&&(pass.age+=dt)>.47)pass=null;
      if(!slow)boost=Math.max(0,boost-dt);
      const dir=Number(held.has('ArrowRight')||held.has('d'))-Number(held.has('ArrowLeft')||held.has('a'));
      if(dir){
        anchor=null;locked=queued=-1;
        target=clamp(target+dt*dir*2.45,-limit(),limit());
      }
      if(locked>=0)target=center(route[index],locked);
      // Accelerate into a bank, then brake at the finger instead of overshooting it.
      const dx=target-x,vmax=Math.min(3.62,Math.sqrt(2*39*Math.abs(dx)));
      turnRate+=clamp(Math.sign(dx)*vmax-turnRate,-dt*39,dt*39);
      if(Math.abs(turnRate*dt)>=Math.abs(dx)&&turnRate*dx>=0){x=target;turnRate=0;}
      else x=clamp(x+turnRate*dt,-limit(),limit());
      tilt+=(turnRate*.11-tilt)*dt*13;
      // Carry both lateral displacement and roll down the V. A quick reversal
      // reaches the front pair before the last row has finished the first turn.
      const follow=1-Math.exp(-dt*24);
      for(let j=0;j<wake.length;j++){
        wake[j]+=((j?wake[j-1]:x)-wake[j])*follow;
        banks[j]+=((j?banks[j-1]:tilt)-banks[j])*follow;
      }
      flash=Math.max(0,flash-dt);elapsed+=dt*(slow?.58:boost?1.22:1);
      if(slow&&(slow-=dt)<1e-8){
        slow=0;
        if(boost){sound('dash');fx.emit(mid(),356,'#fff5aa',17,'Tailwind!');}
      }
      if(index<route.length&&elapsed>=(index+1)*interval){
        const g=route[index++],i=g.lanes.findIndex((_,j)=>Math.abs(x-center(g,j))<.445);
        const good=i>=0&&(g.lanes[i]>=0||g.lanes[i]==='×2');
        streak=good?streak+1:0;
        locked=queued;queued=-1;
        if(locked>=0)target=center(route[index],locked);
        const clean=good&&Math.abs(x-center(g,i))<.135;
        if(clean)perfect++;
        pass={cx:i<0?x:center(g,i),age:0,good,clean};
        change(i<0?-2:g.lanes[i],i<0?'miss':'gate');
        if(event.kind==='shield')pass.good=true;
        if(streak===3){
          boost=.85;streak=0;
          if(!slow){sound('dash');fx.emit(mid(),356,'#fff5aa',17,'Tailwind!');}
        }
      }
      if(!done&&elapsed>route.length*interval+.72){done=true;win(count*45+index*80,count>=goal?3:count>=goal*.55?2:1);}
    },
    state:()=>({started,elapsed,flock:count,goal,index,x,target,shield,slow,streak,boost,perfect,locked,queued,turnRate,routeLength:route.length,
      lastChange:event&&{...event},formation:{followers:flock.followers,perBird:flock.weight,rows:flock.rows.map(r=>r.length),
        banks:flock.rows.map((_,i)=>banks[rowLag(i,flock.rows.length)]),
        entering:before?Math.max(0,flock.followers-before.followers):0,
        leaving:before?Math.max(0,before.followers-flock.followers):0},
      upcoming:route.slice(index,index+3).map((g,j)=>({inSeconds:(index+j+1)*interval-elapsed,lanes:g.lanes.map((value,i)=>({value,x:mid()+center(g,i)*span(),ring:projection(g,index+j,i)}))})),
      report:[birdCount()+' home · Target '+goal,'Bring '+goal+' birds home for three stars.']}),
    draw(c){
      c.save();c.translate(v.w*(.5-x*.029),v.h*.5);c.rotate(-tilt*.032);c.scale(1.088,1.088);c.translate(-v.w/2,-v.h/2);
      back(c,v.w,v.h,.24);c.restore();v.apply(c);
      const w=v.W,m=mid(),s=span(),px=m+s*x;
      if(started)for(const side of [-1,1]){
        if(slow){
          for(let j=0;j<3;j++){
            const u=px+side*(26+8*j);
            c.beginPath();c.moveTo(u,465);
            c.quadraticCurveTo(u+side*64,527,m+s*wake[8]+side*(88+j*22),650);
            c.lineWidth=5-j;c.strokeStyle=grad(c,465,185,'#fff7bd','#c3ffffa5','#9b80ff00');c.stroke();
          }
        }else if(boost)for(let j=0;j<13;j++){
          const z=((time*1.6+j*.617)%1)**2,u=side*(s*(.53+z)+j*2);
          path(c,[m+u,275+z*380,m+u*1.15,300+z*420],null,'#deffffa8',1+z*3);
        }
        c.beginPath();c.moveTo(px+side*15,488);
        c.quadraticCurveTo(m+wake[3]*s+side*43,539,m+wake[8]*s+side*67,627);
        c.strokeStyle=grad(c,490,135,'#f5ffff9c','#aaffff00');c.lineWidth=5;c.stroke();
      }
      for(let i=1;i<=96;i++){
        const z=((i*.618+(elapsed+.12*time)*.23)%1)**2;
        const u=(i*796.25)%w,y=288+z*395;
        oval(c,u,y,2+z*(i%13+3),.5+z,'#ccffff8c');
        if(i%9===0)star(c,u,y,4+Math.cos(time*5+i)*3);
      }
      for(const side of [-1,1]){
        for(let i=0;i<18;i++){
          const z=((i+elapsed*5/interval)%18/18)**1.65;
          const u=m+side*s*(.12+z*1.28)-x*s*.28*(1-z),y=278+z*400;
          oval(c,u,y,z*10+1,z*3+1,'#ffffff9e');
          oval(c,u,y-4*z,z*7+1,z*6+1,i%2?'#ffe673':'#ff5450');
        }
      }
      // Sunlit sea stacks pass on both sides, making the speed changes visible.
      for(const sign of [-1,1])for(let i=0;i<4;i++){
        const z=((i*.25+elapsed*.146+sign*.061+1)%1)**2;
        const u=m+sign*(s*.39+z*(w*.75+s*.35))-x*s*.21*(1-z),y=260+z*358;
        const a=7+z*82;
        if(u+a<0||u-a>w)continue;
        c.save();c.translate(u,y);c.scale(a/46,a/46);
        const swell=Math.sin(time*4+i)*3;
        oval(c,1,1,63+swell,17,'#a5ffed66','#fcfffe96',2);
        oval(c,0,0,48,12,'#06799088','#e3fff9',3);
        path(c,[-43,0,-33,-19,-30,-49,-13,-63,13,-59,25,-43,28,-24,39,2,10,8],grad(c,-62,70,'#738aa2','#2f435b','#215b6d'));
        path(c,[-43,0,-33,-19,-30,-49,-11,-58,-15,-28,-10,-24,-20,3],'#ffe2ad');
        path(c,[-20,3,-11,-18,-14,-32,-5,-55,5,-51,0,-16,8,6],'#d0ad84');
        path(c,[13,-46,19,-38,21,-16,31,-2,13,4,8,-4],'#48647a');
        oval(c,-4,-54,28,11,'#176850');oval(c,-5,-59,26,11,grad(c,-71,23,'#eaff78','#64bd58','#379557'));
        for(let j=0;j<4;j++)oval(c,-21+10*j,-61+Math.sin(j*7+i)*4,9+j,7+j,grad(c,-73,22,'#d7ff86','#359563'));
        for(let j=0;j<9;j++){
          const xx=j*11-44,yy=8-xx*xx*.004+Math.sin(time*5+i+j)*2;
          oval(c,xx,yy,7+Math.cos(j*15)*3,2+j%3,'#dbffffcc');
        }
        c.restore();
      }
      for(let j=Math.min(index+1,route.length-1);j>=index;j--){
        const g=route[j],remaining=j+1-elapsed/interval,z=1/(1+1.5*remaining),y=152+317*z;
        c.save();c.globalAlpha=clamp(2-remaining,0,1);
        for(let i=0;i<2;i++){
          const {x:u,r}=projection(g,j,i);
          const active=j===index&&(i===locked||Math.abs(target-center(g,i))<.39);
          if(j===index+1&&queued===i){
            c.save();c.globalAlpha=1;
            const from=projection(route[index],index,locked);
            c.beginPath();c.moveTo(from.x,from.y);c.quadraticCurveTo(from.x,y,u,y);
            c.lineWidth=3;c.strokeStyle='#fff6af';c.setLineDash([4,6]);c.lineDashOffset=-time*28;c.stroke();
            c.setLineDash([]);
            oval(c,u,y,1.24*r,1.24*r,null,'#fffde5',2.2);
            star(c,u,y-r*1.26,7,'#ffffa3',time);
            c.restore();c.globalAlpha=1;
          }else if(j===index+1)c.globalAlpha=clamp(2-remaining,0,1);
          if(active){
            const color=g.lanes[i]<0?'#ff926c':'#fcffb5';
            c.save();c.globalAlpha*=.77;
            for(let n=0;n<6;n++){
              const a=(n/6+time*.82)%1;
              const bx=u+(px-u)*a,by=y+(458-y)*a;
              if(by>y+r&&by<425)star(c,bx,by,3+a*4,color);
            }
            c.translate(u,y);c.rotate(time*.64);
            for(let a=0;a<4;a++){
              c.rotate(Math.PI/2);c.beginPath();c.arc(0,0,r*1.20,-.4,.4);
              c.strokeStyle=color;c.lineWidth=3;c.stroke();
            }
            c.restore();
          }
          oval(c,u,y+r*1.07,r*.8,r*.11,'#11386a45');
          hoop(c,u,y,r,g.lanes[i],time);
        }
        c.restore();
      }
      if(pass){
        const k=pass.age/.47,r=Math.min(s*.414,89)*(1+k*.92);
        c.save();c.globalAlpha=(1-k)**2;
        if(pass.clean){
          for(let j=0;j<14;j++){
            const a=j*Math.PI/7+.6*k,dx=Math.cos(a),dy=Math.sin(a);
            const u=m+pass.cx*s+dx*r,b=467+k*90+dy*r;
            path(c,[u,b,u+dx*28*k,b+dy*28*k],null,'#fff3a4',4);
            star(c,u,b,8,'#fffcb9',a);
          }
        }
        oval(c,m+pass.cx*s*(1+k*.5),469+k*178,r,r,null,pass.good?'#fff6a0':'#ff764f',8);
        c.restore();
      }
      const size=flock.size;
      drawFlock(c);
      protection(c,px,size);
      if(count)bird(c,px,469+Math.sin(time*4)*3+Math.cos(time*11)*2,size,time,tilt,true);
      fx.draw(c);
      if(flash){c.fillStyle='rgba(246,40,40,'+flash*.65+')';c.fillRect(0,0,w,650);}
      drawCounter(c,m);
      if(started&&index<route.length){
        const y=(shield||slow)?172:137;
        for(let i=0;i<3;i++){
          const u=m-26+26*i,on=boost||streak>i;
          path(c,[u-8,y+4,u,y-4,u+8,y+4],null,'#07416d',8);
          path(c,[u-8,y+4,u,y-4,u+8,y+4],null,on?'#fff383':'#66bed5',4);
        }
      }
      if(!started){
        box(c,m-115,156,230,42,21,'#063769dd','#defdff',2);
        label(c,'‹    Drag to fly    ›',m,177,22);
      }
    }
  };
}
