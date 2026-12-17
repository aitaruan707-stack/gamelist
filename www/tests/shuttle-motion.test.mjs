import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame} from '../games/shuttle.mjs';

const dt=1/120;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const turn=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
const sides=['player','cpu'];
const strokes=['shuttleServe','shuttleHit','shuttleDrop','smash'];

function court(width,level){
  const sounds=[];
  const g=createGame({level,hud(){},win(){},lose(){},sound:name=>sounds.push(name)});
  g.resize(width,650);
  const tap=key=>{g.key(key,true);g.key(key,false);};
  return {g,tap,sounds};
}

function checkArm(bat,where){
  // The court's perspective scales both 21.5-unit arm segments and the
  // 47-unit grip-to-hoop shaft equally, even at the front of a lunge.
  const {grip,elbow,shoulder,length,angle}=bat;
  assert.ok(Math.abs(distance(grip,bat)-length)<.01,where+' shaft');
  assert.ok(turn(Math.atan2(bat.y-grip.y,bat.x-grip.x),angle)<.001,where+' direction');
  const segment=21.5*length/47;
  assert.ok(Math.abs(distance(shoulder,elbow)-segment)<.01,where+' upper arm');
  assert.ok(Math.abs(distance(elbow,grip)-segment)<.01,where+' forearm');
}

for(const level of [7,46])test('A deep sideline shot keeps both athletes on the phone screen in level '+level,()=>{
  const width=310;
  const {g,tap}=court(width,level);
  g.key('s',true);
  let deep=false;
  for(let frame=0;frame<14/dt;frame++){
    const s=g.state();
    if(s.phase==='serve'&&s.turn===1)tap(' ');
    if(s.canHit)tap('j');
    if(s.turn===-1&&s.ball.x>.8&&s.ball.z>.6)deep=true;
    for(const who of sides){
      const {shoulder,length}=s[who].bat;
      // Leave room for the head behind the racket shoulder on either side.
      const margin=Math.min(shoulder.x,width-shoulder.x);
      assert.ok(margin>length*.5,who+' clipped at frame '+frame);
    }
    g.update(dt);
  }
  assert.ok(deep,'did not drive the CPU to the near corner');
});

for(const width of [310,390,1430]){
  test('Feather Flight keeps a high ready position and recovers smoothly after misses at '+width,()=>{
    const {g,tap,sounds}=court(width,1);
    const ready=new Set();
    let overlap=0,longest=0,rest=0;
    // Let the first return and then the CPU's serve fall to the floor.
    for(let frame=0;frame<1200;frame++){
      const s=g.state();
      rest=s.phase==='point'?rest+dt:0;
      if(rest>.45){
        assert.equal(s.player.bat.stage,'ready');
        if(s.score[1]===2)break;
      }
      if(s.phase==='serve'){
        const who=s.server===1?'cpu':'player',bat=s[who].bat;
        checkArm(bat,who);
        assert.ok(bat.y<bat.grip.y-.65*bat.length,who+' keeps the hoop high');
        assert.ok((bat.x-bat.grip.x)*-s.server>.1*bat.length,who+' faces the net');
        ready.add(who);
        if(s.server===1)tap(' ');
      }
      const bat=s.player.bat;
      // An unplayed return can pass the racket, but cannot stay attached to it.
      const incoming=s.phase==='play'&&s.turn===1&&s.rally>0;
      if(incoming&&distance(s.ball.screen,bat)<bat.length*.09)overlap+=dt;
      else overlap=0;
      longest=Math.max(longest,overlap);
      g.update(dt);
      if((incoming&&s.ball.vy<0&&s.ball.h<90)||(rest>0&&rest<=.45)){
        const next=g.state().player.bat;
        assert.ok(distance(next.shoulder,bat.shoulder)<bat.length*.36,'body snapped back at '+frame);
        assert.ok(turn(next.angle,bat.angle)<.4,'wrist snapped back at '+frame);
        assert.ok(distance(next,bat)<bat.length*.6,'racket snapped back at '+frame);
      }
    }
    assert.deepEqual(ready,new Set(sides));
    assert.equal(sounds.filter(x=>x==='corkDown').length,2);
    assert.ok(longest<.06,'cork stuck to idle strings for '+longest+' s');
  });

  test('A last-moment low pickup does not pull the shoulder across the court at '+width,()=>{
    const {g,tap}=court(width,46);
    let pickups=0;
    for(let frame=0;frame<9/dt;frame++){
      const s=g.state();
      if(s.phase==='serve'&&s.turn===1)tap(' ');
      if(s.canHit&&s.ball.h<27)tap('j');
      g.update(dt);
      const next=g.state();
      if(next.rally<=s.rally||next.turn!==-1||next.ball.h>=30)continue;
      const a=s.player.bat,b=next.player.bat;
      assert.ok(distance(a.shoulder,b.shoulder)<b.length*.4,'shoulder jumped at '+frame);
      assert.ok(distance(a,b)<b.length*.72,'racket jumped at '+frame);
      assert.ok(distance(b,next.ball.screen)<b.length*.08,'missed low return at '+frame);
      pickups++;
    }
    assert.ok(pickups>0,'no successful low return');
  });
}
for(const width of [390,1430]){
  test('Feather Flight projects each stroke onto the strings and follows through at '+width,()=>{
    const complete=new Set();
    // Play only through the controls. Include a missed return for the CPU
    // serve, and both high and low incoming balls for each kind of return.
    for(const [level,key,seconds] of [[1,null,8],[1,'j',8],[3,'k',14],[7,'l',15],[46,'j',10],[50,'k',27]]){
      const {g,tap,sounds}=court(width,level);
      let prev=g.state(),stroke,launch=false;
      for(let frame=0;frame<seconds/dt&&prev.phase!=='done';frame++){
        if(prev.phase==='serve'&&prev.turn===1)tap(' ');
        if(prev.phase==='play'&&prev.turn===1&&key){
          if(key==='l'&&prev.canSmash)tap('l');
          else if(prev.canHit)tap(key==='l'?'j':key);
        }
        sounds.length=0;
        g.update(dt);
        const s=g.state(),hit=s.rally>prev.rally;
        const where='level '+level+' '+key+' frame '+frame;
        for(const who of sides){
          const a=prev[who].bat,b=s[who].bat;
          checkArm(b,where+' '+who);
          if(s.phase==='play'&&prev.phase==='play'){
            assert.ok(turn(a.angle,b.angle)<Math.PI/5,where+' '+who+' racket flipped');
            assert.ok(distance(a,b)<b.length*.72,where+' '+who+' racket jumped');
          }
        }
        if(hit){
          const who=s.turn===1?'cpu':'player',bat=s[who].bat;
          const name=strokes[s.rally===1?0:s.shot+1];
          assert.deepEqual(sounds.filter(x=>strokes.includes(x)),[name],where);
          assert.ok(distance(bat,s.ball.screen)<bat.length*.08,where+' missed the strings');
          assert.ok(bat.face>.15,where+' edge-on contact');
          stroke={who,name,bat,sweep:0,follow:0};
        }else if(s.phase==='play'&&prev.rally>0){
          // Compare with the actual on-screen trajectory, not court-space
          // vx/vy. Sideline shots also change depth and perspective.
          const a=prev.ball.screen,q=s.ball.screen;
          const error=turn(prev.ball.angle,Math.atan2(q.y-a.y,q.x-a.x));
          if(launch){
            assert.ok(error<.06,where+' cork launch direction');
            assert.ok((q.x-a.x)*-s.turn>0,where+' shot went backwards');
          }else if(distance(a,q)>.5){
            assert.ok(error<Math.PI/4,where+' feathers lead the cork');
          }
        }
        launch=hit;
        if(stroke&&s.phase==='play'){
          const {who,name,bat}=stroke,b=s[who].bat;
          stroke.sweep=Math.max(stroke.sweep,turn(b.angle,bat.angle));
          stroke.follow=Math.max(stroke.follow,b.follow);
          if(!s[who].swing){
            assert.ok(stroke.follow>.6&&stroke.sweep>.45,where+' no follow-through on '+name);
            assert.ok(b.follow<.05,where+' failed to recover');
            complete.add(who+' '+name);
            stroke=null;
          }
        }else if(s.phase!=='play')stroke=null;
        prev=s;
      }
    }
    assert.deepEqual(complete,new Set(sides.flatMap(who=>strokes.map(name=>who+' '+name))));
  });
}
