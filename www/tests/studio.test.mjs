import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as stamp from '../games/stamp.mjs';
import * as idol from '../games/idol.mjs';

function run(mod,level=1){
  const results=[],tracks=[];
  const noop=()=>{};
  const game=mod.createGame({level,sound:noop,toast:noop,gauges:noop,hud:noop,playingTrack:v=>tracks.push(v),
    win:(score,stars)=>results.push({score,stars}),lose:reason=>results.push({reason})});
  const tap=([x,y])=>{for(const event of ['down','up'])game.pointer(event,...game.screenPoint(x,y));};
  function advance(s){for(let i=0;i<Math.round(s*60);i++)game.update(1/60);}
  const key=k=>{game.key(k,true);game.key(k,false);};
  game.resize(375,510);
  return {game,tap,advance,results,tracks,key,state:game.state};
}
test('All 50 postcards can be printed via pointer input, including masked and peeled layers',()=>{
  for(const stage of stamp.stages){
    const {game,state,tap,advance,results}=run(stamp,stage.level);
    const solution=stamp.solve(stage);
    assert.equal(solution.length,stage.recipe.length);
    for(const [i,k] of solution.entries()){
      if(i===1)game.resize(960,421);
      tap(state().tools[k]);advance(.35);
      assert.equal(state().history.length,i+1);
    }
    advance(1);assert.equal(results.length,1);
    assert.equal(results[0].stars,3);assert.equal(state().tape,stage.strip?2:0);
    assert.equal(game.use(2),false);
  }
});
test('Ink waste, free reset, backtracking and bad prefixes have consistent costs',()=>{
  const {game,state,results,key,advance,tap}=run(stamp);
  assert.equal(game.use(1),false);assert.equal(game.use(0),true);
  assert.equal(state().marked,1);assert.equal(game.use(0),false);
  key('1');key('1');assert.deepEqual(state().history,[0]);
  assert.equal(game.use(0),false);assert.equal(game.use(2),false);
  key('2');advance(.75);assert.equal(state().attempts,1);assert.deepEqual(state().history,[]);
  key('2');assert.equal(game.use(1),true);
  key('1');tap(state().reset);assert.deepEqual(state().history,[]);
  assert.equal(game.use(2),true);key('1');advance(.8);
  assert.equal(results[0].stars,1);
});
function style({tap,state}){
  const {request,buttons:b,colors}=state();
  tap(b.tabs[0]);tap(b.pieces[1]);tap(b.tabs[1]);tap(b.pieces[request.dress]);
  tap(b.tabs[2]);tap(b.pieces[request.extra]);tap(b.paint[colors.indexOf(request.color)]);
}
test('50 performances use the fan brief, note times and physical taps after rotation',()=>{
  for(const stage of idol.stages){
    const r=run(idol,stage.level),{game,tap,state,advance,tracks,results}=r;
    const required=state().target;style(r);assert.equal(state().matches,3);
    assert.ok(state().target<=required);assert.equal(game.use(0),false);
    tap(state().buttons.go);
    for(const [i,n] of stage.notes.entries()){
      if(i===4)game.resize(1024,452);
      advance(n.time-state().clock);
      tap([state().lanes[n.lane],state().line]);
    }
    advance(2);assert.equal(state().hits,stage.notes.length);
    assert.equal(state().perfects,stage.notes.length);assert.equal(results[0].stars,3);
    assert.deepEqual(tracks,[true,false]);
  }
});
test('A held key cannot farm hits. Guard and auto spend exactly two and three notes',()=>{
  const {game,state,advance,results,key}=run(idol);
  assert.equal(game.use(0),true);assert.equal(state().matches,1);
  for(const i of [1,2]){assert.equal(game.use(i),true);assert.equal(game.use(i),false);}
  key('Enter');assert.equal(game.use(0),false);
  advance(30);assert.equal(state().hits,5);assert.equal(state().perfects,3);
  assert.equal(state().guard,0);assert.equal(state().auto,0);assert.ok(results[0].reason);
  const r=run(idol);r.key(' ');r.game.key('s',true);r.advance(r.state().notes[0].time);
  r.game.key('s',true);assert.equal(r.state().hits,0);
  r.game.key('s',false);r.key('s');assert.equal(r.state().hits,1);
});

test('Nova Encore focuses the selected feature without changing the fan brief or score',()=>{
  const {state,game,tap,key,advance}=run(idol);
  const first=state();
  tap(first.buttons.tabs[0]);advance(.35);
  assert.equal(state().closeup,true);
  tap([126,180]);assert.equal(state().closeup,false);
  game.resize(1330,601);
  key('z');assert.equal(state().closeup,true);
  key('ArrowRight');assert.equal(state().closeup,false);
  tap(state().buttons.brief[1]);assert.equal(state().closeup,true);
  tap(state().buttons.zoom);assert.equal(state().closeup,false);
  tap(state().buttons.tabs[2]);advance(.4);
  assert.deepEqual(state().look,first.look);
  assert.deepEqual(state().request,first.request);
  assert.equal(state().target,first.target);
  key('Enter');assert.equal(state().phase,'show');
  assert.equal(state().closeup,false);
  key('z');assert.equal(state().closeup,false);
  assert.equal(state().slips,0);
});
