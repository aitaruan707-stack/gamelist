import test from 'node:test';
import assert from 'node:assert/strict';
import * as jelly from '../games/jelly.mjs';
import * as mahjong from '../games/mahjong.mjs';
import * as prism from '../games/prism.mjs';
import * as stamp from '../games/stamp.mjs';
import * as vault from '../games/hoard.mjs';

function play(mod,level=1){
  const noop=()=>{},game=mod.createGame({level,hud:noop,gauges:noop,win:noop,lose:noop,sound:noop,toast:noop});
  game.resize(390,620);
  const emit=(type,[x,y])=>game.pointer(type,...game.screenPoint(x,y));
  const tap=p=>{emit('down',p);emit('up',p);};
  const tick=n=>{for(let i=0;i<n;i++)game.update(1/60);};
  return {game,state:game.state,tick,emit,tap};
}

test('A held slice shifts both endpoints equally. Backtracking and cancelling are free',()=>{
  const {emit,tick,state}=play(jelly);
  const aim=()=>{emit('down',[208,81]);emit('move',[208,466]);tick(27);emit('move',[240,466]);};
  aim();assert.ok(state().preview.parallel);
  assert.deepEqual(state().aim,{from:{x:240,y:81},to:{x:240,y:466}});
  assert.deepEqual(state().preview.portions,[50,50]);
  emit('move',[239,350]);assert.equal(state().preview.parallel,false);
  emit('cancel',[0,0]);assert.equal(state().cuts,0);
  aim();emit('up',[240,466]);assert.equal(state().evenness,100);
  assert.equal(state().status,'won');
});

test('A pair previews resulting moves and the forced shuffle without changing the deal',()=>{
  const {state,emit,tap,tick}=play(mahjong);
  const point=id=>{const a=state().tiles.find(p=>p.id===id);return [a.x,a.y];};
  for(const [a,b] of [[23,25],[3,24],[0,19],[1,15],[2,16],[10,14],[13,20],[4,21],[11,12],[5,18]]){
    const u=point(a),v=point(b);
    emit('down',u);emit('move',v);
    const preview=state();emit('up',v);
    assert.equal(preview.movesAfter,state().moves);
  }
  const remaining=state().tiles;
  tap(point(6));emit('down',point(17));tick(12);
  assert.equal(state().willShuffle,true);assert.equal(state().movesAfter,0);
  emit('cancel',point(17));assert.deepEqual(state().tiles,remaining);assert.equal(state().willShuffle,false);
});

test('An in-flight glider and a queued preview agree with the resulting sweep',()=>{
  const {tap,tick,state,emit}=play(prism);
  const s=state();tap(s.targets[1]);tick(2);
  emit('down',s.targets[2]);tick(15);
  const forecast=state();assert.ok(forecast.livePlan);assert.ok(forecast.plan.length);
  assert.deepEqual(state().piles[2],s.piles[2]);
  emit('up',s.targets[2]);tick(130);
  assert.equal(state().returning,1);tick(25);
  assert.equal(state().returning,0);
  assert.ok(forecast.plan.every(k=>!state().tiles[k]));
  assert.equal(state().tray[0].color,6);
  const [x,y]=s.targets[0];tap([x,y-54]);
  assert.equal(state().runners.length,0,'caption should not launch');
});

test('Swipe comparison preserves the live ink and tape order in either layout',()=>{
  const {state,tap,tick,emit,game}=play(stamp,21);
  tap(state().tools[stamp.stages[20].n]);tick(24);
  for(const size of [[390,620],[880,424]]){
    game.resize(...size);
    const {sample:[x,y,w],history}=state();
    emit('down',[x,y]);assert.equal(state().compare,.5);
    emit('move',[x+w,y]);assert.equal(state().compare,1);
    assert.equal(game.use(1),false);
    emit('move',[x-w,y]);assert.equal(state().compare,0);
    emit('up',[x-w,y]);assert.equal(state().compare,null);
    assert.deepEqual(state().history,history);assert.equal(state().tape,1);
  }
});

test('Sorting visits matching chests and conserves cargo, including gems still being collected',()=>{
  const {state,tap,tick}=play(vault);
  const initial=state();
  tap(initial.gems[0].slice(1));
  for(let frame=0;frame<90&&!state().inFlight;frame++)tick(1);
  const source=state(),count=source.carry+source.inFlight;
  assert.ok(count>0);
  tap(source.sortButton);assert.ok(state().sorting);
  for(let frame=0;frame<240;frame++){
    tick(1);const s=state();
    assert.equal(s.remaining+s.inFlight+s.carry+s.stored,s.goal);
  }
  const end=state();
  assert.equal(end.stored,count);assert.equal(end.carry,0);
  assert.equal(end.cash,end.sorted.reduce((n,v,i)=>n+v*(3+i),0));
  tap(end.gems[0].slice(1));tick(108);tap(state().sortButton);assert.ok(state().sorting);
  tap([140,181]);assert.equal(state().sorting,false);assert.deepEqual(state().target,[140,181]);
});

test('Resting a die on the page darkens the proof without spending the layer',()=>{
  const {state,tick,emit}=play(stamp);
  const {tools,canvas}=state();
  const hold=()=>{emit('down',tools[1]);emit('move',canvas);tick(34);};
  hold();assert.equal(state().pressure,1);assert.deepEqual(state().history,[]);
  emit('move',[15,21]);tick(8);assert.equal(state().pressure,0);
  emit('up',[15,21]);assert.deepEqual(state().history,[]);
  hold();emit('up',canvas);tick(1);
  assert.equal(state().motion,'contact');assert.deepEqual(state().history,[1]);
});

test('A pull away from the tape does not lift the entire strip',()=>{
  const {state,tap,emit,tick}=play(stamp,22);
  const {canvas:[x,y,w],tools}=state();
  tap(tools[stamp.stages[21].n]);tick(20);
  emit('down',[x,y-w*.4]);emit('move',[x,y-w]);
  assert.equal(state().peel,0);emit('up',[x,y-w]);
  assert.equal(state().tape,1);
});

test('Sweep markings reserve real tank slots and sorted gems land at a visible vault',()=>{
  const {state,tap,tick}=play(vault);
  tap(state().gems[0].slice(1));
  const plan=state().sweep;
  assert.ok(plan.length>0&&plan.length<=state().capacity);
  tick(108);
  assert.equal(state().carry,plan.length);
  tap(state().sortButton);tick(220);
  const s=state();assert.equal(s.stored,plan.length);
  assert.ok(s.player[1]<s.vaults[0][1]-45);
});
