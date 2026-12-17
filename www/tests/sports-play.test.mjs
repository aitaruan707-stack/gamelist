import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame as pool} from '../games/velvet.mjs';
import {createGame as ping} from '../games/ping.mjs';
import {createPadelGame as padel} from '../games/padel.mjs';
import {createGame as shuttle} from '../games/shuttle.mjs';
import {createGame as fishing} from '../games/fishing.mjs';

function run(create,w=900,h=650){
  const game=create({level:1,sound(){},hud(){},toast(){},gauges(){},win(){},lose(){}});
  game.resize(w,h);
  const press=(event,point,id=1)=>game.pointer(event,...game.screenPoint(...point),id);
  const tap=point=>{press('down',point);press('up',point);};
  const key=k=>{game.key(k,true);game.key(k,false);};
  const tick=(steps=1)=>{for(let j=0;j<steps;j++)game.update(1/60);};
  const until=fn=>{
    for(let j=0;j<1000;j++){
      const s=game.state();
      if(fn(s))return s;
      tick();
    }
    assert.fail('No transition before timeout');
  };
  return {game,state:game.state,press,tap,key,tick,until};
}

for(const width of [390,900])test('A dragged call can be cancelled or committed to the actual bank pocket at '+width,()=>{
  const {state,tap,press,tick}=run(pool,width);
  tap(state().switchMode);tap(state().shoot);tick(400);
  const s=state(),object=s.targets.find(([id])=>id===4).slice(1),hole=s.pockets[3];
  press('down',object);press('move',hole);
  assert.equal(state().callDrag.snap,3);
  assert.equal(state().pocket,3);
  press('cancel',hole);
  assert.deepEqual([state().called,state().angle,state().pocket],[s.called,s.angle,s.pocket]);
  press('down',object);press('move',hole);press('up',hole);
  const called=state();
  assert.deepEqual([called.called,called.pocket,called.shots],[4,3,1]);
  assert.equal(called.callDrag,null);
  tap(called.banks[0].mark);tap(called.shoot);tick(450);
  assert.ok(state().history.some(p=>p.id===4&&p.pocket===3));
});

test('A short and a deep bat receive the same spinning return at different points',()=>{
  const contacts=[];
  for(const y of [360,536]){
    const {key,until,tap,state}=run(ping);key(' ');
    const first=until(s=>s.gate);
    tap([first.intercept.x,y]);
    const {gate}=state();
    assert.notEqual(gate.z,first.gate.z);
    assert.equal(gate.aligned,true);
    const {contact}=until(s=>s.rally===3).player;
    assert.ok(Math.abs(contact.x-gate.x)<.026);
    assert.ok(Math.abs(contact.z-gate.z)<.026);
    contacts.push(contact);
  }
  assert.ok(contacts[0].z<contacts[1].z-.27);
  assert.ok(Math.abs(contacts[0].x-contacts[1].x)>.08);
});

test('The post-bounce guide predicts the glass strike and the playable return',()=>{
  const {key,until,tick,state}=run(padel);key(' ');
  const {rebound}=until(s=>s.rebound);
  assert.ok(rebound.path.at(-1).z<rebound.z);
  const {ball,player}=state();
  assert.ok(Math.hypot(player.bat.x-ball.screen.x,player.bat.y-ball.screen.y)>15);
  const s=until(s=>s.glass);
  for(const axis of ['x','z','h'])assert.ok(Math.abs(rebound[axis]-s.glassImpact[axis])<.001);
  assert.equal(s.rebound,null);
  assert.ok(s.canHit);
  key(' ');tick();
  assert.equal(state().saves,1);
  assert.equal(state().rally,3);
});

test('Picking a court spot chooses a drop, an attacking smash or a deep clear',()=>{
  for(const [x,y,kind] of [[513,423,1],[625,490,2],[734,466,0]]){
    const {key,until,tick,press,state}=run(shuttle);key(' ');
    until(s=>s.canSmash);
    press('down',[630,450]);press('move',[x,y]);
    const {placement}=state();
    assert.ok(Math.hypot(placement.screen.x-x,placement.screen.y-y)<.001);
    press('up',[x,y]);tick();
    if(kind!==2)until(s=>s.rally===3);
    const s=state();
    assert.deepEqual([s.shot,s.landing,s.endZ],[kind,placement.x,placement.z]);
    assert.equal(s.placement,null);
  }
});

test('Holding the spool keeps the bait at depth and does not steal the reel finger',()=>{
  const {tap,until,press,tick,state}=run(fishing);
  tap([40,230]);
  until(s=>s.stage==='sink'&&s.hy>147);
  press('down',[40,224]);tick(24);
  const s=state();
  assert.ok(s.holdingDepth&&Math.abs(s.hoverDepth-s.hy)<3);
  press('move',[123,210]);tick(8);
  assert.equal(state().aim,123);
  press('down',s.reel,2);press('up',[123,210]);tick(10);
  assert.equal(state().holdingDepth,false);
  assert.ok(state().winch>.55);
  press('up',s.reel,2);
  until(s=>s.phase==='dock');
  assert.equal(state().casts,1);
});

test('Phone sideline taps use the wider court and the racket still meets the cork',()=>{
  for(const width of [310,390,446]){
    const {state,key,until,press,tick}=run(shuttle,width);
    const initial=state();
    assert.ok(initial.player.bat.length>width*.103);
    key(' ');
    until(s=>s.canSmash);
    // The deep near corner is outside the old portrait court.
    const corner=[width*.88,510];
    press('down',corner);
    const {placement}=state();
    assert.ok(Math.abs(placement.screen.x-corner[0])<.001);
    assert.ok(Math.abs(placement.screen.y-corner[1])<.001);
    assert.ok(placement.z>.76&&placement.z<.84);
    press('up',corner);
    until(s=>s.rally===3);
    const {player,ball,endZ,landing}=state();
    assert.deepEqual([landing,endZ],[placement.x,placement.z]);
    assert.ok(Math.hypot(player.bat.x-ball.screen.x,player.bat.y-ball.screen.y)<4);
    tick(20);
    assert.ok(state().player.bat.follow>0);
  }
});
