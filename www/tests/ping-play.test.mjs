import test from 'node:test';
import assert from 'node:assert/strict';
import {court,table} from '../core/ping-table.mjs';
import {createGame} from '../games/ping.mjs';

function setup(width=900,level=1){
  const log=[];
  const game=createGame({level,sound:name=>log.push(name),hud(){},gauges(){},win(){},lose(){}});
  game.resize(width,650);
  const tick=(n=1)=>{for(let i=0;i<n;i++)game.update(1/120);};
  const tap=({x,y})=>{game.pointer('down',x,y);game.pointer('up',x,y);};
  const serve=()=>{game.key(' ',true);game.key(' ',false);};
  return {game,log,tick,tap,serve,state:game.state};
}
test('The projected playing surface, bat controls and net stay in the same coordinate system',()=>{
  assert.deepEqual(table,{width:1.525,length:2.74,net:.1525,radius:.02});
  for(const w of [300,390,930,1460]){
    const {place,invert}=court({w,m:w/2,camera:.25});
    for(const x of [-1,0,1])for(const z of [.72,.9,1.12]){
      const p=place(x,z,.172),q=invert(p.x,p.y,.172);
      assert.ok(Math.hypot(q.x-x,q.z-z)<1e-6);
    }
    assert.ok(place(0,0,table.net).y<place(0,0).y);
    assert.ok(place(-1.2,0).x<place(-1,0).x);
  }
});
test('Service rises vertically from behind the end line and falls before racket contact',()=>{
  const {serve,tick,state,log}=setup();
  const start=state().ball;
  assert.ok(start.z>1);
  serve();
  let high=start.h;
  for(let i=0;i<24&&!state().rally;i++){
    const {ball}=state();
    assert.equal(ball.x,start.x);assert.equal(ball.z,start.z);
    high=Math.max(high,ball.h);assert.deepEqual(log,[]);tick();
  }
  assert.ok(high-start.h>=.16);
  assert.ok(state().ball.h<high);
  assert.deepEqual(log,['pingHit']);
  const marks=[];
  for(let i=0;i<120&&marks.length<2;i++){
    const {ball:b}=state();tick();const {ball:q}=state();
    if(q.count>b.count){
      marks.push(q.z);
      assert.ok(q.h>=0&&q.h<.025);
      assert.ok(q.vy>0&&q.vy<Math.abs(b.vy));
    }
    if(b.z>0&&q.z<=0)assert.ok(q.h>table.net);
  }
  assert.equal(marks.length,2);assert.ok(marks[0]>0&&marks[1]<0);
});
test('There is no teleport on a finger change or automatic volley on an unplayed return',()=>{
  const {state,tick,tap,serve}=setup();
  serve();tick(20);
  const before=state().player.x;
  tap({x:858,y:513});
  assert.equal(state().player.x,before);
  tick();assert.ok(Math.abs(state().player.x-before)<.08);
  for(let i=0;i<440&&state().phase==='play';i++)tick();
  assert.equal(state().rally,2);
  assert.deepEqual(state().score,[0,1]);
});
test('Spin activated after the toss is for the next playable return',()=>{
  const {game,state,tick,tap,serve}=setup();
  serve();game.use(2);
  for(let i=0;i<440&&state().rally<3;i++){
    if(state().gate)tap(state().intercept);
    if(state().rally===1)assert.equal(state().boost[2],true);
    tick();
  }
  assert.equal(state().rally,3);
  assert.ok(state().ball.hot);
  assert.equal(state().boost[2],0);
});

// Use the real gesture: a fast pull-back late in the toss sends a very
// short service. A large sideways component carries the deflection out.
function clipTape({game,state,tick},x){
  game.pointer('down',450,325);
  tick(22);
  game.pointer('move',x,560);
  game.pointer('up',x,560);
  for(let i=0;i<135&&!state().ball.tape;i++)tick();
  const crossed=state();
  assert.ok(crossed.ball.tape);
  assert.equal(crossed.ball.count,1);
  assert.equal(crossed.phase,'play');
  assert.deepEqual(crossed.score,[0,0]);
  for(let i=0;i<80&&state().phase==='play';i++)tick();
  return crossed.landing;
}
test('A tape clip is replayed only after a correct landing, with unchanged server and boosts',()=>{
  for(const boosted of [false,true]){
    const court=setup(),{game,state,serve,tick,log}=court;
    if(boosted)for(const i of [0,1,2])game.use(i);
    const before=state(),p=clipTape(court,450);
    assert.ok(Math.abs(p.x)<1&&p.z<0&&p.z>-1);
    assert.equal(state().phase,'let');
    assert.equal(state().ball.count,2);
    assert.equal(log.filter(n=>n==='pingBounce').length,2);
    tick(95);
    const retry=state();
    assert.equal(retry.phase,'serve');
    assert.equal(retry.rally,0);
    assert.equal(retry.server,before.server);
    assert.deepEqual(retry.score,before.score);
    assert.deepEqual(retry.boost,before.boost);
    serve();tick(132);
    assert.equal(state().ball.count,2);
    assert.equal(state().phase,'play');
    assert.equal(state().boost[2],0);
  }
});
test('A serve clipping the tape then missing the receiving court awards exactly one point',()=>{
  const court=setup(),{state,tick,log}=court;
  const p=clipTape(court,805);
  assert.ok(p.x>1&&p.z<0);
  assert.equal(state().phase,'point');
  assert.equal(state().last,'Net cord · Out');
  assert.equal(log.filter(n=>n==='pingBounce').length,1);
  tick(145);
  assert.equal(state().phase,'serve');
  assert.deepEqual(state().score,[0,1]);
});
