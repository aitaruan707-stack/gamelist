import test from 'node:test';
import assert from 'node:assert/strict';
import * as road from '../games/sunbay.mjs';
import * as flight from '../games/puffin.mjs';
import * as race from '../games/stunt.mjs';
import * as bay from '../games/fishing.mjs';
import * as voyage from '../games/tide.mjs';

function play(module,level=1,w=390,h=610){
  const ignore=()=>{},sound=[];
  const game=module.createGame({level,hud:ignore,gauges:ignore,toast:ignore,win:ignore,lose:ignore,sound:k=>sound.push(k)});
  game.resize(w,h);
  const tick=(frames=1)=>{for(let i=0;i<frames;i++)game.update(1/60);};
  const touch=(xy,type='down')=>game.pointer(type,...game.screenPoint(...xy));
  const press=k=>{game.key(k,true);game.key(k,false);};
  return {game,sound,tick,touch,press,state:game.state};
}

test('Puffin Rush maps a perspective tap to a moving hoop until it passes',()=>{
  const {state,tick,touch}=play(flight,50);
  for(let j=0;j<7;j++){
    const s=state(),gate=s.upcoming[0];
    const lane=gate.lanes.findIndex(l=>l.value==='×2'||l.value>1||l.value===0);
    const {ring}=gate.lanes[lane];
    touch([ring.x,ring.y]);touch([ring.x,ring.y],'up');
    assert.equal(state().locked,lane);
    for(let f=0;f<160&&state().index===j;f++)tick();
    assert.equal(state().index,j+1);
    assert.equal(state().locked,-1);
    assert.equal(state().perfect,j+1);
    assert.equal(state().formation.followers,state().flock-1);
  }
  const r=state().upcoming[0].lanes[0].ring;
  touch([r.x,r.y]);touch([260,520],'move');assert.equal(state().locked,-1);
});

test('Sunbay changes queue after expansion without creating a second fare',()=>{
  const {state,tick,touch,press}=play(road,30);
  for(let i=0;i<6;i++){press(' ');tick(50);}
  const before=state();
  press('3');tick(32);
  assert.equal(state().changes,1);
  const next=state(),transit=next.lanes[1].queue[0].merge;
  assert.equal(transit.from,0);assert.equal(transit.to,1);
  assert.equal(next.cash,before.cash-before.prices[2]);
  assert.equal(next.earned,before.earned);
  tick(186);
  const [a,b]=state().lanes;
  assert.ok(!b.queue[0].merge);
  touch(a.target);
  touch(b.target,'move');
  touch(a.target,'move');
  touch(b.target,'move');
  touch(b.target,'up');
  tick(55);
  assert.equal(state().served,before.served+2);
  assert.ok(state().lanes.every(l=>!l.pending));
});

test('Nitro Skyline awards draft charge behind a rival and stops when switching lanes',()=>{
  const {state,tick,touch}=play(race);
  touch(state().lanes[2]);tick(78);
  const s=state();
  assert.ok(s.drafting&&s.slip>0&&s.draftCharge>0);
  assert.ok(s.charge>.6);
  touch(s.gemTarget);
  assert.equal(state().lane,s.upcoming[0].preferred);tick(20);
  assert.equal(state().drafting,false);
  const total=state().draftCharge;tick(14);assert.equal(state().draftCharge,total);
  for(let i=0;i<120&&!state().upcoming[0].ramp;i++)tick();
  const upcoming=state();
  assert.ok(upcoming.upcoming[0].ramp);
  touch(upcoming.gemTarget);
  assert.equal(state().lane,upcoming.upcoming[0].preferred);
});

test('Finfolk Bay accelerates the winch only while held and pays displayed catch value exactly once',()=>{
  const fast=play(bay,25),normal=play(bay,25);
  for(const session of [fast,normal]){
    const {game,state,press,tick}=session;
    press(' ');tick(59);
    if(session===fast)game.key('ArrowDown',true);else press('ArrowDown');
    assert.equal(state().phase,'rise');tick(12);
  }
  assert.ok(fast.state().hy<normal.state().hy);
  assert.ok(fast.state().winch>.9&&normal.state().winch===0);
  fast.game.key('ArrowDown',false);
  const s=play(bay,25);
  assert.ok(s.game.use(0));
  s.press(' ');
  for(let j=0;j<100&&s.state().cargo<3;j++)s.tick();
  assert.equal(s.state().cargo,3);
  const price=s.state().catchValue;
  assert.ok(s.game.use(2));assert.equal(s.state().catchValue,price*2);
  for(let j=0;j<200&&s.state().phase!=='dock';j++)s.tick();
  assert.equal(s.state().earned,price*2);
  assert.equal(s.state().haul,3);
  s.tick(60);
  assert.equal(s.state().haul,0);
  assert.equal(s.state().earned,price*2);
});

test('Tempest Tails plots and sails around a shoal and drops anchor when tapped',()=>{
  const {state,tick,touch}=play(voyage,1,1140,600);
  const s=state(),reef=voyage.stages[0].islands[0];
  const x=reef.x+74,y=reef.y-13;
  touch([s.portTarget[0]+x-s.home.x,s.portTarget[1]+y-s.home.y]);
  assert.ok(state().course.length>=2);
  for(let j=0;j<360;j++){
    tick();
    const p=state().player;
    assert.ok(Math.hypot(p.x-reef.x,p.y-reef.y)>=reef.radius+17.9);
  }
  const end=state();
  assert.ok(Math.hypot(end.player.x-x,end.player.y-y)<12);
  assert.equal(end.course.length,0);
  touch([end.portTarget[0]+end.player.x-s.home.x,end.portTarget[1]+end.player.y-s.home.y]);
  assert.equal(state().anchored,true);
});
