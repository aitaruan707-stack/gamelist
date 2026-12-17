// Check the real covers, modal routing and filter scope in isolated profiles.
import assert from 'node:assert/strict';
import {catalogue} from '../scripts/pages.mjs';
import {coverPath} from '../scripts/game-art.mjs';
import {mkdir} from 'node:fs/promises';

const pw=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const engine=process.env.ENGINE||'chromium';
const browser=await pw[engine].launch();
const base=process.env.GAME_URL||'http://127.0.0.1:8125/';
const out=process.env.GAME_SHOTS;
if(out)await mkdir(out,{recursive:true});
try{
  const p=await browser.newPage({hasTouch:true,viewport:{width:1505,height:930}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  p.setDefaultTimeout(6000);
  const gallery=p.locator('.scene-gallery');
  const check=async id=>{
    const game=catalogue.find(g=>g.id===id);
    const shot=gallery.locator('img');
    await shot.waitFor({state:'visible'});
    assert.equal(await shot.evaluate(im=>im.naturalWidth),960);
    assert.equal(await shot.evaluate(im=>im.naturalHeight),540);
    assert.ok(await shot.isVisible());
    assert.equal(await gallery.locator('h2').innerText(),game.en.name);
    assert.equal(await shot.getAttribute('src'),'/assets/plays/'+id+'.webp');
    assert.equal(await gallery.locator('a').evaluate(a=>a.pathname),'/'+game.slug+'.html');
    assert.ok(await gallery.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  };
  await p.goto(base);
  await p.evaluate(async()=>{
    await document.fonts.ready;
    await Promise.all([...document.querySelectorAll('.spotlight img')].map(el=>{el.loading='eager';return el.decode()}));
  });
  assert.deepEqual(await p.locator('.spotlight img').evaluateAll(imgs=>imgs.map(img=>img.getAttribute('src'))),catalogue.map(g=>'/'+coverPath(g.id)));
  await p.locator('.open-gallery').click();
  for(const g of catalogue){await check(g.id);await p.keyboard.press('ArrowRight')}
  await check('jelly');
  // Run a full circuit before the previous frame has a chance to decode.
  await gallery.locator('[data-change="1"]').evaluate(btn=>{for(let i=0;i<21;i++)btn.click()});
  await check('mahjong');
  await p.keyboard.press('ArrowLeft');await check('jelly');
  await p.keyboard.press('ArrowLeft');await check('moto');
  await p.keyboard.press('Escape');
  await gallery.waitFor({state:'hidden'});
  for(const width of [1505,1280,1100,1099,940,771,770,640,581,580,430,390,360,320]){
    await p.setViewportSize({width,height:850});
    const metrics=await p.evaluate(()=>{
      const all=[...document.querySelectorAll('.game-print')];
      const rights=new Map(),clip=[];
      for(const item of all){
        const r=item.getBoundingClientRect(),a=item.querySelector('a');
        if(a.scrollWidth>a.clientWidth+1||a.scrollHeight>a.clientHeight+1)clip.push(a.innerText);
        rights.set(r.top,Math.round(r.right));
      }
      return {w:document.documentElement.scrollWidth,rowEnds:new Set(rights.values()).size,clip};
    });
    assert.deepEqual(metrics,{w:width,rowEnds:1,clip:[]},'Card layout at '+width+'px '+JSON.stringify(metrics));
    if(out&&[1505,390].includes(width))await p.locator('.game-picks').screenshot({path:out+'/'+engine+'-shelf-'+width+'.png'});
  }
  await p.locator('[data-scene=padel]').tap();await check('padel');
  await gallery.locator('[data-change="1"]').tap();await check('slice');
  await gallery.locator('[data-change="-1"]').tap();await check('padel');
  await gallery.locator('.scene-start').tap();
  await p.waitForFunction(()=>window.render_game_to_text&&JSON.parse(render_game_to_text()).game?.court==='tennis');
  await p.goto(new URL('games.html?genre=sports',base).href);
  await p.locator('[data-filter="Sports"][aria-pressed="true"]').waitFor({state:'attached'});
  await p.locator('[data-scene=padel]').tap();await check('padel');
  await gallery.locator('[data-change="1"]').tap();await check('shuttle');
  await gallery.locator('[data-change="1"]').tap();await check('velvet');
  await gallery.locator('[data-exit]').tap();
  await p.locator('#game-query').fill('badminton');
  await p.locator('[data-scene=shuttle]').tap();await check('shuttle');
  assert.equal(await gallery.locator('.scene-browse').isVisible(),false);
  const bare=await browser.newPage({javaScriptEnabled:false});
  await bare.goto(base);
  assert.equal(await bare.locator('a.spotlight:visible').count(),20);
  assert.equal(await bare.locator('.see-play:visible').count(),0);
  assert.deepEqual(errors,[]);
  console.log(engine,'20 gameplay previews, 14 widths, arrow keys, touch, tennis launch, filters and no-JS fallback passed');
}finally{await browser.close()}
