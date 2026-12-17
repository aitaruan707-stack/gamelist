import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame as jelly} from '../games/jelly.mjs';
import {createGame as mahjong} from '../games/mahjong.mjs';
import {createGame as defense} from '../games/defense.mjs';

function start(createGame,level=1){
  const sounds=[];
  const game=createGame({level,hud(){},toast(){},sound:name=>sounds.push(name),win(){},lose(){}});
  assert.deepEqual(game.boostState(),[0,0,0]);
  return {game,sounds};
}

test('Jelly undo restores hint eligibility and prevents a duplicate hint charge',()=>{
  const {game,sounds}=start(jelly,4);
  for(const phase of ['down','move','up']) game.pointer(phase,154,phase==='down'?0:550);
  assert.equal(game.use(0),false);
  assert.ok(game.use(1));
  assert.equal(sounds.at(-1),'rewind');
  assert.ok(game.use(0));
  assert.deepEqual(game.boostState(),[true,0,0]);
  assert.equal(game.use(0),false);
});

test('Mahjong hint time follows play and expires before another shuffle',()=>{
  const {game,sounds}=start(mahjong);
  assert.ok(game.use(0));
  game.update(1);
  assert.deepEqual(game.boostState(),[[5,6],0,0]);
  assert.equal(game.use(0),false);
  game.update(6);
  assert.deepEqual(game.boostState(),[0,0,0]);
  assert.ok(game.use(2));
  assert.equal(sounds.at(-1),'shuffle');
});

test('Crystal freeze only starts during a wave and cannot stack',()=>{
  const {game}=start(defense);
  assert.equal(game.use(2),false);
  game.key(' ',true);
  game.update(.4);
  assert.ok(game.use(2));
  assert.deepEqual(game.boostState(),[0,0,[5,5]]);
  assert.equal(game.use(2),false);
  for(let i=0;i<51;i++)game.update(.1);
  assert.deepEqual(game.boostState(),[0,0,0]);
});
