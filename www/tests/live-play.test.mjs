import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGame as defense} from '../games/defense.mjs';
import {createGame as wild} from '../games/wild.mjs';
import {createGame as slice} from '../games/slice.mjs';
import {createGame as voyage} from '../games/tide.mjs';
import {createGame as idol} from '../games/idol.mjs';

function play(factory,level=1){
  const sounds=[],noop=()=>{};
  const g=factory({level,hud:noop,gauges:noop,toast:noop,win:noop,lose:noop,sound:(name,data)=>sounds.push([name,data])});
  g.resize(390,620);
  const touch=(type,p,id=1)=>g.pointer(type,...g.screenPoint(...(Array.isArray(p)?p:[p.x,p.y])),id);
  const tap=(p,id=1)=>{touch('down',p,id);touch('up',p,id);};
  const tick=(frames=1)=>{for(let i=0;i<frames;i++)g.update(1/60);};
  return {g,sounds,touch,tap,tick,state:g.state};
}
test('Crystal Guard lets a second finger preview, build and change stance while moving',()=>{
  const {g,touch,state,tick,tap}=play(defense);
  assert.ok(g.multiTouch);
  tap(state().startWave);
  const spot=state().towers[0];
  touch('down',state().hero);touch('move',[296,298]);tick(3);
  const before=state();touch('down',spot,2);tick(21);
  assert.ok(state().coverage>=1&&state().coverage<=3);
  assert.ok(state().hero.x>before.hero.x);
  touch('up',spot,2);
  assert.equal(state().shards,before.shards);assert.equal(state().coverage,null);
  tap(spot,2);tap(state().stances.frost,2);
  assert.equal(state().stance,'frost');assert.equal(state().towers[0].tier,1);
  assert.ok(state().joystick);touch('up',[296,298]);
  assert.equal(state().joystick,false);
});
test('Wildheart formation undo restores merges and fruit without duplicating a paid helper',()=>{
  const {g,state,tap,touch}=play(wild),s=state();
  touch('down',s.slots[1]);touch('up',s.slots[2]);assert.equal(state().merges,1);
  tap(state().undo);assert.deepEqual(state().pack,s.pack);
  tap(s.cards[1]);assert.ok(state().berries<s.berries);
  tap(state().undo);assert.deepEqual(state().pack,s.pack);assert.equal(state().berries,s.berries);
  tap(s.cards[1]);g.use(0);assert.equal(state().undo,null);
  const n=state().pack.length;g.key('z',true);assert.equal(state().pack.length,n);
});
test('Wildheart commits to a strike before the impact cue, heals when the spark arrives',()=>{
  const {state,tap,tick,sounds}=play(wild);
  tap(state().start);let wind=false,contact=false,flight=false,heal=false;
  for(let i=0;i<600&&state().phase==='battle';i++){
    const s=state();sounds.length=0;tick();const p=state();
    if(!contact&&p.pack.some(a=>a.striking))wind=true;
    if(sounds.some(([name])=>name==='paw')){
      assert.ok(wind);assert.ok(p.pack.some(a=>a.flinch>0));contact=true;
    }
    if(p.flights.some(a=>a.healing))flight=true;
    if(sounds.some(([name])=>name==='spark')){
      assert.ok(flight);assert.ok(s.flights.some(a=>a.healing&&a.left<=1/60));heal=true;
    }
  }
  assert.ok(contact&&flight&&heal);
});
test('Sugar Shatter accepts one buffered tap, cancels cleanly and follows continued pressure',()=>{
  for(const mode of ['release','cancel','hold']){
    const {g,state,touch,tick,tap}=play(slice);
    const [x,y]=state().center;
    tap([x+117,y+38]);assert.equal(state().taps,0);
    assert.ok(g.use(1));tick(8);
    tap([x,y]);touch('down',[x,y]);
    if(mode!=='hold')touch(mode==='cancel'?'cancel':'up',[x,y]);
    tick(24);
    assert.equal(state().taps,mode==='cancel'?0:1);assert.equal(state().queued,false);
    tick(17);assert.equal(state().taps,mode==='hold'?2:mode==='cancel'?0:1);
    if(mode==='hold')assert.ok(state().fractures>0);
  }
});
test('Sea chart keeps the route and timer frozen, respects dismissal and navigates to port',()=>{
  const {state,tap,tick,g,touch}=play(voyage);
  tap(state().guideTarget);tick(57);
  tap(state().chartButton);const before=state();assert.equal(before.chartOpen,true);
  tick(180);assert.deepEqual(state(),before);
  tap([5,5]);assert.deepEqual(state().course,before.course);
  tap(state().chartButton);g.resize(1050,610);
  touch('down',state().portChart);touch('move',[110,200]);touch('up',[110,200]);
  assert.equal(state().chartOpen,false);assert.equal(state().destination.x,state().home.x);
  tick(145);assert.ok(state().anchored);assert.ok(Math.hypot(state().player.x-state().home.x,state().player.y-state().home.y)<14);
});
test('Nova Encore syncs musical subdivisions to the note clock at both ends of the tour',()=>{
  for(const level of [1,50]){
    const {state,sounds,tick,tap}=play(idol,level);
    tick(60);assert.equal(state().subbeat,0);
    tap(state().buttons.go);tick(240);
    const beats=sounds.filter(([name])=>name==='accompany').map(([,p])=>p);
    assert.equal(beats.length,state().subbeat);
    beats.forEach(({tick,chapter},i)=>{assert.equal(tick,i);assert.equal(chapter,level===1?0:4);});
    assert.equal(beats.length,Math.floor(state().clock*2/beats[0].period)+1);
  }
});


test('A second touch on the sea controls cannot steal the helm or steer on release',()=>{
  const {g,state,touch}=play(voyage);
  assert.equal(g.multiTouch,true);
  touch('down',[177,155]);const route=state().course;
  const [x,y]=state().volleyTarget;
  touch('down',[x,y-32],2);touch('move',[x,y-43],2);touch('up',[x,y-43],2);
  assert.ok(state().cooldown>0);
  assert.deepEqual(state().course,route);
  touch('move',[205,165]);assert.notDeepEqual(state().course,route);
});
test('Guard and Perfect never consume an item for fewer than the promised notes',()=>{
  for(const [remaining,first,allowed] of [[1,1,false],[2,2,false],[4,1,true],[4,2,true]]){
    const {g,state,tick,tap}=play(idol);
    tap(state().buttons.go);
    const t=state().notes.at(-remaining).time-.1;
    tick(Math.round(t*60));
    assert.equal(state().notes.length-state().misses,remaining);
    assert.equal(g.use(first),allowed);
    assert.equal(g.use(3-first),first===2&&remaining===2);
  }
});
test('Wildheart timed pack guard blocks contact only while active and recharges in battle time',()=>{
  for(const landscape of [false,true]){
    const a=play(wild),b=play(wild);
    for(const p of [a,b]){if(landscape)p.g.resize(1240,664);p.tap(p.state().start);}
    for(let i=0;i<180&&!a.state().incoming;i++){a.tick();b.tick();}
    assert.ok(a.state().incoming);
    a.tap(a.state().guard);assert.ok(a.state().guarding);
    const hp=p=>p.state().pack.filter(u=>!u.rival).reduce((s,u)=>s+u.hp,0);
    for(let i=0;i<38&&!a.state().blocks;i++){a.tick();b.tick();}
    assert.ok(a.state().blocks>0);assert.ok(hp(a)>hp(b));assert.ok(a.sounds.some(([n])=>n==='shieldBlock'));
    a.tick(40);assert.equal(a.state().guarding,false);
    const left=a.state().cooldown;assert.ok(left>0);
    a.tap(a.state().guard);assert.equal(a.state().cooldown,left);
    a.tick(Math.ceil(left*60));assert.equal(a.state().cooldown,0);
    if(a.state().phase==='battle'){a.g.key('g',true);assert.ok(a.state().guarding);}
  }
});
