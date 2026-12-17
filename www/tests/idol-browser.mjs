// Exercise Nova Encore's real dressing controls and beat targets on both layouts.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';

const pw=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const engine=process.env.ENGINE||'chromium',out=process.env.GAME_SHOTS;
const url=new URL('nova-encore.html',process.env.GAME_URL||'http://127.0.0.1:8125/');
const layouts={wide:{width:1584,height:928},phone:{width:390,height:844}};
if(out)await mkdir(out,{recursive:true});
const browser=await pw[engine].launch({executablePath:process.env.BROWSER_PATH});
try{
  const p=await browser.newPage({viewport:layouts.wide,hasTouch:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{
    if(r.status()>=400&&r.url().startsWith(url.origin+'/assets/'))errors.push(r.status()+' '+r.url());
  });
  // Pause just the game's tick. Browser resize, image decode and menu effects
  // keep running while a screenshot or a slow touch event is in progress.
  await p.addInitScript(()=>{
    const frame=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=callback=>{
      if(callback.name!=='tick')return frame(callback);
      window.tickPaused=true;
      return 0;
    };
  });
  const read=()=>p.evaluate(()=>JSON.parse(render_game_to_text()));
  const state=async()=>(await read()).game;
  const step=ms=>p.evaluate(ms=>advanceTime(ms),ms);
  const loaded=()=>p.waitForFunction(()=>{
    const game=JSON.parse(render_game_to_text()).game;
    if(game?.artReady===true)return true;
    if(game?.phase==='style')advanceTime(17);
    return false;
  },undefined,{polling:100});
  let layout='wide';
  async function snap(key){
    assert.equal((await state()).artReady,true,'art not loaded in '+key);
    if(out)await p.screenshot({path:join(out,[engine,'nova-encore',layout,key].join('-')+'.png')});
  }
  async function rotate(name){
    const before=await state();
    layout=name;
    await p.setViewportSize(layouts[name]);
    await p.waitForFunction(()=>JSON.parse(render_game_to_text()).field.width===innerWidth);
    const after=await state();
    assert.deepEqual(after.look,before.look);
    assert.equal(after.closeup,before.closeup);
    assert.equal(after.clock,before.clock);
    assert.equal(after.phase,before.phase);
    assert.notDeepEqual(after.buttons.go,before.buttons.go);
  }
  async function press(xy){
    const coords=await p.evaluate(([x,y])=>{
      const [u,v]=gameScreenPoint(x,y),rect=document.querySelector('#board').getBoundingClientRect();
      return [rect.x+u,rect.y+v];
    },xy);
    if(layout==='phone')await p.touchscreen.tap(...coords);
    else await p.mouse.click(...coords);
  }
  async function tab(i){
    await press((await state()).buttons.tabs[i]);
    const s=await state();
    assert.equal(s.group,i);
    assert.equal(s.closeup,i!==1);
  }
  async function zoom(key){
    const before=await state();
    await press(before.buttons.zoom);
    await step(650);
    const after=await state();
    assert.equal(after.closeup,!before.closeup);
    assert.deepEqual(after.look,before.look);
    assert.equal(after.matches,before.matches);
    assert.equal(after.group,before.group);
    if(key)await snap(key);
  }
  async function choose(key,i){
    const {buttons,look,colors}=await state();
    const paint=key==='color'||key==='dye';
    await press((paint?buttons.paint:buttons.pieces)[i]);
    await step(17);
    if(!(await state()).artReady)await loaded();
    await step(800); // Let the change particles clear before checking the fit.
    assert.deepEqual((await state()).look,{...look,[key]:key==='color'?colors[i]:i});
  }
  await p.goto(url.href);
  await p.waitForSelector('#board');
  await p.waitForFunction(()=>window.tickPaused);
  await step(17);
  await Promise.all([loaded(),p.evaluate(()=>document.fonts.ready)]);
  await step(400);
  const initial=await read();
  assert.equal(initial.mode,'idol');
  assert.equal(initial.game.phase,'style');
  assert.equal(initial.game.closeup,false);
  await snap('ready');
  await zoom('portrait');
  await zoom();
  for(const [i,part] of ['hair','dress','extra'].entries()){
    await tab(i);
    for(let j=0;j<5;j++){
      await choose(part,j);
      await snap(part+'-'+j);
    }
  }
  await rotate('phone');
  await tab(0);
  for(let i=0;i<6;i++)await choose('dye',i);
  await choose('hair',1);
  assert.equal((await state()).look.color,initial.game.look.color);
  assert.equal((await state()).look.dye,5);
  await snap('dyed');
  await tab(1);
  for(let i=0;i<6;i++)await choose('color',i);
  assert.equal((await state()).look.dye,5);
  const {request,colors}=initial.game;
  await choose('dress',request.dress);
  await tab(2);
  await choose('extra',request.extra);
  await choose('color',colors.indexOf(request.color));
  const styled=await state();
  assert.equal(styled.matches,3);
  assert.ok(styled.target<initial.game.target);
  await snap('portrait');
  await zoom();
  await snap('styled');
  await press([126,180]); // Tap the performer on the phone.
  await step(350);
  assert.equal((await state()).closeup,true);
  await rotate('wide');
  await p.keyboard.press('z');
  await step(350);
  assert.equal((await state()).closeup,false);
  await snap('styled');
  await zoom();
  await press((await state()).buttons.go);
  assert.equal((await state()).phase,'show');
  assert.equal((await state()).closeup,false);
  await step(450);
  await snap('opening');
  for(const [i,n] of styled.notes.entries()){
    if(i===5)await rotate('phone');
    const {clock,lanes,line}=await state();
    await step((n.time-clock)*1000);
    if(i===1)await p.keyboard.press('asd'[n.lane]);
    else await press([lanes[n.lane],line]);
    await step(70);
    const s=await state();
    assert.equal(s.perfects,i+1);
    assert.deepEqual(s.look,styled.look);
    if(i===2||i===7)await snap('show');
  }
  await step(920);
  await p.waitForSelector('#modal.win');
  const win=await read();
  assert.equal(win.game.hits,styled.notes.length);
  assert.equal(win.game.slips,0);
  assert.equal(win.games.idol.stars[1],3);
  assert.equal(win.games.idol.unlocked,2);
  if(out)await p.waitForTimeout(850);
  await snap('win');
  await p.locator('#modal [data-act="next"]').tap();
  await p.waitForFunction(()=>JSON.parse(render_game_to_text()).level===2);
  assert.equal((await state()).phase,'style');
  assert.deepEqual(errors,[]);
  console.log(engine,'Nova Encore: 15 pieces, 12 dyes,',win.game.perfects,'perfect hits, 3 stars, level 2');
}finally{await browser.close();}
