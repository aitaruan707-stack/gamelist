// Browser smoke tests for featured launches, genre pages and the reading path.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {groups} from '../scripts/library.mjs';
import {catalogue,filename} from '../scripts/pages.mjs';

const pw = await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const engine = process.env.ENGINE||'chromium';
const base = process.env.GAME_URL||'http://127.0.0.1:8125/';
const out = process.env.GAME_SHOTS;
if(out) await mkdir(out,{recursive:true});
const browser = await pw[engine].launch();
try {
  const p = await browser.newPage({viewport:{width:1440,height:970},hasTouch:true,reducedMotion:'reduce'});
  p.setDefaultTimeout(6000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
  const shot = async label=>{if(out)await p.screenshot({path:join(out,engine+'-edition-'+label+'.png')});};
  const resize = async width=>{
    await p.setViewportSize({width,height:width<=740?844:970});
    await p.evaluate(()=>document.fonts.ready);
    const problems=await p.evaluate(()=>{
      const issues=[];
      if(document.documentElement.scrollWidth>innerWidth)issues.push('horizontal overflow');
      const brand = document.querySelector('header .brand').getBoundingClientRect();
      const links=[...document.querySelectorAll('#main-nav a')];
      if(innerWidth>740) {
        if(brand.right>links[0].getBoundingClientRect().left)issues.push('logo');
        if(links.at(-1).getBoundingClientRect().right>document.querySelector('.header-search').getBoundingClientRect().left)issues.push('search');
      }
      for(const link of document.querySelectorAll('.front-actions a, .genre-links a, .game-options a, .story-body h2, .topic-tile')) {
        const rect=link.getBoundingClientRect();
        if(rect.left < -1 || rect.right > innerWidth+1 || link.scrollWidth>link.clientWidth+2)issues.push(link.innerText);
      }
      return issues;
    });
    assert.deepEqual(problems,[],p.url()+' at '+width+' '+problems.join(','));
  };
  await p.goto(base);
  for(const width of [1440,1024,970,741,740,568,390,320]){
    await resize(width);
    for(const id of ['puffin','velvet','padel']){
      const g=catalogue.find(g=>g.id===id);
      const action=p.locator('[data-hero-cta]:visible');
      assert.equal(await action.getAttribute('href'),'/'+filename(g));
      assert.equal(await action.innerText(),'Play '+g.en.name);
      assert.equal(await p.locator('[data-hero-slide]:visible').getAttribute('aria-label'),g.en.name);
      await p.locator('[data-hero-slide]:visible img').evaluate(img=>img.decode());
      const bounds=await action.boundingBox();
      assert.ok(bounds.height>=43&&bounds.height<64, 'CTA wraps at '+width+' for '+id);
      if([1440,390].includes(width))await shot(id+'-'+width);
      await p.locator('[data-hero-step="1"]').tap();
    }
  }
  await p.locator('[data-hero-index="0"]').press('ArrowLeft');
  assert.equal(await p.locator('[data-hero-index="2"]').getAttribute('aria-pressed'),'true');
  for(const id of ['padel','velvet','puffin']){
    const game=catalogue.find(g=>g.id===id);
    await p.getByRole('button',{name:'Show '+game.en.name,exact:true}).tap();
    await p.locator('[data-hero-cta]:visible').tap();
    await p.waitForURL('**/'+filename(game));
    await p.locator('canvas#board').waitFor({state:'visible'});
    assert.equal(await p.locator('html').getAttribute('data-game'),id);
    await p.goto(base);
  }
  await p.locator('.genre-links a',{hasText:'Sports'}).tap();
  await p.waitForURL('**/collections/sports.html');
  for(const [label,ids] of Object.entries(groups)) {
    await p.locator('.genre-links a',{hasText:label}).tap();
    await p.waitForURL('**/collections/'+label.toLowerCase()+'.html');
    assert.equal(await p.locator('.genre-links [aria-current]').innerText(),label);
    assert.equal(await p.locator('.collection-list li').count(),ids.length);
    for(const w of [320,390,741,990,1161,1440]){
      await resize(w);
      if(label==='Sports'&&[390,1440].includes(w))await shot('sports-'+w);
    }
  }
  await p.locator('#main-nav a[href="/topics.html"]').click();
  await p.waitForURL('**/topics.html');
  for(const w of [320,390,741,1111,1440]) await resize(w);
  assert.equal(await p.locator('.topic-tile .example-guide').count(),5);
  await shot('topics');
  await p.locator('.topic-tile .example-guide').first().click();
  await p.waitForURL('**/guides/bamboo-mist-mahjong-pairs.html');
  assert.ok(await p.locator('#quick-answer').isVisible());
  await p.getByRole('link',{name:'Guides',exact:true}).first().click();
  await p.waitForURL('**/guides.html');
  await p.locator('#guide-query').fill('Jelly Orchard');
  assert.ok(await p.locator('#guide-results .story:visible').count()>0);
  await p.locator('#guide-query').fill('no_such_topic');
  await p.locator('#clear-search').click();
  assert.equal(await p.locator('#guide-results .story:visible').count(),33);
  for(const w of [320,390,741,1440])await resize(w);
  await shot('guides');
  const plain=await browser.newPage({javaScriptEnabled:false,viewport:{width:375,height:740}});
  await plain.goto(base);
  assert.equal(await plain.locator('[data-hero-cta]:visible').count(),1);
  assert.equal(await plain.locator('[data-hero-controls]:visible').count(),0);
  await plain.locator('.genre-links a',{hasText:'Racing'}).click();
  await plain.waitForURL('**/collections/racing.html');
  assert.equal(await plain.locator('.game-options a[href$="#details"]:visible').count(),2);
  assert.deepEqual(errors,[]);
  console.log(engine,'featured games, six genres, topic and guide navigation, query, responsive geometry and no-JS passed');
}finally{await browser.close();}
