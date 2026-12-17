import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame} from '../games/shuttle.mjs';
import {serviceLane,tapeHeight,inCourt,court} from '../core/shuttle-court.mjs';

const dt=1/120;
function setup(width=900,level=1){
  const g=createGame({level,hud(){},gauges(){},sound(){},win(){},lose(){}});
  g.resize(width,650);
  const key=k=>{g.key(k,true);g.key(k,false);};
  const tap=(x,y)=>{g.pointer('down',x,y);g.pointer('up',x,y);};
  const until=pred=>{
    for(let i=0;i<1200;i++){const s=g.state();if(pred(s))return s;g.update(dt);}
    assert.fail('Timed out waiting for shuttle');
  };
  return {g,key,tap,until,state:g.state};
}

test('Singles use the serving score, full back boundary and inner sidelines',()=>{
  for(const server of [1,-1])for(let my=0;my<=8;my++)for(let other=0;other<=8;other++){
    const sign=serviceLane(server,server===1?[my,other]:[other,my]);
    assert.equal(sign,my%2?-server:server);
    assert.equal(inCourt(server,-sign*court.single,server,sign),true);
    assert.equal(inCourt(server*.98,sign*.15,server,sign),false);
    assert.equal(inCourt(server*.29,-sign*.4,server,sign),false);
    assert.equal(inCourt(server*.29,-sign*.4,server),true);
    assert.equal(inCourt(server*.8,-sign*.86,server),false);
    assert.equal(inCourt(server*1.01,0,server),false);
  }
  assert.ok(Math.abs(tapeHeight(0)/court.heightScale-1.524)<1e-8);
  assert.ok(Math.abs(tapeHeight(1)/court.heightScale-1.55)<1e-8);
});

test('High and low service fly diagonally from a planted stance independent of camera width',()=>{
  const deliveries=[];
  for(const width of [310,390,1190,1430]){
    const shots=[];
    for(const type of [' ','k']){
      const {g,key,state,until}=setup(width);
      const seed=state();
      key(type);
      for(let n=0;n<20;n++){
        g.update(dt);
        assert.equal(state().player.x,seed.player.x);assert.equal(state().player.z,seed.player.z);
      }
      const hit=until(s=>s.rally===1);
      assert.ok(hit.ball.vy>0);
      assert.ok(hit.ball.h/court.heightScale+.1<1.15);
      assert.ok(hit.player.z*hit.endZ<0);assert.ok(hit.inBounds);
      assert.equal(hit.shortServe,type==='k');
      const net=until(s=>s.ball.x>=0);
      assert.ok(net.ball.h>tapeHeight(net.ball.z));
      if(type==='k')assert.ok(net.ball.h<100&&hit.landing<.45);
      else assert.ok(net.ball.h>150&&hit.landing>.81);
      shots.push([hit.ball.x,hit.ball.h,hit.landing,hit.endZ,net.ball.h]);
      assert.equal(until(s=>s.rally===2||s.phase==='point').rally,2);
    }
    deliveries.push(shots);
  }
  for(const shots of deliveries)assert.deepEqual(shots,deliveries[0]);
});

test('An aimed shot outside the singles lines goes out even on the doubles mat',()=>{
  const {key,until,tap}=setup();
  key(' ');until(s=>s.canHit);tap(725,529);
  const sent=until(s=>s.rally===3);
  assert.equal(sent.inBounds,false);assert.ok(sent.endZ>court.single&&sent.endZ<1);
  const result=until(s=>s.phase==='point');
  assert.equal(result.last,'Out');assert.deepEqual(result.score,[0,1]);
  const serve=until(s=>s.phase==='serve');
  assert.equal(serve.server,-1);
  assert.ok(serve.cpu.z>0&&serve.player.z<0);
});

test('A forced tight drop below the tape faults at the actual crossing',()=>{
  const {key,until,tap}=setup();
  key(' ');until(s=>s.canHit&&s.ball.h<48);tap(488,457);
  const result=until(s=>s.phase==='point');
  assert.equal(result.last,'Into the net');assert.equal(result.netFault,true);
  assert.equal(result.ball.x,0);assert.ok(result.ball.h<=tapeHeight(result.ball.z));
  assert.deepEqual(result.score,[0,1]);
});

test('A manual run to the wrong corner is not rescued by an airborne swing',()=>{
  const {until,key,tap,state}=setup();
  key(' ');until(s=>s.rally===2);tap(399,406);
  assert.equal(state().assisted,false);
  const late=until(s=>s.ball.vy<0&&s.ball.h<157);
  assert.equal(late.canSmash,false);
  key('l');const result=until(s=>s.phase==='point');
  assert.deepEqual(result.score,[0,1]);assert.equal(result.rally,2);
});

test('A flick keeps the high serve destination but follows a flatter path',()=>{
  const serve=k=>{
    const {key,until}=setup();
    key(k);
    const s=until(s=>s.rally===1&&s.ball.x>=0);
    assert.ok(s.ball.h>tapeHeight(s.ball.z));
    return s;
  };
  const high=serve('j'),flick=serve('l');
  assert.ok(flick.flickServe&&flick.ball.h<high.ball.h);
  assert.equal(flick.landing,high.landing);
  assert.equal(flick.endZ,high.endZ);
});
