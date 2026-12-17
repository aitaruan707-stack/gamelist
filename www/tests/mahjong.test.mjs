import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame, levels} from '../games/mahjong.mjs';

function round(level) {
  const events=[];
  const game=createGame({
    level,zh:level%2===0, sound(){}, toast:text=>events.push(['toast',text]),hud(){},
    win:(score,stars)=>events.push(['win',score,stars]),lose:message=>events.push(['lose',message])
  });
  const tap=({x,y})=>{game.pointer('down',x,y);game.pointer('up',x,y);};
  const hinted=()=>{
    assert.ok(game.use(0));
    const {tiles,hint}=game.state();
    const [a,b]=hint.map(id=>tiles.find(t=>t.id===id));
    assert.ok(a.free && b.free && a.face===b.face && a.id!==b.id);
    tap(a);tap(b);
    game.update(.54);
  };
  return {...game,tap,hinted,events};
}

test('Bamboo Mist Mahjong: 50 seeded boards are solvable by tapping legal hints',()=>{
  assert.equal(levels.length,50);
  for (let i=0;i<levels.length;i++) {
    const g=round(i+1);
    const initial=g.state();
    const [pattern,limit]=levels[i];
    assert.equal(initial.seconds,limit);
    assert.equal(initial.duration,limit);
    assert.equal(initial.bestCombo,0);
    assert.equal(initial.tiles.length,Array.from(pattern).reduce((p,c)=>p+({a:6,b:8,c:4,d:6,g:4,h:6,i:4}[c] || +c || 0),0));
    assert.equal(Math.max(...initial.tiles.map(t=>t.z)),pattern.split('/').length-1);
    assert.ok(initial.tiles.some(t=>!t.free));
    assert.ok(initial.tiles.every(t=>t.x>12&&t.x<468&&t.y>12&&t.y<548));
    for(let p=1;p<=initial.target;p++) {
      g.hinted();
      assert.equal(g.state().pairs,p);
    }
    assert.equal(g.state().tiles.length,0);
    assert.equal(g.state().bestCombo,initial.target);
    assert.equal(g.events.length,1);
    assert.equal(g.events[0][0],'win');
    assert.equal(g.events[0][2],3);
    assert.equal(g.state().mode,'won');
    assert.ok(!g.use(1));
    g.update(limit+1);
    assert.equal(g.events.length,1);
  }
});

test('Bamboo Mist Mahjong: blocked tiles, undo, reshuffle, keyboard and timeout',()=>{
  const sample=round(1);
  const initial=sample.state();
  assert.ok(!sample.use(1));
  const blocked=initial.tiles.find(t=>!t.free && t.z===1);
  sample.tap(blocked);
  assert.equal(sample.state().selected,-1);
  sample.hinted();
  assert.ok(sample.use(1));
  assert.deepEqual(sample.state().tiles,initial.tiles);
  assert.equal(sample.state().score,0);
  assert.ok(sample.use(2));
  const counts=tiles=>tiles.map(t=>t.face).sort();
  assert.notDeepEqual(sample.state().tiles,initial.tiles);
  assert.deepEqual(counts(sample.state().tiles),counts(initial.tiles));
  sample.key('ArrowRight',true);
  sample.key('Enter',true);
  assert.equal(sample.state().focus,sample.state().selected);
  sample.update(120);
  sample.update(120);
  assert.equal(sample.state().mode,'lost');
  assert.ok(!sample.use(0));
  assert.equal(sample.events.filter(([key])=>key==='lose').length,1);
});

test('Bamboo Mist Mahjong: drag pairs, deviate from solutions and request new hints',()=>{
  for (const level of [1,7,18,24,27,36,45,50]) {
    const g=round(level);
    const count=g.state().target;
    for(let i=0;i<count;i++){
      if (i===2) assert.ok(g.use(2));
      if (i%4===3 && g.use(0)) {
        assert.ok(!g.use(0));
        const {hint,tiles}=g.state();
        hint.forEach(id=>g.tap(tiles.find(t=>t.id===id)));
      } else {
        const open=g.state().tiles.filter(t=>t.free);
        const a=open.find(t=>open.some(u=>t.face===u.face && t!==u));
        const b=open.find(t=>t.face===a.face&&t!==a);
        g.pointer('down',a.x,a.y);g.pointer('up',b.x,b.y);
      }
      g.update(.65);
      assert.equal(g.state().pairs,i+1);
    }
    assert.equal(g.state().mode,'won');
  }
});

test('Bamboo Mist Mahjong: a dead end triggers a free redeal, and remains undoable',()=>{
  const g=round(1);
  for(const pair of [[23,25],[3,24],[0,19],[1,15],[2,16],[10,14],[13,20],[4,21],[11,12],[5,18],[6,17]]) {
    for (const id of pair) g.tap(g.state().tiles.find(t=>t.id===id));
  }
  assert.equal(g.state().pairs,11);
  assert.equal(g.events.length,1);
  assert.match(g.events[0][1],/free shuffle/);
  assert.ok(g.state().moves>0);
  assert.ok(g.use(1));
  assert.equal(g.state().pairs,10);
  assert.equal(g.state().tiles.length,6);
});

test('Bamboo Mist Mahjong: phone, desktop and landscape resizing preserves every deal and tap',()=>{
  const sizes=[[390,660],[1366,610],[844,265],[320,405],[280,360],[670,203],[480,560]];
  for (let level=1;level<=50;level++) {
    const g=round(level);
    const initial=g.state();
    for(const [w,h] of sizes) {
      const before=g.state();
      g.resize(w,h);
      assert.deepEqual(g.state(),before);
      for (const t of initial.tiles) {
        const [x,y]=g.screenPoint(t.x,t.y);
        assert.ok(x>0 && x<w && y>0 && y<h);
        if (!t.free) continue;
        g.tap({x,y});
        assert.equal(g.state().selected,t.id,'Unexpected selection in level '+level+' at '+w+'×'+h);
        g.tap({x,y});
      }
    }
    for(let i=0;i<initial.target;i++){
      assert.ok(g.use(0));
      const {hint,tiles}=g.state();
      for(const [j,id] of hint.entries()) {
        g.resize(...sizes[(i+j)%sizes.length]);
        const t=tiles.find(t=>t.id===id);
        const [x,y]=g.screenPoint(t.x,t.y);
        g.tap({x,y});
      }
      g.update(.61);
    }
    assert.equal(g.state().mode,'won');
  }
});

test('Bamboo Mist Mahjong: five new gardens, distinct layouts and 144-tile finale',()=>{
  assert.equal(new Set(levels.map(([layout])=>layout)).size,50);
  for (const [level,theme,kinds] of [[24,'bamboo',20],[25,'cloud',22],[31,'plum',24],[37,'autumn',27],[43,'moon',30],[49,'gold',32]]) {
    const s=round(level).state();
    assert.equal(s.garden,theme);
    assert.equal(new Set(s.tiles.map(t=>t.face)).size,kinds);
    for(const tile of s.tiles) {
      assert.equal(s.tiles.filter(other=>other.face===tile.face).length%2,0);
    }
  }
  assert.equal(round(50).state().tiles.length,144);
});

test('Bamboo Mist Mahjong: fifth quick match refunds time from level 25, with no undo farming',()=>{
  for (const level of [24,25,50]) {
    const g=round(level);
    const limit=g.state().seconds;
    const first=g.state().tiles.find(t=>t.free);
    g.tap(first);g.tap(first);
    g.update(8);
    for(let k=0;k<5;k++) g.hinted();
    const expected=limit-10+(level>=25?3:0);
    assert.equal(g.state().seconds,expected);
    assert.equal(g.state().combo,5);
    for(let k=0;k<5;k++) assert.ok(g.use(1));
    for(let k=0;k<5;k++) g.hinted();
    assert.equal(g.state().seconds,expected-3);
    g.update(4);
    assert.equal(g.state().combo,0);
  }
});

test('Bamboo Mist Mahjong: only the first valid selection starts the clock',()=>{
  const g=round(1);
  const tile=id=>g.state().tiles.find(t=>t.id===id);
  g.update(200);
  g.tap(tile(21));
  assert.equal(g.state().blockReason,'sides');
  g.update(4);
  // Tile 5 has a visible left edge, but is overlapped by tile 20.
  g.tap({...tile(5),x:109});
  assert.equal(g.state().blockReason,'covered');
  g.update(5);
  assert.equal(g.state().seconds,110);
  assert.equal(g.state().started,false);
  assert.equal(g.state().blocked,-1);
  g.tap(tile(20));
  g.update(3);
  assert.equal(g.state().started,true);
  assert.equal(g.state().seconds,107);
  assert.deepEqual(g.events,[]);
});

test('Bamboo Mist Mahjong: consecutive taps on newly exposed tiles never wait for animation',()=>{
  const g=round(1);
  const t=id=>g.state().tiles.find(t=>t.id===id);
  for (const i of [20,22,4,21,23,25,3,24]) g.tap(t(i));
  assert.equal(g.state().pairs,4);
  assert.equal(g.state().combo,4);
  assert.equal(g.state().score,490);
  g.update(4);
  assert.equal(g.state().combo,0);
  assert.equal(g.state().bestCombo,4);
  const open=g.state().tiles.filter(t=>t.free);
  const legal=open.reduce((n,a,i)=>n+open.slice(i+1).filter(b=>a.face===b.face).length,0);
  assert.equal(g.state().moves,legal);
});

test('Bamboo Mist Mahjong: small-screen drag tolerates a seam and touch jitter, never a wrong centre',()=>{
  const g=round(50);
  g.resize(320,405);
  const free=g.state().tiles.filter(t=>t.free);
  const a=free.find(t=>free.some(u=>u.id!==t.id&&u.face===t.face));
  const b=free.find(t=>t.face===a.face&&t.id!==a.id);
  const c=free.find(t=>t.face!==a.face);
  const [ax,ay]=g.screenPoint(a.x,a.y),[bx,by]=g.screenPoint(b.x,b.y);
  g.pointer('down',ax,ay);
  g.pointer('up',ax+7,ay-3);
  assert.equal(g.state().selected,a.id);
  g.tap({x:ax,y:ay});
  g.pointer('down',ax,ay);
  g.pointer('move',...g.screenPoint(c.x,c.y));
  assert.equal(g.state().dragTarget,-1);
  g.pointer('cancel');
  assert.equal(g.state().selected,-1);
  g.pointer('down',ax,ay);
  g.pointer('move',bx-18,by+4);
  assert.equal(g.state().dragTarget,b.id);
  g.pointer('up',bx-18,by+4);
  assert.equal(g.state().pairs,1);
});
