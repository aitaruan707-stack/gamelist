import test from 'node:test';
import assert from 'node:assert/strict';
import * as wild from '../games/wild.mjs';
import * as hoard from '../games/hoard.mjs';
import * as slice from '../games/slice.mjs';
import * as grove from '../games/glowcap.mjs';
import * as defense from '../games/defense.mjs';

function play(mode,level,wide){
  const game=mode.createGame({level,hud(){},gauges(){},sound(){},toast(){},win(){},lose(){}});
  game.resize(...(wide?[1140,605]:[390,622]));
  const point=xy=>Array.isArray(xy)?xy:[xy.x,xy.y];
  const send=(action,xy)=>game.pointer(action,...game.screenPoint(...point(xy)));
  const tap=xy=>{send('down',xy);send('up',xy);};
  const drag=(a,b)=>{send('down',a);send('move',b);send('up',b);};
  const tick=n=>{for(let i=0;i<n;i++)game.update(1/60);};
  return {...game,send,tap,drag,tick};
}

for(const wide of [false,true]){
  const orientation=wide?'landscape':'portrait';
  test('Wildheart · drag a card to place, promote or cancel · '+orientation,()=>{
    const g=play(wild,1,wide),s=g.state();
    const at=i=>g.state().pack.find(a=>!a.rival&&a.slot===i);
    g.drag(s.cards[0],s.slots[4]);
    g.drag(s.cards[1],[310,80]);
    g.send('down',s.cards[2]);g.send('cancel',s.slots[7]);
    assert.deepEqual(g.state(),s);
    g.drag(s.cards[1],s.slots[3]);
    assert.equal(at(3).kind,1);
    assert.equal(g.state().berries,s.berries-3);
    g.drag(s.cards[1],s.slots[3]);
    assert.equal(at(3).rank,2);
    assert.equal(g.state().merges,1);
    assert.equal(g.state().berries,s.berries-6);
    g.drag(s.cards[1],s.slots[4]);
    assert.equal(at(4).rank,1);
    g.tap(s.start);g.tick(75);
    const target=g.state().targets[0];
    assert.ok(target);g.tap(target.point);assert.equal(g.state().focus,target.id);
    g.tap(target.point);assert.equal(g.state().focus,null);
  });
  test('Vault · follow the drawn corners, sort three colors, interrupt with keys · '+orientation,()=>{
    const g=play(hoard,1,wide),s=g.state();
    const jewel=s.gems[0].slice(1);
    g.send('down',jewel);
    for(const xy of s.vaults)g.send('move',xy);
    g.send('up',s.vaults[2]);assert.equal(g.state().route.length,3);
    for(let i=0;i<280;i++){
      g.tick(1);
      const u=g.state();
      assert.equal(u.carry+u.inFlight+u.stored+u.remaining,s.goal);
      assert.ok(u.carry+u.inFlight<=u.capacity);
    }
    assert.ok(g.state().sorted.every(n=>n>0));
    assert.equal(g.state().target,null);
    g.drag(jewel,s.vaults[1]);g.key('w',true);
    assert.deepEqual(g.state().route,[]);assert.equal(g.state().target,null);
  });
  test('Sugar · hold, stop at full charge and split without lifting · '+orientation,()=>{
    const g=play(slice,1,wide),s=g.state(),[x,y]=s.center;
    g.send('down',s.center);g.tick(180);
    assert.equal(g.state().charge,6);assert.equal(g.state().taps,6);
    assert.equal(g.state().hp,1);
    g.send('move',[x+132,y+27]);g.send('up',[x+132,y+27]);
    assert.equal(g.state().cuts,1);assert.equal(g.state().cash,16);assert.ok(!g.state().holding);
    g.tick(33);
    g.send('down',s.center);g.send('cancel',s.center);
    const hp=g.state().hp;g.tick(90);assert.equal(g.state().hp,hp);
  });
  test('Crystal · focus follows a moving shadow, releases and respects range · '+orientation,()=>{
    const g=play(defense,1,wide),s=g.state();
    g.tap(s.towers[1]);g.tap(s.startWave);g.tick(20);
    g.tap(g.state().enemies[0]);
    assert.equal(g.state().waypoint,null);
    const lock=g.state().focus;assert.ok(lock);assert.equal(lock.casters,0);
    g.tick(5);assert.ok(g.state().focus.y>lock.y);
    g.tap(g.state().enemies[0]);assert.equal(g.state().focus,null);
    g.tap(g.state().enemies[0]);let cast=false;
    for(let j=0;j<300;j++){g.tick(1);if(g.state().focus?.casters)cast=true;}
    assert.ok(cast);assert.equal(g.state().focus,null);
  });
  test('Crystal · prioritizing one of two shadows redirects the next spell · '+orientation,()=>{
    function firstPair(focus){
      const g=play(defense,1,wide);
      g.tap([240,145]);g.tick(78);
      g.tap(g.state().startWave);g.tick(84);
      if(focus)g.tap(g.state().enemies[0]);
      g.tick(36);
      return g.state().enemies.map(e=>e.hp);
    }
    assert.deepEqual(firstPair(false),[23,23]);
    assert.deepEqual(firstPair(true),[12,34]);
  });
}

test('Glowcap · tap any of the 250 opening fireflies, travel around stumps and collect it',()=>{
  let bends=0;
  for(let level=1;level<=50;level++)for(let i=0;i<5;i++){
    const g=play(grove,level,level%2===0),s=g.state(),fly=s.flies[i],xy=s.flyTargets[i];
    g.tap(xy);
    if(g.state().route.length>1)bends++;
    for(let j=0;j<300;j++){
      const {player,stumps,choice,flies}=g.state();
      assert.ok(stumps.every(p=>Math.hypot(player.x-p.x,player.y-p.y)>=26-1e-6));
      if(!flies.includes(fly))break;
      if(choice)g.key('1',true);
      g.tick(1);
    }
    assert.ok(!g.state().flies.includes(fly),'missed firefly '+i+' in grove '+level);
    assert.deepEqual(g.state().route,[]);
  }
  assert.ok(bends>10);
});
