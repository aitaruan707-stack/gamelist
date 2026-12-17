import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGame as prism} from '../games/prism.mjs';
import {createGame as velvet} from '../games/velvet.mjs';

function play(createGame){
  const game=createGame({level:1,hud(){},gauges(){},toast(){},sound(){},lose(){},win(){}});
  game.resize(390,625);
  const tick=n=>{for(let i=0;i<n;i++)game.update(1/60);};
  return {game,tick};
}
test('Prism shows the actual next hits and restores the paid hint and pocket after undo',()=>{
  const {game,tick}=play(prism);
  assert.equal(game.use(1),false);
  assert.equal(game.use(-1),false);
  assert.equal(game.use(0),true);
  assert.equal(game.use(0),false);
  const {hint,preview,tiles,slots}=game.state();
  assert.ok(preview.length);
  game.key(String(hint+1),true);
  assert.equal(game.use(0),false);
  tick(150);
  const next=game.state();
  assert.equal(tiles.filter(Boolean).length-next.remaining,preview.length);
  for(const j of preview)assert.equal(next.tiles[j],0);
  assert.equal(game.use(2),true);
  assert.equal(game.use(1),true);
  assert.deepEqual(game.state().tiles,tiles);
  assert.equal(game.state().hint,hint);
  assert.equal(game.state().slots,slots+1);
  assert.deepEqual(game.boostState(),[true,true,true]);
  tick(100);
  assert.deepEqual(game.boostState(),[true,0,0]);
  assert.equal(game.use(2),true);
  assert.equal(game.use(2),false);
  assert.equal(game.state().assists,4);
});

test('Pool assists reject opening, local multiplayer and mid-stroke use',()=>{
  const {game,tick}=play(velvet);
  for(const i of [0,1,2,3])assert.equal(game.use(i),false);
  game.key('2',true);
  game.key(' ',true);tick(320);
  for(const i of [0,1,2])assert.equal(game.use(i),false);
  const solo=play(velvet);
  solo.game.key(' ',true);solo.tick(42);
  for(const i of [0,1,2])assert.equal(solo.game.use(i),false);
});

test('Guide matches the shot, re-lock does not cost twice and rewind restores assists',()=>{
  const {game,tick}=play(velvet);
  game.key(' ',true);tick(300);
  assert.equal(game.use(0),true);
  assert.equal(game.use(0),false);
  assert.equal(game.use(2),true);
  assert.equal(game.use(2),false);
  const s=game.state();
  assert.ok(s.preview.made);
  assert.deepEqual(s.preview.sunk,[s.called]);
  assert.equal(s.preview.holes[s.called],s.pocket);
  game.key('ArrowRight',true);
  assert.equal(game.state().aligned,false);
  assert.equal(game.use(0),false);
  assert.deepEqual(game.boostState(),[true,0,true]);
  game.key(' ',true);tick(300);
  const final=game.state();
  assert.equal(final.history.at(-1).id,s.called);
  assert.equal(final.history.at(-1).pocket,s.pocket);
  const [x,y]=s.preview.white.slice(-2);
  assert.ok(Math.hypot(final.balls[0].x-x,final.balls[0].y-y)<.5);
  assert.equal(game.use(1),true);
  assert.deepEqual(game.boostState(),[true,true,true]);
  assert.deepEqual(game.state().preview,s.preview);
  assert.equal(game.use(1),false);
});
