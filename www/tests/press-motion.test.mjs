import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGame,stages} from '../games/stamp.mjs';

function round(level=1){
  const sounds=[],wins=[],noop=()=>{};
  const game=createGame({level,hud:noop,gauges:noop,toast:noop,
    sound:name=>sounds.push(name),win:(...result)=>wins.push(result)});
  game.resize(390,620);
  const state=game.state;
  const point=(type,[x,y])=>game.pointer(type,...game.screenPoint(x,y));
  const tap=i=>{const p=state().tools[i];point('down',p);point('up',p);};
  const count=name=>sounds.filter(v=>v===name).length;
  return {game,state,point,tap,tick:game.update,sounds,count,wins};
}

test('The press snaps once per entry. Contact, release and match cues follow the tool',()=>{
  const {point,state,tap,tick,sounds,count,wins}=round();
  const {tools,canvas}=state();
  point('down',tools[1]);assert.equal(state().motion,'lifted');
  point('move',canvas);point('move',canvas);tick(.18);
  assert.equal(state().motion,'aligned');assert.deepEqual(state().history,[]);
  assert.deepEqual(sounds,['stampLift','stampSnap']);
  point('up',canvas);tick(.04);
  assert.equal(state().motion,'placing');assert.equal(count('ink'),0);
  tick(.02);assert.equal(state().motion,'contact');assert.equal(count('ink'),1);
  tick(.10);assert.equal(state().motion,'lifting');assert.equal(count('stampRelease'),1);
  tick(.25);assert.equal(state().motion,'idle');
  tap(0);tick(.08);assert.equal(count('ink'),1);
  tick(.03);assert.equal(count('ink'),2);
  tick(.2);assert.equal(count('stampChime'),0);
  tick(.05);assert.equal(count('stampChime'),1);assert.equal(wins.length,0);
  tick(.32);tick(.8);assert.deepEqual(wins,[[255,3]]);
});

test('Leaving the paper or losing pointer capture never spends a layer',()=>{
  const {game,point,state,tick,count}=round(2);
  const {tools,canvas}=state();
  point('down',tools[1]);point('move',canvas);tick(.15);
  point('move',[5,5]);point('up',[5,5]);assert.equal(state().motion,'returning');
  tick(.19);assert.equal(state().motion,'idle');assert.equal(count('stampReturn'),1);
  point('down',tools[1]);point('move',canvas);
  assert.equal(game.use(2),false);point('cancel',canvas);point('up',canvas);tick(1);
  assert.equal(count('ink'),0);assert.equal(state().assists,0);
  assert.deepEqual(state().history,[]);assert.equal(state().motion,'idle');
});

test('Fast inputs and rotation complete only accepted impressions, once each',()=>{
  const {game,state,tap,tick,count,wins}=round(2);
  tap(1);tap(1);game.key('1',true);game.resize(960,440);tick(.5);
  assert.equal(count('ink'),2);assert.deepEqual(state().history,[1,0]);
  tap(2);tap(2);game.resize(390,620);game.resize(390,620);
  tick(.7);tick(.7);assert.equal(count('ink'),3);assert.equal(count('stampChime'),1);
  assert.deepEqual(wins,[[390,3]]);
});

test('A short tug rewinds. Pulling the tape from its other end peels once',()=>{
  for(const level of [21,22]){
    const {state,point,tap,tick,count,wins}=round(level);
    const {canvas:[x,y,w]}=state(),s=stages[level-1];
    for(const i of s.recipe.slice(0,-1)){tap(i);tick(.5);}
    const end=u=>level===21?[x+w*u,y+w*(.055+.24*u)]:[x-.015*w,y+w*u];
    point('down',end(-.4));point('move',end(-.25));
    assert.equal(state().motion,'peeling');assert.ok(state().peel>0&&state().peel<.42);
    point('up',end(-.25));assert.equal(state().motion,'returning');
    tick(.2);assert.equal(state().tape,1);assert.equal(count('peel'),1);
    point('down',end(.4));point('move',end(-.05));assert.ok(state().peel>.42);
    point('up',end(-.05));tick(.8);assert.equal(state().tape,2);
    assert.equal(count('peel'),2);assert.equal(wins.length,1);assert.equal(wins[0][1],3);
  }
});

test('A wrong proof points to an actual overlap and clears as soon as the retry starts',()=>{
  const {state,tap,tick,wins}=round();
  tap(0);tap(1);tick(.7);
  const [x,y]=state().issue;
  assert.ok(Math.hypot(x-61,y-37)<=29);
  assert.ok(y>=24&&y<=86&&x>=45-(y-24)*42/62&&x<=45+(y-24)*50/62);
  assert.equal(state().attempts,1);assert.equal(state().assists,0);
  tap(1);assert.equal(state().issue,null);assert.deepEqual(state().history,[1]);
  tap(0);tick(.7);assert.deepEqual(wins,[[210,2]]);
});
