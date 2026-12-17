// Bamboo Mist Mahjong · 竹雾麻将
// Each row is centered in half-tile coordinates. A slash starts
// a higher terrace, so a tile can pin up to four tiles on the layer below it.
export const levels = [
  ['4664/33', 110], ['44644/242', 115], ['46664/44', 120], ['55555/353', 125],
  ['46664/363', 125], ['366663/2442', 135], ['57775/353', 130], ['466664/3553', 145],
  ['47774/454', 120], ['66666/444/22', 125], ['57775/3443/3', 130], ['466664/555/232', 140],
  ['577775/4664/33', 155], ['68886/464/33', 135], ['666666/5555/33', 145], ['588885/4664/242', 160],
  ['688886/5555/343', 160], ['5777775/46664/353', 170], ['688886/6666/444/22', 165], ['7777777/55555/333/1', 160],
  ['6888886/57775/444/3', 185], ['6888886/66666/444/22', 180], ['8888888/66666/444/22', 180], ['7999997/57775/3553/33', 190],
  // Cloud garden: open wings and twin towers.
  ['5799975/35753/353/1', 158], ['ca999ac/a777a/555/3', 175], ['caa9aac/caa9aac/ca9ac/5', 196],
  ['8888888/6d686d6/444/2', 192], ['8d888d8/6d686d6/555/5', 193], ['6999996/d777d/555/3', 176],
  // Plum blossom: the first five-storey gate.
  ['5995995/5775775/333/1', 174], ['7999997/bb9bb/gg7gg/3', 205], ['c99999c/aa7aa/c5c/3', 162],
  ['9888889/7d666d7/444/22', 188], ['5779775/3579753/353/3', 158], ['7999997/97779/555/333/2', 197],
  // Autumn grove: stacked pagodas and pinched waists.
  ['6999996/57775/35553/333/2', 186], ['9a999a9/7a777a7/555/3', 190], ['7999997/57775/353/333/2', 171],
  ['5885885/3885883/656/3', 166], ['7889887/d686d/444/3', 153], ['7999997/77777/555/333/2', 182],
  // Moonlit lake: bridges, wings and half-row overlaps.
  ['ca999ac/ca777ac/c555c/5', 176], ['7999997/55h7h55/3g5g3/3', 180], ['8999998/577775/35553/33', 189],
  ['88d8d88/66d6d66/ii5ii/3', 175], ['7999997/79797/555/333/2', 182], ['9999999/7h7h7/g5g/3', 162],
  // Golden summit: finish with a full 144-tile table.
  ['7999997/79997/777/353/2', 195], ['8999998/99999/777/555/2', 205]
];
const wings = {
  a:[-8,-6,-4,4,6,8], b:[-8,-6,-4,-2,2,4,6,8], c:[-8,-6,6,8],
  d:[-7,-5,-3,3,5,7], g:[-4,-2,2,4], h:[-6,-4,-2,2,4,6], i:[-5,-3,3,5]
};
const gardens = [
  {id:'bamboo',kinds:20,felt:['#2cb990','#127d6b','#053c43'],edge:'#087c65',light:'#62fba1'},
  {id:'cloud',kinds:22,felt:['#4ccac8','#127f94','#043459'],edge:'#086687',light:'#73f6fb'},
  {id:'plum',kinds:24,felt:['#be7596','#704577','#341f56'],edge:'#852c64',light:'#ff96c3'},
  {id:'autumn',kinds:27,felt:['#c77340','#954131','#3e1e31'],edge:'#ab421d',light:'#ffa347'},
  {id:'moon',kinds:30,felt:['#5369b8','#33458e','#15234d'],edge:'#3c4195',light:'#99b3ff'},
  {id:'gold',kinds:32,felt:['#28a678','#096050','#092a37'],edge:'#a95b0d',light:'#ffd85a'}
];
export const help = {
  en: 'Pair matching tiles. Hold a free tile to magnify it, then drag onto its twin to preview the newly freed tiles. A tile is free if nothing covers it and its left or right side is open. The timer starts when you select your first free tile. If you run out of moves, the tiles shuffle for free. From level 25, every five matches in a combo earn up to three extra seconds.',
  zh: '在限时内配对相同的牌。牌上方无遮挡、左右至少一侧空出才能选。无路可走时熊猫会免费洗牌。第 25 关起，每 5 次连击最多回补 3 秒。'
};
export const items = {en: ['Hint', 'Undo', 'Shuffle'], zh: ['提示', '撤销', '洗牌']};
const faces = ['panda','lotus','bamboo','center','coin','peach','plum','dots','lantern','koi',
  'jade','sticks','cherry','flower','four','three','six','seven','nine','frame',
  'fan','crane','butterfly','plumBranch','persimmon','ginkgo','gourd','snow','rabbit','moon','ingot','knot'];
const randomizer = seed => () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
};
function shuffle(values, rand) {
  for (let i=values.length-1;i>0;i--) {
    const j = Math.floor(rand()*(i+1));
    [values[i],values[j]]=[values[j],values[i]];
  }
  return values;
}
const lift=z=>Math.min(z*.151,.528);
function layout(pattern) {
  const slots = [];
  const layers = pattern.split('/').map(layer=>Array.from(layer,c=>
    wings[c] || Array.from({length:Number(c)},(_,col)=>2*col-Number(c)+1)));
  const columns = Math.max(...layers.flat(2))+1;
  const unit = Math.min(82, (452-4*layers.length)/columns, (433-9*layers.length)/(1.25*layers[0].length));
  for (const [z,rows] of layers.entries()) {
    for (const [row,positions] of rows.entries()) {
      for (const u of positions) {
        const id=slots.length, v=2*row-rows.length+1;
        const x=240+(u/2+z*.043)*unit, y=282+(v*.625-lift(z))*unit;
        slots.push({id,u,v,x,y,z,bit:1n<<BigInt(id),left:0n,right:0n,above:0n});
      }
    }
  }
  for (const a of slots) for (const b of slots) {
    if (Math.abs(a.v-b.v)>=2) continue;
    const dx=b.u-a.u;
    if (b.z>a.z && Math.abs(dx)<2) a.above |= b.bit;
    if (b.z===a.z && dx===2) a.right |= b.bit;
    if (b.z===a.z && dx===-2) a.left |= b.bit;
  }
  return {slots,unit,mask:(1n<<BigInt(slots.length))-1n};
}
function isOpen(slot, mask) {
  return !(slot.above & mask) && (!(slot.left & mask) || !(slot.right & mask));
}
function candidates({slots,mask,tiles}, unlabelled=false) {
  const open = slots.filter(t=> (t.bit & mask) && isOpen(t,mask));
  const options=[];
  for (let i=0;i<open.length;i++) for (let j=i+1;j<open.length;j++) {
    const a=open[i],b=open[j];
    if (unlabelled || tiles[a.id]===tiles[b.id]) options.push([a.id,b.id]);
  }
  return options;
}

// Geometry-only search produces the removal order before symbols are assigned.
// On a hint after the player diverges, search the actual tile values. A bounded
// failure requests a fresh, provably solvable deal; never highlight a guess.
function solve(board, rand) {
  const {slots}=board;
  const path=[],dead=new Set();
  let budget=1200;
  function visit(mask) {
    if (!mask) return true;
    if (dead.has(mask) || --budget<0) return false;
    const options=candidates({...board,mask},!!rand);
    const rank=options.map(([a,b])=>{
      const x=slots[a], y=slots[b];
      let value=x.z+y.z;
      if (rand) {
        value+=rand()*3;
        // Leave some initially open pairs even in tall layouts.
        if (path.length<3 && isOpen(x,board.mask) && isOpen(y,board.mask)) value+=10;
      } else {
        // Prefer matches with no alternative partners.
        if (!options.some(([c,d]) => (c!==a||d!==b) && (c===a||c===b||d===a||d===b))) value+=20;
      }
      return {a,b,value};
    });
    rank.sort((a,b)=>b.value-a.value);
    for (const {a,b} of rank) {
      path.push([a,b]);
      if (visit(mask ^ slots[a].bit ^ slots[b].bit)) return true;
      path.pop();
      if (budget<0) break;
    }
    dead.add(mask);
    return false;
  }
  return visit(board.mask)?path:null;
}
function deal(board, bag, rand) {
  let path=solve(board,rand);
  // Rare midgame geometry where a tower is all that remains. Move intact
  // pairs to low, even rows rather than discarding progress or inventing tiles.
  if (!path) {
    const rows=[];
    for (let n=bag.length*2;n>0;n-=8) rows.push(Math.min(8,n));
    board=layout(rows.join(''));
    path=solve(board,rand);
  }
  const tiles=board.tiles?.slice() || [];
  shuffle(bag,rand);
  if (path.every(([a,b],i)=>tiles[a]===bag[i] && tiles[b]===bag[i])) bag.push(bag.shift());
  path.forEach(([a,b],i)=>{tiles[a]=tiles[b]=bag[i]});
  return {...board,tiles,path};
}

// A half-offset terrace joins both rows beneath it. Only separate independent
// rows; rotating, shuffling or splitting a connected stack would change which
// tiles block each other when the device rotates.
function project(board,w,h) {
  const {slots}=board;
  const rows=[...new Set(slots.filter(t=>!t.z).map(t=>t.v))];
  const groups=[];
  for (const v of rows) {
    if (!slots.some(t=>t.v===v-1)) groups.push([]);
    groups.at(-1).push(v);
  }
  const padding=Math.min(w,h)*.027;
  const art=Math.min(w/405,h/335,Math.sqrt(w*h/270000));
  const ui=Math.min(1.26,w/356,h/343);
  const wide=w>=h*1.25;
  let best;
  function panel(rows) {
    const list=[];
    for (const t of slots) {
      const row=rows.indexOf(t.v);
      const below=rows.indexOf(t.v-1);
      if (row<0 && below<0) continue;
      const x=t.u*.5+t.z*.043;
      const y=(row<0 ? below+.5 : row)*1.25-lift(t.z);
      list.push({id:t.id,x,y});
    }
    const xs=list.map(t=>t.x),ys=list.map(t=>t.y);
    const left=Math.min(...xs)-.5,top=Math.min(...ys)-.57;
    const width=Math.max(...xs)+.5-left, height=Math.max(...ys)+.69-top;
    return {list,left,top,width,height};
  }
  function consider(panels) {
    const width=panels.reduce((s,p)=>s+p.width,0)+(panels.length-1)*.54;
    const height=Math.max(...panels.map(p=>p.height));
    const gap=Math.max(94,126*ui);
    const strip=Math.min(54,Math.max(35,48*ui));
    const vertical=Math.min(h*.22,122*ui);
    for (const mode of wide?['sides','inline']:['stacked']) {
      const availableW=w-2*(mode==='sides'?gap:padding);
      const availableH=h-(mode==='sides'?2*padding:mode==='inline'?strip+2*padding:vertical);
      const unit=Math.min(availableW/width,availableH/height);
      // Keep the traditional single table unless larger tiles justify a split.
      const value=unit*(panels.length===1?1.08:1)*(mode==='sides'?1.03:1);
      if (!best || value>best.value) best={unit,panels,width,height,mode,value,strip};
    }
  }
  consider([panel(rows)]);
  // A rare, completely flattened rescue deal has many identical rows.
  // Keep the original silhouette on desktop. Very short landscape phones
  // can split independent rows, but only if both halves have similar weight.
  const compact=wide && h<430;
  if (compact && groups.length>8) {
    const cut=Math.ceil(groups.length/2);
    consider([panel(groups.slice(0,cut).flat()),panel(groups.slice(cut).flat())]);
  } else if (compact) for (let bits=1;bits<2**groups.length-1;bits+=2) {
    const a=[],b=[];
    groups.forEach((group,index)=>(bits & (1<<index) ? a : b).push(...group));
    if (Math.abs(a.length-b.length)<=1) consider([panel(a),panel(b)]);
  }
  const {width,height,unit,panels,mode,strip}=best;
  const side=(w-width*unit)/2;
  const cy=mode==='inline'?(h-strip)/2:h/2;
  const points=[];
  let x0=side;
  for (const p of panels) {
    for (const t of p.list) {
      points[t.id]={x:x0+(t.x-p.left)*unit,y:cy+(t.y-p.top-p.height/2)*unit};
    }
    x0+=(p.width+.54)*unit;
  }
  return {w,h,slots,unit,points,mode,art,ui,side,strip,above:cy-unit*height/2};
}

export function createGame(api) {
  const {level,zh}=api;
  const [pattern,duration]=levels[level-1];
  const rand=randomizer(1749+level*9277);
  const geometry=layout(pattern);
  const target=geometry.slots.length/2;
  const garden=gardens[level<=24 ? 0 : 1+Math.floor((level-25)/6)];
  const kinds=Math.min(target,garden.kinds,9+level);
  const bag=Array.from({length:target},(_,i)=>i%kinds);
  let board=deal(geometry,bag,rand);
  const history=[];
  let options=candidates(board);
  let selected=-1, pressed=-1, focus=-1, blocked=-1;
  let highlight=null, shake=0, blink=0, intro=.32, elapsed=0, time=duration;
  let score=0, pairs=0, combo=0, bestCombo=0, last=-100, mode='play', countdown=.52;
  let started=false,drag=null,feedback=0,blockReason='',blockers=0n,exposed=0n;
  let sparks=[],flies=[], previousHud='',gain=0;
  let assist=null;
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const painter=createPainter(garden);
  let lastRefill=0,refilled=0;
  let width=480,height=560,projection=null;
  function resize(w,h) {
    if (!(w>0&&h>0) || (projection&&w===width&&h===height)) return;
    width=w;height=h;
    pressed=-1; drag=null;
    projection=project(board,w,h);
  }
  function view() {
    if (!projection) return {w:480,h:560,points:board.slots,unit:board.unit,mode:'stacked',ui:1,art:1,above:74};
    if (projection.slots!==board.slots) projection=project(board,width,height);
    return projection;
  }
  function screenPoint(x,y) {
    const {points,unit}=view();
    let nearest,distance=Infinity;
    for (const t of board.slots) {
      const d=(t.x-x)**2+(t.y-y)**2;
      if (d<distance) { nearest=t; distance=d; }
    }
    const origin=points[nearest.id], ratio=unit/board.unit;
    return [origin.x+(x-nearest.x)*ratio,origin.y+(y-nearest.y)*ratio];
  }
  const clock = () => {
    const seconds=Math.ceil(time);
    return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
  };
  function hud() {
    const now=clock()+'/'+pairs;
    if (now===previousHud) return;
    previousHud=now;
    api.hud(zh?'配对 '+pairs+'/'+target:'Pairs '+pairs+'/'+target, clock());
    api.gauges?.(pairs/target,time/duration);
  }
  hud();

  function clearBlock() {
    blocked=-1;shake=feedback=0;blockers=0n;blockReason='';
  }
  function clearPick() {
    selected=pressed=focus=-1; highlight=drag=null;
    clearBlock();
  }
  function repack() {
    const remaining=board.slots.filter(t=>t.bit & board.mask).map(t=>board.tiles[t.id]).sort((a,b)=>a-b);
    const next=deal(board,remaining.filter((_,i)=>i%2===0),rand);
    const changed=next.slots.filter(t=>(next.mask&t.bit)&&(next.slots!==board.slots||next.tiles[t.id]!==board.tiles[t.id]));
    if(!changed.length)return false;
    board=next;
    assist={kind:'shuffle',start:elapsed,ids:new Set(changed.map(t=>t.id))};
    options=candidates(board);
    clearPick();
    combo=0;exposed=0n;last=-100;
    intro=0;flies=[];sparks=[];
    return true;
  }
  function rescue() {
    repack();
    api.toast(zh?'熊猫帮你免费洗牌啦！':'You got a free shuffle!');
    api.sound('shuffle');
  }
  function use(i) {
    if (mode!=='play'||drag) return false;
    if (i===0) {
      if (highlight) return false;
      if (!board.path) board.path=solve(board);
      if (!board.path) { rescue(); return false; }
      clearPick();
      highlight=board.path[0]; blink=6;
      assist={kind:'hint',start:elapsed,ids:new Set(highlight)};
    } else if (i===1) {
      if (!history.length) {
        api.toast(zh?'还没消除过牌':'Nothing to undo yet');
        return false;
      }
      const previous=history.pop();
      ({board,pairs,score}=previous);
      assist={kind:'undo',start:elapsed,ids:new Set(previous.pair)};
      options=candidates(board);
      clearPick();
      combo=0; sparks=[]; flies=[]; exposed=0n; last=-100;
      hud();
    } else if (i===2) {
      if (target-pairs<=1) {
        api.toast(zh?'只剩最后一对啦':'Just one pair left!');
        return false;
      }
      const remaining=board.slots.filter(t=>t.bit&board.mask);
      if (remaining.every(t=>board.tiles[t.id]===board.tiles[remaining[0].id])) {
        api.toast(zh?'剩下的牌都一样啦！':'All tiles already match!');
        return false;
      }
      if(!repack()) return false;
    } else return false;
    api.sound(['twinkle','rewind','shuffle'][i]);
    return true;
  }
  function match(a,b) {
    started=true;
    history.push({board,pairs,score,pair:[a,b]});
    assist=null;
    const {slots,path,tiles}=board;
    let next=null;
    // Removing a witnessed pair early only opens more tiles. The rest of
    // its certificate therefore remains valid, avoiding a search per move.
    if (path?.some(p=>p.includes(a)&&p.includes(b))) next=path.filter(p=>!p.includes(a));
    const oldMask=board.mask;
    board={...board,path:next,mask:oldMask^slots[a].bit^slots[b].bit};
    exposed=0n;
    for (const t of slots) {
      if ((board.mask&t.bit) && isOpen(t,board.mask) && !isOpen(t,oldMask)) exposed|=t.bit;
    }
    pairs++;
    combo=elapsed-last<3.25 ? combo+1 : 1;
    bestCombo=Math.max(bestCombo,combo);
    gain=100+Math.min(combo-1,8)*15;
    score+=gain;
    refilled=0;
    if (level>=25 && combo%5===0 && pairs>lastRefill && pairs<target) {
      // An undo cannot be used to repeatedly farm the same time credit.
      lastRefill=pairs;
      refilled=Math.min(3,Math.floor(duration-time));
      time+=refilled;
      if(refilled) api.sound('coin');
    }
    last=elapsed;
    options=candidates(board);
    clearPick();
    api.sound(combo>1 ? 'chain' : 'pair',combo);
    for (const id of [a,b]) {
      flies.push({id,other:id===a?b:a,face:tiles[id],t:0});
      for(let k=0;k<9;k++){
        const angle=k*.698;
        sparks.push({id,vx:Math.cos(angle)*(40+6*k),vy:Math.sin(angle)*(50+5*k)-42,t:0,k});
      }
    }
    hud();
    if (target===pairs) mode='clear';
    else if (!options.length) rescue();
  }
  function pick(id) {
    clearBlock();
    if (id<0 || selected===id) {selected=-1;return;}
    const t=board.slots[id];
    if (!isOpen(t,board.mask)) {
      shake=.25; feedback=1.45; blocked=id;
      const above=t.above&board.mask;
      blockers=above||((t.left|t.right)&board.mask);
      blockReason=above?'covered':'sides';
      api.sound('oops');
      return;
    }
    started=true;
    if (selected>=0) {
      if (board.tiles[selected]===board.tiles[id]) {match(selected,id);return;}
      combo=0;
    }
    api.sound('tile');
    selected=id;
  }
  function hit(x,y,partner=-1) {
    const {slots,mask}=board;
    const {points,unit}=view();
    let direct=-1,nearest=-1,minDistance=Infinity;
    // Expand empty edges to a thumb-sized target. With a partner selected,
    // allow a little overrun onto a seam, never steal a deliberate centre tap.
    const pad=Math.min(8,Math.max(3,(46-unit)/2))/unit;
    for (let k=slots.length-1;k>=0;k--) {
      if (!(slots[k].bit & mask)) continue;
      const t=points[k];
      const dx=Math.abs(x-t.x)/unit, dy=Math.abs((y-t.y)/unit-.055);
      if (direct<0 && dx<=.5 && dy<=.625) {
        direct=k;
        if ((dx<.31 && dy<.39) || partner<0 || k===partner || board.tiles[k]===board.tiles[partner]) return k;
      }
      if (dx>.5+pad || dy>.625+pad || k===partner || !isOpen(slots[k],mask)) continue;
      if (partner>=0 && board.tiles[partner]!==board.tiles[k]) continue;
      const dist=dx*dx+dy*dy;
      if (dist<minDistance) { nearest=k;minDistance=dist; }
    }
    return nearest>=0 ? nearest : direct;
  }
  function canMatch(a,b) {
    return a>=0 && b>=0 && a!==b && board.tiles[a]===board.tiles[b] &&
      isOpen(board.slots[a],board.mask) && isOpen(board.slots[b],board.mask);
  }
  function pairPreview(a,b) {
    const mask=board.mask^board.slots[a].bit^board.slots[b].bit;
    const opens=board.slots.filter(t=>(mask&t.bit)&&!isOpen(t,board.mask)&&isOpen(t,mask)).map(t=>t.id);
    const moves=candidates({...board,mask}).length;
    return {opens,moves,shuffle:!!mask&&!moves};
  }
  function pointer(type,x,y) {
    if (mode!=='play') return;
    if (type==='down') {
      clearBlock();
      focus=-1; pressed=hit(x,y,selected);
      drag={since:elapsed,fromX:x,fromY:y,x,y,active:false,target:-1};
      if(canMatch(selected,pressed))drag.tapped=pairPreview(selected,pressed);
    } else if (type==='cancel') {
      pressed=-1;drag=null;
    } else if (drag && (type==='move'||type==='up')) {
      const dist=Math.hypot(x-drag.fromX,y-drag.fromY);
      const slop=Math.min(15,Math.max(9,view().unit*.25));
      const start=pressed;
      const id=hit(x,y,dist<slop ? selected : start);
      if (type==='move') {
        drag.x=x;drag.y=y;
        drag.active=dist>=slop && start>=0 && isOpen(board.slots[start],board.mask);
        const prior=drag.target;
        drag.target=drag.active && canMatch(start,id) ? id : -1;
        if(drag.target!==prior){
          drag.opens=[];
          if(drag.target>=0){
            Object.assign(drag,pairPreview(start,id));
            api.sound('tile');
          }
        }
        return;
      }
      pressed=-1;drag=null;
      // Taps resolve from the down event so resting thumbs can slide a few
      // pixels. A deliberate drag may also connect two free tiles directly.
      if (dist<slop || start===id) pick(start);
      else if (canMatch(start,id)) match(start,id);
      else if (start>=0 && (id>=0||dist<slop*2)) pick(start);
    }
  }
  function key(key,down) {
    if (!down || mode!=='play') return;
    const open=board.slots.filter(t=>(t.bit&board.mask)&&isOpen(t,board.mask));
    if (['Enter',' ','Space'].includes(key)) {
      pick(focus<0?open[0].id:focus);
      return;
    }
    const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[key];
    if (!delta) return;
    if (focus<0) {focus=selected>=0?selected:open[0].id;return;}
    const {points}=view(),start=points[focus];
    function distance(t) {
      const dx=points[t.id].x-start.x,dy=points[t.id].y-start.y;
      const forward=dx*delta[0]+dy*delta[1];
      return (forward>1?forward:forward+1000)+Math.abs(dx*delta[1]-dy*delta[0])*1.75;
    }
    focus=open.sort((a,b)=>distance(a)-distance(b))[0].id;
  }
  function update(dt) {
    if (mode==='won' || mode==='lost') return;
    elapsed+=dt;
    if (mode==='clear') {
      countdown-=dt;
      if (countdown<=0) {
        mode='won';
        score+=Math.ceil(time)*3;
        api.win(score,time>duration*.48?3:time>duration*.2?2:1);
      }
    } else if (started) {
      time=Math.max(0,time-dt);
      hud();
      if (time<=0) {
        mode='lost';
        api.lose(zh?'时间到了，再试一次吧！':'Time’s up! Try again.');
      }
    }
    if ((blink-=dt)<=0) highlight=null;
    if(assist&&elapsed-assist.start>.78)assist=null;
    intro=Math.max(0,intro-dt);
    shake=Math.max(0,shake-dt);
    if (feedback>0 && (feedback-=dt)<=0) clearBlock();
    if (flies.length) flies=flies.filter(f=>(f.t+=dt)<.31);
    if (sparks.length) sparks=sparks.filter(s=>(s.t+=dt)<.52);
  }
  function inspecting(){
    return !!drag&&!drag.active&&pressed>=0&&elapsed-drag.since>=.32&&isOpen(board.slots[pressed],board.mask);
  }
  function previewPair(){
    if(drag?.target>=0)return drag;
    if(drag?.tapped&&!drag.active&&elapsed-drag.since>=.12)return {...drag.tapped,target:pressed};
    return null;
  }
  function draw(ctx) {
    painter(ctx,{board,projection:view(),elapsed,options,zh,intro,shake,blocked,selected,pressed,focus,highlight,sparks,flies,combo,last,pairs,level,refilled,
      started,score,gain,drag,pair:previewPair(),inspecting:inspecting(),blockReason,blockers,exposed,assist,reduced});
  }
  function state() {
    return {mode,level,garden:garden.id,pairs,target,score,combo:elapsed-last<3.25?combo:0,seconds:Math.ceil(time),moves:options.length,
      started,duration,bestCombo,blocked,blockReason,dragTarget:drag?.target??-1,opens:previewPair()?.opens||[],movesAfter:previewPair()?.moves??null,willShuffle:!!previewPair()?.shuffle,inspecting:inspecting(),
      selected,focus,hint:highlight?.slice()||null,undo:history.length,
      tiles:board.slots.filter(t=>t.bit&board.mask).map(t=>({
        id:t.id,x:Math.round(t.x),y:Math.round(t.y),z:t.z,face:faces[board.tiles[t.id]],free:isOpen(t,board.mask)
      }))};
  }
  const boostState=()=>[highlight&&blink>0?[blink,6]:0,0,0];
  return {draw,update,key,pointer,state,use,resize,screenPoint,boostState};
}

// All illustration uses the same 80-unit tile face. Static art is rasterized
// at 2x once per round so the animation pass only composites small sprites.
const TAU=Math.PI*2;
function shade(ctx,x,y,u,v,...colors) {
  const g=ctx.createLinearGradient(x,y,u,v);
  colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));
  return g;
}
function fill(ctx,c,stroke,w=1.5) {
  if (c) {ctx.fillStyle=c;ctx.fill();}
  if (stroke) {ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();}
}
function oval(ctx,x,y,rx,ry,c,outline,width,rotation=0) {
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,rotation,0,TAU);fill(ctx,c,outline,width);
}
function box(ctx,x,y,w,h,r,c,outline,width) {
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);fill(ctx,c,outline,width);
}
function line(ctx,c,width,x,y,...points) {
  ctx.beginPath();ctx.moveTo(x,y);
  for (let i=0;i<points.length;i+=2) ctx.lineTo(points[i],points[i+1]);
  fill(ctx,null,c,width);
}
function path(ctx,d,c,outline,width) {
  const p=new Path2D(d);
  if (c) {ctx.fillStyle=c;ctx.fill(p);}
  if (outline) {ctx.strokeStyle=outline;ctx.lineWidth=width;ctx.stroke(p);}
}
function at(ctx,x,y,s,draw,angle=0) {
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.rotate(angle);draw();ctx.restore();
}
function star(ctx,x,y,r,c) {
  at(ctx,x,y,r,()=>path(ctx,'M0 -1 Q.06 -.1 .8 0 Q.06 .1 0 1 Q-.06 .1 -.8 0 Q-.06 -.1 0 -1',c));
}
function pearl(ctx,x,y,r,...tones) {
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  tones.forEach((tone,i)=>g.addColorStop(i/(tones.length-1),tone));
  return g;
}
function panda(ctx,expression='idle',detail=false) {
  const rand=randomizer(34891);
  const ink='#261f38';
  // The same character appears on the tiles. Only the larger portrait needs
  // the short strands around the silhouette and the detailed straw weaving.
  function fur(x,y,rx,ry,count,color) {
    if (!detail) return;
    for(let i=0;i<count;i++) {
      const a=rand()*TAU, c=Math.cos(a),s=Math.sin(a);
      line(ctx,color,.13+rand()*.31,x+c*(rx-1.2),y+s*(ry-1.2),x+c*(rx+rand()*.88)-s*.68,y+s*(ry+rand()*.69)+c*.38);
    }
  }
  for (const d of [-1,1]) {
    const x=d*21;
    oval(ctx,x,-16,11.5,11.5,pearl(ctx,x-4,-25,19,'#657a88','#2c3546','#18152b'),ink,1.1);
    oval(ctx,x,-15,7,7,shade(ctx,x,-22,x,-7,'#1f1e37','#63405b','#fd9396'));
    fur(x,-16,11.6,11.6,64,'#393449a1');
  }
  oval(ctx,0,2,30,24.8,pearl(ctx,-5,-5,34,'#fffdf3','#fffcf0','#f4ecda','#b5c7c2'),detail?'#7e9989':ink,detail ? .7 : 2.1);
  fur(0,2,30,24.8,365,'#fff8de85');
  if (detail) {
    ctx.save();
    ctx.beginPath();ctx.ellipse(0,2,29.8,24.7,0,0,TAU);ctx.clip();
    for(let i=0;i<580;i++) {
      const x=rand()*60-30,y=rand()*47-21;
      line(ctx,i%2?'#fafdfb68':'#a191711c',.3,x,y,x+x*.061,y+rand()*2.5);
    }
    ctx.restore();
  }
  for (const d of [-1,1]) {
    const x=d*13;
    at(ctx,x,1,1,()=>{
      oval(ctx,0,0,8.8,11.6,pearl(ctx,-4,-8,19,'#595670','#312c41','#201e32','#353649'),ink,.7);
      fur(0,0,8.8,11.6,62,'#322943a8');
    },-d*.63);
    if(expression==='idle') {
      oval(ctx,x-d,1,6.2,7.4,shade(ctx,0,-6,0,8,'#181528','#2e1928','#b46031'),'#100e1e',1);
      oval(ctx,x-d,.4,4.8,5.5,'#151025');
      oval(ctx,x-d-2,-2,2.6,2.7,'white');
      oval(ctx,x-d+2.9,3.1,1.28,1.32,'#fff8d3');
    } else {
      at(ctx,x,1,1,()=>path(ctx,expression==='happy'?'M-4.5 1 Q0 -5 4.5 1':'M-4 0 Q0 3 4 0',null,'#fff5d3',2));
    }
    oval(ctx,d*19,11,6.9,3.9,pearl(ctx,d*19,11,6.9,'#ff848c','#ff9396ac','#ffac9900'));
    if (detail) {
      oval(ctx,d*19-2,10,.85,.43,'#fff7d7');
      oval(ctx,d*19+.3,10.7,.59,.4,'#fff7d7');
    }
  }
  oval(ctx,0,13,12,8.3,pearl(ctx,0,11,12,'#fffefa','#fff9ecaa','#fffaeb00'));
  path(ctx,'M-4.6 7 C-4.8 4 4.8 4 4.6 7 Q0 13 -4.6 7',shade(ctx,0,5,0,10,'#665058','#171326'),ink,.8);
  oval(ctx,-1.6,6.2,1.15,.53,'#fff6e1');
  if (expression==='happy') {
    path(ctx,'M-8 12 Q0 14 8 12 Q0 31 -8 12','#6b2333',ink,1.35);
    oval(ctx,0,18,3.7,2.1,'#ff8590');
  } else {
    path(ctx,'M-6 13 Q0 20 6 13',null,ink,1.8);
    path(ctx,'M-2 18 Q0 19 2 18',null,'#e3ad92',.65);
  }
}
function portrait(expression) {
  // Cache the three expressions; no fur, gradient or weave work in the loop.
  return raster(100,82,ctx=>{
    ctx.translate(50,43);
    oval(ctx,0,3,47,38,pearl(ctx,0,3,43,'#17383db3','#053c3fa6','#03272800'));
    panda(ctx,expression,true);
    at(ctx,-3,-13,1,()=>{
      oval(ctx,0,3,27,5.5,shade(ctx,0,1,0,9,'#73371f6e','#70491800'));
      path(ctx,'M-33 0 Q-16 -15 0 -19 Q19 -16 33 0 Z',
        shade(ctx,-32,0,32,0,'#b76719','#f6ba42','#ffea9c','#ffc35b','#a2571c'),'#693e24',1.3);
      for(let i=-28;i<=28;i+=3.5) {
        line(ctx,'#b568165e',.95,i*.12,-16.9,i,-.7);
        line(ctx,'#fff4a655',.65,i*.12+.6,-16.7,i+.8,-.7);
      }
      for(let j=1;j<5;j++) {
        const r=30-j*5.28;
        path(ctx,'M-'+r+' '+(-j*3.1)+'q'+r+' 2 '+2*r+' 0',null,'#76421861',.48);
      }
      box(ctx,-35,-3,70,6,3,shade(ctx,0,-3,0,3,'#fffcad','#ffcc4c','#b0591a'),'#633518',1.2);
      line(ctx,'#fff8ba',.85,-30,-1.3,28,-1.3);
      for(const i of [-29,-20,17,27]) {
        line(ctx,'#5d6022',2.6,i,-2.25,i+.6,2.3);
        line(ctx,'#bcd344',1.4,i-.3,-2.1,i+.24,1.7);
      }
      leaf(ctx,-15,-7,-.26,.54);
      leaf(ctx,-14,-7,.47,.46,'#c6ef57','#209357');
      oval(ctx,-14,-7,1.2,1.2,'#ffda6b','#af6b20',.45);
    },-.13);
  },4.6);
}
function mascot(ctx,head,wave) {
  ctx.drawImage(head,-50,-43,100,82);
  for(const d of [-1,1]) {
    at(ctx,d*29,13-wave,1,()=>{
      oval(ctx,0,1,9.6,8,pearl(ctx,-3,-5,14,'#697381','#373748','#19152b'),'#171526',.76);
      for(let i=-1;i<=1;i++) {
        oval(ctx,4.9*i,-3.5+Math.abs(i),3.55,3.47,shade(ctx,0,-7,0,0,'#5e6375','#2d2d40'));
        oval(ctx,4.9*i-.6,-4.8+Math.abs(i),1.55,.85,'#acaac247');
      }
      if(wave>5) oval(ctx,0,2.8,4,2.6,'#e88582');
    },d*-.38);
  }
}
function blossom(ctx,red=true) {
  const edge=red?'#b01c39':'#902a80';
  for(let i=0;i<5;i++) at(ctx,0,0,1,()=>{
    path(ctx,'M0 2 C-22 -9 -13 -36 0 -28 C13 -36 22 -9 0 2',
      shade(ctx,0,-29,0,0,red?'#ff9284':'#ffa5db',red?'#f33c48':'#da56b9',edge),edge,1.5);
    path(ctx,'M-8 -20 Q-7 -26 -3 -24',null,'#fff2dc',2.8);
    line(ctx,'#ffd1c0',1.5,0,0,0,-11);
    oval(ctx,0,-11,2.3,2.3,'#ffe576');
  },TAU*i/5);
  oval(ctx,0,0,7,7,'#f4a32b','#fff69d',2);
}
function lotus(ctx) {
  oval(ctx,0,18,31,9,shade(ctx,-20,14,20,27,'#a3d837','#0eac68','#006f53'),'#006055',1.5);
  oval(ctx,1,18,24,6,'#007d51');
  for (const i of [-2,2,-1,1,0]) at(ctx,0,17,1-Math.abs(i)*.102,()=>{
    path(ctx,'M0 0 Q-22 -16 0 -46 Q22 -16 0 0',shade(ctx,0,-43,2,1,'#fffce3','#ffbeda','#ff659c','#d12664'),'#b92956',1.35);
    path(ctx,'M0 -6 Q-9 -19 0 -42 Q-4 -16 0 -6','#fff4ed92');
    path(ctx,'M3 -8 Q14 -25 0 -44',null,'#fff8d8',1.2);
  },i*.54);
  for (const i of [-1,1]) at(ctx,0,19,.85,()=>{
    path(ctx,'M0 0 Q-13 -17 0 -36 Q12 -17 0 0',shade(ctx,0,-35,2,1,'#fff9e4','#fc9abe','#ce2253'),'#da4870',1.2);
  },i*1.32);
  oval(ctx,0,16,10,5,shade(ctx,0,10,0,21,'#fffba3','#ffba1b','#e5710a'),'#c95c1f',1.1);
  for(const x of [-5,0,5]) oval(ctx,x,15,1,1,'#fff5bf');
}
function leaf(ctx,x,y,angle,size=1,light='#a9e848',dark='#0b9160') {
  at(ctx,x,y,size,()=>{
    path(ctx,'M0 0 Q6 -24 35 -15 Q23 -1 0 0',shade(ctx,7,-18,25,-1,light,dark));
    path(ctx,'M1 0 Q15 -12 30 -14',null,'#f6ffad88',1.4);
  },angle);
}
function coin(ctx) {
  oval(ctx,0,0,30,30,shade(ctx,-9,-31,9,31,'#9efd91','#09af65','#046459'),'#034341',1.8);
  oval(ctx,0,0,26.4,26.4,null,shade(ctx,0,-25,0,24,'#fff6ac','#f2a42a','#ffe175'),2.6);
  oval(ctx,0,0,23,23,null,'#044b47',1.6);
  box(ctx,-10.5,-10.5,21,21,2.2,'#043e3e','#ffe491',2);
  box(ctx,-7,-7,14,14,1.8,shade(ctx,0,-7,0,7,'#b28e5c','#fff6d9'),'#fff0a6',1);
  for (let i=0;i<4;i++) at(ctx,0,0,1,()=>{
    line(ctx,'#fbec97',2.5,-8,-15,-5,-15,0,-20,5,-15,8,-15);
    oval(ctx,13.5,-13.5,1.75,1.75,'#fffbb7');
  },i*TAU/4);
  path(ctx,'M-18 -20 Q-12 -26 -3 -27',null,'#fffecb',2);
}
function sticks(ctx,n) {
  const items = n===2?[[-11,4,0],[11,-4,0]]:n===3?[[0,-18,0],[-13,16,1],[13,16,1]]:[[-14,-15,1],[0,-15,1],[14,-15,1],[-14,15,0],[0,15,0],[14,15,0]];
  for (const [x,y,blue] of items) at(ctx,x,y,n===2?1.6:.9,()=>{
    const edge=blue?'#153c9a':'#00604c';
    box(ctx,-4.3,-14,8.6,28,3,shade(ctx,-5,0,5,0,edge,blue?'#2696eb':'#39c870',edge),edge,1);
    for (const h of [-13,0,13]) box(ctx,-6,h-2.2,12,4.4,2,blue?'#2166cd':'#119455',edge,1);
    line(ctx,'#edffc7',1.7,-1,-10,-1,-5);
    line(ctx,'#edffc7',1.7,-1,4,-1,10);
  });
  if (n===2) {leaf(ctx,-11,-12,-1.7,.75);leaf(ctx,12,-4,-.4,.8);}
}
function dots(ctx,n) {
  const colors=['#dc253b','#108d62','#1761b8'];
  const groups={
    2:[[0,-16,2],[0,16,0]],
    3:[[-18,-20,2],[0,0,0],[18,20,1]],
    4:[[-15,-16,2],[15,-16,0],[-15,16,0],[15,16,2]],
    7:[[-20,-27,0],[0,-19,0],[20,-11,0],[-11,8,1],[11,8,1],[-11,27,1],[11,27,1]],
    9:Array.from({length:9},(_,i)=>[(i%3-1)*21,(Math.floor(i/3)-1)*23,Math.floor(i/3)])
  };
  const r=n===2?14:n===3?11:n===4?12:8.8;
  for (const [x,y,suit] of groups[n]) {
    const color=colors[suit];
    oval(ctx,x,y,r,r,pearl(ctx,x-r*.38,y-r*.55,r*1.6,['#ff8267','#8de8ac','#64beff'][suit],color,['#971127','#025439','#123787'][suit]),color,r*.09);
    oval(ctx,x,y,r*.67,r*.67,null,'#fffbdc',r*.13);
    oval(ctx,x,y,r*.43,r*.43,null,'#ffeedf',r*.07);
    oval(ctx,x,y,r*.23,r*.23,'#ffedb0');
    oval(ctx,x-r*.52,y-r*.57,r*.19,r*.12,'white',null,0,-.56);
  }
}
function symbol(ctx,name) {
  switch(name) {
    case 'panda': return panda(ctx);
    case 'plum': return blossom(ctx);
    case 'lotus': return lotus(ctx);
    case 'flower': return blossom(ctx,false);
    case 'coin': return coin(ctx);
    case 'bamboo': return sticks(ctx,2);
    case 'sticks': return sticks(ctx,3);
    case 'six': return sticks(ctx,6);
    case 'three': return dots(ctx,3);
    case 'dots': return dots(ctx,2);
    case 'four': return dots(ctx,4);
    case 'seven': return dots(ctx,7);
    case 'nine': return dots(ctx,9);
    case 'center':
      path(ctx,'M-27 -20 L-19 -17 L17 -19 L22 -22 L28 -17 L24 16 L18 18 L17 13 L-18 15 L-20 19 L-25 17 Z M-19 -11 L-18 9 L17 7 L19 -12 Z',
        shade(ctx,0,-20,0,18,'#e9362d','#c30620','#99031d'),'#a4011f',1.1);
      path(ctx,'M-6 -31 Q3 -32 6 -29 L4 -24 L3 23 Q0 37 -3 34 L-4 -25 Z',
        shade(ctx,-5,0,4,0,'#cd0529','#f02625','#a80022'),'#b4001d',1);
      path(ctx,'M-22 -16 L-22 9 M-3 -28 L-2.5 2 M8 -15 L16 -16',null,'#ff9b7488',1.5);
      break;
    case 'frame':
      box(ctx,-24,-31,48,62,4,null,'#1c48a1',6);
      box(ctx,-16,-23,32,46,1,null,'#136cd6',3);
      for (const x of [-21,21]) for (const y of [-28,28]) oval(ctx,x,y,4,4,'#3bc0f2','#134596');
      break;
    case 'peach':
      leaf(ctx,0,15,3.4,.96);
      leaf(ctx,0,16,.6,1);
      path(ctx,'M-2 -32 C-7 -19 -33 -13 -26 7 C-21 24 22 26 26 5 C30 -13 5 -18 -2 -32',shade(ctx,0,-26,0,18,'#ff557e','#ffb88c','#fff2aa'),'#e8595b',2);
      path(ctx,'M-1 -25 Q16 1 6 15',null,'#f27072',2);
      oval(ctx,-13,-7,3,6,'#fffcdc',null,0,.6);
      break;
    case 'lantern':
      oval(ctx,0,-26,5,6,null,'#a7221e',3);
      for(const i of [-2,-1,0,1,2]) line(ctx,i%2?'#ff7725':'#b50d26',2.2,i,17,i*3,32);
      for(const y of [-28,14]) box(ctx,-13,y,26,8,2,shade(ctx,-13,0,13,0,'#b85015','#ffda58','#fff6a5','#f39423','#a2330e'),'#933312');
      oval(ctx,0,-3,28,20,pearl(ctx,-4,-8,31,'#ffdb57','#fc4228','#be0320'),'#841127',1.7);
      for(const r of [7,18]) oval(ctx,0,-3,r,20,null,'#b70f25',1.6);
      oval(ctx,-13,-14,3,6,'#fff1b2',null,0,1);
      oval(ctx,0,24,4,3,'#ffc427','#ce5e0e',1);
      star(ctx,4,-5,9,'#fff8ae');
      break;
    case 'koi':
      path(ctx,'M11 15 Q-1 13 -9 31 Q6 34 13 20 Q25 27 31 7 Q18 6 11 15',
        shade(ctx,7,9,13,33,'#fff2a1','#ff790a','#fa3d18'),'#b73710',1.7);
      path(ctx,'M15 18 C-42 21 -31 -38 -4 -30 C15 -25 -9 -1 15 18',shade(ctx,-15,-28,0,21,'#ff7427','#ffb328','#ed3d14'),'#af3010',2);
      path(ctx,'M-24 -8 Q-11 -20 3 -13 L2 -7 Q-7 -10 -20 3','#fffef0');
      path(ctx,'M-20 -18 Q-12 -28 -3 -25',null,'#ffe8ac',2.2);
      oval(ctx,-8,-20,4.6,4.6,'#192646','#ffefbe',1.3);
      oval(ctx,-9,-21,1.6,1.6,'#fff');
      path(ctx,'M-12 0 Q-36 -5 -31 12 Q-20 14 -12 0',shade(ctx,-15,0,-27,11,'#ffec8b','#fb5115'),'#b13013');
      path(ctx,'M-24 7 L-17 3 M1 25 L8 19 M19 15 L26 10',null,'#fff49c',1.35);
      break;
    case 'cherry':
      path(ctx,'M-16 13 Q-12 -8 8 -27 Q12 -12 15 7',null,'#795131',3);
      leaf(ctx,8,-24,3.38,.95);
      for(const dir of [-1,1]) {
        oval(ctx,dir*15,11-dir*5,14,14,shade(ctx,0,2,3,20,'#ff4d52','#bf104b'),'#a82431');
        oval(ctx,dir*15-5,6-dir*5,2.8,4,'#fff7df',null,0,.6);
      }
      break;
    case 'jade':
      path(ctx,'M-12 -25 L6 -29 L5 -34 L27 -17 L13 -12 Q-5 -24 -12 -4 Q-15 13 7 13 Q-2 1 5 -4 Q17 -9 25 9 Q30 35 -7 30 Q-43 16 -22 -16 L-29 -23 L-14 -21 Z',shade(ctx,-25,-11,18,19,'#00b68b','#006f79'),'#01445e');
      oval(ctx,9,-22,3.4,3.4,'#ffdd59');
      oval(ctx,18,5,6,6,'#ff663e','#aa1528');
      break;
    case 'fan':
      for(let n=-4;n<=4;n++) at(ctx,0,26,1,()=>{
        path(ctx,'M0 3 L-5 -46 L5 -46 Z',n%2?'#056480':'#40c4b9','#036175',1);
        line(ctx,'#652841',1.8,0,4,0,-19);
        line(ctx,'#fee489',2,-4,-43,4,-43);
        if (n%2) oval(ctx,0,-34,2,2,'#fff8bd');
      },n*.181);
      oval(ctx,0,24,4,4,'#ffbc41','#952e35');
      break;
    case 'crane':
      oval(ctx,-3,-5,25,25,shade(ctx,0,-30,0,20,'#ff7655','#ea1847'));
      path(ctx,'M-32 -11 L-16 -17 L-5 1 L25 -20 L14 1 L32 -4 L12 17 L-11 22 L-14 -11 Z',
        shade(ctx,0,-18,0,20,'#ecfbff','#7fcfff'),'#153c71',2);
      path(ctx,'M-9 5 L-1 29 L12 12 L31 -4 Z','#fffef1','#154479',1.8);
      path(ctx,'M-31 -11 L-17 -17 L-15 -11 Z','#1a2950');
      break;
    case 'butterfly':
      for (const d of [-1,1]) {
        ctx.save();ctx.scale(d,1);
        path(ctx,'M2 0 Q6 -20 27 -23 Q34 -7 19 4 Q26 20 13 26 Q1 22 2 0',
          shade(ctx,0,-24,3,21,'#83e9ff','#5b4bdb','#e680d2'),'#361285',2.3);
        path(ctx,'M2 7 Q10 1 19 4 M3 -3 Q7 -21 10 -26',null,'#361285',2);
        oval(ctx,18,-10,3,7,'#abe9ff',null,0,.65);
        oval(ctx,12,14,3,3,'#ffe6a3');
        ctx.restore();
      }
      oval(ctx,0,1,4,14,'#24195b');
      break;
    case 'plumBranch':
      path(ctx,'M-23 30 Q-20 -3 20 -24 M-14 5 L-18 -15 M-4 -6 L19 -2',null,'#562342',4);
      leaf(ctx,-22,28,.1,.85);
      at(ctx,-17,-10,.44,()=>blossom(ctx));
      at(ctx,14,-19,.47,()=>blossom(ctx));
      at(ctx,11,6,.54,()=>blossom(ctx,false));
      break;
    case 'persimmon':
      oval(ctx,0,7,28,21,shade(ctx,0,-13,0,29,'#ffca29','#ff6a00','#e63310'),'#c63518',2);
      path(ctx,'M-3 -27 L4 -25 L2 -16 Q13 -21 22 -12 Q11 -10 7 -5 L-1 -10 Q-9 -6 -22 -11 Q-14 -19 -2 -15 Z',
        '#147c38','#075836',2);
      oval(ctx,-16,0,3,6,'#fff1b2',null,0,.76);
      path(ctx,'M3 -3 Q16 10 0 23',null,'#ef4705',2.5);
      break;
    case 'ginkgo':
      path(ctx,'M-10 31 Q3 13 2 -3',null,'#995911',3);
      path(ctx,'M1 16 Q-16 -6 -29 -9 Q-27 -24 -7 -28 L0 -14 L6 -30 Q27 -27 31 -8 Q12 -4 1 16',
        shade(ctx,-4,-27,3,9,'#fff969','#feb511','#e2571e'),'#c66114',2);
      for(let n=-2;n<=2;n++) line(ctx,'#fff392',1.5,1,9,n*10,-11-Math.abs(n%2)*8);
      break;
    case 'gourd':
      path(ctx,'M-3 -19 Q-5 -30 7 -32',null,'#046044',4);
      path(ctx,'M-10 0 C-35 10 -18 32 0 32 C20 32 34 10 10 0 C28 -33 -29 -33 -10 0 Z',
        shade(ctx,-13,-25,8,30,'#a3ed4a','#0bb347','#017c49'),'#016143',2);
      path(ctx,'M-10 9 Q-14 12 -12 17 M-5 -12 L-6 -9',null,'#fffbab',4);
      line(ctx,'#de2d2d',6,-11,0,11,0,22,11);
      oval(ctx,12,0,4,4,'#ffcf2b','#d35c00');
      break;
    case 'snow':
      for(let k=0;k<6;k++) at(ctx,0,0,1,()=>{
        line(ctx,'#186bbd',5,0,0,0,-31);
        line(ctx,'#218cda',4,-8,-23,0,-15,8,-23);
        line(ctx,'#93ffff',1.5,1,-28,1,-14);
      },k*TAU/6);
      oval(ctx,0,0,8,8,'#8aeffc','#185395',2);
      break;
    case 'rabbit':
      for (const d of [-1,1]) {
        oval(ctx,12*d,-15,8,19,'#fffcf1','#744375',2,-d*.38);
        oval(ctx,12*d,-15,4,14,'#ff86ba',null,0,-d*.38);
      }
      oval(ctx,0,9,25,20,shade(ctx,0,0,0,29,'#fffdfb','#ffd4ec'),'#74366c',2.6);
      for (const d of [-1,1]) {
        oval(ctx,10*d,6,3,5,'#46234d');
        oval(ctx,15*d,13,5,3,'#ff88af');
      }
      path(ctx,'M-5 16 Q0 23 5 16 M-3 12 L3 12 L0 15 Z','#ac2b65','#822a60',1.6);
      break;
    case 'moon':
      path(ctx,'M2 -29 A29 29 0 1 0 30 8 A23 23 0 0 1 2 -29',
        shade(ctx,-9,-28,13,23,'#87c9fe','#6646ba','#382575'),'#241b73',2);
      star(ctx,12,-12,16,'#f69b05');star(ctx,24,-23,6,'#fbbe00');
      star(ctx,-16,6,6,'#ffffd9');
      break;
    case 'ingot':
      path(ctx,'M-30 -17 Q0 -30 30 -17 L19 20 Q0 30 -19 20 Z',
        shade(ctx,0,-15,0,20,'#fb9819','#ffe354','#ee8812'),'#ab410d',2.2);
      oval(ctx,0,-9,25,10,'#b95418','#fde655',2);
      oval(ctx,0,-12,17,13,shade(ctx,0,-23,0,3,'#fff79a','#ffae06'),'#db6506',1.5);
      path(ctx,'M-29 -15 Q0 15 29 -15',null,'#fff891',4);
      star(ctx,-10,-16,9,'white');
      break;
    case 'knot':
      for(let k=0;k<4;k++) at(ctx,0,-6,1,()=>{
        box(ctx,-9,-21,18,21,6,null,'#c00736',5);
        line(ctx,'#ff7d5f',1.4,-8,-13,-8,-17,-5,-20,2,-20);
      },TAU*(k+.5)/4);
      for(const d of [-1,1]) line(ctx,'#df1033',5,0,12,d*5,30);
      oval(ctx,0,16,5,4,'#ffe17c','#d57206');
      oval(ctx,0,-6,7,7,'#ffc029','#b61125',2);
      break;
  }
}
function raster(w,h,draw,density=2) {
  const canvas=document.createElement('canvas');
  canvas.width=Math.ceil(w*density);
  canvas.height=Math.ceil(h*density);
  const ctx=canvas.getContext('2d');
  ctx.scale(canvas.width/w,canvas.height/h);
  ctx.lineCap=ctx.lineJoin='round';
  draw(ctx);
  return canvas;
}
function tileSprite(face,garden) {
  return raster(104,132,ctx=>{
    ctx.translate(52,60);
    ctx.shadowColor='#031d27ae';ctx.shadowBlur=10;ctx.shadowOffsetY=7;
    box(ctx,-39,-33,78,88,11,'#084538','#052d35',1.8);
    ctx.shadowColor='transparent';
    const gold=shade(ctx,-39,47,39,47,'#ad681d','#fff29b','#c58927','#ffe18b','#986229');
    const jade=shade(ctx,-38,51,38,51,'#024b46',garden.light,garden.edge,garden.edge,'#07394d');
    box(ctx,-38,-35,76,89,10,jade);
    line(ctx,'#b3f5c660',1,-30,52,24,52);
    box(ctx,-39,-41,78,88,11,gold,'#80471b',.85);
    box(ctx,-39,-45,78,89,10,shade(ctx,-24,-40,21,41,'#fff5cf','#fffcea','#e5bc75'),'#a97b30',1.4);
    box(ctx,-36,-42,72,83,8,pearl(ctx,-8,-8,62,'#fffefa','#fffdf0','#fbe7bc'),'#fffbe0',1.5);
    path(ctx,'M-37 -23 V-32 Q-37 -43 -26 -43 H23',null,'#fff',3.5);
    path(ctx,'M35 10 V33 Q35 41 26 41 H5',null,'#dbaa624a',1.7);
    path(ctx,'M-34 -6 L-34 -33 Q-34 -40 -27 -40 L29 -40 Q-25 -15 -34 -6','#ffffffb3');
    box(ctx,-34,-40,68,79,7,null,'#c5953444',.85);
    for(const d of [-1,1]) for(const k of [-1,1]) {
      ctx.save();ctx.scale(d,k);
      path(ctx,'M21 37 H27 Q32 37 32 32 V26 M25 34 H27 Q29 34 29 32 V30',
        null,shade(ctx,24,37,33,27,'#c38922','#e5b752','#c68f31'),1.15);
      oval(ctx,25,30,1,1,'#e2ac44');
      ctx.restore();
    }
    // A thin porcelain ridge and raking light keep the ink crisp at 30px.
    at(ctx,0,-.7,.94,()=>symbol(ctx,faces[face]));
    path(ctx,'M-34 3 L-34 -31 Q-34 -39 -26 -39 H25 Q-4 -19 -34 3','#ffffff10');
    oval(ctx,-30,-36,3,1.5,'#fff',null,0,-.4);
  },2.5);
}
function bamboo(ctx,x,y,angle,size,h=500) {
  at(ctx,x,y,size,()=>{
    for (let i=0;i<(h+48)/(65*size);i++) {
      const a=i*66;
      box(ctx,-8,a,16,68,5,shade(ctx,-8,a,8,a,'#194b3f','#598847','#95b34d','#275f3d'),'#19493e');
      box(ctx,-10,a,20,5,2,'#afc955','#33593f',1);
      line(ctx,'#fffaa94a',1.2,2,a+6,2,a+52);
    }
  },angle);
}
function branch(ctx,x,y,angle,size,garden) {
  at(ctx,x,y,size,()=>{
    path(ctx,'M-4 -4 Q35 25 96 19',null,'#334f30',3.5);
    for (const [l,t] of [[9,.27],[22,.5],[35,.65],[50,-.15],[55,.91],[75,.55],[82,-.3],[96,.34]]) {
      const top=19-(1-l/90)**2*22;
      if (garden.id==='plum' && (l===50||l===82||l===35)) {
        at(ctx,l,top+3,.52,()=>blossom(ctx,l===82),t);
      } else if (garden.id==='autumn') {
        leaf(ctx,l,top,t,1.35,t>.5?'#ffa02d':'#ffe677',t>.5?'#bd2e23':'#e87d18');
      } else if (garden.id==='moon'||garden.id==='cloud') {
        leaf(ctx,l,top,t,1.35,t>.5?'#5eeacd':'#cef5ea',garden.edge);
      } else {
        leaf(ctx,l,top,t,1.35,t>.5?'#bae645':'#e2ed6f',t>.5?'#268549':'#47a742');
      }
    }
  },angle);
}
function pond(ctx,w,h,garden) {
  const rand=randomizer(7792);
  ctx.save();
  ctx.scale(w/480,h/560);
  const wash=ctx.createRadialGradient(221,211,34,242,262,365);
  wash.addColorStop(0,garden.felt[0]);
  wash.addColorStop(.58,garden.felt[1]);
  wash.addColorStop(1,garden.felt[2]);
  ctx.fillStyle=wash;ctx.fillRect(0,0,480,560);
  const pool=shade(ctx,0,0,0,560,'#06232281','#06232200','#253f4900','#002f40aa');
  ctx.fillStyle=pool;ctx.fillRect(0,0,480,560);
  const sunlight=pearl(ctx,135,-75,370,'#fff5ac8e','#b6ffd11e','#aefdf200');
  ctx.fillStyle=sunlight;ctx.fillRect(0,0,480,560);
  for(const [start,width] of [[28,33],[71,13],[104,22],[154,62]]) {
    const tint=shade(ctx,0,0,0,310,'#fdffe61d','#ebffcb08','#b5efbd00');
    path(ctx,'M'+start+' 0 l'+width+' 0 l190 340 h-'+width*3+' Z',tint);
  }
  ctx.restore();
  if (garden.id==='moon'||garden.id==='cloud') {
    const light=ctx.createRadialGradient(w*.75,40,0,w*.75,40,118);
    light.addColorStop(0,'#fff7d482');light.addColorStop(1,'#fffeb800');
    oval(ctx,w*.75,40,117,117,light);
    if (garden.id==='moon') oval(ctx,w*.75,40,24,24,'#fff5cdbf');
    for (let i=0;i<5;i++) {
      const top=31+16*i;
      const mist=shade(ctx,0,top-19,0,top+19,'#b3ffff00','#cafcef22','#aae8fc00');
      oval(ctx,i%2?w*.72:w*.2,top,w*(.23+i*.03),18,mist);
    }
  }
  for(let i=0;i<14000;i++) {
    ctx.fillStyle=i%2===0?'#063b3830':'#bcffad16';
    ctx.fillRect(w*rand(),h*rand(),rand()*1.5,.75);
  }
  // Pressed brocade pattern visible after the board clears.
  ctx.save();ctx.globalAlpha=.065;
  for (let r=0;r<h/32+1;r++) for(let i=0;i<w/40+2;i++) {
    const x=(i-(r%2)*.5)*40,y=r*32;
    path(ctx,'M'+(x-20)+' '+y+'q20 -32 40 0 q-20 32 -40 0',null,'#cdffca',1);
    oval(ctx,x,y,2,2,'#d5ffcd');
  }
  for (const r of [158,151,145]) oval(ctx,w/2,h/2,r,r,null,'#fffac5',2);
  at(ctx,w/2,h/2,3.3,()=>lotus(ctx));
  ctx.restore();
  ctx.save();ctx.globalAlpha=.32;
  for(const [x,r] of [[7,-.04],[38,.14],[64,.3],[w-58,-.28],[w-27,-.15],[w-20,.02]]) bamboo(ctx,x,-21,r,1.12,h);
  ctx.restore();
  for(let i=0;i<30;i++) {
    const x=rand()*w,y=rand()>.5?rand()*116:h-80+rand()*100;
    const r=rand()*21+5;
    oval(ctx,x,y,r,r,i%3?'#caf5810c':'#d5ff9630');
  }
  box(ctx,10,10,w-20,h-20,29,null,'#061d256e',5);
  box(ctx,10,10,w-20,h-20,29,null,shade(ctx,0,0,0,h,'#eac8668f','#ffefb469','#d4af5370'),1.5);
  box(ctx,15,15,w-30,h-30,26,null,'#fff39c4a',.8);
  for (const side of [0,1]) {
    ctx.save();
    if (side) {ctx.translate(w,0);ctx.scale(-1,1);}
    bamboo(ctx,24,-20,.2,1.1,h);
    if(w>700) {
      branch(ctx,98,-22,.02,1.34,garden);
      branch(ctx,-9,108,.17,.78,garden);
    }
    branch(ctx,-8,-18,.17,1.2,garden);
    branch(ctx,63,-11,-.04,.88,garden);
    branch(ctx,3,45,.52,.72,garden);
    if (garden.id==='gold') {
      line(ctx,'#ffda73',3,52,0,52,80);
      at(ctx,52,89,1.28,()=>symbol(ctx,'lantern'));
      star(ctx,24,74,7,'#fff6a8');
    }
    ctx.translate(0,h-560);
    for (const [x,y,r] of [[116,508,38],[34,468,58],[182,545,45]]) {
      oval(ctx,x,y,r,r*.21,null,'#bffff62f',1.1);
      oval(ctx,x,y,r*.77,r*.16,null,'#bffff62a',.9);
    }
    for(const [x,y,r] of [[8,525,45],[113,555,53],[60,551,62],[18,558,38]]) {
      oval(ctx,x,y,r,r*.56,shade(ctx,x,y-r*.5,x,y+r*.5,'#96dd51','#137d48','#004940'),'#074a35');
      for(let i=0;i<9;i++) {
        const a=i*TAU/9;
        line(ctx,'#daff9738',1,x,y,x+Math.cos(a)*r*.93,y+Math.sin(a)*r*.48);
      }
      path(ctx,'M'+x+' '+y+' l-'+r*.7+' -'+r*.38+' l'+r*.36+' -1 Z','#124949');
      oval(ctx,x+r*.52,y-r*.19,4,2.6,shade(ctx,0,y-r*.19-2,0,y-r*.19+2,'#073e4e','#c3ffe9'),'#bcffd2',.65);
      oval(ctx,x+r*.52-1.5,y-r*.19-1,1,.7,'#fff');
    }
    at(ctx,62,514,1.26,()=>lotus(ctx),side?.15:-.08);
    at(ctx,19,523,.57,()=>lotus(ctx),-.19);
    ctx.restore();
  }
  for(let i=0;i<18;i++){
    const x=rand()*w, y=i%2===0?rand()*74:rand()*75+h-75;
    star(ctx,x,y,rand()*7+2,'#fff386d1');
  }
}
function caption(ctx,x,y,text,size,color) {
  ctx.font='900 '+size+'px Nunito, "Arial Rounded MT Bold", "PingFang SC", sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.lineWidth=4;ctx.strokeStyle='#063e3d';ctx.strokeText(text,x,y);
  ctx.fillStyle=color;ctx.fillText(text,x,y);
}
function rewardStar(ctx,x,y,r) {
  at(ctx,x,y,r/10,()=>{
    path(ctx,'M0 -11 L3 -4 L11 -3 L5 2 L7 10 L0 6 L-7 10 L-5 2 L-11 -3 L-3 -4 Z',
      shade(ctx,0,-10,0,10,'#fff9a6','#ffcc24','#ff8d13'),'#ffec8b',1);
    line(ctx,'#fff8de',1.8,-6,-2,-2,-3,0,-7);
  });
}
function tally(ctx,s,heads) {
  const {projection,zh,combo,last,refilled,options,elapsed,blockReason,started,level,score,gain}=s;
  const {w,h,mode,above,side,ui,strip}=projection;
  const age=elapsed-last, chain=combo>1 && age<3.25;
  const tutorial=level===1&&!started;
  const alert=blockReason==='covered'?(zh?'上方有牌':'Tile on top'):blockReason==='sides'?(zh?'两侧受阻':'Sides blocked'):'';
  const open=zh?'可配 '+options.length+' 对':options.length+' free '+(options.length===1?'pair':'pairs');
  const right=alert || (tutorial?(zh?'点相同牌':'Tap a pair'):refilled && age<1.1?'+'+refilled+(zh?' 秒':'s'):String(score));
  let pandaX=w/2,pandaY=above*.54,pandaScale=Math.min(2.2,above/77,w/200);
  const narrow=mode==='sides'&&side<246;
  const width=narrow?130:zh?206:242;
  let badgeX=w/2,badgeY=h-above*.48,badgeScale=Math.min(ui*1.04,above/46,(w-18)/width);
  if (mode==='sides') {
    pandaX=side/2;pandaY=h/2;pandaScale=Math.min(side/119,h/168,2.25);
    badgeX=w-pandaX;badgeY=h/2;
    badgeScale=Math.min(1.33,(side-15)/width);
  } else if (mode==='inline') {
    pandaScale=strip/78;
    badgeY=pandaY=h-strip*.55;
    badgeScale=Math.min(strip/48,w/(width+76));
    badgeX=w/2+24*badgeScale;
    pandaX=w/2-(width/2+7)*badgeScale;
  }
  const happy=combo>0 && age<.85;
  const wave=happy?Math.sin(age*Math.PI/.85):0;
  const expression=happy?'happy':elapsed%4.8>4.66?'blink':'idle';
  const head=heads[expression]??=portrait(expression);
  at(ctx,pandaX,pandaY+(Math.sin(elapsed*2)*1.4-wave*3)*pandaScale,pandaScale,
    ()=>mascot(ctx,head,wave*14),wave*.12);
  const half=narrow?35:20;
  at(ctx,badgeX,badgeY,badgeScale,()=>{
    const rim=shade(ctx,0,-half,0,half,'#fff4b6','#eac75a','#a8661d','#ffe594');
    box(ctx,-width/2,-half+3,width,half*2,19,'#062431ce','#043129',1.5);
    box(ctx,-width/2,-half,width,half*2,19,shade(ctx,0,-half,0,half,'#14987e','#075950','#003d3e','#026655'),
      alert?'#ff9874':chain?'#ffeb95':rim,2.1);
    box(ctx,-width/2+3,-half+3,width-6,half*2-6,16,null,'#c9ffe044',1);
    line(ctx,'#fffad4ab',1.1,18,-half+1,width/2-23,-half+1);
    star(ctx,-width/2+20,-half,4+1.2*Math.sin(elapsed*2),'#fff8c4');
    const leftX=narrow?0:-width/4+4;
    const rightX=narrow?0:width/4+4;
    const rightY=narrow?15:0;
    if (!narrow) {
      line(ctx,'#fcfbcb80',1.1,6,-12,6,12);
      path(ctx,'M6 -5 L9 0 L6 5 L3 0 Z','#ffe88b','#9d691b',.65);
    }
    const preview=s.pair;
    if(!preview)caption(ctx,leftX,1-rightY,open,zh?17:16,'#fcffec');
    if(preview){
      const after=preview.shuffle?(zh?'自动洗牌':'Reshuffle'):!preview.moves?(zh?'最后一对':'Final pair'):
        zh?'可配 '+preview.moves+' 对':preview.moves+(preview.moves===1?' move':' moves');
      caption(ctx,leftX,1-rightY,zh?'新开放 '+preview.opens.length:'Opens '+preview.opens.length,16,'#fff4a7');
      caption(ctx,rightX,rightY+1,after,16,preview.shuffle?'#ffad95':'#baffd7');
    }else if (alert||tutorial) caption(ctx,rightX,rightY+1,right,right.length>10?13:16,alert?'#ffbba3':'#fff49d');
    else {
      const beat=Math.max(0,1-age/.36);
      at(ctx,rightX,rightY,1+.12*Math.sin(beat*Math.PI),()=>{
        rewardStar(ctx,-Math.max(20,right.length*5.5+7),0,8.8);
        caption(ctx,10,1,right,18,'#fff391');
      });
    }
    if(chain) {
      const end=width*.33*(1-age/3.25*2);
      line(ctx,'#ffd14b',2.6,-width*.33,half-2,end,half-2);
      star(ctx,end,half-2,5,'#fffbc5');
    }
  });
  // Gains stay outside the tiles, so a rapid next choice is always visible.
  if (combo>0 && !alert && (age<.92||chain)) {
    const flash=age<.92;
    const room=mode==='inline' ? w/2-badgeScale*(width/2+25) : mode==='sides' ? side : above;
    const compact=mode==='stacked' && above<88;
    const short=compact||room<162;
    const label=(flash && !(short&&chain)?'+'+gain:'')+
      (chain?(flash&&!short?'  ':'')+(zh?'连击 '+combo:combo+'× combo'):'');
    const size=Math.max(12,Math.min(compact?14:20,badgeScale*18));
    const x=compact?w*.74:mode==='inline'?badgeX+width*badgeScale/2+Math.min(room/2,73):badgeX;
    const y=compact?pandaY:mode==='inline'?badgeY:badgeY-(half*badgeScale+size*.77);
    if (room>65 || mode!=='inline') {
      ctx.save();
      ctx.globalAlpha=Math.min(1,4*((chain?3.25:.92)-age));
      caption(ctx,x,y,label,size,chain?'#ffec70':'#fffade');
      ctx.restore();
    }
  }
}
function createPainter(garden) {
  let background,lastWidth,lastHeight;
  const sprites=new Map(),heads={};
  function tile(ctx,id,x,y,scale) {
    if (!sprites.has(id)) sprites.set(id,tileSprite(id,garden));
    ctx.drawImage(sprites.get(id),x-52*scale,y-60*scale,104*scale,132*scale);
  }
  return (ctx,s)=>{
    const {board,elapsed,intro,shake,blocked,selected,pressed,focus,highlight,sparks,flies,combo,last,level,
      drag,blockers,blockReason,exposed,started,assist,reduced}=s;
    const {slots,mask}=board;
    const {unit,points,w,h,art}=s.projection;
    const scale=unit/80;
    ctx.save();ctx.lineJoin=ctx.lineCap='round';
    if (lastWidth!==w||lastHeight!==h) {
      lastWidth=w;lastHeight=h;
      background=raster(w/art,h/art,c=>pond(c,w/art,h/art,garden),Math.min(2,1920*art/w,1536*art/h));
    }
    ctx.drawImage(background,0,0,w,h);
    ctx.save();ctx.scale(art,art);
    for (let i=0;i<30;i++) {
      const x=(i*227+elapsed*7)%(w/art+46)-23+Math.sin(elapsed+i)*8;
      const y=(i*77+elapsed*(11+i%5))%(h/art+42)-21;
      if (i%3===0 && garden.id==='plum') oval(ctx,x,y,3,7,'#ffb2ddd0',null,0,elapsed+i);
      else if (i%3===0) leaf(ctx,x,y,i*.6+elapsed*.7,.46,garden.light+'a1',garden.edge+'88');
      else star(ctx,x,y,2.8+2.7*Math.sin(i+elapsed*2),'#fcffb9cb');
    }
    ctx.restore();
    const introPair=level===1&&!started&&!highlight&&!blockReason?board.path?.[0]:null;
    const pulse=(1+Math.sin(elapsed*5))*.5;
    const glowing=[];
    const effectAge=assist?elapsed-assist.start:Infinity;
    for (const t of slots) {
      if (!(t.bit & mask)) continue;
      const open=isOpen(t,mask);
      const show=highlight?.includes(t.id) || introPair?.includes(t.id);
      const picked=t.id===selected || (drag?.active && t.id===pressed);
      const snapped=drag?.target===t.id;
      const shakeX=blocked===t.id?Math.sin(shake*72)*shake*19:0;
      const x=points[t.id].x+shakeX*scale;
      const y=points[t.id].y+((pressed===t.id?2.5:0)-(picked?5:0)-Math.pow(intro/.32,2)*(5+t.z*3))*scale;
      const fresh=(exposed&t.bit)!==0n && elapsed-last<.44;
      if (t.z>0) box(ctx,x-42*scale,y-42*scale,84*scale,102*scale,12*scale,'#1533344d');
      const kind=assist?.ids.has(t.id)?assist.kind:null;
      // Keep the new symbols readable and every hit box live during the ripple.
      // Stagger by physical column, including when the board splits in landscape.
      const phase=(effectAge-(kind==='shuffle'?.32*x/w:0))/(kind==='shuffle'?.34:.49);
      if(kind&&phase>0&&phase<1&&kind!=='hint'&&!picked&&pressed<0){
        const wave=Math.sin(Math.PI*phase);
        const motion=reduced?0:wave;
        const undo=kind==='undo';
        at(ctx,x,y-motion*unit*(undo?.14:.08),1,()=>{
          ctx.scale(1-motion*(undo?.03:.18),1+motion*.03);
          tile(ctx,board.tiles[t.id],0,0,scale);
          ctx.globalAlpha=.87*wave;
          box(ctx,-37*scale,-43*scale,74*scale,86*scale,9*scale,null,undo?'#56fbd6':'#ffda58',4*scale);
          star(ctx,(phase-.5)*66*scale,-39*scale,12*scale,'white');
        },motion*(undo?.1:.042)*(t.id%2?1:-1));
      }else tile(ctx,board.tiles[t.id],x,y,scale);
      if (!open) {
        box(ctx,x-39*scale,y-45*scale,78*scale,91*scale,10*scale,
          (t.above & mask)?'#17344062':'#142c3a45');
      } else if (fresh) {
        ctx.save();
        const p=(elapsed-last)/.44;
        ctx.globalAlpha=Math.sin(p*Math.PI);
        box(ctx,x-37*scale,y-43*scale,74*scale,86*scale,9*scale,'#fffef04a','#9bffdf',3*scale);
        star(ctx,x+scale*(p*58-28),y-41*scale,10*scale,'white');
        ctx.restore();
      }
      if (t.id===blocked) {
        box(ctx,x-37*scale,y-43*scale,74*scale,86*scale,9*scale,'#f951353d','#ff7d56',4*scale);
      } else if (t.bit&blockers) {
        box(ctx,x-37*scale,y-43*scale,74*scale,86*scale,9*scale,null,'#ffae39',3.5*scale);
        if (blockReason==='sides') {
          const d=t.id<blocked?-1:1;
          const u=x-d*(30+pulse*3)*scale;
          line(ctx,'#d54c1e',4*scale,u-d*4*scale,y-6*scale,u+d*2*scale,y,u-d*4*scale,y+6*scale);
        } else {
          line(ctx,'#e66413',4*scale,x-6*scale,y+34*scale,x,y+28*scale,x+6*scale,y+34*scale);
        }
      }
      if (picked || show || focus===t.id || snapped) glowing.push({x,y,picked,show,snapped});
    }
    if(assist&&assist.kind!=='shuffle'&&!reduced&&!drag&&selected<0){
      const [a,b]=[...assist.ids].map(id=>points[id]);
      const undo=assist.kind==='undo',q=Math.min(1,effectAge/(undo?.48:.74));
      const lift=Math.min(unit*.75,Math.max(0,Math.min(a.y,b.y)-10));
      ctx.save();
      ctx.globalAlpha=1-q*q;
      // Two fine trails return to the exact positions of the restored pair.
      for(const d of [-1,1]){
        for(let i=0;i<9;i++){
          const progress=Math.max(0,q-i*.027);
          const u=.5+d*.5*(undo?progress:1-progress);
          const x=a.x+(b.x-a.x)*u;
          const y=a.y+(b.y-a.y)*u-4*lift*u*(1-u);
          if(!i) star(ctx,x,y,unit*.21,undo?'#d1fffa':'#ffea83');
          else oval(ctx,x,y,unit*(9-i)*.006,unit*(9-i)*.006,undo?'#97ffe6':'#ffed90');
        }
      }
      ctx.restore();
    }
    for (const {x,y,picked,show,snapped} of glowing) {
      const color=snapped?'#56ff68':picked?'#10dfce':show?'#ffbf16':'#44beff';
      ctx.save();
      ctx.shadowColor=color;ctx.shadowBlur=10+pulse*7;
      box(ctx,x-37*scale,y-43*scale,74*scale,86*scale,9*scale,picked?'#00ffd414':null,color,4.8*scale);
      ctx.shadowBlur=0;
      box(ctx,x-34*scale,y-40*scale,68*scale,80*scale,7*scale,null,'#fffbe0',1.5*scale);
      if (show || picked || snapped) {
        star(ctx,x-31*scale,y-34*scale,9+pulse*5,'#fffbaa');
        star(ctx,x+32*scale,y+35*scale,14-pulse*5,'white');
      }
      ctx.restore();
    }
    if (drag?.active && pressed>=0) {
      const point=points[pressed],target=points[drag.target]||drag;
      const x=target.x,y=target.y;
      const color=s.pair?.shuffle?'#ff995c':drag.target>=0?'#9bff5f':'#b4ffef';
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(point.x,point.y);
      ctx.quadraticCurveTo((point.x+x)/2,(point.y+y)/2-unit*.28,x,y);
      ctx.strokeStyle='#00483993';ctx.lineWidth=5;ctx.stroke();
      ctx.strokeStyle=color;ctx.lineWidth=2.3;ctx.setLineDash([5,6]);ctx.lineDashOffset=-elapsed*32;ctx.stroke();
      ctx.restore();
      if (drag.target<0) {
        ctx.save();
        ctx.globalAlpha=.93;
        const zoom=Math.min(.85,Math.max(scale*.7,.53));
        tile(ctx,board.tiles[pressed],Math.max(34,Math.min(w-34,x)),Math.max(45,y-69*zoom),zoom);
        ctx.restore();
      }
    }
    for (const f of flies) {
      const p=f.t/.31, travel=1-(1-p)**2;
      const a=points[f.id],b=points[f.other];
      if (!a||!b) continue;
      const x=a.x+(b.x-a.x)*travel/2;
      const y=a.y+(b.y-a.y)*travel/2-unit*.38*Math.sin(p*Math.PI);
      ctx.save();
      // The old tile fades quickly, leaving a short bright trail. Its former
      // position is already live for the next tap in the same input frame.
      ctx.globalAlpha=(1-p)*(pressed>=0||selected>=0 ? .36 : 1);
      if(p<.72) {
        const turn=Math.sin(p*Math.PI)*(a.x<b.x ? .23 : -.23);
        at(ctx,x,y,1,()=>tile(ctx,f.face,0,0,scale*(1-p/.72)),turn);
      }
      const glow=ctx.createRadialGradient(x,y,0,x,y,unit*.68);
      glow.addColorStop(0,'#fffceccd');glow.addColorStop(.4,'#ffe89950');glow.addColorStop(1,'#ffda4500');
      oval(ctx,x,y,unit*.68,unit*.68,glow);
      star(ctx,x,y,scale*(7+24*p),'#fffcd5');
      ctx.restore();
      if (f.id<f.other) {
        ctx.save();
        ctx.globalAlpha=.72*(1-p);
        const r=unit*(.35+.53*p);
        if(combo>1){
          const glow=ctx.createLinearGradient(a.x,a.y,b.x,b.y);
          glow.addColorStop(0,'#ffed9200');glow.addColorStop(.5,combo>=5?'#ffe576':'#c5fff7');glow.addColorStop(1,'#ffed9200');
          ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo((a.x+b.x)/2,(a.y+b.y)/2-unit*.76,b.x,b.y);
          ctx.strokeStyle=glow;ctx.lineWidth=scale*4;ctx.stroke();
          star(ctx,(a.x+b.x)/2,(a.y+b.y)/2-unit*.38,unit*.32*Math.sin(p*Math.PI),'#fffbe0');
        }
        for (const center of [a,b]) oval(ctx,center.x,center.y,r,r,null,combo>=5?'#ffdf56':'#fffcd5',3*scale);
        ctx.restore();
      }
    }
    for(const p of sparks) {
      if (!points[p.id]) continue;
      const {x,y}=points[p.id],{vx,vy,t,k}=p;
      const radius=10*scale*Math.sin(t/.52*Math.PI);
      const sx=x+vx*t*scale,sy=y+(vy*t+125*t*t)*scale;
      if(combo>=3 && k%3===0) leaf(ctx,sx,sy,.75+k+t*5,radius/20,'#fff9a6',garden.light);
      else star(ctx,sx,sy,radius,['#fff990','#ffb64e','white'][k%3]);
    }
    tally(ctx,s,heads);
    if(s.pair){
      const pair=s.pair;
      for(const id of pair.opens){
        const {x,y}=points[id];
        box(ctx,x-.47*unit,y-.53*unit,.94*unit,1.11*unit,unit*.12,'#fff08236','#ffda51',3);
        star(ctx,x+unit*.35,y-.45*unit,unit*.19,'#fff976');
      }
      // The tally shows the outcome off-board. Keep the tiles themselves
      // unobstructed so the next open pair is possible to spot immediately.
    }else if(s.inspecting){
      const point=points[pressed],width=Math.min(86,w*.24,h*.24);
      const x=Math.max(width*.7,Math.min(w-width*.7,point.x));
      const lift=width*.84+unit*.58;
      const y=point.y-lift>width*.75?point.y-lift:Math.min(h-width*.78,point.y+lift);
      ctx.save();
      if(!reduced)ctx.globalAlpha=Math.min(1,(elapsed-drag.since-.32)*12);
      line(ctx,'#f7eb94',3,x,y,point.x,point.y);
      oval(ctx,x,y,width*.67,width*.76,'#064639ed','#f9dc7e',3);
      tile(ctx,board.tiles[pressed],x,y-width*.035,width/80);
      ctx.restore();
    }
    ctx.restore();
  };
}
