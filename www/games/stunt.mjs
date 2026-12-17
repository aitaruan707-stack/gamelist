import {campaign,rng,viewport,box,grad,glow,label,oval,star,path,pill,effects,landscape,clamp,tau} from '../core/arcade.mjs';
export const items={en:['Turbo','Shield','Magnet']};

export const stages=campaign((level,ch)=>{
  const random=rng(level*757+47),speed=42+level*.25;
  const rows=Array.from({length:14+3*ch},(_,i)=>{
    const ramp=i%4===1,preferred=i===0?0:Math.floor(random()*3)-1;
    const other=[-1,0,1].filter(n=>n!==preferred);
    if(random()<.5)other.reverse();
    return {z:87+i*(82-level*.35),preferred,ramp,
      blocked:other.slice(0,i>1&&!ramp&&random()<.21+ch*.13?2:1)};
  });
  return {speed,rows,length:Math.round(rows.at(-1).z+110),rival:speed*(.912+.00184*level+(level%10===0?.026:0))};
});

// Convex panels, wheels and glass projected from the same rotating chassis.
// A spin changes the real orientation of the roof, underbody and side panels.
function coupe(c,cx,cy,k,steer,roll,rival=false){
  const paint=rival?'#3895fc':'#ff791d',light=rival?'#a8ecff':'#ffca56',dark=rival?'#193eae':'#bb310e';
  const stripe=rival?'#263458':'#fff8e7';
  c.save();c.translate(cx,cy);c.scale(k,k);
  const sn=Math.sin(roll),cs=Math.cos(roll),turn=Math.sin(steer),face=Math.cos(steer);
  const surfaces=[];
  function project(x,y,z){
    const a=cs*x-sn*y,b=cs*y+sn*x;
    const side=a*face+turn*z,deep=face*z-turn*a;
    const d=1/(1+deep*.00165);
    return [side*d,(b*.91-deep*.41)*d,deep*.91+b*.41];
  }
  function panel(col,...points){
    const pp=points.map(p=>project(...p));
    surfaces.push({col,depth:pp.reduce((n,p)=>n+p[2],0)/pp.length,p:pp.flatMap(([x,y])=>[x,y])});
  }
  const glassSky=grad(c,-32,52,'#302457','#684887','#f49478','#285884','#132b52');
  const lacquer=grad(c,-12,50,light,paint,dark);
  const sections=[[-54,9,35],[-43,1,38],[-25,-2,36],[-9,-17,28],[15,-17,26],[33,-1,35],[51,1,34],[58,8,30]];
  for(let i=1;i<sections.length;i++){
    const [a,h,w]=sections[i-1],[b,t,u]=sections[i];
    const wind=i===3||i===5;
    const color=wind?glassSky:i===1?dark:i===2?lacquer:light;
    panel(color,[-w,h,a],[w,h,a],[u,t,b],[-u,t,b]);
    if(!wind)for(const d of [-1,1]){
      panel(stripe,[d*2,h-1,a],[d*9,h-1,a],[d*9,t-1,b],[d*2,t-1,b]);
    }
    for(const d of [-1,1]){
      panel(wind?'#177596':paint,[d*w,h,a],[d*37,11,a],[d*37,11,b],[d*u,t,b]);
      panel(dark,[d*37,11,a],[d*35,19,a],[d*35,19,b],[d*37,11,b]);
    }
  }
  // The rear window, reflectors and vents share the chassis transform.
  for(const [a,b] of [[.21,.255],[.48,.53],[.76,.8]]){
    const corner=(u,d)=>[d*(35-8*u),-2-15*u,-25+16*u];
    panel('#fff0c855',corner(a,-1),corner(a,1),corner(b,1),corner(b,-1));
  }
  for(const d of [-1,1]){
    panel('#172841',[d*17,1,-39],[d*32,1,-39],[d*30,-1,-30],[d*18,-1,-30]);
    for(const z of [-37,-34,-31]){
      panel('#7189a3',[d*18,0,z],[d*30,0,z],[d*30,0,z+.8],[d*18,0,z+.8]);
    }
    panel('#ffefe2',[d*32,1,-44],[d*36,1,-44],[d*34,-1,-26],[d*31,-1,-26]);
    panel('#939faa',[d*19,17,-56],[d*29,17,-56],[d*28,21,-56],[d*20,21,-56]);
    panel('#111729',[d*20,18,-57],[d*28,18,-57],[d*27,20,-57],[d*21,20,-57]);
  }
  panel('#112431',[-35,19,-54],[35,19,-54],[35,19,58],[-35,19,58]);
  panel('#121d2e',[-35,8,-54],[35,8,-54],[35,22,-54],[-35,22,-54]);
  panel(dark,[-31,8,58],[31,8,58],[31,19,58],[-31,19,58]);
  for(const d of [-1,1]){
    for(const z of [-39,33]){
      panel('#111827',[d*27,5,z-10],[d*38,5,z-10],[d*38,22,z-10],[d*27,22,z-10]);
      panel('#2c3142',[d*38,5,z-10],[d*38,5,z+10],[d*38,22,z+10],[d*38,22,z-10]);
    }
    panel('#fe3648',[d*7,9,-55],[d*33,7,-55],[d*31,14,-55],[d*13,15,-55]);
    panel('#ffddd1',[d*10,10,-56],[d*32,8,-56],[d*31,10,-56],[d*12,12,-56]);
    panel('#212837',[d*20,-6,-49],[d*24,-6,-49],[d*24,2,-49],[d*20,2,-49]);
    panel('#23344c',[d*31,-5,12],[d*43,-7,12],[d*41,-2,12],[d*31,-1,12]);
  }
  panel('#1e2332',[-39,-8,-50],[39,-8,-50],[38,-7,-42],[-38,-7,-42]);
  panel('#60768c',[-39,-9,-50],[39,-9,-50],[39,-7,-50],[-39,-7,-50]);
  panel('#ffd46c',[-8,15,-55],[8,15,-55],[8,20,-55],[-8,20,-55]);
  surfaces.sort((a,b)=>b.depth-a.depth);
  for(const f of surfaces)path(c,f.p,f.col,f.col,.65);
  for(const d of [-1,1]){
    const [x,y]=project(d*24,11,-55);
    oval(c,x,y,13,8,glow(c,x,y,12,'#ff88737f','#ee283500'));
  }
  c.restore();
}
function barricade(c,x,y,k){
  c.save();c.translate(x,y);c.scale(k,k);
  oval(c,0,2,42,8,'#13153583');
  for(const d of [-25,25]){
    box(c,d-5,-41,10,44,2,'#39405a');
    box(c,d-10,-3,20,6,2,'#1a1b28');
    oval(c,d,-41,5,5,'#ffe178','#cd4f12',2);
  }
  box(c,-38,-37,76,27,4,'#df351e','#51172d',2);
  for(let j=-36;j<33;j+=18)path(c,[j,-12,j+8,-35,j+17,-35,j+9,-12],'#fff6e9');
  box(c,-37,-37,74,2,1,'#ffce7f');c.restore();
}
function gem(c,x,y,k,t){
  c.save();c.translate(x,y);c.scale(k,k);
  oval(c,0,0,26,26,glow(c,0,0,26,'#ffd63e99','#ffd63e00'));
  c.scale(.55+.45*Math.abs(Math.cos(t*4)),1);
  path(c,[0,-21,16,-1,0,20,-16,-1],'#ffb922','#fff297',2);
  path(c,[0,-17,-12,0,0,3],'#fffbd8');path(c,[0,3,12,0,0,17],'#ff7631');
  star(c,2,-6,7);c.restore();
}
export function createGame({level,hud,gauges,sound,toast,win,lose}){
  const cfg=stages[level-1],v=viewport(),fx=effects();
  const back=landscape('stunt',(c,w,h)=>{c.fillStyle=grad(c,0,h,'#331974','#f86f9c','#ffdd9d','#804391','#121b45');c.fillRect(0,0,w,h);});
  let running=false,done=false,time=0,elapsed=0,z=0,speed=0,health=3,lane=0,x=0,dx=0;
  let rivalZ=13,rivalX=1,step=0,aiStep=0,gems=0,flips=0,charge=.6,nitro=0,turbo=0,magnet=0,shield=false;
  let jump=0,air=0,flipStart=-1,side=1,bump=0,flash=0,rev=0,bank=0,land=0,lastMessage='',messageTime=0;
  let slip=0,drafting=false,draftCharge=0,passCount=0,rivalBank=0,rivalFlight=0,closePass=0;
  let buffered=0,bufferSide=1,rivalSlow=0,rivalHits=0;
  let steeringId=null;
  const skids=[];
  const rollsText=()=>flips+(flips===1?' roll':' rolls');
  const gemsText=()=>gems+(gems===1?' gem':' gems');
  const keys=new Set(),mid=()=>v.W/2,span=()=>Math.min(v.W*.289,193);
  const altitude=()=>jump?Math.sin(Math.PI*air/jump):0;
  const target=()=>[v.W-78,583];
  function project(d,a=0){
    const horizon=209+altitude()*11;
    const curve=Math.sin(z/133+level)*Math.min(.16*v.W,128),s=span();
    const k=22/(22+Math.max(d,-13)),x0=mid()+(curve-.22*x*s)*(1-k)**2;
    return [x0+(a-x*.28)*s*k,horizon+(480-horizon)*k,k*s/123];
  }
  function gemTarget(row){
    const d=row.z-z,[u,y,k]=project(d,row.preferred);
    return [u,y-k*(row.ramp?59:38)+Math.sin(time*4+d)*3*k];
  }
  function pickLane(u,y){
    if(y<423){
      // A distant lane appears closer to the vanishing point. Use the
      // visible jewel/launch pad under the finger before mapping road space.
      for(const row of cfg.rows.slice(step,step+3)){
        const d=row.z-z;if(d>208)break;
        const [a,b]=gemTarget(row),[x0,y0,k]=project(d,row.preferred);
        if(Math.hypot(u-a,y-b)<Math.max(14,k*27)||row.ramp&&Math.abs(u-x0)<k*53&&y>b&&y<y0+10)return row.preferred;
      }
      const horizon=209+altitude()*11;
      if(y>horizon+32){
        const d=22*((480-horizon)/(y-horizon)-1);
        const [a,b,k]=project(d);
        return clamp(Math.round((u-a)/(k*123)),-1,1);
      }
    }
    return clamp(Math.round((u-mid())/span()),-1,1);
  }
  const sync=()=>{
    hud(Math.min(Math.trunc(z/10)*10,cfg.length)+' m',health+' HP');
    gauges(z/cfg.length,health/3);
  };
  sync();
  function say(s){lastMessage=s;messageTime=1.22;}
  function start(){
    if(running||done)return;
    running=true;sound('rev',.15);
  }
  function boost(){
    if(nitro||turbo){toast('Already at full boost');return;}
    if(charge<.5){toast('Collect more road gems');return;}
    start();nitro=2.2;charge-=.5;sound('dash');say('Nitro!');
  }
  // An input just before the lip belongs to this ramp only. Preserve the
  // steering lane for a tap on the moving chassis, even over lane dividers.
  const approach=()=>{
    const row=cfg.rows[step];
    return !jump&&row?.ramp&&speed>0&&row.z-z<=speed*.22&&Math.abs(x-row.preferred)<.58;
  };
  function flip(d){
    if(approach()){buffered=.25;bufferSide=d;return;}
    if(!jump||flipStart>=0||jump-air<.38)return;
    flipStart=air;side=d;sound('flap');say('Barrel roll!');
  }
  function chassis(){return [mid()+x*.72*span(),447-altitude()*132+bump];}
  function use(i){
    if(done||![0,1,2].includes(i))return false;
    if(i===0){
      if(turbo||nitro){toast('Boost is running');return false;}
      turbo=5;sound('dash');say('Turbo · 5s');
    }else if(i===1){
      if(shield){toast('Shield already active');return false;}
      if(step>=cfg.rows.length){toast('All barriers passed');return false;}
      shield=true;sound('power');say('Shield ready');
    }else{
      if(magnet||step>=cfg.rows.length){toast(magnet?'Magnet already active':'No more gems on this run');return false;}
      magnet=9;sound('scan');say('Magnet · 9s');
    }
    return true;
  }
  function cross(row){
    if(!jump&&row.blocked.some(n=>Math.abs(x-n)<.59)){
      fx.emit(mid()+x*.72*span(),453,shield?'#81faff':'#ffae53',25);
      if(shield){shield=false;sound('shieldBlock');say('Shield saved you');}
      else{
        health--;speed*=.46;flash=.36;sound('hit');say('Barrier · −1 HP');
        if(!health){done=true;sync();lose('The car ran out of armor. Aim for gold gems and yellow ramps.');return;}
      }
    }else if(Math.abs(x-row.preferred)<.55||magnet){
      gems++;charge=Math.min(1,charge+.18);
      fx.emit(mid()+x*.72*span()+(x>0?-54:54),371-altitude()*132,'#ffe463',9,'+1');sound('coin');
    }
    if(!jump&&row.ramp&&Math.abs(x-row.preferred)<.58){
      jump=1.31+.13*speed/cfg.speed;air=0;flipStart=-1;sound('dash');say('Tap to roll!');
      if(buffered)flip(bufferSide);
    }
    sync();
  }
  function update(dt){
    time+=dt;fx.tick(dt);if(!running||done)return;
    elapsed+=dt;buffered=Math.max(0,buffered-dt);
    const full=turbo||nitro;
    // A clean tow restores charge. Pull alongside to spend it on the pass.
    const gap=rivalZ-z;
    drafting=gap>4&&gap<34&&Math.abs(x-rivalX)<.51&&!jump&&!rivalFlight&&speed>22&&!full;
    const prior=slip;
    slip=clamp(slip+dt*(drafting?1.45:-2.2),0,1);
    if(drafting){
      const gain=Math.min(1-charge,slip*dt*.22);
      charge+=gain;draftCharge+=gain;
      if(prior<1&&slip===1){say('Slipstream · charging');sound('twinkle');}
    }
    const desired=cfg.speed*(turbo?1.55:nitro?1.36:1+.105*slip);
    speed+=clamp(desired-speed,-dt*30,dt*48);
    z+=speed*dt;
    if((rev-=dt)<=0){rev=.39;sound('rev',speed/90);}
    const control=jump?13:19;
    dx+=((lane-x)*control*control-2*control*dx)*dt;
    x+=dx*dt;bank+=(clamp(dx*.06,-.43,.43)-bank)*dt*12;
    if(!jump&&(Math.abs(dx)>1.3||land>.16||flash>.1))skids.push({x,z,age:0});
    for(const mark of skids)mark.age+=dt;
    while(skids.length&&z-skids[0].z>11)skids.shift();
    if(jump){
      air+=dt;
      if(air>=jump){
        jump=0;air=0;land=.32;sound('land',flipStart>=0?3:1);
        if(flipStart>=0){flips++;charge=Math.min(1,charge+.25);say('Barrel roll · +350');}
        fx.emit(mid()+x*.72*span(),516,'#fff5b1',14);
      }
    }
    if(step<cfg.rows.length&&z>=cfg.rows[step].z){cross(cfg.rows[step++]);buffered=0;}
    if(done)return;
    // Evaluate all open lanes ahead. Leave a passing lane when side by side.
    const next=cfg.rows[aiStep];
    rivalFlight=Math.max(0,rivalFlight-dt);
    rivalSlow=Math.max(0,rivalSlow-dt);
    const near=next&&next.z-rivalZ<58;
    let best=-Infinity,chosen=Math.round(rivalX);
    for(const n of [-1,0,1]){
      const laneRisk=Math.abs(gap)<9&&Math.abs(n-x)<.61?4:0;
      const target=near&&(next.ramp||aiStep%3===2)&&n===next.preferred;
      const reward=(target?2.1:0)-Math.abs(rivalX-n)*.53-laneRisk-(near&&next.blocked.includes(n)?8:0);
      if(reward>best){best=reward;chosen=n;}
    }
    const shift=clamp(chosen-rivalX,-dt*3.65,dt*3.65);
    rivalX+=shift;rivalBank+=(clamp(shift/dt*.082,-.35,.35)-rivalBank)*dt*9;
    rivalZ+=cfg.rival*clamp(elapsed*1.4,.28,1)*dt*(1+.035*Math.sin(elapsed*1.5+level))*(1-rivalSlow*.54);
    if(next&&rivalZ>=next.z){
      aiStep++;
      if(!rivalFlight&&next.blocked.some(n=>Math.abs(rivalX-n)<.59)){
        rivalSlow=1;rivalHits++;
        if(gap>0&&gap<130){
          const [u,b]=project(gap,rivalX);fx.emit(u,b,'#ffba56',10);
        }
      }else if(!rivalFlight&&next.ramp&&Math.abs(rivalX-next.preferred)<.58)rivalFlight=1.33;
    }
    closePass=Math.max(0,closePass-dt);
    if(gap>0&&z>=rivalZ){
      passCount++;closePass=.84;sound('dash');
      if(!jump)say('Overtake!');
    }
    turbo=Math.max(0,turbo-dt);nitro=Math.max(0,nitro-dt);magnet=Math.max(0,magnet-dt);
    flash=Math.max(0,flash-dt);land=Math.max(0,land-dt);messageTime=Math.max(0,messageTime-dt);
    bump=(full?1.3:.46)*Math.sin(z*1.8)+Math.sin(land*19)*land*19;
    sync();
    if(z>=cfg.length){
      done=true;z=cfg.length;
      const ahead=rivalZ<cfg.length;
      win(cfg.length+gems*70+flips*350+health*90+(ahead?500:0),ahead&&flips?3:ahead||flips?2:1);
    }
  }
  function draw(c){
    const m=mid(),w=v.W,s=span(),amp=altitude(),full=nitro||turbo;
    const at=project;
    const spin=flipStart>=0&&jump?clamp((air-flipStart)/(jump-flipStart),0,1):0;
    back(c,v.w,v.h,.39);v.apply(c);
    c.save();c.translate(flash*Math.sin(time*162)*12,bump);
    c.lineJoin='round';
    // Road quads are painted from the horizon toward the camera, in world order.
    const first=Math.floor(z/7);
    for(let i=first+37;i>=first-2;i--){
      const d=7*i-z;
      if(d< -16)continue;
      const [a,y,k]=at(d),[b,r,l]=at(d+7),u=k*187,t=l*187;
      function strip(x1,x2,col){path(c,[a+u*x1,y+1,a+u*x2,y+1,b+t*x2,r,b+t*x1,r],col);}
      strip(-1.1,1.1,i%2?'#33415c':'#324058');
      strip(-1,1,i%2?'#414b65':'#3f4962');
      for(const side of [-1,1]){
        strip(side*.97,side*1.06,i%2?'#f63e67':'#ffeeba');
        strip(side*.91,side*.923,'#fcf1ae');
        if(i%2)strip(side*.316,side*.338,'#fff8d7');
        for(const n of [0,.645,-.645])strip(n+.113*side,n+.161*side,'#30375450');
        path(c,[a+u*side*1.1,y,a+u*side*1.1,y-16*k,b+t*side*1.1,r-16*l,b+t*side*1.1,r],'#242344');
        path(c,[a+u*side*1.1,y-16*k,b+t*side*1.1,r-16*l],null,i%2?'#83f7ff':'#379ff2',3*k);
        if(i%8===2&&d>-2){
          const px=a+side*u*1.13;
          box(c,px-2*k,y-118*k,4*k,116*k,0,'#212a45');
          const wave=5*Math.cos(time*7+i+side);
          path(c,[px,y-118*k,px+side*39*k,y-(116+wave)*k,px+side*33*k,y-(96+wave)*k,px+side*39*k,y-(76+wave)*k,px,y-78*k],side===1?'#ed3f78':'#168dea');
          path(c,[px+side*7*k,y-110*k,px+side*21*k,y-99*k,px+side*7*k,y-88*k],null,'#fffccc',5*k);
        }
        if(i%4===0&&d>0){
          const px=a+side*u*1.11;
          box(c,px-2*k,y-85*k,4*k,73*k,0,'#323353');
          path(c,[px,y-84*k,px-side*20*k,y-94*k,px-side*31*k,y-94*k],null,'#fff5bf',4*k);
        }
      }
    }
    for(let j=1;j<skids.length;j++){
      const mark=skids[j],last=skids[j-1];
      if(last.age-mark.age>.04)continue;
      const [a,b,t]=at(last.z-z,last.x),[u,y,k]=at(mark.z-z,mark.x);
      for(const q of [-1,1]){
        path(c,[a+q*t*31,b,u+q*k*31,y],null,'#14152865',8*k);
      }
    }
    if(rivalZ>z+2&&rivalZ-z<41&&!rivalFlight){
      c.save();c.globalAlpha=.35+slip*.57;
      for(let i=0;i<7;i++){
        const d=(rivalZ-z-1)*((i/7+time*.62)%1);
        const [u,y,k]=at(d,rivalX);
        for(const q of [-1,1]){
          const a=u+q*45*k;
          path(c,[a-7*k,y+8*k,a,y,a+7*k,y+8*k],null,drafting?'#cefff3':'#5aefff',2.8*k);
        }
      }
      c.restore();
    }
    if(cfg.length-z<240){
      for(let j=0;j<2;j++)for(let i=0;i<12;i++){
        const d=cfg.length-z+2.8*j,a=-1.47+i*.245;
        path(c,[...at(d,a).slice(0,2),...at(d,a+.25).slice(0,2),...at(d+3,a+.25).slice(0,2),...at(d+3,a).slice(0,2)],(i+j)%2?'#feffdc':'#181633');
      }
    }
    const objects=cfg.rows.slice(step).filter(r=>r.z-z<235).map(row=>({d:row.z-z,row}));
    if(rivalZ-z> -7&&rivalZ-z<212)objects.push({d:rivalZ-z});
    for(const {d,row} of objects.sort((a,b)=>b.d-a.d)){
      const [u,y,k]=at(d,row?row.preferred:rivalX);
      if(!row){
        const lift=Math.sin(rivalFlight*Math.PI/1.33)*119;
        c.save();c.globalAlpha=d<2&&Math.abs(x-rivalX)<.74?.49:.95;
        oval(c,u,y,47*k,17*k,'#14183280');
        if(rivalSlow)for(const side of [-1,1]){
          const smoke=1-(time*6+side*.32)%1;
          oval(c,u+side*29*k,y+(1-smoke)*25*k,(12+9*smoke)*k,10*k,'#deeaff8c');
        }
        coupe(c,u,y-(30+lift)*k,k*.94,rivalBank,rivalBank*.14,true);
        label(c,'RIVAL',u,y-(83+lift)*k,clamp(17*k,10,17),'#b1f7ff','#123366');c.restore();continue;
      }
      for(const n of row.blocked)barricade(c,at(d,n)[0],y,k);
      if(row.ramp){
        const [a,b,q]=at(d+11,row.preferred),l=k*52,j=q*53;
        path(c,[u-l,y,u+l,y,a+j,b-26*q,a-j,b-26*q],'#f88516','#fffb96',2*k);
        for(const t of [.24,.55,.85]){
          const x0=u+(a-u)*t,y0=y+(b-26*q-y)*t,e=(l+(j-l)*t)*.67;
          path(c,[x0-e,y0,x0,y0-9*k,x0+e,y0],null,'#fffba7',5*k);
        }
      }
      const pull=magnet?clamp(1-d/57,0,1)**2:0;
      gem(c,u+(m+.72*x*s-u)*pull,y-k*(row.ramp?59:38)+Math.sin(time*4+d)*3*k,k,time+d/18);
    }
    const cx=m+x*s*.72,cy=447-amp*132,k=s/123;
    oval(c,cx,483,(47-amp*8)*k,20*k,glow(c,cx,483,56*k,'#08081cda','#15122800'));
    if(approach()||jump&&flipStart<0&&jump-air>=.38){
      const a=jump?(jump-air-.38)/(jump-.38):1;
      c.beginPath();c.arc(cx,cy,62*k,-Math.PI*.5,-Math.PI*.5+tau*a);
      c.strokeStyle=buffered?'#aaffd4':'#fff4aa';c.lineWidth=3.4;c.stroke();
    }
    if(jump){
      const t=air/jump;
      const [u,y]=at(0,lane);
      c.save();c.globalAlpha=.54+.4*t;c.setLineDash([10,6]);
      oval(c,u,y,57*k,22*k,null,'#bdffff',3);
      c.restore();
      if(flipStart>=0)for(const q of [-1,1]){
        c.save();c.translate(cx,cy+4);c.rotate(q*Math.PI+spin*tau*side);
        c.beginPath();c.arc(0,0,65*k,-.9,.8);c.strokeStyle='#ffeaa0b3';c.lineWidth=3*k;c.stroke();
        star(c,47*k,46*k,8*k,'#fff8a8',time*8);c.restore();
      }
    }
    if(full||closePass)for(let i=0;i<24;i++){
      const d=((time*1.3+.618*i)%1)**2,side=i%2?1:-1;
      path(c,[m+side*(d+.5)*s,280+d*345,m+side*(d+.57)*s,290+d*381],null,'#fff8c885',1+d*2);
    }
    if(magnet)for(let i=0;i<2;i++)oval(c,cx,cy+15,65*k+Math.sin(time*5+i)*14,26*k+i*8,null,'#a4ecffad',2);
    if(full&&!amp)for(const a of [-1,1]){
      const u=cx+a*24*k,b=cy+35*k;
      path(c,[u-9*k,b,u+9*k,b,u,b+(49+11*Math.sin(time*61))*k],grad(c,b,64*k,'#fff9b0','#3ff9ff','#4fafff00'));
    }
    coupe(c,cx,cy,k,bank,.12*bank+tau*side*spin*spin*(3-2*spin));
    if(shield)oval(c,cx,cy,66*k,65*k,glow(c,cx,cy,67*k,'#4bffe600','#4bffe622','#57fffd66'),'#87ffff',2.3);
    c.restore();fx.draw(c);
    if(flash){c.fillStyle='rgba(255,44,26,'+flash*.46+')';c.fillRect(0,0,w,650);}
    box(c,m-154,12,308,49,17,'#151933dd','#fff4c1',1.6);
    label(c,Math.round(speed*3.6)+' km/h',m-82,32,19,'#fff4be');
    const lead=Math.round(z-rivalZ);
    label(c,(lead>0?'+':'')+lead+' m',m+18,32,18,lead<0?'#ffb39d':'#a1fff5');
    label(c,rollsText(),m+99,32,17);
    box(c,m-139,48,278,4,2,'#3d486b');box(c,m-139,48,278*z/cfg.length,4,2,'#ffb541');
    oval(c,m-139+278*clamp(rivalZ/cfg.length,0,1),50,4.8,4.8,'#66dbff');
    if(!running||messageTime){
      const line=running?lastMessage:'Steer · Tap in air to roll';
      box(c,m-132,73,264,38,19,'#202044df','#ffeb99',1.5);label(c,line,m,93,20,'#fff3b0');
    }
    if(running&&!messageTime){
      const txt=drafting?'Slipstream  +'+Math.round(slip*22)+'% / s':(rivalZ>z?'2nd':'1st')+'   ·   '+Math.ceil(cfg.length-z)+' m to go';
      box(c,m-92,68,184,31,15,'#191932d9',drafting?'#aafffa':'#ffffff60',1.3);
      label(c,txt,m,84,16,drafting?'#9ffaff':'#fff2c8');
    }
    const [a,b]=target();
    pill(c,a,b,122,57,turbo?'Turbo '+Math.ceil(turbo):nitro?'Boost!':'Nitro',22,full||charge>=.5?'#77faff':'#a8b4ce',full||charge>=.5?'#1291ec':'#5c77a5','#0f264f');
    box(c,a-43,b+15,86,4,2,'#112d54');box(c,a-43,b+15,86*charge,4,2,'#fff480');
    for(let i=0;i<3;i++)path(c,[20+i*25,564,38+i*25,564,32+i*25,583,14+i*25,583],i<health?'#ff5566':'#412338','#fff9df',1.4);
    label(c,gemsText(),53,603,17,'#fff5b6','#2c173f');
  }
  return {
    resize(w,h){v.fit(w,h,Math.max(340,w/h*650),650);fx.clear();},
    screenPoint:(a,b)=>v.screen(a,b),use,update,draw,
    boostState:()=>[turbo?[turbo,5]:0,shield||0,magnet?[magnet,9]:0],
    multiTouch:true,
    pointer(type,u,b,id=0){
      if(type==='up'||type==='cancel'||done){if(steeringId===id)steeringId=null;return;}
      const [a,y]=v.input(u,b),[i,j]=target();
      if(type==='down'&&Math.abs(y-j)<39&&Math.abs(a-i)<73){boost();return;}
      const [cx,cy]=chassis();
      if(type==='down'&&(jump||approach())&&Math.abs(a-cx)<span()*.43&&Math.abs(y-cy)<span()*.4){
        flip(a<cx?-1:1);return;
      }
      if(type==='down'&&(steeringId===null||steeringId===id))steeringId=id;
      if(steeringId!==id)return;
      start();if(jump&&type==='down')flip(a<mid()?-1:1);
      lane=pickLane(a,y);
    },
    key(k,on){
      if(!on){keys.delete(k);return;}
      if(keys.has(k)||done)return;
      keys.add(k);
      if(k===' '||k==='Shift')boost();
      else if(['w','s','ArrowUp','ArrowDown'].includes(k)){start();flip(k==='w'||k==='ArrowUp'?1:-1);}
      else if(['a','d','ArrowLeft','ArrowRight'].includes(k)){
        start();const n=k==='a'||k==='ArrowLeft'?-1:1;
        lane=clamp(lane+n,-1,1);if(jump)flip(n);
      }
    },
    state:()=>({running,elapsed,z,length:cfg.length,health,speed,lane,x,car:chassis(),rollReady:!!(approach()||jump&&flipStart<0&&jump-air>=.38),rolling:!!jump&&flipStart>=0,buffered,rivalZ,rivalX,rivalFlight,rivalSlow,rivalHits,passCount,drafting,slip,draftCharge,gems,flips,airborne:!!jump,charge,nitro,turbo,shield,magnet,
      lanes:[-1,0,1].map(a=>[mid()+a*span(),440]),nitroButton:target(),gemTarget:cfg.rows[step]?gemTarget(cfg.rows[step]):null,upcoming:cfg.rows.slice(step,step+4),
      report:[rollsText()+' · '+gemsText(),'Beat your rival with at least one roll for three stars.']})
  };
}
