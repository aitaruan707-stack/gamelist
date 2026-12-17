import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame} from '../games/fishing.mjs';
import {mouthOffset} from '../core/reef-fish.mjs';

const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const spread=values=>Math.max(...values)-Math.min(...values);

function trip(width=390){
  const audio=[];
  const game=createGame({level:1,hud(){},gauges(){},toast(){},win(){},sound(name){audio.push(name);}});
  game.resize(width,650);
  const point=(type,x)=>game.pointer(type,...game.screenPoint(x,245));
  function until(check){
    const frames=[];
    // Bound the run to catch stalled casts. Do not depend on a particular animation duration.
    for(let i=0;i<12*60;i++){
      game.update(1/60);
      const state=game.state();
      frames.push({...state,sounds:audio.splice(0)});
      if(check(state))return frames;
    }
    const s=frames.at(-1);
    assert.fail('Stalled at '+s.stage+' with hook at '+s.hx+', '+s.hy);
  }
  return {game,point,until};
}

for(const dir of [-1,1])test('The rod lifts, casts an arc and splashes on entry · '+(dir<0?'left':'right'),()=>{
  const {game,point,until}=trip(),start=game.state(),x=195+dir*160;
  point('down',x);point('up',x);
  assert.equal(game.state().stage,'windup');
  const frames=until(s=>s.stage==='sink'),entry=frames.at(-1);
  const wind=frames.filter(f=>f.stage==='windup'),air=frames.filter(f=>f.stage==='cast');
  assert.ok(wind.some(f=>f.hy<start.hy-15&&f.tip.y<start.tip.y-10));
  assert.ok(air.length>=3);
  assert.equal(entry.face,dir);
  assert.ok(Math.abs(entry.hx-x)<3&&Math.abs(entry.hy-entry.surface)<3);
  assert.ok(frames.slice(0,-1).every(f=>f.hy<f.surface&&!f.cargo&&!f.splash));
  assert.equal(frames.flatMap(f=>f.sounds).filter(n=>n==='castWhip').length,1);
  assert.ok(entry.splash>0&&entry.sounds.includes('splash'));
  assert.equal(frames.flatMap(f=>f.sounds).filter(n=>n==='splash').length,1);
  const launch=air[0];
  assert.ok(air.some(f=>f.hy<launch.hy-2),'the hook rises before falling');
  // A parabola bows above the chord. Its slope rises toward the surface in canvas coordinates.
  const slopes=[];
  for(let i=1;i<air.length;i++){
    const a=air[i-1],b=air[i],dx=dir*(b.hx-a.hx);
    assert.ok(dx>0);
    slopes.push((b.hy-a.hy)/dx);
  }
  assert.ok(slopes.every((v,i)=>!i||v>slopes[i-1]));
  assert.ok(slopes[0]<0&&slopes.at(-1)>0);
});

test('Fish turn to bite and pivot around the lips as they struggle on the line',()=>{
  const {point,until}=trip();
  point('down',355);point('up',355);
  const frames=until(s=>s.stage==='land');
  const bites=frames.filter(f=>f.sounds.includes('catch'));
  assert.ok(bites.length>0);
  assert.ok(frames.some(f=>f.fish.some(a=>a.hunting&&a.bite>0&&Math.abs(Math.sin(a.angle))>.25)));
  let onBarb=false;
  for(const f of frames){
    assert.equal(f.cargo,f.attached.length);
    for(const a of f.attached){
      const lip=mouthOffset(a,a.scale);
      const mouth={x:a.x+Math.cos(a.angle)*lip,y:a.y+Math.sin(a.angle)*lip};
      assert.ok(gap(mouth,a.mouth)<.01);
      assert.ok(gap(mouth,f.hook)<24,'lips stay near the hook and its short leaders');
      if(f.cargo===1&&gap(mouth,f.hook)<2)onBarb=true;
    }
  }
  assert.ok(onBarb);
  const first=frames.filter(f=>f.cargo).map(f=>f.attached[0]);
  assert.ok(spread(first.map(f=>f.beat))>Math.PI);
  assert.ok(spread(first.map(f=>Math.cos(f.angle)))>.1);
  assert.ok(spread(first.map(f=>f.bite))>.1);
});

test('The reel moves against the rod hand and payment waits for the fish to enter the basket',()=>{
  const {game,point,until}=trip(),start=game.state();
  point('down',35);point('up',35);
  const frames=until(s=>s.stage==='ready');
  const wet=frames.filter(f=>f.stage==='hauling'),land=frames.filter(f=>f.stage==='land');
  assert.ok(wet.length&&land.length);
  assert.ok(wet.at(-1).spool>wet[0].spool);
  assert.ok(wet.some(f=>f.sounds.includes('reel')&&f.tension>0));
  assert.ok(spread(wet.map(f=>gap(f.knob,f.hand)))>3);
  assert.ok(wet.every(f=>gap(f.hand,f.tip)>30&&gap(f.knob,f.hand)<25));
  assert.ok(land[0].sounds.includes('fishBreach'));
  assert.ok(land.some(f=>f.hy<f.surface-20&&f.attached.some(a=>a.loose)));
  assert.ok(land.at(-1).attached.every(a=>gap(a.mouth,land.at(-1).bin)<20));
  for(const f of frames.slice(0,-1)){
    assert.equal(f.cash,start.cash);assert.equal(f.earned,start.earned);
    assert.ok(!f.sounds.includes('fishLand')&&!f.sounds.includes('coin'));
  }
  const paid=frames.at(-1),expected=land.at(-1).catchValue;
  assert.ok(expected>0);
  assert.equal(paid.cash,start.cash+expected);assert.equal(paid.earned,start.earned+expected);
  assert.equal(paid.cargo,0);
  assert.ok(paid.sounds.includes('fishLand')&&paid.sounds.includes('coin'));
  game.update(1/60);
  assert.equal(game.state().earned,paid.earned);
});

function crossBay({game,point,until},width,side){
  const initial=game.state(),target=width*(.5-.44*side);
  point('down',width*(.5+.15*side));
  const air=until(s=>s.stage==='sink');
  point('move',target);point('up',target);
  return [initial,...air,...until(s=>s.stage==='ready')];
}

test('Dragging to the far shore in both directions still brings the line back to the boat',()=>{
  const bay=trip(1400);
  for(const side of [-1,1]){
    const frames=crossBay(bay,1400,side);
    assert.ok(frames.some(f=>f.stage==='sink'&&(f.hx-700)*side<0));
    assert.ok(frames.some(f=>f.stage==='land'&&(f.hx-700)*side>0));
  }
});

test('Switching sides keeps the hand, reel, tip and hook in continuous motion',()=>{
  const bay=trip(1100);
  for(const side of [-1,1]){
    const frames=crossBay(bay,1100,side);
    // Loose displacement ceilings at the game’s 60 Hz step allow fast casts and bites,
    // while rejecting a mirrored rod or a change of bend direction in a single step.
    for(const [part,limit] of [['tip',40],['knob',25],['hand',20],['hook',35]]){
      const peak=Math.max(...frames.slice(1).map((s,i)=>gap(s[part],frames[i][part])));
      assert.ok(peak<limit,part+' jumped '+peak.toFixed(1)+' px');
    }
  }
});

test('Hooked fish never flip through a half turn as the line crosses the boat',()=>{
  for(const side of [-1,1]){
    const frames=crossBay(trip(1100),1100,side);
    let tracked=false;
    for(let j=1;j<frames.length;j++)for(const [i,f] of frames[j].attached.entries()){
      const before=frames[j-1].attached[i];
      if(!before)continue;
      tracked=true;
      const delta=f.angle-before.angle;
      const turn=Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)));
      assert.ok(turn<Math.PI/2,'Fish rotated '+Math.round(turn*180/Math.PI)+' degrees in one step');
    }
    assert.ok(tracked);
  }
});
