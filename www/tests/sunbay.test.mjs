import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame} from '../games/sunbay.mjs';

function shift(level=1){
  const sounds=[];
  const game=createGame({level,hud(){},gauges(){},toast(){},win(){},sound:name=>sounds.push(name)});
  game.resize(390,605);
  function tick(frames){for(let i=0;i<frames;i++)game.update(1/60);}
  function tap(i=0){game.pointer('down',...game.screenPoint(...game.state().lanes[i].target));}
  return {game,tap,tick,sounds};
}

test('An early tap queues one driver per gate, with no duplicate credits on repeat taps',()=>{
  const {game,tap,tick,sounds}=shift();
  tap();tick(2);
  for(let n=0;n<9;n++)tap();
  assert.equal(game.state().served,1);
  assert.equal(game.state().lanes[0].pending,true);
  assert.equal(sounds.filter(s=>s==='queue').length,1);
  tick(150);
  const state=game.state();
  assert.equal(state.served,2);
  assert.equal(state.earned,10);
  assert.equal(state.lanes[0].pending,false);
  assert.ok(sounds.includes('gateClose'));
  assert.ok(state.income>0);
  tick(360);
  assert.equal(game.state().income,0);
  assert.equal(game.state().cash,10);
});

test('After a pass, arriving cars never spawn on top of the departing queue',()=>{
  const {game,tick}=shift(20);
  assert.ok(game.use(0));tick(30);
  assert.ok(game.use(2));
  for(let i=0;i<220;i++){
    tick(1);
    const {lanes,departing}=game.state();
    const cars=[...departing,...lanes[0].queue];
    assert.ok(cars.every((car,j)=>!j||car.y-cars[j-1].y>=84.99));
  }
});

test('Lane purchase moves existing traffic smoothly and taps still target the selected lane',()=>{
  const {game,tap,tick}=shift(30);
  for(let i=0;i<7;i++){tap();tick(70);}
  const x=game.state().lanes[0].x;
  const before=game.state().cash;
  game.key('3',true);
  assert.equal(game.state().cash,before-48);
  tick(5);
  const mid=game.state().lanes[0].x;
  tick(30);
  const after=game.state().lanes[0].x;
  assert.ok(after<mid&&mid<x);
  tap(1);
  assert.ok(!game.state().lanes[0].pending);
  assert.ok(game.state().lanes[1].pending||game.state().lanes[1].delay>1);
});
