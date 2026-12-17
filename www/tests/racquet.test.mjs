import test from 'node:test';
import assert from 'node:assert/strict';
import * as ping from '../games/ping.mjs';
import * as tennis from '../games/padel.mjs';
const padel={...tennis,createGame:tennis.createPadelGame};
import * as shuttle from '../games/shuttle.mjs';

function setup(sport,level=1){
  const sounds=[],results=[];
  const game=sport.createGame({
    level,hud(){},gauges(){},toast(){},sound:name=>sounds.push(name),
    win:(score,stars)=>results.push({score,stars}),lose:reason=>results.push({reason})
  });
  const key=k=>{game.key(k,true);game.key(k,false);};
  return {game,key,sounds,results};
}

for(const [name,sport] of Object.entries({ping,padel,tennis,shuttle})){
  test(name+' rejects duplicate boosters and keeps Focus through the serve',()=>{
    const {game,key}=setup(sport);
    for(let i=0;i<3;i++){
      assert.equal(game.use(i),true);
      assert.equal(game.use(i),false);
    }
    assert.equal(game.use(3),false);
    key(' ');
    assert.equal(game.boostState()[1],true);
    assert.equal(game.state().phase,'play');
    assert.equal(game.state().report.length,2);
    game.resize(410,620);
    const a=game.state().ball;
    game.resize(1070,430);
    assert.equal(game.state().ball.x,a.x);
    assert.notEqual(game.state().ball.screen.x,a.screen.x);
  });

  test(name+' all 50 opponents can be beaten through the play controls without boosters',()=>{
    assert.equal(sport.stages.length,50);
    for(let level=1;level<=50;level++){
      const {game,key,results}=setup(sport,level);
      for(let i=0;i<6000&&!results.length;i++){
        const s=game.state();
        if(s.phase==='serve'&&s.turn===1)key(' ');
        if(s.phase!=='play'||s.turn!==1){game.update(.05);continue;}
        if(name==='ping'){
          const aim=s.intercept.x+(s.cpu.x>=0?54:-54);
          game.pointer('down',aim,s.intercept.y);game.pointer('up',aim,s.intercept.y);
        }else if(s.canSmash)key('l');
        else if(s.canHit)key((name==='padel'||name==='tennis')?' ':s.cpu.x>.61?'k':'j');
        game.update(.05);
      }
      game.update(.5);
      assert.equal(results.length,1,'Level '+level);
      assert.ok(results[0].stars>0,JSON.stringify({level,results}));
      const {score,goal}=game.state();
      assert.ok(score[0]>=goal&&score[0]-score[1]>=2);
      assert.equal(game.use(0),false);
    }
  });
}

test('Spin Harbor serves bounce on both sides before a return',()=>{
  const {game,key,sounds}=setup(ping);
  key(' ');game.update(.35);
  assert.equal(game.state().ball.count,1);
  assert.ok(game.state().ball.z>0);
  game.update(.74);
  assert.equal(game.state().ball.count,2);
  assert.ok(game.state().ball.z<0);
  assert.deepEqual(sounds,['pingHit','pingBounce','pingBounce']);
});

test('Riviera allows the ball to rebound off the glass after the first bounce',()=>{
  const {game,key,sounds}=setup(padel);
  key(' ');
  for(let i=0;i<500&&!sounds.includes('glass');i++)game.update(.015);
  assert.equal(game.state().phase,'play');
  assert.equal(game.state().ball.count,1);
  assert.ok(sounds.indexOf('padelBounce')<sounds.indexOf('glass'));
  game.update(3);
  assert.equal(game.state().score[1],1);
});

test('Shuttle decelerates horizontally and hits the floor precisely at the target',()=>{
  const arc=shuttle.flight(-.7,90,.85,1.6,850);
  assert.ok(arc(.1).vx>arc(.8).vx);
  assert.ok(arc(.6).h>101);
  assert.ok(Math.abs(arc(1.6).x-.85)<1e-8);
  assert.ok(Math.abs(arc(1.6).h)<1e-8);
});

test('Spin Harbor keeps both grips down and changes the projected plane on a cross-table reach',()=>{
  const {game}=setup(ping);
  game.resize(1400,650);
  const ready=game.state();
  for(const {bat} of [ready.player,ready.cpu])assert.ok(Math.cos(bat.angle)*Math.cos(bat.pitch)>0);
  game.key('ArrowLeft',true);game.update(.32);game.key('ArrowLeft',false);
  const left=game.state().player.bat;
  game.key('ArrowRight',true);game.update(.65);game.key('ArrowRight',false);
  const right=game.state().player.bat;
  assert.ok(left.angle<-.8&&right.angle>.8);
  assert.ok(left.yaw>0&&right.yaw<0);
});

for(const [name,sport] of Object.entries({ping,padel,tennis})){
  test(name+' puts the ball on the rendered blade at impact in portrait and landscape',()=>{
    const poses=new Set();
    for(const width of [400,1450])for(const level of [1,7,17,30,41,50]){
      const {game,key}=setup(sport,level);
      game.resize(width,650);
      let previous=game.state(),hits=0;
      for(let i=0;i<6900&&previous.phase!=='done';i++){
        const s=previous;
        if(s.phase==='serve'&&s.turn===1)key(' ');
        if(s.phase==='play'&&s.turn===1){
          if(name==='ping'){
            const x=s.intercept.x+(s.cpu.x>=0?54:-54);
            game.pointer('down',x,s.intercept.y);game.pointer('up',x,s.intercept.y);
          }else if(s.canHit)key(s.rally%4===0?'k':' ');
        }
        game.update(1/60);
        const next=game.state();
        previous=next;
        if(next.rally<=s.rally)continue;
        hits++;
        const who=next.turn===1?next.cpu:next.player;
        const {bat}=who,dx=next.ball.screen.x-bat.x,dy=next.ball.screen.y-bat.y;
        let u,v;
        // Transform the ball centre back into the drawn face, including
        // blade tilt. This catches early triggers on a visually empty court.
        if(name==='ping'){
          const y=dy/Math.cos(bat.pitch);
          const x=(dx+Math.sin(bat.yaw)*Math.sin(bat.pitch)*y)/Math.cos(bat.yaw);
          u=(x*Math.cos(bat.angle)+y*Math.sin(bat.angle))/(50*bat.size);
          v=(y*Math.cos(bat.angle)-x*Math.sin(bat.angle))/(54*bat.size);
        }else{
          assert.equal(bat.gripSide,-next.turn);
          if(next.turn===-1)poses.add(bat.backhand?'back':'fore');
          u=(dx*Math.cos(bat.angle)+dy*Math.sin(bat.angle))/((name==='tennis'?16:18)*bat.size);
          v=(dy*Math.cos(bat.angle)-dx*Math.sin(bat.angle))/((name==='tennis'?12.5:16)*bat.size*Math.cos(bat.tilt));
        }
        assert.ok(Math.hypot(u,v)<=1,JSON.stringify({name,width,level,rally:next.rally,u,v}));
      }
      assert.ok(hits>4);
    }
    if(name!=='ping')assert.deepEqual(poses,new Set(['back','fore']));
  });
}
