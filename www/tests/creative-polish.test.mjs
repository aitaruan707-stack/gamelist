import test from 'node:test';
import assert from 'node:assert/strict';
import * as jelly from '../games/jelly.mjs';
import * as mahjong from '../games/mahjong.mjs';
import * as prism from '../games/prism.mjs';
import * as stamp from '../games/stamp.mjs';
import * as idol from '../games/idol.mjs';
import {summary} from '../core/round.mjs';

function round(mod,level=1){
  const wins=[],noop=()=>{};
  const game=mod.createGame({level,hud:noop,gauges:noop,toast:noop,sound:noop,win:(score,stars)=>wins.push({score,stars}),lose:noop});
  game.resize(390,620);
  const event=(type,[x,y])=>game.pointer(type,...game.screenPoint(x,y));
  const tap=p=>{event('down',p);event('up',p);};
  const tick=n=>{for(let i=0;i<n;i++)game.update(1/60);};
  return {event,tap,tick,game,state:game.state,wins};
}
test('Plate labels sum to 100, predict the committed areas and change score without changing the win rule',()=>{
  for(const x of [221,240,264,292]){
    const {event,state,tick,wins}=round(jelly);
    event('down',[x,45]);event('move',[x,455]);
    const preview=state().preview.portions;
    assert.equal(preview.reduce((a,b)=>a+b,0),100);
    event('up',[x,455]);tick(130);
    assert.deepEqual(state().portions.toSorted(),preview.toSorted());
    assert.deepEqual(wins,[{score:200+state().evenness,stars:3}]);
    assert.equal(wins[0].score===300,x===240);
  }
});
test('A Mahjong hold never starts the timer. A connected pair previews only newly free tiles',()=>{
  const {state,event,tick}=round(mahjong);
  const board=state(),a=board.tiles.find(x=>x.free&&board.tiles.some(y=>y.free&&y.id!==x.id&&y.face===x.face));
  const b=board.tiles.find(x=>x.free&&x.id!==a.id&&x.face===a.face);
  event('down',[a.x,a.y]);tick(35);assert.equal(state().inspecting,true);
  assert.equal(state().started,false);event('move',[b.x,b.y]);
  assert.equal(state().dragTarget,b.id);
  const preview=state().opens;
  event('up',[b.x,b.y]);assert.equal(state().pairs,1);
  assert.deepEqual(state().tiles.filter(t=>t.free&&!board.tiles[t.id].free).map(t=>t.id),preview);
  assert.equal(state().inspecting,false);
});
test('Planning a glider lap never consumes a gem. The actual sweep, charge and rewind agree',()=>{
  const {event,state,tick,game}=round(prism);
  const initial=state(),origin=initial.targets[0];
  event('down',origin);tick(16);const forecast=state().plan;
  assert.ok(forecast.length>0);
  event('up',[10,10]);assert.deepEqual(state().piles,initial.piles);assert.equal(state().runners.length,0);
  event('down',origin);tick(16);event('up',origin);tick(151);
  const played=state();
  assert.equal(initial.remaining-played.remaining,forecast.length);
  assert.ok(forecast.every(i=>!played.tiles[i]));
  assert.ok(played.bestChain>0);
  assert.ok(game.use(1));assert.equal(state().bonus,0);assert.equal(state().bestChain,0);
  assert.deepEqual(state().tiles,initial.tiles);
});
test('Twenty press designs support a live proof, cancellation and a single physical peel on every masked print',()=>{
  assert.equal(new Set(stamp.stages.map(s=>s.title)).size,20);
  for(const s of stamp.stages.slice(20)){
    const {event,state,tick,wins}=round(stamp,s.level),{canvas:[x,y,w],tools}=state();
    const first=s.recipe[0];event('down',tools[first]);event('move',[x,y]);
    assert.equal(state().preview,first);assert.deepEqual(state().history,[]);
    event('up',[14,14]);assert.deepEqual(state().history,[]);
    for(const i of s.recipe){
      if(i===s.n&&state().tape===1){
        const strip=s.level%2?[x,y+w*.055]:[x+(s.flip?1:-1)*w*.015,y];
        event('down',strip);event('move',[x+w*.34,y]);assert.ok(state().peel>.42);
        event('cancel',strip);assert.equal(state().tape,1);
        event('down',strip);event('up',[x,y-w*.38]);
      }else{event('down',tools[i]);event('up',[x,y]);}
      tick(18);
    }
    tick(60);assert.equal(wins[0].stars,3);
  }
});
test('Hair dyes stay independent of stage fabric. Stray taps cannot farm the beat target',()=>{
  const {state,tap,tick,game}=round(idol);
  const {buttons:b,look,notes}=state();
  tap(b.tabs[0]);tap(b.paint[5]);tap(b.pieces[3]);
  assert.equal(state().look.dye,5);assert.equal(state().look.color,look.color);
  tap(b.tabs[1]);tap(b.paint[3]);assert.equal(state().look.dye,5);
  tap(b.go);tick(Math.round(60*notes[0].time));
  const press=i=>{const k='asd'[i];game.key(k,true);game.key(k,false);};
  press(notes[0].lane);assert.equal(state().credited,1);
  for(let i=0;i<4;i++){tick(6);press(notes[0].lane);}
  assert.equal(state().slips,4);assert.equal(state().credited,0);
});
test('Saved chapter progress does not inflate on replay or leak into the following chapter',()=>{
  const args={id:'mahjong',tr:x=>x,state:{seconds:38,bestCombo:4,duration:110},level:11,stars:1,amount:5,score:70,progress:{1:3,10:2,11:3,12:1}};
  const html=summary(args);
  assert.match(html,/Jade Courtyard/);assert.match(html,/2\/10/);assert.match(html,/gold here/);
  assert.doesNotMatch(summary({...args,amount:0}),/chapter-ribbon/);
});
test('All sixty booster slots resolve to a movement and three distinct themes per loadout',async()=>{
  const {loadouts,boosterAccent}=await import('../core/boosters.mjs');
  let count=0;
  for(const tools of Object.values(loadouts)){
    const sounds=new Set();
    for(const [id] of tools){
      const cue=boosterAccent(id);
      assert.ok(['focus','orbit','bloom','streak'].includes(cue.kind),id);
      assert.equal(cue.notes.length,3);
      assert.ok(cue.notes.every(Number.isFinite));
      sounds.add(cue.notes.join());count++;
    }
    assert.equal(sounds.size,3);
  }
  assert.equal(count,60);
});
