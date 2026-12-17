import assert from 'node:assert/strict';
import test from 'node:test';
import {createGame as bike} from '../games/moto.mjs';
import {createGame as race} from '../games/stunt.mjs';
import {createGame as flock} from '../games/puffin.mjs';
import {createGame as grove} from '../games/glowcap.mjs';
import {createGame as toll} from '../games/sunbay.mjs';

function play(create,level=1){
  const game=create({level,sound(){},hud(){},gauges(){},toast(){},win(){},lose(){}});
  game.resize(390,610);
  const tick=(n=1)=>{for(let i=0;i<n;i++)game.update(1/60);};
  const until=test=>{
    for(let j=0;j<600;j++){
      const s=game.state();if(test(s))return s;
      tick();
    }
    assert.fail('Target state not reached');
  };
  const press=(p,kind='down',id=1)=>game.pointer(kind,...game.screenPoint(...p),id);
  const tap=p=>{press(p);press(p,'up');};
  return {game,tick,until,press,tap,state:game.state};
}
test('Moto forecast follows both tyre contact and the held throttle, brake and lean',()=>{
  for(const input of ['gas','brake','forward']){
    const {game,tick,state,until}=play(bike);
    game.key('w',true);
    const rise=until(s=>s.airborne&&s.x>1150&&s.air>.13);
    if(input==='brake')game.key('s',true);
    if(input==='forward')game.key('d',true);
    const mark=state().touchdown;
    assert.ok(mark);
    if(input==='brake')assert.ok(mark.x<rise.touchdown.x);
    assert.ok(Math.abs(rise.kmh-rise.vx*.15)<1e-6);
    tick(Math.ceil(mark.t*60-.0001));
    const now=state();
    assert.ok(Math.abs(now.x-mark.x)<4);
    assert.equal(!!now.crashes,mark.rough);
  }
});
test('Stunt accepts a roll at the ramp lip, then awards exactly one on landing',()=>{
  const {state,tap,tick,until}=play(race);
  tap(state().lanes[1]);
  const r=until(s=>s.upcoming[0]?.ramp);
  tap(r.lanes[r.upcoming[0].preferred+1]);
  const before=until(s=>s.rollReady&&!s.airborne);
  tap(before.car);assert.ok(state().buffered>0);
  const jump=until(s=>s.airborne);
  assert.ok(jump.rolling);
  const target=jump.lane===0?1:0;
  tap(jump.lanes[target+1]);tap(state().car);
  assert.equal(state().lane,target);
  tick(95);assert.equal(state().flips,1);
});
test('Stunt lets another finger use nitro without overriding the steering hand',()=>{
  const {state,press}=play(race);
  press(state().lanes[0]);press(state().nitroButton,'down',2);
  press(state().lanes[2],'move',2);assert.equal(state().lane,-1);
  press(state().lanes[1],'move',1);assert.equal(state().lane,0);assert.ok(state().nitro>0);
});
test('Puffin locks two visible gates in sequence but still permits drag corrections',()=>{
  const {state,tick,tap,press,until}=play(flock,50);
  const best=({lanes})=>lanes[0].value>lanes[1].value?0:1;
  const aim=(j,k)=>{const r=state().upcoming[j].lanes[k].ring;return [r.x,r.y];};
  const first=best(state().upcoming[0]),second=best(state().upcoming[1]);
  press(aim(0,first));tick(33);press(aim(0,first),'up');
  const [x,y]=aim(1,second);
  press([x,y]);press([x+4,y+3],'move');press([x,y],'up');
  assert.equal(state().locked,first);assert.equal(state().queued,second);
  assert.equal(until(s=>s.index===1).locked,second);
  assert.equal(until(s=>s.index===2).perfect,2);
  tap(aim(0,1));tick(25);press(aim(1,0));press([95,490],'move');
  assert.equal(state().queued,-1);assert.equal(state().locked,-1);
});
test('Grove walks to empty ground without crossing stumps and keeps steering on a two-finger dash',()=>{
  const {state,tap,press,tick}=play(grove);
  tap([35,48]);
  assert.ok(state().route.length);
  for(let i=0;i<205;i++){
    tick();
    const {stumps,player:p}=state();
    assert.ok(stumps.every(s=>Math.hypot(p.x-s.x,p.y-s.y)>=25.999));
  }
  assert.ok(Math.hypot(state().player.x-15,state().player.y-18)<.1);
  press([350,200]);tick(3);press(state().dashTarget,'down',2);
  press(state().dashTarget,'up',2);
  assert.ok(state().moving&&state().dash>0);
  press([350,200],'up');assert.equal(state().moving,false);
});
test('Sunbay ignores landscape taps, projects booth signs and spaces out prepaid starts',()=>{
  const {state,game,tap,tick}=play(toll,30);
  tap([7,375]);assert.equal(state().started,false);
  for(let i=0;i<7;i++){tap(state().lanes[0].priceTarget);tick(70);}
  game.key('3',true);tick(110);
  const previous=state();
  tap(previous.lanes[1].booth);
  assert.equal(state().lanes[0].pending,false);
  assert.ok(state().lanes[1].pending||state().served===previous.served+1);
  const convoy=play(toll);
  convoy.game.use(2);convoy.tick(10);
  const {departing,earned}=convoy.state();
  assert.ok(departing[0].speed>0&&departing[1].speed===0);
  assert.equal(earned,20);
});
test('Puffin row banking travels through a turn and settles before the next gate',()=>{
  const {state,tick,tap,game}=play(flock);
  game.use(0);
  tap([360,460]);tick(9);
  const banks=state().formation.banks;
  assert.ok(banks[0]>.15&&banks[0]>banks.at(-1));
  tap([30,460]);tick(17);
  const opposite=state().formation.banks;
  assert.ok(opposite[0]<0&&opposite[0]<opposite.at(-1));
  tick(48);
  assert.ok(state().formation.banks.every(v=>Math.abs(v)<.02));
});
test('Grove pickup hops leave the collision centre in place and expire on their own',()=>{
  const {state,tap,tick,until}=play(grove);
  tap(state().flyTargets[0]);
  const picked=until(s=>s.fire>0);
  assert.ok(picked.joy>0);
  tick(24);
  assert.equal(state().joy,0);
  assert.deepEqual(state().player,picked.player);
});
