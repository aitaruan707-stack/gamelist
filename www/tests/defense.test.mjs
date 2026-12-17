import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame, stages, help, items } from '../games/defense.mjs';

test('English UI keeps English labels and uses the correct shard count', () => {
  const text=[help.en,...items.en];
  const game=createGame({
    level:17,zh:false,sound(){},toast(t){text.push(t);},hud(...labels){text.push(...labels);},
    win(){},lose(reason){text.push(reason);}
  });
  const tap=({x,y})=>{game.pointer('down',x,y);game.pointer('up',x,y);};
  const {towers,startWave}=game.state();
  tap(towers[0]);tap(towers[1]);tap(towers[0]);
  assert.equal(text.at(-1),'You need 30 more shards.');
  tap(startWave);
  for(let i=0;i<150 && game.state().shards<39;i++)game.update(0.1);
  assert.equal(game.state().shards,39);
  tap(towers[0]);
  assert.equal(text.at(-1),'You need 1 more shard.');
  assert.doesNotMatch(text.join(' '),/\p{Script=Han}/u);
});

function battle(level = 1) {
  const results = [];
  const game = createGame({
    level, zh: false, toast(){}, sound(){}, hud(){},
    win(points,stars) { results.push({outcome:'won',points,stars}); },
    lose(reason) { results.push({outcome:'lost',reason}); }
  });
  return {
    ...game, results,
    tap({x,y}) { game.pointer('down',x,y); game.pointer('up',x,y); }
  };
}

test('Setup waits for input. Locks, costs and failed purchases preserve shards.', () => {
  const g = battle(), s = g.state();
  g.update(10);
  assert.deepEqual(g.state(),s);
  for (const id of [0,1,2]) assert.equal(g.use(id),false);
  g.tap(s.towers[2]);
  assert.equal(g.state().shards,50);
  g.tap(s.towers[1]);
  g.tap(s.towers[1]);
  assert.equal(g.state().towers[1].tier,1);
  assert.equal(g.state().shards,25);
  g.tap(s.towers[0]);
  assert.equal(g.state().shards,0);
});

test('Movement via keyboard and touch, bounds and cancellation', () => {
  const g = battle();
  g.key('KeyW',true);
  g.update(2);
  g.key('KeyW',false);
  assert.equal(g.state().hero.y,64);
  g.pointer('down',100,150);
  g.pointer('move',220,150);
  g.update(2);
  assert.equal(g.state().hero.x,446);
  g.pointer('cancel');
  const {hero} = g.state();
  g.update(1);
  assert.deepEqual(g.state().hero,hero);
});

test('A swipe can originate at a tower. Reversing a long swipe reverses direction before crossing the start point.', () => {
  const g=battle();
  g.pointer('down',112,198);
  g.pointer('move',268,198);
  g.update(0.3);
  const far=g.state().hero.x;
  assert.ok(far>240);
  g.pointer('move',201,198);
  g.update(0.2);
  assert.ok(g.state().hero.x<far);
  g.pointer('up',112,198);
  assert.equal(g.state().shards,50);
  const stopped=g.state().hero;
  g.update(0.5);
  assert.deepEqual(g.state().hero,stopped);
});

test('Ground press stops tap travel immediately. Long holds preview tower range without spending shards.', () => {
  const g=battle();
  g.tap({x:400,y:90});
  g.update(0.1);
  const position=g.state().hero;
  assert.ok(g.state().waypoint);
  g.pointer('down',34,430);
  assert.equal(g.state().waypoint,null);
  g.update(0.7);
  g.pointer('up',34,430);
  g.update(1);
  assert.deepEqual(g.state().hero,position);
  g.pointer('down',112,198);
  g.update(0.5);
  assert.equal(g.state().towerPreview,0);
  g.pointer('up',112,198);
  assert.equal(g.state().towerPreview,null);
  assert.equal(g.state().shards,50);
  g.tap(g.state().towers[0]);
  assert.equal(g.state().towers[0].tier,1);
  assert.equal(g.state().shards,25);
});

test('Frost trades tower damage for an area slow. A tap or Q restores Star without spending resources.', () => {
  function active(mode){
    const g=battle();
    g.tap(g.state().towers[1]);
    g.tap(g.state().startWave);
    g.tap(g.state().stances[mode]);
    g.update(1.4);
    return g;
  }
  const frost=active('frost'),star=active('star');
  const slowed=frost.state().enemies[0],normal=star.state().enemies[0];
  assert.ok(slowed.chill>0 && normal.chill===0);
  assert.ok(slowed.y<normal.y);
  assert.equal(slowed.hp-normal.hp,3);
  frost.key('q',true);frost.key('q',true);
  assert.equal(frost.state().stance,'star');
  frost.key('q',false);
  frost.tap(frost.state().stances.frost);
  assert.equal(frost.state().stance,'frost');
  assert.equal(frost.state().shards,25);
});

test('A Star impact shatters Frost once and cannot claim another bonus until reapplied', () => {
  const g=battle();
  g.tap(g.state().towers[1]);
  g.tap(g.state().startWave);
  g.tap(g.state().stances.frost);
  g.update(1);
  const first=g.state().enemies[0];
  assert.equal(first.hp,24);
  assert.ok(first.chill>0);
  g.tap(g.state().stances.star);
  g.update(0.6);
  const after=g.state();
  assert.equal(after.shatters,1);
  assert.equal(after.enemies[0].hp,4);
  assert.equal(after.enemies[0].chill,0);
  g.update(1.2);
  assert.equal(g.state().shatters,1);
});

test('Responsive projections keep towers and wave controls hittable and arrows screen-relative', () => {
  for (const [w,h] of [[390,660],[1366,610],[844,265],[320,405],[480,560],[900,405],[405,900]]) {
    const g=battle();
    const initial=g.state();
    g.resize(w,h);
    assert.deepEqual(g.state(),initial);
    const at=({x,y})=>g.screenPoint(x,y);
    for(const p of [...initial.towers,initial.base,initial.hero,initial.startWave]) {
      const [x,y]=at(p);
      assert.ok(x>0 && x<w && y>0 && y<h);
    }
    const tap=([x,y])=>g.tap({x,y});
    tap(at(initial.towers[0]));
    tap(at(initial.towers[1]));
    assert.deepEqual(g.state().towers.map(t=>t.tier),[1,1,0,0]);
    tap(g.screenPoint(335,521));
    assert.equal(g.state().phase,'wave');
    tap(at(g.state().stances.frost));
    assert.equal(g.state().stance,'frost');
    tap(at(g.state().stances.star));
    assert.equal(g.state().stance,'star');
    const [x,y]=at(initial.hero);
    g.key('ArrowRight',true);
    g.update(0.1);
    g.key('ArrowRight',false);
    const [right,sameHeight]=at(g.state().hero);
    assert.ok(right>x && sameHeight===y);
    g.pointer('down',x,y);
    g.pointer('move',x,y-40);
    g.update(0.1);
    const [sameColumn,up]=at(g.state().hero);
    assert.ok(sameColumn===right && up<y);
    const current=g.state();
    g.resize(h,w);
    assert.equal(current.joystick,true);
    assert.deepEqual(g.state(),{...current,joystick:false});
    g.update(0.1);
    assert.deepEqual(g.state().hero,current.hero);
    tap(g.screenPoint(240,185));
    g.update(1.5);
    assert.deepEqual(g.state().hero,{x:240,y:185});
    assert.equal(g.state().waypoint,null);
  }
});

test('Freeze holds incoming wave, flash grants one payout and cannot re-hit cleared enemies', () => {
  const g = battle();
  g.tap(g.state().startWave);
  g.update(0.3);
  const before = g.state();
  assert.equal(before.enemies.length,1);
  assert.equal(g.use(2),true);
  assert.equal(g.use(2),false);
  g.update(2);
  assert.deepEqual(g.state().enemies,before.enemies);
  assert.equal(g.use(0),true);
  assert.equal(g.use(0),false);
  assert.equal(g.state().shards,before.shards+5);
  g.update(4);
  assert.equal(g.state().freeze,0);
  assert.ok(g.state().enemies.length>0);
});

test('Healing is capped, loss triggers once, end-state items are rejected', () => {
  const g=battle(24);
  g.tap(g.state().startWave);
  for(let i=0;i<300 && g.state().hp===100;i++) g.update(0.1);
  assert.equal(g.use(1),true);
  assert.equal(g.state().hp,100);
  assert.equal(g.use(1),false);
  g.update(180);
  assert.equal(g.state().hp,0);
  assert.equal(g.results.length,1);
  assert.equal(g.results[0].outcome,'lost');
  assert.equal(g.use(1),false);
});

test('All 50 stages can be won without boosters. No stalled routes or duplicate settlements.', () => {
  assert.equal(stages.length,50);
  assert.equal(new Set(stages.map(s=>s.map)).size,13);
  for (let level=1;level<=50;level++) {
    const g=battle(level);
    g.tap(g.state().startWave);
    const build=[0,1,2,3,3,2,3,2,1,0,1,0];
    const encountered=new Set();
    for(let i=0;i<1500 && !g.results.length;i++) {
      const {hero,towers,enemies,shards}=g.state();
      for (const enemy of enemies) encountered.add(enemy.type);
      const t=towers[build[0]];
      if (t && !t.locked && t.cost<=shards) {g.tap(t); build.shift();}
      // Steer toward the furthest advancing enemy using only visible positions.
      const f=enemies.sort((a,b)=>b.y-a.y)[0];
      if (f) {
        g.pointer('down',240,280);
        g.pointer('move',240+(f.x-hero.x)*0.5,280+(Math.max(170,f.y)-hero.y)*0.5);
      } else g.pointer('cancel');
      for(let frame=0;frame<6;frame++) g.update(1/60);
    }
    g.update(2);
    assert.equal(g.results.length,1,'level '+level);
    assert.equal(g.results[0].outcome,'won','level '+level);
    assert.ok(g.results[0].points>0 && [1,2,3].includes(g.results[0].stars));
    assert.equal(g.state().wave,stages[level-1].waves);
    assert.equal(g.state().enemies.length,0);
    assert.ok(encountered.has('royal'));
    assert.equal(encountered.has('wisp'),level>=25);
    assert.equal(encountered.has('bloom'),level>=31);
    assert.equal(encountered.has('bud'),level>=37);
    assert.equal(encountered.has('seed'),level>=37);
  }
});
