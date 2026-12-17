// Test through the same public controls used by players, including a complete local reward.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {catalogue,filename} from '../scripts/pages.mjs';
import {solve} from '../games/prism.mjs';
const engine=process.env.ENGINE||'chromium';
const pw=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.GAME_URL||'http://127.0.0.1:8124/';
const out=process.env.GAME_SHOTS;
if(out)await mkdir(out,{recursive:true});
const browser=await pw[engine].launch({executablePath:process.env.BROWSER_PATH});
try{
  const page=await browser.newPage({hasTouch:true,viewport:{width:390,height:844},deviceScaleFactor:2});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.setDefaultTimeout(18000);
  const snap=async name=>{if(out)await page.screenshot({path:out+'/'+engine+'-'+name+'.png',scale:'css'});};
  const read=()=>page.evaluate(()=>JSON.parse(render_game_to_text()));
  const state=async()=> (await read()).game;
  const advance=ms=>page.evaluate(t=>advanceTime(t),ms);
  const act=k=>page.locator('[data-act="'+k+'"]:visible').last().tap();
  const tap=async ([x,y])=>{
    const [a,b]=await page.evaluate(([x,y])=>{
      const field=document.querySelector('#board').getBoundingClientRect(),[u,v]=gameScreenPoint(x,y);
      return [field.x+u,field.y+v];
    },[x,y]);
    await page.touchscreen.tap(a,b);
  };
  const open=async id=>{
    const g=catalogue.find(g=>g.id===id);
    await page.goto(new URL(filename(g),origin).href);
    await page.waitForSelector('#board');await page.waitForTimeout(450);
    assert.equal((await read()).mode,id);
  };
  const felt=async()=>{
    const rgb=await page.evaluate(()=>{
      const c=document.querySelector('canvas'),b=c.getBoundingClientRect(),s=JSON.parse(render_game_to_text()).game;
      const [x,y]=gameScreenPoint(...(s.vertical?[149,523]:[341,191]));
      return [...c.getContext('2d').getImageData(x*c.width/b.width,y*c.height/b.height,1,1).data];
    });
    assert.ok(rgb[1]>90&&rgb[1]>2*rgb[0]&&rgb[1]>rgb[2],'No felt '+rgb);
  };
  await open('velvet');await felt();await snap('pool-start');
  let pool=await state();
  assert.equal(pool.balls.length,16);
  await tap(pool.switchMode);assert.ok((await state()).duo);
  await tap(pool.shoot);await advance(450);await snap('break');
  await advance(4270);pool=await state();
  assert.ok(pool.history.length&&pool.balls.length<16);
  assert.deepEqual(pool.groups,[null,null]);assert.equal(pool.turn,0);
  await snap('open-table');
  await page.setViewportSize({width:1366,height:768});await page.waitForTimeout(240);await felt();
  await snap('wide-table');pool=await state();
  assert.equal(pool.balls.length,15);
  await tap(pool.targets.find(([id])=>id===6).slice(1));await tap(pool.pockets[4]);
  assert.equal((await state()).pocket,4);await snap('call');
  await tap([533,520]);assert.ok((await state()).spin[1]>.45);
  await tap([680,24]);await tap([32,538]);await tap(pool.shoot);
  await advance(2000);assert.equal((await state()).hand,'any');
  await snap('foul');await page.setViewportSize({width:390,height:844});
  await open('prism');
  const route=solve(await state());
  for(const i of route){
    await tap((await state()).targets[i]);
    await advance(440);
    if(i===route[0]&&(await state()).runners.length)await snap('orbit');
    await advance(2110);
  }
  await advance(850);
  await page.waitForSelector('#modal.win');assert.equal((await read()).coins,180);
  await snap('win');await act('offers');await act('close');
  assert.equal((await read()).mode,'win');
  await act('offers');await act('watch');await page.waitForSelector('video');
  await page.waitForTimeout(350);await act('close');await page.waitForSelector('#modal.win');
  assert.equal((await read()).coins,180);assert.equal((await read()).rewards,0);
  await act('offers');await act('watch');await page.waitForSelector('video');
  await page.waitForSelector('.prizes');await page.waitForTimeout(650);await snap('reward');
  await page.waitForSelector('.fly');await page.waitForTimeout(570);await snap('flight');
  await page.waitForSelector('#modal.win');assert.equal((await read()).coins,280);
  assert.deepEqual((await read()).inventory,[4,4,4]);
  assert.equal(await page.locator('.result-offer').count(),0);
  const stats=await page.evaluate(()=>JSON.parse(localStorage.getItem('zupilo.reward.v1.prism.demo')));
  assert.deepEqual(stats.victory,{eligible:1,opened:1,dismiss:1,offer:3,request:2,shown:2,cancel:1,complete:1,credited:1});
  await act('next');await page.waitForFunction(()=>JSON.parse(render_game_to_text()).level===2);
  await page.reload();await page.waitForSelector('#board');
  assert.equal((await read()).level,2);assert.equal((await read()).coins,280);
  await open('puffin');
  // A tap finishes before the IndexedDB inventory transaction necessarily commits.
  const shields=(await read()).inventory[1];
  await act('use-1');
  await page.waitForFunction(n=>JSON.parse(render_game_to_text()).inventory[1]===n-1,shields);
  assert.ok((await state()).shield);
  let g=await state();
  await tap([g.upcoming[0].lanes.find(a=>a.value>0).x,425]);
  await advance(2300);assert.ok((await state()).flock>5);await snap('flight-lane');
  await act('pause');const before=await state();await advance(6000);assert.deepEqual((await state()).elapsed,before.elapsed);
  await act('close');
  await open('glowcap');await tap([160,210]);await advance(11500);
  assert.ok((await state()).choice);await snap('upgrade');await page.keyboard.press('1');assert.equal((await state()).skill,1);
  await tap((await state()).dashTarget);assert.ok((await state()).cooldown>0);
  await open('sunbay');
  for(let j=0;j<8;j++){await tap([(await state()).lanes[0].x,249]);await advance(950);}
  await tap((await state()).buttons[1]);assert.equal((await state()).tiers[1],1);
  await snap('tolls');await advance(75000);
  await page.waitForSelector('#modal.win');
  assert.deepEqual(errors,[]);
  console.log(engine+' verified five titles, responsive pool cloth, real pots, foul, undo-free solution, reward return and save, upgrades and automation.');
}finally{await browser.close();}
