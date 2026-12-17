import {campaign,viewport,landscape,box,label,star,grad,oval,path,pill,glow,clamp,effects,rng} from '../core/arcade.mjs';
import {model,swatch,labels,dyes,artReady} from '../core/stylist.mjs';

export const items={en:['Stylist','Guard','Perfect']};
export const help={en:'Tap the singer or press Z to zoom. On Hair, try a dye. On Outfits or Extras, change the fabric. Match your outfit, accessory and color to the fan card, then tap the three lanes on the beat. Four stray taps cost one hit. A / S / D or 1 / 2 / 3.'};
const colors=['#f35890','#a366ed','#07beba','#fa6535','#3266ff','#dc205e'];
const shades=['Rose','Lilac','Mint','Peach','Cobalt','Ruby'];
const parts=['hair','dress','extra'],tints=['#ff518f','#5debfa','#ffd23f'];
export const stages=campaign((level,ch)=>{
  const rand=rng(127791*level),bpm=90+level+ch*3,period=60/bpm;
  const request={dress:(level*3+ch)%5,extra:(level+Math.floor(level/5)+1)%5,color:colors[(level+ch)%6]};
  const notes=[];
  let beat=3,lane=level%3;
  for(let i=0;i<10+ch*4+level%3;i++){
    notes.push({lane,time:beat*period,pitch:(lane+i+ch)%5});
    lane=(lane+1+Math.floor(rand()*2))%3;
    beat+=ch>=2&&i%4===2?.5:ch>=1&&i%4===3?1.5:1;
  }
  return {level,bpm,period,request,notes,window:.208-ch*.014,travel:1.65-ch*.105};
});
function heart(c,x,y,r,color){
  c.save();c.translate(x,y);c.scale(r,r);
  c.beginPath();c.moveTo(0,.88);c.bezierCurveTo(-2,-.38,-.62,-1.51,0,-.56);
  c.bezierCurveTo(.62,-1.51,2,-.38,0,.88);
  c.fillStyle=color;c.fill();c.lineWidth=.085;c.strokeStyle='#fff';c.stroke();
  oval(c,-.51,-.4,.22,.11,'#ffffffcd',null,1,-.6);c.restore();
}
export function createGame({level,hud,gauges,sound,toast,win,lose,playingTrack=()=>{},hasMusic=()=>false,toggleMusic=()=>{}}){
  const s=stages[level-1],{request,notes,period}=s;
  const view=viewport(),fx=effects(),bg=landscape('idol',(c,w,h)=>box(c,0,0,w,h,0,grad(c,0,h,'#592591','#ff82bc')));
  const look={hair:0,dye:null,dress:0,extra:0,color:colors[0]},tags=Object.keys(request);
  const held=new Set(),flashes=[-1,-1,-1],hit=new Set(),missed=new Set();
  let t=0,phase='style',group=1,clock=0,beat=0,guard=0,auto=0,streak=0,best=0,perfects=0,slips=0;
  let closeup=false,focus=0,subbeat=0;
  let wide,buttons,lanes,line,top,avatar,cx,last=-1,feedback='',feedbackAt=-1;
  const matches=()=>tags.reduce((n,k)=>n+Number(look[k]===request[k]),0);
  // Every four stray taps cancel one hit. A mistake alone never erases a note.
  let penalty=0;
  const credited=()=>hit.size-penalty;
  const target=()=>Math.ceil(notes.length*(.78-.09*matches()));
  function sync(){
    hud(matches()+'/3 style',credited()+'/'+target()+' hits');
    gauges(matches()/3,credited()/target());
  }
  function arrange(w,h){
    wide=w/h>=1.13;
    const W=wide?836:432,H=wide?494:690;
    view.fit(w,h,W,H);
    cx=wide?574:216;line=H-89;top=wide?83:286;
    lanes=[cx-122,cx,cx+122];
    avatar=wide?[163,4,456]:[126,6,362];
    const row=H-263;
    buttons={
      brief:tags.map((_,i)=>wide?[cx+141*(i-1),100]:[338,154+i*58]),
      tabs:parts.map((_,i)=>[cx+(i-1)*128,row]),
      pieces:labels[0].map((_,i)=>[cx+(i-2)*77,row+77]),
      paint:colors.map((_,i)=>[cx+(i-2.5)*61,row+161]),
      music:wide?[574,169]:[338,359],go:[cx,H-42],zoom:wide?[39,55]:[36,49]
    };
  }
  // A hair tint stays on while trying styles. It never changes the fan brief.
  const hairTone=()=>look.dye??look.hair;
  const applyPaint=i=>group===0?change('dye',i):change('color',colors[i]);
  function section(next){
    group=next;
    closeup=group!==1;
  }
  function magnify(){closeup=!closeup;sound('tap');}
  function change(k,val){
    if(look[k]===val)return;
    look[k]=val;last=t;sync();sound('note',(colors.indexOf(look.color)+look.dress+look.extra)%5);
    const head=k==='hair'||k==='dye'||k==='extra';
    const y=avatar[1]+avatar[2]*(head?(closeup?.34:.19):.52);
    fx.emit(avatar[0]+(head&&closeup?avatar[2]*.17:0),y,k==='dye'?dyes[val][2]:look.color,14);
  }
  function play(){
    phase='show';closeup=false;focus=0;playingTrack(true);fx.clear();beat=0;
    sound('tap');sync();
  }
  function score(i,quality){
    hit.add(i);streak++;best=Math.max(streak,best);if(quality==='Perfect')perfects++;
    const note=notes[i];sound('note',note.pitch);flashes[note.lane]=t;
    fx.emit(lanes[note.lane],line,tints[note.lane],16);
    feedback=quality==='Good'?(clock<note.time?'Good · Early':'Good · Late'):quality;feedbackAt=t;sync();
  }
  function tap(lane){
    if(phase!=='show'||lane<0||lane>2||t-flashes[lane]<.082)return;
    const i=notes.findIndex((n,j)=>!hit.has(j)&&!missed.has(j)&&n.lane===lane&&Math.abs(clock-n.time)<=s.window);
    flashes[lane]=t;
    if(i>=0){
      const onBeat=auto>0||Math.abs(notes[i].time-clock)<s.window*.48;
      if(auto)auto--;
      score(i,onBeat?'Perfect':'Good');
    }else if(clock<notes.at(-1).time&&clock>notes[0].time-s.window*2){
      streak=0;slips++;
      if(slips%4===0&&credited()>0){penalty++;feedback='Off beat · −1 hit';}
      else feedback=slips%4?'Off beat '+slips%4+'/4':'Off beat';
      feedbackAt=t;sound('oops');sync();
    }else sound('tap');
  }
  function update(dt){
    t+=dt;fx.tick(dt);
    if(phase!=='show'){
      focus=clamp(focus+(closeup?1:-1)*dt*4.1,0,1);return;
    }
    clock+=dt;
    const portraitCue=streak>=4&&(clock/period)%8>6.1;
    focus=clamp(focus+(portraitCue?1:-1)*dt*3.8,0,1);
    while(clock>=beat*period)sound('beat',beat++);
    while(clock>=subbeat*period/2)sound('accompany',{tick:subbeat++,chapter:Math.floor((level-1)/10),level,period});
    for(const [i,n] of notes.entries()){
      if(hit.has(i)||missed.has(i))continue;
      if(clock>=n.time&&auto){auto--;score(i,'Perfect');}
      else if(clock>n.time+s.window){
        if(guard){guard--;score(i,'Saved');}
        else {missed.add(i);streak=0;feedback='Miss';feedbackAt=t;sound('oops');}
      }
    }
    if(clock>notes.at(-1).time+.8){
      phase='done';playingTrack(false);
      if(credited()<target())return lose('Hit '+target()+' hearts to finish the show.');
      const stars=credited()>=notes.length*.85&&matches()===3&&slips<=notes.length*.25?3:credited()>=notes.length*.7?2:1;
      win(Math.max(50,credited()*90+perfects*40+best*20+matches()*180-slips*30),stars);
    }
  }
  function use(i){
    if(phase==='done')return false;
    if(i===0){
      const k=tags.find(k=>look[k]!==request[k]);
      if(!k||phase!=='style'){toast(k?'Use this before the show':'The look is complete');return false;}
      section(k==='extra'?2:1);change(k,request[k]);return true;
    }
    const remaining=notes.length-hit.size-missed.size;
    if(i===1&&!guard&&remaining-auto>=2){guard=2;sound('power');toast('Two misses protected');return true;}
    if(i===2&&!auto&&remaining-guard>=3){auto=3;sound('twinkle');toast('Three automatic perfects');return true;}
    toast((i===1?guard:auto)?'Already active':'Not enough notes left');return false;
  }
  function pointer(type,u,v){
    if(type!=='down'||phase==='done')return;
    const [x,y]=view.input(u,v);
    if(phase==='show'){
      if(y>=top)tap(lanes.findIndex(a=>Math.abs(x-a)<=61));return;
    }
    const near=([a,b],w,h)=>Math.abs(x-a)<=w&&Math.abs(y-b)<=h;
    const find=(k,w,h)=>buttons[k].findIndex(b=>near(b,w,h));
    if(near(buttons.go,153,32))return play();
    if(near(buttons.music,77,21))return toggleMusic();
    if(near(buttons.zoom,27,27)||near([avatar[0],avatar[1]+avatar[2]*.5],avatar[2]*.285,avatar[2]*.46))return magnify();
    const tab=find('tabs',63,26),item=find('pieces',38,52),paint=find('paint',29,26),tag=find('brief',68,26);
    if(tab>=0){section(tab);sound('tap');}
    else if(item>=0)change(parts[group],item);
    else if(paint>=0)applyPaint(paint);
    else if(tag>=0){section(tag===1?2:1);sound('tap');toast(['Choose the matching outfit','Choose the matching accessory','Tap the matching color'][tag]);}
  }
  function key(k,on){
    k=k.toLowerCase();
    if(!on){held.delete(k);return;}
    if(held.has(k))return;
    held.add(k);
    if(phase==='style'){
      if(k===' '||k==='enter')play();
      else if(k==='arrowright'||k==='arrowleft'){section((group+(k==='arrowright'?1:2))%3);sound('tap');}
      else if(k==='z')magnify();
      else if(k==='m')toggleMusic();
      else if(/^[1-5]$/.test(k))change(parts[group],+k-1);
      else if(k==='c')applyPaint(((group===0?hairTone():colors.indexOf(look.color))+1)%6);
    }else if(phase==='show')tap('asd123'.indexOf(k)%3);
  }
  function singer(c,x,y,h,show){
    // Cut to the performer for a phrase after a successful run. Keep every
    // note lane stationary and the camera independent of input timing.
    const k=focus*focus*(3-2*focus),pulse=show?.5+.5*Math.cos(2*Math.PI*clock/period):0;
    if(show){
      c.save();c.globalCompositeOperation='lighter';
      for(const side of [-1,1]){
        const src=x+side*h*.41,m=x+side*h*.18*Math.cos(clock/period*1.57);
        const beam=grad(c,-20,h+20,side===1?'#7edaff55':'#ffb3d752','#d694ff18','#ff75be00');
        path(c,[src-8,-20,src+8,-20,m+h*.18,y+h,m-h*.18,y+h],beam);
      }
      if(t-feedbackAt<.36&&streak>0){
        c.globalAlpha=1-(t-feedbackAt)/.36;
        for(let i=0;i<6;i++){
          const a=i*Math.PI/3+clock*.7,r=h*(.19+(t-feedbackAt)*.41);
          star(c,x+r*Math.cos(a),y+.43*h+r*Math.sin(a),4+3*pulse,'#fff3bc',a);
        }
      }
      c.restore();
    }
    const light=h*(.59+.06*pulse);
    oval(c,x,y+h*.39,light,light,glow(c,x,y+h*.39,light,'#ffd7f963','#ee84f21e','#ff90da00'));
    c.save();c.globalAlpha=1-k;
    const floor=y+.993*h;
    oval(c,x,floor,h*.293,h*.046,'#350e60ab','#f1baff',1.4);
    oval(c,x,floor,h*.271,h*.039,grad(c,floor-h*.04,h*.08,'#efd3ff74','#42167a55','#fc99fc84'),'#fbf2ff88',.9);
    oval(c,x,floor,h*.16,h*.019,'#200e415c');
    const lights=show?7:3;
    for(let i=0;i<lights;i++){
      const a=t*(show?1.1:.4)+i*6.28/lights;
      star(c,x+h*.287*Math.cos(a),floor+h*.045*Math.sin(a),3+4*pulse,'#fff1c9');
    }
    c.restore();
    const rx=.318*h,ry=.428*h,cy=y+.495*h;
    if(k>0){
      c.save();c.globalAlpha=k;
      oval(c,x,cy,rx+5,ry+5,'#1d0a47b3','#f8c8ff',1.4);
      oval(c,x,cy,rx,ry,grad(c,cy-ry,2*ry,'#392055','#bd78bb','#ffc8d8','#934baa'),'#fff6ec',2);
      for(let i=0;i<12;i++){
        const a=i*2.4+t*.19;star(c,x+rx*.84*Math.cos(a),cy+ry*.84*Math.sin(a),3+2*Math.sin(t*1.4+i),'#fff8df');
      }
      c.restore();
    }
    const flare=clamp(1-(t-last)*2.8,0,1);
    if(flare)oval(c,x,y+h*.48,h*.53,h*.53,glow(c,x,y+h*.48,h*.53,'#fffced','#fff4fd00'));
    c.save();
    if(k>0){
      c.beginPath();c.ellipse(x,cy,rx+h*.17*(1-k),ry+h*.18*(1-k),0,0,Math.PI*2);c.clip();
    }
    model(c,x,y+h*.06*k,h*(1+1.88*k),look,show?clock/period*.5:t,show);
    c.restore();
    if(k>0){
      c.save();c.globalAlpha=k;
      oval(c,x,cy,rx,ry,null,'#fff7e7',2);
      star(c,x+rx*.735,cy+ry*.675,8+2*Math.sin(3*t),'#fff9d0');
      c.restore();
    }
    if(!show){
      const [u,v]=buttons.zoom;
      oval(c,u,v,19,19,'#231443c9','#fad6ff',1.5);
      oval(c,u-2,v-2,8,8,null,'#fcf5ff',2.5);
      path(c,[u+4,v+4,u+10,v+10],null,'#fff',3);
      path(c,[u-6,v-2,u+2,v-2],null,'#fff',1.8);
      if(!closeup)path(c,[u-2,v-6,u-2,v+2],null,'#fff',1.8);
    }
  }
  function wardrobe(c){
    singer(c,...avatar,false);
    const {H}=view,row=H-263;
    box(c,wide?348:254,wide?17:69,wide?452:168,wide?130:257,26,'#33135ccf','#ffdcfc',2);
    label(c,'Fan requests',wide?cx:338,wide?48:102,25,'#fff7bd');
    for(const [i,[x,y]] of buttons.brief.entries()){
      const done=look[tags[i]]===request[tags[i]],name=[labels[1][request.dress],labels[2][request.extra],shades[colors.indexOf(request.color)]][i];
      box(c,x-66,y-23,132,46,23,done?'#04726a':'#fff4fc',done?'#94fff3':'#f2bffa',2);
      if(i<2)swatch(c,x-42,y,34,i+1,request[tags[i]],request.color,look.dye,look.hair);
      else oval(c,x-42,y,14,14,request.color,'#fff',2);
      label(c,name,x+8,y,18,done?'#fffce9':'#5c266d');
      if(done)path(c,[x+42,y,x+48,y+6,x+58,y-8],null,'#bcffe4',4);
    }
    if(!wide)label(c,'Match all three!',337,307,16,'#fff1b7');
    const [mx,my]=buttons.music,live=hasMusic();
    box(c,mx-73,my-16,146,32,16,live?'#086250':'#351954ee',live?'#7dffdf':'#ecb3ff',1.6);
    for(let j=0;j<5;j++){
      const h=live?9+6*Math.sin(t*9+j*2):3+j%2*5;
      box(c,mx-60+j*4.6,my-h*.5,3,h,1,live?'#9bffe8':'#ffc7e7');
    }
    label(c,live?'Music on':'Music off',mx+14,my,17,'#fff');
    box(c,cx-205,row-34,410,291,27,'#4113606b');
    box(c,cx-205,row-40,410,291,27,grad(c,row-40,291,'#fff9ff','#f9deff','#e5ccff'),'#fff',3);
    for(const [i,[x,y]] of buttons.tabs.entries()){
      const active=group===i;
      if(active)box(c,x-61,y-23,122,46,22,grad(c,y-23,46,'#f260b6','#be22ac'));
      label(c,['Hair & dye','Outfits','Extras'][i],x,y,22,active?'white':'#622879');
    }
    for(const [i,[x,y]] of buttons.pieces.entries()){
      const active=look[parts[group]]===i;
      box(c,x-34,y-40,68,100,13,active?'#fff6d4':'#fffaff',active?'#fb8625':'#d8bcee',active?3:1.5);
      swatch(c,x,y-3,60,group,i,look.color,look.dye,look.hair);
      label(c,labels[group][i],x,y+42,16,active?'#994204':'#562967');
      if(active)star(c,x+28,y-32,13,'#ffbe14');
    }
    for(const [i,[x,y]] of buttons.paint.entries()){
      const selected=group===0?i===hairTone():look.color===colors[i];
      const fill=group===0?grad(c,y-22,44,dyes[i][3],dyes[i][2],dyes[i][0]):colors[i];
      oval(c,x,y,22,22,fill,selected?'#462053':'white',3);
      oval(c,x-6,y-8,9,5,'#fff6',null,1,-.5);
      if(selected)path(c,[x-10,y,x-2,y+8,x+10,y-8],null,'white',4);
    }
    const [x,y]=buttons.go;
    pill(c,x,y,309,56,'Start show    '+target()+' hits',24,'#ffed69','#ff9b19','#763300');
    star(c,x+130,y-13,10+Math.sin(t*5)*3);
  }
  function show(c){
    const {H}=view;
    singer(c,...(wide?[163,19,432]:[216,7,240]),true);
    box(c,cx-193,top-14,386,H-top+6,22,'#180d41d9','#ffd3ff',2);
    label(c,'Hit '+target()+' hearts',wide?cx:78,wide?43:51,wide?28:21,'#fff7c6','#451166');
    label(c,streak+' combo',wide?179:357,wide?475:51,wide?25:21,'#fff','#451166');
    if(guard||auto)label(c,'Guard '+guard+'   Auto '+auto,wide?169:216,wide?15:254,17,'#a3fffd','#471663');
    const pulse=1-(clock%period)/period;
    for(const [i,x] of lanes.entries()){
      const on=t-flashes[i]<.14,col=tints[i];
      box(c,x-58,top,116,H-top-22,16,grad(c,top,line-top,col+'05',col+(on?'cc':'47')));
      // Cross-bars show the spacing of the beats, including rests.
      for(let j=0;j<6;j++){
        const left=(Math.ceil(clock/period)+j)*period-clock;
        if(left>s.travel)break;
        const y=line-left/s.travel*(line-top-22);
        path(c,[x-51,y,x+51,y],null,col+'44',1.8);
      }
      path(c,[x-60,line,x+60,line],null,col,6);
      oval(c,x,line,42+pulse*3,42+pulse*3,col+'23','#fff9fd',3);
      label(c,'ASD'[i],x,line,30,'#fff9ffba');
      label(c,'TAP',x,line+57,17,col);
    }
    for(const [i,n] of notes.entries()){
      if(hit.has(i)||missed.has(i)||n.time-clock>s.travel)continue;
      const y=line-(n.time-clock)/s.travel*(line-top-22);
      const u=lanes[n.lane],color=tints[n.lane];
      const q=clamp(1-Math.abs(n.time-clock)/s.window,0,1);
      if(q)oval(c,u,line,44+6*q,44+6*q,glow(c,u,line,52,color+'55',color+'00'),'#fffdd8',2+3*q);
      heart(c,u,y,30+3*q,color);
    }
    if(clock<notes[0].time-.35){
      label(c,'Tap on the line',cx,top+19,23,'#fff','#621988');
      for(let i=0;i<3;i++)oval(c,cx+20*(i-1),top+43,5,5,clock>=period*i?'#ffe582':'#ffffff52');
    }else if(t-feedbackAt<.45){
      label(c,feedback,cx,top+29-14*(t-feedbackAt),27+4*Math.max(0,1-8*(t-feedbackAt)),feedback==='Perfect'?'#fff7bb':'#fff','#561178');
    }
  }
  function draw(c){
    bg(c,view.w,view.h);view.apply(c);c.lineJoin='round';c.lineCap='round';
    for(let i=0;i<20;i++)star(c,(i*174.05)%view.W,view.H-((t*18+53*i)%view.H),4+3*Math.sin(i+3*t),'#fffad7ca');
    if(phase==='style')wardrobe(c);else show(c);
    fx.draw(c);
  }
  arrange(390,620);sync();
  return {resize:arrange,screenPoint:(x,y)=>view.screen(x,y),multiTouch:true,pointer,key,update,draw,use,
    boostState:()=>[matches()===3||phase!=='style',guard>0,auto>0],
    state:()=>({phase,artReady,closeup,music:hasMusic(),subbeat,look:{...look},group,request,colors,buttons,notes,clock,hits:hit.size,credited:credited(),penalty,feedback,misses:missed.size,slips,perfects,streak,guard,auto,target:target(),matches:matches(),line,lanes,
      report:[matches()+'/3 style · '+credited()+'/'+notes.length+' hits','Best combo '+best+' · '+perfects+' perfect']})
  };
}
