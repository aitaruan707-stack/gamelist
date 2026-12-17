import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as tiles from '../games/prism.mjs';
import * as road from '../games/sunbay.mjs';
import * as flock from '../games/puffin.mjs';
import * as grove from '../games/glowcap.mjs';
function play(mod,level){
  const result={};
  const game=mod.createGame({level,hud(){},gauges(){},toast(){},sound(){},win(score,stars){Object.assign(result,{score,stars});},lose(reason){result.loss=reason;}});
  game.resize(430,625);
  function tick(n){for(let i=0;i<n&&!result.loss&&!result.stars;i++)game.update(1/60);}
  return {game,result,tick};
}
test('50 mosaics clear without overflow or boosters. Charge counts match the artwork',()=>{
  for(const [i,stage] of tiles.stages.entries()){
    const s=tiles.deal(stage),{game,tick,result}=play(tiles,i+1);
    assert.equal(s.piles.flat().reduce((n,p)=>n+p.count,0),s.tiles.filter(Boolean).length);
    const route=tiles.solve(s);
    for(const col of route){game.key(String((col+1)%10),true);tick(150);}
    tick(45);assert.equal(result.stars,3,'level '+(i+1));
  }
});
test('Tray, hint and undo restore progress but not the cost of the extra pocket',()=>{
  const {game}=play(tiles,38);
  const before=game.state();
  assert.ok(!game.use(1));assert.ok(game.use(0));assert.ok(!game.use(0));
  game.key(String(game.state().hint+1),true);assert.ok(game.use(2));assert.ok(game.use(1));
  assert.deepEqual(game.state().tiles,before.tiles);
  assert.deepEqual(game.state().piles,before.piles);assert.equal(game.state().slots,4);
});
test('50 flights, with moving hoops, each have a three-star route',()=>{
  for(let i=1;i<=50;i++){
    const {game,tick,result}=play(flock,i);
    tick(120);assert.equal(game.state().elapsed,0);
    for(let n=0;n<600&&!result.loss&&!result.stars;n++){
      const pair=game.state().upcoming[0]?.lanes;
      if(pair){
        const score=lane=>lane.value==='×2'?1000:lane.value;
        const best=score(pair[0])>score(pair[1])?pair[0]:pair[1];
        game.pointer('down',...game.screenPoint(best.x,480));
      }
      tick(8);
    }
    assert.equal(result.stars,3,'level '+i);
  }
});
test('A flock can fail. Shield prevents the first loss. Slow time does not stack',()=>{
  const {game,result,tick}=play(flock,1);
  game.key(' ',true);assert.ok(game.use(1));assert.ok(!game.use(1));assert.ok(game.use(2));assert.ok(!game.use(2));
  tick(255);assert.equal(game.state().index,1);assert.equal(game.state().flock,5);tick(900);
  assert.ok(result.loss);
});
test('50 road shifts finish without boosters, including fare, queue and automation upgrades',()=>{
  for(let i=1;i<=50;i++){
    const {game,tick,result}=play(road,i);
    game.key(' ',true);
    for(let t=0;t<500&&!result.stars;t++){
      const {tiers,prices,cash}=game.state();
      const desired=tiers[0]<2?0:tiers[1]<1?1:tiers[2]<2?2:tiers[0]<5?0:tiers[2]<3?2:1;
      if(cash>=prices[desired])game.key(String(desired+1),true);
      game.key(' ',true);tick(14);
    }
    assert.ok(result.stars,'shift '+i);
    assert.ok(game.state().earned>=game.state().goal);
  }
});
test('Automated tolls continue without input and spending does not decrease the goal counter',()=>{
  const {game,tick,result}=play(road,1);
  for(let i=0;i<7;i++){game.key(' ',true);tick(43);}
  const before=game.state();game.key('2',true);
  assert.equal(game.state().cash,before.cash-25);
  assert.equal(game.state().earned,before.earned);
  tick(4500);assert.ok(result.stars);
});
test('Fireflies are reachable and every grove survives a route without boosters',()=>{
  for(let i=1;i<=50;i++){
    const {game,tick,result}=play(grove,i);
    const blocks=new Set(grove.stages[i-1].stumps);
    assert.ok(grove.flow(110,blocks).every((n,j)=>blocks.has(j)?n===-1:n>=0));
    const pos=p=>Math.floor(p.x/30)+13*Math.floor(p.y/30);
    for(let t=0;t<1050&&!result.loss&&!result.stars;t++){
      const {choice,flies,player}=game.state();
      if(choice)game.key('1',true);
      const costs=grove.flow(pos(player),blocks);
      const nearest=[...flies].sort((a,b)=>costs[pos(a)]-costs[pos(b)])[0];
      const goal=pos(nearest),field=grove.flow(goal,blocks),j=pos(player);
      const k=[j+1,j-1,j+13,j-13].find(n=>field[n]>=0&&field[n]<field[j]&&Math.abs(n%13-j%13)<2)??goal;
      game.pointer('move',...game.screenPoint((k%13+.5)*30+20,(Math.floor(k/13)+.5)*30+30));tick(5);
    }
    assert.ok(result.stars,'grove '+i+' '+JSON.stringify(game.state().player));
  }
});

test('Gliders spend one charge per visible tile, wait in the tray and can launch together',()=>{
  const {game,tick}=play(tiles,1);
  const start=game.state();
  game.key('2',true);
  assert.equal(game.state().remaining,start.remaining);
  tick(150);
  assert.equal(game.state().tray[0].color,6);
  assert.equal(game.state().remaining,start.remaining);
  game.key('4',true);
  assert.equal(game.state().tray.length,0);
  for(const k of '13131')game.key(k,true);
  assert.equal(game.state().runners.length,5);
  tick(88);
  const mid=game.state();
  assert.ok(mid.remaining<start.remaining);
  assert.equal(mid.piles.flat().concat(mid.tray,mid.runners).reduce((n,g)=>n+g.count,0),mid.remaining);
  assert.equal(game.use(1),true);
  assert.equal(game.state().runners.length,4);
});

test('A gate rises before a vehicle leaves and makes room for the following car',()=>{
  const {game,tick}=play(road,1);
  game.pointer('down',...game.screenPoint(...game.state().lanes[0].target));
  tick(4);
  let lane=game.state().lanes[0];
  assert.ok(lane.open>0&&lane.open<1);
  assert.equal(lane.queue[0].y,331);
  tick(7);assert.equal(game.state().lanes[0].open,1);
  tick(60);lane=game.state().lanes[0];
  assert.equal(lane.open,0);
  assert.ok(lane.queue[0].y<252);
  assert.ok(lane.queue.every((car,i)=>i===0||car.y-lane.queue[i-1].y>=84.99));
});
test('Early gifts and late moonrise stack upgrades without spending inventory',()=>{
  const {game,tick}=play(grove,18);
  game.key(' ',true);
  tick(900);assert.ok(game.state().choice);
  game.key('3',true);tick(30);
  assert.deepEqual(game.state().gifts,[0,0,1]);
  tick(1230);assert.ok(game.state().choice);
  game.key('2',true);tick(1);
  assert.deepEqual(game.state().gifts,[0,1,1]);
});
