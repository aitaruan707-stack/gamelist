import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, levelCount, help, items } from '../games/jelly.mjs';

function setup(level,zh=level%2===0) {
  const results=[],messages=[];
  let labels;
  const mock = {
    level, zh,
    sound(){}, toast(text){messages.push(text);}, hud(...values){labels=values;},
    win(score,stars){ results.push({score,stars}); },
    lose(reason){ results.push({reason}); }
  };
  const game=createGame(mock);
  const swipe=(a,b,x,y)=>{
    game.pointer('down',a,b);
    game.pointer('move',x,y);
    game.pointer('up',x,y);
  };
  return {game,results,swipe,messages,hud:()=>labels};
}

test('Jelly Orchard: all 50 plates are solvable inside the cut limit',()=>{
  assert.equal(levelCount,50);
  for(let level=1;level<=levelCount;level++) {
    const {game,swipe,results}=setup(level);
    const initial=game.state();
    const replay=setup(level);
    for(let turn=0;turn<initial.remaining;turn++) {
      assert.ok(game.use(0),'no solution for '+level+' cut '+turn);
      assert.equal(game.use(0),false,'repeating a visible hint should cost nothing');
      const {from,to}=game.state().hint;
      swipe(from.x,from.y,to.x,to.y);
      replay.swipe(from.x,from.y,to.x,to.y);
      assert.equal(game.state().remaining,initial.remaining-turn-1);
      game.update(0.4);
      if(game.state().status==='won')break;
    }
    const end=game.state();
    replay.game.update(2);
    assert.equal(replay.results[0]?.stars,3,'unassisted replay on level '+level);
    assert.equal(end.pieces.length,initial.goal,'wrong count at level '+level);
    if(level>=7) assert.ok(end.pieces.every(p=>p.locked && p.stars.length===1));
    game.update(2);
    game.update(5);
    assert.equal(results.length,1);
    assert.ok(results[0].score>0 && results[0].stars>=1 && results[0].stars<=3);
  }
});

test('Jelly Orchard: missed, invalid and cancelled cuts keep the budget intact',()=>{
  const {game,swipe}=setup(7);
  const initial=game.state();
  swipe(0,0,470,0);
  swipe(65,242,395,242);
  swipe(80,211,395,211);
  game.pointer('down',30,271);
  game.pointer('move',450,271);
  game.pointer('cancel');
  game.pointer('up',450,271);
  assert.deepEqual(game.state(),initial);
});

test('Jelly Orchard: undo and extra cuts cancel impending loss',()=>{
  const {game,swipe,results}=setup(4);
  assert.equal(game.use(1),false);
  const initial=game.state();
  swipe(154,0,154,550);
  assert.equal(game.state().status,'out-of-cuts');
  assert.ok(game.use(1));
  assert.deepEqual(game.state(),{...initial,assist:1});
  swipe(154,0,154,550);
  assert.ok(game.use(2));
  game.update(3);
  assert.equal(results.length,0);
  swipe(326,0,326,550);
  assert.equal(game.state().assist,2);
  game.update(1);
  assert.equal(results.length,0,'keep the cut pieces visible before opening the results');
  game.update(1);
  assert.ok(results[0].score>0);
  assert.equal(game.use(2),false);
});

test('Jelly Orchard: keyboard controls, win and lose are one-shot',()=>{
  const {game,results}=setup(1);
  game.key('ArrowLeft',true);
  assert.ok(game.state().aim);
  game.key('Space',true);
  game.update(1);
  game.update(1);
  assert.deepEqual(results,[{score:300,stars:3}]);
  const loss=setup(4);
  loss.swipe(154,0,154,550);
  loss.game.update(4);
  loss.game.update(4);
  assert.equal(loss.results.length,1);
  assert.ok(loss.results[0].reason);
});

test('Jelly Orchard: resizing keeps the plate round, preserves hints and maps CSS swipes',()=>{
  const {game,swipe,results}=setup(24);
  assert.deepEqual(game.screenPoint(130,210),[130,210]);
  for(const [w,h] of [[390,660],[1366,610],[844,265],[320,405],[412,718],[1024,553]]){
    assert.ok(game.use(0));
    const before=game.state();
    game.resize(w,h);
    assert.deepEqual(game.state(),before);
    const [left,top]=game.screenPoint(16,47),[right,bottom]=game.screenPoint(464,495);
    assert.ok(left>=0 && right<=w && top>=0 && bottom<h);
    assert.ok(Math.abs((right-left)-(bottom-top))<1e-6);
    assert.ok(Math.abs(left+right-w)<1e-6);
    const {from,to}=before.hint;
    swipe(...game.screenPoint(from.x,from.y),...game.screenPoint(to.x,to.y));
    assert.equal(game.state().remaining,before.remaining-1);
  }
  game.update(2);
  assert.ok(results[0].score>0);
});

test('Jelly Orchard: a thread cannot be split or consume a cut',()=>{
  const {game,swipe}=setup(25);
  const initial=game.state();
  assert.equal(initial.pieces[0].stars.filter(s=>s.twin).length,2);
  swipe(184,85,184,249);
  assert.deepEqual(game.state(),initial);
  swipe(240,88,240,456);
  assert.equal(game.state().pieces.length,2);
  swipe(33,271,437,271);
  const final=game.state();
  assert.equal(final.status,'won');
  assert.ok(final.pieces.every(p=>p.stars.length===1));
  assert.equal(final.pieces.filter(p=>p.stars[0].twin).length,2);
});

test('Jelly Orchard: a short swipe does not tear a large jelly',()=>{
  const {game,swipe}=setup(2);
  const initial=game.state();
  game.pointer('down',210,235);
  game.pointer('move',235,239);
  assert.equal(game.state().preview.error,'short');
  game.pointer('up',235,239);
  assert.deepEqual(game.state(),initial);
  swipe(64,228,396,219);
  assert.equal(game.state().pieces.length,2);
  assert.equal(game.state().remaining,1);
  game.pointer('down',240,60);
  game.pointer('move',240,470);
  assert.equal(game.state().preview.error,'over');
  assert.equal(game.state().preview.pieces,4);
  game.pointer('up',240,470);
  assert.equal(game.state().remaining,1);
  swipe(35,335,447,335);
  assert.equal(game.state().status,'won');
});

test('Jelly Orchard: a held swipe reports the exact obstruction before release',()=>{
  const {game}=setup(25);
  for(const [x,error] of [[184,'thread'],[168,'star'],[145,'empty'],[26,'outside']]){
    game.pointer('down',x,62);
    const y=error==='empty'?410:263;
    game.pointer('move',x,y);
    const preview=game.state().preview;
    assert.equal(preview.error,error);
    assert.ok(preview.message.length>1);
    game.pointer('up',x,y);
    assert.equal(game.state().cuts,0);
  }
});

test('Jelly Orchard: evenness measures areas, with 100 only for equal halves',()=>{
  for(const [x,min,max] of [[240,100,100],[241,95,99],[284,38,59]]){
    const {game,swipe}=setup(1);
    swipe(x,53,x,477);
    const {evenness,assist}=game.state();
    assert.ok(evenness>=min && evenness<=max);
    assert.equal(assist,0);
  }
});

test('Jelly Orchard: chapter finish changes every six stages',()=>{
  const skins=Array.from({length:50},(_,n)=>setup(n+1).game.state().finish);
  assert.equal(new Set(skins.filter((_,i)=>!(i%2))).size,9);
  assert.equal(skins[0],skins[4]);
  assert.notEqual(skins[4],skins[6]);
});

test('Jelly Orchard: English counters, previews and toasts stay localized',()=>{
  const strings=[help.en,...items.en];
  for(let level=1;level<=levelCount;level++){
    const {game,hud,messages}=setup(level,false);
    game.resize(320,405);
    strings.push(...hud(),game.state().finish);
    assert.equal(game.use(1),false);
    strings.push(...messages);
    game.key('ArrowRight',true);
    const preview=game.state().preview;
    assert.ok(preview.message.length<=26);
    strings.push(preview.message);
  }
  assert.doesNotMatch(strings.join(' '),/\p{Script=Han}/u);
  const {game,hud,swipe}=setup(2,false);
  assert.deepEqual(hud(),['Pieces 1/3','2 cuts left']);
  game.pointer('down',64,228);
  game.pointer('move',396,219);
  assert.equal(game.state().preview.message,'Makes 2 of 3 pieces');
  game.pointer('up',396,219);
  assert.equal(hud()[1],'1 cut left');
  swipe(35,335,447,335);
  assert.equal(hud()[1],'0 cuts left');
  const {game:pair}=setup(4,false);
  pair.pointer('down',154,0);
  pair.pointer('move',154,550);
  assert.equal(pair.state().preview.message,'1 piece short · re-aim');
});
