import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame} from '../games/padel.mjs';
import {createGame as badminton} from '../games/shuttle.mjs';
import {inCourt} from '../core/tennis.mjs';

function start(factory=createGame,level=1){
  const sounds=[],results=[],selections=[];
  const g=factory({level,hud(){},sound:k=>sounds.push(k),onCourt:k=>selections.push(k),
    win:(points,stars)=>results.push({points,stars}),lose:why=>results.push({why})});
  const key=k=>{g.key(k,true);g.key(k,false)};
  const tap=(x,y)=>{g.pointer('down',x,y);g.pointer('up',x,y)};
  const until=(predicate,n=1200)=>{
    for(let i=0;i<n;i++){
      const s=g.state();
      if(predicate(s))return s;
      g.update(1/120);
    }
    throw Error('Timed out waiting for court state, now '+g.state().phase);
  };
  return {g,key,tap,until,results,selections,sounds};
}

test('Riviera defaults to clay and only offers the glass court before the opening serve',()=>{
  const {g,tap,key,selections}=start();
  assert.equal(g.state().court,'tennis');
  g.use(0);tap(505,32);
  assert.equal(g.state().court,'padel');
  assert.equal(g.state().glass,false);
  assert.equal(g.boostState()[0],true);
  tap(395,32);key(' ');tap(508,32);
  assert.equal(g.state().court,'tennis');
  assert.deepEqual(selections,['padel','tennis']);
});

test('A clay serve starts behind the baseline, rises from the palm, and falls into the opposite service box',()=>{
  for(const button of ['j','k','l']){
    let launch;
    for(const w of [360,900,1420]){
      const {g,key,until,sounds}=start();g.resize(w,650);
      const {ball,player,singles}=g.state();
      assert.ok(ball.z>singles.length/2&&player.x>0);
      key(button);g.update(.56);
      const high=g.state();assert.equal(high.rally,0);assert.ok(high.ball.h>2.58);
      const hit=until(s=>s.rally===1);
      assert.ok(hit.ball.vz<0&&hit.ball.h>2.52&&hit.ball.h<high.ball.h);
      assert.ok(Math.hypot(hit.player.bat.x-hit.ball.screen.x,hit.player.bat.y-hit.ball.screen.y)<.01);
      assert.equal(sounds.at(-1),'tennisServe');
      if(!launch)launch=hit.landing;else assert.deepEqual(hit.landing,launch);
      const over=until(s=>s.ball.z<=0);
      assert.ok(over.ball.h>singles.net);
      const first=until(s=>s.ball.count);
      assert.equal(first.rally,1);assert.ok(inCourt(first.ball,1,1));
      const reply=until(s=>s.rally===2);
      assert.equal(reply.turn,1);assert.ok(reply.ball.vz>0);
    }
  }
});

test('A missed first serve keeps the score and server, a double fault awards exactly one point',()=>{
  const {g,tap,until}=start();
  tap(535,202);
  const retry=until(s=>s.faults===1);
  assert.equal(retry.phase,'serve');assert.equal(retry.server,1);assert.deepEqual(retry.score,[0,0]);
  assert.match(retry.notice,/Second serve/);
  tap(535,202);
  const lost=until(s=>s.phase==='point');
  assert.equal(lost.last,'Double fault');assert.deepEqual(lost.score,[0,1]);
  g.update(1.18);const next=g.state();
  assert.equal(next.server,-1);assert.equal(next.serveBox,-1);assert.equal(next.faults,0);
});

test('A legal net cord replays the serve and a service let does not consume a fault',()=>{
  const {g,tap,until}=start();
  const goal=g.state().serviceTarget;
  tap(366,233);until(s=>s.ball.tape);
  const replay=until(s=>s.phase==='serve');
  assert.match(replay.notice,/Let/);assert.deepEqual(replay.score,[0,0]);
  assert.equal(replay.faults,0);assert.equal(replay.server,1);
  tap(goal.x,goal.y);
  assert.equal(until(s=>s.rally===2).turn,1);
});

test('The singles sideline is live, the alley is out and there is no glass save on clay',()=>{
  for(const side of [-1,1]){
    assert.ok(inCourt({x:4.115,z:-11.885*side},side));
    assert.ok(inCourt({x:-4.125,z:-10*side},side));
    assert.ok(!inCourt({x:4.5,z:-11*side},side));
    assert.ok(!inCourt({x:2.1*side,z:-4*side},side,1));
    assert.ok(inCourt({x:2.1*side,z:-4*side},side,-1));
  }
  const {key,tap,until}=start();key(' ');until(s=>s.canHit);tap(633,173);
  const sent=until(s=>s.rally===3);
  assert.ok(sent.landing.x>4.115);
  const out=until(s=>s.phase==='point');
  assert.equal(out.last,'Wide');assert.deepEqual(out.score,[0,1]);
});

test('Tennis rotates service 1–2–2, alternates sides and disallows a return volley on serve',()=>{
  const {g,key,until}=start();
  for(const [index,server] of [1,-1,-1,1,1,-1,-1].entries()){
    const start=until(s=>s.phase==='serve');
    assert.equal(start.server,server);assert.equal(start.serveBox,index%2?-1:1);
    if(server===1)key(' ');
    const live=until(s=>s.rally===1);assert.equal(live.turn,-server);
    if(server===-1){
      const across=until(s=>s.ball.z>=1);
      assert.equal(across.canHit,false);key(' ');
      assert.equal(g.state().rally,1);
    }
    const scored=until(s=>s.phase==='point');
    assert.equal(scored.score[0]+scored.score[1],index+1);
  }
});

test('Full badminton keeps the selected game length and finishes only after a legal win',()=>{
  const {g,tap,key,results,selections}=start(badminton);
  tap(511,33);assert.equal(g.state().goal,21);assert.deepEqual(selections,['full']);
  let passedSeven=false;
  for(let i=0;i<13000&&!results.length;i++){
    const s=g.state();
    if(s.score[0]===7&&s.score[1]<5){passedSeven=true;assert.notEqual(s.phase,'done')}
    if(s.phase==='serve'&&s.turn===1)key(' ');
    else if(s.phase==='play'&&s.turn===1){
      if(s.canSmash)key('l');else if(s.canHit)key(s.cpu.x>.61?'k':'j');
    }
    g.update(.05);
  }
  assert.ok(passedSeven);assert.ok(results[0].stars>0);
  assert.equal(g.state().score[0],21);
});


test('A kick serve bounces higher and a slice bends outward on the same court',()=>{
  const play=button=>{
    const {key,until}=start();
    key(button);
    const net=until(s=>s.ball.z<0);
    const bounce=until(s=>s.ball.count===1);
    return {speed:net.ball.vz,curve:net.ball.curve,up:bounce.ball.vy,across:bounce.ball.vx};
  };
  const flat=play('j'),kick=play('k'),slice=play('l');
  assert.ok(Math.abs(flat.speed)>Math.abs(kick.speed));
  assert.equal(flat.curve,0);assert.ok(kick.curve>0&&slice.curve<0);
  assert.ok(kick.up>flat.up);assert.ok(slice.across<flat.across);
});

test('At 29 all the full badminton game ends on the next point',async()=>{
  const {match,roster}=await import('../core/racquet.mjs');
  const wins=[];let scorePoint;
  const g=match({court:'full',courts:{quick:'7',full:'21'},hud(){},sound(){},win:score=>wins.push(score)},
    'shuttle',roster('shuttle',7)[0],[],s=>{
      scorePoint=side=>{s.phase='play';s.point(side)};
      return {actions:[],ready(){},step(){},info:()=>({})};
    });
  for(let i=0;i<29;i++){
    scorePoint(1);g.update(1.18);
    scorePoint(-1);g.update(1.18);
    assert.equal(g.state().phase,'serve');
  }
  assert.deepEqual(g.state().score,[29,29]);assert.equal(wins.length,0);
  scorePoint(1);g.update(1.18);
  assert.equal(g.state().phase,'done');assert.deepEqual(g.state().score,[30,29]);assert.equal(wins.length,1);
});
