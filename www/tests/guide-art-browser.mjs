import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';

const pw=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const engine=process.env.ENGINE||'chromium',out=process.env.GAME_SHOTS;
const browser=await pw[engine].launch();
if(out)await mkdir(out,{recursive:true});
const base=new URL('guides.html',process.env.GAME_URL||'http://127.0.0.1:8125/');
try{
  const p=await browser.newPage({viewport:{width:1497,height:1150}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
  async function verify(){
    await p.evaluate(async()=>{
      await document.fonts.ready;
      await Promise.all([...document.querySelectorAll('main img')].map(i=>{
        i.loading='eager';return i.decode();
      }));
    });
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),p.url());
  }
  const shot=async name=>{if(out)await p.screenshot({path:join(out,engine+'-'+name+'.png')});};
  await p.goto(base.href);await verify();
  const stories=await p.locator('#guide-results .story-photo').evaluateAll(els=>els.map(e=>({src:e.querySelector('img').src,url:e.href})));
  assert.equal(stories.length,16);
  assert.equal(new Set(stories.map(it=>it.src)).size,16);
  const touch=p.locator('a.story-photo[href*="touch-controls"]');
  const scroll=()=>touch.evaluate(t=>window.scrollTo({top:t.getBoundingClientRect().top+scrollY-103,behavior:'instant'}));
  await scroll();await shot('guides');
  if(out){
    await p.locator('#guide-results').screenshot({path:join(out,engine+'-grid.png')});
    await p.goto(base.href);await verify();
    await p.evaluate(()=>{
      const covers=[...document.querySelectorAll('.story-photo img')];
      document.body.innerHTML='';
      document.body.style.cssText='display:grid;grid-template-columns:repeat(4,1fr);gap:4px;background:#fff';
      for(const i of covers){i.style.cssText='width:100%;height:174px;object-fit:cover;object-position:50% '+(i.src.endsWith('/keyboard.webp')?'63%':'49%');document.body.append(i);}
    });
    await p.setViewportSize({width:1200,height:708});await shot('covers');
  }
  await p.setViewportSize({width:390,height:844});await p.goto(base.href);await verify();await scroll();await shot('mobile');
  for(const {url,src} of stories){
    await p.goto(url);await verify();
    const cover=p.locator('.article-cover img').first();
    assert.equal(await cover.evaluate(i=>i.src),src);
    assert.ok(await cover.getAttribute('alt'));
    assert.ok((await p.locator('.article-cover figcaption').innerText()).trim());
  }
  assert.deepEqual(errors,[]);
  console.log(engine,'All 16 guide cards, mobile articles and image assets passed.');
}finally{await browser.close();}
