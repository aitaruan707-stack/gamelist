import test from 'node:test';
import assert from 'node:assert/strict';
import {stages,createGame} from '../games/moto.mjs';

function ride(level=1){
  const noop=()=>{},scores=[];
  const g=createGame({level,hud:noop,gauges:noop,sound(name,amount){
    if(name==='land')assert.ok(Number.isInteger(amount)&&amount>=1&&amount<=4,'Valid landing sound note');
  },toast:noop,win:(score,stars)=>scores.push({score,stars})});
  g.resize(390,610);
  const tick=(n=1)=>{for(let j=0;j<n;j++)g.update(1/60);};
  const button=(name,id,type='down')=>g.pointer(type,...g.screenPoint(...g.state().buttons[name]),id);
  function jump(x=1150){
    g.key('w',true);
    for(let i=0;i<1300;i++){const s=g.state();if(s.airborne&&s.x>=x)return;tick();}
    assert.fail('Expected a jump');
  }
  return {g,tick,scores,button,jump};
}
test('Mesa Moto has 50 rideable trails with takeoffs and checkpoint flags',()=>{
  assert.equal(stages.length,50);
  for(let level=1;level<=50;level++){
    const {g,scores,tick}=ride(level);
    g.key('ArrowUp',true);
    for(let i=0;i<2700&&!scores.length;i++)tick();
    assert.equal(scores.length,1,'Cross the finish on trail '+level);
    assert.ok(scores[0].score>0);
    const s=g.state();
    assert.ok(s.landings>=2&&s.checkpoint>0&&s.x===s.length);
    assert.equal(s.crashes,0);
    assert.equal(g.use(0),false);
  }
});
test('Independent finger releases preserve throttle while ending a lean',()=>{
  const {g,button,tick}=ride();
  assert.equal(g.multiTouch,true);
  button('gas',3);tick(30);button('back',7);tick(8);
  assert.ok(g.state().angle<0);
  const speed=g.state().speed;
  button('back',7,'cancel');tick(10);
  assert.ok(g.state().speed>speed&&g.state().held.includes('gas'));
  button('gas',3,'up');button('brake',4);tick(40);
  assert.equal(g.state().speed,0);
});
test('A completed front flip charges one nitro burst on landing',()=>{
  const {g,tick,jump}=ride();
  jump();g.key('ArrowRight',true);tick(44);
  assert.equal(g.state().flips,0);
  g.key('ArrowRight',false);tick(26);
  assert.equal(g.state().flips,1);assert.equal(g.state().nitro,.5);
  g.key('b',true);assert.ok(g.state().boost>0);assert.equal(g.state().nitro,0);
});
test('A fall returns the rider to the last flag and a shield saves that landing',()=>{
  for(const shield of [false,true]){
    const {g,jump,tick}=ride();
    jump(3650);
    const cp=g.state().checkpoint;assert.ok(cp>0);
    if(shield){assert.ok(g.use(1));assert.equal(g.use(1),false);}
    g.key('d',true);tick(22);g.key('d',false);tick(46);
    assert.equal(g.state().shield,false);
    if(shield){assert.equal(g.state().crashes,0);continue;}
    assert.equal(g.state().crashes,1);assert.ok(g.state().respawn>0);
    g.key('w',false);tick(62);assert.equal(g.state().x,cp);
  }
});
test('Level is air-only and Boost cannot overfill the tank',()=>{
  const {g,jump,tick}=ride();
  assert.equal(g.use(2),false);
  assert.equal(g.use(0),true);assert.equal(g.use(0),false);
  jump();tick(6);assert.equal(g.use(2),true);assert.equal(g.use(2),false);
  g.key('a',true);tick(70);
  assert.equal(g.state().crashes,0);assert.equal(g.state().leveling,false);
});
