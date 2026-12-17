import test from 'node:test';
import assert from 'node:assert/strict';
import * as stunt from '../games/stunt.mjs';
import * as tide from '../games/tide.mjs';
import * as fishing from '../games/fishing.mjs';

function play(module,level=1){
  const noop=()=>{},end=[];
  const g=module.createGame({level,hud:noop,gauges:noop,sound:noop,toast:noop,
    win:(score,stars)=>end.push({score,stars}),lose:reason=>end.push({reason})});
  g.resize(390,610);
  const tick=(n=6)=>{for(let i=0;i<n;i++)g.update(1/60);};
  const click=(p,type='down')=>g.pointer(type,...g.screenPoint(...p));
  const key=k=>{g.key(k,true);g.key(k,false);};
  return {g,tick,key,click,end};
}
for(const [name,game] of Object.entries({stunt,tide,fishing})){
  test(name+' has 50 finishable stages using pointer and keyboard alone',()=>{
    assert.equal(game.stages.length,50);
    for(let level=1;level<=50;level++){
      const {g,tick,key,click,end}=play(game,level);
      for(let t=0;!end.length&&t<650;t++){
        const s=g.state();
        if(game===stunt){
          const row=s.upcoming[0];
          if(row&&(!s.running||row.preferred!==s.lane))click(s.lanes[1+row.preferred]);
          if(s.airborne)key('ArrowUp');
          if(s.charge>=.5&&!s.nitro)key(' ');
        }else if(game===tide){
          if(t%3===0)click(s.guideTarget);
          if(!s.cooldown&&s.enemies.some(p=>Math.hypot(p.x-s.player.x,p.y-s.player.y)<154))key('e');
        }else if(s.phase==='dock'){
          for(const i of [1,2,0])if(s.upgrades[i].rank<3&&s.upgrades[i].cost<=g.state().cash)key(''+(i+1));
          key(' ');
        }else{
          const fish=s.fish.filter(f=>f.y<s.depth+11&&Math.abs(f.y-s.hy)<92&&
            (s.phase==='rise'?s.hy-f.y:f.y-s.hy)>-12).sort((a,b)=>Math.abs(a.x-s.hx)-Math.abs(b.x-s.hx));
          if(fish.length)click([fish[0].x,fish[0].y],'move');
        }
        tick();
      }
      tick();
      assert.equal(end.length,1,'stage '+level);
      assert.ok(end[0].score>0,'stage '+level);
      if(game===stunt){
        assert.equal(end[0].stars,3);
        assert.ok(g.state().flips>0);
      }
      if(game===tide){
        const s=g.state();
        assert.ok(s.returning&&s.hp>0&&Math.hypot(s.player.x-s.home.x,s.player.y-s.home.y)<53);
      }
      assert.equal(g.state().report.length,2);
      assert.ok([0,1,2].every(n=>!g.use(n)));
    }
  });
}
test('Nitro Skyline blocks item stacking and subtracts one shield per impact',()=>{
  const {g,tick,click}=play(stunt);
  for(const i of [0,1,2]){assert.ok(g.use(i));assert.equal(g.use(i),false);}
  click(g.state().lanes[g.state().upcoming[0].blocked[0]+1]);
  tick(129);
  assert.equal(g.state().health,3);assert.equal(g.state().shield,false);
  assert.ok(g.state().turbo>0&&g.state().magnet>0);
});
test('Tempest Tails leaves a wake and only repairs damage',()=>{
  const {g,tick,click}=play(tide,50);
  assert.equal(g.use(0),false);
  click(g.state().guideTarget);tick(30);
  assert.ok(g.state().trail);
  for(let i=0;i<50&&g.state().hp===100;i++)tick();
  assert.ok(g.state().hp<100);
  assert.equal(g.use(0),true);assert.equal(g.state().hp,100);
  for(const i of [1,2]){assert.ok(g.use(i));assert.equal(g.use(i),false);}
  tick(90);assert.equal(g.state().hp,100);
});
test('Finfolk Bay doubles a real sale and upgrades never reduce cumulative earnings',()=>{
  const normal=play(fishing,45),bonus=play(fishing,45);
  for(const {g,key,tick} of [normal,bonus]){
    if(g===bonus.g){assert.ok(g.use(2));assert.equal(g.use(2),false);}
    assert.ok(g.use(1));assert.ok(g.use(0));assert.equal(g.state().capacity,6);
    key(' ');tick(260);
    assert.equal(g.state().phase,'dock');assert.ok(g.state().caught>0);
    assert.equal(g.state().capacity,3);assert.equal(g.state().rush,false);
  }
  const s=bonus.g.state();
  assert.equal(s.earned,2*normal.g.state().earned);
  bonus.click(s.upgrades[0].target);
  assert.equal(bonus.g.state().cash,s.cash-s.upgrades[0].cost);
  assert.equal(bonus.g.state().earned,s.earned);
  assert.ok(bonus.g.state().depth>s.depth);
});

test('Tempest Tails shows the shot in flight before impact, then drops one star on defeat',()=>{
  const {g,tick,click}=play(tide);
  const health=()=>g.state().enemies.reduce((sum,p)=>sum+p.hp,0);
  const total=health(),{portTarget:[x,y],player}=g.state();
  click([x,y-68]);tick(1);
  const [shot]=g.state().balls;
  assert.equal(shot.damage,1);
  assert.ok(shot.from.x<player.x&&shot.end.x<shot.from.x);
  assert.ok(g.state().bursts.some(b=>b.kind==='fire'));
  tick(8);
  const [mid]=g.state().balls;
  assert.ok(mid.x<mid.from.x&&mid.x>mid.end.x&&mid.y<mid.waterY);
  assert.deepEqual(mid.end,shot.end);
  assert.equal(health(),total);
  assert.equal(g.state().motes.length,0);
  g.resize(1280,650);
  assert.deepEqual(g.state().balls[0].end,mid.end);
  tick(9);
  assert.equal(health(),total-1);
  assert.ok(g.state().bursts.some(b=>b.kind==='hit'));
  assert.equal(g.state().saved,0);
  tick(36);
  const s=g.state();
  assert.equal(s.saved,1);assert.equal(s.motes.length,1);assert.equal(s.collected,0);
});

test('Volley fires on both sides, respects cooldown, and preserves damage until arrival',()=>{
  const {g,key,click,tick}=play(tide);
  const start=g.state();
  assert.ok(g.use(2));
  click(start.volleyTarget);
  const s=g.state();
  assert.equal(s.balls.length,2);
  assert.ok(s.balls.every(b=>b.volley&&b.damage===4));
  assert.ok(s.balls[0].from.x<s.player.x&&s.balls[1].from.x>s.player.x);
  assert.deepEqual(s.enemies,start.enemies);
  key('e');assert.equal(g.state().balls.length,2);
  tick(5);assert.equal(g.state().saved,0);
  tick(22);
  const landed=g.state();
  assert.equal(landed.saved,1);
  assert.equal(landed.motes.length+landed.collected,1);
  assert.ok(landed.bursts.some(b=>b.kind==='water'));
  assert.ok(landed.bursts.some(b=>b.kind==='hit'));
  assert.ok(landed.cooldown>0);
});
