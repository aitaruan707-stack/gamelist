// Uses the local preview only. No comments or saved progress are submitted.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {catalogue,filename} from '../scripts/pages.mjs';

const pw=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const engine=process.env.ENGINE||'chromium',out=process.env.GAME_SHOTS;
const base=process.env.GAME_URL||'http://127.0.0.1:8125/';
if(out)await mkdir(out,{recursive:true});
const browser=await pw[engine].launch();
const errors=[];
const sizes=[[1280,876],[390,844],[320,670],[768,900]];
try{
  const page=await browser.newPage({hasTouch:true});
  page.setDefaultTimeout(8500);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
  const shot=async name=>{if(out)await page.screenshot({path:join(out,engine+'-detail-'+name+'.png')});};
  for(const [index,g] of catalogue.entries()){
    const [width,height]=sizes[index%sizes.length];
    await page.setViewportSize({width,height});
    await page.goto(new URL(filename(g)+'#details',base).href);
    await page.waitForSelector('#board');
    await page.waitForFunction(()=>scrollY>=innerHeight-1);
    const info=await page.evaluate(async()=>{
      const get=s=>document.querySelector(s);
      await document.fonts.ready;
      // Offscreen related games can otherwise remain lazy in WebKit forever.
      await Promise.all([...document.querySelectorAll('#details img')].map(img=>{
        img.loading='eager';
        return img.decode();
      }));
      const page=[...document.querySelectorAll('script[type="application/ld+json"]')]
        .map(el=>JSON.parse(el.textContent)).find(data=>data['@type']==='WebPage');
      const pairs=selector=>[...document.querySelectorAll(selector)].map(el=>[el.textContent,el.nextElementSibling.textContent]);
      const nav=get('.detail-nav').getBoundingClientRect();
      return {
        viewport:Math.abs(get('#details').getBoundingClientRect().top)<2 && document.documentElement.scrollWidth<=innerWidth,
        navFits:[...document.querySelectorAll('.detail-nav a')].every(a=>{
          const r=a.getBoundingClientRect();
          return r.top>=nav.top && r.bottom<=nav.bottom && r.left>=0 && r.right<=innerWidth;
        }),
        title:get('#detail-title').textContent,
        summary:get('.detail-intro p').textContent,
        src:get('.detail-scene img').getAttribute('src'), alt:get('.detail-scene img').alt,
        url:page.hasPart.url,
        schema:page.hasPart.mainEntity.map(q=>[q.name,q.acceptedAnswer.text]),
        visible:pairs('#how-to-play article h3'),modal:pairs('#guide summary'),
        related:[...document.querySelectorAll('.detail-other')].map(a=>a.getAttribute('href'))
      };
    });
    assert.ok(info.viewport&&info.navFits,g.id+' viewport at '+width);
    assert.equal(info.title,g.en.name);
    assert.equal(info.summary,g.en.summary);
    assert.equal(info.src,'assets/plays/'+g.id+'.webp');
    assert.ok(info.alt.trim());
    assert.ok(info.url.endsWith('/'+filename(g)+'#how-to-play'));
    assert.equal(info.visible.length,3);
    assert.deepEqual(info.visible,info.schema);
    assert.deepEqual(info.modal,info.visible);
    assert.ok(!info.visible.some(([q])=>q==='How do I start?'||q==='How do the controls work?'));
    assert.equal(new Set(info.related).size,3);
    assert.ok(info.related.every(path=>catalogue.some(it=>it.id!==g.id && filename(it)===path)));
    if(['ping','mahjong','jelly','defense'].includes(g.id))await shot(g.id+'-'+width);
    await page.locator('.detail-nav a[href="#how-to-play"]').tap();
    await page.waitForFunction(()=>{
      const nav=document.querySelector('.detail-nav').getBoundingClientRect();
      const title=document.querySelector('#how-title').getBoundingClientRect();
      return title.top>=nav.bottom && title.top<nav.bottom+45;
    });
    await page.locator('.detail-nav .back-to-game').tap();
    await page.waitForFunction(()=>scrollY===0);
  }
  assert.deepEqual(errors,[]);
  console.log(engine+': all '+catalogue.length+' games passed visible FAQ, help, navigation, imagery and layout checks.');
}finally{
  await browser.close();
}
