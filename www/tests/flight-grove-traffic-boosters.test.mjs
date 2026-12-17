import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGame as flight} from '../games/puffin.mjs';
import {createGame as grove} from '../games/glowcap.mjs';
import {createGame as traffic} from '../games/sunbay.mjs';

function play(factory,level=1){
  const game=factory({level,hud(){},gauges(){},toast(){},sound(){},win(){},lose(){}});
  game.resize(430,625);
  const tick=n=>{for(let i=0;i<n;i++)game.update(1/60);};
  return {game,tick};
}

test('A preflight Glide waits for launch and covers exactly seven seconds, Shield absorbs one loss',()=>{
  const {game,tick}=play(flight);
  assert.ok(game.use(0));assert.equal(game.state().formation.entering,4);
  assert.ok(game.use(1));assert.ok(game.use(2));
  assert.deepEqual(game.boostState(),[0,true,[7,7]]);
  assert.equal(game.use(1),false);assert.equal(game.use(2),false);
  tick(100);assert.equal(game.state().slow,7);
  game.key(' ',true);tick(240);
  assert.equal(game.state().flock,9);
  assert.equal(game.state().lastChange.kind,'shield');
  assert.equal(game.boostState()[1],0);
  tick(179);assert.ok(game.state().slow>0);
  tick(1);assert.deepEqual(game.boostState(),[0,0,0]);
  assert.ok(Math.abs(game.state().elapsed-7*.58)<1e-6);
});

test('No Shield or Glide can be consumed after the last hoop',()=>{
  const {game,tick}=play(flight);
  for(let i=0;i<10;i++)game.use(0);
  game.key(' ',true);
  for(let i=0;i<1500&&game.state().index<10;i++)tick(1);
  assert.equal(game.state().index,10);
  assert.equal(game.use(1),false);assert.equal(game.use(2),false);
  tick(70);assert.equal(game.use(0),false);
});

test('Bloom uses the visible light value and Pulse only spends on targets within its radius',()=>{
  const {game,tick}=play(grove);
  for(const i of [0,1,2])assert.equal(game.use(i),false);
  game.key('d',true);game.key('d',false);tick(2);
  assert.ok(game.state().light<100);
  assert.equal(game.use(0),false);
  tick(118);
  const {light,hits,enemies,player,pulseRange}=game.state();
  const expected=enemies.filter(e=>Math.hypot(e.x-player.x,e.y-player.y)<pulseRange).length;
  assert.ok(expected>0&&expected<enemies.length);
  assert.ok(game.use(0));assert.equal(game.state().bloom.gain,100-Math.ceil(light));
  assert.equal(game.use(0),false);
  assert.ok(game.use(2));assert.equal(game.state().pulse.count,expected);
  assert.equal(game.state().hits,hits+expected);
  assert.equal(game.use(2),false);
});

test('Frost immobilizes wisps for six active seconds and cannot be extended by another activation',()=>{
  const {game,tick}=play(grove);
  game.key('d',true);game.key('d',false);
  const pos=()=>game.state().enemies.slice(0,4).map(e=>[e.x,e.y]);
  const before=pos();
  assert.ok(game.use(1));assert.deepEqual(game.boostState(),[0,[6,6],0]);
  tick(90);assert.equal(game.use(1),false);tick(270);
  assert.deepEqual(pos(),before);assert.deepEqual(game.boostState(),[0,0,0]);
  tick(5);assert.notDeepEqual(pos(),before);
});

test('Rush and Bonus count down independently, and Pass pays the full queue only once',()=>{
  const {game,tick}=play(traffic);
  assert.ok(game.use(0));assert.equal(game.use(0),false);
  assert.ok(game.use(1));assert.equal(game.use(1),false);
  assert.deepEqual(game.boostState(),[[10,10],[10,10],0]);
  assert.ok(game.use(2));assert.equal(game.use(2),false);
  assert.equal(game.state().earned,40);assert.equal(game.state().served,4);
  assert.deepEqual(game.state().pass,{cars:4,amount:40,at:0});
  assert.ok(game.state().departing.every(car=>car.pass));
  tick(599);assert.ok(game.state().bonus>0&&game.state().rush>0);
  tick(1);assert.deepEqual(game.boostState(),[0,0,0]);
  game.key(' ',true);assert.equal(game.state().earned,45);
});

test('Unknown inventory slots are never consumed',()=>{
  for(const factory of [flight,grove,traffic]){
    const {game}=play(factory);
    for(const i of [-1,3,NaN])assert.equal(game.use(i),false);
    assert.deepEqual(game.boostState(),[0,0,0]);
  }
});
