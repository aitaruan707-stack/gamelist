import assert from 'node:assert/strict';
import test from 'node:test';
import {createGame as pool} from '../games/velvet.mjs';
import {createGame as ping} from '../games/ping.mjs';
import {createPadelGame as padel} from '../games/padel.mjs';
import {createGame as shuttle} from '../games/shuttle.mjs';
import {createGame as moto} from '../games/moto.mjs';

function round(create,w=900,h=650){
  const sounds=[],events=[];
  const g=create({level:1,hud(){},gauges(){},toast(){},sound:k=>sounds.push(k),
    win:(points,stars)=>events.push({points,stars}),lose:r=>events.push({r})});
  g.resize(w,h);
  const input=(type,x,y,id=0)=>g.pointer(type,...g.screenPoint(x,y),id);
  const tap=([x,y],id)=>{input('down',x,y,id);input('up',x,y,id);};
  const tick=(n=1)=>{for(let i=0;i<n;i++)g.update(1/60);};
  const until=check=>{
    for(let i=0;i<500;i++){
      const s=g.state();
      if(check(s))return s;
      tick();
    }
    assert.fail('No transition before timeout');
  };
  const key=k=>{g.key(k,true);g.key(k,false);};
  return {g,tap,tick,input,key,until,sounds,events};
}

test('Called bank hits the cushion and drops the four into its nominated pocket on both layouts',()=>{
  for(const [w,h] of [[820,578],[390,620]]){
    const {g,tap,tick,sounds}=round(pool,w,h);
    tap(g.state().switchMode);tap(g.state().shoot);tick(400);
    const state=g.state();
    tap(state.targets.find(t=>t[0]===4).slice(1));tap(state.pockets[3]);
    const [route]=g.state().banks;
    assert.equal(route.rail,3);
    tap(route.mark);
    assert.equal(g.state().bank,route.rail);
    sounds.length=0;
    tap(state.shoot);tick(450);
    const next=g.state();
    assert.ok(sounds.includes('rail')&&sounds.indexOf('rail')<sounds.indexOf('sink'));
    assert.ok(next.history.some(p=>p.id===4&&p.pocket===3));
    assert.equal(next.groups[0],0);
    assert.equal(next.banks.length,0);
  }
});

test('Spin Harbor carries a forward push or a slice through the bounce',()=>{
  for(const [direction,sign] of [['ArrowUp',1],['ArrowDown',-1]]){
    const {g,tap,key,until}=round(ping);
    key(' ');
    const {intercept}=until(s=>s.rally===2);
    tap([intercept.x,intercept.y]);g.key(direction,true);
    const drive=until(s=>s.rally===3);
    const bounce=until(s=>s.ball.count===1&&s.rally===3);
    assert.equal(Math.sign(drive.ball.brush),sign);
    assert.equal(Math.sign(bounce.ball.vz/drive.ball.vz-1),sign);
    assert.ok(Math.abs(bounce.camera)>.005);
  }
});

test('Riviera keeps movement on the first finger while the second requests a lob',()=>{
  const {g,key,until,input,tap}=round(padel);
  assert.ok(g.multiTouch);
  key(' ');
  const s=until(s=>s.rally===2);
  input('down',451,425,7);input('move',514,387,7);
  tap([s.buttons[1].x,s.buttons[1].y],9);
  assert.ok(g.state().pending>0);
  const x=g.state().target.x;
  input('move',548,387,7);
  assert.ok(g.state().target.x>x);
  input('cancel',0,0,7);
  assert.equal(g.state().target,null);
});

test('Aimed padel returns honor the depth and lateral position of the tap',()=>{
  for(const x of [345,555]){
    const {g,until,key,tap,tick}=round(padel);
    key(' ');until(s=>s.canHit);tap([x,241]);tick();
    const s=g.state();
    assert.equal(s.rally,3);assert.equal(s.placed,true);
    assert.equal(Math.sign(s.landing.x),Math.sign(x-450));
    assert.ok(s.landing.z>-.4);
  }
});

test('Sideline aim changes shuttle depth, and the cork touches the strings on a smash',()=>{
  for(const k of ['w','s']){
    const {g,until,key,tick}=round(shuttle);
    key(' ');until(s=>s.canSmash);g.key(k,true);key('l');tick();
    const s=g.state();
    assert.equal(s.rally,3);
    assert.equal(Math.sign(s.endZ),k==='w'?-1:1);
    const {x,y}=s.player.bat;
    assert.ok(Math.hypot(s.ball.screen.x-x,s.ball.screen.y-y)<15);
  }
});

test('Suspension only launches if the rider releases on the ramp and braking separates the wheels',()=>{
  for(const pump of [true,false]){
    const {g,until,tick,events}=round(moto);
    g.key('w',true);
    until(s=>s.x>1020&&s.pitch<-.16&&!s.airborne);
    if(pump){g.key('d',true);until(s=>s.preload>.85);g.key('d',false);}
    const jump=until(s=>s.airborne);
    assert.equal(jump.kicks,Number(pump));assert.ok(jump.touchdown.x>jump.x);
    until(s=>!s.airborne);
    g.key('s',true);tick(6);
    const {tires}=g.state();
    assert.ok(tires.skidding&&tires.rear<tires.front);
    g.key('s',false);tick(1800);
    assert.equal(events.length,1);assert.ok(events[0].stars);
  }
});
