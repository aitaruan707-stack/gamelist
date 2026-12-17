import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rack,R,D,H,W,pockets,ball,group,simulate,resolveShot,strike,trace,cut,spotEight,fits,plan,goalFor} from '../core/billiards.mjs';
import {stages,createGame} from '../games/velvet.mjs';

function roll(balls,props){
  const shot=strike(balls[0],props);
  while(simulate(balls,shot,1/360))assert.ok(shot.time<18);
  return shot;
}
test('50 full racks, apex at foot spot, eight centered, opposite groups at the rear, legal default breaks',()=>{
  const layouts=new Set();
  for(const stage of stages){
    const b=rack(stage);
    layouts.add(b.map(a=>a.id).join());
    assert.equal(new Set(b.map(a=>a.id)).size,16);
    assert.equal(b[1].x,540);assert.equal(b[5].id,8);
    assert.notEqual(group(b[11].id),group(b[15].id));
    for(let i=1;i<b.length;i++)for(let j=1;j<i;j++)assert.ok(Math.hypot(b[i].x-b[j].x,b[i].y-b[j].y)>=D);
    const shot=roll(b,{angle:0,power:.92,opening:true,kitchen:true});
    assert.ok(shot.rails.length>=4);
    assert.ok(shot.sunk.length>=1);assert.equal(resolveShot(shot,0).foul,false);
    assert.ok(b.every(p=>p.x>=0&&p.x<=W&&p.y>=0&&p.y<=H));
  }
  assert.equal(layouts.size,50);
});
test('Actual straight shots, mirror-image cut shots and scratches through all six pockets',()=>{
  for(const [i,[x,y]] of pockets.entries()){
    for(const offset of [0,-45,45]){
      const q=ball(0,360+offset,180),b=ball(1,(360+x)/2,(180+y)/2),balls=[q,b],a=cut(q,b,i);
      assert.equal(trace(balls,q,a.angle).hit.id,1);
      const shot=roll(balls,{...a,called:1,pocket:i});
      assert.equal(shot.holes[1],i);assert.equal(balls.length,1);
      assert.equal(resolveShot(shot,0).claim,0);
    }
    const alone=[ball(0,360,180)];
    const shot=roll(alone,{angle:Math.atan2(y-180,x-360),power:.62});
    assert.equal(shot.holes[0],i);assert.equal(resolveShot(shot,1).hand,'any');
  }
});
test('Pocket jaws and rails reject misses, side and follow spin affect the path',()=>{
  const rail=[ball(0,255,180)];
  const shot=roll(rail,{angle:-Math.PI/2,power:.32,spin:[.8,0]});
  assert.deepEqual(shot.sunk,[]);assert.ok(rail[0].y>R);assert.ok(rail[0].x>260);
  const jaw=[ball(0,339,120)];
  assert.equal(roll(jaw,{angle:-Math.PI/2,power:.28}).sunk.length,0);
  const end=follow=>{
    const b=[ball(0,140,180),ball(2,210,180)];
    roll(b,{angle:0,power:.32,spin:[0,follow]});return b[0].x;
  };
  assert.ok(end(1)>end(-1)+45);
});
test('Open table, legal calls, safety, head string, fouls and black eight',()=>{
  const decide=overrides=>resolveShot({called:1,goal:null,first:1,pocket:3,holes:{1:3},sunk:[1],rails:[],...overrides},0);
  assert.equal(decide({opening:true}).claim,undefined);
  assert.equal(decide({opening:true,sunk:[],rails:[2,3,4]}).decision,'shortBreak');
  assert.equal(decide({opening:true,sunk:[],rails:[2,3,4,5]}).turn,1);
  assert.equal(decide({opening:true,sunk:[8]}).decision,'breakEight');
  assert.equal(decide({opening:true,sunk:[8,0]}).decision,'scratchEight');
  assert.equal(decide({opening:true,sunk:[0,1]}).hand,'kitchen');
  assert.equal(decide({}).claim,0);assert.equal(decide({pocket:4}).turn,1);
  assert.equal(decide({safety:true}).turn,1);
  for(const bad of [{first:8},{badHead:true},{first:9,goal:0},{sunk:[],holes:{}},{sunk:[1,0]}])assert.equal(decide(bad).hand,'any');
  assert.equal(decide({sunk:[],rail:true,holes:{}}).foul,false);
  const eight={first:8,goal:2,called:8,sunk:[8],holes:{8:3}};
  assert.equal(decide(eight).winner,0);
  for(const bad of [{sunk:[8,0]},{pocket:1},{goal:0},{goal:null},{safety:true}])assert.equal(decide({...eight,...bad}).winner,1);
  const b=[ball(0,130,180),ball(2,540,180)];spotEight(b);
  assert.ok(b[2].x>=540+D);
  assert.ok(!fits(b,333,150,true)&&!fits(b,540,180)&&fits(b,333,150));
});
test('Playable controls: two taps call a cut, actual pot and handoff after foul',()=>{
  const game=createGame({level:1,hud(){},gauges(){},sound(){},toast(){},win(){},lose(){}});
  game.resize(820,578);
  const tap=([x,y])=>{game.pointer('down',x,y);game.pointer('up',x,y);};
  const tick=()=>{for(let i=0;i<430;i++)game.update(1/60);};
  tap(game.state().switchMode);tap(game.state().shoot);tick();
  const s=game.state();
  assert.deepEqual(s.groups,[null,null]);assert.equal(s.history.length,1);
  const q=s.balls[0];
  let found=false;
  for(const ball of s.balls.slice(1))for(let i=0;i<6&&!found;i++){
    if(ball.id===8)continue;
    const a=cut(q,ball,i);if(!a)continue;
    const shot=roll(structuredClone(s.balls),{...a,called:ball.id});
    if(shot.holes[ball.id]!==i||shot.sunk.includes(0)||shot.sunk.includes(8)||shot.first!==ball.id)continue;
    tap(s.targets.find(b=>b[0]===ball.id).slice(1));tap(s.pockets[i]);tap([30+a.power*414,538]);
    assert.equal(game.state().pocket,i);
    tap(s.shoot);tick();found=true;
    assert.equal(game.state().groups[0],group(ball.id));
  }
  assert.ok(found);
  tap([680,24]);tap([30,538]);tap(s.shoot);tick();
  assert.equal(game.state().turn,1);assert.equal(game.state().hand,'any');
  const [,x,y]=game.state().targets.find(b=>!b[0]);
  game.pointer('down',x,y);game.pointer('move',195,150);game.pointer('up',195,150);
  assert.deepEqual(game.state().targets.find(b=>!b[0]),[0,195,150]);
});

test('All 50 two-player racks reach a result through touch input, including legal eights and fouls',()=>{
  let legal=0;
  for(let level=1;level<=50;level++){
    let won=false;
    const game=createGame({level,hud(){},gauges(){},toast(){},sound(){},win(){won=true;},lose(){assert.fail('No CPU in local play');}});
    game.resize(820,578);
    const tap=([x,y])=>{game.pointer('down',x,y);game.pointer('up',x,y);};
    tap(game.state().switchMode);
    for(let count=0;count<120&&!won;count++){
      const s=game.state();
      if(s.choice){game.key('2',true);continue;}
      if(!s.opening){
        const a=plan(s.balls,goalFor(s.balls,s.groups[s.turn]));
        tap(s.targets.find(v=>v[0]===a.id).slice(1));
        if(a.g)tap(s.pockets[a.pocket]);else game.key('s',true);
        tap([30+414*a.power,538]);
      }
      tap(s.shoot);
      for(let i=0;i<810;i++){game.update(1/60);if(i>12&&!game.state().shot)break;}
    }
    assert.ok(won,'rack '+level);
    assert.ok(game.state().history.some(p=>p.id===8));
    if(game.state().lastResult==='Called eight')legal++;
  }
  assert.ok(legal>=40);
});

test('Pull the cue, push it back to cancel, or release to strike along the locked angle',()=>{
  for(const [w,h] of [[820,578],[390,844]]){
    const game=createGame({level:1,hud(){},gauges(){},sound(){},toast(){},win(){},lose(){}});
    game.resize(w,h);
    const [,x,y]=game.state().targets[0],v=game.state().vertical;
    const cueDrag=(type,d)=>game.pointer(type,...game.screenPoint(x-(v?0:d),y+(v?d:0)));
    cueDrag('down',42);cueDrag('move',125);
    assert.ok(game.state().pulling);
    assert.ok(Math.abs(game.state().power-83/126)<.001);
    cueDrag('up',44);
    assert.equal(game.state().power,.92);assert.equal(game.state().shots,0);
    cueDrag('down',42);cueDrag('move',150);cueDrag('up',157.92);
    for(let i=0;i<300;i++)game.update(1/60);
    assert.equal(game.state().shots,1);
    assert.equal(game.state().history[0].id,14);
    assert.equal(game.state().shot,null);
  }
});

test('Fine aim moves symmetrically, can be cancelled, and rewind restores a called pot',()=>{
  for(const [width,height] of [[820,578],[390,624],[320,360]]){
    const game=createGame({level:1,hud(){},gauges(){},sound(){},toast(){},win(){},lose(){}});
    game.resize(width,height);
    const drag=(type,[x,y])=>game.pointer(type,...game.screenPoint(x,y));
    const tap=p=>{drag('down',p);drag('up',p);};
    const settle=()=>{for(let i=0;i<300;i++)game.update(1/60);};
    tap(game.state().shoot);settle();
    const s=game.state();
    tap(s.targets.find(b=>b[0]===6).slice(1));tap(s.pockets[4]);
    const [less,center,more]=s.fineAim,a=game.state().angle;
    tap(more);assert.ok(game.state().angle>a&&game.state().angle<a+.002);
    tap(less);assert.ok(Math.abs(game.state().angle-a)<1e-8);
    drag('down',center);drag('move',less);assert.ok(game.state().angle<a);
    drag('cancel',center);assert.equal(game.state().angle,a);
    tap(s.shoot);settle();
    assert.deepEqual(game.state().history.at(-1),{id:6,pocket:4});
    assert.ok(game.use(1));assert.equal(game.state().called,6);assert.equal(game.state().pocket,4);
    assert.equal(game.state().history.length,1);
  }
});

test('Equal travel rolls the ball equally in every direction',()=>{
  const travel=angle=>{
    const b=[ball(0,200,150)];
    const s=strike(b[0],{power:.4,angle});
    for(let i=0;i<35;i++)simulate(b,s,1/360);
    return b[0].roll;
  };
  for(const a of [Math.PI/2,Math.PI,-Math.PI/4])assert.ok(Math.abs(travel(a)-travel(0))<1e-9);
});
