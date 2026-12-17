// Corgi Crystal Guard / 柯基守晶记. Logical pixels; all durations are in seconds.
export const help = {
  en: 'Tap + to build, tap a tower to upgrade or hold to preview. Drag to move. Tap a shadow to focus nearby casters on it. Tap again to release. Slow a group with Frost, then switch to Star to shatter ice for 50% extra damage.',
  zh: '轻点“+”建塔，再点塔升级，长按预览。拖动移动，松开停止。点暗影让附近的柯基和塔优先攻击它，再点解除。霜环减速后切回星火，首次命中时碎冰，伤害增加 50%。'
};
export const items = {en:['Flash','Heal','Freeze'], zh:['闪光','修复','冰封']};
const W = 13, H = 14, END = 12 * W + 6;
const X = p => 48 + 32 * (p % W), Y = p => 48 + 32 * Math.floor(p / W);
const gates = [2,6,10];
const price = [25,40,60];
const stances={star:{x:181,y:519},frost:{x:299,y:519}};
const spires = [
  null,
  {power:13, time:0.98, reach:147},
  {power:20, time:0.84, reach:163},
  {power:29, time:0.7, reach:181}
];
const spirits = {
  ink:   {hp:1, speed:1, impact:10, gems:5, size:1},
  bat:   {hp:0.66, speed:1.42, impact:7, gems:4, size:0.86},
  armor: {hp:1.83, speed:0.8, impact:16, gems:8, size:1.14},
  royal: {hp:5, speed:0.64, impact:35, gems:15, size:1.45},
  wisp:  {hp:0.87, speed:0.96, impact:9, gems:6, size:0.94},
  bloom: {hp:1.16, speed:0.86, impact:12, gems:7, size:1.12},
  bud:   {hp:1.06, speed:0.92, impact:14, gems:6, size:1.2},
  seed:  {hp:0.17, speed:1.28, impact:4, gems:1, size:0.63}
};
const landscapes = [
  [[0,3],[1,3],[5,4],[7,4],[11,3],[12,3],[3,7],[4,7],[8,7],[9,7]],
  [[3,3],[4,3],[8,3],[9,3],[0,6],[1,6],[11,6],[12,6],[5,8],[6,8],[7,8]],
  [[1,3],[2,3],[6,3],[10,3],[11,3],[4,6],[5,6],[7,6],[8,6],[2,8],[10,8]],
  [[3,3],[6,3],[9,3],[0,5],[5,5],[7,5],[12,5],[3,7],[6,7],[9,7]],
  // Aurora bridges, sunken gardens, ember woods, then the twin crowns.
  [[1,3],[2,3],[3,3],[9,3],[10,3],[11,3],[5,5],[7,5],[3,7],[9,7],[5,9],[7,9]],
  [[3,2],[4,2],[8,2],[9,2],[1,5],[4,5],[6,5],[8,5],[11,5],[2,8],[4,8],[8,8],[10,8]],
  [[1,2],[6,2],[11,2],[3,4],[4,4],[8,4],[9,4],[1,7],[5,7],[7,7],[11,7],[2,9],[10,9]],
  [[5,3],[6,3],[7,3],[2,4],[10,4],[4,6],[8,6],[3,8],[9,8],[5,9],[7,9]],
  [[1,3],[4,3],[8,3],[11,3],[6,4],[0,7],[2,7],[5,7],[7,7],[10,7],[12,7],[4,9],[8,9]],
  [[2,2],[10,2],[4,4],[5,4],[7,4],[8,4],[1,6],[11,6],[3,7],[6,7],[9,7],[5,9],[7,9]],
  [[3,3],[6,3],[9,3],[1,5],[5,5],[7,5],[11,5],[2,8],[3,8],[9,8],[10,8],[5,10],[7,10]],
  [[0,2],[2,2],[10,2],[12,2],[3,4],[5,4],[7,4],[9,4],[4,7],[8,7],[1,9],[6,9],[11,9]],
  [[1,2],[6,2],[11,2],[2,4],[4,4],[8,4],[10,4],[0,6],[5,6],[7,6],[12,6],[2,8],[10,8],[5,10],[7,10]]
];
export const stages = Array.from({length:24}, (_,i) => ({
  waves: 3 + (i >= 4) + (i >= 12),
  map: (i + Math.floor(i / 4)) % 4,
  hp: 34 + Math.min(23, Math.round(1.2 * i)),
  speed: 49 + 0.87 * i,
  interval: 1.13 - 0.013 * i,
  count: 6 + Math.floor(i / 5),
  shards: 50 + 5 * Math.floor(i / 8)
}));
// The second chapter starts a new mechanic every six levels. Keep the main
// campaign's 24 entries unchanged so existing saves retain their difficulty.
for (let i=0;i<26;i++) {
  const chapter=Math.min(3,Math.floor(i/6));
  stages.push({
    chapter, map:i===25?12:4+chapter*2+(i%2),
    waves:5+(i>=12), hp:(i<12?61:58)+Math.round(i*0.14), speed:65+i*0.29,
    interval:i===25?0.92:i<12?0.83:0.86, count:9+Math.floor(i/10),
    shards:65+5*chapter
  });
}

function wavePlan(level,wave,plan) {
  const count=plan.count+(wave-1)*2;
  const orders=[];
  for (let i=0;i<count;i++) {
    const armor=wave+level>3 && (i+wave)%5===0;
    const bat=wave+level>2 && (i+level+wave)%4===1;
    let type=armor?'armor':bat?'bat':'ink';
    let lane=(level+wave+i+(i%2 ? 1:0)+Math.floor(i/4))%3;
    let pace=1;
    if (level>=25) {
      // Alternate flanks, converge on the middle, then stagger pairs of
      // arrivals. Short intervals are repaid on the following spawn.
      const formation=(level+wave)%4;
      lane=(level+wave+[i%3,[0,2,1,2,0,1][i%6],[1,0,1,2][i%4],Math.floor(i/2)%3][formation])%3;
      if (formation===3 && i%4<2) pace=i%4?1.55:0.45;
      if ((i+wave)%4===1) type='wisp';
      if (plan.chapter>=1 && i%7===3) type='bloom';
      if (plan.chapter>=2 && (i+wave)%6===2) type='bud';
    }
    orders.push({type,gate:gates[lane],pace});
  }
  if (wave===plan.waves) {
    if (level===50) orders.splice(4,0,{type:'royal',gate:2,pace:1.5});
    orders.splice(count-3,0,{type:'royal',gate:level===50?10:6,pace:1});
  }
  return orders;
}
const dist = (a,b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (v,a,b) => Math.min(b, Math.max(a,v));
const snap = v => Math.round(v*10)/10;
function rng(seed) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
}

// The route graph is always logical. Fit its two axes independently, but
// paint characters in isotropic art units and reflow the controls in CSS px.
function layout(w,h) {
  const wide=w/h>1.22;
  const ui=Math.min(w/480,clamp(h/520,0.66,1.36),h/170);
  const inline=w/ui>750;
  const fieldH=h-(inline?70:80)*ui;
  const sx=w/480, sy=fieldH/480;
  const short=Math.min(sx,sy), long=Math.max(sx,sy);
  const art=short*Math.min(wide && h<380?1.36:1.28, Math.pow(long/short,0.32));
  const ax=sx/art, ay=sy/art;
  const point=(x,y)=>wide ? {x:y*ax,y:x*ay} : {x:x*ax,y:y*ay};
  return {w,h,wide,ui,art,point,ax,ay,inline,fieldH,
    controlX:(w-480*ui)*(inline?1:0.5),controlY:h-560*ui,
    stick:clamp(art,0.84,1.35)};
}

// One reverse breadth-first pass supplies downhill moves for every spirit.
// A new tower closes its cell. Spirits already on an edge finish that edge.
function routes(obstacles) {
  const distance = new Int16Array(W*H).fill(-1);
  const queue = [END];
  distance[END] = 0;
  for (let i=0; i<queue.length; i++) {
    const p = queue[i];
    for (const delta of [W,1,-1,-W]) {
      const n = p+delta;
      if (distance[n] !== -1 || obstacles.has(n) || Math.abs(n%W - p%W)>1) continue;
      distance[n] = distance[p]+1;
      queue.push(n);
    }
  }
  return distance;
}
function routeStep(field,p) {
  // Prefer approaching from the north, then turn toward the center.
  const dx = p%W<6 ? 1 : -1;
  let best = p, d = Infinity;
  for (const delta of [W,dx,-dx,-W]) {
    const n = p+delta;
    if (field[n]>=0 && field[n]<d && Math.abs(n%W - p%W)<2) {
      best = n;
      d = field[n];
    }
  }
  return best;
}

export function createGame(api) {
  const {zh,level,sound,toast} = api;
  const tr = (en,cn) => zh ? cn : en;
  const plan = stages[level-1];
  const previewKinds=[level>=25?'wisp':'ink',level>=31?'bloom':'ink',level>=37?'bud':'ink'];
  if (level===50) previewKinds[0]=previewKinds[2]='royal';
  const walls = landscapes[plan.map].map(([x,y]) => x+y*W);
  const towers = [5*W+2,5*W+10,10*W+3,10*W+9].map((p,i) => ({
    x:X(p), y:Y(p), p, tier:0, locked:i>=2, timer:0, glow:0, cast:0, surge:0
  }));
  const hero = {x:240,y:298,timer:0,face:1,faceY:1,walk:0,cast:0,charges:0};
  const keys = new Set();
  const random = rng(241*level+1424);
  let field = routes(new Set(walls));
  let time=0, phase='ready', wave=0, spawnTime=0, shards=plan.shards, hp=100;
  let freeze=0, flash=0, hit=0, healed=0, recovered=0, defeats=0, points=0;
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lightHits=[];
  let drag=null, waypoint=null, scene=null, lanes=null, soundTimer=0, lastHud='';
  let stance='star', tip='', tipTime=0, shatters=0;
  let focus=null;
  const offHand=new Map();
  function coverage(t){
    if(!t||t.locked)return null;
    const radius=spires[Math.min(t.tier+1,3)].reach;
    const preview=t.tier?field:routes(new Set([...walls,...towers.filter(u=>u.tier||u===t).map(u=>u.p)]));
    const segments=[];
    let covered=0;
    for(const gate of gates){
      let p=gate,passes=false;
      while(p!==END&&preview[p]>0){
        const n=routeStep(preview,p);
        const a={x:X(p),y:Y(p)},b={x:X(n),y:Y(n)};
        const dx=b.x-a.x,dy=b.y-a.y;
        const foot=((t.x-a.x)*dx+(t.y-a.y)*dy)/1024;
        const spread2=(radius*radius-(a.x+foot*dx-t.x)**2-(a.y+foot*dy-t.y)**2)/1024;
        if(spread2>0){
          const l=Math.max(0,foot-Math.sqrt(spread2)),r=Math.min(1,foot+Math.sqrt(spread2));
          if(l<r){
            passes=true;
            segments.push([a.x+l*dx,a.y+l*dy,a.x+r*dx,a.y+r*dy]);
          }
        }
        p=n;
      }
      if(passes)covered++;
    }
    return {covered,segments};
  }
  const lift={x:0,y:0};
  let direction=null;
  let view=layout(480,560);
  function resize(w,h) {
    if (!(w>0 && h>0) || (w===view.w && h===view.h)) return;
    view=layout(w,h);
    drag=scene=lanes=null;offHand.clear();
    lift.x=lift.y=0;
  }
  function screenPoint(x,y) {
    const {point,art,controlX,controlY,ui}=view;
    if (y>=487) {
      if (phase==='wave' && x>=120 && x<=360) return [view.w/2+(x-240)*ui,controlY+y*ui];
      const left=view.inline && x<(phase==='wave'?120:180) ? 0 : controlX;
      return [left+x*ui,controlY+y*ui];
    }
    const p=point(x,y);
    return [p.x*art,p.y*art];
  }
  const foes=[], bolts=[], particles=[], texts=[], queue=[], arcs=[], loot=[], impacts=[];
  let waveTotal=0;
  function hud() {
    const label = tr('Wave ','第 ')+(wave||1)+'/'+plan.waves+tr('',' 波');
    if (lastHud !== label+hp) {
      lastHud = label+hp;
      api.hud(label,tr('HP ','耐久 ')+hp+'/100');
      api.gauges?.((wave||1)/plan.waves,hp/100);
    }
  }
  hud();
  function ring(x,y,color,size=50,life=0.42) {
    particles.push({x,y,color,size,life,max:life,ring:true,dx:0,dy:0});
  }
  function burst(x,y,color,count=10) {
    for (let i=0;i<count;i++) {
      const a=random()*Math.PI*2, v=38+random()*90, life=0.3+random()*0.4;
      particles.push({x,y,ox:x,oy:y,color:i%3 ? color : '#fff7c3',dx:Math.cos(a)*v,
        dy:Math.sin(a)*v-54, size:2+random()*4,life,max:life});
    }
  }
  function number(x,y,label,color,offset=0) {
    texts.push({x,y,label,color,offset,life:0.85});
  }
  function showTip(text,duration=1.8) {
    tip=text; tipTime=duration;
  }
  function switchStance(next) {
    if (phase!=='wave') return;
    const frost=next==='frost';
    if (stance!==next) {
      stance=next;
      sound(frost?'frost':'power');
      const color=frost?'#7af4ff':'#ffd54d';
      for (const t of towers) if (t.tier) {
        t.cast=0.32;
        burst(t.x,t.y-35,color,7);
        ring(t.x,t.y,color,53,0.45);
      }
    }
    showTip(frost?tr('Frost slows shadows by 32%','范围减速 32% · 切星火可碎冰')
      :tr('Star shatters ice for +50% damage','星火 · 首次击中减速目标，碎冰 +50%'));
  }
  function startWave() {
    wave++;
    phase='wave';
    spawnTime=0.15;
    queue.push(...wavePlan(level,wave,plan));
    waveTotal=queue.length;
    if (wave===1) {
      if (level===1) showTip(tr('Frost slows · Star shatters ice','点选塔姿态 · 星火强攻，霜环减速'),3.8);
      if (level===25) toast(tr('Every fourth spell can hit two shadows!','每 4 次施法会连锁打击另一只暗影！'));
      if (level===31) toast(tr('Flower spirits heal nearby shadows.','花灵会治疗附近的暗影。'));
      if (level===37) toast(tr('Ember pods split into two sparks.','火芽会分裂成两颗小火种。'));
    }
    sound('power');
    hud();
  }
  function spirit(type,x,y,next) {
    const spec=spirits[type];
    const twin=level===50 && type==='royal';
    const life=Math.round(plan.hp*(1+(wave-1)*0.18)*spec.hp*(twin?0.74:1));
    return {x,y,next,hp:life,max:life,spec,type,age:0,pulse:2.25,chill:0,
      speed:plan.speed*spec.speed,marked:0,lit:0,seed:random()*7};
  }
  function spawn() {
    const {gate,type,pace}=queue.shift();
    foes.push(spirit(type,X(gate),Y(gate),routeStep(field,gate)));
    ring(X(gate),Y(gate),'#e092ff',37);
    spawnTime = plan.interval*(1-0.07*(wave-1))*pace;
    if (type==='royal') {
      sound('blast');
      toast(level>=37 ? tr('Get close to the Shadow King for 3× damage!','靠近暗影王，魔法伤害变为 3 倍！')
        : tr('The Shadow King is here!','暗影王降临！'));
    }
  }
  function endWave() {
    if (wave === plan.waves) {
      phase='won';
      api.win(points+hp*3+shards,hp>=90?3:hp>=55?2:1);
      return;
    }
    phase='rest';
    tipTime=0;
    spawnTime=4;
    shards+=12;
    number(240,340,'+12','#7bf8ff');
    sound('coin');
    if (wave === 1) {
      for (const t of towers) {
        if (t.locked) { t.locked=false; ring(t.x,t.y,'#7cf6ff'); }
      }
      toast(tr('Two new tower sites unlocked!','解锁了两处新塔位！'));
    }
  }
  function build(t) {
    if (t.locked) { toast(tr('Unlocks after wave 1','第 1 波结束后解锁')); return; }
    if (t.tier===3) { t.glow=1; toast(tr('Tower fully upgraded','该塔已满级')); return; }
    const cost=price[t.tier];
    if (shards<cost) {
      sound('oops');
      const missing=cost-shards;
      toast(tr('You need '+missing+' more '+(missing===1?'shard':'shards')+'.','还差 '+missing+' 蓝晶'));
      return;
    }
    shards-=cost;
    t.tier++;
    t.glow=1.15;
    t.surge=0.86;
    if (t.tier===1) {
      field=routes(new Set(walls.concat(towers.filter(t=>t.tier).map(t=>t.p))));
      lanes=null;
    }
    const color=t.tier===1?'#76fbff':'#ffe66c';
    ring(t.x,t.y,color,64);
    burst(t.x,t.y,color,14);
    sound(t.tier===1?'build':'upgrade');
  }
  function damage(f, amount) {
    if (f.hp<=0) return;
    f.hp=Math.max(0,f.hp-amount);
    f.lit=0.15;
    if (f.hp===0) {
      shards+=f.spec.gems;
      defeats++;
      points+=f.spec.gems*10;
      burst(f.x,f.y,'#f68aff');
      number(f.x,f.y,'+'+f.spec.gems,'#7bf9ff');
      loot.push({x:f.x,y:f.y,life:0.62});
      if (f.type==='bud') {
        for (const sign of [-1,1]) {
          const seed=spirit('seed',f.x,f.y,f.next);
          seed.speed*=1+sign*0.19;
          foes.push(seed);
        }
        waveTotal+=2;
        ring(f.x,f.y,'#ffb680',52);
      }
      if (f.type==='royal') {
        ring(f.x,f.y,'#ffed73',98,0.65);
        burst(f.x,f.y,'#ffcb40',28);
        sound('coin');
      }
      if (!soundTimer) { sound('pop'); soundTimer=0.09; }
    } else {
      burst(f.x,f.y,'#dd89ff',3);
      if (amount===33 && f.type==='royal') number(f.x,f.y,'×3','#ffdc47');
      if (!soundTimer) { sound('hit'); soundTimer=0.13; }
    }
  }
  function cast(unit, power, reach, period) {
    if (unit.timer>0) return;
    let target=null, best=Infinity;
    for (const f of foes) {
      if (f.hp<=f.marked || dist(unit,f)>reach) continue;
      if (f===focus) { target=f; break; }
      const eta=(Math.max(0,field[f.next])*32+Math.hypot(X(f.next)-f.x,Y(f.next)-f.y))/f.speed;
      if (eta<best) { best=eta; target=f; }
    }
    if (!target) return;
    const self=unit===hero;
    const frost=!self && stance==='frost';
    if (frost) power=Math.ceil(power*0.75);
    if (level>=37 && self && target.type==='royal' && dist(unit,target)<88) power*=3;
    unit.timer=period;
    target.marked+=power;
    if (self) {
      hero.face=target.x<hero.x?-1:1;
      hero.faceY=target.y<hero.y?-1:1;
      hero.cast=0.19;
    } else unit.cast=0.2;
    const chain=self && level>=25 && ++hero.charges===4;
    if (chain) hero.charges=0;
    bolts.push({x:unit.x+(self?hero.face*30:0), y:unit.y-(self?25:34),target,power,self,chain,frost,
      face:hero.face,faceY:hero.faceY,weight:1});
  }
  function arcSpell(source) {
    let target=null, range=124;
    for (const f of foes) {
      if (!f.hp || f===source) continue;
      const d=dist(f,source);
      if (d<range) {target=f;range=d;}
    }
    if (!target) return;
    arcs.push({x:source.x,y:source.y,endX:target.x,endY:target.y,life:0.24});
    damage(target,14);
  }
  function spiritSpeed(f,dt) {
    f.age+=dt;
    if (f.type==='wisp' && f.age%2.8>2.2) return f.speed*2;
    if (f.type==='bloom' && (f.pulse-=dt)<=0) {
      f.pulse=2.25;
      ring(f.x,f.y,'#83ffc5',92,0.55);
      for (const ally of foes) {
        if (ally!==f && ally.hp && ally.hp<ally.max && dist(ally,f)<=92) {
          ally.hp=Math.min(ally.max,ally.hp+6);
          burst(ally.x,ally.y,'#78ffae',4);
        }
      }
    }
    return f.speed;
  }
  function impact(b,f) {
    if (!f.hp) return;
    impacts.push({x:f.x,y:f.y,life:0.22,color:b.frost?'#73edff':b.self?'#fff299':'#ffb854'});
    let power=b.power;
    if (b.frost) {
      // Snapshot the group, so a splitting bud's children are not hit twice.
      for (const other of foes.slice()) {
        if (!other.hp || dist(other,f)>72) continue;
        other.chill=1.25;
        if (other!==f) damage(other,Math.ceil(b.power*0.13));
      }
      ring(f.x,f.y,'#7cefff',72,0.33);
    } else if (!b.self && f.chill>0) {
      shatters++;
      f.chill=0;
      power=Math.round(power*1.5);
      number(f.x,f.y,tr('Shatter!','碎冰！'),'#fcffa0',-22);
      ring(f.x,f.y,'#fff3a7',40,0.29);
      burst(f.x,f.y,'#9affff');
      sound('twinkle');
    }
    damage(f,power);
  }
  function step(dt) {
    if (phase==='lost'||phase==='won') return;
    time+=dt;
    tipTime=Math.max(0,tipTime-dt);
    soundTimer=Math.max(0,soundTimer-dt);
    const slow=Math.min(freeze,dt);
    freeze-=slow;
    hit=Math.max(0,hit-dt);
    healed=Math.max(0,healed-dt);
    flash=Math.max(0,flash-dt);
    if(!flash&&lightHits.length)lightHits=[];
    hero.cast=Math.max(0,hero.cast-dt);
    hero.timer-=dt;
    for (const t of towers) {
      t.glow=Math.max(0,t.glow-dt);
      t.cast=Math.max(0,t.cast-dt);
      t.surge=Math.max(0,t.surge-dt);
      t.timer-=dt;
    }
    let dx=+keys.has('right')-keys.has('left'), dy=+keys.has('down')-keys.has('up');
    if (drag?.moving) { dx=drag.dx/(33*view.stick); dy=drag.dy/(33*view.stick); }
    if ((dx||dy) && view.ax!==view.ay) {
      const factor=Math.hypot(dx,dy)/Math.hypot(dx/view.ax,dy/view.ay);
      dx=dx/view.ax*factor;
      dy=dy/view.ay*factor;
    }
    if (view.wide) [dx,dy]=[dy,dx];
    if (dx||dy) waypoint=null;
    if (waypoint) {
      const d=dist(hero,waypoint);
      if (d<=dt*185) {
        hero.x=waypoint.x; hero.y=waypoint.y;
        waypoint=null;
      } else {
        dx=(waypoint.x-hero.x)/d;
        dy=(waypoint.y-hero.y)/d;
      }
    }
    const length=Math.max(1,Math.hypot(dx,dy));
    direction=null;
    if (dx || dy) {
      hero.x=clamp(hero.x+dx/length*dt*185,34,446);
      hero.y=clamp(hero.y+dy/length*dt*185,64,470);
      if (!hero.cast && dx) hero.face=Math.sign(dx);
      if (!hero.cast && dy) hero.faceY=Math.sign(dy);
      hero.walk+=dt*16;
      const vector=view.point(dx,dy);
      direction=Math.atan2(vector.y,vector.x);
    }
    avoidThumb(dt);
    if (phase==='rest') { spawnTime-=dt; if (spawnTime<=0) startWave(); }
    if (phase==='wave') {
      if (queue.length && (spawnTime-=dt-slow)<=0) spawn();
      for (const f of foes) {
        if (f.hp<=0) continue;
        f.lit=Math.max(0,f.lit-dt);
        let speed=spiritSpeed(f,dt-slow)*(dt-slow)*(f.chill>0?0.68:1);
        f.chill=Math.max(0,f.chill-(dt-slow));
        while (speed>0) {
          const x=X(f.next), y=Y(f.next), d=Math.hypot(x-f.x,y-f.y);
          if (speed<d) {
            f.x+=(x-f.x)*speed/d;
            f.y+=(y-f.y)*speed/d;
            break;
          }
          f.x=x;
          f.y=y;
          if (f.next===END) {
            hp=Math.max(0,hp-f.spec.impact);
            f.hp=0;
            hit=0.44;
            sound('blast');
            number(240,391,'−'+f.spec.impact,'#ff8b99');
            hud();
            if (hp===0) {
              phase='lost';
              api.lose(tr('The shadows shattered the crystal.','暗影攻破了水晶。'));
              return;
            }
            break;
          }
          speed-=d;
          f.next=routeStep(field,f.next);
        }
      }
      cast(hero,11,136,0.37);
      for (const t of towers) {
        const stats=spires[t.tier];
        if (stats) cast(t,stats.power,stats.reach,stats.time);
      }
      for (let i=bolts.length-1; i>=0; i--) {
        const b=bolts[i], f=b.target;
        const d=dist(b,f), step=dt*520;
        if (d<step+5||!f.hp) {
          f.marked-=b.power;
          impact(b,f);
          if (b.chain) arcSpell(f);
          bolts.splice(i,1);
        } else {
          b.x+=(f.x-b.x)*step/d;
          b.y+=(f.y-b.y)*step/d;
          b.weight*=1-step/d;
        }
      }
      for (let i=foes.length-1;i>=0;i--) if (foes[i].hp===0) foes.splice(i,1);
      if(focus&&!focus.hp)focus=null;
      if (!queue.length&&!foes.length) { bolts.length=0; endWave(); }
    }
    for (let i=particles.length-1;i>=0;i--) {
      const p=particles[i];
      p.x+=p.dx*dt;
      p.y+=p.dy*dt;
      if (!p.ring) p.dy+=194*dt;
      if ((p.life-=dt)<=0) particles.splice(i,1);
    }
    for (let i=texts.length-1;i>=0;i--) if ((texts[i].life-=dt)<=0) texts.splice(i,1);
    for (const list of [arcs,loot,impacts]) {
      for (let i=list.length-1;i>=0;i--) if ((list[i].life-=dt)<=0) list.splice(i,1);
    }
  }
  function update(dt) {
    while (dt>0) { const part=Math.min(dt,1/60); step(part); dt-=part; }
  }
  function mageAnchor() {
    const q=view.point(hero.x,hero.y);
    return {x:clamp(q.x,49,view.w/view.art-49),y:clamp(q.y,76,view.fieldH/view.art-16)};
  }
  function avoidThumb(dt) {
    // Pick the corgi up on a little magic disc if a thumb crosses its face.
    // Its ground ring and combat coordinates remain fixed under the disc.
    let x=0,y=0;
    if (drag?.moving) {
      const q=mageAnchor(), {art,w}=view;
      const distance=Math.hypot(q.x*art-drag.touchX,(q.y-20)*art-drag.touchY);
      const away=clamp((50+art*37-distance)/29,0,1);
      const rise=Math.min(112,35+42/art);
      const vertical=clamp((q.y-76)/rise,0,1);
      if (!drag.side || away===0) drag.side=q.x*art>w/2?-1:1;
      y=-rise*vertical*away;
      x=drag.side*Math.min(110,40+42/art)*Math.sqrt(1-vertical*vertical)*away;
      x=clamp(x,49-q.x,w/art-49-q.x);
    }
    const ease=1-Math.exp(-dt*20);
    lift.x+=(x-lift.x)*ease;
    lift.y+=(y-lift.y)*ease;
  }
  function controlAt(x,y) {
    const {art,ui,controlX,controlY}=view;
    const u=(x-controlX)/ui, v=(y-controlY)/ui;
    if (v>=487 && v<=551) {
      if ((phase==='ready'||phase==='rest') && u>=188 && u<465) return 'start';
      const center=(x-view.w/2)/ui;
      if (phase==='wave' && Math.abs(center)<116) return center<0?'star':'frost';
    }
    if (y>=view.fieldH || y<0 || x<0 || x>view.w) return 'edge';
    return towers.find(t=>{
      const [tx,ty]=screenPoint(t.x,t.y);
      return Math.abs(tx-x)<Math.max(24,40*art)
        && y>ty-Math.max(24,(t.tier?68:42)*art) && y<ty+Math.max(24,39*art);
    })||'field';
  }
  function previewTower() {
    if (drag && !drag.moving && time-drag.since>=0.32 && typeof drag.action==='object') return drag.action;
    for(const press of offHand.values())if(!press.moved&&typeof press.action==='object'&&time-press.since>=.32)return press.action;
    return null;
  }
  function shadowAt(x,y) {
    let closest=null,best=Infinity;
    for(const f of foes)if(f.hp>0){
      const q=view.point(f.x,f.y),size=f.spec.size;
      const gap=Math.hypot(x-view.art*q.x,y-view.art*(q.y-7*size));
      if(gap<best&&gap<Math.max(16,24*size*view.art)){closest=f;best=gap;}
    }
    return closest;
  }
  function pointer(type,x,y,id=0) {
    if (phase==='lost'||phase==='won') return;
    // A second finger can cast, build, inspect or focus without dropping
    // the stick. An extra ground touch must never take over movement.
    if(offHand.has(id)){
      const p=offHand.get(id);
      if(type==='cancel'||type==='up')offHand.delete(id);
      if(Math.hypot(x-p.x,y-p.y)>12*view.stick)p.moved=true;
      if(p.moved||type!=='up'||controlAt(x,y)!==p.action)return;
      if(typeof p.action==='object'){if(time-p.since<.32)build(p.action);}
      else if(p.action==='star'||p.action==='frost')switchStance(p.action);
      else if(p.shadow?.hp){focus=focus===p.shadow?null:p.shadow;sound('tap');}
      return;
    }
    if(drag&&id!==drag.id){
      if(type==='down'){
        const action=controlAt(x,y);
        offHand.set(id,{x,y,action,since:time,shadow:action==='field'&&phase==='wave'?shadowAt(x,y):null});
      }
      return;
    }
    if (type==='cancel') { drag=null;waypoint=null;keys.clear();return; }
    if (type==='down') {
      const action=controlAt(x,y);
      drag={id,x,y,touchX:x,touchY:y,dx:0,dy:0,moving:false,since:time,action};
      if(phase==='wave'&&action==='field')drag.shadow=shadowAt(x,y);
      // A new ground press always interrupts a tap-to-travel command.
      if (action==='field') waypoint=null;
      return;
    }
    if (!drag) return;
    drag.touchX=x; drag.touchY=y;
    let dx=x-drag.x, dy=y-drag.y;
    const d=Math.hypot(dx,dy), limit=33*view.stick;
    if (d>8*view.stick) {
      drag.moving=true;
      waypoint=null;
    }
    // Follow a long swipe so reversing direction does not require dragging
    // back across the entire screen. A small neutral zone stops drift.
    if (d>limit*1.5) {
      dx*=limit/d; dy*=limit/d;
      drag.x=x-dx; drag.y=y-dy;
    }
    drag.dx=d>limit*0.19?dx:0;
    drag.dy=d>limit*0.19?dy:0;
    if (type!=='up') return;
    const {moving,since,action,shadow}=drag;
    drag=null;
    if (moving || action!==controlAt(x,y)) return;
    if (typeof action==='object') {
      if (time-since<0.32) build(action);
      return;
    }
    if (time-since>=0.45) return;
    if (action==='start') startWave();
    else if (action==='star' || action==='frost') switchStance(action);
    else if (action==='field') {
      if(shadow){
        if(!shadow.hp)return;
        focus=focus===shadow?null:shadow;
        sound('tap');
        if(focus){
          ring(focus.x,focus.y,'#ffe171',43,.32);
          showTip(tr('Focused · tap again to release','已集火 · 再点一次解除'),1.25);
        }else showTip(tr('Auto targeting','自动选敌'),.9);
        return;
      }
      const u=480*x/view.w, v=480*y/view.fieldH;
      const target={x:clamp(view.wide?v:u,34,446),y:clamp(view.wide?u:v,64,470)};
      if (dist(target,hero)>12) waypoint=target;
    }
  }
  function key(key,down) {
    if (phase==='won' || phase==='lost') return;
    const id=key.toLowerCase().replace(/^(arrow|key)/,'');
    const dir=({a:'left',d:'right',w:'up',s:'down'})[id]||id;
    if (down) {
      if (keys.has(dir)) return;
      if ((dir===' '||dir==='space'||dir==='enter') && (phase==='ready'||phase==='rest')) startWave();
      if (dir==='q') switchStance(stance==='star'?'frost':'star');
      if (/^[1-4]$/.test(dir)) build(towers[Number(dir)-1]);
      keys.add(dir);
    } else keys.delete(dir);
  }
  function use(i) {
    if (phase==='lost'||phase==='won'||![0,1,2].includes(i)) return false;
    if (i===1) {
      if (hp>=100) { toast(tr('The crystal is at full health.','水晶耐久已满')); return false; }
      recovered=Math.min(40,100-hp);
      hp+=recovered;
      healed=0.9;
      ring(240,432,'#7affbb',87,0.8);
      number(240,432,'+'+recovered,'#93ffc5',-55);
      hud();
    } else {
      const targets=foes.filter(f=>f.hp>0);
      if (!targets.length) { toast(tr('Wait for shadows to appear.','等待暗影出现')); return false; }
      if (i===0) {
        flash=0.46;
        // Snapshot the positions before damage can remove a target or split a pod.
        lightHits=targets.map(({x,y})=>({x,y}));
        for(const f of targets)damage(f,Math.max(65,Math.ceil(f.max*0.45)));
        ring(hero.x,hero.y,'#ffef87',570,0.58);
      } else if (i===2) {
        if (freeze>0) { toast(tr('The shadows are already frozen.','暗影已被冰封')); return false; }
        freeze=5;
        ring(240,415,'#9cf8ff',560,0.7);
      } else return false;
    }
    sound(['blast','heal','frost'][i]);
    return true;
  }
  function state() {
    const point = p => ({x:snap(p.x), y:snap(p.y)});
    return {
      phase,wave,waves:plan.waves,hp,shards,defeats,points,freeze:snap(freeze),hero:point(hero),
      stance, shatters, ...(phase==='wave'?{stances}:{}),
      focus:focus?.hp?{...point(focus),type:focus.type,hp:focus.hp,casters:bolts.filter(b=>b.target===focus).length}:null,
      towerPreview:previewTower()?towers.indexOf(previewTower()):null,
      coverage:coverage(previewTower())?.covered??null,
      joystick:!!drag?.moving, map:plan.map,chain:level>=25?hero.charges:null,waypoint:waypoint?point(waypoint):null,
      base:{x:240,y:432}, towers:towers.map(t=>({...point(t),tier:t.tier,locked:t.locked,cost:price[t.tier]??null})),
      enemies:foes.filter(f=>f.hp>0).map(f=>({...point(f),type:f.type,hp:f.hp,max:f.max,chill:snap(f.chill),
        ...(f.type==='wisp'?{dash:f.age%2.8>2.2}:{}),
        ...(f.type==='bloom'?{healIn:snap(f.pulse)}:{}),
        ...(f.type==='royal' && level>=37?{closeBonus:dist(f,hero)<88}:{})})),
      remaining:queue.length,
      ...(phase==='ready'||phase==='rest'?{startWave:{x:334,y:521},automaticIn:wave?snap(spawnTime):null}:{})
    };
  }
  function draw(c) {
    const {point,art,wide,w,h,ax,ay,fieldH,stick}=view;
    const sw=w/art, sh=h/art;
    c.save();
    c.lineJoin='round';
    c.lineCap='round';
    if (!scene) {
      scene=document.createElement('canvas');
      const quality=Math.min(c.getTransform().a||1,2,Math.sqrt(3300000/(w*h)));
      scene.width=Math.ceil(w*quality); scene.height=Math.ceil(h*quality);
      const bg=scene.getContext('2d',{willReadFrequently:true});
      bg.scale(scene.width/sw,scene.height/sh);
      scenery(bg,walls,plan.map,view);
    }
    c.drawImage(scene,0,0,w,h);
    c.save();
    c.scale(art,art);
    if (!lanes) {
      lanes = new Path2D();
      for (const gate of gates) {
        let p = gate;
        const start=point(X(p),Y(p));
        lanes.moveTo(start.x,start.y);
        while (p!==END && field[p]>0) {
          p=routeStep(field,p);
          const next=point(X(p),Y(p));
          lanes.lineTo(next.x,next.y);
        }
      }
    }
    c.strokeStyle='#dac2ff2c';c.lineWidth=30;c.stroke(lanes);
    c.strokeStyle='#483e8544';c.lineWidth=27;c.stroke(lanes);
    c.setLineDash([2,12]);
    c.lineDashOffset=-time*12;
    c.strokeStyle='#fff0e054';
    c.lineWidth=2.6; c.stroke(lanes);
    c.setLineDash([]);
    for (const [i,p] of gates.entries()) {
      const gate=point(X(p),Y(p));
      c.save();
      c.translate(gate.x,gate.y-48);
      portal(c,0,time+i*0.45,queue[0]?.gate===p||phase==='ready');
      if (phase==='ready') ghost(c,0,55,previewKinds[i],time+i,0.96);
      c.restore();
    }
    for (let i=0;i<sw*sh/11000;i++) {
      const x=(i*89+15)%sw+Math.cos(i+time)*5, y=(i*39)%sh+Math.sin(time+i*17)*9;
      c.globalAlpha=0.2+Math.sin(i+time*2)*0.2;
      sparkle(c,x,y,3+i%3,'#deeaff');
    }
    c.globalAlpha=1;
    if (waypoint) {
      const mark=point(waypoint.x,waypoint.y);
      const mage=point(hero.x,hero.y);
      c.save();
      c.setLineDash([1,9]); c.lineDashOffset=-time*30;
      c.beginPath(); c.moveTo(mage.x,mage.y); c.lineTo(mark.x,mark.y);
      paint(c,null,'#fff7bdad',3);
      c.restore();
      oval(c,mark.x,mark.y,14,8,'#fbd16a40','#fff29c',2);
      star(c,mark.x,mark.y-9+3*Math.sin(time*7),9,'#ffde68',ink,1.6);
    }
    const base=point(240,432);
    c.save();
    c.translate(base.x-240,base.y-432);
    crystal(c,time,hp,hit,healed,recovered,reduced);
    c.restore();
    const preview=previewTower();
    if(preview&&!preview.locked){
      const {segments}=coverage(preview);
      c.save();c.lineCap='round';c.beginPath();
      for(const [x,y,u,v] of segments){const a=point(x,y),b=point(u,v);c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);}
      c.strokeStyle='#05464c99';c.lineWidth=10;c.stroke();
      c.strokeStyle=stance==='star'?'#ffe982':'#82fffa';c.lineWidth=4;c.stroke();c.restore();
    }
    for (const t of towers) {
      const q=point(t.x,t.y);
      if (t.glow>0 || (t===preview && !t.locked)) {
        c.globalAlpha=t===preview?1:Math.min(t.glow*2,1);
        const stats=spires[t===preview?Math.min(3,t.tier+1):t.tier];
        const rad=stats.reach;
        oval(c,q.x,q.y,rad*ax,rad*ay,'#89f7ff16','#94f2ff93',2);
        if(t===preview && t.tier && t.tier<3) {
          c.save();c.setLineDash([6,6]);
          oval(c,q.x,q.y,spires[t.tier].reach*ax,spires[t.tier].reach*ay,null,'#ffd88499',1.8);
          c.restore();
        }
        c.globalAlpha=1;
      }
      tower(c,{...t,...q},time,shards,stance==='frost');
    }
    for (const f of foes) {
      if (!f.hp) continue;
      const q=point(f.x,f.y);
      if (f.type==='wisp' && f.age%2.8>2.2) {
        const next=point(X(f.next),Y(f.next));
        const a=Math.atan2(next.y-q.y,next.x-q.x);
        for(let i=1;i<5;i++) {
          sparkle(c,q.x-Math.cos(a)*i*9,q.y-Math.sin(a)*i*9,9-i,'#7afff2');
        }
        aura(c,q.x,q.y,37,'#31ededaa');
      }
      if (f.type==='royal' && level>=37) {
        const boost=dist(f,hero)<88;
        oval(c,q.x,q.y,88*ax,88*ay,boost?'#ffe8891c':'#ff9e9e0e',boost?'#ffe889bf':'#ff9e9e6e',1.8);
        if (boost) aura(c,q.x,q.y-2,58,'#ffbd26cd');
      }
      if (f.chill && !freeze) {
        oval(c,q.x,q.y+2,22*f.spec.size,9*f.spec.size,'#68efffa4','#bdffff',1.7);
        snowflake(c,q.x+12*f.spec.size,q.y-13,9);
      }
      ghost(c,q.x,q.y,f.type,freeze?0:time+f.seed,f.spec.size,f.lit);
      if (freeze) {
        // Transparent facets leave the silhouette and health bar readable.
        const thaw=reduced?1:clamp(freeze/.35,0,1);
        const grow=reduced?1:clamp((5-freeze)/.18,.1,1);
        c.save();c.translate(q.x,q.y-8);c.scale(f.spec.size,f.spec.size);
        c.globalAlpha=thaw;
        c.translate(0,23*(1-grow));c.scale(1,grow);
        poly(c,[-23,13,-21,-14,-7,-24,15,-22,24,-7,21,16,5,24,-11,22],
          grad(c,-24,23,'#cdffff44','#4dddf42f','#2693e99f'),'#bdfbff',2);
        poly(c,[-21,-14,-7,-24,15,-22,-12,-11,-23,13],'#edffff8f');
        poly(c,[21,16,5,24,-11,22,7,11,24,-7],'#6efcff91');
        snowflake(c,16,-15,10);
        if(!reduced&&freeze<.6) {
          c.beginPath();c.moveTo(-20,-12);c.lineTo(-9,-5);c.lineTo(-12,3);c.lineTo(2,12);
          paint(c,null,'#e3ffff',1.6);
        }
        c.restore();
      }
    }
    for (const f of foes) {
      if (f.hp>0 && (f.hp<f.max||f.type==='royal'||f===focus)) {
        const q=point(f.x,f.y);
        if(f===focus){
          const ready=dist(hero,f)<=136||towers.some(t=>t.tier&&dist(t,f)<=spires[t.tier].reach);
          const tint=ready?'#ffda50':'#fffbda';
          const r=(27+(reduced?0:2*Math.sin(time*7)))*f.spec.size;
          c.save();c.translate(q.x,q.y-6*f.spec.size);
          c.rotate(reduced?0:time*.7);
          for(let j=0;j<4;j++){
            c.rotate(Math.PI/2);
            c.beginPath();c.arc(0,0,r,-.4,.4);
            paint(c,null,'#502063',5);paint(c,null,tint,2.4);
            sparkle(c,r,0,ready?6:4,'#fff9bc');
          }
          c.restore();
          if(ready)star(c,q.x+23*f.spec.size,Math.max(9,q.y-37*f.spec.size),7,tint,'#803843',1.4);
        }
        bar(c,q.x,Math.max(6,q.y-37*f.spec.size),34*f.spec.size,f.hp/f.max,f===focus?'#ffce52':'#ff6e92');
      }
    }
    if (drag?.moving) {
      c.save();
      c.scale(stick/art,stick/art);
      const padX=drag.x/stick, padY=drag.y/stick;
      const len=Math.max(1,Math.hypot(drag.dx,drag.dy)/(33*stick));
      const dx=drag.dx/stick/len, dy=drag.dy/stick/len;
      oval(c,padX,padY,38,38,'#150e513b','#ffffffad',2);
      if (dx || dy) {
        c.beginPath();c.moveTo(padX,padY);c.lineTo(padX+dx,padY+dy);
        paint(c,null,'#adf5ffaa',5);
      }
      oval(c,padX+dx,padY+dy,14,14,'#87d7ff8a','#fff',2.2);
      c.restore();
    }
    const mage=mageAnchor();
    if (direction!==null) {
      c.save();c.translate(mage.x,mage.y);c.rotate(direction);
      const lead=52+Math.sin(time*9)*3;
      poly(c,[lead,-9,lead+11,0,lead,9,lead+4,0],'#fff499','#854a47',1.6);
      c.restore();
    }
    if (Math.hypot(lift.x,lift.y)>3) {
      oval(c,mage.x,mage.y,23,9,'#723ce049','#ffeb89',1.5);
      c.beginPath(); c.moveTo(mage.x,mage.y); c.lineTo(mage.x+lift.x,mage.y+lift.y+9);
      paint(c,null,'#ffeb99a1',2);
      mage.x+=lift.x; mage.y+=lift.y;
      oval(c,mage.x,mage.y+10,30,11,'#a189ffbb','#ffe888',2);
      sparkle(c,mage.x-28,mage.y+7,7,'#fffea8');
    }
    corgi(c,{...hero,x:mage.x,y:mage.y,
      face:wide?hero.faceY:hero.face},time);
    if (level>=25) {
      for(let i=0;i<4;i++) {
        const charged=i<hero.charges;
        star(c,mage.x+i*10-15,mage.y+18,5,charged?'#ffde5f':'#4a347c',charged?'#fff29b':'#a598d7',1.1);
      }
    }
    for (const b of bolts) {
      // Preserve combat timing while keeping the visible origin on the wand.
      const q=point(b.x,b.y), target=point(b.target.x,b.target.y);
      const offset=point(b.self?b.face*30:0,b.self?-25:-34);
      q.x+=((b.self?(wide?b.faceY:b.face)*30:0)-offset.x)*b.weight;
      q.y+=((b.self?-25:-34)-offset.y)*b.weight;
      if (b.self) {q.x+=lift.x*b.weight; q.y+=lift.y*b.weight;}
      const angle=Math.atan2(target.y-q.y,target.x-q.x);
      const color=b.chain?'#b199ff':b.frost?'#8dffff':b.self?'#ffe166':'#ffa649';
      aura(c,q.x,q.y,b.power===33?29:19,b.chain?'#c965ffdb':b.frost?'#70ebffb8':'#ffbb39ab');
      for (let i=3;i>=0;i--) {
        oval(c,q.x-i*5*Math.cos(angle),q.y-i*5*Math.sin(angle),6-i,6-i,i?color:'#fff');
      }
      if (b.self) sparkle(c,q.x,q.y,b.chain?16:10,'#fffdf5');
      else if (b.frost) snowflake(c,q.x,q.y,9);
      else star(c,q.x,q.y,8,'#fff69a');
    }
    for(const effect of impacts){
      const q=point(effect.x,effect.y);
      const remaining=effect.life/0.22;
      c.save();c.translate(q.x,q.y-6);
      c.globalAlpha=remaining;
      aura(c,0,0,36,effect.color+'ac');
      oval(c,0,0,30*(1-remaining),30*(1-remaining),null,effect.color,2.5);
      for(let i=0;i<7;i++){
        c.rotate(2*Math.PI/7);
        const d=19-11*remaining;
        poly(c,[d,-2,d+11+remaining*5,0,d,2],i%2===0?'#fff':effect.color);
      }
      c.restore();
    }
    if(flash){
      const p=1-flash/.46;
      c.save();c.globalAlpha=(1-p)**1.3;
      for(const target of lightHits){
        const {x,y}=point(target.x,target.y);
        aura(c,x,y-8,47,'#ffd864c8');
        if(!reduced){
          // The burst marks the exact hit in portrait and on the rotated field.
          const len=68*(1-p);
          poly(c,[x-8,y-7-len,x+5,y-7,x-5,y-7],grad(c,y-8-len,y-7,'#ffe58700','#fffdda'));
          for(let j=0;j<6;j++){
            const a=j*Math.PI/3+p*.64,d=15+29*p;
            sparkle(c,x+d*Math.cos(a),y-8+d*Math.sin(a),8*(1-p),'#fffddd');
          }
        }
        sparkle(c,x,y-8,reduced?14:26*(1-p),'#fff8b6');
      }
      c.restore();
    }
    for (const bolt of arcs) {
      const a=point(bolt.x,bolt.y), b=point(bolt.endX,bolt.endY);
      c.globalAlpha=Math.min(1,bolt.life*9);
      c.beginPath(); c.moveTo(a.x,a.y);
      for (let i=1;i<7;i++) {
        const offset=(i%2?1:-1)*7;
        c.lineTo(a.x+(b.x-a.x)*i/7+offset,a.y+(b.y-a.y)*i/7-offset);
      }
      c.lineTo(b.x,b.y);
      paint(c,null,'#c57bff99',10);
      paint(c,null,'#f5bbff',5);
      paint(c,null,'#fff',2);
      sparkle(c,b.x,b.y,14,'#ffa5ff');
    }
    for (const p of particles) {
      c.globalAlpha=p.life/p.max;
      if (p.ring) {
        const q=point(p.x,p.y);
        const rad=p.size*(1-p.life/p.max);
        c.save();c.globalCompositeOperation='lighter';
        oval(c,q.x,q.y,rad*ax,rad*ay,null,p.color+'40',11);
        oval(c,q.x,q.y,rad*ax,rad*ay,null,p.color,3);
        if(p.size>=60)for(let i=0;i<8;i++){
          const a=i*Math.PI/4+p.life*2;
          sparkle(c,q.x+Math.cos(a)*rad*ax,q.y+Math.sin(a)*rad*ay,6*p.life/p.max,'#fff9d0');
        }
        c.restore();
      } else {
        const q=point(p.ox,p.oy);
        sparkle(c,q.x+p.x-p.ox,q.y+p.y-p.oy,p.size,p.color);
      }
    }
    for (const n of texts) {
      const q=point(n.x,n.y);
      c.globalAlpha=Math.min(n.life*4,1);
      label(c,n.label,clamp(q.x,40,sw-40),Math.max(12,q.y+n.offset-20-55*(0.85-n.life)),19,n.color,'#201950',4);
    }
    c.restore();
    if (freeze || hit) {
      c.save();c.scale(w/480,h/560);
      const vignette=c.createRadialGradient(240,270,145,240,270,297);
      vignette.addColorStop(0,'transparent');
      vignette.addColorStop(1,freeze?'#5feeff9e':'#ff59967e');
      c.fillStyle=vignette;
      c.fillRect(0,0,480,560);
      c.restore();
    }
    drawControls(c);
    const [bankX,bankY]=screenPoint(46,519);
    for(const p of loot) {
      const q=point(p.x,p.y),u=1-p.life/0.62,v=u*u;
      const x=q.x*art*(1-v)+bankX*v;
      const y=q.y*art*(1-v)+bankY*v-Math.sin(u*Math.PI)*46*view.ui;
      aura(c,x,y,22*view.ui,'#91eaffae');
      gem(c,x,y,(8+4*u)*view.ui);
    }
    c.restore();
  }
  function drawControls(c) {
    const {w,ui,inline,controlX,controlY}=view;
    const start=phase==='ready'||phase==='rest';
    const left=inline?0:controlX;
    const compact=!start && !inline;
    c.save();c.translate(left,controlY);c.scale(ui,ui);
    plaque(c,compact?7:13,492,compact?105:149,53);
    const gx=compact?33:46;
    aura(c,gx,518,27,'#3bb8ffae');
    gem(c,gx,518,compact?14:17);
    sparkle(c,gx-6,508,4+2*Math.sin(3*time),'#fff');
    label(c,String(shards),compact?75:106,519,compact?23:27,'#f8fdff','#130b47',3);
    c.restore();
    c.save();c.translate(controlX,controlY);c.scale(ui,ui);
    if (start) {
      const ready=phase==='ready';
      box(c,190,494,272,55,26,'#6f2e25','#22103e',3);
      box(c,190,491,272,55,25,grad(c,491,546,'#fff4ad','#ffc543','#d96c19'),'#fee698',2);
      box(c,192,489,268,52,24,grad(c,489,541,'#fffab8','#ffe550','#ffba19','#ffa51a'),'#fffcc4',2.4);
      box(c,201,493,249,17,14,grad(c,493,510,'#fff9d4bb','#fffbef1c'));
      oval(c,221,515,18,18,grad(c,498,532,'#a44110','#db6710'),'#ffe97b',2);
      poly(c,[216,505,216,525,231,515],'#fff9bf');
      sparkle(c,443,496,5+1.5*Math.sin(time*3),'#fff');
      const text=ready ? tr('Start wave','开始战斗') : tr('Next wave in ','下一波 ')+Math.ceil(spawnTime)+'s';
      label(c,text,345,518,ready?25:22,'#ffed8e');
      label(c,text,345,516,ready?25:22,'#742b13');
      const hintX=inline?(w/2-controlX)/ui-60:240;
      const hint=towers.some(t=>t.tier)?tr('Tap to upgrade · Hold to preview','长按塔预览 · 轻点升级')
        : tr('Tap + to build   ·   Drag to move','点击 + 建塔   ·   拖动移动');
      if (!previewTower()) label(c,hint,hintX,inline?519:471,inline?20:17,'#fff2d7','#282053',4);
    } else {
      const remain=queue.length+foes.length;
      const x=inline?300:368, width=inline?161:105;
      plaque(c,x,492,width,53);
      if (freeze) snowflake(c,x+27,518,15);
      else ghost(c,x+25,524,'ink',time,0.78);
      label(c,freeze ? Math.ceil(freeze)+'s' : (inline?'× ':'')+remain,x+width*0.66,518,23,freeze?'#81faff':'#f6e5ff');
      if (waveTotal) {
        box(c,x+15,535,width-30,5,2.5,'#4e3b77');
        const progress=freeze?freeze/5:clamp(1-remain/waveTotal,0,1);
        if(progress>0)box(c,x+15,535,(width-30)*progress,5,2.5,freeze?'#9cffff':'#ffd873');
      }
      c.translate((w/2-controlX)/ui-240,0);
      plaque(c,121,488,238,62);
      for(const [id,{x:cx}] of Object.entries(stances)) {
        const frost=id==='frost',selected=stance===id;
        const fill=frost?grad(c,492,545,'#bbffff','#4ce4ff','#45a1ff')
          :grad(c,492,545,'#fff7ad','#ffda46','#ff9b29');
        if (selected) {
          box(c,cx-54,496,108,50,19,frost?'#2363ae':'#bf5c2a');
          box(c,cx-54,492,108,50,19,fill,frost?'#ccffff':'#fff6a9',2);
          box(c,cx-49,495,98,14,11,grad(c,495,509,'#ffffffa0','#ffffff15'));
        }
        if (frost) snowflake(c,cx-31,518,14);
        else cutStar(c,cx-31,518,15);
        const caption=frost?tr('Frost','霜环'):tr('Star','星火');
        label(c,caption,cx+15,520,20,selected?(frost?'#143270':'#733309'):'#e4d9ff');
      }
    }
    c.restore();
    const t=previewTower();
    let description=!start && tipTime>0?tip:null;
    if (t) {
      const n=Math.min(3,t.tier+1);
      const power=stance==='frost'?Math.ceil(spires[n].power*0.75):spires[n].power;
      description=t.locked?tr('Unlocks after wave 1','第 1 波结束后解锁'):
        tr('Lv. ','等级 ')+n+tr('   ·   Power ','   ·   威力 ')+power+'   ·   '+coverage(t).covered+tr('/3 lanes','/3 路');
    }
    if (description) {
      c.save(); c.translate(w/2,controlY+ui*469); c.scale(ui,ui);
      if (!t) c.globalAlpha=Math.min(1,tipTime*6);
      box(c,-177,-16,354,32,16,'#201944ea','#9a85da',1.5);
      label(c,description,0,1,17,'#fff4c8');
      c.restore();
    }
  }
  const boostState=()=>[0,0,freeze>0?[freeze,5]:0];
  return {draw,update,pointer,key,use,state,resize,screenPoint,boostState,multiTouch:true};
}

// Scenery is painted once per viewport. Unit poses and effects remain live.
const ink='#221947', gold='#ffbc40';
function plaque(c,x,y,w,h){
  const r=Math.min(24,h/2);
  box(c,x-1,y+2,w+2,h+1,r,'#140f34b3');
  box(c,x,y,w,h,r,grad(c,y,y+h,'#4b337c','#180f47','#30206c'),
    grad(c,y,y+h,'#f0caff','#ab8fdb','#5d519a'),2);
  box(c,x+3,y+3,w-6,h-6,r-3,null,'#2a164a',1.5);
  box(c,x+7,y+5,w-14,13,9,grad(c,y+5,y+18,'#e0c5ff26','#bda6ff00'));
}
function cutStar(c,x,y,r){
  star(c,x,y,r,grad(c,y-r,y+r,'#fffdbb','#ffdf50','#ff921b'),'#8f4431',1.8);
  star(c,x,y-1,r*0.82,null,'#fffab5',1.2);
  poly(c,[x,y-r*0.85,x,y,x-r*0.3,y-r*0.37],'#fffde1');
  poly(c,[x,y,x+r*0.76,y-r*0.23,x+r*0.39,y+r*0.11],'#ffb51e');
}
function paint(c,fill,stroke,width) {
  if (fill) { c.fillStyle=fill; c.fill(); }
  if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(); }
}
function oval(c,x,y,w,h,fill,stroke,width=1) {
  c.beginPath(); c.ellipse(x,y,w,h,0,0,Math.PI*2); paint(c,fill,stroke,width);
}
function box(c,x,y,w,h,r,fill,stroke,width=1) {
  c.beginPath(); c.roundRect(x,y,w,h,r); paint(c,fill,stroke,width);
}
function poly(c,pts,fill,stroke,width=1) {
  c.beginPath(); c.moveTo(pts[0],pts[1]);
  for (let i=2;i<pts.length;i+=2) c.lineTo(pts[i],pts[i+1]);
  c.closePath(); paint(c,fill,stroke,width);
}
function grad(c,y1,y2,...colors) {
  const g=c.createLinearGradient(0,y1,0,y2);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
}
function aura(c,x,y,r,color) {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);
  g.addColorStop(1,color.slice(0,7)+'00');
  c.fillStyle=g; c.fillRect(x-r,y-r,2*r,2*r);
}
function label(c,text,x,y,size,color,border,thickness) {
  c.font='900 '+size+'px "Nunito", "Arial Rounded MT Bold", "PingFang SC", sans-serif';
  c.textBaseline='middle';
  c.textAlign='center';
  if (border) { c.strokeStyle=border; c.lineWidth=thickness; c.strokeText(text,x,y); }
  c.fillStyle=color; c.fillText(text,x,y);
}
function star(c,x,y,r,color,stroke,width=1) {
  const pts=[];
  for (let i=0;i<10;i++) {
    const a=i*Math.PI/5, d=i%2?r*0.56:r;
    pts.push(x+d*Math.sin(a),y-d*Math.cos(a));
  }
  poly(c,pts,color,stroke,width);
}
function sparkle(c,x,y,r,color) {
  poly(c,[x,y-r,x+r*0.21,y-r*0.23,x+r*0.74,y,x+r*0.21,y+r*0.23,x,y+r,x-r*0.21,y+r*0.23,x-r*0.74,y,x-r*0.21,y-r*0.23],color);
}
function bar(c,x,y,w,ratio,color) {
  box(c,x-w/2-2,y-4,w+4,9,6,ink);
  if (ratio>0) box(c,x-w/2,y-2,w*ratio,5,4,color);
}
function snowflake(c,x,y,r) {
  c.save(); c.translate(x,y); c.scale(r/10,r/10);
  for(const [stroke,width] of [['#1958a5',3],['#daffff',1.7]]) {
    c.beginPath();
    for(let i=0;i<6;i++) {
      c.rotate(Math.PI/3);
      c.moveTo(0,0);c.lineTo(0,-10);c.moveTo(-3,-8);c.lineTo(0,-5);c.lineTo(3,-8);
    }
    paint(c,null,stroke,width);
  }
  c.restore();
}
function gem(c,x,y,r) {
  c.save(); c.translate(x,y); c.scale(r/12,r/12);
  poly(c,[0,-15,11,-5,9,5,0,15,-9,5,-11,-5],'#3786ff','#abfcff',1.4);
  poly(c,[-11,-5,0,-15,0,5],'#86fbff');
  poly(c,[0,-15,11,-5,0,5],'#49dfff');
  poly(c,[0,5,11,-5,9,5,0,15],'#1655dc');
  poly(c,[-11,-5,0,5,-9,5],'#50b8ff');
  poly(c,[0,-15,3,-8,-7,-4],'#fff');
  c.restore();
}
function shrub(c,x,y,r,hue) {
  c.save(); c.translate(x,y); c.scale(r/22,r/22);
  const pal=[['#142956','#24718e','#49bac1'],['#25205d','#4b4495','#8068cc'],['#301c62','#773992','#cc63bc']][hue];
  oval(c,0,3,23,10,'#18103770');
  for (let j=-2;j<=2;j++) {
    c.save(); c.rotate(j*0.64);
    const k=j%2?16:19;
    oval(c,0,-7,9,k,grad(c,-24,4,pal[1],pal[0]),pal[0],1);
    oval(c,0,-k-2,5,3,pal[2]);
    c.restore();
  }
  for (let i=0;i<3;i++) {
    const u=(i-1)*12, v=i%2 ? -9:-5;
    oval(c,u,v,9,8,pal[1]);
    oval(c,u-2,v-3,4,2,pal[2]);
    oval(c,u,v+6,9,6,pal[0]);
  }
  c.restore();
}
function pine(c,x,y,r) {
  c.save(); c.translate(x,y); c.scale(r/30,r/30);
  oval(c,0,0,24,8,'#140c3f88');
  box(c,-6,-22,12,22,4,'#52346a',ink,2);
  for (let i=0;i<3;i++) {
    const w=30-i*5, b=-12-i*15;
    c.beginPath();
    c.moveTo(0,b-36);
    c.quadraticCurveTo(w*0.4,b-15,w,b-3);
    c.quadraticCurveTo(0,b+10,-w,b-3);
    c.quadraticCurveTo(-w*0.4,b-15,0,b-36);
    paint(c,grad(c,b-35,b+2,'#4696c6','#2b538a','#212161'),'#20205c',1.6);
    poly(c,[0,b-35,-w,b-3,-w*0.56,b-11,-w*0.62,b-5,-w*0.31,b-13],'#4a8ac1');
  }
  c.restore();
}
function lantern(c,x,y) {
  c.save(); c.translate(x,y);
  oval(c,0,4,13,6,'#16113b78');
  box(c,-5,-16,10,20,3,'#5e3969',ink,1.5);
  aura(c,0,-22,48,'#ff9d549d');
  box(c,-10,-34,20,22,7,grad(c,-33,-12,'#fff5ae','#ffbf4e','#ee6b48'),'#492259',2);
  box(c,-7,-33,14,20,7,'#fffab0a6');
  sparkle(c,0,-22,8,'#ffffd4');
  poly(c,[-14,-31,0,-40,14,-31,8,-29,-8,-29],grad(c,-40,-29,'#faaf59','#993e62'),ink,1.8);
  oval(c,0,-40,3,3,'#ffd275',ink,1.3);
  box(c,-9,-14,18,4,2,'#e79350',ink,1.4);
  c.restore();
}
function compass(c,x,y,r) {
  c.save(); c.translate(x,y);
  oval(c,0,0,r,r,'#c6acff07','#c1c7ff30',2);
  oval(c,0,0,r-5,r-5,null,'#fff8dd2b');
  for(let i=0;i<8;i++) {
    c.rotate(Math.PI/4);
    poly(c,[0,-r+7,-11,-r*0.26,0,-r*0.36,11,-r*0.26],'#ffefda13','#fff8dd26',1.5);
    sparkle(c,0,-r,5,'#fff9da60');
    oval(c,0,-r+15,2,2,'#ffebcd50');
  }
  c.restore();
}
// All masonry, metal trim and cut amethysts are baked into the scene. Only
// the inner portal light, drifting glints and moving creatures need a redraw.
function amethyst(c,x,y,r,angle=0) {
  c.save(); c.translate(x,y); c.rotate(angle); c.scale(r/10,r/10);
  poly(c,[0,-16,9,-5,7,7,0,14,-7,7,-9,-5],
    grad(c,-16,14,'#fff2ff','#ed88ff','#902ef5','#6621bc'),'#402070',1.8);
  poly(c,[0,-15,0,3,-9,-5],'#ffd4ff');
  poly(c,[0,-15,9,-5,0,3],'#ee91ff');
  poly(c,[0,3,9,-5,7,6,0,14],'#7e3ce4');
  poly(c,[0,-14,6,-5,0,-10,-8,-5],'#fffaff');
  c.restore();
}
function gateArch(c,x,y) {
  c.save(); c.translate(x,y);
  aura(c,0,-7,70,'#ae41ecaa');
  oval(c,0,10,44,16,'#120c4a86');
  c.beginPath(); c.moveTo(-31,0);c.lineTo(-29,-7);
  c.bezierCurveTo(-27,-39,26,-39,29,-7);c.lineTo(31,0);
  paint(c,grad(c,-35,4,'#973bea','#280b50','#190f40'),'#2b134e',9);
  paint(c,null,grad(c,-34,0,'#ffd588','#9952db','#622692'),5.5);
  paint(c,null,'#fff2dc',1);
  for(const sign of [-1,1]) {
    c.save(); c.scale(sign,1);
    amethyst(c,32,-12,8,0.26);
    amethyst(c,40,-5,5.6,0.49);
    poly(c,[24,-6,33,0,42,-3,39,9,24,7],grad(c,-7,9,'#ffe794','#efae4e','#823965'),ink,1.5);
    c.restore();
  }
  amethyst(c,0,-28,7.5);
  c.restore();
}
const biomes=[
  ['#221352','#364499','#161445','#8e74d7'],
  ['#221352','#364499','#161445','#5a97cb'],
  ['#221352','#364499','#161445','#a65ca9'],
  ['#221352','#364499','#161445','#567ac2'],
  ['#081b52','#275ab1','#102954','#3d9daa'],
  ['#1f285f','#3765ad','#243455','#68a6d8'],
  ['#162e51','#225e6a','#192951','#508680'],
  ['#163759','#146874','#292c5c','#5488a7'],
  ['#421d54','#80385b','#2a245a','#b75a5a'],
  ['#301a54','#853a54','#381e55','#b37966'],
  ['#29155b','#53468a','#26145c','#8963c1'],
  ['#392458','#613d9f','#20255d','#be70a3'],
  ['#160b47','#56258b','#130d54','#7e47b3']
];
function scenery(c,walls,map,view) {
  const {ax,ay,art,point,wide}=view;
  const w=view.w/art, h=view.h/art, floor=view.fieldH/art;
  c.lineJoin='round'; c.lineCap='round';
  const random=rng(123+map);
  const [top,middle,bottom,glow]=biomes[map];
  c.fillStyle=grad(c,0,h,top,middle,bottom);
  c.fillRect(0,0,w,h);
  c.save(); c.scale(w/480,h/560);
  aura(c,240,260,420,glow);
  c.restore();
  const stone=rng(917+map);
  for (let j=-1;j<h/34;j++) {
    for (let i=-1;i<w/46;i++) {
      const x=i*46+(j%2)*23, y=j*34;
      const tint=stone()<0.5?'#53278612':'#cba1ff0c';
      box(c,x,y+1,45.5,33.5,6,'#1a11432b');
      box(c,x,y,45.5,32.5,6,grad(c,y,y+32,'#c6c5ff1e',tint,'#4222770a'));
      c.beginPath(); c.moveTo(x+1,y+13);c.quadraticCurveTo(x+1,y+1,x+6,y+1);c.lineTo(x+37,y+1);
      paint(c,null,'#e5ceff24',1.1);
      if (stone()<0.09) {
        poly(c,[x+18,y+2,x+22,y+9,x+21,y+11,x+26,y+17,x+19,y+12,x+20,y+9],'#21114f21');
      } else if (stone()<0.14) {
        poly(c,[x+23,y+9,x+29,y+16,x+23,y+23,x+17,y+16],null,'#dec0ff21',1);
        sparkle(c,x+23,y+16,4,'#ede2ff44');
      }
    }
  }
  for (let i=0;i<w*h/1600;i++) {
    const x=random()*w,y=random()*h;
    oval(c,x,y,random()*2.6+0.5,1,'#d2b9ff35');
  }
  c.save(); c.scale(w/480,h/560);
  const shade=c.createRadialGradient(240,248,128,240,252,286);
  shade.addColorStop(0,'#17114500');shade.addColorStop(1,'#171145bb');
  c.fillStyle=shade;
  c.fillRect(0,0,480,560);
  c.restore();
  const cross=point(240,298);
  aura(c,cross.x,cross.y,128,'#9972ec42');
  compass(c,cross.x,cross.y,72);
  // Moon altar, etched concentric rings and inlaid stars.
  const base=point(240,432);
  aura(c,base.x,base.y,120,'#57eaff5a');
  for (const [r,pen] of [[100,2],[93,1],[80,4],[58,1]]) {
    oval(c,base.x,base.y-5,r,r*0.6,null,'#99dcff5e',pen);
  }
  for (let i=0;i<12;i++) {
    const a=i*Math.PI/6;
    sparkle(c,base.x+Math.cos(a)*93,base.y-5+Math.sin(a)*56,8,'#b4efff94');
  }
  for(const sign of [-1,1]) {
    const x=base.x+sign*66;
    oval(c,x,base.y-2,16,7,'#1e145774');
    amethyst(c,x,base.y-14,8,sign*0.18);
    amethyst(c,x+sign*11,base.y-8,4.5,sign*0.44);
  }
  for (let x=-5;x<w+24;x+=24) shrub(c,x,13,random()*16+15,1);
  for (let x=0;x<w+50;x+=60) pine(c,x+random()*20,22+random()*14,24+random()*12);
  for (const x of [8,w-8]) {
    for (let y=10;y<h+20;y+=33) shrub(c,x+random()*7,y,23+random()*10,1);
    for (let y=90;y<h+30;y+=111) pine(c,x,y,37);
    for (let y=80;y<h+20;y+=49) shrub(c,x+random()*9,y,14+random()*12,random()>0.25?0:2);
  }
  for (const unit of [44,435,176,305]) {
    const {x,y}=point(unit,56);
    shrub(c,x,y,23,0);
    shrub(c,x-12,y+7,10,2);
  }
  // Paired guiding lights bracket the changing lanes rather than the UI.
  for (const unit of [22,458]) {
    for (const depth of (wide?[176,410]:[196,380])) {
      const q=point(unit,depth);
      lantern(c,q.x,Math.max(44,q.y));
    }
  }
  for (const x of [0,w-95]) {
    pine(c,x+55,floor-20,41);
    for (let i=0;i<12;i++) shrub(c,x+random()*90,floor-27+i*4,11+random()*22,random()<0.5?2:0);
  }
  // Keep the bottom edge in the same scene behind the shard and wave controls.
  for (let x=0;x<w+30;x+=28) {
    shrub(c,x,h+4,26+random()*18,1);
    if (wide && random()<0.58) shrub(c,x,h-14,14+random()*16,0);
  }
  for (let i=0;i<(w+h)/8;i++) {
    const x=(i%2?w-10:10)+(random()-0.5)*49, y=random()*h;
    const color=i%3===0?'#ffe889':'#d597ff';
    oval(c,x,y,1.7,1.7,color);
    if (i%3===0) aura(c,x,y,10,'#ffdf69ac');
  }
  for (const p of gates) {
    const q=point(X(p),Y(p));
    gateArch(c,q.x,q.y);
  }
  for (const p of walls) {
    const {x,y}=point(X(p),Y(p));
    const a=16*ax,b=16*ay;
    box(c,x-a-1,y-b+7,2*a+2,2*b,6,'#16133e66');
    box(c,x-a,y-b,2*a,2*b,5,grad(c,y-b,y+b,'#7954a4','#493878','#261d60'),ink,2);
    box(c,x-a,y-b-5,2*a,2*b-7,6,grad(c,y-b-5,y+b-12,'#b19be6','#8773be','#6957a2'),'#413577',2);
    box(c,x-a+2.5,y-b-3,2*a-5,2*b-12,4,null,'#ddd0ff55',1);
    box(c,x-a+3,y+b-14,2*a-6,2,2,'#bca9eb');
    if (a>26) {
      for(const side of [-1,1]){
        const px=x+side*(a-9);
        oval(c,px,y-6,4,3.7,'#544a8d','#b9a2df',1);
        sparkle(c,px,y-6,3,'#ffeab4');
      }
    }
    if (p%2===0) {
      shrub(c,x-4,y-6,11,0);
      const petals=map>=8 && map<=9?'#ffc474':'#ff95db';
      for (let i=0;i<5;i++) {
        const angle=i*Math.PI*2/5;
        oval(c,x+4+3*Math.cos(angle),y-10+3*Math.sin(angle),2.6,2.6,petals);
      }
      oval(c,x+4,y-10,2.3,2.3,'#ffe994');
    }
    else {
      sparkle(c,x,y+b-6,5,'#ffca63');
      poly(c,[x-11,y-14,x-3,y-9,x-9,y-9],'#7563b3');
    }
  }
  c.fillStyle=grad(c,floor-17,h,'#170b4100','#140c4480','#14092fe8');
  c.fillRect(0,floor-17,w,h-floor+17);
}
function portal(c,x,time,lit) {
  const col=lit?'#ff8af7':'#b879ff';
  aura(c,x,48,46+Math.sin(time*3)*4,lit?'#f752ffba':'#bb6eff54');
  oval(c,x,52,36,15,'#3a1f67','#bf83ff',2);
  oval(c,x,48,32,13,'#211036',col,3);
  oval(c,x,49,28,10,'#37104e','#8538f6',1.6);
  c.save();
  c.translate(x,48); c.scale(1,0.42);
  for(let i=0;i<3;i++) {
    const a=time*2+i*2.09;
    c.beginPath(); c.arc(0,0,32,a,a+0.86);
    paint(c,null,'#fff7ff',3);
    c.beginPath(); c.arc(0,0,22,-a,-a+1.55);
    paint(c,null,'#bf63ff',3);
  }
  c.restore();
  for(let i=0;i<7;i++) {
    const t=(time+i*0.21+x)%1;
    c.globalAlpha=1-t;
    sparkle(c,x+Math.cos(i*3.75)*25,50-33*t,3.6,col);
  }
  c.globalAlpha=1;
}
function pedestal(c,r,tint) {
  oval(c,0,9,r+6,r*0.45,'#17103e9e');
  oval(c,0,5,r+2,r*0.48,grad(c,0,19,'#7156a2','#372855','#231947'),ink,2);
  oval(c,0,1,r+1,r*0.46,grad(c,-8,13,'#ffe094','#9b4b4d','#eca546'),'#3f254c',2);
  oval(c,0,-3,r,r*0.45,grad(c,-15,11,'#fffac1','#df8a2c','#ffdc78'),'#ffed9e',1);
  oval(c,0,-3,r-4,r*0.35,tint,'#442865',1.5);
  oval(c,0,-3,r-7,r*0.29,null,'#d9c8ff88',1);
  if (r>40) return; // The main pedestal has a separate inlaid health gauge.
  for (let i=-1;i<2;i++) {
    const x=i*r*0.79,y=r*0.47-Math.abs(i)*5;
    poly(c,[x,y-6,x+4,y,x,y+5,x-4,y],'#57d3ff','#ffdb80',1.4);
  }
}
function crystal(c,time,hp,hit,healed,recovered,reduced) {
  c.save();
  c.translate(240,432);
  const pulse=Math.sin(time*3);
  const col=healed?'#73ffa1':hit?'#ff709b':'#68f5ff';
  aura(c,0,-26,87,col+'ae');
  pedestal(c,44,'#32438c');
  oval(c,0,-8,34,15,'#3558a1',gold,3);
  oval(c,0,-11,27,11,'#58d8ff','#c4faff',2);
  for (const dir of [-1,1]) {
    c.save(); c.scale(dir,1);
    poly(c,[11,-9,24,-22,36,-40,34,-15,23,-2],grad(c,-30,0,'#fff1a4',gold,'#db6a28'),'#683669',2);
    poly(c,[15,-8,29,-29,23,-8],'#fff4a8');
    c.restore();
  }
  c.translate(0,-41+pulse*3);
  aura(c,0,0,57,col+'d8');
  poly(c,[0,-33,22,-7,19,10,0,32,-19,10,-22,-7],grad(c,-26,24,'#d3ffff','#00dfef','#2a6aff'),'#e5ffff',2.5);
  poly(c,[0,-33,0,8,-22,-7],'#8affff');
  poly(c,[0,8,22,-7,19,10,0,32],'#096bdf');
  poly(c,[-22,-7,0,8,0,32],'#59c4ff');
  poly(c,[0,-33,22,-7,0,-14,-22,-7],'#f3ffff');
  poly(c,[0,-29,9,-16,0,-21,-10,-16],'#8ffff7');
  poly(c,[0,-14,14,-7,0,8,-14,-7],grad(c,-14,8,'#ddffff','#00f3ff','#41b3ff'));
  poly(c,[0,8,0,32,10,5],'#6dd8ffb5');
  poly(c,[0,8,0,32,-10,4],'#dcffff8b');
  sparkle(c,-4,-4,12,'#fff');
  for (let i=0;i<5;i++) {
    const a=time*1.3+i*1.26;
    sparkle(c,Math.cos(a)*33,Math.sin(a)*26,4+Math.cos(a*3)*3,'#e9ffff');
  }
  c.restore();
  box(c,197,440,86,12,6,'#211741','#ffe098',1.4);
  if (hp>0) {
    const fill=hp>30?grad(c,442,450,'#e2fffd','#49ffce','#12c48d')
      :grad(c,442,450,'#ffdbad','#ff707e','#da3567');
    box(c,200,443,80*hp/100,6,3,fill);
    if(healed){
      const f=healed/.9;
      c.save();c.globalAlpha=Math.min(1,f*3);
      const gain=Math.min(hp,recovered)*.8;
      box(c,200+hp*.8-gain,443,gain,6,3,'#e1ffb5');
      if(!reduced)for(let i=0;i<6;i++){
        const p=(1-f)*1.4-i*.085;if(p<0||p>1)continue;
        const x=240+(i%2?1:-1)*(39+Math.sin(p*5+i)*11);
        const y=430-67*p;
        c.globalAlpha=Math.sin(p*Math.PI);
        aura(c,x,y,18,'#47ffbbbd');
        box(c,x-2,y-7,4,14,1,'#d9fff2');box(c,x-7,y-2,14,4,1,'#d9fff2');
      }
      c.restore();
    }
  }
  for (const x of [197,283]) {
    poly(c,[x,440,x+5,446,x,452,x-5,446],'#ffda68','#784154',1.2);
    sparkle(c,x,446,3,'#fffad4');
  }
}
function tower(c,t,time,shards,frost) {
  c.save(); c.translate(t.x,t.y);
  const tier=t.tier, afford=shards>=price[tier], enabled=!t.locked && afford;
  if (t.surge>0) {
    const elapsed=0.86-t.surge;
    const pop=Math.sin(Math.min(1,elapsed/0.37)*Math.PI);
    c.scale(1+pop*0.09,1+pop*0.14);
    aura(c,0,-25,72,'#ffe5679e');
  }
  if (enabled) aura(c,0,-8,53,'#47ffdf77');
  pedestal(c,32,t.locked?'#494472':'#294478');
  if (t.locked) {
    box(c,-8,-29,16,19,8,null,ink,8);
    box(c,-8,-29,16,19,8,null,'#c7bddf',4);
    box(c,-15,-20,30,22,6,grad(c,-20,2,'#f3ebff','#bca9eb','#7263a8'),ink,2.5);
    box(c,-12,-18,24,4,2,'#fff9');
    oval(c,0,-11,4,4,'#403362'); box(c,-2,-10,4,7,2,'#403362');
  } else if (!tier) {
    const v=enabled?Math.sin(time*4)*2:0;
    c.translate(0,v);
    oval(c,0,-15,23,23,'#15575a','#242050',2.8);
    oval(c,0,-18,22,22,enabled?grad(c,-39,6,'#b8ff90','#2be58e','#00b692','#067b78'):'#7867a9',enabled?'#e5ffce':'#bdb1e9',2);
    oval(c,0,-27,16,8,grad(c,-36,-20,'#ffffffa9','#ffffff0b'));
    box(c,-4.5,-30,9,27,2,'#086e7766');box(c,-13.5,-21,27,9,2,'#086e7766');
    box(c,-4.5,-32,9,27,2,'#fff'); box(c,-13.5,-23,27,9,2,'#fff');
    if (enabled) sparkle(c,-14,-33,5+2*Math.cos(time*3),'#fff');
    c.translate(0,-v);
  } else {
    aura(c,0,-32,50,frost?'#76efff78':'#ffb33888');
    const top=-34-4*tier;
    poly(c,[-18,-3,-11,top,11,top,18,-3],grad(c,top,-3,'#9275bd','#392c86','#261c69'),'#241956',2);
    poly(c,[-7,-4,-4,top,0,top,0,-4],'#9789d5');
    for(const d of [-1,1]){
      poly(c,[d*17,-6,d*11,top+6,d*8,top+6,d*12,-6],grad(c,top,-6,'#d8752c','#ffe19a','#c76f39'));
      if(tier>1) poly(c,[d*10,top+8,d*22,top-4,d*21,top+7,d*13,top+14],'#ffc757','#703347',1.4);
    }
    oval(c,0,-6,19,5,gold,'#45206b',2);
    oval(c,0,top+8,21,7,gold,'#40206a',2);
    oval(c,0,top+6,17,6,'#43baff','#fffaad',2);
    const crystalY=top-6+Math.sin(time*4+t.x)*2;
    if (t.cast>0) {
      aura(c,0,crystalY,30+45*t.cast,frost?'#aaffffdd':'#ffda76df');
      sparkle(c,0,crystalY,20+30*t.cast,'#fffca9');
    }
    if (frost) {
      gem(c,0,crystalY,12+tier);
      snowflake(c,0,crystalY,9);
    } else {
      cutStar(c,0,crystalY,16+tier);
    }
    sparkle(c,10,top-13,6,'#fff');
    for (let i=0;i<tier;i++) star(c,14*(i-(tier-1)/2),-17,7,'#ffe468','#612c45',1.5);
  }
  if (!t.locked && tier<3) {
    const left=tier?-40:-30;
    box(c,left,10,-2*left,25,12,'#17113aa6');
    box(c,left,8,-2*left,25,12,grad(c,8,33,'#423377','#231d50'),afford?'#9eeaff':'#8477aa',1.5);
    if (tier) poly(c,[-34,23,-26,15,-18,23,-18,28,-26,20,-34,28],afford?'#93ffc5':'#a492c7');
    gem(c,left+(tier?34:16),20,6.7);
    label(c,String(price[tier]),tier?17:9,21,17,afford?'#fff':'#cdabcc');
  }
  if (t.surge>0) {
    c.globalAlpha=Math.min(1,t.surge*4);
    const y=t.y<110 ? 0 : -78-13*(0.86-t.surge);
    box(c,-27,y-12,54,24,12,'#463465','#ffe683',1.6);
    label(c,'Lv. '+tier,0,y+1,15,'#ffe881');
  }
  c.restore();
}
const shadowColors={
  ink:['#a468e1','#32206a','#ffc4eb'],
  bat:['#fa74c7','#702480','#ffbaf4'],
  armor:['#7c8ac9','#413680','#ccfcff'],
  royal:['#fe685a','#4d1649','#ffdb5f'],
  bloom:['#8ff7c0','#116a71','#aeffca'],
  wisp:['#90f5ff','#1868ca','#82ffff'],
  bud:['#ffbf5c','#c3424c','#ffcf54'],
  seed:['#ffd45b','#da3f29','#fff3a2']
};
function ghost(c,x,y,type,time,size,lit) {
  const boss=type==='royal',bat=type==='bat',armor=type==='armor';
  c.save(); c.translate(x,y); c.scale(size,size);
  oval(c,0,5,18,6,'#120e367b');
  c.translate(0,Math.sin(time*5)*2-7);
  if (lit>0) {
    const squash=0.19*Math.sin(lit*Math.PI/0.15);
    c.scale(1+squash,1-squash);
    c.rotate(Math.sin(65*lit)*lit);
  }
  const pal=shadowColors[type];
  if (type==='bloom') {
    c.save(); c.translate(0,-4); c.rotate(time*0.6);
    for (let i=0;i<8;i++) {
      c.rotate(Math.PI/4);
      oval(c,0,-18,8,10,grad(c,-28,-9,'#a8ffd1','#26b288'),ink,1.6);
      oval(c,0,-23,3,2,'#e2fff1');
    }
    c.restore();
  }
  for (const sign of [-1,1]) {
    c.save(); c.scale(sign,1);
    if (bat) {
      c.translate(12,0); c.rotate(Math.sin(time*15)*0.45);
      poly(c,[0,-8,15,-18,23,-15,17,-10,19,-3,11,-5,11,2,0,6],'#b745ad',ink,2);
    } else if (type==='wisp') {
      c.translate(11,-8); c.rotate(Math.sin(time*11)*0.15);
      poly(c,[0,6,8,-13,23,-18,18,-5,11,1,18,1,7,9],'#92f4ff',ink,1.5);
      poly(c,[4,4,10,-8,18,-13,13,-5],'#fff');
    } else if (type==='bud') {
      poly(c,[1,-12,4,-28,13,-20,20,-26,18,-3],'#ff8c41',ink,1.7);
    } else if (type!=='bloom' && type!=='seed') {
      c.beginPath(); c.moveTo(6,-12); c.quadraticCurveTo(15,-18,16,-23);
      c.quadraticCurveTo(22,-13,17,-6);
      paint(c,pal[0],ink,2);
    }
    c.restore();
  }
  c.beginPath(); c.moveTo(-19,4);
  c.bezierCurveTo(-22,-24,20,-25,19,4);
  c.quadraticCurveTo(18,16,10,10);
  c.quadraticCurveTo(0,19,-10,10);
  c.quadraticCurveTo(-19,16,-19,4);
  paint(c,lit>0.09?'#fff5c9':grad(c,-18,13,pal[0],pal[1],'#241747'),ink,2.1);
  oval(c,0,1,15,9,'#170f38');
  for (const sign of [-1,1]) {
    c.save(); c.scale(sign,1);
    c.translate(7,0); c.rotate(-0.4);
    oval(c,0,0,4.8,3,pal[2]);
    oval(c,0,-1,3,1.6,'#fff9d7');
    c.restore();
  }
  if (boss) {
    poly(c,[-11,-12,-14,-25,-6,-20,0,-30,7,-20,14,-25,11,-12],gold,ink,2);
    gem(c,0,-18,4);
  } else if (type==='bloom') {
    box(c,-3,-22,6,17,2,'#fff5ad');
    box(c,-9,-16,18,5,2,'#fff5ad');
  } else if (type==='wisp') {
    gem(c,0,-11,6);
  } else if (type==='bud'||type==='seed') {
    poly(c,[-5,-13,-2,-16,1,-24,6,-14,4,-9,-1,-7],'#fff49c','#ec633a',1.4);
  } else if (armor) {
    poly(c,[-19,-4,-16,-15,0,-20,16,-15,19,-4,0,-7],grad(c,-19,-4,'#e7eaf8','#797ac8'),ink,1.8);
    gem(c,0,-10,5);
  } else oval(c,-5,-11,4,2,'#efbaff96');
  c.restore();
}
function corgi(c,hero,time) {
  const blink=(time%3.4)>3.25;
  const bounce=Math.sin(time*3.5)*1.7+Math.sin(hero.walk)*1.2;
  c.save(); c.translate(hero.x,hero.y); c.scale(hero.face,1);
  oval(c,0,11,30,8,'#1b12468e');
  aura(c,0,-16,55,'#ffe4a473');
  c.scale(1.055,1.055);
  c.translate(0,bounce);
  c.save();
  c.rotate(Math.sin(time*3)*0.055);
  c.beginPath(); c.moveTo(-8,-17);
  c.bezierCurveTo(-40,-35,-32,-2,-46,4);
  c.quadraticCurveTo(-34,9,-13,0);
  paint(c,grad(c,-19,5,'#e08cff','#8942df','#382480'),ink,2.1);
  poly(c,[-42,3,-15,-8,-13,-4,-29,2],gold);
  sparkle(c,-29,-8,4,'#fff695');
  sparkle(c,-23,-14,2,'#ffebf4');
  c.restore();
  for (const dir of [-1,1]) {
    const leg=dir*Math.sin(hero.walk)*2;
    oval(c,dir*9,7+leg,7,6,'#ffd391',ink,2);
    oval(c,dir*9,8+leg,5,3,'#fff9eb');
  }
  box(c,-17,-20,34,26,10,grad(c,-18,9,'#b17cff','#473dac'),ink,2);
  poly(c,[-15,-10,0,2,15,-10,15,-6,0,5,-15,-6],gold);
  oval(c,0,-3,5.3,6.5,gold,ink,1.5);
  gem(c,0,-3,3.7);
  c.save();
  c.translate(23,-6); c.rotate(0.24+hero.cast*2.8);
  box(c,0,-23,5,34,2,grad(c,-20,12,'#ffff82','#e09234','#bb562b'),ink,2);
  box(c,-1,-18,7,4,2,'#fff891');
  aura(c,3,-26,24,'#ffed7ec9');
  cutStar(c,3,-27,13);
  sparkle(c,3,-27,6,'#fff');
  c.restore();
  oval(c,19,-4,6,6,'#fff2d3',ink,2);
  c.translate(0,-24);
  const fur=grad(c,-19,11,'#f48238','#ffbc54','#ff9938','#ec6731');
  for (const dir of [-1,1]) {
    c.save(); c.scale(dir,1);
    c.beginPath(); c.moveTo(10,-13);
    c.quadraticCurveTo(26,-39,29,-24);
    c.quadraticCurveTo(33,-4,21,0); c.closePath();
    paint(c,fur,ink,2.4);
    poly(c,[17,-10,26,-24,25,-10,21,-5],grad(c,-24,-5,'#c86463','#ffada1'));
    poly(c,[17,-18,25,-29,20,-17],'#ffedb5');
    c.restore();
  }
  c.beginPath(); c.moveTo(-24,-4);
  c.bezierCurveTo(-22,-27,21,-26,24,-4);
  c.bezierCurveTo(35,21,-34,22,-24,-4);
  paint(c,fur,ink,2.5);
  c.beginPath(); c.moveTo(0,-13);
  c.bezierCurveTo(5,-12,4,3,13,3);
  c.quadraticCurveTo(26,1,22,7);
  c.bezierCurveTo(13,17,-19,16,-23,6);
  c.quadraticCurveTo(-23,2,-14,3);
  c.bezierCurveTo(-3,5,-6,-13,0,-13);
  paint(c,grad(c,-10,14,'#fff1da','#fffef6','#ffdbb8'));
  for (const dir of [-1,1]) {
    oval(c,dir*17,4,4.2,2.6,'#ffa393');
    oval(c,dir*11,-1.5,4,blink?0.7:5.3,'#30183f');
    if(!blink) {
      oval(c,dir*11,0.9,2.3,1.7,'#b9643d');
      oval(c,dir*11-0.9,-3.8,1.65,1.65,'#fff');
      oval(c,dir*11+1.6,-1.2,0.76,0.76,'#fff');
    }
    oval(c,dir*11,-9,3,1.5,'#fff2cc');
  }
  oval(c,0,1,3.8,2.6,'#382039');
  oval(c,-1,0,1.35,0.6,'#fff9');
  oval(c,0,7,4.8,4.5,'#53233e');
  oval(c,0,9,3.7,2.6,'#ff8292');
  for (const dir of [-1,1]) {
    c.beginPath(); c.moveTo(0,2); c.quadraticCurveTo(dir*2,7,dir*7,4);
    paint(c,'#fff9eb','#46233d',1.4);
  }
  // A floppy hat, gold hatband and falling star.
  c.translate(-3,-16); c.rotate(-0.09);
  oval(c,0,0,26,6.7,grad(c,-7,7,'#bd93ff','#5130a8'),ink,2.2);
  c.beginPath(); c.moveTo(-19,-1);
  c.quadraticCurveTo(-19,-30,-36,-21);
  c.quadraticCurveTo(-5,-45,17,-3);
  c.quadraticCurveTo(5,3,-19,-1);
  paint(c,grad(c,-30,1,'#c48dff','#764bd9','#35258e'),ink,2.2);
  poly(c,[-25,-24,-15,-24,-7,-18,-16,-22],'#e7beff');
  poly(c,[-19,-8,-2,-10,13,-11,16,-5,-1,-4,-19,-2],gold,'#8b4460',1);
  cutStar(c,3,-8,10);
  star(c,-33,-20,5,'#ffda63','#754575',1.4);
  sparkle(c,-9,-20,4,'#ffd888');
  c.restore();
}
