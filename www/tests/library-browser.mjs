// Browser regression for games.html. Each run gets a temporary, isolated profile.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';

const engine=process.env.ENGINE||'chromium';
const pw=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.GAME_URL||'http://127.0.0.1:8125/';
const url=new URL('games.html',base).href, out=process.env.GAME_SHOTS;
if(out)await mkdir(out,{recursive:true});
const browser=await pw[engine].launch();
try{
  const errors=[],media=[];
  const p=await browser.newPage({viewport:{width:1425,height:920},hasTouch:true});
  p.setDefaultTimeout(7000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(r.url().includes('/previews/'))media.push(r.url());});
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
  const load=async (suffix='')=>{
    await p.goto(url+suffix);
    await p.locator('#game-query').waitFor();
    await p.evaluate(()=>document.fonts.ready);
  };
  const snap=async name=>{
    await p.evaluate(async()=>{
      const images=[...document.images].filter(i=>i.offsetWidth&&i.getBoundingClientRect().top<innerHeight);
      await Promise.all(images.map(i=>i.decode()));
    });
    if(out)await p.screenshot({path:join(out,engine+'-'+name+'.png')});
  };
  const check=async width=>{
    const result=await p.evaluate(()=>{
      const box=selector=>document.querySelector(selector).getBoundingClientRect();
      const play=box('.pick:not([hidden]) .launch span');
      const trigger=box('.pick:not([hidden]) [data-clip]');
      const nav=box('.pick-switch');
      const overlaps=trigger.right>nav.left && trigger.bottom>nav.top && trigger.top<nav.bottom;
      return {width:document.documentElement.scrollWidth,wrap:play.height>23,overlaps};
    });
    assert.deepEqual(result,{width,wrap:false,overlaps:false});
  };
  await load();
  const query=p.locator('#game-query');
  const visible=p.locator('[data-game]:visible');
  assert.equal(await visible.count(),20);
  assert.equal(await p.locator('.library-details').count(),20);
  assert.deepEqual(media,[]);
  for(const width of [1425,1050,816,769,741,740,625,430,390,375,360,320]){
    await p.setViewportSize({width,height:width>740?920:844});
    await p.waitForTimeout(80);
    await check(width);
    if([1425,741,390,320].includes(width))await snap('games-'+width);
  }
  const selector=p.locator('.compact-filter select');
  await selector.selectOption('Racing');
  assert.equal(await visible.count(),2);
  await selector.selectOption('All');
  await p.locator('#menu-toggle').tap();
  assert.ok(await p.locator('#main-nav').isVisible());
  await p.keyboard.press('Escape');
  assert.ok(!await p.locator('#main-nav').isVisible());
  await p.setViewportSize({width:1320,height:830});
  for(const id of ['velvet','moto','puffin']){
    await p.locator('[data-choice="'+id+'"]').click();
    await p.waitForTimeout(335);
    await snap(id);
    await p.locator('[data-clip="'+id+'"]').click();
    const v=p.locator('dialog video');
    await p.waitForFunction(()=>document.querySelector('dialog video').currentTime>.22);
    assert.equal(await v.evaluate(n=>n.videoWidth),960);
    assert.equal(await p.locator('dialog .launch').getAttribute('href'),await p.locator('[data-pick="'+id+'"] a').evaluate(a=>a.href));
    await snap(id+'-preview');
    await p.keyboard.press('Escape');
    await p.waitForFunction(()=>!document.querySelector('dialog video').hasAttribute('src'));
  }
  await p.evaluate(()=>window.scrollTo({top:1500,behavior:'instant'}));
  await p.keyboard.press('/');
  assert.ok(await query.evaluate(input=>input===document.activeElement));
  await query.fill('ping pong');
  assert.equal(await p.evaluate(()=>scrollY),0);
  assert.equal(await visible.count(),1);
  assert.equal(await visible.getAttribute('data-game'),'ping');
  await query.fill('8-ball');await query.press('Enter');
  assert.equal(await visible.getAttribute('data-game'),'velvet');
  await p.reload();await query.waitFor();
  assert.equal(await visible.count(),1);
  await query.fill('unmatched');
  assert.equal(await visible.count(),0);
  await p.locator('.no-matches button').click();
  assert.equal(await visible.count(),20);
  await p.locator('[data-filter=Sports]').click();
  assert.equal(await visible.count(),4);
  await snap('sports');
  await query.fill('tennis');assert.equal(await visible.count(),2);
  await query.fill('table tennis');assert.equal(await visible.count(),1);
  // Win a round in the real game, then return through the game menu.
  await load();
  await p.locator('[data-game=jelly] .library-game').click();
  await p.locator('#board').waitFor();
  await p.waitForFunction(()=>!!window.render_game_to_text);
  const coord=(x,y)=>p.evaluate(([x,y])=>{
    const b=document.querySelector('#board').getBoundingClientRect(),[u,v]=gameScreenPoint(x,y);
    return [u+b.x,v+b.y];
  },[x,y]);
  await p.mouse.move(...await coord(240,81));await p.mouse.down();
  await p.mouse.move(...await coord(240,466),{steps:8});await p.mouse.up();
  await p.waitForFunction(()=>JSON.parse(render_game_to_text()).games.jelly.unlocked>=2);
  await load();
  await p.locator('[data-filter=Continue]').click();
  assert.equal(await visible.count(),1);
  assert.equal(await visible.locator('[data-level]').textContent(),'Level 2');
  await visible.locator('a.library-game').click();
  await p.waitForFunction(()=>window.render_game_to_text&&JSON.parse(render_game_to_text()).level===2);
  const bare=await browser.newPage({javaScriptEnabled:false});
  await bare.goto(url);
  assert.equal(await bare.locator('a.library-game:visible').count(),20);
  assert.equal(await bare.locator('[data-clip]:visible').count(),0);
  assert.deepEqual(errors,[]);
  console.log(engine,'library, 12 widths, all three previews, search, saved level and static fallback passed');
}finally{await browser.close();}
