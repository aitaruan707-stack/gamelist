// Petal Press through real controls, with a small-screen and a landscape pass.
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {solve,stages} from '../games/stamp.mjs';
const pw=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const engine=process.env.ENGINE||'chromium',dir=process.env.GAME_SHOTS;
if(dir)await mkdir(dir,{recursive:true});
const b=await pw[engine].launch();
const errors=[];
try{
  const p=await b.newPage({hasTouch:true,viewport:{width:1402,height:940}});
  p.on('pageerror',err=>errors.push(err.message));
  const state=()=>p.evaluate(()=>JSON.parse(render_game_to_text()));
  const game=async()=>(await state()).game;
  const wait=n=>p.waitForTimeout(n);
  const act=key=>p.locator('#modal [data-act="'+key+'"]').tap();
  const snap=async name=>{if(dir)await p.screenshot({path:dir+'/'+engine+'-'+name+'.png'});};
  const point=xy=>p.evaluate(([x,y])=>{
    const [a,v]=gameScreenPoint(x,y),r=document.querySelector('#board').getBoundingClientRect();
    return [a+r.x,v+r.y];
  },xy);
  const move=async xy=>p.mouse.move(...await point(xy),{steps:6});
  // Exercise browser touch hit testing and pointer capture on the small board.
  const cdp=engine==='chromium'?await p.context().newCDPSession(p):null;
  async function touch(type,xy){
    const [x,y]=xy?await point(xy):[];
    await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:xy?[{x,y,id:1}]:[]});
  }
  await p.goto(new URL('petal-press.html',process.env.GAME_URL||'http://127.0.0.1:8125/').href);
  await p.waitForSelector('#board');
  await p.evaluate(()=>document.fonts.ready);
  for(const i of solve(stages[0]))await p.touchscreen.tap(...await point((await game()).tools[i]));
  await p.waitForSelector('#modal.win');await act('next');await wait(350);
  const g=await game(),[cx,cy]=g.canvas;
  assert.equal(g.level,2);assert.equal(g.tools.length,3);
  await snap('fox-start');
  await move(g.tools[0]);await p.mouse.down();await wait(210);await snap('fox-lift');
  assert.equal((await game()).motion,'lifted');
  await move([cx,cy]);await wait(160);assert.equal((await game()).motion,'aligned');
  await move([35,80]);await p.mouse.up();assert.deepEqual((await game()).history,[]);
  await wait(230);
  await p.setViewportSize({width:390,height:844});await wait(240);await snap('fox-small');
  const solution=solve(stages[1]);
  if(cdp){
    const {tools,canvas}=await game();
    await touch('touchStart',tools[solution[0]]);
    await touch('touchMove',canvas);assert.equal((await game()).motion,'aligned');
    await touch('touchCancel');await wait(50);
    assert.equal((await game()).motion,'idle');assert.deepEqual((await game()).history,[]);
  }
  for(const [j,index] of solution.entries()){
    if(j===1){await p.setViewportSize({width:1402,height:940});await wait(300);}
    const {canvas,tools}=await game();
    if(j===0&&cdp){
      await touch('touchStart',tools[index]);await wait(150);await snap('fox-small-lift');
      await touch('touchMove',canvas);
    }else{
      await move(tools[index]);await p.mouse.down();await move(canvas);
    }
    await wait(205);await snap('fox-align-'+j);
    assert.equal((await game()).preview,index);
    if(j===0&&cdp)await touch('touchEnd');
    else await p.mouse.up();
    await wait(j===2?310:440);await snap('fox-layer-'+j);
    assert.deepEqual((await game()).history,solution.slice(0,j+1));
  }
  await p.waitForSelector('#modal.win');assert.equal((await state()).games.stamp.stars[2],3);
  assert.equal(await p.locator('#modal .game-home').count(),0);
  await act('next');assert.equal((await game()).level,3);
  assert.deepEqual(errors,[]);
  console.log(engine+' passed tap, lift, latch, cancel, rotate, three fox impressions, win and next.');
}finally{await b.close()}
