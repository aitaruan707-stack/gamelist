import assert from 'node:assert/strict';
import test from 'node:test';
import * as wild from '../games/wild.mjs';
import * as hoard from '../games/hoard.mjs';
import * as slice from '../games/slice.mjs';

function play(mode,level=1){
  let result;
  const g=mode.createGame({level,hud(){},gauges(){},sound(){},toast(){},
    win(score,stars){assert.equal(result,undefined);assert.ok(score>0);result=stars;},lose(){result=-1;}});
  g.resize(...(level%2?[432,623]:[1130,624]));
  return {...g,result:()=>result,advance(n){for(let i=0;i<n;i++)g.update(1/60);},
    down(xy){g.pointer('down',...g.screenPoint(...xy));},
    up(xy){g.pointer('up',...g.screenPoint(...xy));}};
}

test('Wildheart · matching animals merge, and invalid boosts do not spend stock',()=>{
  const g=play(wild),s=g.state(),friends=()=>g.state().pack.filter(a=>!a.rival);
  assert.equal(g.use(1),false);assert.equal(g.use(2),false);
  g.down(s.slots[1]);g.up(s.slots[2]);
  assert.equal(g.state().merges,1);assert.equal(friends().length,4);
  assert.equal(friends().find(a=>a.slot===2).rank,2);
  assert.ok(g.use(0));assert.equal(friends().length,5);assert.equal(g.state().berries,s.berries);
  g.key(' ',true);assert.equal(g.use(0),false);assert.equal(g.use(1),false);
  assert.ok(g.use(2));assert.equal(g.use(2),false);
  assert.deepEqual(g.boostState(),[0,0,[6,6]]);
  for(let i=0;i<200&&!friends().some(a=>a.hp<a.max);i++)g.advance(1);
  const hp=()=>friends().reduce((s,a)=>s+a.hp,0),before=hp();
  assert.ok(g.use(1));assert.ok(hp()>before);
  assert.ok(friends().every(a=>a.hp<=a.max));
});

test('Wildheart · recruit, combine, and win all 50 battles without boosts',()=>{
  assert.equal(wild.stages.length,50);
  for(let level=1;level<=50;level++){
    const g=play(wild,level);
    while(g.state().berries>=3)g.key('2',true);
    for(let i=0;i<10;i++){
      const {pack,slots}=g.state(),allies=pack.filter(a=>!a.rival&&a.rank<3);
      const twin=a=>allies.find(b=>a.id!==b.id&&a.kind===b.kind&&a.rank===b.rank);
      const a=allies.find(twin);
      if(!a)break;
      g.down(slots[a.slot]);g.up(slots[twin(a).slot]);
    }
    assert.ok(g.state().merges>=2);
    g.down(g.state().start);
    for(let i=0;i<60&&!g.result();i++)g.advance(60);
    assert.ok(g.result()>0,'battle '+level);assert.equal(g.state().phase,'over');
  }
});

test('Vault · spiral pickup, capacity reservation, exact doubled deposit and timers',()=>{
  const g=play(hoard);
  assert.equal(g.use(1),false);assert.ok(g.use(0));assert.equal(g.use(0),false);
  assert.ok(g.use(2));assert.equal(g.use(2),false);
  g.down([102,325]);g.advance(60);
  const s=g.state();assert.ok(s.carry>0);
  assert.deepEqual(g.boostState().map(x=>x?x[1]:0),[8,0,10]);
  assert.ok(g.use(1));
  assert.equal(g.use(1),false);assert.equal(g.state().carry,0);
  assert.equal(g.state().cash,s.bag.reduce((sum,n,i)=>sum+n*(i+3)*2,0));
  g.advance(420);assert.equal(g.boostState()[0],0);
  g.advance(120);assert.equal(g.boostState()[2],0);
});

test('Vault · all 50 vaults are solvable with exact conservation at every transfer',()=>{
  assert.equal(hoard.stages.length,50);
  for(let level=1;level<=50;level++){
    const g=play(hoard,level);
    for(let i=0;i<400&&!g.result();i++){
      const s=g.state();
      assert.equal(s.carry+s.inFlight+s.stored+s.remaining,s.goal);
      assert.ok(s.carry+s.inFlight<=s.capacity);
      if(!s.tiers[2]&&s.cash>=s.prices[2])g.key('3',true);
      else if(s.tiers[0]<4&&s.cash>=s.prices[0])g.key('1',true);
      else if(s.tiers[1]<3&&s.cash>=s.prices[1])g.key('2',true);
      const gap=([x,y])=>Math.hypot(x-s.player[0],y-s.player[1]);
      const next=s.carry+s.inFlight===s.capacity||!s.remaining?
        s.vaults.filter((_,i)=>s.bag[i]):s.gems.map(q=>q.slice(1));
      if(next.length)g.down(next.reduce((a,b)=>gap(a)<gap(b)?a:b));
      g.advance(12);
    }
    assert.equal(g.result(),3,'vault '+level);
    const end=g.state();assert.equal(end.stored,end.goal);
    assert.equal(end.revenue,end.sorted.reduce((sum,n,i)=>sum+n*(i+3),0));
    assert.equal(g.use(0),false);
  }
});

test('Sugar · swipe must cross the treat, exact payments and booster timers',()=>{
  const g=play(slice),[x,y]=g.state().center;
  for(let i=0;i<6;i++){g.down([x,y]);g.up([x,y]);g.advance(7);}
  assert.equal(g.state().charge,6);assert.equal(g.state().hp,1);
  g.down([x-100,y-150]);g.up([x+100,y-150]);assert.equal(g.state().cuts,0);
  g.down([x-100,y-50]);g.up([x+100,y+50]);assert.equal(g.state().cuts,1);
  assert.equal(g.state().charge,0);assert.equal(g.state().cash,16);assert.equal(g.use(1),false);
  g.advance(31);assert.ok(g.use(0));assert.ok(g.use(2));
  assert.equal(g.use(0),false);assert.equal(g.use(2),false);
  assert.deepEqual(g.boostState(),[[8,8],0,[10,10]]);
  assert.ok(g.use(1));assert.equal(g.state().cash,36);assert.equal(g.state().broken,2);
  g.advance(600);assert.deepEqual(g.boostState(),[0,0,0]);
  g.key('2',true);g.advance(60);assert.ok(g.state().hp<g.state().max);
});

test('Sugar · all 50 orders finish via taps, upgrades, and charged swipes',()=>{
  assert.equal(slice.stages.length,50);
  for(let level=1;level<=50;level++){
    const g=play(slice,level);
    for(let i=0;i<600&&!g.result();i++){
      const s=g.state(),[x,y]=s.center;
      if(s.cash>=s.prices[0]&&s.tiers[0]<4)g.down(s.buttons[0]);
      else if(s.cash>=s.prices[1]&&s.tiers[1]<3)g.down(s.buttons[1]);
      if(!s.next){
        if(s.charge===s.maxCharge){g.down([x-130,y]);g.up([x+130,y]);}
        else g.key(' ',true);
      }
      g.advance(10);
    }
    const s=g.state();assert.equal(g.result(),3,'order '+level);
    assert.equal(s.broken,s.goal);assert.ok(s.cuts>0);assert.equal(g.use(1),false);
  }
});
