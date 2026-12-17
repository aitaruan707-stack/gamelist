import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createGame,formation,stages} from '../games/puffin.mjs';

function launch(level=1,calls=0){
  let displayed;
  const game=createGame({level,hud:(_,value)=>{displayed=value;},gauges(){},toast(){},sound(){},lose(){},win(){}});
  game.resize(320,650);
  for(let i=0;i<calls;i++)game.use(0);
  const tick=n=>{for(let i=0;i<n;i++)game.update(1/60);};
  function cross(which){
    const {index,upcoming:[next]}=game.state();
    const lanes=next.lanes;
    const pick=which===undefined?lanes.find(l=>l.value==='×2')||lanes.reduce((a,b)=>a.value>b.value?a:b):lanes[which];
    game.pointer('down',...game.screenPoint(pick.x,450));
    for(let i=0;i<300&&game.state().index===index;i++)tick(1);
    const s=game.state();
    assert.equal(s.index,index+1);
    assert.equal(parseInt(displayed),s.flock);
    assert.equal(s.formation.rows.reduce((sum,n)=>sum+n,0),s.flock-1);
    return s;
  }
  return {game,tick,cross};
}
test('A squad of 23 visibly gains or loses three even above the former cap',()=>{
  for(const lane of [0,1]){
    const {cross,game,tick}=launch(1,3);
    cross();cross();
    const safe=cross();assert.equal(safe.flock,23);assert.equal(safe.lastChange.kind,'safe');
    const s=cross(lane);
    assert.equal(s.flock,lane?26:20);
    assert.equal(s.formation.entering,lane?3:0);
    assert.equal(s.formation.leaving,lane?0:3);
    assert.equal(s.lastChange.formula,lane?'23 + 3 = 26':'23 − 3 = 20');
    tick(32);
    assert.equal(game.state().formation.entering+game.state().formation.leaving,0);
  }
});
test('Doubling, red hoops and shield protection stay in sync with the flock',()=>{
  for(const lane of [0,1,2]){
    const {cross,game}=launch();
    for(let i=0;i<4;i++)cross();
    const doubled=cross();
    assert.equal(doubled.formation.entering,14);
    assert.equal(doubled.lastChange.formula,'14 × 2 = 28');
    if(lane===2)game.use(1);
    const s=cross(lane===0?0:1);
    assert.equal(s.flock,[32,24,28][lane]);assert.ok(!s.shield);
    assert.equal(s.lastChange.kind,lane===2?'shield':'gate');
  }
});
test('All 50 routes use one sprite per bird, even on the highest route with 56 starting Calls',()=>{
  for(const [n,stage] of stages.entries()){
    const {cross}=launch(n+1);
    let best=5;
    for(const {lanes} of stage.route){
      best=lanes.includes('×2')?best*2:best+Math.max(...lanes);
      const s=cross();assert.equal(s.flock,best);assert.equal(s.formation.perBird,1);
    }
  }
  const {game,cross}=launch(41,56);
  for(const gate of stages[40].route)cross();
  assert.equal(game.state().flock,1084);
  assert.equal(game.state().formation.followers,1083);
  const overflow=formation(4511,320);
  assert.ok(overflow.weight>1&&overflow.followers<=1200);
});
test('Draw calls match the displayed count even at both edges of a narrow screen',()=>{
  const calls=[];
  const gradient={addColorStop(){}};
  const ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,
    drawImage(...args){if(args.length===9)calls.push(args.slice(5));}
  },{get:(o,k)=>o[k]??(()=>{})});
  const prev=globalThis.document;
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  try{
    const {game,tick}=launch(1,46);
    for(const x of [0,320]){
      game.pointer('down',...game.screenPoint(x,450));tick(60);calls.length=0;
      game.draw(ctx);
      const birds=calls.filter(a=>a[1]>400); // exclude the single HUD icon
      assert.equal(birds.length,188);
      for(const [x,y,w,h] of birds){
        assert.ok(x>=0&&x+w<=320);
        assert.ok(y>=465&&y+h<=650);
      }
    }
  }finally{
    if(prev===undefined)delete globalThis.document;
    else globalThis.document=prev;
  }
});
